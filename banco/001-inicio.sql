-- Boi na Mão: cria o banco. Cole tudo no SQL Editor do Supabase e clique em Run, uma vez só.
-- Se der erro, nada é criado pela metade.
begin;

create table public.fazendas (
  id uuid primary key default gen_random_uuid(),
  nome text not null check (length(trim(nome)) between 1 and 120),
  criada_em timestamptz not null default now()
);

-- Quem entra em qual fazenda. Cada pessoa tem uma fazenda só.
create table public.membros (
  usuario uuid primary key references auth.users (id) on delete cascade,
  fazenda_id uuid not null references public.fazendas (id) on delete restrict,
  nome text not null check (length(trim(nome)) between 1 and 120)
);
create index membros_fazenda on public.membros (fazenda_id);

-- Todos os lançamentos: "lista" diz o que é (crias, pesagens, vendas...) e "dados" guarda a ficha inteira.
create table public.registros (
  fazenda_id uuid not null references public.fazendas (id) on delete restrict,
  lista text not null check (lista in (
    'crias', 'pesagens', 'vacas', 'ordenhas', 'saude', 'protocolos', 'custos', 'vendas', 'animais', 'lotes',
    'agendamentos', 'abates', 'checklist', 'cadastros', 'configuracao')),
  id text not null check (length(id) between 1 and 200),
  dados jsonb not null check (pg_column_size(dados) < 200000),
  apagado boolean not null default false,
  revisao bigint not null,
  alterado_em timestamptz not null default now(),
  alterado_por uuid references auth.users (id) on delete set null,
  primary key (fazenda_id, lista, id)
);
create index registros_revisao on public.registros (fazenda_id, revisao);

-- Parte interna: não aparece na internet.
create schema privado;
create sequence privado.revisao;

-- Numera cada mudança e guarda quem fez. Registro apagado mantém o conteúdo, para dar para recuperar.
create function privado.marcar_registro() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.revisao := nextval('privado.revisao');
  new.alterado_em := now();
  new.alterado_por := auth.uid();
  if tg_op = 'UPDATE' and new.apagado then
    new.dados := old.dados;
  end if;
  return new;
end $$;
create trigger marcar_registro before insert or update on public.registros
  for each row execute function privado.marcar_registro();

create function privado.minha_fazenda() returns uuid
language sql stable security definer set search_path = '' as $$
  select fazenda_id from public.membros where usuario = auth.uid()
$$;

-- Trava: cada pessoa só enxerga e só altera a própria fazenda.
alter table public.fazendas enable row level security;
alter table public.membros enable row level security;
alter table public.registros enable row level security;

create policy "ver a propria fazenda" on public.fazendas for select to authenticated
  using (id = (select privado.minha_fazenda()));
create policy "ver o proprio acesso" on public.membros for select to authenticated
  using (usuario = (select auth.uid()));
create policy "ver registros da fazenda" on public.registros for select to authenticated
  using (fazenda_id = (select privado.minha_fazenda()));
create policy "lancar na fazenda" on public.registros for insert to authenticated
  with check (fazenda_id = (select privado.minha_fazenda()));
create policy "corrigir na fazenda" on public.registros for update to authenticated
  using (fazenda_id = (select privado.minha_fazenda()))
  with check (fazenda_id = (select privado.minha_fazenda()));

revoke all on public.fazendas, public.membros, public.registros from anon, authenticated;
grant select on public.fazendas, public.membros to authenticated;
grant select, insert, update on public.registros to authenticated;

-- O Supabase exige um endereço para cada pessoa: o usuário joao fica joao@boinamao.jgsistemas.dev.br. O sistema usa o mesmo final.
create function privado.endereco(nome_de_usuario text) returns text
language sql immutable set search_path = '' as $$
  select case when position('@' in nome) > 0 then nome else nome || '@boinamao.jgsistemas.dev.br' end
  from (select regexp_replace(translate(lower(trim(nome_de_usuario)), 'áàâãäéèêëíìîïóòôõöúùûüçñ', 'aaaaaeeeeiiiiooooouuuucn'), '\s+', '.', 'g') as nome) as limpo
$$;

-- Para o dono do sistema usar aqui no SQL Editor: a pessoa já precisa existir em Authentication > Users.
create function privado.incluir_pessoa(fazenda uuid, nome_de_usuario text, nome_da_pessoa text) returns text
language plpgsql set search_path = '' as $$
declare
  pessoa uuid;
begin
  select id into pessoa from auth.users where lower(email) = privado.endereco(nome_de_usuario);
  if pessoa is null then
    raise exception 'O usuário % ainda não existe. Crie antes em Authentication > Users.', privado.endereco(nome_de_usuario);
  end if;
  insert into public.membros (usuario, fazenda_id, nome) values (pessoa, fazenda, trim(nome_da_pessoa));
  return format('%s já pode entrar.', trim(nome_da_pessoa));
end $$;

create function privado.criar_fazenda(nome_da_fazenda text, nome_de_usuario text, nome_da_pessoa text) returns text
language plpgsql set search_path = '' as $$
declare
  nova uuid;
begin
  insert into public.fazendas (nome) values (trim(nome_da_fazenda)) returning id into nova;
  return privado.incluir_pessoa(nova, nome_de_usuario, nome_da_pessoa);
end $$;

revoke all on all functions in schema privado from public, anon, authenticated;
grant usage on schema privado to authenticated;
grant execute on function privado.minha_fazenda() to authenticated;

commit;

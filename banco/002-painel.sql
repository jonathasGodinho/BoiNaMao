-- Boi na Mão: liga o banco ao painel da JG Sistemas, cria o bloqueio de fazenda e as permissões de cada pessoa.
-- Rode depois do 001-inicio.sql. Não apaga nada. Pode rodar mais de uma vez.
begin;

alter table public.fazendas add column if not exists bloqueada boolean not null default false;

-- O que cada pessoa pode fazer. Quem já entra hoje continua podendo tudo.
alter table public.membros
  add column if not exists ativo boolean not null default true,
  add column if not exists pode_lancar boolean not null default true,
  add column if not exists pode_apagar boolean not null default true,
  add column if not exists ve_dinheiro boolean not null default true;

-- Fazenda bloqueada ou pessoa desligada: não busca nem envia. Os registros continuam guardados.
create or replace function privado.minha_fazenda() returns uuid
language sql stable security definer set search_path = '' as $$
  select m.fazenda_id from public.membros m join public.fazendas f on f.id = m.fazenda_id
  where m.usuario = auth.uid() and m.ativo and not f.bloqueada
$$;

create or replace function privado.pode(o_que text) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select case o_que when 'lancar' then pode_lancar when 'apagar' then pode_apagar when 'dinheiro' then ve_dinheiro else false end
    from public.membros where usuario = auth.uid()), false)
$$;
revoke all on function privado.pode(text) from public, anon;
grant execute on function privado.pode(text) to authenticated;

-- As permissões valem aqui no banco, e não só na tela.
drop policy if exists "ver registros da fazenda" on public.registros;
create policy "ver registros da fazenda" on public.registros for select to authenticated
  using (fazenda_id = (select privado.minha_fazenda())
    and (lista not in ('vendas', 'custos') or (select privado.pode('dinheiro'))));

drop policy if exists "lancar na fazenda" on public.registros;
create policy "lancar na fazenda" on public.registros for insert to authenticated
  with check (fazenda_id = (select privado.minha_fazenda())
    and (select privado.pode('lancar'))
    and (lista not in ('vendas', 'custos') or (select privado.pode('dinheiro')))
    and (not apagado or lista = 'agendamentos' or (select privado.pode('apagar'))));

drop policy if exists "corrigir na fazenda" on public.registros;
create policy "corrigir na fazenda" on public.registros for update to authenticated
  using (fazenda_id = (select privado.minha_fazenda())
    and (select privado.pode('lancar'))
    and (lista not in ('vendas', 'custos') or (select privado.pode('dinheiro'))))
  with check (fazenda_id = (select privado.minha_fazenda())
    and (select privado.pode('lancar'))
    and (lista not in ('vendas', 'custos') or (select privado.pode('dinheiro')))
    and (not apagado or lista = 'agendamentos' or (select privado.pode('apagar'))));

-- Animal vendido precisa sair do rebanho também para quem não vê o dinheiro: aqui vão só a data e os brincos.
create or replace function public.vendas_sem_valores(desde bigint) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('lista', 'vendas', 'id', v.id, 'apagado', v.apagado, 'revisao', v.revisao, 'dados',
    jsonb_strip_nulls(jsonb_build_object('id', v.dados -> 'id', 'date', v.dados -> 'date', 'animal', v.dados -> 'animal', 'animais', v.dados -> 'animais'))
    || '{"buyer": "", "arrobas": 0, "price": 0, "total": 0}'::jsonb) order by v.revisao), '[]'::jsonb)
  from (select * from public.registros r where r.fazenda_id = privado.minha_fazenda() and r.lista = 'vendas' and r.revisao > desde
    order by r.revisao limit 1000) as v
$$;
revoke all on function public.vendas_sem_valores(bigint) from public, anon;
grant execute on function public.vendas_sem_valores(bigint) to authenticated;

-- A pessoa continua vendo o nome e a situação da fazenda dela, para o sistema poder avisar do bloqueio.
drop policy if exists "ver a propria fazenda" on public.fazendas;
create policy "ver a propria fazenda" on public.fazendas for select to authenticated
  using (id in (select m.fazenda_id from public.membros m where m.usuario = (select auth.uid())));

-- Retirar uma pessoa só tira o nome dela dos registros: não conta como mudança.
create or replace function privado.marcar_registro() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'UPDATE' and auth.uid() is null and new.alterado_por is null and old.alterado_por is not null
    and new.dados = old.dados and new.apagado = old.apagado then
    return new;
  end if;
  new.revisao := nextval('privado.revisao');
  new.alterado_em := now();
  new.alterado_por := auth.uid();
  if tg_op = 'UPDATE' and new.apagado then
    new.dados := old.dados;
  end if;
  return new;
end $$;

-- Daqui para baixo é só para o painel, que entra com a chave secreta. Os clientes não alcançam nada disto.
create or replace function public.painel_fazendas() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', f.id, 'nome', f.nome, 'bloqueada', f.bloqueada, 'criadaEm', f.criada_em,
    'registros', (select count(*) from public.registros r where r.fazenda_id = f.id and not r.apagado and r.lista not in ('abates', 'checklist', 'cadastros', 'configuracao')),
    'pessoas', (select coalesce(jsonb_agg(jsonb_build_object(
        'id', m.usuario, 'nome', m.nome, 'endereco', u.email,
        'ativo', m.ativo, 'lancar', m.pode_lancar, 'apagar', m.pode_apagar, 'dinheiro', m.ve_dinheiro,
        'ultimoUso', greatest(u.last_sign_in_at, (select max(r.alterado_em) from public.registros r where r.fazenda_id = f.id and r.alterado_por = m.usuario))
      ) order by m.nome), '[]'::jsonb)
      from public.membros m join auth.users u on u.id = m.usuario where m.fazenda_id = f.id)
  ) order by f.criada_em desc), '[]'::jsonb)
  from public.fazendas f
$$;

-- Liga a pessoa a uma fazenda que existe ou, sem ela, cria a fazenda junto. Ou faz tudo, ou nada.
create or replace function public.painel_incluir(pessoa uuid, nome_da_pessoa text, fazenda uuid default null, nome_da_fazenda text default null,
  lancar boolean default true, apagar boolean default true, dinheiro boolean default true) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  destino uuid := fazenda;
begin
  if destino is null then
    insert into public.fazendas (nome) values (trim(nome_da_fazenda)) returning id into destino;
  end if;
  insert into public.membros (usuario, fazenda_id, nome, pode_lancar, pode_apagar, ve_dinheiro)
  values (pessoa, destino, trim(nome_da_pessoa), lancar, apagar, dinheiro);
  return destino;
end $$;

create or replace function public.painel_bloquear(fazenda uuid, bloquear boolean) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  update public.fazendas set bloqueada = bloquear where id = fazenda;
  return found;
end $$;

create or replace function public.painel_ajustar(pessoa uuid, nome_da_pessoa text, entra boolean, lancar boolean, apagar boolean, dinheiro boolean) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  update public.membros set nome = trim(nome_da_pessoa), ativo = entra, pode_lancar = lancar, pode_apagar = apagar, ve_dinheiro = dinheiro
  where usuario = pessoa;
  return found;
end $$;

create or replace function public.painel_pessoa(pessoa uuid) returns text
language sql stable security definer set search_path = '' as $$
  select u.email from public.membros m join auth.users u on u.id = m.usuario where m.usuario = pessoa
$$;

revoke all on function public.painel_fazendas(), public.painel_incluir(uuid, text, uuid, text, boolean, boolean, boolean), public.painel_ajustar(uuid, text, boolean, boolean, boolean, boolean), public.painel_bloquear(uuid, boolean), public.painel_pessoa(uuid) from public, anon, authenticated;
grant execute on function public.painel_fazendas(), public.painel_incluir(uuid, text, uuid, text, boolean, boolean, boolean), public.painel_ajustar(uuid, text, boolean, boolean, boolean, boolean), public.painel_bloquear(uuid, boolean), public.painel_pessoa(uuid) to service_role;

commit;

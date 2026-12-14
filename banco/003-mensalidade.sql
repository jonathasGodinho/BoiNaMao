-- Boi na Mão: guarda quanto cada fazenda paga por mês e dá 3 dias para pagar depois do vencimento, como no PDV.
-- Rode depois do 002-painel.sql. Não apaga nada. Pode rodar mais de uma vez.
begin;

-- Fica na parte interna: só o painel lê. O cliente não vê este valor pelo sistema.
create table if not exists privado.mensalidades (
  fazenda_id uuid primary key references public.fazendas (id) on delete cascade,
  valor numeric(10, 2) not null check (valor > 0),
  dia smallint not null check (dia between 1 and 28),
  -- A mensalidade em aberto. Ao receber, passa para o mês seguinte.
  vencimento date not null,
  bloqueia boolean not null default true
);
alter table privado.mensalidades enable row level security;
revoke all on privado.mensalidades from public, anon, authenticated;

create or replace function privado.hoje() returns date
language sql stable set search_path = '' as $$ select (now() at time zone 'America/Manaus')::date $$;

-- Três dias para pagar, contados do vencimento: vence dia 10, avisa nos dias 10, 11 e 12 e bloqueia no dia 13.
create or replace function privado.bloqueada_por_atraso(fazenda uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from privado.mensalidades m where m.fazenda_id = fazenda and m.bloqueia and privado.hoje() - m.vencimento >= 3)
$$;

create or replace function privado.minha_fazenda() returns uuid
language sql stable security definer set search_path = '' as $$
  select m.fazenda_id from public.membros m join public.fazendas f on f.id = m.fazenda_id
  where m.usuario = auth.uid() and m.ativo and not f.bloqueada and not privado.bloqueada_por_atraso(f.id)
$$;

-- O sistema pergunta pela própria fazenda, para avisar a pessoa. O valor não vai junto. Nulo: nada vencido.
create or replace function public.mensalidade_vencida() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('bloqueada', privado.bloqueada_por_atraso(c.fazenda_id), 'venceu', c.vencimento, 'dias', greatest(3 - (privado.hoje() - c.vencimento), 0))
  from public.membros m join privado.mensalidades c on c.fazenda_id = m.fazenda_id
  where m.usuario = auth.uid() and c.bloqueia and privado.hoje() >= c.vencimento
$$;
revoke all on function public.mensalidade_vencida() from public, anon;
grant execute on function public.mensalidade_vencida() to authenticated;

-- Daqui para baixo é só para o painel.
-- Sem valor, a fazenda fica sem mensalidade. Sem data, vale o próximo dia de vencimento depois de hoje.
create or replace function public.painel_mensalidade(fazenda uuid, valor_mensal numeric, dia_vencimento integer, proximo date default null, bloquear_sozinho boolean default true) returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  mes date := date_trunc('month', privado.hoje())::date;
  data date := proximo;
begin
  if not exists (select 1 from public.fazendas where id = fazenda) then
    return false;
  end if;
  if valor_mensal is null then
    delete from privado.mensalidades where fazenda_id = fazenda;
    return true;
  end if;
  if data is null then
    data := mes + (dia_vencimento - 1);
    if data <= privado.hoje() then
      data := (mes + interval '1 month')::date + (dia_vencimento - 1);
    end if;
  end if;
  insert into privado.mensalidades (fazenda_id, valor, dia, vencimento, bloqueia) values (fazenda, valor_mensal, dia_vencimento, data, bloquear_sozinho)
  on conflict (fazenda_id) do update set valor = excluded.valor, dia = excluded.dia, vencimento = excluded.vencimento, bloqueia = excluded.bloqueia;
  return true;
end $$;

-- Recebeu: o vencimento passa para o mês seguinte. Só vale para a data que estava na tela, para dois cliques não contarem dois meses.
create or replace function public.painel_receber(fazenda uuid, vencimento_pago date) returns date
language sql security definer set search_path = '' as $$
  update privado.mensalidades m set vencimento = (date_trunc('month', m.vencimento) + interval '1 month')::date + (m.dia - 1)
  where m.fazenda_id = fazenda and m.vencimento = vencimento_pago
  returning m.vencimento
$$;

create or replace function public.painel_mensalidades() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_object_agg(m.fazenda_id, jsonb_build_object('valor', m.valor, 'dia', m.dia, 'vencimento', m.vencimento, 'bloqueia', m.bloqueia,
    'venceu', privado.hoje() >= m.vencimento, 'atraso', greatest(privado.hoje() - m.vencimento, 0), 'bloqueada', privado.bloqueada_por_atraso(m.fazenda_id))), '{}'::jsonb)
  from privado.mensalidades m
$$;

revoke all on function privado.hoje(), privado.bloqueada_por_atraso(uuid) from public, anon, authenticated;
revoke all on function public.painel_mensalidade(uuid, numeric, integer, date, boolean), public.painel_receber(uuid, date), public.painel_mensalidades() from public, anon, authenticated;
grant execute on function public.painel_mensalidade(uuid, numeric, integer, date, boolean), public.painel_receber(uuid, date), public.painel_mensalidades() to service_role;

commit;

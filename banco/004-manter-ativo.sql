-- Boi na Mão: evita que o Supabase grátis pause o banco por falta de uso.
-- Uma vez por dia a Vercel chama public.manter_ativo(), que grava a hora do último sinal numa linha só.
-- Não guarda nenhum dado de cliente. Rode depois do 003-mensalidade.sql. Não apaga nada. Pode rodar mais de uma vez.
begin;

create table if not exists privado.sinal (
  id smallint primary key default 1 check (id = 1),
  em timestamptz not null default now(),
  vezes bigint not null default 0
);
alter table privado.sinal enable row level security;
revoke all on privado.sinal from public, anon, authenticated;
insert into privado.sinal (id) values (1) on conflict (id) do nothing;

-- Grava no máximo uma vez por minuto, para ninguém encher o banco de chamadas. Devolve a hora do último sinal.
create or replace function public.manter_ativo() returns timestamptz
language sql volatile security definer set search_path = '' as $$
  with gravou as (
    update privado.sinal set em = now(), vezes = vezes + 1
    where id = 1 and em < now() - interval '1 minute'
    returning em
  )
  select coalesce((select em from gravou), (select em from privado.sinal where id = 1))
$$;
revoke all on function public.manter_ativo() from public;
grant execute on function public.manter_ativo() to anon, authenticated, service_role;

commit;

-- Reforço: o próprio banco também dá o sinal todo dia às 12h (UTC). Se o pg_cron não estiver disponível, só avisa e segue.
do $$
begin
  create extension if not exists pg_cron;
  perform cron.schedule('boinamao-manter-ativo', '0 12 * * *', 'select public.manter_ativo()');
exception when others then
  raise notice 'Reforço do pg_cron não ativado: %', sqlerrm;
end
$$;

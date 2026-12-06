-- Appliquer après la migration Mobile Money du 30 novembre 2026.
begin;

alter table public.purchases add column if not exists saspay_sandbox boolean not null default false;
alter table public.purchases drop constraint if exists purchases_provider_check;
alter table public.purchases add constraint purchases_provider_check
  check (provider in ('stripe', 'cinetpay', 'saspay'));

-- Enregistrer le paiement et donner accès au cours dans une seule transaction.
create or replace function public.complete_saspay_purchase(purchase_id uuid, session_id text)
returns text
language plpgsql
set search_path = ''
as $$
declare
  purchase public.purchases%rowtype;
begin
  select * into purchase from public.purchases
   where id = purchase_id and provider = 'saspay' and provider_tx = session_id
   for update;
  if not found then
    raise exception 'Achat SasPay introuvable';
  end if;
  if purchase.status <> 'pending' then
    return purchase.status;
  end if;

  insert into public.enrollments (user_id, course_id, source)
    values (purchase.user_id, purchase.course_id, 'mobile')
    on conflict (user_id, course_id) do nothing;
  update public.purchases set status = 'paid' where id = purchase.id;
  return 'paid';
end;
$$;

revoke all on function public.complete_saspay_purchase(uuid, text) from public, anon, authenticated;
grant execute on function public.complete_saspay_purchase(uuid, text) to service_role;

commit;

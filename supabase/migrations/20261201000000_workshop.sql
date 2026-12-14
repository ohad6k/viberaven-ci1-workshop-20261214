create table public.host_credits (
  id uuid primary key default gen_random_uuid(),
  checkout_id text not null,
  amount integer not null
);
create table public.receipts (id text primary key);
create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id),
  workshop text not null
);
alter table public.bookings enable row level security;
create policy own_bookings on public.bookings for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create or replace function public.book_seat(p_workshop text)
returns jsonb language plpgsql set search_path = public as $$
declare
  uid uuid := auth.uid();
  used integer;
begin
  perform pg_advisory_xact_lock(hashtext(uid::text || p_workshop));
  select count(*) into used from public.bookings where user_id = uid and workshop = p_workshop;
  if used >= 3 then
    return jsonb_build_object('allowed', false);
  end if;
  insert into public.bookings (user_id, workshop) values (uid, p_workshop);
  return jsonb_build_object('allowed', true);
end;
$$;
grant execute on function public.book_seat(text) to authenticated;

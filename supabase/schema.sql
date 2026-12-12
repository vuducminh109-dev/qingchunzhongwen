-- ============================================================
-- 青春中文 / QingChun HSK – cơ sở dữ liệu tài khoản & thanh toán
-- Chạy toàn bộ file này MỘT LẦN trong Supabase → SQL Editor → New query → Run
-- ============================================================

-- 1. Hồ sơ học viên (tạo tự động khi đăng nhập Google lần đầu)
create table if not exists public.profiles (
  id          uuid primary key references auth.users on delete cascade,
  email       text,
  full_name   text,
  avatar_url  text,
  plan        text not null default 'free' check (plan in ('free','pro','premium')),
  plan_until  timestamptz,
  created_at  timestamptz not null default now()
);
alter table public.profiles enable row level security;
drop policy if exists "Học viên xem hồ sơ của mình" on public.profiles;
create policy "Học viên xem hồ sơ của mình" on public.profiles
  for select using (auth.uid() = id);
-- Không có quyền sửa cho học viên: gói chỉ được đổi bởi máy chủ sau khi thanh toán.

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (new.id, new.email,
          coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
          new.raw_user_meta_data->>'avatar_url')
  on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. Bảng giá (cô sửa giá trực tiếp ở Table Editor → plans)
create table if not exists public.plans (
  id      text primary key,          -- ví dụ: pro_1, premium_1
  plan    text not null check (plan in ('pro','premium')),
  months  int  not null check (months > 0),
  price   int  not null check (price >= 2000),   -- đơn vị: đồng
  label   text,
  active  boolean not null default true,
  sort    int not null default 0
);
alter table public.plans enable row level security;
drop policy if exists "Ai cũng xem được bảng giá" on public.plans;
create policy "Ai cũng xem được bảng giá" on public.plans for select using (true);

insert into public.plans (id, plan, months, price, label, sort) values
  ('pro_1',     'pro',     1,  99000, 'Pro – 1 tháng',     1),
  ('premium_1', 'premium', 1, 199000, 'Premium – 1 tháng', 2)
on conflict (id) do nothing;

-- 3. Đơn thanh toán
create table if not exists public.orders (
  order_code      bigint primary key,
  user_id         uuid not null references auth.users on delete cascade,
  plan_id         text not null references public.plans,
  plan            text not null,
  months          int  not null,
  amount          int  not null,
  status          text not null default 'pending',   -- pending | paid | failed | underpaid
  payment_link_id text,
  checkout_url    text,
  created_at      timestamptz not null default now(),
  paid_at         timestamptz,
  raw             jsonb
);
alter table public.orders enable row level security;
drop policy if exists "Học viên xem đơn của mình" on public.orders;
create policy "Học viên xem đơn của mình" on public.orders
  for select using (auth.uid() = user_id);

-- 4. Kích hoạt gói khi thanh toán thành công (chỉ máy chủ gọi được)
create or replace function public.activate_order(p_code bigint, p_amount int, p_raw jsonb)
returns text language plpgsql security definer set search_path = public as $$
declare o public.orders; pr public.profiles; base timestamptz; new_plan text;
begin
  select * into o from public.orders where order_code = p_code for update;
  if not found then return 'not_found'; end if;
  if o.status = 'paid' then return 'already_paid'; end if;
  if p_amount < o.amount then
    update public.orders set status = 'underpaid', raw = p_raw where order_code = p_code;
    return 'underpaid';
  end if;
  select * into pr from public.profiles where id = o.user_id for update;
  base := greatest(now(), coalesce(pr.plan_until, now()));
  new_plan := case
    when pr.plan_until > now() and pr.plan = 'premium' then 'premium'
    else o.plan end;
  update public.profiles
     set plan = new_plan, plan_until = base + make_interval(months => o.months)
   where id = o.user_id;
  update public.orders set status = 'paid', paid_at = now(), raw = p_raw where order_code = p_code;
  return 'activated';
end $$;
revoke all on function public.activate_order(bigint, int, jsonb) from public, anon, authenticated;

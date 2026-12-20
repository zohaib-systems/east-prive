create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  sku text not null unique,
  name text not null check (char_length(name) between 1 and 100),
  subtitle text not null check (char_length(subtitle) between 1 and 180),
  price_pkr integer not null check (price_pkr between 1 and 10000000),
  compare_at_price_pkr integer not null check (
    compare_at_price_pkr >= price_pkr and compare_at_price_pkr <= 10000000
  ),
  image_url text not null check (char_length(image_url) between 1 and 2048),
  category text not null check (category in ('Everyday', 'Luxury')),
  description text not null check (char_length(description) between 1 and 3000),
  notes jsonb not null check (
    jsonb_typeof(notes) = 'object'
    and notes ? 'top'
    and notes ? 'heart'
    and notes ? 'base'
  ),
  longevity text not null check (char_length(longevity) between 1 and 80),
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique default (
    'EP-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12))
  ),
  customer_name text not null check (char_length(customer_name) between 1 and 100),
  customer_phone text not null check (char_length(customer_phone) between 7 and 20),
  city text not null check (char_length(city) between 1 and 80),
  address text not null check (char_length(address) between 1 and 300),
  status text not null default 'awaiting_whatsapp_confirmation' check (
    status in (
      'awaiting_whatsapp_confirmation',
      'confirmed',
      'processing',
      'shipped',
      'delivered',
      'cancelled'
    )
  ),
  payment_method text not null default 'cod' check (payment_method = 'cod'),
  subtotal_pkr integer not null check (subtotal_pkr > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_slug text not null,
  product_name text not null,
  quantity integer not null check (quantity between 1 and 10),
  unit_price_pkr integer not null check (unit_price_pkr > 0)
);

create index orders_created_at_idx on public.orders (created_at desc);
create index orders_status_idx on public.orders (status);
create index order_items_order_id_idx on public.order_items (order_id);

create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.admin_users where user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

alter table public.products enable row level security;
alter table public.admin_users enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

revoke all on table public.products, public.admin_users, public.orders, public.order_items
from anon, authenticated;

grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
grant select on public.admin_users to authenticated;
grant select, update on public.orders to authenticated;
grant select on public.order_items to authenticated;

create policy "Public can read active products"
on public.products for select
to anon, authenticated
using (is_active or (select public.is_admin()));

create policy "Admins can insert products"
on public.products for insert
to authenticated
with check ((select public.is_admin()));

create policy "Admins can update products"
on public.products for update
to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

create policy "Admins can delete products"
on public.products for delete
to authenticated
using ((select public.is_admin()));

create policy "Admins can read their own membership"
on public.admin_users for select
to authenticated
using (user_id = (select auth.uid()));

create policy "Admins can read orders"
on public.orders for select
to authenticated
using ((select public.is_admin()));

create policy "Admins can update orders"
on public.orders for update
to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

create policy "Admins can read order items"
on public.order_items for select
to authenticated
using ((select public.is_admin()));

create function public.place_cod_order(
  p_customer_name text,
  p_customer_phone text,
  p_city text,
  p_address text,
  p_items jsonb
)
returns table(order_number text, subtotal_pkr integer)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_order_id uuid;
  v_order_number text;
  v_total integer := 0;
  v_item jsonb;
  v_slug text;
  v_quantity integer;
  v_product public.products%rowtype;
begin
  if char_length(coalesce(trim(p_customer_name), '')) not between 1 and 100
    or char_length(regexp_replace(coalesce(p_customer_phone, ''), '[^0-9]', '', 'g')) not between 7 and 15
    or char_length(coalesce(trim(p_city), '')) not between 1 and 80
    or char_length(coalesce(trim(p_address), '')) not between 1 and 300
    or coalesce(jsonb_typeof(p_items), '') <> 'array' then
    raise exception 'Invalid order details.' using errcode = '22023';
  end if;
  if jsonb_array_length(p_items) not between 1 and 20 then
    raise exception 'Invalid order details.' using errcode = '22023';
  end if;

  for v_item in select value from jsonb_array_elements(p_items)
  loop
    v_slug := v_item->>'productId';
    if v_slug is null or v_slug !~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'
      or coalesce(v_item->>'quantity', '') !~ '^[1-9][0-9]?$' then
      raise exception 'Invalid order item.' using errcode = '22023';
    end if;

    v_quantity := (v_item->>'quantity')::integer;
    if v_quantity > 10 then
      raise exception 'Order quantities cannot exceed ten.' using errcode = '22023';
    end if;

    select * into v_product
    from public.products
    where slug = v_slug and is_active = true;
    if not found then
      raise exception 'A selected product is no longer available.' using errcode = '22023';
    end if;

    v_total := v_total + v_product.price_pkr * v_quantity;
  end loop;

  insert into public.orders (customer_name, customer_phone, city, address, subtotal_pkr)
  values (
    trim(p_customer_name),
    regexp_replace(trim(p_customer_phone), '[^0-9]', '', 'g'),
    trim(p_city),
    trim(p_address),
    v_total
  )
  returning id, orders.order_number into v_order_id, v_order_number;

  for v_item in select value from jsonb_array_elements(p_items)
  loop
    v_slug := v_item->>'productId';
    v_quantity := (v_item->>'quantity')::integer;
    select * into v_product
    from public.products
    where slug = v_slug and is_active = true;

    insert into public.order_items (
      order_id, product_slug, product_name, quantity, unit_price_pkr
    )
    values (v_order_id, v_product.slug, v_product.name, v_quantity, v_product.price_pkr);
  end loop;

  return query select v_order_number, v_total;
end;
$$;

revoke all on function public.place_cod_order(text, text, text, text, jsonb) from public;
grant execute on function public.place_cod_order(text, text, text, text, jsonb) to anon, authenticated;

create function public.lookup_cod_order(p_order_number text, p_customer_phone text)
returns table(
  order_number text,
  status text,
  subtotal_pkr integer,
  created_at timestamptz
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select o.order_number, o.status, o.subtotal_pkr, o.created_at
  from public.orders o
  where upper(o.order_number) = upper(trim(p_order_number))
    and o.customer_phone = regexp_replace(trim(p_customer_phone), '[^0-9]', '', 'g')
  limit 1;
$$;

revoke all on function public.lookup_cod_order(text, text) from public;
grant execute on function public.lookup_cod_order(text, text) to anon, authenticated;

insert into public.products (
  slug, sku, name, subtitle, price_pkr, compare_at_price_pkr, image_url,
  category, description, notes, longevity, sort_order
) values
(
  'zarar', 'EP-ZAR-100', 'Zarar', 'Fresh. Confident. Everyday.', 2500, 3200,
  '/images/zarar.jpg', 'Everyday',
  'Crisp citrus and cool herbs open into an aromatic heart, before settling into a warm, refined woody finish. An effortless signature for workdays and everything after.',
  '{"top":"Bergamot, green citrus, cool mint","heart":"Lavender, aromatic spices, geranium","base":"Sandalwood, cedarwood, clean musk"}',
  '6–8 hours', 1
),
(
  'janan', 'EP-JAN-100', 'Janan', 'Smooth. Warm. Unmistakable.', 2500, 3200,
  '/images/janan.jpg', 'Everyday',
  'Bright fruity accords meet gentle spice and a rich amber-musk finish. A versatile, quietly confident scent for every gathering and every season.',
  '{"top":"Sweet orange, bergamot, crisp fruit","heart":"Warm spices, soft vanilla, subtle florals","base":"Golden amber, white musk, smooth woods"}',
  '7–9 hours', 2
),
(
  'oud-elite', 'EP-OUD-100', 'Oud Elite', 'Deep. Regal. Made to linger.', 3500, 4500,
  '/images/oud-elite.jpg', 'Luxury',
  'A bold oriental blend of smoky oud, saffron, golden amber and warm leather. Rich, considered and made for evenings that call for something memorable.',
  '{"top":"Saffron, cardamom, warm spices","heart":"Oud wood, damask rose, smoky incense","base":"Rich amber, fine leather, sandalwood"}',
  '8–10+ hours', 3
),
(
  'sauvage', 'EP-SAU-100', 'Sauvage', 'Magnetic. Bold. Always noticed.', 3500, 4500,
  '/images/sauvage.jpg', 'Luxury',
  'A vivid rush of bergamot and pepper gives way to aromatic lavender and a smooth, woody trail. Fresh, powerful and full of character.',
  '{"top":"Bergamot, fresh black pepper","heart":"Sichuan pepper, lavender, patchouli","base":"Ambroxan, cedarwood, labdanum"}',
  '8–10+ hours', 4
)
on conflict (slug) do nothing;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

create policy "Public can view product images"
on storage.objects for select
to public
using (bucket_id = 'product-images');

create policy "Admins can upload product images"
on storage.objects for insert
to authenticated
with check (bucket_id = 'product-images' and (select public.is_admin()));

create policy "Admins can update product images"
on storage.objects for update
to authenticated
using (bucket_id = 'product-images' and (select public.is_admin()))
with check (bucket_id = 'product-images' and (select public.is_admin()));

create policy "Admins can delete product images"
on storage.objects for delete
to authenticated
using (bucket_id = 'product-images' and (select public.is_admin()));

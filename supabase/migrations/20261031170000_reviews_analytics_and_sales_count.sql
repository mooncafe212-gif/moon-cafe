-- MOON customer reviews, privacy-light analytics, and staff-entered sales tallies.

alter table public.menu_items
  add column if not exists sales_count integer not null default 0;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'menu_items_sales_count_nonnegative'
      and conrelid = 'public.menu_items'::regclass
  ) then
    alter table public.menu_items
      add constraint menu_items_sales_count_nonnegative check (sales_count >= 0);
  end if;
end
$$;

create table if not exists public.site_analytics_events (
  id uuid primary key default gen_random_uuid(),
  event_type text not null check (event_type in ('page_view','product_view','menu_search')),
  page_path text not null default '/',
  menu_item_id uuid references public.menu_items(id) on delete set null,
  session_id uuid not null,
  created_at timestamptz not null default now(),
  constraint site_analytics_page_path_length check (char_length(page_path) between 1 and 160),
  constraint site_analytics_product_event_item check (event_type <> 'product_view' or menu_item_id is not null)
);

create index if not exists idx_site_analytics_created_at
  on public.site_analytics_events(created_at desc);
create index if not exists idx_site_analytics_event_item_created
  on public.site_analytics_events(event_type, menu_item_id, created_at desc);
create index if not exists idx_site_analytics_session_created
  on public.site_analytics_events(session_id, created_at desc);

alter table public.site_analytics_events enable row level security;

grant insert on public.site_analytics_events to anon, authenticated;
grant select on public.site_analytics_events to authenticated;

drop policy if exists "MOON public records aggregate analytics" on public.site_analytics_events;
create policy "MOON public records aggregate analytics"
  on public.site_analytics_events
  for insert to anon, authenticated
  with check (
    event_type in ('page_view','product_view','menu_search')
    and char_length(page_path) between 1 and 160
    and (event_type <> 'product_view' or menu_item_id is not null)
    and session_id is not null
  );

drop policy if exists "MOON staff reads analytics" on public.site_analytics_events;
create policy "MOON staff reads analytics"
  on public.site_analytics_events
  for select to authenticated
  using (private.moon_can_edit());

create table if not exists public.customer_reviews (
  id uuid primary key default gen_random_uuid(),
  display_name text not null default 'MOON Guest',
  rating smallint not null check (rating between 1 and 5),
  message text not null default '',
  locale text not null default 'en' check (locale in ('en','ar')),
  status text not null default 'pending' check (status in ('pending','approved','hidden')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint customer_reviews_name_length check (char_length(display_name) between 1 and 80),
  constraint customer_reviews_message_length check (char_length(message) <= 1000)
);

create index if not exists idx_customer_reviews_status_created
  on public.customer_reviews(status, created_at desc);

alter table public.customer_reviews enable row level security;

grant select, insert on public.customer_reviews to anon, authenticated;
grant update on public.customer_reviews to authenticated;

drop policy if exists "MOON public reads approved reviews" on public.customer_reviews;
create policy "MOON public reads approved reviews"
  on public.customer_reviews
  for select to anon, authenticated
  using (status = 'approved');

drop policy if exists "MOON public submits pending reviews" on public.customer_reviews;
create policy "MOON public submits pending reviews"
  on public.customer_reviews
  for insert to anon, authenticated
  with check (
    status = 'pending'
    and rating between 1 and 5
    and char_length(display_name) between 1 and 80
    and char_length(message) <= 1000
    and locale in ('en','ar')
  );

drop policy if exists "MOON staff reads review inbox" on public.customer_reviews;
create policy "MOON staff reads review inbox"
  on public.customer_reviews
  for select to authenticated
  using (private.moon_can_edit());

drop policy if exists "MOON staff moderates reviews" on public.customer_reviews;
create policy "MOON staff moderates reviews"
  on public.customer_reviews
  for update to authenticated
  using (private.moon_can_edit())
  with check (
    private.moon_can_edit()
    and status in ('pending','approved','hidden')
  );

create or replace function public.moon_save_menu_item(
  p_item_id uuid,
  p_item jsonb,
  p_variants jsonb
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $function$
declare
  v_item_id uuid;
begin
  if not private.moon_can_edit() then
    raise exception 'You do not have permission to manage menu items.'
      using errcode = '42501';
  end if;

  if jsonb_typeof(p_item) <> 'object' then
    raise exception 'Menu item data must be an object.';
  end if;

  if jsonb_typeof(coalesce(p_variants, '[]'::jsonb)) <> 'array' then
    raise exception 'Menu variants must be an array.';
  end if;

  if nullif(btrim(p_item->>'name'), '') is null
     or nullif(btrim(p_item->>'slug'), '') is null then
    raise exception 'A menu item name and slug are required.';
  end if;

  if coalesce((p_item->>'base_price')::numeric, -1) < 0 then
    raise exception 'Menu item price must be zero or greater.';
  end if;

  if coalesce((p_item->>'sales_count')::integer, 0) < 0 then
    raise exception 'Sales count must be zero or greater.';
  end if;

  if p_item_id is null then
    insert into public.menu_items (
      category_id, name, name_ar, slug, description, description_ar,
      image_url, base_price, currency, sales_count, tags, allergens,
      is_available, is_featured, is_published, sort_order, updated_at
    ) values (
      nullif(p_item->>'category_id', '')::uuid,
      btrim(p_item->>'name'),
      nullif(btrim(p_item->>'name_ar'), ''),
      btrim(p_item->>'slug'),
      coalesce(p_item->>'description', ''),
      coalesce(p_item->>'description_ar', ''),
      coalesce(p_item->>'image_url', ''),
      (p_item->>'base_price')::numeric,
      coalesce(nullif(upper(p_item->>'currency'), ''), 'EGP'),
      coalesce((p_item->>'sales_count')::integer, 0),
      coalesce(array(select jsonb_array_elements_text(coalesce(p_item->'tags', '[]'::jsonb))), '{}'::text[]),
      coalesce(array(select jsonb_array_elements_text(coalesce(p_item->'allergens', '[]'::jsonb))), '{}'::text[]),
      coalesce((p_item->>'is_available')::boolean, true),
      coalesce((p_item->>'is_featured')::boolean, false),
      coalesce((p_item->>'is_published')::boolean, false),
      coalesce((p_item->>'sort_order')::integer, 0),
      now()
    )
    returning id into v_item_id;
  else
    update public.menu_items
    set category_id = nullif(p_item->>'category_id', '')::uuid,
        name = btrim(p_item->>'name'),
        name_ar = nullif(btrim(p_item->>'name_ar'), ''),
        slug = btrim(p_item->>'slug'),
        description = coalesce(p_item->>'description', ''),
        description_ar = coalesce(p_item->>'description_ar', ''),
        image_url = coalesce(p_item->>'image_url', ''),
        base_price = (p_item->>'base_price')::numeric,
        currency = coalesce(nullif(upper(p_item->>'currency'), ''), 'EGP'),
        sales_count = coalesce((p_item->>'sales_count')::integer, 0),
        tags = coalesce(array(select jsonb_array_elements_text(coalesce(p_item->'tags', '[]'::jsonb))), '{}'::text[]),
        allergens = coalesce(array(select jsonb_array_elements_text(coalesce(p_item->'allergens', '[]'::jsonb))), '{}'::text[]),
        is_available = coalesce((p_item->>'is_available')::boolean, true),
        is_featured = coalesce((p_item->>'is_featured')::boolean, false),
        is_published = coalesce((p_item->>'is_published')::boolean, false),
        sort_order = coalesce((p_item->>'sort_order')::integer, 0),
        updated_at = now()
    where id = p_item_id
    returning id into v_item_id;

    if v_item_id is null then
      raise exception 'The menu item no longer exists. Refresh and try again.';
    end if;
  end if;

  delete from public.menu_variants
  where menu_item_id = v_item_id;

  if jsonb_array_length(coalesce(p_variants, '[]'::jsonb)) > 0 then
    if exists (
      select 1
      from jsonb_array_elements(coalesce(p_variants, '[]'::jsonb)) as variant(value)
      where nullif(btrim(variant.value->>'name'), '') is null
         or coalesce((variant.value->>'price')::numeric, -1) < 0
    ) then
      raise exception 'Each menu size needs a name and a valid non-negative price.';
    end if;

    insert into public.menu_variants (menu_item_id, name, price, sort_order, is_available)
    select v_item_id,
           btrim(variant.value->>'name'),
           (variant.value->>'price')::numeric,
           variant.ordinality::integer,
           true
    from jsonb_array_elements(coalesce(p_variants, '[]'::jsonb))
      with ordinality as variant(value, ordinality);
  end if;

  return v_item_id;
end;
$function$;

revoke all on function public.moon_save_menu_item(uuid, jsonb, jsonb) from public, anon;
grant execute on function public.moon_save_menu_item(uuid, jsonb, jsonb) to authenticated;

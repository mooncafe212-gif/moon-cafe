alter table public.profiles
  add column if not exists is_active boolean not null default true;

create or replace function private.current_moon_role()
returns text
language sql
stable
security definer
set search_path = ''
as $function$
  select role
  from public.profiles
  where id = (select auth.uid())
    and is_active = true
  limit 1
$function$;

create or replace function private.bump_staff_access_version()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if tg_op = 'UPDATE' then
    if old.role is not distinct from new.role
       and old.is_active is not distinct from new.is_active then
      return new;
    end if;
  end if;

  insert into public.staff_access_version (id, version, changed_at)
  values (1, 2, now())
  on conflict (id) do update
    set version = public.staff_access_version.version + 1,
        changed_at = now();

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$function$;

drop policy if exists "MOON staff read access version" on public.staff_access_version;
create policy "Authenticated can read staff access version"
  on public.staff_access_version
  for select to authenticated
  using (true);
grant select on public.staff_access_version to authenticated;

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

  if p_item_id is null then
    insert into public.menu_items (
      category_id, name, name_ar, slug, description, description_ar,
      image_url, base_price, currency, tags, allergens,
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

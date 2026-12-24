with product_text as (
  select
    i.id,
    coalesce(nullif(btrim(i.name), ''), 'MOON favourite') as name_en,
    coalesce(nullif(btrim(i.name_ar), ''), nullif(btrim(i.name), ''), 'اختيار MOON') as name_ar,
    coalesce(c.slug, '') as category_slug
  from public.menu_items i
  left join public.menu_categories c on c.id = i.category_id
)
update public.menu_items i
set
  description = case
    when p.category_slug = 'smoothies'
      then 'A chilled, fruit-forward smoothie with the ' || p.name_en || ' flavour at the centre.'
    when p.category_slug = 'milkshakes'
      then 'A creamy, chilled milkshake with the ' || p.name_en || ' flavour blended into every sip.'
    when p.category_slug = 'fresh-juice'
      then 'A refreshing ' || p.name_en || ' blend, prepared fresh and served chilled.'
    when p.category_slug = 'coffee'
      then 'A coffeehouse classic made around ' || p.name_en || ', prepared for a balanced MOON coffee moment.'
    when p.category_slug = 'tea-hot-drinks'
      then 'A comforting ' || p.name_en || ' drink, prepared warm for a gentle pause.'
    when p.category_slug = 'soft-drinks-mojito'
      then 'A refreshing ' || p.name_en || ' served chilled for a cool, easy sip.'
    when p.category_slug = 'iced-coffee-frappe'
      then 'A chilled coffee treat built around ' || p.name_en || ', with a smooth, refreshing finish.'
    when p.category_slug = 'ice-cream'
      then 'A cool, creamy serving of ' || p.name_en || ', made for a simple sweet treat.'
    when p.category_slug = 'lattes'
      then 'A smooth ' || p.name_en || ', freshly prepared with a mellow coffee finish.'
    when p.category_slug = 'cappuccino-hot-drinks'
      then 'A warm ' || p.name_en || ', prepared with a smooth texture and comforting flavour.'
    when p.category_slug = 'signature-smoothies'
      then 'A signature MOON creation named ' || p.name_en || ', blended into a chilled smoothie with a fresh, fruity character.'
    when p.category_slug = 'fruit-milk-smoothies'
      then 'A chilled smoothie combining ' || p.name_en || ' in a creamy, fruit-led blend.'
    else
      'A MOON menu favourite: ' || p.name_en || ', prepared with care and served just the way you like it.'
  end,
  description_ar = case
    when p.category_slug = 'smoothies'
      then 'سموذي بارد بطابع فاكهي واضح، يبرز فيه مذاق ' || p.name_ar || '.'
    when p.category_slug = 'milkshakes'
      then 'ميلك شيك كريمي وبارد بنكهة ' || p.name_ar || '، مثالي للحظات الحلوة.'
    when p.category_slug = 'fresh-juice'
      then 'مشروب ' || p.name_ar || ' يُحضّر طازجًا ويُقدّم باردًا لانتعاش خفيف.'
    when p.category_slug = 'coffee'
      then 'قهوة ' || p.name_ar || ' محضّرة بعناية لتستمتع بكوب متوازن في أي وقت.'
    when p.category_slug = 'tea-hot-drinks'
      then 'كوب دافئ من ' || p.name_ar || '، محضّر ليمنحك لحظة هادئة ومريحة.'
    when p.category_slug = 'soft-drinks-mojito'
      then 'مشروب ' || p.name_ar || ' منعش يُقدّم باردًا لانتعاش سريع ولذيذ.'
    when p.category_slug = 'iced-coffee-frappe'
      then 'مشروب قهوة بارد ' || p.name_ar || '، بطعم ناعم ولمسة منعشة.'
    when p.category_slug = 'ice-cream'
      then 'آيس كريم ' || p.name_ar || ' كريمي وبارد، مثالي كتحلية خفيفة.'
    when p.category_slug in ('lattes','cappuccino-hot-drinks')
      then 'مشروب ' || p.name_ar || ' دافئ ومُحضّر بعناية بقوام ناعم ومذاق متوازن.'
    when p.category_slug = 'signature-smoothies'
      then 'اختيار مميز من MOON باسم ' || p.name_ar || '، سموذي بارد بطابع فاكهي منعش.'
    when p.category_slug = 'fruit-milk-smoothies'
      then 'سموذي بارد يجمع ' || p.name_ar || ' في مزيج فاكهي كريمي.'
    else
      'أحد اختيارات MOON المميزة: ' || p.name_ar || '، يُحضّر بعناية ويُقدّم ليستمتع به الجميع.'
  end
from product_text p
where p.id = i.id
  and (nullif(btrim(i.description), '') is null or nullif(btrim(i.description_ar), '') is null);

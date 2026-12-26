const CONFIG = window.MOON_CONFIG || { supabaseUrl: '', supabaseAnonKey: '' };
const hasSupabaseConfig = Boolean(CONFIG.supabaseUrl && CONFIG.supabaseAnonKey);
const MOON_SUPABASE_IMPORT_TIMEOUT_MS = 6500;
const MOON_SUPABASE_REQUEST_TIMEOUT_MS = 10000;
function moonSupabaseFetch(input, init={}) {
  const controller = new AbortController();
  const callerSignal = init?.signal;
  const abortFromCaller = () => controller.abort();
  if (callerSignal?.aborted) controller.abort();
  else callerSignal?.addEventListener?.('abort', abortFromCaller, { once:true });
  const timeoutId = window.setTimeout(() => controller.abort(), MOON_SUPABASE_REQUEST_TIMEOUT_MS);
  return fetch(input, { ...init, signal:controller.signal }).catch(error => {
    if (controller.signal.aborted && !callerSignal?.aborted) {
      const timeoutError = new Error('The café service did not respond within 10 seconds. Check the connection and try again.');
      timeoutError.name = 'TimeoutError';
      throw timeoutError;
    }
    throw error;
  }).finally(() => {
    window.clearTimeout(timeoutId);
    callerSignal?.removeEventListener?.('abort', abortFromCaller);
  });
}
// A blocked CDN or unreachable database must not trap visitors behind the static loading screen.
let createClient = null;
if (hasSupabaseConfig) {
  let importTimer = 0;
  try {
    createClient = await Promise.race([
      import('https://esm.sh/@supabase/supabase-js@2').then(module => module.createClient),
      new Promise((_, reject) => {
        importTimer = window.setTimeout(() => reject(new Error('Supabase client library loading timed out.')), MOON_SUPABASE_IMPORT_TIMEOUT_MS);
      })
    ]);
  } catch (error) {
    console.error('MOON database client could not initialize:', error);
  } finally {
    window.clearTimeout(importTimer);
  }
}
const client = createClient ? createClient(CONFIG.supabaseUrl, CONFIG.supabaseAnonKey, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
  db: { retry:false },
  global: { fetch:moonSupabaseFetch }
}) : null;
// The public menu is read without any saved login, so an old or broken staff session in one browser cannot block it.
const publicClient = createClient ? createClient(CONFIG.supabaseUrl, CONFIG.supabaseAnonKey, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: 'moon-public-reader' },
  db: { retry:false },
  global: { fetch:moonSupabaseFetch }
}) : null;
const MOON_MENU_CACHE_KEY = 'moon-menu-snapshot-v1';
const MOON_SNAPSHOT_FIELDS = ['settings','categories','items','offers','offerItems','events','tourSteps'];
let moonMenuRetries = 0;
// A failed request is tried once more before it counts as an error.
async function moonRead(query) {
  let result = await query();
  if (result.error) {
    await new Promise(resolve => window.setTimeout(resolve, 700));
    result = await query();
  }
  return result;
}


const AR_UI = {
  "Home":"الرئيسية","Menu":"القائمة","Offers":"العروض","About":"عن MOON","Visit":"زورونا","EXPLORE MENU":"استكشف القائمة",
  "A little slower. A little better.":"على مهل… بمذاق أفضل.","Make time for something good.":"اجعل وقتك لأشياء جميلة.","Thoughtfully made coffee, fresh favourites, and a calm place to pause.":"قهوة مُحضّرة بعناية، اختيارات طازجة، ومكان هادئ للاستراحة.","Thoughtful coffee, made with care. Find your usual, discover something new, and stay for the moment.":"قهوة محضّرة بعناية. استمتع بمذاقك المعتاد، واكتشف شيئًا جديدًا، وخذ وقتك للحظة هادئة.",
  "MADE FOR YOUR KIND OF MOMENT":"للحظتك الخاصة","EXPLORE THE MENU":"استكشف القائمة","SEE THE OFFERS":"اكتشف العروض",
  "A LITTLE MORE MOON":"المزيد من MOON","THE GOOD THINGS":"الأشياء الجميلة","Something special is always brewing.":"هناك دائمًا شيء مميز يُحضّر.","Check back for seasonal favourites and thoughtful little combinations from MOON.":"ترقّبوا نكهات موسمية وتوليفات مميزة من MOON.",
  "EXPLORE OFFERS":"استكشف العروض","A LITTLE SOMETHING EXTRA":"لمسة إضافية","DISCOVER THE OFFER":"اكتشف العرض",
  "GET TO KNOW MOON":"تعرّف على MOON","Good coffee. Good company. A moment to yourself.":"قهوة رائعة، وصحبة جميلة، ولحظة لك وحدك.",
  "MOON is a place for little rituals — carefully made drinks, thoughtful details, and time that feels like your own.":"MOON مساحة للطقوس الصغيرة؛ مشروبات محضّرة بعناية، وتفاصيل مدروسة، ووقت تستمتع به على طريقتك.",
  "FIND YOUR FAVOURITE":"اعثر على مشروبك المفضل","THE PRACTICAL DETAILS":"كل التفاصيل المهمة",
  "PLAN YOUR VISIT":"خطّط لزيارتك","FIND US":"موقعنا","HOURS":"مواعيد العمل","ADDRESS":"العنوان","OPENING HOURS":"مواعيد العمل",
  "PHONE":"الهاتف","EMAIL":"البريد الإلكتروني","GET DIRECTIONS ↗":"احصل على الاتجاهات ↗","MESSAGE US ↗":"راسلنا ↗","A LITTLE ABOUT MOON":"نبذة عن MOON","THE MOON EXPERIENCE":"تجربة MOON","A little space for good moments.":"مساحة صغيرة للحظات الجميلة.","THE PRACTICAL DETAILS":"كل التفاصيل المهمة","Find us. Get in touch.":"اعثر علينا وتواصل معنا.","Everything you need to find MOON, plan your visit, or reach our team.":"كل ما تحتاجه للوصول إلى MOON أو التخطيط لزيارتك أو التواصل مع فريقنا.","FIND YOUR WAY":"اعثر على الطريق","See you at MOON.":"نراك في MOON.","OPEN MAP":"افتح الخريطة","Our map will appear here":"ستظهر خريطتنا هنا","Add the café address in MOON Control → Pages & Content to show the map and directions automatically.":"أضف عنوان المقهى من لوحة التحكم ← الصفحات والمحتوى لعرض الخريطة والاتجاهات تلقائيًا.","FOLLOW THE MOON":"تابع MOON","Stay in the loop.":"ابقَ على اطلاع.","Follow our channels for updates, new favourites, and little moments from the café.":"تابع قنواتنا لمعرفة التحديثات والمشروبات الجديدة ولحظات من المقهى.","YOUR NEXT LITTLE PAUSE":"استراحتك القادمة","We saved you a moment.":"خصصنا لك لحظة.","Explore the menu and find something good.":"تصفح القائمة واختر ما تحب.","When to visit":"متى تزورنا","Visit MOON":"زر MOON","CALL THE CAFÉ":"اتصل بالمقهى","QUICK MESSAGE":"رسالة سريعة","Write to us":"راسلنا","FIND US":"موقعنا","OPENING HOURS":"مواعيد العمل","Phone":"الهاتف","WhatsApp":"واتساب","Email":"البريد الإلكتروني",
  "Visit details coming soon.":"ستُضاف تفاصيل الزيارة قريبًا.","Address to be confirmed":"سيتم تأكيد العنوان","Hours to be confirmed":"سيتم تأكيد مواعيد العمل",
  "The menu.":"القائمة","Good things, made thoughtfully. Explore the menu, take your time, and find your usual — or your new favourite.":"أشياء جميلة تُحضّر بعناية. تصفّح القائمة على مهل، واعثر على اختيارك المعتاد أو مفضّلك الجديد.",
  "Coffee":"القهوة","Iced drinks":"مشروبات باردة","Tea & more":"الشاي والمزيد","Something sweet":"حلويات","All menu":"كل القائمة",
  "MADE WITH CARE":"محضّرة بعناية","TAKE YOUR TIME":"خذ وقتك","THE MENU":"القائمة","PRINT MENU ↗":"اطبع القائمة ↗",
  "GOOD COFFEE. UNHURRIED MOMENTS.":"قهوة رائعة. لحظات بلا عجلة.","Find a drink, a treat, a favourite…":"ابحث عن مشروب أو حلوى أو مفضّل لديك…",
  "SEARCH":"بحث","Try another search or select a different category.":"جرّب البحث مجددًا أو اختر قسمًا آخر.",
  "No menu items to show yet.":"لا توجد أصناف لعرضها حاليًا.","Nothing here just yet":"لا يوجد شيء هنا بعد",
  "Preview mode · Sample menu and prices — connect Supabase and verify all details before launch.":"وضع المعاينة · القائمة والأسعار تجريبية. اربط Supabase وتحقّق من التفاصيل قبل الإطلاق.",
  "MOON favourite":"من اختيارات MOON","Temporarily unavailable":"غير متاح مؤقتًا","Explore details":"اكتشف التفاصيل",
  "Flat White":"فلات وايت","Velvety milk, a double shot, a beautifully balanced cup.":"حليب مخملي مع جرعة إسبريسو مزدوجة ومتوازنة.",
  "Iced Spanish Latte":"لاتيه إسباني مثلج","Espresso, chilled milk, and a softly sweet finish.":"إسبريسو وحليب بارد ولمسة حلاوة خفيفة.",
  "Pistachio Latte":"لاتيه بالفستق","A nutty, silky latte with a little extra indulgence.":"لاتيه ناعم بالفستق ولمسة غنية من المتعة.",
  "Butter Croissant":"كرواسون بالزبدة","Flaky layers, golden edges, baked for the morning.":"طبقات هشة وحواف ذهبية، طازج لبداية يومك.",
  "Iced Matcha":"ماتشا مثلجة","Smooth matcha over ice with your choice of milk.":"ماتشا ناعمة مع الثلج والحليب الذي تفضّله.",
  "Peach Iced Tea":"شاي خوخ مثلج","Black tea, a little peach, and a bright finish.":"شاي أسود مع لمسة خوخ ونكهة منعشة.",
  "Cortado":"كورتادو","Rich espresso softened with just the right amount of milk.":"إسبريسو غني مع القدر المناسب من الحليب.",
  "Basque Cheesecake":"تشيز كيك باسكية","Creamy in the middle, caramelised on top.":"قوام كريمي من الداخل وطبقة علوية مكرملة.",
  "bestseller":"الأكثر مبيعًا","popular":"الأكثر طلبًا","signature":"توقيع MOON","new":"جديد","seasonal":"موسمي","fresh":"طازج","iced":"مثلج","classic":"كلاسيكي","dessert":"حلوى","refreshing":"منعش",
  "Offers & promotions":"العروض والتخفيضات","The slow morning":"صباح على مهل","Your coffee and a freshly baked croissant, made for unhurried starts.":"قهوة وكرواسون طازج لبداية يوم هادئة.",
  "An afternoon pause":"استراحة بعد الظهر","A chilled signature drink and a little something sweet.":"مشروب مميز بارد وقطعة حلوى لطيفة.",
  "A LITTLE SOMETHING SPECIAL":"شيء مميز لك","COMING SOON":"قريبًا","Special offer":"عرض خاص","Nothing to announce just yet":"لا توجد عروض جديدة حاليًا",
  "When there's a new MOON offer, you'll find it here. For now, take a look at the menu.":"ستجد هنا عروض MOON الجديدة عند توفرها. إلى ذلك الحين، ألقِ نظرة على القائمة.",
  "Codes to know.":"أكواد تستحق معرفتها","A LITTLE EXTRA":"إضافة صغيرة",
  "Show these codes when ordering directly with the café. Online checkout and automatic redemption are not enabled.":"اعرض هذه الأكواد عند الطلب مباشرة من المقهى. الدفع الإلكتروني والتفعيل التلقائي غير متاحين.",
  "MOON DISCOUNT CODE":"كود خصم MOON","A special offer from MOON.":"عرض خاص من MOON.","COPY CODE":"انسخ الكود",
  "A LITTLE OFF COURSE":"ابتعدت قليلًا عن الطريق","Lost in the":"تائه في","moonlight":"ضوء القمر","We couldn't find that page. Let's get you back to the good stuff.":"لم نعثر على هذه الصفحة. لنعد إلى الأشياء الجميلة.","BACK TO MOON":"العودة إلى MOON",
  "WELCOME BACK":"مرحبًا بعودتك","Sign in to MOON.":"تسجيل الدخول إلى MOON","PRIVATE MANAGEMENT":"إدارة خاصة",
  "A little space":"مساحتك الخاصة","to manage it all.":"لإدارة كل شيء.","Your café, your menu, your rhythm. Keep MOON up to date from one quiet, simple workspace.":"مقهاك، وقائمتك، وإيقاعك. حدّث MOON من مساحة عمل بسيطة وهادئة.",
  "This area is only for authorized MOON administrators. Customers never need an account to browse the menu.":"هذه المساحة مخصصة لمسؤولي MOON المصرّح لهم فقط. لا يحتاج الزوار إلى حساب لتصفّح القائمة.",
  "ADMIN EMAIL":"البريد الإلكتروني للمسؤول","PASSWORD":"كلمة المرور","SIGN IN SECURELY":"تسجيل الدخول بأمان",
  "No default username or password exists. Use the owner email and password created in Supabase Auth. Accounts must be created privately and assigned a MOON role before sign-in; keep public registration disabled.":"لا يوجد اسم مستخدم أو كلمة مرور افتراضيان. استخدم البريد وكلمة المرور اللذين أنشأتهما في Supabase Auth. يجب إنشاء الحساب بشكل خاص ومنحه صلاحية MOON قبل الدخول، مع تعطيل التسجيل العام.",
  "← Back to the public website":"← العودة إلى الموقع العام","Checking your secure session…":"جارٍ التحقق من جلستك الآمنة…",
  "Overview":"نظرة عامة","Menu management":"إدارة القائمة","Offers & promotions":"العروض والتخفيضات",
  "Brand & appearance":"العلامة التجارية والمظهر","Pages & content":"الصفحات والمحتوى","First-visit tour":"جولة التعريف","Access & activity":"الصلاحيات والنشاط",
  "WORKSPACE":"مساحة العمل","MOON CONTROL":"إدارة MOON","Content management workspace":"مساحة إدارة المحتوى","Public site stays separate.":"يبقى الموقع العام منفصلًا.","Sign out":"تسجيل الخروج",
  "Good to see you,":"سعيدون بعودتك،","Here's the current state of your café website.":"إليك الحالة الحالية لموقع المقهى.",
  "Published menu items":"أصناف القائمة المنشورة","Visible offers":"العروض الظاهرة","Menu categories":"أقسام القائمة","Products in the public menu":"الأصناف في القائمة العامة",
  "Quick actions":"إجراءات سريعة","Keep everyday updates quick and consistent.":"اجعل التحديثات اليومية سهلة ومتناسقة.",
  "Update a price or item":"حدّث سعرًا أو صنفًا","Edit menu details, availability, photographs and sizes.":"عدّل تفاصيل القائمة والتوفر والصور والأحجام.",
  "Publish a new offer":"انشر عرضًا جديدًا","Schedule a promotion and select the content customers can see.":"جدول عرضًا ترويجيًا وحدد ما يراه العملاء.",
  "Refresh your brand":"حدّث هوية علامتك","Change the logo, colors, hero message and global identity in one place.":"غيّر الشعار والألوان والرسالة الرئيسية والهوية من مكان واحد.",
  "MANAGE MENU ↗":"إدارة القائمة ↗","MANAGE OFFERS ↗":"إدارة العروض ↗","EDIT BRAND ↗":"تعديل الهوية ↗",
  "Important before launch":"مهم قبل الإطلاق","These starter values are not verified details about the real café.":"هذه القيم الأولية ليست تفاصيل مؤكدة عن المقهى الحقيقي.",
  "Review every menu item, price, contact detail, opening hour, image and offer before publishing publicly. The database seed content is illustrative until MOON confirms it.":"راجع كل صنف وسعر وبيانات اتصال وساعات عمل وصورة وعرض قبل النشر. محتوى قاعدة البيانات تجريبي حتى تؤكده MOON.",
  "REVIEW CAFÉ DETAILS":"مراجعة تفاصيل المقهى","REVIEW BRANDING":"مراجعة الهوية",
  "Keep every item, price and detail accurate across MOON.":"حافظ على دقة كل صنف وسعر وتفصيل في MOON.",
  "+ ADD MENU ITEM":"+ إضافة صنف","Your menu":"قائمتك","All items":"كل الأصناف","Published":"منشور","Unavailable":"غير متاح","Product":"الصنف","Category":"القسم","Price":"السعر","Status":"الحالة","Actions":"الإجراءات",
  "No products yet. Add your first menu item.":"لا توجد أصناف بعد. أضف أول صنف إلى القائمة.","Categories":"الأقسام","Public category order controls how customers browse the menu.":"ترتيب الأقسام يحدد كيفية تصفح العملاء للقائمة.",
  "Visible":"ظاهر","Hidden":"مخفي","Create, schedule, and publish promotions without editing code.":"أنشئ العروض وجدولها وانشرها دون تعديل الكود.",
  "Promotions":"العروض الترويجية","Only published, active offers in their schedule appear on the public site.":"تظهر العروض المنشورة والنشطة فقط خلال مواعيدها.",
  "No promotions found. Create an offer to get started.":"لا توجد عروض. أنشئ عرضًا للبدء.","Publishing rules":"قواعد النشر",
  "Logo, palette and global identity.":"الشعار والألوان والهوية العامة.","Homepage copy, café details and footer information.":"نص الصفحة الرئيسية وتفاصيل المقهى والتذييل.",
  "Edit the introductory tour.":"عدّل جولة التعريف.","Administrator roles and change history.":"صلاحيات المسؤولين وسجل التغييرات.",
  "CAFÉ NAME":"اسم المقهى","SHORT BRAND LINE":"عبارة العلامة التجارية","LOGO IMAGE":"صورة الشعار","FAVICON IMAGE":"أيقونة الموقع",
  "ACCENT COLOR":"اللون المميز","PRIMARY TEXT COLOR":"لون النص الأساسي","PAGE BACKGROUND":"خلفية الصفحة","CURRENCY CODE":"رمز العملة","NUMBER / DATE LOCALE":"تنسيق الأرقام والتاريخ",
  "HOMEPAGE HEADLINE":"عنوان الصفحة الرئيسية","HOMEPAGE INTRODUCTION":"مقدمة الصفحة الرئيسية","HOMEPAGE HERO IMAGE":"صورة الواجهة الرئيسية","HERO SMALL NOTE":"ملاحظة الواجهة",
  "HERO IMAGE CAPTION":"عنوان الصورة","HERO CAPTION SMALL LINE":"سطر الصورة الصغير","HERO STAMP":"ختم الواجهة",
  "HOMEPAGE FEATURE 1":"ميزة الصفحة الرئيسية ١","HOMEPAGE FEATURE 2":"ميزة الصفحة الرئيسية ٢","HOMEPAGE FEATURE 3":"ميزة الصفحة الرئيسية ٣",
  "HOMEPAGE MENU SMALL HEADING":"عنوان صغير لقائمة الرئيسية","HOMEPAGE MENU HEADING":"عنوان القائمة في الرئيسية","HOMEPAGE MENU DESCRIPTION":"وصف القائمة في الرئيسية",
  "HOMEPAGE STORY LABEL":"عنوان قسم القصة","ABOUT HEADING":"عنوان من نحن","ABOUT SHORT DESCRIPTION":"نبذة قصيرة","HOMEPAGE STORY IMAGE":"صورة القصة",
  "PRODUCT NAME":"اسم الصنف","PRODUCT NAME · ARABIC":"اسم الصنف · بالعربية","CATEGORY":"القسم","DESCRIPTION":"الوصف","DESCRIPTION · ARABIC":"الوصف · بالعربية",
  "BASE PRICE":"السعر الأساسي","CURRENCY":"العملة","PRODUCT IMAGE":"صورة الصنف","SIZES & VARIANT PRICES":"الأحجام وأسعار الخيارات",
  "TAGS":"الوسوم","ALLERGENS":"مسببات الحساسية","Available":"متاح","Feature on homepage":"إبراز في الصفحة الرئيسية","Publish publicly":"النشر للعامة",
  "CANCEL":"إلغاء","SAVE ITEM":"حفظ الصنف","CREATE ITEM":"إنشاء الصنف","OFFER TITLE":"عنوان العرض","OFFER TITLE · ARABIC":"عنوان العرض · بالعربية",
  "OFFER TYPE":"نوع العرض","OFFER DESCRIPTION · ARABIC":"وصف العرض · بالعربية","OFFER PRICE (OPTIONAL)":"سعر العرض (اختياري)","DISCOUNT AMOUNT (OPTIONAL)":"قيمة الخصم (اختياري)",
  "OFFER IMAGE":"صورة العرض","STARTS AT":"يبدأ في","ENDS AT":"ينتهي في","CAFE TIMEZONE":"المنطقة الزمنية للمقهى","TERMS & CONDITIONS":"الشروط والأحكام",
  "TERMS & CONDITIONS · ARABIC":"الشروط والأحكام · بالعربية","SAVE OFFER":"حفظ العرض","CREATE OFFER":"إنشاء عرض","Active":"نشط","Paused":"متوقف","Draft":"مسودة",
  "CREATE CATEGORY":"إنشاء قسم","SAVE CATEGORY":"حفظ القسم","CATEGORY NAME":"اسم القسم","CATEGORY NAME · ARABIC":"اسم القسم · بالعربية","DISPLAY ORDER":"ترتيب العرض",
  "CATEGORY DESCRIPTION · ARABIC":"وصف القسم · بالعربية","Show category publicly":"إظهار القسم للعامة","Create category":"إنشاء قسم","Edit category":"تعديل القسم",
  "Edit menu item":"تعديل صنف","Add menu item":"إضافة صنف","Edit offer":"تعديل العرض","Create an offer":"إنشاء عرض","Close":"إغلاق",
  "SAVE CODE":"حفظ الكود","CREATE CODE":"إنشاء الكود","Discount codes":"أكواد الخصم","Create a discount code":"إنشاء كود خصم",
  "READ":"اقرأ","VIEW":"عرض","OPEN":"افتح","THEME":"المظهر","PRINT":"طباعة","TAP":"اضغط",
  "Day":"نهاري","Night":"ليلي","Moonlight":"ضوء القمر","Espresso":"إسبريسو","Matcha":"ماتشا","Rosewood":"خشب الورد","Blue Hour":"ساعة زرقاء",
  "Set the":"اختر","mood.":"المزاج.","LIGHTING":"الإضاءة","PERSONALISE YOUR MOON":"اجعل MOON على ذوقك","LOCAL PREFERENCE · NO ACCOUNT NEEDED":"تفضيل محفوظ على هذا الجهاز",
  "THEMES":"المظاهر","NIGHT MODE":"الوضع الليلي","DAY MODE":"الوضع النهاري","Switch to light theme":"التبديل إلى الوضع النهاري","Switch to dark theme":"التبديل إلى الوضع الليلي"
};

Object.assign(AR_UI, {
  "CAFÉ · COFFEE · SLOW MOMENTS":"قهوة ولحظات هادئة",
  "COFFEE · KITCHEN · SLOW MOMENTS":"قهوة ومأكولات ولحظات هادئة",
  "Current offers":"العروض الحالية","Visit MOON":"زوروا MOON","VIEW THE FULL MENU":"عرض القائمة كاملة",
  "THE MENU, BY MOOD":"القائمة حسب المزاج","THE MENU":"القائمة","VIEW":"عرض","MORE":"المزيد",
  "A GOOD CUP / A LITTLE ROOM TO BREATHE":"فنجان رائع ومساحة صغيرة للهدوء",
  "MADE THOUGHTFULLY, ALWAYS":"محضّر بعناية، دائمًا","Stay for the moment.":"ابقَ واستمتع باللحظة.",
  "VIEW THE FULL MENU":"عرض القائمة كاملة","A little moment of MOON. Your everyday coffee, made thoughtful.":"لحظة من MOON. قهوتك اليومية بعناية.",
  "A warm, welcoming café interior":"أجواء مقهى دافئة ومرحّبة","Coffee and café atmosphere":"أجواء القهوة والمقهى",
  "ALLERGEN INFORMATION":"معلومات مسببات الحساسية","Choose a size":"اختر الحجم","Available at the café. Online ordering is not enabled on this website.":"متاح في المقهى. الطلب عبر الإنترنت غير متاح حاليًا.",
  "A LITTLE OFF COURSE":"ابتعدت قليلًا عن الطريق","PRIVATE MANAGEMENT":"إدارة خاصة","ADMINISTRATION":"الإدارة",
  "WORKSPACE":"مساحة العمل","MOON CONTROL /":"إدارة MOON /","Content management workspace":"مساحة إدارة المحتوى",
  "Good to see you,":"سعيدون بعودتك،","Overview":"نظرة عامة","Menu management":"إدارة القائمة",
  "Products, prices, sizes and availability.":"الأصناف والأسعار والأحجام والتوفر.",
  "Deals, bundles and publication windows.":"العروض والباقات ومواعيد النشر.",
  "Logo, palette and global identity.":"الشعار والألوان والهوية العامة.",
  "Homepage copy, café details and footer information.":"نص الصفحة الرئيسية وتفاصيل المقهى والتذييل.",
  "Edit the introductory tour.":"عدّل جولة التعريف.","Administrator roles and change history.":"صلاحيات المسؤولين وسجل التغييرات.",
  "Create, edit, schedule and publish promotional codes visitors can see.":"أنشئ أكواد الخصم وعدّلها وجدولها وانشرها للزوار.",
  "Only the owner can change administrator permissions.":"يمكن للمالك فقط تغيير صلاحيات المسؤولين.",
  "Invite a new staff member privately through Supabase Authentication first, then assign their access role here. Public registration must remain disabled.":"أنشئ حساب الموظف بشكل خاص عبر Supabase Authentication أولًا، ثم عيّن صلاحياته هنا. يجب تعطيل التسجيل العام.",
  "Recent activity":"النشاط الأخير","Records of important changes made in the admin.":"سجل التغييرات المهمة في لوحة الإدارة.",
  "Refresh your brand":"حدّث هوية علامتك","Change the logo, colors, hero message and global identity in one place.":"غيّر الشعار والألوان والرسالة الرئيسية والهوية من مكان واحد.",
  "No default username or password exists. Use the owner email and password created in Supabase Auth. Accounts must be created privately and assigned a MOON role before sign-in; keep public registration disabled.":"لا يوجد اسم مستخدم أو كلمة مرور افتراضيان. استخدم البريد وكلمة المرور اللذين أنشأتهما في Supabase Auth. يجب إنشاء الحساب بشكل خاص ومنحه صلاحية MOON قبل الدخول، مع تعطيل التسجيل العام.",
  "We couldn't find that page. Let's get you back to the good stuff.":"لم نعثر على هذه الصفحة. لنعد إلى الأشياء الجميلة.",
  "Nothing to announce just yet":"لا توجد عروض جديدة حاليًا","No menu items yet. Add your first menu item.":"لا توجد أصناف بعد. أضف أول صنف إلى القائمة.",
  "From":"ابتداءً من","From ":"من ","Until ":"حتى ","From " :"من ",
  "Items in the public menu":"الأصناف في القائمة العامة","Manage menu":"إدارة القائمة","Manage offers":"إدارة العروض",
  "MENU MANAGEMENT":"إدارة القائمة","OFFERS & PROMOTIONS":"العروض والتخفيضات","PROMOTIONAL CODES":"أكواد الخصم",
  "Add menu item":"إضافة صنف","Edit menu item":"تعديل صنف","Add a category":"إضافة قسم","Edit category":"تعديل القسم",
  "Create an offer":"إنشاء عرض","Edit offer":"تعديل العرض","Create a discount code":"إنشاء كود خصم","Edit code":"تعديل الكود",
  "PRODUCT NAME":"اسم الصنف","PRODUCT NAME · ARABIC":"اسم الصنف · بالعربية","DESCRIPTION":"الوصف","DESCRIPTION · ARABIC":"الوصف · بالعربية",
  "CATEGORY NAME":"اسم القسم","CATEGORY NAME · ARABIC":"اسم القسم · بالعربية","CATEGORY DESCRIPTION · ARABIC":"وصف القسم · بالعربية",
  "OFFER TITLE":"عنوان العرض","OFFER TITLE · ARABIC":"عنوان العرض · بالعربية","OFFER DESCRIPTION · ARABIC":"وصف العرض · بالعربية",
  "DISPLAY TITLE":"العنوان الظاهر","DISPLAY TITLE · ARABIC":"العنوان الظاهر · بالعربية",
  "TERMS & CONDITIONS · ARABIC":"الشروط والأحكام · بالعربية","LINK TO OFFER":"ربط بالعرض","DISCOUNT TYPE":"نوع الخصم","DISCOUNT VALUE":"قيمة الخصم","MINIMUM SPEND":"الحد الأدنى للطلب",
  "PLANNED MAX USES":"الحد الأقصى للاستخدامات","STARTS AT":"يبدأ في","ENDS AT":"ينتهي في","CAFE TIMEZONE":"المنطقة الزمنية للمقهى",
  "Publish publicly":"النشر للعامة","Show category publicly":"إظهار القسم للعامة","Available":"متاح","Feature on homepage":"إبراز في الصفحة الرئيسية",
  "CANCEL":"إلغاء","CREATE CATEGORY":"إنشاء قسم","SAVE CATEGORY":"حفظ القسم","CREATE CODE":"إنشاء الكود","SAVE CODE":"حفظ الكود",
  "SAVE ITEM":"حفظ الصنف","CREATE ITEM":"إنشاء الصنف","SAVE OFFER":"حفظ العرض","CREATE OFFER":"إنشاء عرض",
  "Active":"نشط","Paused":"متوقف","Draft":"مسودة","Visible":"ظاهر","Hidden":"مخفي",
  "Edit":"تعديل","Create":"إنشاء","DELETE":"حذف","EDIT":"تعديل","REFRESH":"تحديث","CANCEL":"إلغاء",
  "MOON DISCOUNT CODE":"كود خصم MOON","A special offer from MOON.":"عرض خاص من MOON.","COPY CODE":"انسخ الكود",
  "No promotions found. Create an offer to get started.":"لا توجد عروض. أنشئ عرضًا للبدء.",
  "No profiles found.":"لا توجد ملفات مستخدمين.","No activity has been recorded yet.":"لم يتم تسجيل أي نشاط بعد.",
  "Loading authorized profiles…":"جارٍ تحميل الملفات المصرّح بها…","Loading activity…":"جارٍ تحميل النشاط…",
  "Edit category":"تعديل القسم","Add category":"إضافة قسم","Edit discount code":"تعديل كود الخصم",
  "Enter a category name.":"أدخل اسم القسم.","Add a display title.":"أضف عنوانًا ظاهرًا.","Category saved.":"تم حفظ القسم.",
  "Discount code saved.":"تم حفظ كود الخصم.","Menu item saved.":"تم حفظ الصنف.","Offer saved.":"تم حفظ العرض.",
  "Could not load promo codes. Check database permissions.":"تعذر تحميل أكواد الخصم. تحقق من صلاحيات قاعدة البيانات.",
  "Use 3–40 uppercase letters, numbers, hyphens or underscores for the code.":"استخدم من 3 إلى 40 حرفًا كبيرًا أو رقمًا أو شرطة أو شرطة سفلية للكود.",
  "Enter a valid discount value.":"أدخل قيمة خصم صحيحة.","Minimum spend cannot be negative.":"لا يمكن أن يكون الحد الأدنى للطلب سالبًا.",
  "Code end time must be after its start time.":"يجب أن يكون وقت انتهاء الكود بعد وقت بدايته.",
  "Unable to save changes.":"تعذر حفظ التغييرات.","Something went wrong. Please try again.":"حدث خطأ ما. حاول مرة أخرى.",
  "The website is only for authorized MOON administrators.":"هذا الموقع مخصص لمسؤولي MOON المصرّح لهم فقط.",
  "Preview mode":"وضع المعاينة","Sample menu and prices":"القائمة والأسعار التجريبية","Connecting to MOON":"جارٍ الاتصال بـ MOON",
  "A little something special":"شيء مميز لك","Good coffee. Good company. A moment to yourself.":"قهوة رائعة، وصحبة جميلة، ولحظة لك وحدك.",
  "Visit details coming soon.":"ستُضاف تفاصيل الزيارة قريبًا.","Opening hours will be added soon.":"ستُضاف مواعيد العمل قريبًا.","Our address will be added soon.":"سيُضاف عنواننا قريبًا.",
  "All prices in EGP":"الأسعار بالجنيه المصري","Prices in EGP":"الأسعار بالجنيه المصري",
  "Linen · copper · warm ivory":"كتان ونحاس وعاجي دافئ","Coffee · caramel · cocoa":"قهوة وكراميل وكاكاو",
  "Sage · oat · olive":"مريمية وشوفان وزيتوني","Dusty rose · clay · cream":"وردي هادئ وطيني وكريمي","Ink blue · mist · silver":"أزرق حبر وضباب وفضي",
  "Choose a colour story, then switch between day and night. Your preference is saved on this device.":"اختر لوحة ألوان، ثم بدّل بين النهار والليل. سيُحفظ اختيارك على هذا الجهاز.",
  "A Little Slower. A Little Better.":"على مهل… بمذاق أفضل.","THE MENU ·":"القائمة ·",
  "FOOTER CLOSING LINE · ARABIC":"عبارة ختامية · بالعربية","HOMEPAGE HEADLINE · ARABIC":"عنوان الصفحة الرئيسية · بالعربية",
  "HOMEPAGE INTRODUCTION · ARABIC":"مقدمة الصفحة الرئيسية · بالعربية","HOMEPAGE FEATURE 1 · ARABIC":"ميزة الصفحة الرئيسية ١ · بالعربية",
  "HOMEPAGE FEATURE 2 · ARABIC":"ميزة الصفحة الرئيسية ٢ · بالعربية","HOMEPAGE FEATURE 3 · ARABIC":"ميزة الصفحة الرئيسية ٣ · بالعربية",
  "HOMEPAGE STORY LABEL · ARABIC":"عنوان القصة في الرئيسية · بالعربية","HOMEPAGE VISIT LABEL · ARABIC":"عنوان الزيارة في الرئيسية · بالعربية",
  "HOMEPAGE VISIT HEADING · ARABIC":"عنوان الزيارة في الرئيسية · بالعربية","MENU PAGE SMALL HEADING · ARABIC":"عنوان القائمة الصغير · بالعربية",
  "OFFERS PAGE SMALL HEADING · ARABIC":"عنوان العروض الصغير · بالعربية","OUR STORY SMALL HEADING · ARABIC":"عنوان القصة الصغير · بالعربية",
  "VISIT PAGE SMALL HEADING · ARABIC":"عنوان صفحة الزيارة الصغير · بالعربية","CAFÉ ADDRESS · ARABIC":"عنوان المقهى · بالعربية",
  "OPENING HOURS · ARABIC":"مواعيد العمل · بالعربية","HERO SMALL NOTE · ARABIC":"ملاحظة الواجهة · بالعربية",
  "HERO IMAGE CAPTION · ARABIC":"عنوان صورة الواجهة · بالعربية","HERO CAPTION SMALL LINE · ARABIC":"السطر الصغير للصورة · بالعربية",
  "HOMEPAGE MENU HEADING · ARABIC":"عنوان القائمة في الرئيسية · بالعربية","HOMEPAGE MENU DESCRIPTION · ARABIC":"وصف القائمة في الرئيسية · بالعربية",
  "ABOUT HEADING · ARABIC":"عنوان من نحن · بالعربية","ABOUT SHORT DESCRIPTION · ARABIC":"نبذة مختصرة · بالعربية",
  "OUR STORY PAGE TITLE · ARABIC":"عنوان صفحة قصتنا · بالعربية","OUR STORY FIRST PARAGRAPH · ARABIC":"الفقرة الأولى من قصتنا · بالعربية",
  "OUR STORY SECOND PARAGRAPH · ARABIC":"الفقرة الثانية من قصتنا · بالعربية","OUR STORY QUOTE · ARABIC":"اقتباس قصتنا · بالعربية",
  "VISIT PAGE TITLE · ARABIC":"عنوان صفحة الزيارة · بالعربية","VISIT PAGE INTRODUCTION · ARABIC":"مقدمة صفحة الزيارة · بالعربية",
  "VISIT DETAILS HEADING · ARABIC":"عنوان تفاصيل الزيارة · بالعربية",
  "language":"اللغة","ARABIC":"العربية","English":"الإنجليزية"
});


Object.assign(AR_UI, {
  "GOOD COFFEE. A LITTLE MORE ROOM TO BREATHE.":"قهوة رائعة ومساحة صغيرة لالتقاط الأنفاس",
  "Good coffee, without the rush":"قهوة رائعة بلا استعجال","Little rituals, thoughtfully made":"طقوس صغيرة بعناية",
  "Your everyday pause":"استراحتك اليومية","THE MENU, AT A GLANCE":"لمحة عن القائمة","A few good reasons":"أسباب جميلة",
  "to take a pause.":"لتأخذ استراحة.","From the first sip to the last little bite, find something that feels like your kind of moment.":"من أول رشفة إلى آخر لقمة، ستجد ما يناسب لحظتك.",
  "A PLACE TO JUST BE":"مساحة لتكون على طبيعتك","Make room for the little things that make a day feel good.":"اترك مساحة للأشياء الصغيرة التي تجعل يومك أجمل.",
  "YOUR NEXT PAUSE":"استراحتك القادمة","Make a little":"امنح نفسك مساحة","room for MOON.":"للحظة مع MOON.",
  "GOOD THINGS, FROM TIME TO TIME":"أشياء جميلة من وقت لآخر","A little extra.":"إضافة صغيرة.","Seasonal combinations, small treats, and thoughtful offers to make your next visit feel even better.":"توليفات موسمية وحلويات صغيرة وعروض مدروسة تجعل زيارتك القادمة أجمل.",
  "A NOTE FROM MOON":"رسالة من MOON","A good thing":"شيء جميل","to come back to.":"يستحق العودة إليه.",
  "We believe a café can be more than a quick stop. It can be a familiar corner, a thoughtful cup, a conversation that runs a little long, or a quiet moment between everything else.":"نؤمن أن المقهى أكثر من محطة سريعة؛ قد يكون ركنًا مألوفًا، أو فنجانًا محضّرًا بعناية، أو حديثًا يطول قليلًا، أو لحظة هادئة وسط زحام اليوم.",
  "At MOON, we keep the details considered and the experience easy — so you can enjoy the good things, at your own pace.":"في MOON نهتم بالتفاصيل ونحافظ على تجربة بسيطة، لتستمتع بالأشياء الجميلة على مهل.",
  "The small moments are the ones that make a day.":"اللحظات الصغيرة هي التي تصنع يومًا جميلًا.",
  "WE'LL SAVE YOU A SPOT":"سنحجز لك مكانًا","Come find us.":"تعال لزيارتنا.","Your next pause":"استراحتك القادمة","starts here.":"تبدأ من هنا.",
  "Whether it's your first visit or part of your routine, here's what you need to make your way to MOON.":"سواء كانت زيارتك الأولى أو جزءًا من يومك المعتاد، إليك ما تحتاجه للوصول إلى MOON.",
  "COFFEE · COMPANY · SLOW MOMENTS":"قهوة وصحبة ولحظات هادئة",
  "Coffee, without the rush":"قهوة بلا استعجال","Small rituals, thoughtfully made":"طقوس صغيرة بعناية","A little something sweet":"قطعة حلوى صغيرة",
  "GET TO KNOW MOON":"تعرّف على MOON","FIND YOUR FAVOURITE":"اعثر على مفضّلك",
  "CURRENT OFFERS":"العروض الحالية","Nothing new brewing yet":"لا جديد يُحضّر حاليًا",
  "There are no offers right now. Please check back soon.":"لا توجد عروض حاليًا. تفقّد الصفحة قريبًا.",
  "STEP":"الخطوة","NEXT":"التالي","BACK":"السابق","LET’S EXPLORE":"لنستكشف","Skip introduction":"تخطّ المقدمة",
  "Café name":"اسم المقهى","Publish":"نشر","Save draft":"حفظ المسودة","Draft editor":"محرر المسودات",
  "Public content and café details":"المحتوى العام وتفاصيل المقهى","Save a draft for review, then publish to update the public website globally.":"احفظ مسودة للمراجعة، ثم انشر لتحديث الموقع العام.",
  "Make your brand consistent across every public page.":"اجعل هوية علامتك متناسقة في كل الصفحات.",
  "Edit the homepage, café story, and contact details in one place.":"عدّل الصفحة الرئيسية وقصة المقهى وبيانات التواصل من مكان واحد.",
  "PREVIEW SITE ↗":"معاينة الموقع ↗","Global brand settings":"إعدادات الهوية العامة","Public content and café details":"المحتوى العام وتفاصيل المقهى",
  "THE PRACTICAL DETAILS":"التفاصيل العملية","Our story":"قصتنا","Your menu":"قائمتك","Your café":"مقهاك",
  "Published / active":"منشور / نشط","Draft / inactive":"مسودة / غير نشط","Edit":"تعديل","Create":"إنشاء",
  "All items":"كل الأصناف","Unavailable":"غير متاح","Published":"منشور","Product":"الصنف","Category":"القسم","Price":"السعر",
  "Small":"صغير","Medium":"متوسط","Large":"كبير","Choose a size":"اختر الحجم",
  "Free item":"صنف مجاني","Free item.":"صنف مجاني","Minimum spend:":"الحد الأدنى للطلب:","Standalone code":"كود مستقل",
  "Uppercase letters, numbers, hyphens or underscores.":"أحرف كبيرة أو أرقام أو شرطات أو شرطة سفلية.",
  "Reference only without checkout.":"للمرجع فقط دون تفعيل الدفع الإلكتروني.",
  "A promotion appears publicly only when it is published, its status is active, and the current time falls between its start and end timestamps. All dates use the selected café timezone for display and scheduling.":"يظهر العرض للعامة فقط إذا كان منشورًا ونشطًا وكان الوقت الحالي ضمن فترة العرض. تُعرض التواريخ وفق المنطقة الزمنية المختارة للمقهى.",
  "No default username or password exists.":"لا يوجد اسم مستخدم أو كلمة مرور افتراضيان.",
  "Unable to verify the admin session. Check the Supabase configuration and database migration.":"تعذر التحقق من جلسة الإدارة. تحقق من إعدادات Supabase وترحيلات قاعدة البيانات.",
  "This account is not authorized to access MOON Control. Ask the owner to create your profile and assign a role.":"هذا الحساب غير مخوّل لدخول إدارة MOON. اطلب من المالك إنشاء ملفك وتحديد صلاحيتك.",
  "This account is not authorized for MOON Control. Ask the owner to assign a profile role.":"هذا الحساب غير مخوّل لإدارة MOON. اطلب من المالك تحديد صلاحية حسابك.",
  "Sign in to MOON Control before uploading images.":"سجّل الدخول إلى إدارة MOON قبل رفع الصور.",
  "Upload an image or paste a public URL.":"ارفع صورة أو الصق رابطًا عامًا.",
  "Uploaded. Save the form to use this image.":"تم الرفع. احفظ النموذج لاستخدام الصورة.",
  "Upload failed. Paste an image URL instead.":"تعذر الرفع. الصق رابط الصورة بدلًا من ذلك.",
  "Show these codes when ordering directly with the café. Online checkout and automatic redemption are not enabled.":"اعرض هذه الأكواد عند الطلب مباشرة من المقهى. الدفع الإلكتروني والتفعيل التلقائي غير متاحين.",
  "This version displays codes for café/direct orders only. It does not validate codes at checkout or track redemption automatically.":"تعرض هذه النسخة الأكواد للطلبات المباشرة فقط، ولا تتحقق منها عند الدفع أو تتتبع استخدامها تلقائيًا.",
  "Only published, active offers in their schedule appear on the public site.":"تظهر على الموقع العام العروض المنشورة والنشطة فقط خلال موعدها المحدد.",
  "Public category order controls how customers browse the menu.":"ترتيب الأقسام يحدد كيفية تصفح العملاء للقائمة.",
  "Show category publicly":"إظهار القسم للعامة","Uncategorised":"بدون قسم","No description":"لا يوجد وصف",
  "owner":"مالك","admin":"مسؤول","editor":"محرر","Authorized":"مصرّح","Owner":"المالك","Recorded":"مسجّل",
  "Some admin data could not be loaded. Check table permissions.":"تعذر تحميل بعض بيانات الإدارة. تحقق من صلاحيات الجداول.",
  "Image uploaded. Save the form to publish its URL.":"تم رفع الصورة. احفظ النموذج لنشر رابطها.",
  "Use a valid three-letter currency code.":"استخدم رمز عملة صحيحًا مكوّنًا من ثلاثة أحرف.",
  "Increase to show the tour again to returning visitors.":"زِد الرقم لإظهار الجولة مجددًا للزوار السابقين.",
  "A square icon works best.":"الأيقونة المربعة هي الأفضل.","Transparent PNG/WebP works well.":"تعمل صور PNG أو WebP الشفافة جيدًا.",
  "A short supporting line.":"سطر قصير داعم.","Street, area, city":"الشارع، المنطقة، المدينة","Days and hours":"الأيام وساعات العمل",
  "Optional Arabic brand line.":"عبارة العلامة التجارية بالعربية (اختياري).",
  "READ":"اقرأ","VIEW":"عرض","OPEN":"افتح","THEME":"المظهر","PRINT":"طباعة","TAP":"اضغط",
  "MOON / APPEARANCE STUDIO":"MOON / إعدادات المظهر",
  "A little moment of MOON. Your everyday coffee, made thoughtful.":"لحظة من MOON. قهوتك اليومية بعناية."
});


Object.assign(AR_UI, {
  "Cafe name":"اسم المقهى","CAFE ADDRESS":"عنوان المقهى","PHONE NUMBER":"رقم الهاتف","CONTACT EMAIL":"البريد الإلكتروني للتواصل",
  "HOMEPAGE VISIT HEADING":"عنوان الزيارة في الرئيسية","ABOUT PAGE":"صفحة قصتنا","VISIT PAGE":"صفحة الزيارة",
  "GLOBAL BRAND SETTINGS":"إعدادات الهوية العامة","PUBLIC CONTENT AND CAFÉ DETAILS":"المحتوى العام وتفاصيل المقهى",
  "Save changes":"حفظ التغييرات","SAVE DRAFT":"حفظ المسودة","PUBLISH":"نشر","PUBLISH SETTINGS":"نشر الإعدادات",
  "Discard draft":"تجاهل المسودة","PREVIEW MODE":"وضع المعاينة","SAMPLE CONTENT":"محتوى تجريبي",
  "Not published":"غير منشور","Available at the café":"متاح في المقهى","Temporarily unavailable":"غير متاح مؤقتًا",
  "No products yet. Add your first menu item.":"لا توجد أصناف بعد. أضف أول صنف إلى القائمة.",
  "Try another search or select a different category.":"جرّب البحث مجددًا أو اختر قسمًا آخر.",
  "Search menu items":"ابحث في أصناف القائمة","Find a drink, a treat, a favourite…":"ابحث عن مشروب أو حلوى أو مفضّل لديك…",
  "ALL MENU":"كل القائمة","ALL ITEMS":"كل الأصناف","ALL OFFERS":"كل العروض","VIEW MENU":"عرض القائمة",
  "VIEW THE FULL MENU":"عرض القائمة كاملة","VIEW CURRENT OFFERS":"عرض العروض الحالية","CONTACT MOON":"تواصل مع MOON",
  "Category saved.":"تم حفظ القسم.","Category deleted.":"تم حذف القسم.","Menu item saved.":"تم حفظ الصنف.",
  "Offer saved.":"تم حفظ العرض.","Discount code saved.":"تم حفظ كود الخصم.","Role updated.":"تم تحديث الصلاحية.",
  "Copied":"تم النسخ","Copied to clipboard.":"تم النسخ إلى الحافظة.","Copy this discount code:":"انسخ كود الخصم هذا:",
  "Delete this item? This cannot be undone.":"هل تريد حذف هذا الصنف؟ لا يمكن التراجع عن ذلك.",
  "Delete this offer? This cannot be undone.":"هل تريد حذف هذا العرض؟ لا يمكن التراجع عن ذلك.",
  "Delete category":"حذف القسم","Delete discount code":"حذف كود الخصم","This cannot be undone.":"لا يمكن التراجع عن ذلك.",
  "Move or delete this category’s menu items before deleting the category.":"انقل أصناف هذا القسم أو احذفها قبل حذف القسم.",
  "Unable to load profile list:":"تعذر تحميل قائمة الملفات:","Unable to load activity:":"تعذر تحميل النشاط:",
  "Something went wrong. Please try again.":"حدث خطأ ما. حاول مرة أخرى.","Unable to save changes.":"تعذر حفظ التغييرات.",
  "IMAGE UPLOAD":"رفع الصور","Upload a product image or paste a public URL.":"ارفع صورة للصنف أو الصق رابطًا عامًا.",
  "Upload offer artwork or paste a public URL.":"ارفع صورة للعرض أو الصق رابطًا عامًا.",
  "Upload a JPG, PNG, WebP, GIF or AVIF image.":"ارفع صورة بصيغة JPG أو PNG أو WebP أو GIF أو AVIF.",
  "Image is larger than 8 MB. Choose a smaller image.":"حجم الصورة أكبر من 8 ميجابايت. اختر صورة أصغر.",
  "Uploading image…":"جارٍ رفع الصورة…","Uploaded. Save the form to use this image.":"تم الرفع. احفظ النموذج لاستخدام الصورة.",
  "Images up to 8 MB.":"صور حتى 8 ميجابايت.","Paste a public image URL or upload below":"الصق رابط صورة عامة أو ارفع صورة أدناه",
  "CATEGORIES":"الأقسام","MENU CATEGORIES":"أقسام القائمة","EDIT CATEGORY":"تعديل القسم",
  "Menu variants":"خيارات القائمة","VARIANTS":"الخيارات","Sizes & variant prices":"الأحجام وأسعار الخيارات",
  "Allergen information:":"معلومات مسببات الحساسية:","milk":"حليب","nuts":"مكسرات","gluten":"جلوتين",
  "This account is not authorized for MOON Control. Ask the owner to assign a profile role.":"هذا الحساب غير مخوّل لإدارة MOON. اطلب من المالك تحديد صلاحية الحساب.",
  "Only the owner can change roles.":"يمكن للمالك فقط تغيير الصلاحيات.","Unsupported role.":"صلاحية غير مدعومة.",
  "Use a valid three-letter code, such as EGP or USD.":"استخدم رمزًا صحيحًا من ثلاثة أحرف مثل EGP أو USD.",
  "Currency must be a three-letter code, such as EGP or USD.":"يجب أن يتكون رمز العملة من ثلاثة أحرف مثل EGP أو USD.",
  "Draft saved. The public site is unchanged.":"تم حفظ المسودة. لم يتغير الموقع العام.",
  "Settings published across the public website.":"تم نشر الإعدادات على الموقع العام.",
  "Published successfully.":"تم النشر بنجاح.","Draft saved. Not visible publicly yet.":"تم حفظ المسودة. لم تظهر للعامة بعد.",
  "Saving…":"جارٍ الحفظ…","Loading…":"جارٍ التحميل…",
  "Enable first-visit tour":"تفعيل جولة الزيارة الأولى","Visitors can skip it and replay it from the public help control.":"يمكن للزوار تخطي الجولة وإعادتها من زر المساعدة في الموقع العام.",
  "TOUR VERSION":"إصدار الجولة","Increment for a substantially changed tour.":"زِد الرقم عند تغيير محتوى الجولة بشكل كبير.",
  "SAVE TOUR SETTINGS":"حفظ إعدادات الجولة","Tour steps":"خطوات الجولة","Each step has a short title and a single helpful explanation.":"تتضمن كل خطوة عنوانًا قصيرًا وشرحًا مفيدًا.",
  "STEP TITLE · ARABIC":"عنوان الخطوة · بالعربية","STEP DESCRIPTION · ARABIC":"وصف الخطوة · بالعربية","SAVE STEP":"حفظ الخطوة",
  "First-visit tour":"جولة الزيارة الأولى","Make the introduction helpful, short, and easy to skip.":"اجعل المقدمة مفيدة ومختصرة وسهلة التخطي.",
  "A little space to manage it all.":"مساحة خاصة لإدارة كل شيء.","Sign in to MOON Control":"تسجيل الدخول إلى إدارة MOON",
  "PRIVATE MANAGEMENT":"إدارة خاصة","WELCOME BACK":"مرحبًا بعودتك","SIGN IN SECURELY":"تسجيل الدخول بأمان",
  "Email":"البريد الإلكتروني","Password":"كلمة المرور","Admin email":"البريد الإلكتروني للمسؤول",
  "Sign in":"تسجيل الدخول","Signing in…":"جارٍ تسجيل الدخول…","Signing out…":"جارٍ تسجيل الخروج…",
  "Public site":"الموقع العام","Public site stays separate.":"يبقى الموقع العام منفصلًا.",
  "The menu":"القائمة","Menu details":"تفاصيل القائمة","Product details":"تفاصيل الصنف","Product unavailable":"الصنف غير متاح",
  "Prices in":"الأسعار بالعملة","Current palette":"لوحة الألوان الحالية","Theme":"المظهر","Appearance":"المظهر",
  "Switch language to English":"التبديل إلى الإنجليزية","Switch language to Arabic":"التبديل إلى العربية",
  "Switch to English":"التبديل إلى الإنجليزية","Switch to Arabic":"التبديل إلى العربية",
  "Private management":"إدارة خاصة","Team member":"عضو الفريق","Role":"الصلاحية","Access":"الوصول",
  "Administrator roles":"صلاحيات المسؤولين","Recent activity":"النشاط الأخير","Refresh":"تحديث",
  "No activity has been recorded yet.":"لم يتم تسجيل أي نشاط بعد.","No profiles found.":"لا توجد ملفات مستخدمين.",
  "PUBLIC REGISTRATION DISABLED":"التسجيل العام معطّل","Draft / inactive":"مسودة / غير نشط",
  "SAVE ITEM":"حفظ الصنف","CREATE ITEM":"إنشاء الصنف","SAVE OFFER":"حفظ العرض","CREATE OFFER":"إنشاء عرض",
  "SAVE CATEGORY":"حفظ القسم","CREATE CATEGORY":"إنشاء القسم","SAVE CODE":"حفظ الكود","CREATE CODE":"إنشاء الكود",
  "PRINT MENU ↗":"اطبع القائمة ↗","COPY CODE":"انسخ الكود","BACK":"السابق","NEXT":"التالي","Skip introduction":"تخطّ المقدمة",
  "LET’S EXPLORE":"لنستكشف","STEP":"الخطوة","OF":"من"
});

Object.assign(AR_UI, {
  "Brewing a little MOON magic…":"جارٍ تحضير لحظة MOON الخاصة بك…",
  "Checking your secure MOON session…":"جارٍ التحقق من جلسة MOON الآمنة…",
  "A little swirl. Almost ready…":"تقليبة صغيرة… أوشكنا على الانتهاء…",
  "TAP TO STIR":"اضغط لتحريك القهوة",
  "GOOD THINGS TAKE A MOMENT":"الأشياء الجميلة تستحق لحظة",
  "LIVE · SYNCED":"مباشر · متصل",
  "RECONNECTING":"جارٍ إعادة الاتصال",
  "CONNECTING":"جارٍ الاتصال",
  "New café changes arrived while you were editing.":"وصلت تحديثات جديدة للمقهى أثناء التعديل.",
  "APPLY UPDATES":"تطبيق التحديثات",
  "Team & permissions":"الفريق والصلاحيات",
  "Invite a team member":"دعوة عضو للفريق",
  "WORKER EMAIL":"البريد الإلكتروني للموظف",
  "DISPLAY NAME":"الاسم الظاهر",
  "ACCESS RANK":"مستوى الصلاحية",
  "SEND INVITATION ↗":"إرسال الدعوة ↗",
  "SENDING INVITATION…":"جارٍ إرسال الدعوة…",
  "REFRESH TEAM":"تحديث الفريق",
  "MOON team":"فريق MOON",
  "Last active":"آخر نشاط",
  "Controls":"إجراءات التحكم",
  "REMOVE":"إزالة",
  "Worker":"موظف",
  "Manager":"مدير",
  "Owner":"مالك",
  "Invited · waiting for first sign-in":"تمت الدعوة · بانتظار أول تسجيل دخول",
  "Invitation sent to":"تم إرسال الدعوة إلى",
  "Managers can manage café content and invite workers.":"يمكن للمدير إدارة محتوى المقهى ودعوة الموظفين.",
  "Managers can invite workers only.":"يمكن للمدير دعوة الموظفين فقط.",
  "Mark available":"تحديد كمتاح",
  "Mark unavailable":"تحديد كغير متاح",
  "MARK AVAILABLE":"تحديد كمتاح",
  "MARK UNAVAILABLE":"تحديد كغير متاح",
  "Owner → Manager → Worker":"مالك ← مدير ← موظف",
  "Check published drinks and update availability for the team.":"راجع المشروبات المنشورة وحدّث توفرها للفريق.",
  "Worker controls":"صلاحيات الموظف",
  "Availability changes appear on the public menu live.":"تظهر تغييرات التوفر في قائمة الموقع مباشرة.",
  "Only the owner can change team ranks.":"يمكن للمالك فقط تغيير رتب الفريق.",
  "Your MOON access has been revoked.":"تم إلغاء صلاحية دخولك إلى MOON.",
  "Last seen ·":"آخر ظهور ·",
  "Save or close your current edit before applying live changes.":"احفظ التعديل الحالي أو أغلقه قبل تطبيق التحديثات المباشرة."
});
Object.assign(AR_UI, {
  "TAP TO STIR":"اضغط لتحريك القهوة",
  "GOOD THINGS TAKE A MOMENT":"الأشياء الجميلة تستحق لحظة",
  "Tap the cup to stir your coffee":"اضغط على الفنجان لتحريك القهوة",
  "A warm cup of coffee with steam":"فنجان قهوة دافئ يتصاعد منه البخار",
  "Brewing a little MOON magic…":"نحضّر لك لحظة من MOON…"
});
const AR_LOOKUP = new Map(Object.entries(AR_UI).map(([en, ar]) => [en.trim().toLocaleLowerCase('en'), ar]));
const AR_ATTRIBUTE_KEYS = ['placeholder','aria-label','title','alt'];
const ORIGINAL_TEXT_NODES = new WeakMap();
const ORIGINAL_ATTRIBUTES = new WeakMap();
function savedLanguage() { return state.language === 'ar' ? 'ar' : 'en'; }
function translatedText(source, lang=savedLanguage()) {
  if (lang !== 'ar') return source;
  const trimmed = String(source || '').trim();
  const direct = AR_LOOKUP.get(trimmed.toLocaleLowerCase('en'));
  if (direct) return String(source).replace(trimmed, direct);
  const studio = trimmed.match(/^Open theme studio\. Current palette:\s*(.+)$/i);
  if (studio) {
    const palette = AR_LOOKUP.get(studio[1].trim().toLocaleLowerCase('en')) || studio[1].trim();
    return String(source).replace(trimmed, 'افتح استوديو المظهر. اللوحة الحالية: ' + palette);
  }
  const breadcrumb = trimmed.match(/^MOON CONTROL\s*\/\s*(.+)$/i);
  if (breadcrumb) {
    const section = AR_LOOKUP.get(breadcrumb[1].trim().toLocaleLowerCase('en')) || breadcrumb[1].trim();
    return String(source).replace(trimmed, 'إدارة MOON / ' + section);
  }
  const step = trimmed.match(/^STEP\s+(\d+)\s+OF\s+(\d+)$/i);
  if (step) {
    const number = new Intl.NumberFormat('ar-EG').format(Number(step[1]));
    const total = new Intl.NumberFormat('ar-EG').format(Number(step[2]));
    return String(source).replace(trimmed, 'الخطوة ' + number + ' من ' + total);
  }
  const dateRange = trimmed.match(/^(From|Until)\s+(.+)$/i);
  if (dateRange) return String(source).replace(trimmed, (dateRange[1].toLowerCase() === 'from' ? 'من ' : 'حتى ') + dateRange[2]);
  const minimum = trimmed.match(/^Minimum spend:\s*(.+)$/i);
  if (minimum) return String(source).replace(trimmed, 'الحد الأدنى للطلب: ' + minimum[1]);
  const count = trimmed.match(/^(\d+)\s+(item|items)\s+(to explore|TO EXPLORE)$/i);
  if (count) {
    const number = new Intl.NumberFormat('ar-EG').format(Number(count[1]));
    const noun = Number(count[1]) === 1 ? 'صنف' : 'أصناف';
    return String(source).replace(trimmed, number + ' ' + noun + ' للاستكشاف');
  }
  const currency = trimmed.match(/^(all prices in|prices in)\s+([a-z]{3})$/i);
  if (currency) return String(source).replace(trimmed, 'الأسعار بالعملة ' + currency[2].toUpperCase());
  return source;
}
function applyLanguageToDOM(root=document.body) {
  const lang = savedLanguage();
  document.documentElement.lang = lang === 'ar' ? 'ar' : 'en';
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.documentElement.dataset.moonLanguage = lang;
  document.body.dataset.moonLanguage = lang;
  document.body.classList.toggle('moon-arabic', lang === 'ar');
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    const parent = node.parentElement;
    if (!parent || parent.closest('script,style,noscript,textarea,code,pre,[data-no-translate]')) continue;
    if (!ORIGINAL_TEXT_NODES.has(node)) ORIGINAL_TEXT_NODES.set(node, node.nodeValue || '');
    const original = ORIGINAL_TEXT_NODES.get(node);
    const translated = translatedText(original, lang);
    if (node.nodeValue !== translated) node.nodeValue = translated;
  }
  root.querySelectorAll('*').forEach(element => {
    const originals = ORIGINAL_ATTRIBUTES.get(element) || {};
    AR_ATTRIBUTE_KEYS.forEach(name => {
      if (!Object.prototype.hasOwnProperty.call(originals, name) && element.hasAttribute(name)) originals[name] = element.getAttribute(name);
      if (Object.prototype.hasOwnProperty.call(originals, name)) {
        const original = originals[name];
        const translated = translatedText(original, lang);
        if (element.getAttribute(name) !== translated) element.setAttribute(name, translated);
      }
    });
    ORIGINAL_ATTRIBUTES.set(element, originals);
  });
  document.querySelectorAll('[data-moon-language-toggle]').forEach(button => {
    const toggleLabel = lang === 'ar' ? 'EN' : 'العربية';
    if (button.textContent !== toggleLabel) button.textContent = toggleLabel;
    button.setAttribute('aria-label', lang === 'ar' ? 'Switch language to English' : 'التبديل إلى اللغة العربية');
    button.setAttribute('aria-pressed', String(lang === 'ar'));
    button.setAttribute('title', lang === 'ar' ? 'Switch to English' : 'Switch to Arabic');
    button.lang = lang === 'ar' ? 'en' : 'ar';
  });
}
function setMoonLanguage(next) {
  const target = next === 'ar' ? 'ar' : 'en';
  if (state.language === target) return;
  state.language = target;
  try { localStorage.setItem('moon-language', target); } catch {}
  const activeForm = document.activeElement && document.activeElement.closest('form');
  const settingsForm = document.querySelector('#settings-form');
  const settingsFormDirty = Boolean(settingsForm && [...new FormData(settingsForm).entries()].some(([key, value]) => {
    if (typeof File !== 'undefined' && value instanceof File) return value.size > 0;
    const existing = (state.draftSettings && state.draftSettings[key] !== undefined) ? state.draftSettings[key] : state.settings[key];
    return String(existing ?? '') !== String(value ?? '');
  }));
  const reviewForm=document.querySelector('#customer-review-form');
  if (reviewForm) {
    // Re-render in the new language and keep what the guest already typed.
    const draft=[...new FormData(reviewForm).entries()];
    render();
    const fresh=document.querySelector('#customer-review-form');
    if (fresh) for (const [name,value] of draft) {
      const field=fresh.elements.namedItem(name);
      if (field) field.value=value;
    }
  }
  else if (!activeForm && !settingsFormDirty) render();
  else applyLanguageToDOM(document.body);
}
window.MOON_SET_LANGUAGE = setMoonLanguage;
window.MOON_LANGUAGE = () => savedLanguage();
window.MOON_LOCALIZE = applyLanguageToDOM;

Object.assign(AR_UI,{
  "Guest reviews":"آراء الضيوف",
  "Take a quick tour":"جولة سريعة",
  "Insights & reviews":"الإحصاءات والتقييمات",
  "Website visits":"زيارات الموقع",
  "Menu views":"مشاهدات القائمة",
  "Product interest":"اهتمام بالمنتجات",
  "Reviews waiting":"تقييمات قيد المراجعة",
  "Recorded sales":"المبيعات المسجلة",
  "Daily visits":"الزيارات اليومية",
  "Most viewed products":"المنتجات الأكثر مشاهدة",
  "Best sellers":"الأكثر مبيعًا",
  "Customer reviews":"تقييمات العملاء",
  "APPROVE":"موافقة",
  "HIDE":"إخفاء",
  "Make time for something good.":"اجعل وقتك لأشياء جميلة."
});

const DEFAULT_SETTINGS = {
  christmas:'off',
  brandName: 'MOON', tagline: 'CAFÉ · COFFEE · SLOW MOMENTS', currency: 'EGP', locale: 'en-EG',
  accent: '#9b6a46', ink: '#20211f', paper: '#f6f3ed',
  heroTitle: 'Make time for something good.', heroDescription: 'Thoughtfully made coffee, fresh favourites, and a calm place to pause.',
  heroImage: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=1200&q=88',
  aboutTitle: 'Good coffee. Good company. A moment to yourself.',
  aboutText: 'MOON is a place for little rituals — carefully made drinks, thoughtful details, and time that feels like your own.',
  address: '', mapSearch: '', mapLatitude: '', mapLongitude: '',
  phone: '', whatsapp: '', instagram: '', openingHours: '', contactEmail: '', logoUrl: '', logoDarkUrl: '', faviconUrl: '', tourEnabled: true, tourVersion: 1
};

const DEFAULT_CATEGORIES = [
  { id: 'cat-coffee', name: 'Coffee', slug: 'coffee', description: 'Espresso classics and familiar favourites.', sort_order: 1, is_published: true },
  { id: 'cat-iced', name: 'Iced drinks', slug: 'iced-drinks', description: 'Cold, bright, and made for slow afternoons.', sort_order: 2, is_published: true },
  { id: 'cat-tea', name: 'Tea & more', slug: 'tea-more', description: 'Gentle sips and something different.', sort_order: 3, is_published: true },
  { id: 'cat-sweet', name: 'Something sweet', slug: 'something-sweet', description: 'A little treat for the table.', sort_order: 4, is_published: true }
];
const DEFAULT_ITEMS = [
  { id:'sample-1',category_id:'cat-coffee',category_slug:'coffee',name:'Flat White',slug:'flat-white',description:'Velvety milk, a double shot, a beautifully balanced cup.',image_url:'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=85',base_price:105,currency:'EGP',tags:['bestseller'],is_available:true,is_featured:true,is_published:true,sort_order:1,variants:[] },
  { id:'sample-2',category_id:'cat-iced',category_slug:'iced-drinks',name:'Iced Spanish Latte',slug:'iced-spanish-latte',description:'Espresso, chilled milk, and a softly sweet finish.',image_url:'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=800&q=85',base_price:135,currency:'EGP',tags:['popular','iced'],is_available:true,is_featured:true,is_published:true,sort_order:2,variants:[] },
  { id:'sample-3',category_id:'cat-coffee',category_slug:'coffee',name:'Pistachio Latte',slug:'pistachio-latte',description:'A nutty, silky latte with a little extra indulgence.',image_url:'https://images.unsplash.com/photo-1570968915860-54d5c301fa9f?auto=format&fit=crop&w=800&q=85',base_price:150,currency:'EGP',tags:['signature'],is_available:true,is_featured:true,is_published:true,sort_order:3,variants:[] },
  { id:'sample-4',category_id:'cat-sweet',category_slug:'something-sweet',name:'Butter Croissant',slug:'butter-croissant',description:'Flaky layers, golden edges, baked for the morning.',image_url:'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=800&q=85',base_price:85,currency:'EGP',tags:['fresh'],is_available:true,is_featured:false,is_published:true,sort_order:4,variants:[] },
  { id:'sample-5',category_id:'cat-iced',category_slug:'iced-drinks',name:'Iced Matcha',slug:'iced-matcha',description:'Smooth matcha over ice with your choice of milk.',image_url:'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=800&q=85',base_price:145,currency:'EGP',tags:['iced','matcha'],is_available:true,is_featured:false,is_published:true,sort_order:5,variants:[] },
  { id:'sample-6',category_id:'cat-tea',category_slug:'tea-more',name:'Peach Iced Tea',slug:'peach-iced-tea',description:'Black tea, a little peach, and a bright finish.',image_url:'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=800&q=85',base_price:110,currency:'EGP',tags:['refreshing'],is_available:true,is_featured:false,is_published:true,sort_order:6,variants:[] },
  { id:'sample-7',category_id:'cat-coffee',category_slug:'coffee',name:'Cortado',slug:'cortado',description:'Rich espresso softened with just the right amount of milk.',image_url:'https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=800&q=85',base_price:95,currency:'EGP',tags:['classic'],is_available:true,is_featured:false,is_published:true,sort_order:7,variants:[] },
  { id:'sample-8',category_id:'cat-sweet',category_slug:'something-sweet',name:'Basque Cheesecake',slug:'basque-cheesecake',description:'Creamy in the middle, caramelised on top.',image_url:'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=800&q=85',base_price:155,currency:'EGP',tags:['dessert'],is_available:true,is_featured:false,is_published:true,sort_order:8,variants:[] }
];
const DEFAULT_OFFERS = [
  { id:'sample-offer-1',title:'The slow morning',slug:'slow-morning',description:'Your coffee and a freshly baked croissant, made for unhurried starts.',offer_type:'bundle',offer_price:169,discount_amount:null,image_url:'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=1000&q=85',terms:'Illustrative sample offer — confirm price, eligible items, dates and terms before launch.',status:'active',is_published:true,starts_at:null,ends_at:null },
  { id:'sample-offer-2',title:'An afternoon pause',slug:'afternoon-pause',description:'A chilled signature drink and a little something sweet.',offer_type:'bundle',offer_price:199,discount_amount:null,image_url:'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=1000&q=85',terms:'Illustrative sample offer — confirm price, eligible items, dates and terms before launch.',status:'active',is_published:true,starts_at:null,ends_at:null }
];
const DEFAULT_TOUR = [
  { id:'tour-welcome',step_key:'welcome',title:'Welcome to MOON',body:'A little introduction to our menu, current offers, and the small details that make a visit easy.',icon:'◐',target_selector:'.home-hero',sort_order:1,is_published:true },
  { id:'tour-menu',step_key:'menu',title:'Explore the menu',body:'Browse categories, search your favourites, and see prices before you visit.',icon:'☕',target_selector:'.product-grid',sort_order:2,is_published:true },
  { id:'tour-offers',step_key:'offers',title:'Find something special',body:'Keep an eye on seasonal treats and limited-time combinations.',icon:'✦',target_selector:'.offer-band',sort_order:3,is_published:true },
  { id:'tour-visit',step_key:'visit',title:'Come say hello',body:'Find the café details and opening hours before you make your way over.',icon:'⌁',target_selector:'.visit-band',sort_order:4,is_published:true }
];

const state = {
  language: (() => { try { return localStorage.getItem('moon-language') === 'ar' ? 'ar' : 'en'; } catch { return 'en'; } })(),
  route: normalizePath(location.pathname), settings: { ...DEFAULT_SETTINGS }, draftSettings: { ...DEFAULT_SETTINGS },
  categories: DEFAULT_CATEGORIES.map(x => ({...x})), items: DEFAULT_ITEMS.map(x => ({...x})), offers: DEFAULT_OFFERS.map(x => ({...x})),
  tourSteps: DEFAULT_TOUR.map(x => ({...x})), sampleMode: !hasSupabaseConfig, connected: false, session: null, profile: null,
  adminSection: 'overview', activeCategory: 'all', menuSearch: '', modal: null, tourIndex: 0, tourVisible: false, toastTimer: null,
  publicSettingsLoaded: false, adminLoading: false, saving: false,
  publicLoadToken: 0, adminLoadBusy: false, adminLoadQueued: false,
  realtimeChannel: null, realtimeTimer: null, realtimeStatus: 'CONNECTING',
  realtimePending: false, hasLiveContent: false, publicLoadError: '',
  menuBookPageIndex: 0, menuImportRows: [], menuImportErrors: [],
  menuPresentation: (()=>{try{return localStorage.getItem('moon-menu-view')||'';}catch{return '';}})(),
  adminTheme: (()=>{try{return localStorage.getItem('moon-admin-theme')==='dark'?'dark':'light';}catch{return 'light';}})(),
  staffRoles: [],
  reviews: [], analyticsEvents: [], adminReviews: [], events: [], offerItems: [], insightsLoaded: false, insightsLoading: false
};

if('serviceWorker' in navigator && location.protocol!=='file:'){
  window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js',{scope:'/',updateViaCache:'none'}).catch(error=>console.warn('MOON offline support could not register:',error)));
}
// Notice new releases in every browser, with or without a service worker.
if(location.protocol!=='file:'){
  const files=['/index.html','/app.js','/premium.js','/christmas.js','/styles.css','/sw.js'];
  const stamp=async()=>(await Promise.all(files.map(async file=>{const r=await fetch(file,{method:'HEAD',cache:'no-store'});if(!r.ok)throw new Error('offline');return r.headers.get('etag')||r.headers.get('last-modified')||'';}))).join('|');
  let running='',checked=0;
  const offerUpdate=()=>{
    if(document.querySelector('.moon-update'))return;
    const ar=document.documentElement.lang==='ar',box=document.createElement('div');
    box.className='moon-update';box.setAttribute('role','status');
    box.innerHTML=`<span>${ar?'في نسخة جديدة من مون':'A new version of MOON is ready'}</span><button type="button">${ar?'حدّث':'Update'}</button>`;
    box.querySelector('button').onclick=()=>location.reload();
    document.body.append(box);
  };
  const check=async()=>{
    if(document.hidden||Date.now()-checked<60000)return;checked=Date.now();
    try{
      navigator.serviceWorker?.getRegistration().then(reg=>reg?.update()).catch(()=>{});
      const next=await stamp();
      if(!running)running=next;else if(next!==running)offerUpdate();
    }catch{}
  };
  check();
  setInterval(check,5*60000);
  for(const type of ['focus','online','pageshow'])window.addEventListener(type,check);
  document.addEventListener('visibilitychange',check);
}
let modalReturnFocus = null;
const $ = (selector, root=document) => root.querySelector(selector);
const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const slugify = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'') || `moon-${Date.now()}`;
const money = (value, currency=state.settings.currency || 'EGP') => {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return 'Price on request';
  try { return new Intl.NumberFormat(state.language === 'ar' ? 'ar-EG' : (state.settings.locale || 'en-EG'), { style:'currency', currency, maximumFractionDigits:2, minimumFractionDigits:0 }).format(amount); }
  catch { return `${currency} ${amount.toFixed(2)}`; }
};
const safeImage = (url, fallback='https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=900&q=80') => {
  try { const parsed = new URL(url, location.origin); return ['https:','http:'].includes(parsed.protocol) ? parsed.href : fallback; } catch { return fallback; }
};
const currentRoute = () => normalizePath(location.pathname);
function normalizePath(path) {
  const clean = (path || '/').replace(/\/+$/,'') || '/';
  return clean;
}
function pathFor(route) { return route.startsWith('/') ? route : `/${route}`; }
function configMissing() { return !hasSupabaseConfig; }
function applyBranding() {
  const xmas=state.settings?.christmas==='on'&&!state.route.startsWith('/moon-control')&&!document.querySelector('.xgift');
  let mine={};try{mine=JSON.parse(localStorage.getItem('moon-xmas-prefs'))||{}}catch{}
  document.documentElement.dataset.christmasAllowed=xmas?'yes':'no';
  document.documentElement.dataset.christmas=xmas&&mine.on!==false?'on':'off';
  const s = state.settings || DEFAULT_SETTINGS;
  document.documentElement.style.setProperty('--accent', validColor(s.accent, DEFAULT_SETTINGS.accent));
  document.documentElement.style.setProperty('--ink', validColor(s.ink, DEFAULT_SETTINGS.ink));
  document.documentElement.style.setProperty('--paper', validColor(s.paper, DEFAULT_SETTINGS.paper));
  document.documentElement.style.setProperty('--accent-soft', `${validColor(s.accent, DEFAULT_SETTINGS.accent)}33`);
  document.title = `${s.brandName || 'MOON'} Café`;
  const description = $('meta[name="description"]'); if (description) description.content = s.heroDescription || DEFAULT_SETTINGS.heroDescription;
  const theme = $('meta[name="theme-color"]'); if (theme) theme.content = s.paper || DEFAULT_SETTINGS.paper;
  let robots = $('meta[name="robots"]');
  if (!robots) { robots=document.createElement('meta'); robots.name='robots'; document.head.append(robots); }
  robots.content = state.route.startsWith('/moon-control') ? 'noindex, nofollow, noarchive' : 'index, follow';
  const configuredFavicon=String(s.faviconUrl||'');
  const useMoonVectorFavicon=!configuredFavicon||/\/brand\/favicon\.png(?:[?#].*)?$/i.test(configuredFavicon);
  if (useMoonVectorFavicon||configuredFavicon) {
    let icon=$('link[rel="icon"]');
    if(!icon){icon=document.createElement('link');icon.rel='icon';document.head.append(icon);}
    icon.href=useMoonVectorFavicon?'/favicon.svg':safeImage(configuredFavicon);
  }
}
function validColor(value, fallback) { return /^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(value || '') ? value : fallback; }
function brandMark(extraClass='') {
  const s=state.settings;
  if(!s.logoUrl)return `<span class="moon-brand-logo ${esc(extraClass)} brand-mark-fallback" aria-hidden="true">◐</span>`;
  const light=safeImage(s.logoUrl),dark=safeImage(s.logoDarkUrl||s.logoUrl);
  return `<span class="moon-brand-logo ${esc(extraClass)}" aria-hidden="true"><img class="moon-brand-logo-light" src="${esc(light)}" alt="" decoding="async"><img class="moon-brand-logo-dark" src="${esc(dark)}" alt="" decoding="async"></span>`;
}
function brandBlock(extraClass='') {
  const s=localizedSettings(state.settings);
  return `<a class="brand ${extraClass}" href="/" data-link aria-label="${esc(s.brandName||'MOON')} Café homepage">${brandMark()}<span class="brand-copy">${s.logoUrl?'':`<span class="brand-name">${esc(s.brandName||'MOON')}</span>`}<span class="brand-tagline">${esc(s.tagline || 'DRINKS · LITTLE TREATS · SLOW MOMENTS')}</span><span class="brand-subline">GOOD DRINKS · GOOD MOOD</span></span></a>`;
}
let moonProductArtworkSequence=0;
const MOON_PRODUCT_PHOTO_IDS = {
  "mango-smoothies": 8813997,
  "passion-fruit-smoothies": 8679575,
  "blueberry-smoothies": 36702733,
  "mango-with-kiwi-smoothies": 4051773,
  "raspberry-smoothies": 9251276,
  "strawberry-smoothies": 20473743,
  "milk-shake-oreo-milkshakes": 29200682,
  "milk-shake-classic-milkshakes": 28525197,
  "milk-shake-cashew-milkshakes": 28496635,
  "milk-shake-lotus-milkshakes": 20066397,
  "milk-shake-nutella-milkshakes": 14373648,
  "milk-shake-brownies-milkshakes": 17429505,
  "milk-shake-twinkies-milkshakes": 20205944,
  "milk-shake-mega-milkshakes": 38921772,
  "milk-shake-kinder-milkshakes": 28525198,
  "milk-shake-snickers-milkshakes": 3727250,
  "milk-shake-oreo-lotus-milkshakes": 20205940,
  "moon-banana-oreo-milkshakes": 12252713,
  "milk-shake-kitkat-milkshakes": 20205949,
  "milk-shake-fruits-milkshakes": 775030,
  "milk-shake-pistachio-milkshakes": 12419198,
  "milk-shake-mango-with-kiwi-milkshakes": 32503389,
  "milk-shake-oreo-filling-milkshakes": 8161428,
  "mango-fresh-juice": 16724961,
  "banana-with-milk-fresh-juice": 6174871,
  "strawberry-fresh-juice": 7656391,
  "guava-fresh-juice": 33865733,
  "grapes-fresh-juice": 20485965,
  "lemon-fresh-juice": 10066726,
  "lemon-with-mint-fresh-juice": 3651045,
  "watermelon-fresh-juice": 5668213,
  "kiwi-fresh-juice": 4051777,
  "orange-fresh-juice": 34693942,
  "avocado-fresh-juice": 11009209,
  "espresso-coffee": 12352764,
  "espresso-double-coffee": 8099714,
  "turkish-double-coffee": 30145999,
  "turkish-coffee": 30561659,
  "espresso-latte-pistachio-coffee": 12039010,
  "espresso-cortado-coffee": 4823589,
  "mano-coffee-coffee": 31968905,
  "hazelnut-coffee-coffee": 36064684,
  "nutella-coffee-coffee": 19873648,
  "lotus-coffee-coffee": 15338488,
  "black-coffee-coffee": 5600707,
  "nescafe-coffee": 997670,
  "tea-tea-hot-drinks": 10936204,
  "anise-tea-hot-drinks": 8178597,
  "flavoured-tea-tea-hot-drinks": 8329287,
  "cinnamon-and-ginger-tea-hot-drinks": 6912930,
  "green-tea-tea-hot-drinks": 36028821,
  "hibiscus-tea-hot-drinks": 2672942,
  "cinnamon-milk-tea-hot-drinks": 16928114,
  "cinnamon-tea-hot-drinks": 7477626,
  "hot-cedar-tea-hot-drinks": 1417945,
  "herbal-blend-tea-hot-drinks": 29632043,
  "lemon-tea-hot-drinks": 29632175,
  "birell-fayrouz-schweppes-soft-drinks-mojito": 4113665,
  "pepsi-7up-mirinda-soft-drinks-mojito": 29336185,
  "twist-sting-fury-soft-drinks-mojito": 9170103,
  "red-bull-soft-drinks-mojito": 4324362,
  "water-soft-drinks-mojito": 4916536,
  "mojito-classic-soft-drinks-mojito": 7377018,
  "mojito-flavor-soft-drinks-mojito": 36630819,
  "italian-soda-soft-drinks-mojito": 9996446,
  "sun-shine-soft-drinks-mojito": 5817531,
  "strawberry-lemon-soft-drinks-mojito": 16594856,
  "sun-rise-soft-drinks-mojito": 11009222,
  "ice-latte-iced-coffee-frappe": 8736395,
  "ice-cappuccino-iced-coffee-frappe": 7487389,
  "ice-coffee-iced-coffee-frappe": 11136849,
  "ice-mocha-iced-coffee-frappe": 6328975,
  "ice-spanish-latte-iced-coffee-frappe": 17733760,
  "ice-coffee-pistachio-iced-coffee-frappe": 6769487,
  "frappe-latte-iced-coffee-frappe": 36447675,
  "frappe-iced-coffee-frappe": 33323386,
  "frappe-mocha-iced-coffee-frappe": 18457337,
  "frappe-oreo-iced-coffee-frappe": 8004630,
  "frappe-pistachio-iced-coffee-frappe": 8883456,
  "frappe-lotus-iced-coffee-frappe": 37486096,
  "mango-ice-cream-ice-cream": 7491892,
  "strawberry-ice-cream-ice-cream": 2586924,
  "chocolate-ice-cream-ice-cream": 16015237,
  "vanilla-ice-cream-ice-cream": 26241131,
  "flat-white-lattes": 544113,
  "latte-lattes": 6205634,
  "hazelnut-latte-lattes": 14407580,
  "mocha-lattes": 16615598,
  "carmel-latte-lattes": 24513973,
  "vanilla-latte-lattes": 33669195,
  "cappuccino-cappuccino-hot-drinks": 8444430,
  "vanilla-cappuccino-cappuccino-hot-drinks": 5246890,
  "hazelnut-cappuccino-cappuccino-hot-drinks": 18604200,
  "caramel-cappuccino-cappuccino-hot-drinks": 3652513,
  "macchiato-cappuccino-hot-drinks": 6394562,
  "spanish-latte-cappuccino-hot-drinks": 34379865,
  "hot-chocolate-cappuccino-hot-drinks": 36535190,
  "hot-chocolate-marshmallow-cappuccino-hot-drinks": 39979232,
  "sahlab-chocolate-cappuccino-hot-drinks": 10841785,
  "sahlab-cappuccino-hot-drinks": 12896257,
  "sahlab-fruits-cappuccino-hot-drinks": 11048259,
  "tea-with-milk-cappuccino-hot-drinks": 5461667,
  "baby-love-signature-smoothies": 4051766,
  "baby-girl-signature-smoothies": 2424034,
  "marino-signature-smoothies": 4443495,
  "smoothie-moon-signature-smoothies": 4443488,
  "casablanca-signature-smoothies": 8961784,
  "flamingo-signature-smoothies": 11789745,
  "avocado-with-nuts-fruit-milk-smoothies": 15358548,
  "strawberry-with-milk-fruit-milk-smoothies": 7656565,
  "guava-with-mint-fruit-milk-smoothies": 13116680,
  "kiwi-with-milk-fruit-milk-smoothies": 11020888,
  "lemon-with-milk-fruit-milk-smoothies": 14930480,
  "guava-with-milk-fruit-milk-smoothies": 30900665
};
function productPhotoSource(item) {
  return MOON_PRODUCT_PHOTO_IDS[String(item?.slug||'')] || null;
}
function isLegacyMenuThumbnail(value) {
  if(!value||value==='#')return false;
  try {
    return /\/storage\/v1\/object\/public\/moon-media\/menu\/items\/[^/]+\/\d{3}-[^/]+\.jpe?g$/i.test(new URL(value).pathname);
  } catch { return false; }
}
function productVisual(item,alt='') {
  const photoId=productPhotoSource(item);
  const label=esc(alt||item?.name||'MOON menu item');
  const storedImage=safeExternal(item?.image_url||'');
  const customSource=storedImage==='#'||isLegacyMenuThumbnail(storedImage)?'':storedImage;
  const pexelsSource=photoId?'https://images.pexels.com/photos/'+photoId+'/pexels-photo-'+photoId+'.jpeg?auto=compress&cs=tinysrgb&q=86':'';
  // A photo chosen in MOON Control must take priority over the catalogue default.
  const source=customSource||pexelsSource;
  if(!source) {
    return '<span class="moon-product-photo is-image-missing" role="img" aria-label="'+label+' photo unavailable"></span>';
  }
  const medium=esc(customSource?customSource:pexelsSource+'&w=960');
  const small=esc(pexelsSource+'&w=480');
  const large=esc(pexelsSource+'&w=1400');
  const srcset=!customSource&&pexelsSource?' srcset="'+small+' 480w, '+medium+' 960w, '+large+' 1400w"':'';
  const fallback=customSource&&pexelsSource?' data-fallback-src="'+esc(pexelsSource+'&w=960')+'"':'';
  return '<img class="moon-product-photo" src="'+medium+'"'+srcset+' sizes="(max-width:760px) 46vw, (max-width:1050px) 32vw, 26vw" width="960" height="1200" alt="'+label+'" loading="lazy" decoding="async" fetchpriority="low" referrerpolicy="no-referrer"'+fallback+' data-photo-id="'+(customSource?'stored':photoId||'stored')+'">';
}
document.addEventListener('load',event=>{
  const image=event.target;
  if(image&&image.matches&&image.matches('.moon-product-photo')){
    image.classList.remove('is-broken');
    image.classList.add('is-loaded');
  }
},true);
document.addEventListener('error',event=>{
  const image=event.target;
  if(image&&image.matches&&image.matches('.moon-product-photo')){
    const fallback=image.getAttribute('data-fallback-src');
    if(fallback&&image.dataset.fallbackTried!=='true'){
      image.dataset.fallbackTried='true';
      image.removeAttribute('srcset');
      image.classList.remove('is-broken','is-loaded');
      image.src=fallback;
      return;
    }
    image.removeAttribute('srcset');
    image.removeAttribute('src');
    const placeholder=document.createElement('span');
    placeholder.className='moon-product-photo is-image-missing';
    placeholder.setAttribute('role','img');
    placeholder.setAttribute('aria-label',(image.alt||'Menu item')+' photo unavailable');
    image.replaceWith(placeholder);
  }
},true);

function localizedSettings(source) {
  return new Proxy(source || {}, { get(target, prop) {
    if (typeof prop === 'string' && state.language === 'ar' && !prop.endsWith('Ar') && target[prop + 'Ar']) return target[prop + 'Ar'];
    return target[prop];
  }});
}
function localizedContent(record, englishKey, arabicKey) {
  if (!record) return '';
  if (state.language === 'ar' && record[arabicKey]) return record[arabicKey];
  return record[englishKey] ?? '';
}
function languageToggle(extra='') {
  return '<button type="button" class="moon-language-toggle '+extra+'" data-moon-language-toggle aria-label="Switch language to Arabic" title="Switch to Arabic" lang="ar">العربية</button>';
}
function toast(message, tone='success') {
  let el=$('.toast'); if (!el) { el=document.createElement('div'); el.className='toast'; document.body.append(el); }
  el.textContent=message; el.dataset.tone=tone; el.classList.add('show'); clearTimeout(state.toastTimer); state.toastTimer=setTimeout(()=>el.classList.remove('show'),3500);
}
function setRoute(route, options={}) {
  const target=pathFor(route);
  if(bookFullscreenIsActive())void exitBookFullscreen();
  if(target!==location.pathname&&!options.popstate)history.pushState({},'',target);
  const fromRoute=state.route;
  state.route=normalizePath(target);
  const routeOrder=['/reviews','/events','/','/menu','/about'];
  const fromIndex=routeOrder.indexOf(fromRoute),toIndex=routeOrder.indexOf(state.route);
  document.body.dataset.moonRouteDirection=fromIndex<0||toIndex<0||fromIndex===toIndex?'forward':toIndex<fromIndex?'back':'forward';
  state.modal=null;
  modalReturnFocus=null;
  state.tourVisible=false;
  const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const update=()=>{
    render();
    window.scrollTo({top:0,left:0,behavior:'auto'});
    if(!reduceMotion&&typeof document.startViewTransition!=='function'&&!options.instant){
      const page=$('#app main:not(.moon-cup-loader)');
      page?.classList.add('moon-route-arrive');
    }
  };
  if(!options.instant&&!reduceMotion&&typeof document.startViewTransition==='function'){
    try{document.startViewTransition(update);}
    catch{update();}
  }else update();
  if(!state.route.startsWith('/moon-control'))trackSiteEvent('page_view',state.route);
}

function analyticsSessionId() {
  try {
    let id=localStorage.getItem('moon-analytics-session');
    if(!id){id=crypto.randomUUID();localStorage.setItem('moon-analytics-session',id);}
    return id;
  } catch {
    return crypto.randomUUID();
  }
}
async function trackSiteEvent(eventType,pagePath=state.route,itemId=null) {
  if(!client||state.route.startsWith('/moon-control')||state.sampleMode)return;
  if(!['page_view','product_view','menu_search'].includes(eventType))return;
  try{
    const payload={event_type:eventType,page_path:String(pagePath||'/').slice(0,160),session_id:analyticsSessionId()};
    if(eventType==='product_view'&&itemId)payload.menu_item_id=itemId;
    const {error}=await client.from('site_analytics_events').insert(payload);
    if(error)console.debug('MOON analytics event skipped:',error.message);
  }catch(error){console.debug('MOON analytics is unavailable:',error);}
}
let moonSearchAnalyticsTimer=null;
async function audit(action, entityType, entityId='', summary='') {
  if (!client || !state.session?.user?.id) return;
  try { await client.from('audit_logs').insert({ actor_id:state.session.user.id, action, entity_type:entityType, entity_id:String(entityId||''), summary:String(summary||'').slice(0,500) }); } catch (err) { console.warn('Audit write failed',err); }
}

async function loadContent({silent=false}={}) {
  const loadToken=++state.publicLoadToken;
  state.sampleMode=!client;
  state.reviews=[];
  if(client&&!state.hasLiveContent){state.categories=[];state.items=[];state.offers=[];state.offerItems=[];state.events=[];state.tourSteps=[];}
  if(!client){state.publicLoadError='';applyBranding();return;}
  try{
    const [settingsRes,categoryRes,itemRes,offerRes,tourRes,offerItemRes,eventRes]=await Promise.all([
      moonRead(()=>publicClient.from('site_settings_public').select('config').eq('id','main').maybeSingle()),
      moonRead(()=>publicClient.from('menu_categories').select('*').eq('is_published',true).order('sort_order')),
      moonRead(()=>publicClient.from('menu_items').select('*').eq('is_published',true).order('sort_order')),
      moonRead(()=>publicClient.from('offers').select('*').eq('is_published',true).eq('status','active').order('sort_order')),
      moonRead(()=>publicClient.from('tour_steps').select('*').eq('is_published',true).order('sort_order')),
      moonRead(()=>publicClient.from('offer_items').select('offer_id,menu_item_id')),
      moonRead(()=>publicClient.from('events').select('*').eq('is_published',true).order('starts_at').order('sort_order'))
    ]);
    // Only the menu itself is essential; offers, events or the tour must never hide it.
    const firstError=[categoryRes,itemRes].find(result=>result.error)?.error;
    if(firstError)throw firstError;
    for(const extra of [settingsRes,offerRes,tourRes,offerItemRes,eventRes])if(extra.error)console.warn('Optional MOON content could not be loaded:',extra.error.message);
    const dbItems=itemRes.data||[];
    const variantsRes=dbItems.length
      ? await moonRead(()=>publicClient.from('menu_variants').select('*').in('menu_item_id',dbItems.map(item=>item.id)).eq('is_available',true).order('sort_order'))
      : {data:[],error:null};
    if(variantsRes.error)throw variantsRes.error;
    if(loadToken!==state.publicLoadToken)return;
    if(!settingsRes.error){
      state.settings={...DEFAULT_SETTINGS,...(settingsRes.data?.config||{})};
      state.publicSettingsLoaded=Boolean(settingsRes.data?.config);
    }
    state.categories=categoryRes.data||[];
    const variantMap=new Map();
    (variantsRes.data||[]).forEach(variant=>{
      if(!variantMap.has(variant.menu_item_id))variantMap.set(variant.menu_item_id,[]);
      variantMap.get(variant.menu_item_id).push(variant);
    });
    state.items=dbItems.map(item=>({...item,variants:variantMap.get(item.id)||[],category_slug:state.categories.find(category=>category.id===item.category_id)?.slug||''}));
    if(!offerRes.error)state.offers=offerRes.data||[];
    if(!offerItemRes.error)state.offerItems=offerItemRes.data||[];
    if(!eventRes.error)state.events=eventRes.data||[];
    if(!tourRes.error)state.tourSteps=tourRes.data||[];
    const reviewsResult=await client.from('customer_reviews').select('id,display_name,rating,message,locale,created_at').eq('status','approved').order('created_at',{ascending:false}).limit(30);
    if(reviewsResult.error)console.warn('Approved MOON reviews could not be loaded:',reviewsResult.error.message);
    else state.reviews=reviewsResult.data||[];
    state.sampleMode=false;state.connected=true;state.hasLiveContent=true;state.publicLoadError='';
    moonMenuRetries=0;
    try{localStorage.setItem(MOON_MENU_CACHE_KEY,JSON.stringify(Object.fromEntries(MOON_SNAPSHOT_FIELDS.map(field=>[field,state[field]]))));}catch{}
  }catch(error){
    if(loadToken!==state.publicLoadToken)return;
    console.error('Could not refresh MOON content:',error);
    state.connected=false;state.sampleMode=false;
    if(!state.hasLiveContent){
      // Fall back to the last menu this browser loaded successfully.
      try{
        const saved=JSON.parse(localStorage.getItem(MOON_MENU_CACHE_KEY)||'null');
        if(saved?.items?.length){MOON_SNAPSHOT_FIELDS.forEach(field=>{if(saved[field])state[field]=saved[field];});state.hasLiveContent=true;}
      }catch{}
    }
    if(moonMenuRetries<3){
      moonMenuRetries+=1;
      window.setTimeout(async()=>{
        if(state.connected||state.route.startsWith('/moon-control'))return;
        await loadContent({silent:true});
        if(!state.route.startsWith('/moon-control'))renderPreservingViewport();
      },moonMenuRetries*4000);
    }
    state.publicLoadError=state.hasLiveContent
      ? 'Live updates are temporarily unavailable. Showing the last saved café information.'
      : 'The live café menu could not be loaded. Please try again shortly.';
    if(!state.hasLiveContent){state.categories=[];state.items=[];state.offers=[];state.offerItems=[];state.events=[];state.tourSteps=[];}
    if(!silent)console.warn('MOON live content is unavailable; sample items are intentionally not shown.');
  }
  if(loadToken!==state.publicLoadToken)return;
  try{await loadPromoCodes(true);}catch(error){console.warn('Public discount codes are temporarily unavailable:',error);}
  applyBranding();
}
function announcementBar() {
  // The global announcement strip is intentionally retired; never reinsert it on route changes.
  return '';
}
function setMobileNavigation(open, button=document.querySelector('.mobile-toggle')) {
  const nav=$('#main-nav');
  if(!nav||!button)return;
  nav.classList.toggle('open',Boolean(open));
  button.setAttribute('aria-expanded',String(Boolean(open)));
  button.setAttribute('aria-label',open?'Close navigation':'Open navigation');
  button.textContent=open?'×':'☰';
  if(open) window.requestAnimationFrame(()=>nav.querySelector('a[href]')?.focus());
  else if(nav.contains(document.activeElement)) button.focus();
}
function header(active='') {
  return announcementBar()+'<header class="site-header" data-moon-site-header>'+brandBlock()+'<div class="header-right">'+languageToggle()+'</div></header>';
}
function moonIcon(name){
  const paths={
    home:'<path d="m3 10 9-7 9 7"/><path d="M5 9v11h14V9M9 20v-6h6v6"/>',
    menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
    info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7h.01"/>',
    calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18M8 14h.01M12 14h.01M16 14h.01"/>',
    star:'<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9Z"/>',
    pin:'<path d="M20 10.2c0 5.1-8 11.3-8 11.3S4 15.3 4 10.2a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    phone:'<path d="M7 3.8 9.5 7l-1.4 2a14 14 0 0 0 6.9 6.9l2-1.4 3.2 2.5-.8 3.1c-.2.7-.9 1.1-1.6 1-8.7-1.2-15-7.5-16.2-16.2-.1-.7.3-1.4 1-1.6Z"/>',
    whatsapp:`<path d="M20.2 11.7a8.2 8.2 0 0 1-12.1 7.2L4 20l1.1-4a8.2 8.2 0 1 1 15.1-4.3Z"/><path d="M9.1 8.2c.2-.4.5-.4.8-.1l.9 1.2c.2.3.2.5-.1.8l-.4.5a6.1 6.1 0 0 0 3 3l.5-.4c.3-.3.5-.3.8-.1l1.2.9c.3.2.3.6 0 .8-.5.5-1.1.6-1.8.4-2.3-.8-4.2-2.7-5-5-.2-.7-.1-1.3.4-1.8Z"/>`,
    mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>',
    arrow:'<path d="M7 17 17 7M7 7h10v10"/>',
    globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    facebook:'<path d="M13.5 21v-8h2.8l.4-3h-3.2V8.1c0-.9.3-1.5 1.6-1.5H17V3.9c-.4-.1-1.4-.2-2.7-.2-2.7 0-4.5 1.6-4.5 4.6V10H7v3h2.8v8Z" fill="currentColor" stroke="none"/>',
    messenger:'<path d="M12 3.2a8.8 8.8 0 0 0-9 8.6c0 2.1 1 4.1 2.5 5.6V21l3.5-1.9c1 .3 2 .5 3 .5a8.8 8.8 0 0 0 9-8.6 8.8 8.8 0 0 0-9-8.6Z"/><path d="m6.8 14.3 4-4.3 2.7 2 3.7-2-4 4.3-2.7-2Z" fill="currentColor" stroke="none"/>',
    instagram:'<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.6" cy="6.7" r=".8" fill="currentColor" stroke="none"/>',
    tiktok:'<path d="M14 4v10.5a4 4 0 1 1-3.2-3.9"/><path d="M14 4c.5 2.8 2.2 4.5 5 4.8"/>',
    youtube:'<rect x="2.8" y="5.5" width="18.4" height="13" rx="3.5"/><path d="m10 9 5 3-5 3Z" fill="currentColor" stroke="none"/>',
    snapchat:'<path d="M12 3.2c-2.6 0-4.2 1.8-4.2 4.8 0 .9.1 1.7-.1 2.4-.2.8-1.1 1.5-2.1 1.8-.4.1-.6.5-.3.8.4.5 1.3.6 2 .8.4.1.6.5.7.9.2.7-.2 1.1-1 1.4-.4.2-.4.6 0 .8.5.3 1.2.2 1.8.5.6.3.8 1 1.3 1.2.6.2 1.1-.1 1.9-.1s1.3.3 1.9.1c.5-.2.7-.9 1.3-1.2.6-.3 1.3-.2 1.8-.5.4-.2.4-.6 0-.8-.8-.3-1.2-.7-1-1.4.1-.4.3-.8.7-.9.7-.2 1.6-.3 2-.8.3-.3.1-.7-.3-.8-1-.3-1.9-1-2.1-1.8-.2-.7-.1-1.5-.1-2.4 0-3-1.6-4.8-4.2-4.8Z"/>',
    xSocial:'<path d="M4 4 20 20M20 4 4 20"/><path d="M5 4h4l10 16h-4Z" fill="none"/>'
  };
  return '<svg class="moon-ui-icon moon-ui-icon-'+name+'" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(paths[name]||paths.arrow)+'</svg>';
}
function socialLinks(settings=state.settings){
  const destinations=[
    ['website','Website',settings.website],['facebook','Facebook',settings.facebook],['messenger','Messenger',settings.messenger],
    ['instagram','Instagram',settings.instagram],['tiktok','TikTok',settings.tiktok],
    ['youtube','YouTube',settings.youtube],['snapchat','Snapchat',settings.snapchat],['xSocial','X',settings.xSocial]
  ].filter(([,label,url])=>String(url||'').trim()&&safeExternal(url)!=='#');
  return destinations.map(([key,label,url])=>'<a class="moon-social-link social-'+key+'" href="'+esc(safeExternal(url))+'" target="_blank" rel="noopener noreferrer" aria-label="'+label+'" title="'+label+'">'+moonIcon(key)+'<small>'+label+'</small>'+moonIcon('arrow')+'</a>').join('');
}
function footer() {
  const s=localizedSettings(state.settings);
  const address=publicVisitDetail(s.address);
  const socials=socialLinks(s);
  const contacts=[
    s.phone?`<a href="tel:${esc(String(s.phone).replace(/[^+\\d]/g,''))}">${esc(s.phone)}</a>`:'',
    s.whatsapp?`<a href="${esc(whatsappUrl(s.whatsapp))}" target="_blank" rel="noopener noreferrer">WhatsApp ↗</a>`:'',
    s.contactEmail?`<a href="mailto:${esc(s.contactEmail)}">${esc(s.contactEmail)}</a>`:''
  ].filter(Boolean).join('');
  return `<footer class="site-footer">
    <div class="footer-main">
      <div class="footer-brand">${brandBlock('footer-brand')}<p>${esc(s.heroDescription || DEFAULT_SETTINGS.heroDescription)}</p>${socials?`<nav class="moon-footer-socials" aria-label="MOON social channels">${socials}</nav>`:''}</div>
      <div class="footer-col"><h4>${state.language==='ar'?'استكشف':'EXPLORE'}</h4><a href="/menu" data-link>Menu</a><a href="/offers" data-link>Current offers</a><a href="/visit" data-link>Visit MOON</a><a href="/reviews" data-link>${state.language==='ar'?'آراء الضيوف':'Guest reviews'}</a><button type="button" class="footer-tour-link" data-action="tour-replay">${state.language==='ar'?'جولة تعريفية سريعة':'Take a quick tour'} ↗</button></div>
      <div class="footer-col"><h4>FIND US</h4>${address?`<p>${esc(address)}</p>`:'<p>Visit details coming soon.</p>'}${s.openingHours?`<p>${esc(formatOpeningHours(s.openingHours)).replace(/\n/g,'<br>')}</p>`:''}${contacts}</div>
    </div>
    <div class="footer-bottom"><span>© ${new Date().getFullYear()} ${esc(s.brandName)} Café. Made for the moments in between.</span><span>${esc(s.footerKicker||DEFAULT_SETTINGS.footerKicker)}</span></div>
    <div class="moon-credits" aria-label="MOON credits">
      <span class="moon-credit-owner"><small>OWNER</small><strong>Abdulrahman Saeed</strong></span>
      <span class="moon-credit-sponsored"><small>SPONSORED BY</small><a href="https://web.facebook.com/profile.php?id=61595209296621" target="_blank" rel="noopener noreferrer">Infinity Studio <span aria-hidden="true">↗</span></a></span>
      <span class="moon-credit-developer"><small>DEVELOPED BY</small><a class="moon-studio-link" href="https://www.instagram.com/nova_studioz?xtok=cThva3h0Y2I0aHQ3" target="_blank" rel="noopener noreferrer" aria-label="Nova Studioz developer team">Nova <i>Studioz</i> <b aria-hidden="true">↗</b></a><span class="moon-developer-team"><a class="moon-developer-person" href="https://www.instagram.com/aly_aboelneeel" target="_blank" rel="noopener noreferrer"><b aria-hidden="true">A</b><span><strong>Aly Aboelneel</strong><small>DEVELOPER</small></span></a><span class="moon-developer-divider" aria-hidden="true"></span><a class="moon-developer-person" href="https://www.instagram.com/al__muddaththir" target="_blank" rel="noopener noreferrer"><b aria-hidden="true">M</b><span><strong>Almuddaththir</strong><small>DEVELOPER</small></span></a></span><span class="moon-developer-role">ENGINEERING · DESIGN · DIGITAL EXPERIENCE</span></span>
    </div>
  </footer>`;
}
function mobileBottomNavigation(){
  if(state.route.startsWith('/moon-control'))return '';
  const labels=state.language==='ar'
    ? {rate:'قيّمنا',events:'الفعاليات',home:'الرئيسية',menu:'القائمة',info:'معلومات'}
    : {rate:'Rate Us',events:'Events',home:'Home',menu:'Menu',info:'Info'};
  const links=[
    {href:'/reviews',id:'rate-us',label:labels.rate,icon:'star'},
    {href:'/events',id:'events',label:labels.events,icon:'calendar'},
    {href:'/',id:'home',label:labels.home,icon:'home'},
    {href:'/menu',id:'menu',label:labels.menu,icon:'menu'},
    {href:'/about',id:'info',label:labels.info,icon:'info'}
  ];
  return '<nav id="moon-public-dock-root" class="moon-mobile-dock" dir="ltr" aria-label="'+(state.language==='ar'?'التنقل الرئيسي':'Main navigation')+'"><span class="moon-nav-indicator" aria-hidden="true"></span>'+links.map(link=>'<a href="'+link.href+'" data-link data-destination="'+link.id+'" data-label="'+link.id+'" aria-label="'+link.label+'"><span aria-hidden="true">'+moonIcon(link.icon)+'</span></a>').join('')+'</nav>';
}
function activePublicDestination(){
  if(state.route==='/reviews')return 'rate-us';
  if(state.route==='/events')return 'events';
  if(state.route==='/')return 'home';
  if(state.route==='/menu'||state.route==='/offers')return 'menu';
  return 'info';
}
function updatePublicDockIndicator(){
  const dock=$('#moon-public-dock-root');
  if(!dock||dock.hidden)return;
  const active=dock.querySelector('a.active');
  const indicator=dock.querySelector('.moon-nav-indicator');
  if(!active||!indicator)return;
  const x=active.offsetLeft;
  const y=active.offsetTop;
  indicator.style.width=active.offsetWidth+'px';
  indicator.style.height=active.offsetHeight+'px';
  indicator.style.transform='translate3d('+x+'px,'+y+'px,0)';
}
function syncPublicNavigationDock(){
  const admin=state.route.startsWith('/moon-control');
  let dock=$('#moon-public-dock-root');
  if(admin){
    dock?.remove();
    return;
  }
  if(!dock){
    document.body.insertAdjacentHTML('beforeend',mobileBottomNavigation());
    dock=$('#moon-public-dock-root');
  }
  if(!dock)return;
  const activeId=activePublicDestination();
  const labels=state.language==='ar'
    ? {'rate-us':'قيّمنا',events:'الفعاليات',home:'الرئيسية',menu:'القائمة',info:'معلومات'}
    : {'rate-us':'Rate Us',events:'Events',home:'Home',menu:'Menu',info:'Info'};
  dock.querySelectorAll('a[data-destination]').forEach(link=>{
    const selected=link.dataset.destination===activeId;
    link.classList.toggle('active',selected);
    if(selected)link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
    link.setAttribute('aria-label',labels[link.dataset.destination]||'');
    link.title=labels[link.dataset.destination]||'';
  });
  dock.hidden=false;
  requestAnimationFrame(updatePublicDockIndicator);
}
window.addEventListener('resize',()=>requestAnimationFrame(updatePublicDockIndicator),{passive:true});
function publicVisitDetail(value) {
  const detail=String(value||'').trim();
  if (/^add (?:the )?café address in the admin\.?$/i.test(detail)) return '';
  if (/^add opening hours in the admin\.?$/i.test(detail)) return '';
  return detail;
}
function formatOpeningHours(value) {
  const detail=publicVisitDetail(value);
  if(!detail)return '';
  return detail.replace(/\s+(?=(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\b)/gi,'\n');
}
function mapLocationData(settings=state.settings||{}) {
  const latitudeText=String(settings.mapLatitude??'').trim();
  const longitudeText=String(settings.mapLongitude??'').trim();
  const latitude=Number(latitudeText),longitude=Number(longitudeText);
  const hasCoordinates=latitudeText!==''&&longitudeText!==''&&Number.isFinite(latitude)&&Number.isFinite(longitude)&&latitude>=-90&&latitude<=90&&longitude>=-180&&longitude<=180;
  const address=publicVisitDetail(settings.address);
  const override=publicVisitDetail(settings.mapSearch);
  const query=hasCoordinates?latitude+','+longitude:(override||address);
  if(!query)return null;
  return {
    query,label:address||override||'MOON Café',usesCoordinates:hasCoordinates,
    searchUrl:'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(query),
    directionsUrl:'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(query),
    embedUrl:'https://maps.google.com/maps?q='+encodeURIComponent(query)+'&z=16&output=embed'
  };
}
function normalizeAdminImageUrl(value) {
  const raw=String(value||'').trim();
  if(!raw)return '';
  try{
    const url=new URL(raw);
    if(!['https:','http:'].includes(url.protocol))return '';
    if(url.hostname==='drive.google.com'){
      const fileId=url.pathname.match(/\/file\/d\/([^/]+)/)?.[1]||url.searchParams.get('id');
      if(fileId)return 'https://drive.google.com/thumbnail?id='+encodeURIComponent(fileId)+'&sz=w1600';
    }
    if(url.hostname==='dropbox.com'||url.hostname==='www.dropbox.com'){
      url.searchParams.delete('dl');
      url.searchParams.set('raw','1');
    }
    return url.href;
  }catch{return '';}
}
function safeExternal(value) { return normalizeAdminImageUrl(value)||'#'; }
function whatsappUrl(value) { const raw=String(value||'').replace(/[^\d]/g,''); return raw ? `https://wa.me/${raw}` : '#'; }
function sampleNotice() {
  if(state.publicLoadError)return `<div class="preview-ribbon moon-load-warning"><span class="preview-dot"></span><span>${esc(state.publicLoadError)}</span><button type="button" data-action="refresh-content">RETRY</button></div>`;
  return '';
}
function productTag(item) { const tags=item.tags||[]; const t=tags.find(x=>['bestseller','popular','signature','new','seasonal','fresh'].includes(String(x).toLowerCase())); const shown=t&&state.language==='ar'?translatedText(t):t; return item.is_featured ? `<span class="product-tag">${esc(shown||(state.language==='ar'?'من اختيارات MOON':'MOON favourite'))}</span>` : (t?`<span class="product-tag">${esc(shown)}</span>`:''); }
function normalizeMenuSearch(value) {
  return String(value||'').normalize('NFD')
    .replace(/[\u0300-\u036f]/g,'')
    .replace(/[\u064B-\u065F\u0670\u0640]/g,'')
    .toLocaleLowerCase().replace(/\s+/g,' ').trim();
}
function menuSearchCorpus(item) {
  const category=state.categories.find(c=>c.id===item.category_id)||state.categories.find(c=>c.slug===item.category_slug);
  return normalizeMenuSearch([
    item.name,item.name_ar,item.description,item.description_ar,item.slug,
    ...(item.tags||[]),...(item.allergens||[]),
    category?.name,category?.name_ar,category?.description,category?.description_ar
  ].filter(Boolean).join(' '));
}

function activeOfferForItem(item) {
  if(!item?.id)return null;
  const now=Date.now();
  for(const link of (state.offerItems||[]).filter(entry=>entry.menu_item_id===item.id)){
    const offer=(state.offers||[]).find(entry=>entry.id===link.offer_id);
    if(!offer||offer.is_published!==true||offer.status!=='active')continue;
    if(offer.starts_at&&Date.parse(offer.starts_at)>now)continue;
    if(offer.ends_at&&Date.parse(offer.ends_at)<now)continue;
    if(offer.offer_type==='fixed_price'&&(state.offerItems||[]).filter(entry=>entry.offer_id===offer.id).length!==1)continue;
    if(['percentage','fixed_discount','fixed_price'].includes(offer.offer_type))return offer;
  }
  return null;
}
function priceAfterOffer(item,basePrice) {
  const original=Number(basePrice),offer=activeOfferForItem(item);
  if(!offer||!Number.isFinite(original)||original<0)return null;
  let next=original;
  if(offer.offer_type==='percentage'){
    const value=Number(offer.discount_amount);
    if(!Number.isFinite(value)||value<=0||value>=100)return null;
    next=original*(1-value/100);
  }else if(offer.offer_type==='fixed_discount'){
    const value=Number(offer.discount_amount);
    if(!Number.isFinite(value)||value<=0)return null;
    next=original-value;
  }else if(offer.offer_type==='fixed_price'){
    if(offer.offer_price==null||offer.offer_price==='')return null;
    const value=Number(offer.offer_price);
    if(!Number.isFinite(value)||value<0||value>=original)return null;
    next=value;
  }
  next=Math.max(0,Math.round((next+Number.EPSILON)*100)/100);
  return next<original?{original,price:next,offer}:null;
}
function menuPriceDisplay(item,basePrice=null) {
  const currency=item?.currency||state.settings.currency||'EGP';
  const normal=basePrice==null?(item?.variants?.length?Math.min(...item.variants.map(v=>Number(v.price))):Number(item?.base_price)):Number(basePrice);
  const sale=priceAfterOffer(item,normal);
  if(!sale)return esc(money(normal,currency));
  return '<span class="moon-price-before">'+esc(money(sale.original,currency))+'</span><strong class="moon-price-after">'+esc(money(sale.price,currency))+'</strong><span class="moon-sale-pill">'+(state.language==='ar'?'خصم':'SALE')+'</span>';
}
function itemSaleBadge(item) {
  const base=item?.variants?.length?Math.min(...item.variants.map(v=>Number(v.price))):Number(item?.base_price);
  return priceAfterOffer(item,base)?'<span class="moon-sale-badge">'+(state.language==='ar'?'عرض':'SALE')+'</span>':'';
}
function menuPromotionsMarkup() {
  const offers=liveOffers().filter(o=>o.is_published===true&&o.status==='active');
  if(!offers.length)return '';
  const ar=state.language==='ar';
  return '<section class="moon-menu-promotions" aria-label="'+(ar?'عروض MOON':'MOON offers')+'"><div class="moon-menu-promo-heading"><div><span class="eyebrow">'+(ar?'عروض MOON':'MOON OFFERS')+'</span><h2 class="serif">'+(ar?'لحظات مميزة بسعر ألطف':'A little something extra')+'</h2></div><span class="moon-promo-orbit" aria-hidden="true">✳</span></div><div class="moon-menu-promo-grid">'+offers.map(offer=>{
    const title=localizedContent(offer,'title','title_ar'),description=localizedContent(offer,'description','description_ar');
    return '<article class="moon-menu-promo"><div class="moon-menu-promo-copy"><small>'+((ar?'عرض MOON مميز':'A MOON SPECIAL'))+'</small><h3>'+esc(title)+'</h3><p>'+esc(description)+'</p><div class="moon-menu-promo-bottom">'+(offer.offer_price!=null?'<strong>'+esc(money(offer.offer_price))+'</strong>':'')+'<span>'+(ar?'متوفر الآن':'AVAILABLE NOW')+' ↗</span></div></div>'+(offer.image_url?'<img loading="lazy" src="'+esc(safeImage(offer.image_url))+'" alt="">':'')+'</article>';
  }).join('')+'</div></section>';
}

function visibleMenuItems() {
  const query=normalizeMenuSearch(state.menuSearch);
  return state.items.filter(item=>item.is_available!==false &&
    (state.activeCategory==='all'||item.category_slug===state.activeCategory) &&
    (!query||menuSearchCorpus(item).includes(query)))
    .sort((a,b)=>{
      const aPrice=a.variants?.length?Math.min(...a.variants.map(v=>Number(v.price))):a.base_price;
      const bPrice=b.variants?.length?Math.min(...b.variants.map(v=>Number(v.price))):b.base_price;
      return Number(Boolean(priceAfterOffer(b,bPrice)))-Number(Boolean(priceAfterOffer(a,aPrice)));
    });
}

const MOON_BOOK_PAGE_SIZE = 5;
function menuBookPages(items=visibleMenuItems()) {
  const orderedCategories=state.categories.slice().sort((a,b)=>(Number(a.sort_order)||0)-(Number(b.sort_order)||0));
  const groups=orderedCategories.map(category=>({
    category,
    items:items.filter(item=>item.category_id===category.id||item.category_slug===category.slug)
  })).filter(group=>group.items.length);
  const uncategorized=items.filter(item=>!orderedCategories.some(category=>item.category_id===category.id||item.category_slug===category.slug));
  if(uncategorized.length)groups.push({category:{name:state.language==='ar'?'أصناف أخرى':'More to enjoy',name_ar:'أصناف أخرى',description:'',description_ar:''},items:uncategorized});
  const pages=[{type:'cover'}];
  groups.forEach(group=>{
    for(let offset=0;offset<group.items.length;offset+=MOON_BOOK_PAGE_SIZE){
      pages.push({type:'category',category:group.category,items:group.items.slice(offset,offset+MOON_BOOK_PAGE_SIZE),part:Math.floor(offset/MOON_BOOK_PAGE_SIZE)+1});
    }
  });
  if(!items.length)pages.push({type:'empty',items:[]});
  return pages;
}
function menuBookNumber(value) {
  return new Intl.NumberFormat(state.language==='ar'?'ar-EG':'en-EG',{useGrouping:false}).format(value);
}
function menuBookPrice(item) {
  const currency=item.currency||state.settings.currency||'EGP';
  return item.variants?.length
    ? (state.language==='ar'?'يبدأ من ':'From ')+money(Math.min(...item.variants.map(variant=>Number(variant.price))),currency)
    : money(item.base_price,currency);
}
function menuBookProduct(item) {
  const name=localizedContent(item,'name','name_ar');
  const tags=(item.tags||[]).slice(0,2).map(tag=>translatedText(tag,state.language)).filter(Boolean);
  return `<button type="button" class="moon-book-item" data-action="product-detail" data-id="${esc(item.id)}" aria-haspopup="dialog" aria-label="${esc(state.language==='ar'?'عرض تفاصيل '+name:'View '+name+' details')}">
    <span class="moon-book-item-image">${productVisual(item)}${itemSaleBadge(item)}</span>
    <span class="moon-book-item-copy"><strong>${esc(name)}</strong>${tags.length?`<span class="moon-book-item-tags">${tags.map(tag=>`<i>${esc(tag)}</i>`).join('')}</span>`:''}</span>
    <span class="moon-book-item-price">${menuPriceDisplay(item)}<small>${state.language==='ar'?'التفاصيل':'DETAILS'} ↗</small></span>
  </button>`;
}
function menuBookPageMarkup(page,index,total,settings,pages) {
  const number=menuBookNumber(index+1);
  const brand=esc(settings.brandName||'MOON');
  const footer=`<footer class="moon-book-page-footer"><span>${brand} · ${state.language==='ar'?'لحظات على مهل':'GOOD THINGS, UNHURRIED'}</span><span>${number}</span></footer>`;
  if(page.type==='cover'){
    const contents=[];
    const seen=new Set();
    pages.forEach((entry,pageIndex)=>{
      if(entry.type!=='category')return;
      const key=entry.category?.id||entry.category?.slug||entry.category?.name;
      if(seen.has(key))return;
      seen.add(key);
      contents.push(`<button type="button" data-action="book-jump-category" data-book-index="${pageIndex}"><span>${esc(localizedContent(entry.category,'name','name_ar'))}</span><i>${menuBookNumber(pageIndex+1)}</i></button>`);
    });
    const title=settings.menuPageTitle|| (state.language==='ar'?'قائمة MOON':'The menu');
    const intro=settings.menuPageIntro|| (state.language==='ar'?'اختيارات محضّرة بعناية. تصفّح على مهل.':'Thoughtfully made favourites. Take your time and find yours.');
    return `<article class="moon-book-page moon-book-page-cover" aria-label="${state.language==='ar'?'غلاف وفهرس القائمة':'Menu cover and contents'}">
      <div class="moon-book-page-kicker"><span>${brand} / ${state.language==='ar'?'قائمة المقهى':'CAFÉ MENU'}</span><span>${state.language==='ar'?'إصدار':'EDITION'} · ${new Date().getFullYear()}</span></div>
      <div class="moon-book-cover-art">${brandMark('moon-book-cover-logo')}<span class="moon-book-orbit" aria-hidden="true"></span><span class="moon-book-star" aria-hidden="true">✳</span></div>
      <div class="moon-book-cover-copy"><span class="moon-book-overline">${state.language==='ar'?'القائمة':'THE MENU'}</span><h2>${esc(title)}</h2><p>${esc(intro)}</p></div>
      <div class="moon-book-contents"><div class="moon-book-contents-head"><span>${state.language==='ar'?'دليل الأقسام':'TABLE OF CONTENTS'}</span><i>${menuBookNumber(contents.length)} ${state.language==='ar'?'أقسام':'SECTIONS'}</i></div>${contents.length?contents.join(''):`<p>${state.language==='ar'?'ستظهر الأقسام هنا عند إضافة الأصناف.':'Menu chapters will appear here as items are added.'}</p>`}</div>
      ${footer}
    </article>`;
  }
  if(page.type==='empty'){
    return `<article class="moon-book-page moon-book-page-empty" aria-label="${state.language==='ar'?'لا توجد أصناف':'No menu items'}">
      <div class="moon-book-page-kicker"><span>${brand}</span><span>${state.language==='ar'?'القائمة':'THE MENU'}</span></div>
      <div class="moon-book-empty-mark">◐</div><h2>${state.language==='ar'?'القائمة قيد التحضير':'A little more is brewing.'}</h2>
      <p>${state.language==='ar'?'ستظهر أصناف القائمة هنا عند نشرها من لوحة الإدارة.':'Published café items will appear here once they are added in MOON Control.'}</p>${footer}
    </article>`;
  }
  const category=page.category||{};
  const heading=localizedContent(category,'name','name_ar')||(state.language==='ar'?'القائمة':'The menu');
  const description=localizedContent(category,'description','description_ar');
  return `<article class="moon-book-page moon-book-page-category" aria-label="${esc(heading)}">
    <div class="moon-book-page-kicker"><span>${brand} / ${state.language==='ar'?'الفصل':'CHAPTER'} ${menuBookNumber(index)}</span><span>${state.language==='ar'?'مختارات MOON':'A MOON SELECTION'}</span></div>
    <header class="moon-book-category-heading"><span class="moon-book-overline">${state.language==='ar'?'من قائمة MOON':'FROM THE MOON MENU'} ${page.part>1?`· ${state.language==='ar'?'تابع':'CONTINUED'}`:''}</span><h2>${esc(heading)}</h2>${description?`<p>${esc(description)}</p>`:''}<span class="moon-book-heading-rule" aria-hidden="true">✳</span></header>
    <div class="moon-book-items">${(page.items||[]).map(menuBookProduct).join('')}</div>
    ${footer}
  </article>`;
}
function menuQuickGrid(items=visibleMenuItems()){
  const groups=state.categories.map(category=>({
    category,
    items:items.filter(item=>item.category_id===category.id||item.category_slug===category.slug)
  })).filter(group=>group.items.length);
  if(!groups.length&&items.length)groups.push({category:{name:state.language==='ar'?'القائمة':'Menu'},items});
  if(!items.length)return `<div class="moon-quick-empty"><span aria-hidden="true">◐</span><h2>${state.language==='ar'?'لا توجد أصناف متاحة الآن':'Nothing on the menu just yet.'}</h2><p>${state.language==='ar'?'جرّب قسمًا آخر أو عد لاحقًا.':'Try another category or check back soon.'}</p></div>`;
  return `<div class="moon-quick-menu">${groups.map(group=>`<section class="moon-quick-group"><header><div><span class="eyebrow">MOON SELECTION</span><h2>${esc(localizedContent(group.category,'name','name_ar')||group.category.name)}</h2></div><small>${new Intl.NumberFormat(state.language==='ar'?'ar-EG':'en').format(group.items.length)} ${state.language==='ar'?'أصناف':'ITEMS'}</small></header><div class="moon-quick-grid">${group.items.map(item=>{
    const name=localizedContent(item,'name','name_ar');
    return `<button type="button" class="moon-quick-product" data-action="product-detail" data-id="${esc(item.id)}" aria-haspopup="dialog" aria-label="${esc('View '+name+' details')}">
      <span class="moon-quick-image">${productVisual(item,name)}${itemSaleBadge(item)}</span>
      <span class="moon-quick-copy"><strong>${esc(name)}</strong><span class="moon-quick-price">${menuPriceDisplay(item)}<i>VIEW DETAILS</i></span></span>
    </button>`;
  }).join('')}</div></section>`).join('')}</div>`;
}
function menuDisplayMarkup(items=visibleMenuItems()){
  const fallback=window.matchMedia('(max-width:760px)').matches?'quick':'book';
  const view=state.menuPresentation==='quick'||state.menuPresentation==='book'?state.menuPresentation:fallback;
  return view==='quick'?menuQuickGrid(items):menuBookMarkup(items);
}

function menuBookMarkup(items=visibleMenuItems()) {
  const pages=menuBookPages(items);
  const maxIndex=Math.max(0,pages.length-1);
  const current=Math.max(0,Math.min(Number(state.menuBookPageIndex)||0,maxIndex));
  state.menuBookPageIndex=current;
  const settings=localizedSettings(state.settings);
  const single=window.matchMedia('(max-width: 760px)').matches;
  const step=single?1:2;
  const previous=current>0;
  const next=current+step<pages.length;
  const left=menuBookPageMarkup(pages[current],current,pages.length,settings,pages);
  const right=pages[current+1]?menuBookPageMarkup(pages[current+1],current+1,pages.length,settings,pages):'<article class="moon-book-page moon-book-page-blank" aria-hidden="true"></article>';
  const counter=single?`${menuBookNumber(current+1)} / ${menuBookNumber(pages.length)}`:`${menuBookNumber(current+1)}–${menuBookNumber(Math.min(current+2,pages.length))} / ${menuBookNumber(pages.length)}`;
  const chapters=[];
  const seen=new Set();
  pages.forEach((page,index)=>{
    if(page.type!=='category')return;
    const key=page.category?.id||page.category?.slug||page.category?.name;
    if(seen.has(key))return;
    seen.add(key);
    chapters.push(`<button type="button" data-action="book-jump-category" data-book-index="${index}" class="moon-book-chapter">${esc(localizedContent(page.category,'name','name_ar'))}</button>`);
  });
  const controls=`<div class="moon-book-page-controls" role="group" aria-label="${state.language==='ar'?'التنقل بين صفحات القائمة':'Menu page controls'}">
    <button type="button" data-action="book-prev" ${previous?'':'disabled'} aria-label="${state.language==='ar'?'الصفحة السابقة':'Previous page'}">← <span>${state.language==='ar'?'السابق':'PREVIOUS'}</span></button>
    <span id="moon-book-counter" aria-live="polite">${counter}</span>
    <button type="button" data-action="book-next" ${next?'':'disabled'} aria-label="${state.language==='ar'?'الصفحة التالية':'Next page'}"><span>${state.language==='ar'?'التالي':'NEXT'}</span> →</button>
  </div>`;
  return `<div id="moon-menu-book" class="moon-menu-book">
    <div class="moon-book-toolbar"><div>${brandMark('moon-book-toolbar-mark')}<span><strong>${esc(settings.brandName||'MOON')}</strong><small>${state.language==='ar'?'القائمة الرسمية':'THE HOUSE MENU'}</small></span></div><span class="moon-book-toolbar-note">${state.language==='ar'?'تصفّح الفصول واقلب الصفحات':'BROWSE CHAPTERS · TURN THE PAGE'}</span><button type="button" class="moon-book-print" data-moon-print-menu>${state.language==='ar'?'طباعة القائمة':'PRINT MENU'} ↗</button></div>
    ${chapters.length?`<nav class="moon-book-chapters" aria-label="${state.language==='ar'?'أقسام القائمة':'Menu chapters'}">${chapters.join('')}</nav>`:''}
    <section class="moon-book-fullscreen-shell" id="moon-book-fullscreen-shell" aria-label="${state.language==='ar'?'عارض القائمة':'Booky full-screen reader'}">
      <div class="moon-book-fullscreen-bar"><div><span class="moon-book-fullscreen-mark">◐</span><span><strong>MOON · BOOKY</strong><small>${state.language==='ar'?'تصفّح القائمة':'THE MENU READER'}</small></span></div><button type="button" class="moon-book-exit" data-action="book-fullscreen-exit" aria-label="${state.language==='ar'?'إنهاء ملء الشاشة':'Exit full screen'}"><span aria-hidden="true">×</span><b>${state.language==='ar'?'إغلاق':'EXIT'}</b></button></div>
      <div class="moon-book-stage" id="moon-book-stage" dir="${state.language==='ar'?'rtl':'ltr'}"><div class="moon-book-spread"><div class="moon-book-page-left">${left}</div><div class="moon-book-page-right">${right}</div></div></div>
      ${controls}
    </section>
    <div class="moon-book-print-layout" aria-hidden="true">${pages.map((page,index)=>menuBookPageMarkup(page,index,pages.length,settings,pages)).join('')}</div>
  </div>`;
}
function updateMenuBook() {
  const current=$('#moon-menu-book');
  const stage=$('#moon-book-stage');
  if(!current&&!stage)return;
  const template=document.createElement('template');
  template.innerHTML=menuBookMarkup(visibleMenuItems()).trim();
  // Swap the parts inside the reader, never the reader itself: replacing it would drop full screen.
  const swap=(live,selector)=>{const fresh=template.content.querySelector(selector);if(live&&fresh)live.replaceWith(fresh);};
  swap(stage,'#moon-book-stage');
  swap($('#moon-book-fullscreen-shell .moon-book-page-controls'),'.moon-book-page-controls');
  swap(current?.querySelector('.moon-book-chapters'),'.moon-book-chapters');
  swap(current?.querySelector('.moon-book-print-layout'),'.moon-book-print-layout');
}
let menuBookTurning=false;
function turnMenuBook(direction) {
  if(menuBookTurning||!['next','prev'].includes(direction))return;
  const pages=menuBookPages();
  const single=window.matchMedia('(max-width: 760px)').matches;
  const step=single?1:2;
  const from=Math.max(0,Math.min(Number(state.menuBookPageIndex)||0,pages.length-1));
  const to=direction==='next'?(from+step<pages.length?from+step:from):Math.max(0,from-step);
  if(to===from)return;
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){state.menuBookPageIndex=to;updateMenuBook();return;}
  const stage=$('#moon-book-stage');
  if(!stage)return;
  const settings=localizedSettings(state.settings);
  const sourceIndex=direction==='next'?(single?from:from+1):from;
  const targetIndex=direction==='next'?(single?from+1:from+2):Math.max(0,from-1);
  const front=menuBookPageMarkup(pages[sourceIndex]||{type:'empty'},sourceIndex,pages.length,settings,pages);
  const back=menuBookPageMarkup(pages[targetIndex]||{type:'empty'},targetIndex,pages.length,settings,pages);
  const sheet=document.createElement('div');
  sheet.className=`moon-book-flip-sheet turn-${direction}${single?' is-single':''}`;
  sheet.innerHTML=`<div class="moon-book-flip-face moon-book-flip-front">${front}</div><div class="moon-book-flip-face moon-book-flip-back">${back}</div>`;
  stage.appendChild(sheet);
  menuBookTurning=true;
  const finish=()=>{
    if(!menuBookTurning)return;
    menuBookTurning=false;
    state.menuBookPageIndex=to;
    updateMenuBook();
  };
  sheet.addEventListener('transitionend',event=>{if(event.target===sheet&&event.propertyName==='transform')finish();});
  requestAnimationFrame(()=>sheet.classList.add('is-turning'));
  window.setTimeout(finish,900);
}
function productCard(item) {
  const itemName=localizedContent(item,'name','name_ar');
  const itemDescription=localizedContent(item,'description','description_ar');
  const price=menuPriceDisplay(item);
  const accessibleName=state.language==='ar'?'عرض تفاصيل '+itemName:'View '+itemName+' details';
  return `<button type="button" class="product-card" data-action="product-detail" data-id="${esc(item.id)}" aria-haspopup="dialog" aria-label="${esc(accessibleName)}">
    <span class="product-image">${productVisual(item)}${itemSaleBadge(item)}${productTag(item)}${item.is_available===false?'<span class="product-unavailable">Temporarily unavailable</span>':''}</span>
    <span class="product-info"><span class="product-top"><span class="product-name">${esc(itemName)}</span><span class="product-price">${price}</span></span><span class="product-description">${esc(itemDescription)}</span><span class="product-open">${state.language==='ar'?'اكتشف التفاصيل':'VIEW DETAILS'} <span aria-hidden="true">↗</span></span></span>
  </button>`;
}
function productGrid(items, emptyText='No menu items to show yet.') {
  return items.length
    ? `<div class="product-grid">${items.map(productCard).join('')}</div>`
    : `<div class="empty-state"><span>◐</span><h3>${state.language==='ar'?'لا توجد أصناف هنا بعد':'Nothing here just yet'}</h3><p>${esc(emptyText)}</p></div>`;
}
function updateBookFullscreenToggle() {
  const button=$('.moon-book-fullscreen-toggle');
  if(!button)return;
  const fallback=window.matchMedia('(max-width:760px)').matches?'quick':'book';
  const view=state.menuPresentation==='quick'||state.menuPresentation==='book'?state.menuPresentation:fallback;
  button.hidden=view!=='book';
  button.setAttribute('aria-pressed',String(document.body.classList.contains('moon-book-fullscreen-active')));
}
let moonBookFullscreenPlaceholder=null;
function bookFullscreenIsActive(){
  const shell=$('#moon-book-fullscreen-shell');
  return Boolean(shell&&(document.fullscreenElement===shell||shell.classList.contains('moon-book-fullscreen-fallback')));
}
async function enterBookFullscreen(){
  const shell=$('#moon-book-fullscreen-shell');
  if(!shell)return;
  if(document.fullscreenElement===shell||shell.classList.contains('moon-book-fullscreen-fallback'))return;
  if(document.fullscreenEnabled&&typeof shell.requestFullscreen==='function'){
    try{
      await shell.requestFullscreen({navigationUI:'hide'});
      return;
    }catch(error){console.info('Native fullscreen unavailable; using viewport reader mode.',error);}
  }
  // iOS browsers and some restricted embedded contexts do not expose Fullscreen API for page elements.
  moonBookFullscreenPlaceholder=document.createComment('MOON Booky return point');
  shell.parentNode?.insertBefore(moonBookFullscreenPlaceholder,shell);
  document.body.appendChild(shell);
  shell.classList.add('moon-book-fullscreen-fallback');
  document.body.classList.add('moon-book-fullscreen-active','moon-book-fullscreen-fallback-active');
  document.documentElement.classList.add('moon-book-fullscreen-open');
  requestAnimationFrame(()=>window.scrollTo(0,0));
}
async function exitBookFullscreen(){
  const shell=$('#moon-book-fullscreen-shell')||document.querySelector('.moon-book-fullscreen-fallback');
  if(document.fullscreenElement&&document.exitFullscreen){
    try{await document.exitFullscreen();}catch(error){console.warn('Could not leave native fullscreen.',error);}
  }
  if(shell?.classList.contains('moon-book-fullscreen-fallback')){
    shell.classList.remove('moon-book-fullscreen-fallback');
    if(moonBookFullscreenPlaceholder?.parentNode){
      moonBookFullscreenPlaceholder.parentNode.insertBefore(shell,moonBookFullscreenPlaceholder.nextSibling);
      moonBookFullscreenPlaceholder.remove();
    }
    moonBookFullscreenPlaceholder=null;
  }
  document.body.classList.remove('moon-book-fullscreen-active','moon-book-fullscreen-fallback-active');
  document.documentElement.classList.remove('moon-book-fullscreen-open');
  updateBookFullscreenToggle();
}
document.addEventListener('fullscreenchange',()=>{
  const active=Boolean(document.fullscreenElement?.id==='moon-book-fullscreen-shell');
  const fallback=Boolean(document.querySelector('.moon-book-fullscreen-fallback'));
  document.body.classList.toggle('moon-book-fullscreen-active',active||fallback);
  document.body.classList.toggle('moon-book-fullscreen-fallback-active',fallback);
  document.documentElement.classList.toggle('moon-book-fullscreen-open',active||fallback);
  updateBookFullscreenToggle();
});
function updateMenuResults() {
  const visible=visibleMenuItems();
  const results=$('#menu-results');
  if(results){state.menuBookPageIndex=0;results.innerHTML=menuDisplayMarkup(visible);}
  updateBookFullscreenToggle();
  const count=$('.menu-result-count');
  if(count)count.textContent=state.language==='ar'
    ? new Intl.NumberFormat('ar-EG').format(visible.length)+' صنف'
    : `${visible.length} ${visible.length===1?'item':'items'} to explore`;
  $$('.category-pills [data-category]').forEach(button=>{
    const selected=button.dataset.category===state.activeCategory;
    button.classList.toggle('active',selected);
    button.setAttribute('aria-pressed',String(selected));
  });
  return visible;
}
function closeActiveModal() {
  state.modal=null;
  $('.modal-root')?.remove();
  const opener=modalReturnFocus;
  modalReturnFocus=null;
  if(opener?.isConnected)window.requestAnimationFrame(()=>opener.focus());
}
function liveOffers() { const now=Date.now(); return state.offers.filter(o=>o.is_published!==false && o.status!=='paused' && (!o.starts_at || Date.parse(o.starts_at)<=now) && (!o.ends_at || Date.parse(o.ends_at)>=now)); }
function offerCard(offer) {
  const title=localizedContent(offer,'title','title_ar');
  const description=localizedContent(offer,'description','description_ar');
  const terms=localizedContent(offer,'terms','terms_ar');
  const price=offer.offer_price!=null?money(offer.offer_price):offer.discount_amount!=null?`${Number(offer.discount_amount)}${state.language==='ar'?(offer.offer_type==='percentage'?'٪ خصم':' خصم'):(offer.offer_type==='percentage'?'% off':' off')}`:(state.language==='ar'?'عرض خاص':'Special offer');
  const dates=[offer.starts_at?(state.language==='ar'?'من ':'From ')+formatDate(offer.starts_at):'',offer.ends_at?(state.language==='ar'?'حتى ':'Until ')+formatDate(offer.ends_at):''].filter(Boolean).join(' · ');
  const offerEyebrow=offer.status==='active'?(state.language==='ar'?'شيء مميز لك':'A LITTLE SOMETHING SPECIAL'):(state.language==='ar'?'قريبًا':'COMING SOON');
  return `<article class="offer-card"><img loading="lazy" src="${esc(safeImage(offer.image_url))}" alt="${esc(title)}"><div class="offer-card-copy"><span class="eyebrow">${offerEyebrow}</span><h2 class="serif">${esc(title)}</h2><p>${esc(description)}</p><div class="offer-price">${esc(price)}</div>${dates?`<p class="offer-dates">${esc(dates)}</p>`:''}${terms?`<small>${esc(terms)}</small>`:''}</div></article>`;
}
function formatDate(value) { try { return new Intl.DateTimeFormat(state.language === 'ar' ? 'ar-EG' : (state.settings.locale||'en-EG'),{day:'numeric',month:'short'}).format(new Date(value)); } catch { return ''; } }
function categoryPills() {
  const allLabel=state.language==='ar'?'كل القائمة':'All menu';
  const available=state.items.filter(item=>item.is_available!==false);
  const visibleCategories=state.categories.filter(category=>available.some(item=>item.category_slug===category.slug));
  if(!available.length)return '';
  const number=value=>new Intl.NumberFormat(state.language==='ar'?'ar-EG':'en').format(value);
  const button=(slug,label,count)=>`<button type="button" class="${state.activeCategory===slug?'active':''}" data-action="category-filter" data-category="${esc(slug)}" aria-pressed="${String(state.activeCategory===slug)}"><span>${esc(label)}</span><small>${number(count)}</small></button>`;
  return `<div class="category-pills" role="group" aria-label="${state.language==='ar'?'تصفية أصناف القائمة':'Filter menu categories'}">${button('all',allLabel,available.length)}${visibleCategories.map(c=>button(c.slug,localizedContent(c,'name','name_ar'),available.filter(item=>item.category_slug===c.slug).length)).join('')}</div>`;
}
function homePage() {
  const s=localizedSettings(state.settings);
  const address=publicVisitDetail(s.address);
  const openingHours=publicVisitDetail(s.openingHours);
  const featured=state.items.filter(i=>i.is_featured && i.is_available!==false).slice(0,4); const picks=featured.length?featured:state.items.filter(i=>i.is_available!==false).slice(0,4); const offers=liveOffers(); const firstOffer=offers[0];
  return `${header('home')}${sampleNotice()}<main class="moon-home-page"><section class="home-hero"><div class="hero-copy"><div class="eyebrow">${esc(s.tagline || DEFAULT_SETTINGS.tagline)}</div><h1 class="serif">${esc(s.heroTitle||DEFAULT_SETTINGS.heroTitle).replace(/\s+/, ' ')}</h1><p>${esc(s.heroDescription||DEFAULT_SETTINGS.heroDescription)}</p><div class="hero-actions"><a class="button" href="/menu" data-link>EXPLORE THE MENU <span>↗</span></a><a class="button secondary" href="/offers" data-link>SEE THE OFFERS</a></div><div class="hero-note"><span class="tiny-dots"><i></i><i></i><i></i></span><span>${esc(s.heroNote||DEFAULT_SETTINGS.heroNote)}</span></div></div><div class="hero-visual"><div class="hero-photo" style="background-image:url('${esc(safeImage(s.heroImage))}')"></div><div class="hero-orbit"></div><div class="hero-caption"><strong>${esc(s.heroCaptionTitle||DEFAULT_SETTINGS.heroCaptionTitle)}</strong><small>${esc(s.heroCaptionSub||DEFAULT_SETTINGS.heroCaptionSub)}</small></div><div class="floating-stamp">A LITTLE<br>MORE <span>${esc(s.heroStamp||'MOON')}</span><br>MOON</div></div></section><div class="intro-strip"><div><span class="symbol">◐</span><span>${esc(s.introOne||DEFAULT_SETTINGS.introOne)}</span></div><div><span class="symbol">✳</span><span>${esc(s.introTwo||DEFAULT_SETTINGS.introTwo)}</span></div><div><span class="symbol">⌁</span><span>${esc(s.introThree||DEFAULT_SETTINGS.introThree)}</span></div></div>
  <section class="section"><div class="section-head"><div><div class="eyebrow">${esc(s.homeMenuEyebrow||DEFAULT_SETTINGS.homeMenuEyebrow)}</div><h2 class="serif">${esc(s.homeMenuTitle||DEFAULT_SETTINGS.homeMenuTitle).replace(/\n/g,'<br>')}</h2></div><div><p>${esc(s.homeMenuDescription||DEFAULT_SETTINGS.homeMenuDescription)}</p><a class="text-link" href="/menu" data-link style="margin-top:20px">VIEW THE FULL MENU <span>↗</span></a></div></div>${productGrid(picks,'Add published menu items from the admin dashboard to feature them here.')}</section>
  ${firstOffer?`<section class="offer-band"><div class="offer-band-image" style="background-image:url('${esc(safeImage(firstOffer.image_url))}')"></div><div class="offer-band-copy"><div class="eyebrow">A LITTLE SOMETHING EXTRA</div><h2 class="serif">${esc(firstOffer.title)}</h2><p>${esc(firstOffer.description)}</p><div class="offer-code">${esc(firstOffer.offer_price!=null?money(firstOffer.offer_price):'MADE FOR YOUR NEXT PAUSE')}</div><a class="button" href="/offers" data-link>DISCOVER THE OFFER <span>↗</span></a></div></section>`:`<section class="offer-band"><div class="offer-band-image"></div><div class="offer-band-copy"><div class="eyebrow">THE GOOD THINGS</div><h2 class="serif">Something special<br>is always brewing.</h2><p>Check back for seasonal favourites and thoughtful little combinations from MOON.</p><a class="button" href="/offers" data-link>EXPLORE OFFERS <span>↗</span></a></div></section>`}
  <section class="visit-band"><div class="visit-copy"><div class="eyebrow">${esc(s.homeVisitEyebrow||DEFAULT_SETTINGS.homeVisitEyebrow)}</div><h2 class="serif">${esc(s.homeVisitTitle||DEFAULT_SETTINGS.homeVisitTitle).replace(/\n/g,'<br>')}</h2><div class="visit-meta"><div><b>FIND US</b><span>${esc(address||'Our address will be added soon.')}</span></div><div><b>HOURS</b><span>${esc(openingHours||'Opening hours will be added soon.')}</span></div></div><a class="button" href="/visit" data-link>PLAN YOUR VISIT <span>↗</span></a></div><div class="visit-image" role="img" aria-label="Coffee and café atmosphere" style="background-image:url(&quot;${esc(safeImage(s.visitImage))}&quot;)"></div></section></main>${footer()}`;
}
function menuPage() {
  const s=localizedSettings(state.settings);
  state.menuBookPageIndex=0;
  const visible=visibleMenuItems();
  return `${header('menu')}${sampleNotice()}<main class="moon-menu-page"><section class="section menu-section">
    <div class="moon-menu-editorial-head"><div class="eyebrow">${esc(s.menuPageEyebrow||(state.language==='ar'?'قائمة المقهى':'THE MOON CAFÉ MENU'))}</div><h1 class="serif">${esc(s.menuPageTitle||(state.language==='ar'?'قائمة MOON':'The menu'))}</h1><p>${esc(s.menuPageIntro||(state.language==='ar'?'اختيارات محضّرة بعناية. تصفّح على مهل.':'Thoughtfully made favourites. Take your time and find yours.'))}</p></div>
    <div class="moon-menu-paper moon-menu-book-paper"><div class="menu-tools"><div class="search-wrap"><span aria-hidden="true">⌕</span><input type="search" id="menu-search" value="${esc(state.menuSearch)}" placeholder="${state.language==='ar'?'ابحث عن مشروب أو حلوى أو مفضّل…':'Find a drink, a treat, a favourite…'}" aria-label="${state.language==='ar'?'ابحث في القائمة':'Search the menu'}" autocomplete="off" spellcheck="false"><kbd>${state.language==='ar'?'بحث':'SEARCH'}</kbd></div><div class="menu-tools-note">${state.language==='ar'?'الأسعار بـ':'PRICES IN'} ${esc(s.currency||'EGP')}</div></div>
      <div class="moon-menu-paper-intro"><span>${state.language==='ar'?'محضّرة بعناية':'MADE WITH CARE'}</span><span class="menu-result-count" aria-live="polite" aria-atomic="true">${state.language==='ar'?new Intl.NumberFormat('ar-EG').format(visible.length)+' صنف':`${visible.length} ${visible.length===1?'ITEM':'ITEMS'} TO EXPLORE`}</span><span>${state.language==='ar'?'خذ وقتك':'TAKE YOUR TIME'}</span></div>
      ${menuPromotionsMarkup()}${categoryPills()}<div class="moon-menu-rate-link"><a href="/reviews" data-link>${state.language==='ar'?'قيّم زيارتك إلى MOON':'Rate your MOON moment'} ↗</a></div><div class="moon-menu-view-controls"><span class="moon-menu-view-label">${state.language==='ar'?'طريقة العرض':'VIEW MODE'}</span><div class="moon-menu-view-switch" role="group" aria-label="Choose menu layout"><button type="button" data-action="menu-view" data-view="quick" aria-pressed="${(state.menuPresentation||(window.matchMedia('(max-width:760px)').matches?'quick':'book'))==='quick'?'true':'false'}" class="${(state.menuPresentation||(window.matchMedia('(max-width:760px)').matches?'quick':'book'))==='quick'?'active':''}">QUICKY</button><button type="button" data-action="menu-view" data-view="book" aria-pressed="${(state.menuPresentation||(window.matchMedia('(max-width:760px)').matches?'quick':'book'))==='book'?'true':'false'}" class="${(state.menuPresentation||(window.matchMedia('(max-width:760px)').matches?'quick':'book'))==='book'?'active':''}">BOOKY</button><button type="button" class="moon-book-fullscreen-toggle" data-action="book-fullscreen" aria-label="Open Booky full screen" title="Full screen">⛶</button></div></div><div id="menu-results" aria-live="polite">${menuDisplayMarkup(visible)}</div>
    </div>
  </section></main>${footer()}`;
}
function aboutPage() {
  const s=localizedSettings(state.settings||{});
  const address=publicVisitDetail(s.address);
  const hours=publicVisitDetail(s.openingHours);
  const phone=String(s.phone||'').trim();
  const phoneHref=phone.replace(/[^+\d]/g,'');
  const email=String(s.contactEmail||'').trim();
  const whatsapp=String(s.whatsapp||'').trim();
  const socials=socialLinks(s);
  const map=mapLocationData(s);
  const image=s.aboutPageImage||s.heroImage||'';
  const aboutEyebrow=s.aboutPageEyebrow||'A LITTLE ABOUT MOON';
  const aboutTitle=String(s.aboutPageTitle||s.aboutTitle||'A place to pause.').replace(/[.!?]+$/,'');
  const aboutCopy=s.aboutPageBody||s.aboutText||s.heroDescription||'Thoughtful coffee, fresh favourites, and a calm place to pause.';
  const secondCopy=String(s.aboutPageSecondParagraph||'').trim();
  const aboutQuote=String(s.aboutPageQuote||'').trim();
  const cards=[
    address?'<article class="moon-about-detail-card moon-about-location"><span class="moon-about-detail-icon">'+moonIcon('pin')+'</span><div><small>FIND US</small><h3>Visit MOON</h3><p>'+esc(address)+'</p>'+(map?'<a href="'+esc(map.directionsUrl)+'" target="_blank" rel="noopener noreferrer">GET DIRECTIONS '+moonIcon('arrow')+'</a>':'')+'</div></article>':
      map?'<article class="moon-about-detail-card moon-about-location"><span class="moon-about-detail-icon">'+moonIcon('pin')+'</span><div><small>FIND US</small><h3>MOON location pin</h3><p>Our map pin is set. Add a display address in MOON Control for written directions.</p><a href="'+esc(map.directionsUrl)+'" target="_blank" rel="noopener noreferrer">GET DIRECTIONS '+moonIcon('arrow')+'</a></div></article>':
      '<article class="moon-about-detail-card"><span class="moon-about-detail-icon">'+moonIcon('pin')+'</span><div><small>FIND US</small><h3>Location</h3><p>Our café address will appear here when it is added in MOON Control.</p></div></article>',
    hours?'<article class="moon-about-detail-card"><span class="moon-about-detail-icon">'+moonIcon('clock')+'</span><div><small>OPENING HOURS</small><h3>When to visit</h3><p class="moon-about-hours">'+esc(formatOpeningHours(hours)).replace(/\n/g,'<br>')+'</p></div></article>':'',
    phone?'<article class="moon-about-detail-card"><span class="moon-about-detail-icon">'+moonIcon('phone')+'</span><div><small>CALL THE CAFÉ</small><h3>Phone</h3><a href="tel:'+esc(phoneHref)+'">'+esc(phone)+'</a></div></article>':'',
    whatsapp?'<article class="moon-about-detail-card"><span class="moon-about-detail-icon">'+moonIcon('whatsapp')+'</span><div><small>QUICK MESSAGE</small><h3>WhatsApp</h3><a href="'+esc(whatsappUrl(whatsapp))+'" target="_blank" rel="noopener noreferrer">Chat with MOON '+moonIcon('arrow')+'</a></div></article>':'',
    email?'<article class="moon-about-detail-card"><span class="moon-about-detail-icon">'+moonIcon('mail')+'</span><div><small>EMAIL</small><h3>Write to us</h3><a href="mailto:'+esc(email)+'">'+esc(email)+'</a></div></article>':''
  ].filter(Boolean).join('');
  const mapSection=map?
    '<section class="moon-about-map-wrap"><div class="moon-about-map-head"><div><span class="eyebrow">FIND YOUR WAY</span><h3>Find MOON on the map.</h3><p>'+esc(address||map.label)+'</p></div><a class="button secondary" href="'+esc(map.searchUrl)+'" target="_blank" rel="noopener noreferrer">OPEN IN GOOGLE MAPS '+moonIcon('arrow')+'</a></div><div class="moon-about-map"><iframe title="Map showing MOON Café location" src="'+esc(map.embedUrl)+'" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe></div></section>':
    '<div class="moon-about-map-placeholder"><span>'+moonIcon('pin')+'</span><strong>Set the café map pin</strong><p>In MOON Control → Pages & Content, enter the address, a map search override, or both GPS coordinates.</p></div>';
  const language=state.language==='ar';
  return header('about')+sampleNotice()+
    '<main class="moon-about-page">'+
      '<section class="page-hero moon-about-hero"><div class="eyebrow">'+esc(aboutEyebrow)+'</div><h1 class="serif">'+esc(aboutTitle).replace(/\n/g,'<br>')+'<span>.</span></h1><p>'+esc(s.tagline||'Coffee · Good company · Slow moments')+'</p></section>'+
      '<section class="section moon-about-story"><div class="moon-about-story-copy"><span class="eyebrow">'+(language?'عن MOON':'A LITTLE ABOUT US')+'</span><h2 class="serif">'+(language?'مساحة صغيرة للحظات جميلة':'A little room for good moments.')+'</h2><p>'+esc(aboutCopy)+'</p>'+(secondCopy?'<p>'+esc(secondCopy)+'</p>':'')+(aboutQuote?'<blockquote class="moon-about-quote">“'+esc(aboutQuote)+'”</blockquote>':'')+'<div class="moon-about-story-actions"><a class="button" href="/menu" data-link>'+(language?'استكشف القائمة':'EXPLORE THE MENU')+' <span>↗</span></a><a class="button secondary" href="/visit" data-link>'+(language?'تفاصيل الزيارة':'VISIT DETAILS')+' <span>↗</span></a></div></div><div class="moon-about-story-image" style="background-image:url(&quot;'+esc(safeImage(image))+'&quot;)" role="img" aria-label="'+esc(aboutEyebrow)+'"></div></section>'+
      '<section class="section moon-about-find-section"><div class="moon-about-section-heading"><div><span class="eyebrow">'+(language?'خطط لزيارتك':'PLAN YOUR VISIT')+'</span><h2 class="serif">'+(language?'اعثر علينا وتواصل معنا':'Find us. Get in touch.')+'</h2></div><p>'+(language?'العنوان والمواعيد وطرق التواصل، كلها في مكان واحد.':'Location, opening hours, and the easiest ways to reach our team.')+'</p></div><div class="moon-about-details-grid">'+cards+'</div>'+mapSection+'</section>'+
      (socials?'<section class="section moon-about-social-section"><div class="moon-about-section-heading"><div><span class="eyebrow">'+(language?'تابعنا':'FOLLOW MOON')+'</span><h2 class="serif">'+(language?'ابقَ على تواصل':'Stay in the loop.')+'</h2></div><p>'+(language?'تابع قنواتنا لمعرفة الجديد من MOON.':'Our website and social channels, all together.')+'</p></div><nav class="moon-about-socials" aria-label="MOON social links">'+socials+'</nav></section>':'')+
    '</main>'+footer();
}
function offersPage() {
  const s=localizedSettings(state.settings);
  const offers=liveOffers(); const codes=livePromoCodes(); return `${header('offers')}${sampleNotice()}<main class="moon-offers-page"><section class="page-hero"><div class="eyebrow">${esc(s.offersPageEyebrow||DEFAULT_SETTINGS.offersPageEyebrow)}</div><h1 class="serif">${esc(s.offersPageTitle||DEFAULT_SETTINGS.offersPageTitle).replace(/\n/g,'<br>')}</h1><p>${esc(s.offersPageIntro||DEFAULT_SETTINGS.offersPageIntro)}</p></section><section class="section offer-list-section">${offers.length?`<div class="offer-grid">${offers.map(offerCard).join('')}</div>`:`<div class="empty-state"><span>✳</span><h3>Nothing to announce just yet</h3><p>When there's a new MOON offer, you'll find it here. For now, take a look at the menu.</p><a href="/menu" data-link class="button secondary">EXPLORE MENU <span>↗</span></a></div>`} </section>${codes.length?`<section class="section promo-codes-section"><div class="section-head"><div><div class="eyebrow">A LITTLE EXTRA</div><h2 class="serif">Codes to know.</h2></div><p>Show these codes when ordering directly with the café. Online checkout and automatic redemption are not enabled.</p></div><div class="promo-code-grid">${codes.map(promoCodeCard).join('')}</div></section>`:''}</main>${footer()}`;
}
function visitPage() {
  const s=localizedSettings(state.settings);
  const address=publicVisitDetail(s.address);
  const openingHours=publicVisitDetail(s.openingHours);
  const canMap=Boolean(address); return `${header('visit')}${sampleNotice()}<main class="moon-visit-page"><section class="page-hero"><div class="eyebrow">${esc(s.visitPageEyebrow||DEFAULT_SETTINGS.visitPageEyebrow)}</div><h1 class="serif">${esc(s.visitPageTitle||DEFAULT_SETTINGS.visitPageTitle).replace(/\n/g,'<br>')}</h1><p>${esc(s.visitPageIntro||DEFAULT_SETTINGS.visitPageIntro)}</p></section><section class="section"><div class="page-split"><div class="page-copy"><div class="eyebrow">THE PRACTICAL DETAILS</div><h2 class="serif">${esc(s.visitSectionTitle||DEFAULT_SETTINGS.visitSectionTitle).replace(/\n/g,'<br>')}</h2><div class="detail-list"><div class="detail-row"><span>ADDRESS</span><strong>${esc(address||'Address to be confirmed')}</strong></div><div class="detail-row"><span>OPENING HOURS</span><strong>${esc(formatOpeningHours(openingHours)||'Hours to be confirmed').replace(/\n/g,'<br>')}</strong></div>${s.phone?`<div class="detail-row"><span>PHONE</span><strong><a href="tel:${esc(s.phone.replace(/[^+\d]/g,''))}">${esc(s.phone)}</a></strong></div>`:''}${s.contactEmail?`<div class="detail-row"><span>EMAIL</span><strong><a href="mailto:${esc(s.contactEmail)}">${esc(s.contactEmail)}</a></strong></div>`:''}</div><div class="hero-actions">${canMap?`<a class="button" target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}">GET DIRECTIONS ↗</a>`:''}${s.whatsapp?`<a class="button secondary" target="_blank" rel="noopener noreferrer" href="${esc(whatsappUrl(s.whatsapp))}">MESSAGE US ↗</a>`:''}</div></div><div class="page-photo visit-photo" style="background-image:url(&quot;${esc(safeImage(s.visitPageImage))}&quot;)"></div></div></section></main>${footer()}`; }
function reviewSummary() {
  const reviews=state.reviews||[];
  if(!reviews.length)return `<div class="moon-review-summary"><span class="moon-review-stars" aria-label="No approved ratings yet">☆☆☆☆☆</span><span>${state.language==='ar'?'كن أول من يشارك رأيه':'Be the first to share a review'}</span></div>`;
  const average=reviews.reduce((sum,item)=>sum+Number(item.rating||0),0)/reviews.length;
  return `<div class="moon-review-summary"><span class="moon-review-stars" aria-label="${average.toFixed(1)} out of 5">${'★'.repeat(Math.round(average))}${'☆'.repeat(5-Math.round(average))}</span><strong>${average.toFixed(1)}/5</strong><span>${new Intl.NumberFormat(state.language==='ar'?'ar-EG':'en-EG').format(reviews.length)} ${state.language==='ar'?'تقييمات معتمدة':'approved guest reviews'}</span></div>`;
}
function reviewsPage() {
  const reviews=state.reviews||[];
  return `${header()} ${sampleNotice()}<main class="moon-reviews-page" dir="${state.language==='ar'?'rtl':'ltr'}">
    <section class="page-hero"><div class="eyebrow">${state.language==='ar'?'آراؤكم تهمنا':'A NOTE FROM OUR GUESTS'}</div><h1 class="serif">${state.language==='ar'?'لحظتكم، رأيكم.':'Your moment. Your thoughts.'}</h1><p>${state.language==='ar'?'أخبرنا عن زيارتك إلى MOON. نراجع كل مشاركة قبل عرضها للعامة.':'Tell us about your MOON visit. Every review is checked by our team before it appears publicly.'}</p>${reviewSummary()}</section>
    <section class="section moon-review-layout"><div class="moon-review-form-wrap"><div class="eyebrow">${state.language==='ar'?'شاركنا رأيك':'LEAVE A REVIEW'}</div><h2 class="serif">${state.language==='ar'?'كيف كانت زيارتك؟':'How was your visit?'}</h2><p>${state.language==='ar'?'تقييمك يساعدنا على تقديم تجربة أفضل.':'Your feedback helps us make every visit better.'}</p>
      ${client&&!state.sampleMode?`<form id="customer-review-form" class="moon-review-form">
        <div class="field"><label>${state.language==='ar'?'تقييمك':'YOUR RATING'}</label><div class="moon-rating-input" role="radiogroup" aria-label="${state.language==='ar'?'اختر عدد النجوم':'Choose a star rating'}">${[5,4,3,2,1].map(value=>`<label><input type="radio" name="rating" value="${value}" required><span aria-hidden="true">★</span><small>${value}</small></label>`).join('')}</div></div>
        <div class="field"><label for="review-name">${state.language==='ar'?'الاسم (اختياري)':'NAME (OPTIONAL)'}</label><input id="review-name" name="display_name" maxlength="80" placeholder="${state.language==='ar'?'اسمك':'Your name'}"></div>
        <div class="field"><label for="review-message">${state.language==='ar'?'رسالتك (اختياري)':'YOUR REVIEW (OPTIONAL)'}</label><textarea id="review-message" name="message" rows="4" maxlength="1000" placeholder="${state.language==='ar'?'ما أكثر ما أعجبك؟':'What did you enjoy most?'}"></textarea></div>
        <div class="moon-review-honeypot" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div>
        <button type="submit" class="button">${state.language==='ar'?'إرسال التقييم':'SUBMIT REVIEW'} ↗</button><p id="review-feedback" class="error-text" role="status"></p>
        <small>${state.language==='ar'?'لن يظهر تقييمك إلا بعد مراجعته والموافقة عليه.':'Your review stays private until a MOON administrator approves it.'}</small>
      </form>`:`<div class="notice">${state.language==='ar'?'تعذر الاتصال بنموذج التقييم. يرجى المحاولة لاحقًا.':'The review form is temporarily unavailable. Please try again later.'}</div>`}
    </div><div class="moon-approved-reviews"><div class="eyebrow">${state.language==='ar'?'من ضيوفنا':'APPROVED GUEST REVIEWS'}</div><h2 class="serif">${state.language==='ar'?'كلمات نعتز بها':'Kind words, shared.'}</h2>
      ${reviews.length?`<div class="moon-review-list">${reviews.slice(0,12).map(review=>`<article class="moon-review-card"><div class="moon-review-card-top"><span class="moon-review-stars">${'★'.repeat(Number(review.rating))}${'☆'.repeat(5-Number(review.rating))}</span><time datetime="${esc(review.created_at)}">${esc(new Intl.DateTimeFormat(state.language==='ar'?'ar-EG':'en-EG',{day:'numeric',month:'short',year:'numeric'}).format(new Date(review.created_at)))}</time></div>${review.message?`<p>${esc(review.message)}</p>`:''}<strong>${esc(review.display_name||'MOON Guest')}</strong></article>`).join('')}</div>`:`<div class="moon-review-empty"><span>✳</span><p>${state.language==='ar'?'ستظهر هنا التقييمات المعتمدة من ضيوفنا.':'Approved guest reviews will appear here.'}</p></div>`}
    </div></section></main>${footer()}`;
}
function notFoundPage() { return `${header()}<main><section class="page-hero not-found"><div class="eyebrow">A LITTLE OFF COURSE</div><h1 class="serif">Lost in the<br>moonlight<span>.</span></h1><p>We couldn't find that page. Let's get you back to the good stuff.</p><a class="button" href="/" data-link>BACK TO MOON <span>↗</span></a></section></main>${footer()}`; }


function cupLoadingScreen(label='A little moment at MOON…') {
  const arabic=state.language==='ar';
  const icons={
    coffee:'<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M66 62 82 9" stroke="#c9404a" stroke-width="6" stroke-linecap="round"/><path d="M71 46l2-6M76 30l2-6" stroke="#fff" stroke-width="3"/><path d="M34 36H86L78 103H42Z" fill="#dff3ff" fill-opacity=".55" stroke="#6f9cb8" stroke-width="3" stroke-linejoin="round"/><path d="M38.500 52H81.500L76 99H44Z" fill="#8a5333"/><g transform="rotate(-14 51 58)"><rect x="43" y="50" width="16" height="16" rx="3.5" fill="#e8f7ff" fill-opacity=".72" stroke="#fff" stroke-width="1.5"/><path d="M46 61V55q0-2 2-2h6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></g><g transform="rotate(17 70 63)"><rect x="62" y="55" width="16" height="16" rx="3.5" fill="#e8f7ff" fill-opacity=".72" stroke="#fff" stroke-width="1.5"/><path d="M65 66V60q0-2 2-2h6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></g><g transform="rotate(9 58 80)"><rect x="50" y="72" width="16" height="16" rx="3.5" fill="#e8f7ff" fill-opacity=".72" stroke="#fff" stroke-width="1.5"/><path d="M53 83V77q0-2 2-2h6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></g><path d="M41 46l5 46" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/><path d="M34 36H86" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M40 38v7M47 38v4M77 38v9" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M74 68q-3 5 0 6.5q3 -1.5 0 -6.5Z" fill="#fff" stroke="#8fc4e3" stroke-width=".8"/><path d="M48 80q-2.4000000000000004 4.0 0 5.2q2.4000000000000004 -1.2000000000000002 0 -5.2Z" fill="#fff" stroke="#8fc4e3" stroke-width=".8"/><path d="M70 88q-2.7 4.5 0 5.8500000000000005q2.7 -1.35 0 -5.8500000000000005Z" fill="#fff" stroke="#8fc4e3" stroke-width=".8"/><path d="M41 66q12-9 22 0t17-3l-1 10q-9 6-18 0t-18 1Z" fill="#f1dcc2" opacity=".75"/><path d="M22 108q8-9 17-5 9-8 20-3 11-7 21 1 11-3 18 7Z" fill="#f4fbff" stroke="#b9d9ee" stroke-width="1.5" stroke-linejoin="round"/><path d="M12 34h12M18 28v12M14 30l8 8M22 30l-8 8" stroke="#8fc4e3" stroke-width="1.6" stroke-linecap="round"/><path d="M96 62h12M102 56v12M98 58l8 8M106 58l-8 8" stroke="#8fc4e3" stroke-width="1.6" stroke-linecap="round"/></svg>',
    juice:'<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M66 62 82 9" stroke="#5f8f5a" stroke-width="6" stroke-linecap="round"/><path d="M71 46l2-6M76 30l2-6" stroke="#fff" stroke-width="3"/><path d="M38 30H82L77 103H43Z" fill="#dff3ff" fill-opacity=".55" stroke="#6f9cb8" stroke-width="3" stroke-linejoin="round"/><path d="M40.500 48H79.500L75 99H45Z" fill="#f29a2e"/><g transform="rotate(-14 51 58)"><rect x="43" y="50" width="16" height="16" rx="3.5" fill="#e8f7ff" fill-opacity=".72" stroke="#fff" stroke-width="1.5"/><path d="M46 61V55q0-2 2-2h6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></g><g transform="rotate(17 70 63)"><rect x="62" y="55" width="16" height="16" rx="3.5" fill="#e8f7ff" fill-opacity=".72" stroke="#fff" stroke-width="1.5"/><path d="M65 66V60q0-2 2-2h6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></g><g transform="rotate(9 58 80)"><rect x="50" y="72" width="16" height="16" rx="3.5" fill="#e8f7ff" fill-opacity=".72" stroke="#fff" stroke-width="1.5"/><path d="M53 83V77q0-2 2-2h6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></g><path d="M45 40l5 46" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/><path d="M38 30H82" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M44 32v7M51 32v4M73 32v9" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M70 68q-3 5 0 6.5q3 -1.5 0 -6.5Z" fill="#fff" stroke="#8fc4e3" stroke-width=".8"/><path d="M52 80q-2.4000000000000004 4.0 0 5.2q2.4000000000000004 -1.2000000000000002 0 -5.2Z" fill="#fff" stroke="#8fc4e3" stroke-width=".8"/><path d="M66 88q-2.7 4.5 0 5.8500000000000005q2.7 -1.35 0 -5.8500000000000005Z" fill="#fff" stroke="#8fc4e3" stroke-width=".8"/><g transform="translate(36 30)"><circle r="14" fill="#f7a92f"/><circle r="10" fill="#ffe6a8"/><path d="M-10 0h20M0-10v20M-7-7 7 7M7-7-7 7" stroke="#f7a92f" stroke-width="1.6"/></g><path d="M22 108q8-9 17-5 9-8 20-3 11-7 21 1 11-3 18 7Z" fill="#f4fbff" stroke="#b9d9ee" stroke-width="1.5" stroke-linejoin="round"/><path d="M12 34h12M18 28v12M14 30l8 8M22 30l-8 8" stroke="#8fc4e3" stroke-width="1.6" stroke-linecap="round"/><path d="M96 62h12M102 56v12M98 58l8 8M106 58l-8 8" stroke="#8fc4e3" stroke-width="1.6" stroke-linecap="round"/></svg>',
    smoothie:'<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M66 62 82 9" stroke="#73957c" stroke-width="6" stroke-linecap="round"/><path d="M71 46l2-6M76 30l2-6" stroke="#fff" stroke-width="3"/><path d="M32 36H88C90 58 82 66 76 74L80 103H40L44 74C38 66 30 58 32 36Z" fill="#dff3ff" fill-opacity=".55" stroke="#6f9cb8" stroke-width="3" stroke-linejoin="round"/><path d="M35.500 50H84.500C83 62 74 68 72 76L75 99H45L48 76C46 68 37 62 35.500 50Z" fill="#cf6f8f"/><g transform="rotate(-14 51 58)"><rect x="43" y="50" width="16" height="16" rx="3.5" fill="#e8f7ff" fill-opacity=".72" stroke="#fff" stroke-width="1.5"/><path d="M46 61V55q0-2 2-2h6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></g><g transform="rotate(17 70 63)"><rect x="62" y="55" width="16" height="16" rx="3.5" fill="#e8f7ff" fill-opacity=".72" stroke="#fff" stroke-width="1.5"/><path d="M65 66V60q0-2 2-2h6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></g><g transform="rotate(9 58 80)"><rect x="50" y="72" width="16" height="16" rx="3.5" fill="#e8f7ff" fill-opacity=".72" stroke="#fff" stroke-width="1.5"/><path d="M53 83V77q0-2 2-2h6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></g><path d="M39 46l5 46" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/><path d="M32 36H88" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M38 38v7M45 38v4M79 38v9" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M76 68q-3 5 0 6.5q3 -1.5 0 -6.5Z" fill="#fff" stroke="#8fc4e3" stroke-width=".8"/><path d="M46 80q-2.4000000000000004 4.0 0 5.2q2.4000000000000004 -1.2000000000000002 0 -5.2Z" fill="#fff" stroke="#8fc4e3" stroke-width=".8"/><path d="M72 88q-2.7 4.5 0 5.8500000000000005q2.7 -1.35 0 -5.8500000000000005Z" fill="#fff" stroke="#8fc4e3" stroke-width=".8"/><circle cx="34" cy="31" r="9" fill="#d9465f"/><circle cx="43" cy="27" r="7" fill="#7a5a9e"/><path d="M33 22q4-7 10-4" stroke="#4f8a55" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M22 108q8-9 17-5 9-8 20-3 11-7 21 1 11-3 18 7Z" fill="#f4fbff" stroke="#b9d9ee" stroke-width="1.5" stroke-linejoin="round"/><path d="M12 34h12M18 28v12M14 30l8 8M22 30l-8 8" stroke="#8fc4e3" stroke-width="1.6" stroke-linecap="round"/><path d="M96 62h12M102 56v12M98 58l8 8M106 58l-8 8" stroke="#8fc4e3" stroke-width="1.6" stroke-linecap="round"/></svg>',
    tea:'<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M66 62 82 9" stroke="#d9a13b" stroke-width="6" stroke-linecap="round"/><path d="M71 46l2-6M76 30l2-6" stroke="#fff" stroke-width="3"/><path d="M83 52h6a14 15 0 0 1 0 30h-6" fill="none" stroke="#6f9cb8" stroke-width="6"/><path d="M33 38H83V95q0 8-8 8H41q-8 0-8-8Z" fill="#dff3ff" fill-opacity=".55" stroke="#6f9cb8" stroke-width="3" stroke-linejoin="round"/><path d="M36.500 52H79.500V94q0 5-5 5H41.500q-5 0-5-5Z" fill="#c97b34"/><g transform="rotate(-14 51 58)"><rect x="43" y="50" width="16" height="16" rx="3.5" fill="#e8f7ff" fill-opacity=".72" stroke="#fff" stroke-width="1.5"/><path d="M46 61V55q0-2 2-2h6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></g><g transform="rotate(17 70 63)"><rect x="62" y="55" width="16" height="16" rx="3.5" fill="#e8f7ff" fill-opacity=".72" stroke="#fff" stroke-width="1.5"/><path d="M65 66V60q0-2 2-2h6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></g><g transform="rotate(9 58 80)"><rect x="50" y="72" width="16" height="16" rx="3.5" fill="#e8f7ff" fill-opacity=".72" stroke="#fff" stroke-width="1.5"/><path d="M53 83V77q0-2 2-2h6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></g><path d="M40 48l5 46" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/><path d="M33 38H83" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M39 40v7M46 40v4M74 40v9" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M71 68q-3 5 0 6.5q3 -1.5 0 -6.5Z" fill="#fff" stroke="#8fc4e3" stroke-width=".8"/><path d="M47 80q-2.4000000000000004 4.0 0 5.2q2.4000000000000004 -1.2000000000000002 0 -5.2Z" fill="#fff" stroke="#8fc4e3" stroke-width=".8"/><path d="M67 88q-2.7 4.5 0 5.8500000000000005q2.7 -1.35 0 -5.8500000000000005Z" fill="#fff" stroke="#8fc4e3" stroke-width=".8"/><g transform="translate(36 38)"><circle r="13" fill="#f2d23c"/><circle r="9" fill="#fdf3b0"/><path d="M-9 0h18M0-9v18M-6-6 6 6M6-6-6 6" stroke="#f2d23c" stroke-width="1.5"/></g><path d="M55 37q2-14 14-15-1 13-14 15ZM54 37q-10-3-9-13 10 2 9 13Z" fill="#4f9a62"/><path d="M22 108q8-9 17-5 9-8 20-3 11-7 21 1 11-3 18 7Z" fill="#f4fbff" stroke="#b9d9ee" stroke-width="1.5" stroke-linejoin="round"/><path d="M12 34h12M18 28v12M14 30l8 8M22 30l-8 8" stroke="#8fc4e3" stroke-width="1.6" stroke-linecap="round"/><path d="M96 62h12M102 56v12M98 58l8 8M106 58l-8 8" stroke="#8fc4e3" stroke-width="1.6" stroke-linecap="round"/></svg>',
    iced:'<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M66 62 82 9" stroke="#2f6f9f" stroke-width="6" stroke-linecap="round"/><path d="M71 46l2-6M76 30l2-6" stroke="#fff" stroke-width="3"/><path d="M34 36H86L78 103H42Z" fill="#dff3ff" fill-opacity=".55" stroke="#6f9cb8" stroke-width="3" stroke-linejoin="round"/><path d="M38.500 52H81.500L76 99H44Z" fill="#62b8d8"/><g transform="rotate(-14 51 58)"><rect x="43" y="50" width="16" height="16" rx="3.5" fill="#e8f7ff" fill-opacity=".72" stroke="#fff" stroke-width="1.5"/><path d="M46 61V55q0-2 2-2h6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></g><g transform="rotate(17 70 63)"><rect x="62" y="55" width="16" height="16" rx="3.5" fill="#e8f7ff" fill-opacity=".72" stroke="#fff" stroke-width="1.5"/><path d="M65 66V60q0-2 2-2h6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></g><g transform="rotate(9 58 80)"><rect x="50" y="72" width="16" height="16" rx="3.5" fill="#e8f7ff" fill-opacity=".72" stroke="#fff" stroke-width="1.5"/><path d="M53 83V77q0-2 2-2h6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></g><path d="M41 46l5 46" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/><path d="M34 36H86" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M40 38v7M47 38v4M77 38v9" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M74 68q-3 5 0 6.5q3 -1.5 0 -6.5Z" fill="#fff" stroke="#8fc4e3" stroke-width=".8"/><path d="M48 80q-2.4000000000000004 4.0 0 5.2q2.4000000000000004 -1.2000000000000002 0 -5.2Z" fill="#fff" stroke="#8fc4e3" stroke-width=".8"/><path d="M70 88q-2.7 4.5 0 5.8500000000000005q2.7 -1.35 0 -5.8500000000000005Z" fill="#fff" stroke="#8fc4e3" stroke-width=".8"/><path d="M36 36q4-12 16-9 6-10 18-5 13-2 14 14Z" fill="#fff" stroke="#b9d9ee" stroke-width="1.5"/><path d="M22 108q8-9 17-5 9-8 20-3 11-7 21 1 11-3 18 7Z" fill="#f4fbff" stroke="#b9d9ee" stroke-width="1.5" stroke-linejoin="round"/><path d="M12 34h12M18 28v12M14 30l8 8M22 30l-8 8" stroke="#8fc4e3" stroke-width="1.6" stroke-linecap="round"/><path d="M96 62h12M102 56v12M98 58l8 8M106 58l-8 8" stroke="#8fc4e3" stroke-width="1.6" stroke-linecap="round"/></svg>',
    shake:'<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M66 62 82 9" stroke="#9a6547" stroke-width="6" stroke-linecap="round"/><path d="M71 46l2-6M76 30l2-6" stroke="#fff" stroke-width="3"/><path d="M60 90v11M46 103h28" stroke="#6f9cb8" stroke-width="5" stroke-linecap="round"/><path d="M34 40H86L74 88Q60 95 46 88Z" fill="#dff3ff" fill-opacity=".55" stroke="#6f9cb8" stroke-width="3" stroke-linejoin="round"/><path d="M37.500 52H82.500L73 85Q60 91 47 85Z" fill="#b87b59"/><g transform="rotate(-14 51 58)"><rect x="43" y="50" width="16" height="16" rx="3.5" fill="#e8f7ff" fill-opacity=".72" stroke="#fff" stroke-width="1.5"/><path d="M46 61V55q0-2 2-2h6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></g><g transform="rotate(17 70 63)"><rect x="62" y="55" width="16" height="16" rx="3.5" fill="#e8f7ff" fill-opacity=".72" stroke="#fff" stroke-width="1.5"/><path d="M65 66V60q0-2 2-2h6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></g><g transform="rotate(9 58 80)"><rect x="50" y="72" width="16" height="16" rx="3.5" fill="#e8f7ff" fill-opacity=".72" stroke="#fff" stroke-width="1.5"/><path d="M53 83V77q0-2 2-2h6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></g><path d="M41 50l5 46" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/><path d="M34 40H86" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M40 42v7M47 42v4M77 42v9" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M74 68q-3 5 0 6.5q3 -1.5 0 -6.5Z" fill="#fff" stroke="#8fc4e3" stroke-width=".8"/><path d="M48 80q-2.4000000000000004 4.0 0 5.2q2.4000000000000004 -1.2000000000000002 0 -5.2Z" fill="#fff" stroke="#8fc4e3" stroke-width=".8"/><path d="M70 88q-2.7 4.5 0 5.8500000000000005q2.7 -1.35 0 -5.8500000000000005Z" fill="#fff" stroke="#8fc4e3" stroke-width=".8"/><path d="M34 40c0-13 14-14 20-8 3-15 24-14 25 1 11-1 12 10 7 7Z" fill="#fff8f0" stroke="#d6bfa6" stroke-width="2" stroke-linejoin="round"/><circle cx="59" cy="18" r="6" fill="#d9364c"/><path d="M22 108q8-9 17-5 9-8 20-3 11-7 21 1 11-3 18 7Z" fill="#f4fbff" stroke="#b9d9ee" stroke-width="1.5" stroke-linejoin="round"/><path d="M12 34h12M18 28v12M14 30l8 8M22 30l-8 8" stroke="#8fc4e3" stroke-width="1.6" stroke-linecap="round"/><path d="M96 62h12M102 56v12M98 58l8 8M106 58l-8 8" stroke="#8fc4e3" stroke-width="1.6" stroke-linecap="round"/></svg>'
  };
  const drinkLabels=arabic
    ? {coffee:'قهوة',juice:'عصير طازج',smoothie:'سموذي',tea:'شاي',iced:'مشروبات مثلجة',shake:'ميلك شيك'}
    : {coffee:'Coffee',juice:'Fresh juice',smoothie:'Smoothie',tea:'Tea',iced:'Iced drinks',shake:'Milkshake'};
  const drinkFrames=Object.entries(icons)
    .map(([drink,illustration],index)=>`<div class="moon-loader-frame ${drink==='coffee'?'moon-loader-coffee':'moon-loader-'+drink}" style="--frame-delay:${index*0.42}s">${illustration}<span>${esc(drinkLabels[drink])}</span></div>`)
    .join('');
  return `<main class="moon-cup-loader boot-screen" aria-live="polite" aria-describedby="moon-cup-status">
    <div class="moon-loader-stage" role="img" aria-label="${arabic?'قهوة وعصائر وسموذي وشاي ومشروبات مثلجة وميلك شيك':'Coffee, fresh juice, smoothies, tea, iced drinks and milkshakes'}">
      <span class="moon-loader-halo" aria-hidden="true"></span><span class="moon-loader-orbit" aria-hidden="true"></span>
      ${drinkFrames}
    </div>
    <div class="moon-cup-copy"><span class="moon-cup-brand">MOON</span><strong id="moon-cup-status" data-cup-status>${esc(translatedText(label))}</strong>
      <small>${arabic?'لحظات هادئة، ومشروبات تحبها':'Good drinks. Good moments.'}</small>
    </div>
    <span class="moon-loader-line" aria-hidden="true"><i></i></span>
  </main>`;
}

const MOON_BOOT_MINIMUM_MS = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 120 : 1050;
const MOON_BOOT_EXIT_MS = 180;
let moonBootSkipRequested = document.documentElement.dataset.moonSkipIntro === '1';
let moonBootWaitResolve = null;
let moonBootWaitTimer = 0;

function waitForMoonBootIntro(startedAt) {
  const remaining = Math.max(0, MOON_BOOT_MINIMUM_MS - (Date.now() - startedAt));
  if (moonBootSkipRequested || remaining === 0) return Promise.resolve();
  return new Promise(resolve => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(moonBootWaitTimer);
      moonBootWaitTimer = 0;
      moonBootWaitResolve = null;
      resolve();
    };
    moonBootWaitResolve = finish;
    moonBootWaitTimer = window.setTimeout(finish, remaining);
  });
}

function skipMoonBootIntro() {
  moonBootSkipRequested = true;
  document.documentElement.dataset.moonSkipIntro = '1';
  if (moonBootWaitResolve) moonBootWaitResolve();
}
window.MOON_SKIP_INTRO = skipMoonBootIntro;

async function dismissMoonBootLoader() {
  const loader = document.querySelector('#app .moon-cup-loader');
  if (!loader) return;
  loader.classList.add('is-exiting');
  await new Promise(resolve => window.setTimeout(resolve, MOON_BOOT_EXIT_MS));
}

function renderPublic() {
  switch(state.route) {
    case '/': return homePage(); case '/menu': return menuPage(); case '/offers': return menuPage(); case '/events': return eventsPage(); case '/about': return aboutPage(); case '/visit': return visitPage(); case '/reviews': return reviewsPage();
    default: return state.route.startsWith('/moon-control') ? renderAdmin() : notFoundPage();
  }
}
function render() {
  applyBranding();
  document.body.dataset.moonRoute=state.route;
  const app=$('#app');
  const previousRoute=state._lastRenderedRoute||null;
  if (state.route.startsWith('/moon-control')) app.innerHTML=renderAdmin();
  else app.innerHTML=renderPublic();
  syncPublicNavigationDock();
  state._lastRenderedRoute=state.route;
  updateBookFullscreenToggle();
  if (state.modal) renderModal();
  if (state.tourVisible) renderTour();
  if (!state.route.startsWith('/moon-control')) maybeStartTour();
  applyLanguageToDOM(document.body);
}
function renderPreservingViewport() {
  if(bookFullscreenIsActive()){updateMenuBook();return;}
  const scrollTop=window.scrollY;
  const active=document.activeElement;
  const activeId=active?.id||'';
  const activeAction=active?.getAttribute?.('data-action')||'';
  const activeDataId=active?.getAttribute?.('data-id')||'';
  const activeName=active?.getAttribute?.('name')||'';
  const activeSection=active?.getAttribute?.('data-section')||'';
  render();
  window.requestAnimationFrame(()=>{
    const root=document.documentElement;
    const previous=root.style.scrollBehavior;
    root.style.scrollBehavior='auto';
    window.scrollTo(0,scrollTop);
    root.style.scrollBehavior=previous;
    let next=activeId?document.getElementById(activeId):null;
    if(!next&&activeAction)next=[...document.querySelectorAll('[data-action]')].find(node=>
      node.getAttribute('data-action')===activeAction &&
      (!activeDataId||node.getAttribute('data-id')===activeDataId) &&
      (!activeSection||node.getAttribute('data-section')===activeSection));
    if(!next&&activeName)next=[...document.querySelectorAll('[name]')].find(node=>node.getAttribute('name')===activeName);
    if(next&&active&&active!==document.body&&active!==document.documentElement){
      try{next.focus({preventScroll:true});}catch{next.focus();}
    }
  });
}

function adminPath(section) { return section==='overview'?'/moon-control':`/moon-control/${section}`; }
const ADMIN_SECTIONS = [
  {id:'overview',label:'Overview',icon:'⌂',desc:'A quick look at MOON today.'},
  {id:'menu',label:'Menu management',icon:'☕',desc:'Products, prices, sizes and availability.'},
  {id:'offers',label:'Offers & promotions',icon:'✳',desc:'Deals, bundles and publication windows.'},
  {id:'events',label:'Events & match nights',icon:'◷',desc:'Fixtures, screenings and special café events.'},
  {id:'branding',label:'Brand & appearance',icon:'◐',desc:'Logo, palette and global identity.'},
  {id:'content',label:'Pages & content',icon:'✎',desc:'Homepage copy, café details and footer information.'},
  {id:'tour',label:'First-visit tour',icon:'⌁',desc:'Edit the introductory tour.'},
  {id:'access',label:'Access & activity',icon:'♙',desc:'Administrator roles and change history.'},
  {id:'insights',label:'Insights & reviews',icon:'▤',desc:'Website visits, menu interest, ratings and best sellers.'}
];
function renderAdmin() {
  if(!client)return renderAdminLogin(hasSupabaseConfig?'The secure MOON connection could not start. Check your internet connection and refresh this page. Your account and data have not been changed.':'Supabase is not configured yet. Add the project URL and public anon key in config.js, then deploy again. The dashboard never uses a fake login.');
  if(state.adminLoading)return cupLoadingScreen('Checking your secure MOON session…');
  if(!state.session||!state.profile)return renderAdminLogin();
  const allowed=sectionsForRole(state.profile.role);
  const requested=sectionFromPath(state.route);
  state.adminSection=allowed.some(section=>section.id===requested)?requested:'overview';
  if(state.adminSection!==requested)history.replaceState({},'',adminPath(state.adminSection));
  const section=ADMIN_SECTIONS.find(item=>item.id===state.adminSection)||ADMIN_SECTIONS[0];
  const sectionNav=allowed.map(item=>`<button type="button" data-action="admin-nav" data-section="${item.id}" class="${item.id===state.adminSection?'active':''}"><span class="nav-icon">${item.icon}</span>${esc(item.label)}</button>`).join('');
  const mobileNav=allowed.map(item=>`<button type="button" data-action="admin-nav" data-section="${item.id}" class="${item.id===state.adminSection?'active':''}">${esc(item.label)}</button>`).join('');
  return `<div class="admin-shell" data-admin-theme="${state.adminTheme}"><aside class="admin-sidebar">${brandBlock('admin-brand')}<div class="admin-label">WORKSPACE</div><nav class="admin-nav" aria-label="Admin navigation">${sectionNav}</nav><div class="admin-sidebar-bottom">MOON CONTROL<br>Live café workspace<br><span style="opacity:.65">${esc(roleLabel())} access</span></div></aside><div class="admin-main"><div class="admin-topbar"><div><div class="admin-breadcrumb">MOON CONTROL / ${esc(section.label.toUpperCase())}</div><div class="admin-topbar-title">${esc(section.label)}</div></div><div class="admin-user"><span class="moon-live-status" data-moon-live-status data-status="pending">CONNECTING</span>${languageToggle()}<button type="button" class="button ghost small admin-theme-toggle" data-action="admin-theme" aria-label="Toggle MOON Control theme" title="Toggle MOON Control theme">${state.adminTheme==='dark'?'LIGHT MODE ☼':'DARK MODE ◐'}</button><span class="admin-avatar">${esc((state.profile.display_name||state.session.user.email||'M').slice(0,1).toUpperCase())}</span><span><strong>${esc(state.profile.display_name||'MOON Team')}</strong><br><small style="color:#89877d">${esc(roleLabel())}</small></span><button class="button ghost small" data-action="sign-out">Sign out</button></div></div><div class="moon-live-pending" data-moon-live-pending ${state.realtimePending?'':'hidden'}><span>New café changes arrived while you were editing.</span><button type="button" class="button small" data-action="refresh-live">APPLY UPDATES</button></div><nav class="mobile-admin-head">${mobileNav}</nav><main class="admin-content">${renderAdminSection(state.adminSection)}</main></div></div>`;
}
function sectionFromPath(path) { const part=path.split('/').filter(Boolean)[1]; return ADMIN_SECTIONS.some(s=>s.id===part)?part:'overview'; }
const SECTION_PERMISSIONS=Object.freeze({
  overview:[],menu:['menu.view','menu.edit','menu.availability'],offers:['offers.edit'],events:['events.edit'],
  branding:['branding.edit'],content:['content.edit'],tour:['tour.edit'],
  access:['staff.view'],insights:['analytics.view','reviews.moderate'],codes:['codes.edit']
});
function hasPermission(permission,profile=state.profile){
  const permissions=profile?.permissions||[];
  return profile?.role==='owner'||permissions.includes('*')||permissions.includes(permission);
}
function hasAnyPermission(permissions,profile=state.profile){
  return profile?.role==='owner'||permissions.some(permission=>hasPermission(permission,profile));
}
function roleRank(role=state.profile?.role){
  if(role==='owner')return 999;
  return Number(state.staffRoles?.find(entry=>entry.slug===role)?.rank)||Number(state.profile?.rank)||0;
}
function roleLabel(role=state.profile?.role){
  return state.staffRoles?.find(entry=>entry.slug===role)?.label||(role==='owner'?'Owner':role==='manager'?'Manager':role==='worker'?'Worker':role||'Staff');
}
function canManageContent(){return hasAnyPermission(['menu.edit','offers.edit','branding.edit','content.edit','tour.edit','analytics.view','reviews.moderate','codes.edit']);}
function canManageStaff(){return hasPermission('staff.view');}
function sectionsForRole(role=state.profile?.role){
  const profile=role===state.profile?.role?state.profile:{role,permissions:state.staffRoles?.find(entry=>entry.slug===role)?.permissions||[]};
  return ADMIN_SECTIONS.filter(section=>section.id==='overview'||hasAnyPermission(SECTION_PERMISSIONS[section.id]||[],profile));
}
function canAccessAdminSection(section,role=state.profile?.role){return sectionsForRole(role).some(item=>item.id===section);}
async function loadStaffRoles(){
  if(!client||!state.session)return [];
  const {data,error}=await client.from('staff_roles').select('slug,label,rank,permissions,is_system,is_active').order('rank',{ascending:false});
  if(error)throw error;
  state.staffRoles=data||[];
  const current=state.staffRoles.find(role=>role.slug===state.profile?.role&&role.is_active);
  if(current&&state.profile)state.profile={...state.profile,role_label:current.label,rank:Number(current.rank),permissions:current.permissions||[]};
  return state.staffRoles;
}
function isDirtyAdminForm(){return Boolean(document.querySelector('#app form[data-moon-dirty="true"],.modal-root form[data-moon-dirty="true"],#app form[data-moon-saving="true"],.modal-root form[data-moon-saving="true"]'));}
function updateLiveStatusUI(){
  const target=document.querySelector('[data-moon-live-status]');
  if(target){
    const realtimeConnected=state.realtimeStatus==='SUBSCRIBED';
    const apiConnected=Boolean(state.connected);
    const retrying=['CHANNEL_ERROR','TIMED_OUT','CLOSED'].includes(state.realtimeStatus);
    target.textContent=realtimeConnected?'LIVE · SYNCED':apiConnected?'CONNECTED':retrying?'RECONNECTING':'CONNECTING';
    target.dataset.status=realtimeConnected?'live':apiConnected?'connected':'pending';
  }
  const pending=document.querySelector('[data-moon-live-pending]');
  if(pending)pending.hidden=!state.realtimePending;
}
function queueLiveRefresh(){
  if(!client)return;
  if(state.realtimeTimer)clearTimeout(state.realtimeTimer);
  if(state.route.startsWith('/moon-control')&&state.session&&isDirtyAdminForm()){state.realtimePending=true;updateLiveStatusUI();return;}
  state.realtimeTimer=setTimeout(async()=>{
    state.realtimeTimer=null;
    if(state.route.startsWith('/moon-control')&&state.session&&state.profile){
      if(isDirtyAdminForm()){state.realtimePending=true;updateLiveStatusUI();return;}
      await loadAdminData({silent:true,renderAfter:true});
    }else{
      await loadContent({silent:true});
      if(!state.route.startsWith('/moon-control'))renderPreservingViewport();
    }
  },180);
}
function subscribeToLiveUpdates(){
  if(!client)return;
  if(state.realtimeChannel){client.removeChannel(state.realtimeChannel);state.realtimeChannel=null;}
  const isStaff=Boolean(state.session&&state.profile);
  let channel=client.channel(isStaff?'moon-live-staff-sync':'moon-live-public-sync');
  // One public-safe version row broadcasts menu/page changes, including unpublishing and deletes.
  channel=channel.on('postgres_changes',{event:'UPDATE',schema:'public',table:'site_live_version'},()=>queueLiveRefresh());
  if(isStaff&&hasAnyPermission(['branding.edit','content.edit'])){
    channel=channel.on('postgres_changes',{event:'*',schema:'public',table:'site_settings_drafts'},()=>queueLiveRefresh());
  }
  if(isStaff){
    channel=channel.on('postgres_changes',{event:'UPDATE',schema:'public',table:'staff_access_version'},async()=>{
      if(!state.session?.user?.id)return;
      // Always revalidate access immediately; dirty forms must never delay a pause/revocation.
      const {data,error}=await client.from('profiles').select('id,email,display_name,role,last_seen_at,is_active').eq('id',state.session.user.id).maybeSingle();
      if(error){console.warn('Live staff profile refresh failed:',error.message);return;}
      if(!data||data.is_active===false){
        await client.auth.signOut();
        state.session=null;state.profile=null;state.realtimePending=false;
        toast('Your MOON access has been paused or revoked.','error');
        render();
        subscribeToLiveUpdates();
        return;
      }
      const priorRole=state.profile?.role;
      state.profile=data;
      await loadStaffRoles();
      if(priorRole!==data.role&&!canAccessAdminSection(state.adminSection)){
        state.adminSection='overview';
        history.replaceState({},'','/moon-control');
      }
      if(isDirtyAdminForm()&&priorRole===data.role){
        state.realtimePending=true;
        updateLiveStatusUI();
        return;
      }
      if(state.adminSection==='access'&&canManageStaff())await Promise.all([loadProfiles(),loadAudit()]);
      if(priorRole!==data.role)toast('Your MOON team rank was updated.');
      renderPreservingViewport();
      updateLiveStatusUI();
    });
  }
  if(isStaff&&canManageStaff()){
    channel=channel.on('postgres_changes',{event:'*',schema:'public',table:'audit_logs'},()=>{
      if(state.adminSection==='access'&&!isDirtyAdminForm())loadAudit();
    });
  }
  state.realtimeChannel=channel;
  channel.subscribe(status=>{
    state.realtimeStatus=status;
    updateLiveStatusUI();
    if(status==='SUBSCRIBED'&&state.realtimePending&&!isDirtyAdminForm())queueLiveRefresh();
  });
}
function renderAdminLogin(message='') {
  return `<main class="login-screen"><section class="login-visual"><a href="/" data-link class="login-brand">${brandBlock()}</a><div><div class="eyebrow" style="color:#d8b79b">PRIVATE MANAGEMENT</div><h1 class="serif">A little space<br>to manage it all.</h1><p>Your café, your menu, your rhythm. Keep MOON up to date from one quiet, simple workspace.</p></div><div style="font-size:10px;color:#d6cfc4;letter-spacing:.1em">MOON CAFÉ · ADMINISTRATION</div></section><section class="login-form-wrap"><div class="login-form-card"><div class="login-top-actions">${languageToggle()}<span class="eyebrow">WELCOME BACK</span></div><h2>Sign in to MOON.</h2><p>This area is only for authorized MOON administrators. Customers never need an account to browse the menu.</p>${message?`<div class="notice">${esc(message)}</div>`:''}<form id="admin-login-form"><div class="field"><label for="admin-email">ADMIN EMAIL</label><input id="admin-email" name="email" type="email" autocomplete="username" placeholder="you@yourcafe.com" required></div><div class="field"><label for="admin-password">PASSWORD</label><input id="admin-password" name="password" type="password" autocomplete="current-password" placeholder="Your secure password" required></div><div class="form-actions"><button class="button full" type="submit">SIGN IN SECURELY <span>↗</span></button></div><p id="login-error" class="error-text" role="alert"></p></form><div class="login-note">No default username or password exists. Use the owner email and password created in Supabase Auth. Accounts must be created privately and assigned a MOON role before sign-in; keep public registration disabled.</div><a class="back-home" href="/" data-link>← Back to the public website</a></div></section></main>`;
}
function adminOverview() {
  const activeOffers=liveOffers().length;
  if(!canManageContent()&&!canManageStaff()){
    return `<div class="admin-welcome"><div><h1>Welcome to MOON, ${esc((state.profile.display_name||'team').split(' ')[0])}.</h1><p>Your team workspace is ready. ${hasPermission('menu.availability')?'You can update menu availability.':'You have read-only access.'}</p></div><span class="moon-rank-pill">${esc(roleLabel())}</span></div><div class="admin-metrics"><article class="metric-card"><div class="metric-head"><span>Published menu items</span><span class="metric-icon">☕</span></div><div class="metric-value">${state.items.length}</div><div class="metric-caption">Items you can update</div></article><article class="metric-card"><div class="metric-head"><span>Visible offers</span><span class="metric-icon">✳</span></div><div class="metric-value">${activeOffers}</div><div class="metric-caption">Current café offers</div></article></div><section class="admin-card"><div class="admin-card-head"><div><h2>Your menu workspace</h2><p>${hasPermission('menu.availability')?'Availability changes are shared with the public menu automatically.':'Browse the products available to the public.'}</p></div></div><div class="admin-list-row"><div><h3>${hasPermission('menu.availability')?'Update menu availability':'View the menu'}</h3><p>${hasPermission('menu.availability')?'Mark a published item available or unavailable for customers.':'Review published products and customer-facing prices.'}</p></div><button class="button" data-action="admin-nav" data-section="menu">OPEN MENU ↗</button></div></section><section class="admin-card"><h2>Your permissions</h2><p>Your access is defined by the permissions assigned to the ${esc(roleLabel())} rank. Other sections remain hidden until your rank is granted access.</p></section>`;
  }
  const settings=state.settings||{};
  const missingCafeDetails=[
    ['café address',publicVisitDetail(settings.address)],
    ['opening hours',publicVisitDetail(settings.openingHours)],
    ['phone number',settings.phone],
    ['WhatsApp number',settings.whatsapp],
    ['Instagram link',settings.instagram],
    ['contact email',settings.contactEmail]
  ].filter(([,value])=>!String(value||'').trim()).map(([label])=>label);
  const detailsMessage=missingCafeDetails.length
    ? 'Complete '+missingCafeDetails.join(', ')+' under Pages & content before promoting visits.'
    : 'Your café address, opening hours and contact channels are filled in.';
  const offersMessage=activeOffers
    ? activeOffers+' offer'+(activeOffers===1?' is':'s are')+' currently published and in date.'
    : 'No offers are currently active and public. Add only offers with confirmed prices, dates and terms.';
  const finishTitle=missingCafeDetails.length||!activeOffers?'Launch finishing touches':'Public details are in good shape';
  const quickActions=[
    hasPermission('menu.edit')?'<div class="admin-list-row"><div><h3>Update a price or item</h3><p>Edit menu details, availability, photographs and sizes.</p></div><button class="button secondary small" data-action="admin-nav" data-section="menu">MANAGE MENU ↗</button></div>':'',
    hasPermission('offers.edit')?'<div class="admin-list-row"><div><h3>Publish a new offer</h3><p>Schedule a promotion and select the content customers can see.</p></div><button class="button secondary small" data-action="admin-nav" data-section="offers">MANAGE OFFERS ↗</button></div>':'',
    hasPermission('branding.edit')?'<div class="admin-list-row"><div><h3>Refresh your brand</h3><p>Change the logo, colors, hero message and global identity in one place.</p></div><button class="button secondary small" data-action="admin-nav" data-section="branding">EDIT BRAND ↗</button></div>':''
  ].filter(Boolean).join('');
  const finishActions=[
    hasPermission('content.edit')?'<button class="button secondary small" data-action="admin-nav" data-section="content">EDIT CAFÉ DETAILS</button>':'',
    hasPermission('offers.edit')?'<button class="button secondary small" data-action="admin-nav" data-section="offers">MANAGE OFFERS</button>':'',
    hasPermission('branding.edit')?'<button class="button secondary small" data-action="admin-nav" data-section="branding">REVIEW BRANDING</button>':''
  ].filter(Boolean).join('');
  return `<div class="admin-welcome"><div><h1>Good to see you, ${esc((state.profile.display_name||'MOON').split(' ')[0])}.</h1><p>Here's the current state of your café website.</p></div><a class="button" href="/" data-link target="_blank" rel="noopener noreferrer">VIEW PUBLIC SITE ↗</a></div><div class="admin-metrics"><article class="metric-card"><div class="metric-head"><span>Published menu items</span><span class="metric-icon">☕</span></div><div class="metric-value">${state.items.length}</div><div class="metric-caption">Products in the public menu</div></article><article class="metric-card"><div class="metric-head"><span>Visible offers</span><span class="metric-icon">✳</span></div><div class="metric-value">${activeOffers}</div><div class="metric-caption">Published and in date</div></article><article class="metric-card"><div class="metric-head"><span>Menu categories</span><span class="metric-icon">◫</span></div><div class="metric-value">${state.categories.length}</div><div class="metric-caption">Available to customers</div></article></div><section class="admin-card"><div class="admin-card-head"><div><h2>Quick actions</h2><p>Keep everyday updates quick and consistent.</p></div></div><div class="admin-list">${quickActions||'<p class="moon-permission-empty">No quick actions have been assigned to your rank yet.</p>'}</div></section><section class="admin-card"><div class="admin-card-head"><div><h2>${finishTitle}</h2><p>Your live catalogue currently includes ${state.items.length} menu items across ${state.categories.length} categories.</p></div></div><div class="notice">${esc(detailsMessage)} ${esc(offersMessage)}</div><div class="form-actions">${finishActions}</div></section>`;
}
function statusLabel(isPublished, isAvailable=true) { if(!isPublished)return '<span class="status draft">Draft</span>'; if(isAvailable===false)return '<span class="status off">Unavailable</span>'; return '<span class="status">Published</span>'; }

function menuBulkImportPanel() {
  const ar=state.language==='ar';
  const sourceItems=state.items.filter(item=>item.source_batch==='moon-menu-pdf-2026-10');
  const sourceCategories=state.categories.filter(category=>sourceItems.some(item=>item.category_id===category.id));
  const sourcePhotosReady=sourceItems.length===114&&sourceCategories.length===12&&sourceItems.every(item=>Boolean(item.image_url));
  const sourcePublishedCount=sourceItems.filter(item=>item.is_published).length;
  const sourceAlreadyPublished=sourceItems.length===114&&sourcePublishedCount===114;
  return `<section class="admin-card moon-menu-import"><div class="admin-card-head"><div><h2>${ar?'استيراد أصناف القائمة دفعة واحدة':'Bulk import menu items'}</h2><p>${ar?'ارفع ملف CSV واحدًا، ويمكنك إرفاق صور المنتجات بأسمائها الأصلية.':'Upload one CSV and optionally attach matching product images by filename.'}</p></div><span class="status">${ar?'معاينة قبل الاستيراد':'PREVIEW FIRST'}</span></div>
    <div class="moon-import-guide"><strong>${ar?'طريقة العمل':'How it works'}</strong><p>${ar?'ننشئ الأقسام غير الموجودة تلقائيًا. تبقى الأصناف غير منشورة حتى تراجعها وتوافق عليها.':'Missing categories are created automatically. Imported products stay unpublished until you review and approve them.'}</p><small>${ar?'استخدم عمود variants بهذا الشكل: Small:95|Medium:115. وفي image اكتب رابطًا عامًا أو اسم ملف الصورة المرفق.':'Use variants like Small:95|Medium:115. In image, enter a public URL or the exact filename of an attached image.'}</small></div>
    <div class="moon-import-zip-panel">
      <div><strong>${ar?'استيراد الحزمة كاملة بملف واحد':'ONE-CLICK MENU PACKAGE IMPORT'}</strong><p>${ar?'ارفع ملف ZIP الأصلي الذي يحتوي على صور المنتجات وملف CSV والشعار.':'Upload the supplied MOON ZIP containing the CSV, all 114 product photos and the three logo assets.'}</p><small>${ar?'سيتم ربط الصور بالأصناف الموجودة دون تكرار. ستظل المنتجات غير منشورة وسيُحفظ الشعار كمسودة.':'Photos are attached to existing products (no duplicates). Products stay unpublished and logo URLs are saved as a brand draft.'}</small></div>
      <label class="moon-import-zip-file"><span>${ar?'ملف حزمة MOON':'MOON MENU PACKAGE (.ZIP)'}</span><input type="file" accept=".zip,application/zip" data-menu-package-zip></label>
      <button type="button" class="button" data-action="run-menu-zip-import">${ar?'رفع صور القائمة والشعار':'UPLOAD 114 PHOTOS + LOGO'} ↗</button>
      <p id="moon-menu-zip-status" class="error-text" role="status"></p>
    </div>
    <div class="moon-source-publish-card">
      <div><strong>${ar?'نشر قائمة MOON بعد المراجعة':'PUBLISH THE VERIFIED MOON MENU'}</strong><p>${sourceItems.length}/114 ${ar?'منتج من القائمة المصدرية':'source products'} · ${sourceAlreadyPublished?'114/114 source products already published':sourcePhotosReady?'114/114 photos attached · 12 categories ready':'Waiting for all product photos'}.</p><small>${ar?'ينشر هذا الإجراء الأصناف الـ114 من ملف القائمة فقط، ولا ينشر المنتجات التجريبية أو العروض.':'This publishes only the 114 products marked from your supplied menu PDF. It does not publish sample items or offers.'}</small></div>
      <button type="button" class="button" data-action="publish-source-menu" ${sourcePhotosReady&&!sourceAlreadyPublished?'':'disabled'}>${ar?(sourceAlreadyPublished?'القائمة منشورة':'نشر قائمة المنتجات'):(sourceAlreadyPublished?'MOON MENU IS LIVE':'PUBLISH 114 PRODUCTS')} ↗</button>
      <p class="moon-source-publish-note">${sourceAlreadyPublished?'The 114 source products and 12 categories are already live. Use the item editor for any future corrections.':sourcePhotosReady?'Ready for final review. Check bilingual names, EGP prices, photos and size options before publishing.':'Upload the complete ZIP package first. The publish control unlocks only when all 114 records have photos.'}</p>
    </div>
    <div class="moon-import-manual-divider"><span>OR USE THE MANUAL CSV METHOD</span></div>
    <div class="form-grid moon-import-fields">
      <div class="field full"><label>${ar?'ملف القائمة CSV':'MENU CSV FILE'}</label><input type="file" accept=".csv,text/csv" data-menu-import-csv><small>${ar?'يمكنك تنزيل نموذج جاهز ثم تعبئته في Excel أو Google Sheets.':'Download the template, fill it in Excel or Google Sheets, then export as CSV.'}</small></div>
      <div class="field full"><label>${ar?'صور المنتجات (اختياري)':'PRODUCT IMAGES (OPTIONAL)'}</label><input type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" multiple data-menu-import-images><small>${ar?'حد أقصى 8 ميجابايت للصورة. يجب أن يطابق اسم الملف قيمة عمود image.':'JPG, PNG, WebP, GIF or AVIF; maximum 8 MB each. Filenames must match the CSV image column.'}</small></div>
    </div>
    <div class="moon-import-actions"><button type="button" class="button ghost small" data-action="download-menu-template">${ar?'تنزيل نموذج CSV':'DOWNLOAD CSV TEMPLATE'} ↓</button><button type="button" class="button secondary small" data-action="preview-menu-import">${ar?'فحص الملف ومعاينته':'VALIDATE & PREVIEW'} ↗</button></div>
    <div id="moon-menu-import-preview" class="moon-import-preview" aria-live="polite"><p>${ar?'اختر ملف CSV ثم اضغط فحص الملف لمعاينة الأصناف قبل حفظها.':'Choose a CSV file and validate it to preview the products before saving them.'}</p></div>
    <div class="moon-import-publish"><label><input type="checkbox" id="moon-menu-import-publish"> ${ar?'السماح بنشر الأصناف المحددة بعمود published = true':'Allow rows marked published=true in the CSV to publish immediately'}</label><small>${ar?'اتركه غير محدد للاحتفاظ بكل الأصناف كمسودات آمنة.':'Leave unchecked to keep every imported item safely unpublished.'}</small></div>
    <button type="button" class="button" data-action="run-menu-import" id="moon-menu-import-run" disabled>${ar?'استيراد الأصناف':'IMPORT MENU ITEMS'} ↗</button><p id="moon-menu-import-status" class="error-text" role="status"></p>
  </section>`;
}
function adminMenu() {
  const manager=hasPermission('menu.edit');
  const canToggleAvailability=hasPermission('menu.availability');
  const publishedCount=state.items.filter(item=>item.is_published).length;
  const draftCount=state.items.filter(item=>!item.is_published).length;
  const unavailableCount=state.items.filter(item=>item.is_available===false).length;
  const rows=state.items.map(item=>{
    const category=state.categories.find(entry=>entry.id===item.category_id)||state.categories.find(entry=>entry.slug===item.category_slug);
    const searchText=normalizeMenuSearch([item.name,item.name_ar,item.slug,category?.name,category?.name_ar].filter(Boolean).join(' '));
    const price=item.variants?.length?`From ${money(Math.min(...item.variants.map(variant=>Number(variant.price))))}`:money(item.base_price,item.currency);
    const actions=manager
      ?`<button type="button" class="button ghost small" data-action="edit-item" data-id="${esc(item.id)}">EDIT</button> <button type="button" class="confirm-delete" data-action="delete-item" data-id="${esc(item.id)}" aria-label="${esc('Delete '+item.name)}">DELETE</button>`
      :canToggleAvailability
        ?`<button class="button ${item.is_available?'secondary':'small'}" data-action="toggle-availability" data-id="${esc(item.id)}" data-available="${item.is_available!==false?'true':'false'}">${item.is_available!==false?'MARK UNAVAILABLE':'MARK AVAILABLE'}</button>`
        :'<span class="status">VIEW ONLY</span>';
    return `<tr data-menu-row data-published="${item.is_published?'true':'false'}" data-available="${item.is_available!==false?'true':'false'}" data-search="${esc(searchText)}">
      <td><div class="table-product"><span class="table-thumb moon-admin-product-art">${productVisual(item)}</span><span><strong>${esc(localizedContent(item,'name','name_ar'))}</strong><small>${esc(item.slug)}</small></span></div></td>
      <td><span>${esc(localizedContent(category,'name','name_ar')||(state.language==='ar'?'بدون قسم':'Uncategorised'))}</span>${category&&!category.is_published?'<small class="moon-admin-hidden-category">CATEGORY HIDDEN</small>':''}</td>
      <td>${esc(price)}</td><td>${statusLabel(item.is_published,item.is_available)}</td><td>${actions}</td>
    </tr>`;
  }).join('');
  return `<div class="admin-welcome"><div><h1>Menu management</h1><p>${manager?'Add and update products, prices, photos and categories.':'Check the menu and keep availability accurate for the team.'}</p></div>${manager?'<button class="button" data-action="new-item">+ ADD PRODUCT</button>':'<span class="status">Worker controls</span>'}</div>
    <section class="admin-card"><div class="admin-card-head"><div><h2>Product catalogue</h2><p>${state.items.length} products · ${publishedCount} published · ${draftCount} drafts · ${unavailableCount} unavailable</p></div>${manager?'<button class="button ghost small" data-action="add-category">+ CATEGORY</button>':''}</div>
      <div class="moon-admin-menu-toolbar"><div class="admin-tabs"><button class="admin-tab active" type="button" data-action="admin-menu-filter" data-filter="all">All (${state.items.length})</button><button class="admin-tab" type="button" data-action="admin-menu-filter" data-filter="published">Published (${publishedCount})</button><button class="admin-tab" type="button" data-action="admin-menu-filter" data-filter="drafts">Drafts (${draftCount})</button><button class="admin-tab" type="button" data-action="admin-menu-filter" data-filter="unavailable">Unavailable (${unavailableCount})</button></div><label class="moon-admin-menu-search"><span aria-hidden="true">⌕</span><input type="search" id="admin-menu-search" placeholder="Search products or categories…" aria-label="Search menu products" autocomplete="off"></label></div>
      <p class="moon-admin-publish-note">A product appears publicly only when both the product and its category are published.</p>
      <div class="admin-table-wrap moon-admin-menu-table-wrap"><table class="admin-table"><thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Status</th><th>Actions</th></tr></thead><tbody>${rows||'<tr><td colspan="5">No products yet. Add your first product to get started.</td></tr>'}<tr data-menu-empty hidden><td colspan="5">No products match your search or selected filter.</td></tr></tbody></table></div>
    </section>
    ${manager?`<section class="admin-card"><div class="admin-card-head"><div><h2>Categories</h2><p>Public category order controls how customers browse the menu.</p></div></div><div class="admin-list">${state.categories.map(category=>`<div class="admin-list-row">${category.image_url?`<img src="${esc(safeImage(category.image_url))}" alt="" class="table-thumb">`:''}<div style="flex:1"><h3>${esc(localizedContent(category,'name','name_ar'))}</h3><p>/${esc(category.slug)} · ${esc(localizedContent(category,'description','description_ar')||(state.language==='ar'?'لا يوجد وصف':'No description'))} · ${state.items.filter(item=>item.category_id===category.id||item.category_slug===category.slug).length} products</p><span class="status ${category.is_published?'':'draft'}">${category.is_published?'Visible':'Hidden'}</span></div><div class="form-actions" style="margin:0"><button class="button ghost small" data-action="edit-category" data-id="${esc(category.id)}">EDIT</button><button class="confirm-delete" data-action="delete-category" data-id="${esc(category.id)}">DELETE</button></div></div>`).join('')||'<p>No categories yet.</p>'}</div></section>${menuBulkImportPanel()}`:''}`;
}
function filterAdminMenuRows() {
  const table=$('.moon-admin-menu-table-wrap');
  if(!table)return;
  const filter=$('.admin-tabs [data-action="admin-menu-filter"].active')?.dataset.filter||'all';
  const query=normalizeMenuSearch($('#admin-menu-search')?.value||'');
  const rows=$$('tbody [data-menu-row]',table);
  let shown=0;
  rows.forEach(row=>{
    const matchesFilter=filter==='published'?row.dataset.published==='true':
      filter==='drafts'?row.dataset.published==='false':
      filter==='unavailable'?row.dataset.available==='false':true;
    const matchesSearch=!query||String(row.dataset.search||'').includes(query);
    row.hidden=!(matchesFilter&&matchesSearch);
    if(!row.hidden)shown++;
  });
  const empty=table.querySelector('[data-menu-empty]');
  if(empty)empty.hidden=shown>0||rows.length===0;
}
function adminOffers() {
  const offers=state.offers;
  return `<div class="admin-welcome"><div><h1>Offers & promotions</h1><p>Create, schedule, and publish promotions without editing code.</p></div><button class="button" data-action="new-offer">+ CREATE OFFER</button></div><section class="admin-card"><div class="admin-card-head"><div><h2>Promotions</h2><p>Only published, active offers in their schedule appear on the public site.</p></div></div><div class="admin-list">${offers.map(o=>`<div class="admin-list-row"><img src="${esc(safeImage(o.image_url))}" alt="" class="table-thumb"><div style="flex:1"><h3>${esc(localizedContent(o,'title','title_ar'))}</h3><p>${esc(localizedContent(o,'description','description_ar'))} · ${o.offer_price!=null?esc(money(o.offer_price)):esc(o.offer_type)}</p><div style="margin-top:8px">${o.is_published&&o.status==='active'?'<span class="status">Published</span>':'<span class="status draft">Draft / paused</span>'}</div></div><div class="form-actions" style="margin:0"><button class="button ghost small" data-action="edit-offer" data-id="${esc(o.id)}">EDIT</button><button class="confirm-delete" data-action="delete-offer" data-id="${esc(o.id)}">DELETE</button></div></div>`).join('')||'<p>No promotions found. Create an offer to get started.</p>'}</div></section><section class="admin-card"><h2>Publishing rules</h2><p style="font-size:11px;color:#85847b;line-height:1.8">A promotion appears publicly only when it is published, its status is active, and the current time falls between its start and end timestamps. All dates use the selected café timezone for display and scheduling.</p></section>`;
}

function logoStudioMarkup(settings) {
  const light=settings.logoUrl?safeImage(settings.logoUrl):'';
  const dark=settings.logoDarkUrl?safeImage(settings.logoDarkUrl):light;
  return `<input type="hidden" name="logoDarkUrl" value="${esc(settings.logoDarkUrl||'')}">
    <section class="moon-logo-studio" aria-label="Logo theme preview">
      <div class="moon-logo-studio-heading"><div><strong>SMART LOGO STUDIO</strong><small>One upload. Prepared for both MOON themes.</small></div><span class="moon-logo-studio-status" data-logo-status>READY</span></div>
      <label class="moon-logo-remove-option"><input type="checkbox" data-logo-remove-background checked><span><strong>Remove plain background automatically</strong><small>Works best with white, black or other solid backgrounds.</small></span></label>
      <div class="moon-logo-theme-previews">
        <div class="moon-logo-theme-preview is-light"><small>LIGHT THEME</small><div class="moon-logo-canvas" data-logo-preview-light>${light?`<img src="${esc(light)}" alt="Logo preview on light background">`:'<span>MOON LOGO</span>'}</div></div>
        <div class="moon-logo-theme-preview is-dark"><small>DARK THEME</small><div class="moon-logo-canvas" data-logo-preview-dark>${dark?`<img src="${esc(dark)}" alt="Logo preview on dark background">`:'<span>MOON LOGO</span>'}</div></div>
      </div>
      <div class="moon-logo-palette"><span data-logo-accent-swatch style="background:${esc(validColor(settings.accent,'#9b6a46'))}"></span><div><strong>Matched MOON accent</strong><small data-logo-palette-note>Logo colours will be analysed automatically after upload.</small></div><span class="moon-logo-palette-colour" data-logo-accent-label>${esc(validColor(settings.accent,'#9b6a46'))}</span></div>
      <p class="moon-logo-studio-help">The original logo is fitted without cropping. A contrasting light version and favicon are generated automatically. Check both previews, then save a draft or publish.</p>
    </section>`;
}
function loadLogoBitmap(file) {
  if(typeof createImageBitmap==='function')return createImageBitmap(file);
  return new Promise((resolve,reject)=>{
    const url=URL.createObjectURL(file),img=new Image();
    img.onload=()=>{URL.revokeObjectURL(url);resolve(img);};
    img.onerror=()=>{URL.revokeObjectURL(url);reject(new Error('The logo image could not be decoded.'));};
    img.src=url;
  });
}
function logoCanvasBlob(canvas) {
  return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('Could not prepare the logo image.')),'image/png'));
}
function logoCanvasFromFile(file) {
  return loadLogoBitmap(file).then(bitmap=>{
    const scale=Math.min(1,1200/Math.max(bitmap.width,bitmap.height));
    const canvas=document.createElement('canvas');
    canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    if(!ctx)throw new Error('Image processing is not available in this browser.');
    ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
    bitmap.close?.();return canvas;
  });
}
function removePlainLogoBackground(canvas) {
  const ctx=canvas.getContext('2d',{willReadFrequently:true}),w=canvas.width,h=canvas.height;
  const image=ctx.getImageData(0,0,w,h),px=image.data;
  const sample=[];
  const patch=Math.max(2,Math.min(14,Math.floor(Math.min(w,h)*.035)));
  for(const [ox,oy] of [[0,0],[w-patch,0],[0,h-patch],[w-patch,h-patch]]){
    let rr=0,gg=0,bb=0,count=0;
    for(let y=oy;y<Math.min(h,oy+patch);y++)for(let x=ox;x<Math.min(w,ox+patch);x++){
      const i=(y*w+x)*4;if(px[i+3]<220)continue;
      rr+=px[i];gg+=px[i+1];bb+=px[i+2];count++;
    }
    if(count)sample.push([rr/count,gg/count,bb/count]);
  }
  if(sample.length<3)return {removed:false,reason:'Existing transparent background kept.'};
  const mean=[0,1,2].map(k=>sample.reduce((sum,c)=>sum+c[k],0)/sample.length);
  const spread=Math.max(...sample.map(c=>Math.hypot(c[0]-mean[0],c[1]-mean[1],c[2]-mean[2])));
  if(spread>52)return {removed:false,reason:'Background is not a consistent solid colour; original pixels kept.'};
  const threshold=64,hard=27,total=w*h,visited=new Uint8Array(total),queue=new Uint32Array(total);
  let head=0,tail=0,removed=0;
  const add=index=>{if(index>=0&&index<total&&!visited[index]){visited[index]=1;queue[tail++]=index;}};
  for(let x=0;x<w;x++){add(x);add((h-1)*w+x);}
  for(let y=1;y<h-1;y++){add(y*w);add(y*w+w-1);}
  while(head<tail){
    const index=queue[head++],i=index*4;
    if(px[i+3]===0){add(index%w?index-1:-1);add(index%w<w-1?index+1:-1);add(index>=w?index-w:-1);add(index<w*(h-1)?index+w:-1);continue;}
    const distance=Math.hypot(px[i]-mean[0],px[i+1]-mean[1],px[i+2]-mean[2]);
    if(distance>threshold)continue;
    const alpha=distance<=hard?0:Math.round(px[i+3]*(distance-hard)/(threshold-hard));
    if(alpha<px[i+3]){px[i+3]=alpha;removed++;}
    add(index%w?index-1:-1);add(index%w<w-1?index+1:-1);add(index>=w?index-w:-1);add(index<w*(h-1)?index+w:-1);
  }
  ctx.putImageData(image,0,0);
  return {removed:removed>Math.max(10,total*.0002),reason:removed?'Plain edge-connected background removed.':'No removable solid background found.'};
}
function logoAccentFromCanvas(canvas) {
  const ctx=canvas.getContext('2d',{willReadFrequently:true}),{data}=ctx.getImageData(0,0,canvas.width,canvas.height);
  const bins=new Map();
  for(let i=0;i<data.length;i+=16){
    if(data[i+3]<150)continue;
    const r=data[i],g=data[i+1],b=data[i+2],max=Math.max(r,g,b),min=Math.min(r,g,b);
    if((max-min)/Math.max(1,max)<.2||max<45||max>247)continue;
    const key=[r>>5,g>>5,b>>5].join(',');
    const entry=bins.get(key)||{r:0,g:0,b:0,count:0};entry.r+=r;entry.g+=g;entry.b+=b;entry.count++;bins.set(key,entry);
  }
  const winner=[...bins.values()].sort((a,b)=>b.count-a.count)[0];
  if(!winner)return '#9b6a46';
  let color=[winner.r,winner.g,winner.b].map(v=>Math.round(v/winner.count));
  const lum=c=>{const values=c.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;});return .2126*values[0]+.7152*values[1]+.0722*values[2];};
  while((1.05/(lum(color)+.05))<3&&Math.max(...color)>55)color=color.map(v=>Math.round(v*.88));
  return '#'+color.map(v=>v.toString(16).padStart(2,'0')).join('');
}
function createDarkLogoVariant(sourceCanvas) {
  const canvas=document.createElement('canvas');canvas.width=sourceCanvas.width;canvas.height=sourceCanvas.height;
  const ctx=canvas.getContext('2d'),source=sourceCanvas.getContext('2d',{willReadFrequently:true}).getImageData(0,0,sourceCanvas.width,sourceCanvas.height);
  const data=source.data;
  for(let i=0;i<data.length;i+=4){if(data[i+3]){data[i]=247;data[i+1]=243;data[i+2]=235;}}
  ctx.putImageData(source,0,0);return canvas;
}
function createLogoFavicon(sourceCanvas,accent) {
  const size=128,canvas=document.createElement('canvas');canvas.width=size;canvas.height=size;
  const ctx=canvas.getContext('2d');ctx.fillStyle=accent;ctx.fillRect(0,0,size,size);
  const pad=17,scale=Math.min((size-pad*2)/sourceCanvas.width,(size-pad*2)/sourceCanvas.height);
  const w=sourceCanvas.width*scale,h=sourceCanvas.height*scale;
  ctx.drawImage(sourceCanvas,(size-w)/2,(size-h)/2,w,h);return canvas;
}
async function storeLogoAsset(blob,fileName) {
  if(blob.size>8*1024*1024)throw new Error('Prepared logo exceeds 8 MB. Please use a smaller source image.');
  const randomId=crypto.randomUUID?crypto.randomUUID():Date.now().toString(36);
  const path=state.session.user.id+'/brand/'+Date.now()+'-'+randomId+'-'+fileName+'.png';
  const {data,error}=await client.storage.from(MOON_MEDIA_BUCKET).upload(path,blob,{cacheControl:'31536000',contentType:'image/png',upsert:false});
  if(error)throw error;
  return client.storage.from(MOON_MEDIA_BUCKET).getPublicUrl(data.path).data.publicUrl;
}
function updateLogoStudio(form,lightUrl,darkUrl,accent,detail) {
  const light=$('[data-logo-preview-light]',form),dark=$('[data-logo-preview-dark]',form);
  if(light)light.innerHTML=lightUrl?`<img src="${esc(lightUrl)}" alt="Logo preview on light background">`:'<span>MOON LOGO</span>';
  if(dark)dark.innerHTML=darkUrl?`<img src="${esc(darkUrl)}" alt="Logo preview on dark background">`:'<span>MOON LOGO</span>';
  const status=$('[data-logo-status]',form);if(status)status.textContent='PREVIEW READY';
  const note=$('[data-logo-palette-note]',form);if(note)note.textContent=detail||'Accent colour detected from the uploaded logo.';
  const swatch=$('[data-logo-accent-swatch]',form);if(swatch)swatch.style.background=accent;
  const label=$('[data-logo-accent-label]',form);if(label)label.textContent=accent;
}
function settingsFields(settings, group) {
  const input=(name,label,placeholder="",type="text",hint="",cls="") =>
    "<div class=\"field "+cls+"\"><label for=\"setting-"+esc(name)+"\">"+esc(label)+"</label><input id=\"setting-"+esc(name)+"\" name=\""+esc(name)+"\" type=\""+esc(type)+"\""+(name==="mapLatitude"?" min=\"-90\" max=\"90\" step=\"any\"":name==="mapLongitude"?" min=\"-180\" max=\"180\" step=\"any\"":"")+" value=\""+esc(settings[name]??"")+"\" placeholder=\""+esc(placeholder)+"\">"+(hint?"<small>"+esc(hint)+"</small>":"")+"</div>";
  const area=(name,label,placeholder="",cls="full") =>
    "<div class=\"field "+cls+"\"><label for=\"setting-"+esc(name)+"\">"+esc(label)+"</label><textarea id=\"setting-"+esc(name)+"\" name=\""+esc(name)+"\" placeholder=\""+esc(placeholder)+"\">"+esc(settings[name]??"")+"</textarea></div>";
  const img=(name,label,hint="Upload an image or paste a public image URL.")=>imageField(name,label,settings[name],hint);
  if(group==="branding") return "<div class=\"form-grid\">"+
    input("brandName","CAFÉ NAME","MOON")+input("tagline","SHORT BRAND LINE","CAFÉ · COFFEE · SLOW MOMENTS")+input("taglineAr","BRAND LINE · ARABIC","قهوة ولحظات هادئة")+
    img("logoUrl","LOGO IMAGE","Upload once: MOON creates transparent, light/dark and favicon versions.")+img("faviconUrl","FAVICON IMAGE","Automatically prepared from your logo; you can still replace it.")+
    logoStudioMarkup(settings)+
    input("accent","ACCENT COLOR","#9b6a46","color")+input("ink","PRIMARY TEXT COLOR","#20211f","color")+input("paper","PAGE BACKGROUND","#f6f3ed","color")+
    input("currency","CURRENCY CODE","EGP","text","Use a valid three-letter currency code.")+input("locale","NUMBER / DATE LOCALE","en-EG","text","Examples: en-EG or ar-EG")+
    "</div><div class=\"settings-preview\"><span class=\"preview-dot\"></span><div><strong>"+esc(settings.brandName||"MOON")+"</strong><div style=\"font-size:10px;color:#77766d\">Shared branding and colors used across the site.</div></div></div>";
  return "<div class=\"form-grid\">"+
    input("heroTitle","HOMEPAGE HEADLINE","A little slower. A little better.","text","","full")+input("heroTitleAr","HOMEPAGE HEADLINE · ARABIC","على مهل… بمذاق أفضل","text","","full")+area("heroDescription","HOMEPAGE INTRODUCTION","Your opening message.")+area("heroDescriptionAr","HOMEPAGE INTRODUCTION · ARABIC","المقدمة باللغة العربية")+
    img("heroImage","HOMEPAGE HERO IMAGE")+input("heroNote","HERO SMALL NOTE","A short supporting line.")+input("heroNoteAr","HERO SMALL NOTE · ARABIC")+
    input("heroCaptionTitle","HERO IMAGE CAPTION","Stay for the moment.")+input("heroCaptionTitleAr","HERO IMAGE CAPTION · ARABIC")+input("heroCaptionSub","HERO CAPTION SMALL LINE","MADE THOUGHTFULLY, ALWAYS")+input("heroCaptionSubAr","HERO CAPTION SMALL LINE · ARABIC")+input("heroStamp","HERO STAMP","MOON")+
    input("introOne","HOMEPAGE FEATURE 1","First small feature")+input("introOneAr","HOMEPAGE FEATURE 1 · ARABIC")+input("introTwo","HOMEPAGE FEATURE 2","Second small feature")+input("introTwoAr","HOMEPAGE FEATURE 2 · ARABIC")+input("introThree","HOMEPAGE FEATURE 3","Third small feature")+input("introThreeAr","HOMEPAGE FEATURE 3 · ARABIC")+
    input("homeMenuEyebrow","HOMEPAGE MENU SMALL HEADING")+area("homeMenuTitle","HOMEPAGE MENU HEADING","New line creates a line break")+area("homeMenuTitleAr","HOMEPAGE MENU HEADING · ARABIC")+area("homeMenuDescription","HOMEPAGE MENU DESCRIPTION")+area("homeMenuDescriptionAr","HOMEPAGE MENU DESCRIPTION · ARABIC")+
    
    input("homeVisitEyebrow","HOMEPAGE VISIT LABEL")+input("homeVisitEyebrowAr","HOMEPAGE VISIT LABEL · ARABIC")+area("homeVisitTitle","HOMEPAGE VISIT HEADING")+area("homeVisitTitleAr","HOMEPAGE VISIT HEADING · ARABIC")+img("visitImage","HOMEPAGE VISIT IMAGE")+
    input("menuPageEyebrow","MENU PAGE SMALL HEADING")+input("menuPageEyebrowAr","MENU PAGE SMALL HEADING · ARABIC")+area("menuPageTitle","MENU PAGE TITLE")+area("menuPageTitleAr","MENU PAGE TITLE · ARABIC")+area("menuPageIntro","MENU PAGE INTRODUCTION")+area("menuPageIntroAr","MENU PAGE INTRODUCTION · ARABIC")+
    input("offersPageEyebrow","OFFERS PAGE SMALL HEADING")+input("offersPageEyebrowAr","OFFERS PAGE SMALL HEADING · ARABIC")+area("offersPageTitle","OFFERS PAGE TITLE")+area("offersPageTitleAr","OFFERS PAGE TITLE · ARABIC")+area("offersPageIntro","OFFERS PAGE INTRODUCTION")+area("offersPageIntroAr","OFFERS PAGE INTRODUCTION · ARABIC")+
    input("aboutPageEyebrow","ABOUT PAGE SMALL HEADING")+input("aboutPageEyebrowAr","ABOUT PAGE SMALL HEADING · ARABIC")+area("aboutPageTitle","ABOUT PAGE TITLE")+area("aboutPageTitleAr","ABOUT PAGE TITLE · ARABIC")+img("aboutPageImage","ABOUT PAGE IMAGE")+area("aboutPageBody","ABOUT PAGE INTRODUCTION")+area("aboutPageBodyAr","ABOUT PAGE INTRODUCTION · ARABIC")+area("aboutPageSecondParagraph","ABOUT PAGE SECOND PARAGRAPH")+area("aboutPageSecondParagraphAr","ABOUT PAGE SECOND PARAGRAPH · ARABIC")+area("aboutPageQuote","ABOUT PAGE QUOTE")+area("aboutPageQuoteAr","ABOUT PAGE QUOTE · ARABIC")+
    input("visitPageEyebrow","VISIT PAGE SMALL HEADING")+input("visitPageEyebrowAr","VISIT PAGE SMALL HEADING · ARABIC")+area("visitPageTitle","VISIT PAGE TITLE")+area("visitPageTitleAr","VISIT PAGE TITLE · ARABIC")+area("visitPageIntro","VISIT PAGE INTRODUCTION")+area("visitPageIntroAr","VISIT PAGE INTRODUCTION · ARABIC")+area("visitSectionTitle","VISIT DETAILS HEADING")+area("visitSectionTitleAr","VISIT DETAILS HEADING · ARABIC")+img("visitPageImage","VISIT PAGE IMAGE")+
    input("address","CAFÉ ADDRESS","Street, area, city")+input("addressAr","CAFÉ ADDRESS · ARABIC","العنوان بالعربية")+
    input("mapSearch","GOOGLE MAPS SEARCH OVERRIDE","Exact café place name or full address","text","Optional. This replaces the address only for the map search. Leave blank to use the café address.","full")+
    input("mapLatitude","MAP PIN LATITUDE","e.g. 30.123456","number","Optional exact pin. Copy the latitude from Google Maps; enter longitude below.")+
    input("mapLongitude","MAP PIN LONGITUDE","e.g. 31.123456","number","Use both coordinates together. They take priority over the address and search override.")+
    input("openingHours","OPENING HOURS","Days and hours")+input("openingHoursAr","OPENING HOURS · ARABIC","مواعيد العمل بالعربية")+input("phone","PHONE NUMBER","+20…","tel")+
    input("whatsapp","WHATSAPP NUMBER","International digits, no spaces")+input("website","CAFÉ WEBSITE","https://…","url")+input("instagram","INSTAGRAM URL","https://instagram.com/…","url")+
    input("facebook","FACEBOOK PAGE","https://facebook.com/…","url")+input("messenger","MESSENGER LINK","https://m.me/…","url")+
    input("tiktok","TIKTOK URL","https://tiktok.com/@…","url")+input("youtube","YOUTUBE CHANNEL","https://youtube.com/@…","url")+
    input("snapchat","SNAPCHAT PROFILE","https://snapchat.com/add/…","url")+input("xSocial","X / TWITTER URL","https://x.com/…","url")+
    input("contactEmail","CONTACT EMAIL","hello@…","email")+
    input("footerKicker","FOOTER CLOSING LINE","COFFEE · COMPANY · SLOW MOMENTS","text","","full")+area("footerKickerAr","FOOTER CLOSING LINE · ARABIC")+input("tourVersion","TOUR VERSION","1","number","Increase to show the tour again to returning visitors.")+
    "</div>";
}

function adminSettings(group='branding') {
  const settings=state.draftSettings||state.settings; const branding=group==='branding';
  return `<div class="admin-welcome"><div><h1>${branding?'Brand & appearance':'Pages & content'}</h1><p>${branding?'Make your brand consistent across every public page.':'Edit the homepage, café story, and contact details in one place.'}</p></div><a class="button secondary" href="${branding?'/':'/about'}" data-link target="_blank" rel="noopener noreferrer">PREVIEW SITE ↗</a></div><section class="admin-card"><div class="admin-card-head"><div><h2>${branding?'Global brand settings':'Public content and café details'}</h2><p>Save a draft for review, then publish to update the public website globally.</p></div><span class="status draft">Draft editor</span></div><form id="settings-form">${branding?`<div class="field full"><label>CHRISTMAS THEME · ثيم الكريسماس (press Publish)</label><select name="christmas"><option value="off">Off</option><option value="on" ${settings.christmas==='on'?'selected':''}>On</option></select></div>`:''}${settingsFields(settings,group)}<div class="form-actions"><button type="submit" class="button secondary" name="intent" value="draft">SAVE DRAFT</button><button type="submit" class="button" name="intent" value="publish">SAVE & PUBLISH <span>↗</span></button></div><p class="error-text" id="settings-feedback" role="status"></p></form></section><section class="admin-card"><h2>How publishing works</h2><p style="font-size:11px;color:#85847b;line-height:1.8">Draft values stay private in the admin. Publishing replaces the shared public settings record and refreshes the public pages. No redeployment is needed for content changes.</p></section>`;
}
function adminTour() {
  return `<div class="admin-welcome"><div><h1>First-visit tour</h1><p>Make the introduction helpful, short, and easy to skip.</p></div></div><section class="admin-card"><div class="admin-card-head"><div><h2>Tour settings</h2><p>The tour preference is stored in the global brand settings.</p></div></div><form id="tour-settings-form"><label class="toggle-field"><input type="checkbox" name="tourEnabled" ${state.draftSettings.tourEnabled!==false?'checked':''}><span><strong>Enable first-visit tour</strong><small>Visitors can skip it and replay it from the public help control.</small></span></label><div class="field" style="max-width:220px;margin-top:18px"><label for="tourVersionInput">TOUR VERSION</label><input id="tourVersionInput" type="number" min="1" name="tourVersion" value="${esc(state.draftSettings.tourVersion||1)}"><small>Increment for a substantially changed tour.</small></div><div class="form-actions"><button class="button" type="submit">SAVE TOUR SETTINGS</button></div></form></section><section class="admin-card"><div class="admin-card-head"><div><h2>Tour steps</h2><p>Each step has a short title and a single helpful explanation.</p></div></div><div class="admin-list">${state.tourSteps.map((step,index)=>`<form class="tour-step-form admin-list-row" data-step-id="${esc(step.id)}" style="display:block"><div class="form-grid"><div class="field"><label>STEP ${index+1} TITLE</label><input name="title" value="${esc(step.title)}" required></div><div class="field"><label>STEP TITLE · ARABIC</label><input name="title_ar" dir="rtl" lang="ar" value="${esc(step.title_ar||'')}"></div><div class="field"><label>ICON / SYMBOL</label><input name="icon" value="${esc(step.icon||'✦')}" maxlength="6"></div><div class="field full"><label>HIGHLIGHT TARGET (CSS SELECTOR)</label><input name="target_selector" value="${esc(step.target_selector||'')}" placeholder=".home-hero"><small>Examples: .home-hero, .moon-book-chapters, .offer-grid, .visit-band. Leave blank to use the suggested target.</small></div><div class="field full"><label>DESCRIPTION</label><textarea name="body" required>${esc(step.body)}</textarea></div><div class="field full"><label>STEP DESCRIPTION · ARABIC</label><textarea name="body_ar" dir="rtl" lang="ar">${esc(step.body_ar||'')}</textarea></div></div><div class="form-actions"><button class="button secondary small" type="submit">SAVE STEP</button></div></form>`).join('')}</div></section>`;
}

async function loadAdminInsights(force=false) {
  if(!client||!hasAnyPermission(['analytics.view','reviews.moderate'])||state.insightsLoading)return;
  if(state.insightsLoaded&&!force&&state.adminSection!=='insights')return;
  state.insightsLoading=true;
  try{
    const since=new Date(Date.now()-30*24*60*60*1000).toISOString();
    const [eventsResult,reviewsResult]=await Promise.all([
      hasPermission('analytics.view')
        ? client.from('site_analytics_events').select('event_type,page_path,menu_item_id,session_id,created_at').gte('created_at',since).order('created_at',{ascending:false}).limit(5000)
        : Promise.resolve({data:[],error:null}),
      hasPermission('reviews.moderate')
        ? client.from('customer_reviews').select('id,display_name,rating,message,locale,status,created_at').order('created_at',{ascending:false}).limit(300)
        : Promise.resolve({data:[],error:null})
    ]);
    if(eventsResult.error)throw eventsResult.error;
    if(reviewsResult.error)throw reviewsResult.error;
    state.analyticsEvents=eventsResult.data||[];
    state.adminReviews=reviewsResult.data||[];
    state.insightsLoaded=true;
  }catch(error){
    toast('Insights could not be refreshed: '+(error.message||'unknown error'),'error');
  }finally{state.insightsLoading=false;}
}
function adminInsights() {
  const events=state.analyticsEvents||[];
  const reviews=state.adminReviews||[];
  const views=events.filter(event=>event.event_type==='page_view');
  const menuViews=views.filter(event=>event.page_path==='/menu').length;
  const itemViews=events.filter(event=>event.event_type==='product_view');
  const uniqueSessions=new Set(views.map(event=>event.session_id)).size;
  const approved=reviews.filter(review=>review.status==='approved');
  const pending=reviews.filter(review=>review.status==='pending');
  const average=approved.length?approved.reduce((sum,review)=>sum+Number(review.rating),0)/approved.length:0;
  const itemViewsById=new Map();
  itemViews.forEach(event=>itemViewsById.set(event.menu_item_id,(itemViewsById.get(event.menu_item_id)||0)+1));
  const viewedItems=[...itemViewsById.entries()].map(([id,count])=>({item:state.items.find(item=>item.id===id),count})).filter(row=>row.item).sort((a,b)=>b.count-a.count).slice(0,5);
  const bestSellers=state.items.slice().sort((a,b)=>(Number(b.sales_count)||0)-(Number(a.sales_count)||0)).filter(item=>Number(item.sales_count)>0).slice(0,5);
  const today=new Date();const days=[];
  for(let offset=6;offset>=0;offset--){
    const day=new Date(today.getFullYear(),today.getMonth(),today.getDate()-offset);
    const key=day.toLocaleDateString('en-CA');
    days.push({key,label:new Intl.DateTimeFormat(state.language==='ar'?'ar-EG':'en-EG',{weekday:'short'}).format(day),
      count:views.filter(event=>new Date(event.created_at).toLocaleDateString('en-CA')===key).length});
  }
  const maxDaily=Math.max(1,...days.map(day=>day.count));
  const reviewRows=reviews.slice(0,30).map(review=>`<tr><td><strong>${esc(review.display_name||'MOON Guest')}</strong><small>${esc(review.message||'—')}</small></td><td><span class="moon-review-stars">${'★'.repeat(Number(review.rating))}${'☆'.repeat(5-Number(review.rating))}</span></td><td><span class="status ${review.status==='approved'?'':'draft'}">${esc(review.status)}</span></td><td>${esc(new Intl.DateTimeFormat(state.language==='ar'?'ar-EG':'en-EG',{dateStyle:'medium'}).format(new Date(review.created_at)))}</td><td>${review.status==='pending'?`<button class="button ghost small" data-action="review-approve" data-id="${esc(review.id)}">APPROVE</button> <button class="confirm-delete" data-action="review-hide" data-id="${esc(review.id)}">HIDE</button>`:review.status==='approved'?'<span class="status">Public</span>':'<span class="status off">Hidden</span>'}</td></tr>`).join('');
  return `<div class="admin-welcome"><div><h1>Insights & reviews</h1><p>Understand visits and menu interest; manage customer feedback and recorded sales.</p></div><button type="button" class="button secondary small" data-action="refresh-insights">${state.insightsLoading?'REFRESHING…':'REFRESH INSIGHTS ↻'}</button></div>
    <div class="admin-insights-period"><span>LAST 30 DAYS</span><small>${events.length} recorded events · anonymous session counts · no personal visitor profiles</small></div>
    <section class="admin-metrics moon-insight-metrics">
      <article class="metric-card"><div class="metric-head"><span>Website visits</span><span class="metric-icon">↗</span></div><div class="metric-value">${views.length.toLocaleString()}</div><div class="metric-caption">${uniqueSessions.toLocaleString()} distinct anonymous browsers</div></article>
      <article class="metric-card"><div class="metric-head"><span>Menu views</span><span class="metric-icon">☰</span></div><div class="metric-value">${menuViews.toLocaleString()}</div><div class="metric-caption">Visits to the menu route</div></article>
      <article class="metric-card"><div class="metric-head"><span>Product interest</span><span class="metric-icon">◐</span></div><div class="metric-value">${itemViews.length.toLocaleString()}</div><div class="metric-caption">Product detail opens, not purchases</div></article>
      <article class="metric-card"><div class="metric-head"><span>Guest rating</span><span class="metric-icon">★</span></div><div class="metric-value">${average?average.toFixed(1):'—'}<small class="metric-denom"> / 5</small></div><div class="metric-caption">${approved.length} approved reviews</div></article>
      <article class="metric-card"><div class="metric-head"><span>Reviews waiting</span><span class="metric-icon">✉</span></div><div class="metric-value">${pending.length}</div><div class="metric-caption">Awaiting owner or manager approval</div></article>
      <article class="metric-card"><div class="metric-head"><span>Recorded sales</span><span class="metric-icon">▤</span></div><div class="metric-value">${state.items.reduce((sum,item)=>sum+(Number(item.sales_count)||0),0).toLocaleString()}</div><div class="metric-caption">Staff-entered tally / imported POS totals</div></article>
    </section>
    <section class="admin-card"><div class="admin-card-head"><div><h2>Daily visits</h2><p>Website page views by day over the last week.</p></div></div><div class="moon-insights-bars">${days.map(day=>`<div class="moon-insight-bar"><strong>${day.count}</strong><span><i style="height:${Math.max(day.count?8:2,day.count/maxDaily*100)}%"></i></span><small>${esc(day.label)}</small></div>`).join('')}</div></section>
    <div class="moon-insights-columns"><section class="admin-card"><div class="admin-card-head"><div><h2>Most viewed products</h2><p>Product detail opens, not sales.</p></div></div>${viewedItems.length?`<div class="admin-list">${viewedItems.map(row=>`<div class="admin-list-row"><div style="flex:1"><h3>${esc(localizedContent(row.item,'name','name_ar'))}</h3><p>${row.count} detail views</p></div><span class="status">${row.count}</span></div>`).join('')}</div>`:'<p class="moon-insight-empty">Product interest appears here as visitors open item details.</p>'}</section>
    <section class="admin-card"><div class="admin-card-head"><div><h2>Best sellers</h2><p>Based on recorded sales counts—not visitor interest.</p></div></div>${bestSellers.length?`<div class="admin-list">${bestSellers.map((item,index)=>`<div class="admin-list-row"><span class="moon-insight-rank">${index+1}</span><div style="flex:1"><h3>${esc(localizedContent(item,'name','name_ar'))}</h3><p>${esc(localizedContent(state.categories.find(category=>category.id===item.category_id),'name','name_ar'))}</p></div><strong>${Number(item.sales_count).toLocaleString()}</strong></div>`).join('')}</div>`:'<p class="moon-insight-empty">Add real sales totals in each product editor or include sales_count in a POS CSV import.</p>'}</section></div>
    <section class="admin-card"><div class="admin-card-head"><div><h2>Customer reviews</h2><p>Only approved reviews appear on the public Reviews page.</p></div><span class="status draft">${pending.length} pending</span></div><div class="admin-table-wrap"><table class="admin-table moon-review-admin-table"><thead><tr><th>Guest</th><th>Rating</th><th>Status</th><th>Date</th><th>Moderation</th></tr></thead><tbody>${reviewRows||'<tr><td colspan="5">No reviews yet.</td></tr>'}</tbody></table></div></section>`;
}
async function moderateReview(id,status) {
  if(!hasPermission('reviews.moderate')||!['approved','hidden'].includes(status))throw new Error('You cannot moderate this review.');
  const {error}=await client.from('customer_reviews').update({status,updated_at:new Date().toISOString()}).eq('id',id);
  if(error)throw error;
  await audit('moderate','customer_review',id,'Set review status to '+status);
  state.insightsLoaded=false;
  await loadAdminInsights(true);
  if(status==='approved')await loadContent({silent:true});
  renderPreservingViewport();
  toast(status==='approved'?'Review approved and published.':'Review hidden from the public page.');
}
function adminAccess() {
  const owner=state.profile.role==='owner';
  const assignable=state.staffRoles.filter(role=>role.is_active&&role.slug!=='owner'&&Number(role.rank)<roleRank());
  const customRoles=state.staffRoles.filter(role=>!role.is_system);
  const inviteCard=hasPermission('staff.invite')?`<section class="admin-card"><div class="admin-card-head"><div><h2>Invite a team member</h2><p>Supabase sends a secure invitation link to their email address.</p></div></div><form id="staff-invite-form"><div class="form-grid"><div class="field"><label>TEAM MEMBER EMAIL</label><input name="email" type="email" autocomplete="email" required placeholder="name@example.com"></div><div class="field"><label>DISPLAY NAME</label><input name="display_name" maxlength="80" placeholder="Team member name"></div><div class="field"><label>ACCESS RANK</label><select name="role" required>${assignable.map(role=>`<option value="${esc(role.slug)}">${esc(role.label)}</option>`).join('')}</select><small>Only active ranks below your own can be assigned.</small></div></div><div class="form-actions"><button class="button" type="submit">SEND INVITATION ↗</button></div><p class="error-text" id="staff-invite-feedback" role="status"></p></form></section>`:'';
  const roleEditor=owner?`<section class="admin-card"><div class="admin-card-head"><div><h2>Create a custom rank</h2><p>Choose its name, hierarchy order and exact capabilities.</p></div><span class="status">Owner only</span></div><form class="staff-role-create-form"><div class="form-grid"><div class="field"><label>RANK NAME</label><input name="label" required maxlength="40" placeholder="e.g. Content curator"></div><div class="field"><label>RANK ID (OPTIONAL)</label><input name="slug" maxlength="40" placeholder="content-curator"></div><div class="field"><label>HIERARCHY ORDER</label><input name="rank" type="number" min="10" max="998" value="200" required><small>Higher rank can manage only people below it. Owner is reserved.</small></div></div><h3 class="moon-permission-title">Permissions</h3><div class="moon-permission-grid">${staffPermissionChoices()}</div><div class="form-actions"><button type="submit" class="button">CREATE CUSTOM RANK ↗</button></div></form></section>`:'';
  const roleCards=owner?`<section class="admin-card"><div class="admin-card-head"><div><h2>Custom ranks</h2><p>Built-in Owner, Manager and Worker ranks are protected.</p></div></div><div class="moon-role-editor-list">${customRoles.map(role=>`<form class="moon-role-edit-form staff-role-edit-form" data-slug="${esc(role.slug)}"><div class="moon-role-editor-head"><strong>${esc(role.label)}</strong><span class="moon-rank-pill">${esc(role.slug)} · ${role.rank}</span><button type="button" class="confirm-delete" data-action="delete-staff-role" data-slug="${esc(role.slug)}">DELETE</button></div><div class="form-grid"><div class="field"><label>DISPLAY NAME</label><input name="label" value="${esc(role.label)}" maxlength="40" required></div><div class="field"><label>HIERARCHY ORDER</label><input name="rank" type="number" min="10" max="998" value="${esc(role.rank)}" required></div></div><div class="moon-permission-grid">${staffPermissionChoices(role.permissions||[])}</div><div class="form-actions"><button type="submit" class="button secondary small">SAVE PERMISSIONS</button></div></form>`).join('')||'<p class="moon-permission-empty">No custom ranks yet. Create one above.</p>'}</div></section>`:'';
  return `<div class="admin-welcome"><div><h1>Team & permissions</h1><p>Build the MOON team around clear, least-privilege access.</p></div><span class="status">Owner → Custom ranks → Team</span></div>${roleEditor}${inviteCard}<section class="admin-card"><div class="admin-card-head"><div><h2>MOON team</h2><p>Higher ranks manage only staff below them. Paused accounts cannot sign in.</p></div><button class="button ghost small" data-action="reload-team">REFRESH TEAM</button></div><div id="profiles-list"><div class="admin-page-loading">Loading team members…</div></div></section>${roleCards}<section class="admin-card"><div class="admin-card-head"><div><h2>Recent activity</h2><p>Important staff and content changes made in MOON Control.</p></div><button class="button ghost small" data-action="reload-audit">REFRESH ACTIVITY</button></div><div id="audit-list"><div class="admin-page-loading">Loading activity…</div></div></section>`;
}

function eventStartLabel(event) {
  const date=new Date(event.starts_at);
  if(Number.isNaN(date.getTime()))return '';
  const options={weekday:'long',day:'numeric',month:'long',year:'numeric',hour:'numeric',minute:'2-digit',timeZone:event.timezone||'Africa/Cairo'};
  try{return new Intl.DateTimeFormat(state.language==='ar'?'ar-EG':'en-EG',options).format(date);}
  catch{return new Intl.DateTimeFormat(state.language==='ar'?'ar-EG':'en-EG',{...options,timeZone:'Africa/Cairo'}).format(date);}
}
function eventStatusLabel(event) {
  const labels=state.language==='ar'?{live:'مباشر الآن',completed:'انتهى',cancelled:'ملغي',scheduled:'قادم'}:{live:'LIVE NOW',completed:'COMPLETED',cancelled:'CANCELLED',scheduled:'UPCOMING'};
  if(event.status==='scheduled'&&Date.parse(event.starts_at)<Date.now())return labels.completed;
  if(event.status==='live')return labels.live;
  if(event.status==='completed')return labels.completed;
  if(event.status==='cancelled')return labels.cancelled;
  return labels.scheduled;
}

const PREDICT_TAG=/\s*\[predict\](\S+)\s*$/;
const predictLink=event=>{const url=String(event.description||'').match(PREDICT_TAG)?.[1]||'';return /^https:\/\/([a-z0-9-]+\.)*(facebook\.com|fb\.com|fb\.watch|fb\.me)\//i.test(url)?url:'';};
const eventText=value=>String(value||'').replace(PREDICT_TAG,'');
function eventCountdown(event,ar){
  const ms=Date.parse(event.starts_at)-Date.now();if(event.status!=='scheduled'||ms<=0)return '';
  const d=Math.floor(ms/864e5),h=Math.floor(ms/36e5)%24,m=Math.floor(ms/6e4)%60;
  return '<div class="ev-count">'+(ar?'يبدأ خلال ':'Kicks off in ')+'<b>'+(d?d+(ar?' يوم ':'d '):'')+h+(ar?' س ':'h ')+(d?'':m+(ar?' د':'m'))+'</b></div>';
}
function eventsPage() {
  const ar=state.language==='ar';
  const events=(state.events||[]).filter(event=>event.is_published===true&&event.status!=='cancelled');
  const live=events.filter(event=>event.status==='live');
  const upcoming=events.filter(event=>event.status==='scheduled'&&Date.parse(event.starts_at)>=Date.now());
  const finished=events.filter(event=>event.status==='completed'||(event.status==='scheduled'&&Date.parse(event.starts_at)<Date.now()));
  const ordered=[...live,...upcoming,...finished];
  const cards=ordered.map(event=>{
    const title=localizedContent(event,'title','title_ar');
    const description=eventText(localizedContent(event,'description','description_ar'));
    const predict=['scheduled','live'].includes(event.status)&&(event.status==='live'||Date.parse(event.starts_at)>Date.now())?predictLink(event):'';
    const home=localizedContent(event,'home_team','home_team_ar');
    const away=localizedContent(event,'away_team','away_team_ar');
    const isMatch=event.event_type==='match';
    const homeLogo=event.home_logo_url?safeImage(event.home_logo_url):'';
    const awayLogo=event.away_logo_url?safeImage(event.away_logo_url):'';
    const top='<div class="moon-event-card-top"><span class="moon-event-status">'+esc(eventStatusLabel(event))+'</span><span>'+esc(isMatch?(ar?'مباراة':'MATCH NIGHT'):(ar?'فعالية':'SPECIAL EVENT'))+'</span></div>';
    const matchup=isMatch
      ? '<div class="moon-event-matchup"><div class="moon-event-team">'+(homeLogo?'<img loading="lazy" src="'+esc(homeLogo)+'" alt="">':'<span class="moon-event-logo-fallback">'+esc(home.slice(0,1))+'</span>')+'<strong>'+esc(home)+'</strong></div><span class="moon-event-vs">VS</span><div class="moon-event-team">'+(awayLogo?'<img loading="lazy" src="'+esc(awayLogo)+'" alt="">':'<span class="moon-event-logo-fallback">'+esc(away.slice(0,1))+'</span>')+'<strong>'+esc(away)+'</strong></div></div>'
      : '<div class="moon-event-art">'+(event.poster_url?'<img loading="lazy" src="'+esc(safeImage(event.poster_url))+'" alt="">':'<span>✳</span>')+'</div>';
    const meta='<div class="moon-event-meta"><span>◷ '+esc(eventStartLabel(event))+'</span>'+(event.location?'<span>⌖ '+esc(event.location)+'</span>':'')+'</div>';
    const art=isMatch&&event.poster_url?safeImage(event.poster_url):'';
    return '<article class="moon-event-card '+(isMatch?'is-match ':'')+(event.status==='live'?'is-live':'')+'">'+(art?'<img class="ev-bg" loading="lazy" alt="" src="'+esc(art)+'">':'')+top+matchup+eventCountdown(event,ar)+'<div class="moon-event-copy"><h3>'+esc(title)+'</h3><p>'+esc(description)+'</p>'+meta+(predict?'<a class="ev-predict" target="_blank" rel="noopener noreferrer" href="'+esc(predict)+'">'+(ar?'توقّع الآن':'Predict now')+' <span aria-hidden="true">↗</span></a>':'')+'</div></article>';
  }).join('');
  const empty='<div class="moon-events-empty"><span>◷</span><h3>'+(ar?'لا توجد فعاليات معلنة حاليًا':'Nothing on the calendar just yet.')+'</h3><p>'+(ar?'تابعنا قريبًا لمعرفة الفعاليات والمباريات القادمة.':'We will share upcoming match nights and special café events here.')+'</p></div>';
  return header('events')+sampleNotice()+'<main class="moon-events-page"><section class="moon-events-hero"><span class="eyebrow">'+(ar?'لحظات MOON القادمة':'MORE THAN A COFFEE BREAK')+'</span><h1 class="serif">'+(ar?'ليلتك لها موعد.':'Make a night of it.')+'</h1><p>'+(ar?'تابع المباريات والفعاليات الخاصة القادمة في MOON.':'Match nights, special screenings and little moments worth sharing — all happening at MOON.')+'</p></section><section class="moon-events-list-section"><div class="moon-events-section-head"><div><span class="eyebrow">'+(ar?'على جدولنا':'ON THE CALENDAR')+'</span><h2 class="serif">'+(ar?'الفعاليات والمباريات':'Events & match nights')+'</h2></div><span>'+new Intl.NumberFormat(ar?'ar-EG':'en-EG').format(ordered.length)+' '+(ar?'فعاليات':'EVENTS')+'</span></div>'+(cards?'<div class="moon-event-grid">'+cards+'</div>':empty)+'</section></main>'+footer();
}
function adminEvents() {
  const events=state.events||[];
  const canEdit=hasPermission('events.edit');
  return '<div class="admin-welcome"><div><span class="eyebrow">MOON COMMUNITY</span><h1>Events & match nights</h1><p>Schedule fixtures, screenings and special café events in English and Arabic.</p></div>'+(canEdit?'<button class="button" data-action="new-event">+ CREATE EVENT</button>':'')+'</div><section class="admin-card"><div class="admin-card-head"><div><h2>Event calendar</h2><p>'+events.length+' events · Published events appear in the public Events page.</p></div></div><div class="admin-list">'+events.map(event=>'<div class="admin-list-row"><div class="moon-admin-event-date"><strong>'+esc(new Date(event.starts_at).toLocaleDateString('en-EG',{day:'2-digit',month:'short'}))+'</strong><small>'+esc(new Date(event.starts_at).toLocaleTimeString('en-EG',{hour:'numeric',minute:'2-digit'}))+'</small></div><div class="moon-admin-event-info"><h3>'+esc(localizedContent(event,'title','title_ar'))+'</h3><p>'+esc(event.event_type==='match'?(event.home_team+' vs '+event.away_team):event.event_type)+' · '+esc(eventStatusLabel(event))+'</p><small>'+(event.is_published?'<span class="status">Published</span>':'<span class="status draft">Draft</span>')+'</small></div>'+(canEdit?'<div class="form-actions"><button class="button ghost small" data-action="edit-event" data-id="'+esc(event.id)+'">EDIT</button><button class="confirm-delete" data-action="delete-event" data-id="'+esc(event.id)+'">DELETE</button></div>':'')+'</div>').join('')||'<p>No events yet. Create your first match night or special café event.</p>'+'</div></section>';
}
function renderEventForm(event) {
  const e={title:'',title_ar:'',description:'',description_ar:'',event_type:'match',home_team:'',home_team_ar:'',away_team:'',away_team_ar:'',home_logo_url:'',away_logo_url:'',poster_url:'',starts_at:'',ends_at:'',timezone:'Africa/Cairo',location:'',status:'scheduled',is_featured:false,is_published:false,...(event||{})};
  const plain=eventText(e.description);
  return '<div class="modal-backdrop" data-action="close-modal"><section class="admin-modal moon-event-editor" role="dialog" aria-modal="true" aria-label="Event editor" data-stop-close><div class="modal-heading"><div><div class="eyebrow">MOON EVENTS</div><h2 class="serif">'+(event?'Edit event':'Create event')+'</h2><p>Schedule the experience. Team logos and all text support Arabic.</p></div><button class="modal-close" data-action="close-modal" aria-label="Close">×</button></div><form id="event-form" data-id="'+esc(e.id||'')+'"><div class="form-grid"><div class="field"><label>EVENT TITLE</label><input name="title" required maxlength="140" value="'+esc(e.title)+'"></div><div class="field"><label>EVENT TITLE · ARABIC</label><input name="title_ar" dir="rtl" lang="ar" value="'+esc(e.title_ar)+'"></div><div class="field"><label>EVENT TYPE</label><select name="event_type">'+[['match','Match'],['screening','Screening'],['special','Special event'],['other','Other']].map(([v,l])=>'<option value="'+v+'" '+(e.event_type===v?'selected':'')+'>'+l+'</option>').join('')+'</select></div><div class="field"><label>STATUS</label><select name="status">'+[['scheduled','Scheduled'],['live','Live now'],['completed','Completed'],['cancelled','Cancelled']].map(([v,l])=>'<option value="'+v+'" '+(e.status===v?'selected':'')+'>'+l+'</option>').join('')+'</select></div><div class="field full"><label>DESCRIPTION</label><textarea name="description" maxlength="2000">'+esc(plain)+'</textarea></div><div class="field full"><label>DESCRIPTION · ARABIC</label><textarea name="description_ar" dir="rtl" lang="ar" maxlength="2000">'+esc(e.description_ar)+'</textarea></div><div class="field"><label>HOME TEAM</label><input name="home_team" value="'+esc(e.home_team)+'"></div><div class="field"><label>HOME TEAM · ARABIC</label><input name="home_team_ar" dir="rtl" lang="ar" value="'+esc(e.home_team_ar)+'"></div><div class="field"><label>AWAY TEAM</label><input name="away_team" value="'+esc(e.away_team)+'"></div><div class="field"><label>AWAY TEAM · ARABIC</label><input name="away_team_ar" dir="rtl" lang="ar" value="'+esc(e.away_team_ar)+'"></div><div class="field"><label>HOME TEAM LOGO URL</label><input name="home_logo_url" type="url" value="'+esc(e.home_logo_url)+'" placeholder="https://…"><label class="ev-upload">⬆ UPLOAD IMAGE<input type="file" accept="image/*" data-image-target="home_logo_url"></label>'+(e.home_logo_url?'<img class="ev-thumb" alt="" src="'+esc(safeImage(e.home_logo_url))+'">':'')+'</div><div class="field"><label>AWAY TEAM LOGO URL</label><input name="away_logo_url" type="url" value="'+esc(e.away_logo_url)+'" placeholder="https://…"><label class="ev-upload">⬆ UPLOAD IMAGE<input type="file" accept="image/*" data-image-target="away_logo_url"></label>'+(e.away_logo_url?'<img class="ev-thumb" alt="" src="'+esc(safeImage(e.away_logo_url))+'">':'')+'</div><div class="field full"><label>CARD BACKGROUND / POSTER</label><input name="poster_url" type="url" value="'+esc(e.poster_url)+'" placeholder="https://…"><label class="ev-upload">⬆ UPLOAD IMAGE<input type="file" accept="image/*" data-image-target="poster_url"></label>'+(e.poster_url?'<img class="ev-thumb" alt="" src="'+esc(safeImage(e.poster_url))+'">':'')+'</div><div class="field full"><label>PREDICT NOW · FACEBOOK POST LINK</label><input name="predict_url" type="url" value="'+esc(predictLink(e))+'" placeholder="https://www.facebook.com/…"></div><div class="field"><label>STARTS AT · CAIRO TIME</label><input name="starts_at" type="datetime-local" required value="'+esc(toLocalDateTime(e.starts_at))+'"></div><div class="field"><label>ENDS AT · OPTIONAL</label><input name="ends_at" type="datetime-local" value="'+esc(toLocalDateTime(e.ends_at))+'"></div><div class="field"><label>TIMEZONE</label><input name="timezone" required value="'+esc(e.timezone||'Africa/Cairo')+'"></div><div class="field"><label>LOCATION</label><input name="location" value="'+esc(e.location)+'" placeholder="MOON Café"></div></div><div class="form-checks"><label><input type="checkbox" name="is_featured" '+(e.is_featured?'checked':'')+'> Feature this event</label><label><input type="checkbox" name="is_published" '+(e.is_published?'checked':'')+'> Publish event</label></div><div class="form-actions"><button type="button" class="button secondary" data-action="close-modal">CANCEL</button><button type="submit" class="button secondary">SAVE</button><button type="submit" class="button" onclick="this.form.elements.is_published.checked=true">SAVE &amp; PUBLISH ↗</button></div><p id="event-form-error" class="error-text" role="status"></p></form></section></div>';
}
async function saveEvent(form) {
  const id=form.dataset.id||null;
  const title=fieldVal(form,'title'),event_type=fieldVal(form,'event_type'),startValue=fieldVal(form,'starts_at'),endValue=fieldVal(form,'ends_at');
  if(!title||!startValue)throw new Error('Add an event title and start time.');
  const starts_at=new Date(startValue).toISOString(),ends_at=endValue?new Date(endValue).toISOString():null;
  if(ends_at&&Date.parse(ends_at)<Date.parse(starts_at))throw new Error('Event end must be after the start.');
  const home_team=fieldVal(form,'home_team'),away_team=fieldVal(form,'away_team');
  const link=fieldVal(form,'predict_url').trim().replace(/\s/g,'%20');
  if(link&&!predictLink({description:'[predict]'+link}))throw new Error('Paste a Facebook link that starts with https://');
  if(event_type==='match'&&(!home_team||!away_team))throw new Error('Add both teams for a match.');
  const payload={
    title,title_ar:fieldVal(form,'title_ar'),description:eventText(fieldVal(form,'description'))+(link?'\n[predict]'+link:''),description_ar:fieldVal(form,'description_ar'),
    event_type,home_team,home_team_ar:fieldVal(form,'home_team_ar'),away_team,away_team_ar:fieldVal(form,'away_team_ar'),
    home_logo_url:fieldVal(form,'home_logo_url'),away_logo_url:fieldVal(form,'away_logo_url'),poster_url:fieldVal(form,'poster_url'),
    starts_at,ends_at,timezone:fieldVal(form,'timezone')||'Africa/Cairo',location:fieldVal(form,'location'),
    status:fieldVal(form,'status'),is_featured:checked(form,'is_featured'),is_published:checked(form,'is_published'),
    updated_at:new Date().toISOString(),sort_order:id?(state.events.find(e=>e.id===id)?.sort_order||0):state.events.length+1
  };
  const query=id?client.from('events').update(payload).eq('id',id).select().single():client.from('events').insert({...payload,created_by:state.session.user.id}).select().single();
  const {data,error}=await query;if(error)throw error;
  await audit(id?'update':'create','event',data.id,(id?'Updated':'Created')+' event: '+title);
  state.modal=null;form.dataset.moonSaving='false';form.dataset.moonDirty='false';toast('Event saved.');await loadAdminData();
}
async function deleteEvent(id) {
  const event=state.events.find(entry=>entry.id===id);
  if(!event)throw new Error('This event is no longer available. Refresh and try again.');
  if(!confirm('Delete event “'+event.title+'”? This cannot be undone.'))return;
  const {error}=await client.from('events').delete().eq('id',id);if(error)throw error;
  await audit('delete','event',id,'Deleted event: '+event.title);
  state.events=state.events.filter(entry=>entry.id!==id);toast('Event deleted.');renderPreservingViewport();
}

function renderAdminSection(section) {
  if(!canAccessAdminSection(section))return adminOverview();
  switch(section) {
    case 'menu': return adminMenu(); case 'offers': return adminOffers(); case 'events': return adminEvents(); case 'codes': return adminPromoCodes(); case 'branding': return adminSettings('branding'); case 'content': return adminSettings('content'); case 'tour': return adminTour(); case 'access': return adminAccess(); case 'insights': return adminInsights(); default: return adminOverview();
  }
}

function renderModal() {
  let html='';
  if (state.modal.type==='product') {
    const item=state.items.find(i=>i.id===state.modal.id); if(!item)return;
    const itemName=localizedContent(item,'name','name_ar');
    const itemDescription=localizedContent(item,'description','description_ar');
    const category=state.categories.find(c=>c.id===item.category_id)||state.categories.find(c=>c.slug===item.category_slug);
    const categoryName=category?localizedContent(category,'name','name_ar'):(state.language==='ar'?'من القائمة':'FROM THE MENU');
    const labels=state.language==='ar'
      ? {details:'تفاصيل الصنف',close:'إغلاق',size:'اختر الحجم',allergens:'معلومات مسببات الحساسية',available:'متوفر في المقهى. الطلب عبر الإنترنت غير متاح حاليًا.',tags:'تفاصيل النكهة'}
      : {details:'details',close:'Close',size:'Choose a size',allergens:'Allergen information:',available:'Available at the café. Online ordering is not enabled on this website.',tags:'FLAVOUR NOTES'};
    const tags=(item.tags||[]).filter(Boolean);
    const price=item.variants?.length?item.variants[0].price:item.base_price;
    html=`<div class="modal-backdrop" data-action="close-modal">
      <section class="product-modal" role="dialog" aria-modal="true" aria-labelledby="moon-product-title" aria-describedby="moon-product-description" data-stop-close>
        <button class="modal-close" data-action="close-modal" aria-label="${labels.close}">×</button>
        <div class="product-modal-visual">
          ${productVisual(item,itemName)}
            </div>
        <div class="product-modal-copy">
          <div class="eyebrow">${esc(categoryName)}</div>
          <h2 class="serif" id="moon-product-title">${esc(itemName)}</h2>
          <p id="moon-product-description">${esc(itemDescription)}</p>
          <div class="product-modal-price-row"><span class="modal-price">${menuPriceDisplay(item,price)}</span><small>${state.language==='ar'?'السعر':'PRICE'}</small></div>
          ${tags.length?`<div class="product-modal-tags"><strong>${labels.tags}</strong><div>${tags.map(tag=>`<span>${esc(translatedText(tag))}</span>`).join('')}</div></div>`:''}
          ${item.variants?.length?`<div class="variant-list"><strong>${labels.size}</strong>${item.variants.map((v,index)=>`<label><input type="radio" name="product-variant" value="${esc(v.id)}" data-variant-price="${esc(v.price)}" ${index===0?'checked':''}><span>${esc(v.name)}</span><b>${esc(money(v.price,item.currency))}</b></label>`).join('')}</div>`:''}
          ${item.allergens?.length?`<p class="modal-allergens"><strong>${labels.allergens}</strong> ${esc(item.allergens.join(', '))}</p>`:''}
          <small class="modal-note">${labels.available}</small>
        </div>
      </section>
    </div>`;
  } else if (state.modal.type==='connect') {
    const s=state.settings||{},socials=socialLinks(s);
    const contacts=[
      s.whatsapp?`<a class="moon-connect-link" href="${esc(whatsappUrl(s.whatsapp))}" target="_blank" rel="noopener noreferrer"><span>WhatsApp</span><b>Message MOON ↗</b></a>`:'',
      s.phone?`<a class="moon-connect-link" href="tel:${esc(String(s.phone).replace(/[^+\\d]/g,''))}"><span>Phone</span><b>${esc(s.phone)}</b></a>`:'',
      s.contactEmail?`<a class="moon-connect-link" href="mailto:${esc(s.contactEmail)}"><span>Email</span><b>${esc(s.contactEmail)}</b></a>`:''
    ].filter(Boolean).join('');
    html=`<div class="modal-backdrop moon-connect-backdrop" data-action="close-modal"><section class="moon-connect-sheet" role="dialog" aria-modal="true" aria-labelledby="moon-connect-title" data-stop-close>
      <button class="modal-close" data-action="close-modal" aria-label="Close">×</button><span class="eyebrow">STAY IN TOUCH</span><h2 id="moon-connect-title" class="serif">A little closer to MOON.</h2><p>Find our latest updates, ask us a question, or plan your next visit.</p>
      ${socials?`<nav class="moon-connect-socials" aria-label="MOON social channels">${socials}</nav>`:''}
      ${contacts?`<div class="moon-connect-contacts">${contacts}</div>`:''}
      ${!socials&&!contacts?'<p class="moon-connect-empty">Our contact channels will appear here soon.</p>':''}
      <a class="button full" href="/visit" data-link>VISIT DETAILS ↗</a>
    </section></div>`;
  } else if (state.modal.type==='item-form') html=renderItemForm(state.modal.item);
  else if (state.modal.type==='offer-form') html=renderOfferForm(state.modal.offer);
  else if (state.modal.type==='event-form') html=renderEventForm(state.modal.event);
  else if (state.modal.type==='category-form') html=renderCategoryForm(state.modal.category);
  else if (state.modal.type==='promo-code-form') html=renderPromoCodeForm(state.modal.promoCode);
  else if (state.modal.type==='tour') html=renderTourMarkup();
  else return;
  let root=$('.modal-root'); if(!root){root=document.createElement('div');root.className='modal-root';document.body.append(root);} root.dataset.adminTheme=state.route.startsWith('/moon-control')?state.adminTheme:'light'; root.innerHTML=html; applyLanguageToDOM(root);
}
function renderItemForm(item) {
  const editing=Boolean(item);
  const i={name:'',name_ar:'',description:'',description_ar:'',image_url:'',base_price:'',category_id:state.categories[0]?.id||'',tags:[],allergens:[],is_available:true,is_featured:false,is_published:true,variants:[],currency:state.settings.currency,sales_count:0,...(item||{})};
  const variants=(i.variants||[]).map(v=>v.name+':'+v.price).join(', ');
  const selectedCategory=state.categories.find(c=>c.id===i.category_id||c.slug===i.category_slug);
  const categoryOptions=state.categories.map(c=>'<option value="'+esc(c.id)+'" '+(c.id===i.category_id||c.slug===i.category_slug?'selected':'')+'>'+esc(localizedContent(c,'name','name_ar'))+(c.is_published?'':' · HIDDEN')+'</option>').join('');
  const categoryNotice=selectedCategory&&!selectedCategory.is_published?'<p class="moon-item-category-warning" role="note">This product is assigned to a hidden category. Publish the category too before expecting customers to see this product.</p>':'';
  return '<div class="modal-backdrop" data-action="close-modal"><section class="admin-modal moon-item-editor" role="dialog" aria-modal="true" aria-label="'+(editing?'Edit':'Add')+' menu item" data-stop-close>'+
    '<div class="modal-heading"><div><div class="eyebrow">MENU MANAGEMENT</div><h2 class="serif">'+(editing?'Edit menu item':'Add menu item')+'</h2><p class="moon-item-editor-subtitle">Start with the product name, category and price. The extra details are optional.</p></div><button class="modal-close" data-action="close-modal" aria-label="Close">×</button></div>'+
    '<form id="item-form" class="moon-item-form" data-id="'+esc(i.id||'')+'">'+
      '<section class="moon-item-form-section"><div class="moon-item-form-section-head"><h3>Product essentials</h3><p>These are the only required fields.</p></div><div class="form-grid">'+
        '<div class="field"><label>PRODUCT NAME <span class="moon-required-label">REQUIRED</span></label><input name="name" required maxlength="120" autocomplete="off" value="'+esc(i.name)+'" placeholder="e.g. Iced Spanish Latte"></div>'+
        '<div class="field"><label>CATEGORY <span class="moon-required-label">REQUIRED</span></label><select name="category_id" required>'+categoryOptions+'</select></div>'+
        '<div class="field"><label>BASE PRICE ('+esc(state.settings.currency)+') <span class="moon-required-label">REQUIRED</span></label><input name="base_price" type="number" min="0" step="0.01" required value="'+esc(i.base_price)+'" placeholder="0.00"></div>'+
        imageField('image_url','PRODUCT IMAGE',i.image_url,'Upload a photo or paste a public image URL. This is optional.')+
      '</div></section>'+
      '<details class="moon-admin-advanced" '+(editing?'open':'')+'><summary><span><strong>More product details</strong><small>Descriptions, Arabic, sizes, allergens and display options</small></span><i aria-hidden="true">⌄</i></summary><div class="form-grid">'+
        '<div class="field full"><label>DESCRIPTION <span>OPTIONAL</span></label><textarea name="description" maxlength="1000" placeholder="A short description customers will see on the menu.">'+esc(i.description)+'</textarea></div>'+
        '<div class="field full"><label>DESCRIPTION · ARABIC <span>OPTIONAL</span></label><textarea name="description_ar" dir="rtl" lang="ar" maxlength="1000" placeholder="وصف مختصر يظهر للعملاء">'+esc(i.description_ar||'')+'</textarea></div>'+
        '<div class="field"><label>PRODUCT NAME · ARABIC <span>OPTIONAL</span></label><input name="name_ar" dir="rtl" lang="ar" maxlength="120" value="'+esc(i.name_ar||'')+'"></div>'+
        '<div class="field"><label>CURRENCY</label><input name="currency" value="'+esc(i.currency||state.settings.currency)+'" maxlength="3" pattern="[A-Za-z]{3}" required></div>'+
        '<div class="field full"><label>SIZES & VARIANT PRICES <span>OPTIONAL</span></label><input name="variants" value="'+esc(variants)+'" placeholder="Small:95, Medium:115, Large:135"><small>Separate each size and price with commas.</small></div>'+
        '<div class="field"><label>TAGS <span>OPTIONAL</span></label><input name="tags" value="'+esc((i.tags||[]).join(', '))+'" placeholder="popular, iced"></div>'+
        '<div class="field"><label>ALLERGENS <span>OPTIONAL</span></label><input name="allergens" value="'+esc((i.allergens||[]).join(', '))+'" placeholder="milk, nuts"></div>'+
        '<div class="field"><label>RECORDED SALES</label><input name="sales_count" type="number" min="0" step="1" value="'+esc(i.sales_count)+'"><small>Enter a real POS tally only.</small></div>'+
      '</div></details>'+
      categoryNotice+'<div class="form-checks"><label><input type="checkbox" name="is_available" '+(i.is_available!==false?'checked':'')+'> Available</label><label><input type="checkbox" name="is_featured" '+(i.is_featured?'checked':'')+'> Feature on homepage</label><label><input type="checkbox" name="is_published" '+(i.is_published?'checked':'')+'> Publish publicly</label></div>'+
      '<div class="form-actions"><button class="button secondary" type="button" data-action="close-modal">CANCEL</button><button class="button" type="submit">'+(editing?'SAVE ITEM':'CREATE ITEM')+' ↗</button></div><p class="error-text" id="item-form-error" role="status" aria-live="polite"></p>'+
    '</form></section></div>';
}
function renderOfferForm(offer) {
  const editing=Boolean(offer); const o=offer||{title:'',title_ar:'',description:'',description_ar:'',offer_type:'bundle',offer_price:'',discount_amount:'',image_url:'',terms:'',terms_ar:'',status:'paused',is_published:false,starts_at:'',ends_at:'',timezone:'Africa/Cairo'};
  const selectedProductIds=(state.offerItems||[]).filter(link=>link.offer_id===o.id).map(link=>link.menu_item_id);
  const productChoices=state.items.map(item=>'<label class="moon-offer-product-choice"><input type="checkbox" name="menu_item_ids" value="'+esc(item.id)+'" '+(selectedProductIds.includes(item.id)?'checked':'')+'><span>'+esc(localizedContent(item,'name','name_ar'))+'</span><small>'+esc(money(item.base_price,item.currency))+'</small></label>').join('');
  return `<div class="modal-backdrop" data-action="close-modal"><section class="admin-modal" role="dialog" aria-modal="true" aria-label="${editing?'Edit':'Create'} offer" data-stop-close><div class="modal-heading"><div><div class="eyebrow">OFFERS & PROMOTIONS</div><h2 class="serif">${editing?'Edit offer':'Create an offer'}</h2></div><button class="modal-close" data-action="close-modal" aria-label="Close">×</button></div><form id="offer-form" data-id="${esc(o.id||'')}"><div class="form-grid"><div class="field"><label>OFFER TITLE</label><input name="title" required value="${esc(o.title)}"></div><div class="field"><label>OFFER TITLE · ARABIC</label><input name="title_ar" dir="rtl" lang="ar" value="${esc(o.title_ar||'')}"></div><div class="field"><label>OFFER TYPE</label><select name="offer_type">${[['bundle','Bundle'],['fixed_price','Fixed bundle price'],['percentage','Percentage discount'],['fixed_discount','Fixed amount off']].map(([v,l])=>`<option value="${v}" ${v===o.offer_type?'selected':''}>${l}</option>`).join('')}</select></div><div class="field full"><label>DESCRIPTION</label><textarea name="description" required>${esc(o.description)}</textarea></div><div class="field full"><label>OFFER DESCRIPTION · ARABIC</label><textarea name="description_ar" dir="rtl" lang="ar">${esc(o.description_ar||'')}</textarea></div><div class="field"><label>OFFER PRICE (OPTIONAL)</label><input name="offer_price" type="number" min="0" step="0.01" value="${esc(o.offer_price??'')}"></div><div class="field"><label>DISCOUNT AMOUNT (OPTIONAL)</label><input name="discount_amount" type="number" min="0" step="0.01" value="${esc(o.discount_amount??'')}"></div>${imageField('image_url','OFFER IMAGE',o.image_url,'Upload offer artwork or paste a public URL.')}<div class="field full"><label>APPLY TO PRODUCTS</label><div class="moon-offer-product-picker">${productChoices||'<p>No products available.</p>'}</div><small>Link individual items to apply a strike-through sale price. Bundle offers remain separate and do not alter individual prices.</small></div><div class="field"><label>STARTS AT</label><input name="starts_at" type="datetime-local" value="${esc(toLocalDateTime(o.starts_at))}"></div><div class="field"><label>ENDS AT</label><input name="ends_at" type="datetime-local" value="${esc(toLocalDateTime(o.ends_at))}"></div><div class="field"><label>CAFE TIMEZONE</label><input name="timezone" value="${esc(o.timezone||'Africa/Cairo')}" required></div><div class="field"><label>STATUS</label><select name="status"><option value="active" ${o.status==='active'?'selected':''}>Active</option><option value="paused" ${o.status==='paused'?'selected':''}>Paused</option><option value="draft" ${o.status==='draft'?'selected':''}>Draft</option></select></div><div class="field full"><label>TERMS & CONDITIONS</label><textarea name="terms">${esc(o.terms||'')}</textarea></div><div class="field full"><label>TERMS & CONDITIONS · ARABIC</label><textarea name="terms_ar" dir="rtl" lang="ar">${esc(o.terms_ar||'')}</textarea></div></div><div class="form-checks"><label><input type="checkbox" name="is_published" ${o.is_published?'checked':''}> Publish publicly</label></div><div class="form-actions"><button class="button secondary" type="button" data-action="close-modal">CANCEL</button><button class="button" type="submit">${editing?'SAVE OFFER':'CREATE OFFER'} ↗</button></div><p class="error-text" id="offer-form-error" role="status"></p></form></section></div>`;
}
function toLocalDateTime(value) { if(!value)return ''; const d=new Date(value); if(Number.isNaN(d.getTime()))return ''; return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}T${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`; }

function maybeStartTour() {
  if(state.route!=='/' || !state.settings.tourEnabled || state.tourVisible || state.modal || sessionStorage.getItem('moon-tour-session-skip')) return;
  const key=`moon-tour-v${state.settings.tourVersion||1}-done`;
  if(localStorage.getItem(key)) return;
  window.clearTimeout(maybeStartTour.timer); maybeStartTour.timer=window.setTimeout(()=>{
    if(state.route==='/' && !state.tourVisible && !sessionStorage.getItem('moon-tour-session-skip')) { state.tourIndex=0; state.tourVisible=true; renderTour(); }
  },1400);
}
function renderTourMarkup() {
  const steps=state.tourSteps.filter(step=>step.is_published!==false);if(!steps.length)return '';
  const step=steps[Math.max(0,Math.min(state.tourIndex,steps.length-1))];
  const fallbackTargets={welcome:'.home-hero',menu:'.moon-menu-book,.product-grid',offers:'.offer-band,.offer-grid',visit:'.visit-band,.detail-list'};
  const target=step.target_selector||fallbackTargets[step.step_key]||'';
  return `<div class="tour-backdrop tour-spotlight-backdrop" aria-hidden="true"></div>
    <div class="tour-spotlight-root" data-tour-target="${esc(target)}" aria-hidden="true"></div>
    <section class="tour-card tour-spotlight-card" role="dialog" aria-modal="true" aria-labelledby="tour-title" aria-describedby="tour-description">
      <div class="tour-top"><span class="tour-step">${state.language==='ar'?'الخطوة':'STEP'} ${state.tourIndex+1} ${state.language==='ar'?'من':'OF'} ${steps.length}</span><button class="tour-close" data-action="tour-skip" aria-label="Close tour">×</button></div>
      <div class="tour-card-kicker">${esc(step.icon||'◐')} <span>MOON GUIDE</span></div>
      <div class="tour-progress">${steps.map((entry,index)=>`<span class="${index<=state.tourIndex?'active':''}"></span>`).join('')}</div>
      <h2 id="tour-title" class="serif">${esc(localizedContent(step,'title','title_ar'))}</h2>
      <p id="tour-description">${esc(localizedContent(step,'body','body_ar'))}</p>
      <div class="tour-actions"><button class="button secondary" data-action="tour-back" ${state.tourIndex===0?'disabled':''}>${state.language==='ar'?'السابق':'BACK'}</button><button class="button" data-action="tour-next">${state.tourIndex===steps.length-1?(state.language==='ar'?'لنبدأ':'GOT IT'):(state.language==='ar'?'التالي':'NEXT')} <span>↗</span></button></div>
      <button class="tour-skip" data-action="tour-skip">${state.language==='ar'?'تخطي الجولة':'Skip introduction'}</button>
    </section>`;
}
function renderTour() {
  if(!state.tourVisible)return;
  let root=$('.tour-root');if(!root){root=document.createElement('div');root.className='tour-root';document.body.append(root);}
  root.innerHTML=renderTourMarkup();
  applyLanguageToDOM(root);
  const targetSelector=$('.tour-spotlight-root')?.dataset.tourTarget;
  let target=null;
  if(targetSelector){
    for(const selector of targetSelector.split(',').map(value=>value.trim()).filter(Boolean)){
      try{target=document.querySelector(selector);}catch{}
      if(target)break;
    }
  }
  const spotlight=$('.tour-spotlight-root',root);
  const card=$('.tour-spotlight-card',root);
  if(target&&spotlight&&card){
    const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({block:'center',behavior:reduce?'auto':'smooth'});
    requestAnimationFrame(()=>{
      const rect=target.getBoundingClientRect();
      const pad=10;
      spotlight.style.setProperty('--tour-top',Math.max(8,rect.top-pad)+'px');
      spotlight.style.setProperty('--tour-left',Math.max(8,rect.left-pad)+'px');
      spotlight.style.setProperty('--tour-width',Math.min(window.innerWidth-16,rect.width+pad*2)+'px');
      spotlight.style.setProperty('--tour-height',Math.min(window.innerHeight-16,rect.height+pad*2)+'px');
      const cardHeight=card.offsetHeight||300;
      const top=rect.bottom+cardHeight+30<window.innerHeight?rect.bottom+18:Math.max(12,rect.top-cardHeight-18);
      card.style.top=Math.max(12,Math.min(window.innerHeight-cardHeight-12,top))+'px';
    });
  }else if(spotlight){
    spotlight.classList.add('is-empty');
  }
  const close=$('.tour-close',root);close?.focus();
}
function completeTour() { localStorage.setItem(`moon-tour-v${state.settings.tourVersion||1}-done`,'1'); state.tourVisible=false; $('.tour-root')?.remove(); }

async function ensureAdminSession({deferRender=false}={}) {
  if(!client||!state.route.startsWith('/moon-control'))return;
  state.adminLoading=true;
  $('#app').innerHTML=cupLoadingScreen('Checking your secure MOON session…');
  try{
    const {data:{session},error}=await client.auth.getSession();
    if(error)throw error;
    state.session=session;
    if(session?.user){
      const {data:profile,error:profileError}=await client.from('profiles').select('id,email,display_name,role,last_seen_at,is_active').eq('id',session.user.id).maybeSingle();
      if(profileError)throw profileError;
      if(!profile||profile.is_active===false){
        await client.auth.signOut();state.session=null;state.profile=null;state.staffRoles=[];
        state.adminLoginMessage=profile?.is_active===false?'Your MOON access is paused. Please contact the owner.':'This account is not authorized to access MOON Control. Ask the owner to invite your email.';
      }else{
        state.profile=profile;
        if(!state.hasLiveContent&&!state.connected){state.categories=[];state.items=[];state.offers=[];state.tourSteps=[];}
        await loadStaffRoles();
        void client.functions.invoke('manage-staff',{body:{action:'touch'}}).then(({data,error:touchError})=>{
          if(!touchError&&data?.last_seen_at&&state.profile)state.profile.last_seen_at=data.last_seen_at;
          else if(touchError)console.warn('Could not update staff presence:',touchError.message);
        }).catch(touchError=>console.warn('Could not update staff presence:',touchError));
      }
    }else {state.profile=null;state.staffRoles=[];}
  }catch(error){
    console.error('Admin session check failed',error);
    state.session=null;state.profile=null;
    state.adminLoginMessage='Unable to verify the admin session. Check the Supabase connection and sign in again.';
  }
  state.adminLoading=false;
  if(deferRender)state.adminSection=sectionFromPath(state.route);
  else render();
  subscribeToLiveUpdates();
  if(state.session&&state.profile){
    const refresh=loadAdminData({renderAfter:!deferRender});
    if(deferRender)void refresh.then(()=>{if(state.route.startsWith('/moon-control')&&state.session&&state.profile)renderPreservingViewport();});
    else await refresh;
  }
}
async function loadAdminData({silent=false,renderAfter=true}={}) {
  if(!client||!state.session||!state.profile)return false;
  if(state.adminLoadBusy){state.adminLoadQueued=true;return false;}
  state.adminLoadBusy=true;
  let success=false;
  try{
    const canEditSettings=hasAnyPermission(['branding.edit','content.edit']);
    const canEditMenu=hasPermission('menu.edit');
    const canEditOffers=hasPermission('offers.edit');
    const canEditTour=hasPermission('tour.edit');
    const requests=await Promise.all([
      client.from('site_settings_public').select('config').eq('id','main').maybeSingle(),
      canEditSettings?client.from('site_settings_drafts').select('config').eq('id','main').maybeSingle():Promise.resolve({data:null,error:null}),
      canEditMenu?client.from('menu_categories').select('*').order('sort_order'):client.from('menu_categories').select('*').eq('is_published',true).order('sort_order'),
      canEditMenu?client.from('menu_items').select('*').order('sort_order'):client.from('menu_items').select('*').eq('is_published',true).order('sort_order'),
      canEditOffers?client.from('offers').select('*').order('sort_order'):client.from('offers').select('*').eq('is_published',true).eq('status','active').order('sort_order'),
      canEditTour?client.from('tour_steps').select('*').order('sort_order'):client.from('tour_steps').select('*').eq('is_published',true).order('sort_order'),
      canEditOffers?client.from('offer_items').select('*'):client.from('offer_items').select('offer_id,menu_item_id'),
      hasPermission('events.edit')?client.from('events').select('*').order('starts_at').order('sort_order'):client.from('events').select('*').eq('is_published',true).order('starts_at').order('sort_order')
    ]);
    const firstError=requests.find(result=>result.error)?.error;
    if(firstError)throw firstError;
    state.settings={...DEFAULT_SETTINGS,...(requests[0].data?.config||{})};
    state.draftSettings=canEditSettings?{...state.settings,...(requests[1].data?.config||{})}:{...state.settings};
    state.categories=requests[2].data||[];
    const databaseItems=requests[3].data||[];
    const variantsResult=databaseItems.length
      ? await client.from('menu_variants').select('*').in('menu_item_id',databaseItems.map(item=>item.id)).order('sort_order')
      : {data:[],error:null};
    if(variantsResult.error)throw variantsResult.error;
    const variantsByItem=new Map();
    (variantsResult.data||[]).forEach(variant=>{if(!variantsByItem.has(variant.menu_item_id))variantsByItem.set(variant.menu_item_id,[]);variantsByItem.get(variant.menu_item_id).push(variant);});
    state.items=databaseItems.map(item=>({...item,sales_count:Number(item.sales_count)||0,variants:variantsByItem.get(item.id)||[],category_slug:state.categories.find(category=>category.id===item.category_id)?.slug||''}));
    state.offers=requests[4].data||[];
    state.tourSteps=requests[5].data||[];
    state.offerItems=requests[6].data||[];
    state.events=requests[7].data||[];
    state.sampleMode=false;state.connected=true;success=true;
    if(hasPermission('codes.edit'))await loadPromoCodes(false);else state.promoCodes=[];
    if(hasAnyPermission(['analytics.view','reviews.moderate'])&&state.adminSection==='insights')await loadAdminInsights();
  }catch(error){
    console.error('Admin data load failed:',error);
    if(!silent)toast('MOON Control could not refresh the latest café data. Your last saved data remains visible.','error');
  }finally{
    state.adminLoadBusy=false;
    if(success&&state.route.startsWith('/moon-control')&&!isDirtyAdminForm()){
      state.realtimePending=false;applyBranding();if(renderAfter)renderPreservingViewport();
      if(state.adminSection==='access'&&canManageStaff())await Promise.all([loadProfiles(),loadAudit()]);
    }
    updateLiveStatusUI();
    const queued=state.adminLoadQueued;state.adminLoadQueued=false;
    if(queued&&!isDirtyAdminForm())queueMicrotask(()=>loadAdminData({silent:true,renderAfter:true}));
  }
  return success;
}
async function signIn(form) {
  const fd=new FormData(form); const email=String(fd.get('email')||'').trim(); const password=String(fd.get('password')||''); const errorEl=$('#login-error');
  const button=$('button[type="submit"]',form); button.disabled=true; button.textContent='VERIFYING…'; if(errorEl)errorEl.textContent='';
  try {
    const {data,error}=await client.auth.signInWithPassword({email,password}); if(error)throw error;
    const {data:profile,error:profileError}=await client.from('profiles').select('id,email,display_name,role,is_active').eq('id',data.user.id).maybeSingle();
    if(profileError)throw profileError;
    if(!profile || profile.is_active===false) { await client.auth.signOut(); throw new Error(profile?.is_active===false?'Your MOON access is paused. Please contact the owner.':'This account is not authorized for MOON Control. Ask the owner to invite your email.'); }
    state.session=data.session; state.profile=profile; await loadStaffRoles(); state.adminLoginMessage=''; state.route='/moon-control'; history.replaceState({},'','/moon-control'); state.adminSection='overview';
    render();
    await markStaffPresence(); subscribeToLiveUpdates();
    const loaded=await loadAdminData();
    if(loaded)toast('Signed in securely.');
    else toast('You are signed in, but café data could not refresh. Use the live refresh control to retry.','error');
  } catch(error) { if(errorEl)errorEl.textContent=error.message==='Invalid login credentials'?'Email or password was not recognized.':error.message||'Unable to sign in. Please try again.'; button.disabled=false; button.innerHTML='SIGN IN SECURELY <span>↗</span>'; }
}
async function signOut() { if(client) await client.auth.signOut(); state.session=null;state.profile=null;state.route='/moon-control';history.pushState({},'','/moon-control');render();toast('You have signed out.'); }


async function invokeStaffAction(payload) {
  if(!client||!state.session)throw new Error('Sign in to MOON Control again.');
  const {data,error}=await client.functions.invoke('manage-staff',{body:payload});
  if(error){
    let message=error.message||'Staff action failed.';
    try{const response=error.context;if(response&&typeof response.json==='function'){const body=await response.json();if(body?.error)message=body.error;}}catch{}
    throw new Error(message);
  }
  if(data?.error)throw new Error(data.error);
  return data||{};
}
const STAFF_PERMISSION_LABELS=[
  ['staff.view','View team and activity'],['staff.invite','Invite team members'],['staff.manage','Pause and restore team access'],
  ['menu.view','View menu'],['menu.edit','Edit products, prices and categories'],['menu.availability','Update item availability'],
  ['offers.edit','Manage offers'],['branding.edit','Manage brand and appearance'],['content.edit','Manage pages and contact links'],
  ['tour.edit','Manage first-visit tour'],['events.edit','Create and publish events'],['analytics.view','View analytics'],['reviews.moderate','Moderate guest reviews'],['codes.edit','Manage discount codes']
];
function staffPermissionChoices(selected=[]){
  return STAFF_PERMISSION_LABELS.map(([value,label])=>`<label class="moon-permission-option"><input type="checkbox" name="permissions" value="${value}" ${selected.includes(value)?'checked':''}><span>${label}</span></label>`).join('');
}
function selectedStaffPermissions(form){
  return [...form.querySelectorAll('input[name="permissions"]:checked')].map(input=>input.value);
}
async function createStaffRole(form){
  const label=fieldVal(form,'label'),slug=fieldVal(form,'slug')||label,rank=Number(fieldVal(form,'rank')),permissions=selectedStaffPermissions(form);
  if(!label.trim()||!Number.isInteger(rank)||rank<10||rank>998||!permissions.length)throw new Error('Add a rank name, order from 10–998, and at least one permission.');
  await invokeStaffAction({action:'create_role',label,slug,rank,permissions});
  toast('Custom staff rank created.');await loadStaffRoles();renderPreservingViewport();await loadAudit();
}
async function saveStaffRoleDefinition(form){
  const slug=form.dataset.slug,label=fieldVal(form,'label'),rank=Number(fieldVal(form,'rank')),permissions=selectedStaffPermissions(form);
  if(!label.trim()||!Number.isInteger(rank)||rank<10||rank>998||!permissions.length)throw new Error('Add a rank name, order from 10–998, and at least one permission.');
  await invokeStaffAction({action:'update_role_definition',slug,label,rank,permissions});
  toast('Staff rank permissions updated.');await loadStaffRoles();renderPreservingViewport();await loadProfiles();await loadAudit();
}
async function deleteStaffRole(slug){
  if(!confirm('Delete the unused custom rank "'+slug+'"? This cannot be undone.'))return;
  await invokeStaffAction({action:'delete_role',slug});
  toast('Custom rank deleted.');await loadStaffRoles();renderPreservingViewport();await loadAudit();
}

async function inviteStaff(form) {
  const email=String(fieldVal(form,'email')||'').trim().toLowerCase();
  const display_name=String(fieldVal(form,'display_name')||'').trim();
  const role=fieldVal(form,'role')||'worker';
  if(!email)throw new Error('Enter the team member email address.');
  const selectedRole=state.staffRoles.find(entry=>entry.slug===role&&entry.is_active);
  if(!selectedRole||Number(selectedRole.rank)>=roleRank())throw new Error('Choose an active staff rank lower than your own.');
  const submit=form.querySelector('button[type="submit"]');
  const feedback=$('#staff-invite-feedback');
  if(submit){submit.disabled=true;submit.textContent='SENDING INVITATION…';}
  if(feedback)feedback.textContent='';
  try{
    const result=await invokeStaffAction({action:'invite',email,display_name,role});
    form.reset();
    if(feedback)feedback.textContent='Invitation sent to '+email+'. They will appear as invited until their first sign-in.';
    toast('Invitation sent to '+email+'.');
    await loadProfiles();
    await loadAudit();
    return result;
  }catch(error){
    if(feedback)feedback.textContent=error.message;
    throw error;
  }finally{
    if(submit){submit.disabled=false;submit.textContent='SEND INVITATION ↗';}
  }
}
async function updateStaffRole(userId,role) {
  if(state.profile.role!=='owner')throw new Error('Only the owner can assign team ranks.');
  await invokeStaffAction({action:'update_role',user_id:userId,role});
  toast('Team rank updated.');
  await loadProfiles();
  await loadAudit();
}
async function setStaffActive(userId,nextActive) {
  const member=state.teamProfiles?.find(profile=>profile.id===userId);
  if(!member)throw new Error('Team member not found. Refresh the team list.');
  if(member.role==='owner'||member.id===state.session?.user?.id)throw new Error('The owner account cannot be paused or changed here.');
  if(roleRank(member.role)>=roleRank())throw new Error('You can only pause or restore staff below your own rank.');
  const action=nextActive?'restore':'pause';
  const verb=nextActive?'restore access for ':'pause access for ';
  if(!confirm('Are you sure you want to '+verb+(member.email||member.display_name)+'?'))return;
  await invokeStaffAction({action:'set_active',user_id:userId,is_active:nextActive});
  toast(nextActive?'Team access restored.':'Team access paused.');
  await Promise.all([loadProfiles(),loadAudit()]);
}
async function setItemAvailability(itemId,nextAvailable) {
  const item=state.items.find(entry=>entry.id===itemId);
  if(!item)throw new Error('Menu item not found.');
  const previous=item.is_available!==false;
  if(previous===nextAvailable)return;
  item.is_available=nextAvailable;
  renderPreservingViewport();
  try{
    await invokeStaffAction({action:'set_availability',item_id:itemId,is_available:nextAvailable});
    toast((nextAvailable?'Marked available: ':'Marked unavailable: ')+item.name);
  }catch(error){
    item.is_available=previous;
    renderPreservingViewport();
    throw error;
  }
}
async function markStaffPresence() {
  if(!state.session||!client)return;
  try{
    const {data,error}=await client.functions.invoke('manage-staff',{body:{action:'touch'}});
    if(error)console.warn('Staff presence update failed:',error.message);
    else if(data?.last_seen_at&&state.profile)state.profile.last_seen_at=data.last_seen_at;
  }catch(error){console.warn('Staff presence update failed:',error);}
}

function parseList(value) { return String(value||'').split(',').map(x=>x.trim()).filter(Boolean); }
function parseVariants(value) { return String(value||'').split(',').map(part=>{const idx=part.lastIndexOf(':'); if(idx<1)return null; const name=part.slice(0,idx).trim(); const price=Number(part.slice(idx+1).trim()); return name && Number.isFinite(price)&&price>=0?{name,price}:null;}).filter(Boolean); }
function uniqueMenuItemSlug(name,currentId=null) {
  const base=slugify(name);
  const existing=new Set((state.items||[]).filter(item=>item.id!==currentId).map(item=>String(item.slug||'').toLowerCase()));
  if(!existing.has(base.toLowerCase()))return base;
  let suffix=2;
  while(existing.has((base+'-'+suffix).toLowerCase()))suffix++;
  return base+'-'+suffix;
}

function parseMenuImportCsv(source) {
  const text=String(source||'').replace(/^\uFEFF/,'');
  const firstLine=text.split(/\r?\n/,1)[0]||'';
  const delimiter=(firstLine.match(/;/g)||[]).length>(firstLine.match(/,/g)||[]).length?';':',';
  const matrix=[];let row=[],cell='',quoted=false;
  for(let i=0;i<text.length;i++){
    const char=text[i];
    if(char==='"'){
      if(quoted&&text[i+1]==='"'){cell+='"';i++;}
      else quoted=!quoted;
    } else if(char===delimiter&&!quoted){row.push(cell);cell='';}
    else if((char==='\n'||char==='\r')&&!quoted){
      if(char==='\r'&&text[i+1]==='\n')i++;
      row.push(cell);cell='';
      if(row.some(value=>String(value).trim()))matrix.push(row);
      row=[];
    } else cell+=char;
  }
  row.push(cell);if(row.some(value=>String(value).trim()))matrix.push(row);
  if(matrix.length<2)return {rows:[],errors:['The CSV needs a header row and at least one product row.']};
  const headers=matrix.shift().map(value=>String(value).trim().toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,''));
  const get=(values,...keys)=>{
    const index=keys.map(key=>headers.indexOf(key)).find(value=>value>=0);
    return index===undefined?'':String(values[index]??'').trim();
  };
  const rows=[],errors=[];
  matrix.forEach((values,index)=>{
    const line=index+2;
    const name=get(values,'name','product','product_name','item','item_name');
    const category=get(values,'category','category_name','section')||'General';
    const variantsRaw=get(values,'variants','sizes','options');
    const variants=variantsRaw.split('|').map(part=>{
      const pos=part.lastIndexOf(':');
      if(pos<1)return null;
      const variantName=part.slice(0,pos).trim(),price=Number(part.slice(pos+1).trim());
      return variantName&&Number.isFinite(price)&&price>=0?{name:variantName,price}:null;
    }).filter(Boolean);
    const priceRaw=get(values,'price','base_price');
    const price=priceRaw===''?(variants.length?Math.min(...variants.map(variant=>variant.price)):NaN):Number(priceRaw);
    if(!name){errors.push(`Row ${line}: product name is missing.`);return;}
    if(!Number.isFinite(price)||price<0){errors.push(`Row ${line}: add a valid price or size variants.`);return;}
    if(variantsRaw&&variants.length!==variantsRaw.split('|').filter(part=>part.trim()).length){errors.push(`Row ${line}: check variants; use Small:95|Medium:115.`);return;}
    rows.push({
      line,name,category,category_ar:get(values,'category_ar','category_name_ar'),
      name_ar:get(values,'name_ar','arabic_name'),description:get(values,'description','details'),
      description_ar:get(values,'description_ar','arabic_description'),price,
      currency:(get(values,'currency')||'EGP').toUpperCase(),
      image:get(values,'image','image_url','photo','filename'),
      variants,tags:get(values,'tags').split(/[|;]/).map(value=>value.trim()).filter(Boolean),
      allergens:get(values,'allergens').split(/[|;]/).map(value=>value.trim()).filter(Boolean),
      sales_count:Math.max(0,Number(get(values,'sales_count'))||0),
      featured:/^(1|true|yes|y)$/i.test(get(values,'featured','is_featured')),
      published:/^(1|true|yes|y)$/i.test(get(values,'published','is_published')),
      available:/^(0|false|no|n)$/i.test(get(values,'available','is_available'))?false:true
    });
  });
  return {rows,errors};
}
function downloadMenuImportTemplate() {
  const headers='name,category,price,currency,image,description,name_ar,description_ar,category_ar,variants,tags,allergens,sales_count,featured,published,available';
  const examples=[
    headers,
    '"Flat White","Coffee","95","EGP","","Double espresso with silky milk","","","","Small:95|Large:120","popular","milk",false,false,true',
    '"Iced Spanish Latte","Coffee","125","EGP","","Espresso, chilled milk and a sweet finish","","","","Regular:125|Large:145","iced|signature","milk",true,false,true'
  ];
  const blob=new Blob(['\uFEFF'+examples.join('\r\n')],{type:'text/csv;charset=utf-8'});
  const url=URL.createObjectURL(blob),link=document.createElement('a');
  link.href=url;link.download='moon-menu-import-template.csv';document.body.appendChild(link);link.click();link.remove();URL.revokeObjectURL(url);
}
async function publishSourceMenuCatalog(button) {
  if(!canManageContent())throw new Error('Only MOON owners and managers can publish the menu.');
  const items=state.items.filter(item=>item.source_batch==='moon-menu-pdf-2026-10');
  const categoryIds=[...new Set(items.map(item=>item.category_id))];
  if(items.length!==114||categoryIds.length!==12)throw new Error('Expected exactly 114 source-menu products across 12 categories.');
  const missing=items.filter(item=>!item.image_url);
  if(missing.length)throw new Error(`${missing.length} product photos are still missing. Upload the complete ZIP first.`);
  const confirmText='Publish the 114 source-menu products and their 12 categories? This does not publish sample items or offers. Review English and Arabic names, prices, photos and size options before confirming.';
  if(!confirm(confirmText))return;
  button.disabled=true;button.textContent='PUBLISHING MENU…';
  try{
    const now=new Date().toISOString();
    const {error:categoryError}=await client.from('menu_categories').update({is_published:true,updated_at:now}).in('id',categoryIds);
    if(categoryError)throw categoryError;
    const itemIds=items.map(item=>item.id);
    const {data:publishedItems,error:itemError}=await client.from('menu_items').update({is_published:true,updated_at:now}).in('id',itemIds).select('id');
    if(itemError)throw itemError;
    if((publishedItems||[]).length!==114)throw new Error(`Only ${(publishedItems||[]).length} of 114 menu items were published.`);
    await audit('publish','menu_catalog','moon-menu-pdf-2026-10','Published 114 source-menu items across 12 categories.');
    await loadContent({silent:true});
    await loadAdminData({silent:true,renderAfter:true});
    toast('The 114-item MOON menu is now published. Offers remain under your admin control.');
  }catch(error){button.disabled=false;button.textContent='RETRY MENU PUBLISH';throw error;}
}
async function importMenuPackageZip(button) {
  if(!canManageContent())throw new Error('Only MOON owners and managers can import the menu package.');
  const input=$('[data-menu-package-zip]');
  const file=input?.files?.[0];
  if(!file)throw new Error('Choose the supplied MOON menu package ZIP first.');
  if(file.size>12*1024*1024)throw new Error('The ZIP must be smaller than 12 MB.');
  const status=$('#moon-menu-zip-status');
  const prior=button.textContent;
  button.disabled=true;button.textContent='UPLOADING PACKAGE…';
  if(status)status.textContent='Checking the source menu, restoring any missing products, and attaching all 114 photos. Nothing will be published.';
  try{
    const formData=new FormData();formData.append('package',file,file.name);
    const {data,error}=await client.functions.invoke('import-menu-package',{body:formData});
    if(error){
      let detail=error.message||'The menu package request failed.';
      try{
        const response=error.context;
        const body=response&&typeof response.clone==='function'?await response.clone().json():
          response&&typeof response.json==='function'?await response.json():null;
        if(body?.error)detail=body.error;
      }catch{}
      if(detail==='Edge Function returned a non-2xx status code')detail+=' Open Supabase Function logs for the request details, then retry.';
      throw new Error(detail);
    }
    if(data?.error)throw new Error(data.error);
    if(!data?.photosUploaded&&!data?.success)throw new Error(data?.message||'No product photos were attached.');
    const detail=`Attached ${data.photosUploaded} of ${data.products} product photos. Uploaded ${data.logosUploaded||0} logo files. Products remain unpublished.`;
    if(status)status.textContent=detail+(data.photoErrors?.length?' '+data.photoErrors.join(' '):'');
    state.draftSettings={...state.draftSettings,...(data.logoUrls||{})};
    toast(data.success?'Menu photos and brand assets uploaded. Review the logo draft before publishing.':'Package partly imported. Review the report and retry to attach any missing files.',data.success?'success':'error');
    await loadAdminData({silent:true,renderAfter:true});
    if(data.brandDraftUpdated)toast('The primary logo, dark-theme logo and favicon are saved in Brand & appearance drafts.');
    button.textContent=data.success?'PACKAGE UPLOADED ✓':'RETRY PACKAGE IMPORT';
  }catch(error){
    if(status)status.textContent=error.message||'The ZIP could not be imported.';
    button.textContent='RETRY PACKAGE IMPORT';
    throw error;
  }finally{button.disabled=false;}
}
async function previewMenuImport() {
  const file=$('[data-menu-import-csv]')?.files?.[0];
  if(!file)throw new Error('Choose a CSV file first.');
  if(file.size>2*1024*1024)throw new Error('The CSV file is too large. Keep it under 2 MB.');
  const parsed=parseMenuImportCsv(await file.text());
  state.menuImportRows=parsed.rows;state.menuImportErrors=parsed.errors;
  const preview=$('#moon-menu-import-preview');
  if(preview){
    const sample=parsed.rows.slice(0,8);
    preview.innerHTML=`<div class="moon-import-summary"><strong>${parsed.rows.length} valid item${parsed.rows.length===1?'':'s'} ready</strong><span>${parsed.errors.length} row issue${parsed.errors.length===1?'':'s'}</span></div>
      ${sample.length?`<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Sizes</th></tr></thead><tbody>${sample.map(row=>`<tr><td>${esc(row.name)}${row.name_ar?`<small dir="rtl">${esc(row.name_ar)}</small>`:''}</td><td>${esc(row.category)}</td><td>${esc(money(row.price,row.currency))}</td><td>${esc(row.variants.length?row.variants.map(v=>v.name).join(', '):'—')}</td></tr>`).join('')}</tbody></table></div>`:''}
      ${parsed.rows.length>8?`<small>And ${parsed.rows.length-8} more rows…</small>`:''}
      ${parsed.errors.length?`<ul class="moon-import-errors">${parsed.errors.slice(0,8).map(error=>`<li>${esc(error)}</li>`).join('')}${parsed.errors.length>8?`<li>And ${parsed.errors.length-8} more issues…</li>`:''}</ul>`:''}`;
  }
  const run=$('#moon-menu-import-run');if(run)run.disabled=!parsed.rows.length;
  const status=$('#moon-menu-import-status');if(status)status.textContent=parsed.rows.length?'Preview ready. Imported items remain drafts unless you explicitly enable the publish option.':parsed.errors.join(' ');
  if(!parsed.rows.length)throw new Error('No valid product rows found. Check the CSV preview.');
}
async function runMenuImport(button) {
  if(!canManageContent())throw new Error('Only MOON owners and managers can import menu items.');
  if(!state.menuImportRows.length)await previewMenuImport();
  const rows=state.menuImportRows;
  if(!rows.length)throw new Error('Validate a CSV with at least one valid product first.');
  if(!confirm(`Import ${rows.length} menu items? Products will stay unpublished unless you checked the publish option.`))return;
  button.disabled=true;button.textContent='IMPORTING…';
  const errors=[...state.menuImportErrors];
  const publishNow=Boolean($('#moon-menu-import-publish')?.checked);
  const files=Array.from($('[data-menu-import-images]')?.files||[]);
  const fileMap=new Map();
  files.forEach(file=>{
    const key=file.name.toLowerCase();
    if(!fileMap.has(key))fileMap.set(key,file);
    else fileMap.set(key,null);
  });
  const uploaded=new Map();
  const categoryMap=new Map(state.categories.map(category=>[normalizeMenuSearch(category.name),category]));
  const knownSlugs=new Set(state.items.map(item=>item.slug));
  let imported=0,updated=0;
  for(const row of rows){
    try{
      const categoryKey=normalizeMenuSearch(row.category);
      let category=categoryMap.get(categoryKey)||null;
      if(!category&&row.category_ar)category=state.categories.find(item=>normalizeMenuSearch(item.name_ar)===normalizeMenuSearch(row.category_ar))||null;
      if(!category){
        const categorySlug=slugify(row.category);
        const {data,error}=await client.from('menu_categories').insert({
          name:row.category,name_ar:row.category_ar,slug:categorySlug,
          description:'',description_ar:'',image_url:'',sort_order:state.categories.length+categoryMap.size+1,
          is_published:publishNow
        }).select('*').single();
        if(error)throw error;
        category=data;categoryMap.set(categoryKey,category);
      }
      let imageUrl='';
      if(row.image){
        if(/^https?:\/\//i.test(row.image))imageUrl=safeImage(row.image);
        else {
          const filename=row.image.toLowerCase();
          if(uploaded.has(filename))imageUrl=uploaded.get(filename);
          else {
            const file=fileMap.get(filename);
            if(file===null)throw new Error(`Image filename "${row.image}" is ambiguous. Rename duplicate files.`);
            if(!file)throw new Error(`Image file "${row.image}" was not selected. Attach it or clear the image column.`);
            if(!MOON_IMAGE_TYPES.includes(file.type))throw new Error(`"${file.name}" is not a supported image type.`);
            if(file.size>8*1024*1024)throw new Error(`"${file.name}" exceeds the 8 MB image limit.`);
            const safeName=file.name.toLowerCase().replace(/[^a-z0-9._-]+/g,'-').replace(/^-|-$/g,'');
            const path=`menu/import/${Date.now()}-${Math.random().toString(36).slice(2,8)}-${safeName}`;
            const {error:uploadError}=await client.storage.from(MOON_MEDIA_BUCKET).upload(path,file,{cacheControl:'31536000',contentType:file.type,upsert:false});
            if(uploadError)throw uploadError;
            imageUrl=client.storage.from(MOON_MEDIA_BUCKET).getPublicUrl(path).data.publicUrl;
            uploaded.set(filename,imageUrl);
          }
        }
      }
      const existingItem=state.items.find(item=>item.category_id===category.id&&normalizeMenuSearch(item.name)===normalizeMenuSearch(row.name));
      const base=slugify(row.name);
      let slug=existingItem?.slug||base,suffix=2;
      while(!existingItem&&knownSlugs.has(slug)){slug=`${base}-${suffix++}`;}
      const payload={
        category_id:category.id,name:row.name,name_ar:row.name_ar,slug,
        description:row.description,description_ar:row.description_ar,image_url:imageUrl,
        base_price:row.price,currency:row.currency,sales_count:row.sales_count,tags:row.tags,allergens:row.allergens,
        is_available:row.available,is_featured:row.featured,is_published:publishNow&&row.published,
        sort_order:existingItem?.sort_order??(state.items.length+imported+updated+1)
      };
      const {error}=await client.rpc('moon_save_menu_item',{p_item_id:existingItem?.id||null,p_item:payload,p_variants:row.variants});
      if(error)throw error;
      if(existingItem)updated++;else imported++;
      knownSlugs.add(slug);
      if(category&&!state.categories.some(item=>item.id===category.id))state.categories.push(category);
    }catch(error){errors.push(`Row ${row.line} (${row.name}): ${error.message||'Import failed.'}`);}
    const status=$('#moon-menu-import-status');
    if(status)status.textContent=`Imported ${imported} of ${rows.length}…`;
  }
  await audit('bulk_import','menu_item','',`Bulk import created ${imported} and updated ${updated} menu items; ${errors.length} row issues.`);
  state.menuImportRows=[];state.menuImportErrors=[];
  await loadAdminData();
  if(errors.length)toast(`Created ${imported}, updated ${updated} items. ${errors.length} rows need attention; check the import report before retrying.`,'error');
  else toast(`Successfully processed ${imported+updated} menu items (${imported} new, ${updated} updated). Publication still follows the explicit review option.`);
}

function checked(form,name) { return Boolean(form.elements[name]?.checked); }
function fieldVal(form,name) { return String(new FormData(form).get(name)||'').trim(); }
async function saveItem(form) {
  const id=form.dataset.id||null;
  if(form.dataset.moonImageUploading==='true')throw new Error('Please wait for the product image upload to finish before saving.');
  await validateAdminImageFields(form);
  const name=fieldVal(form,'name');
  const category_id=fieldVal(form,'category_id');
  const base_price=Number(fieldVal(form,'base_price'));
  if(!name||!category_id||!Number.isFinite(base_price)||base_price<0)throw new Error('Enter a product name, category, and valid non-negative price.');
  if(!state.categories.some(category=>category.id===category_id))throw new Error('That category is no longer available. Refresh the menu and try again.');
  const variants=parseVariants(fieldVal(form,'variants'));
  if(String(fieldVal(form,'variants')||'').trim()&&variants.length!==String(fieldVal(form,'variants')).split(',').filter(Boolean).length)throw new Error('Check the sizes field. Use a format such as Small:95, Medium:115.');
  const sales_count=Number(fieldVal(form,'sales_count')||0);
  if(!Number.isInteger(sales_count)||sales_count<0)throw new Error('Sales count must be a whole number of zero or greater.');
  const payload={
    name,name_ar:fieldVal(form,'name_ar'),slug:uniqueMenuItemSlug(name,id),category_id,sales_count,
    description:fieldVal(form,'description'),description_ar:fieldVal(form,'description_ar'),
    image_url:fieldVal(form,'image_url'),base_price,
    currency:fieldVal(form,'currency').toUpperCase()||state.settings.currency||'EGP',
    tags:parseList(fieldVal(form,'tags')),allergens:parseList(fieldVal(form,'allergens')),
    is_available:checked(form,'is_available'),is_featured:checked(form,'is_featured'),
    is_published:checked(form,'is_published'),
    sort_order:id?(state.items.find(item=>item.id===id)?.sort_order||state.items.length+1):state.items.length+1
  };
  const {data:itemId,error}=await client.rpc('moon_save_menu_item',{
    p_item_id:id,p_item:payload,p_variants:variants
  });
  if(error)throw error;
  void audit(id?'update':'create','menu_item',itemId,`${id?'Updated':'Created'} menu item: ${name}`);
  state.modal=null;
  form.dataset.moonSaving='false';
  form.dataset.moonDirty='false';
  toast('Menu item saved.');
  void loadAdminData({silent:true,renderAfter:true});
}
async function deleteAdminRecord(table,id){
  const {data,error}=await client.from(table).delete().eq('id',id).select('id').maybeSingle();
  if(error)throw error;
  if(!data?.id)throw new Error('No record was deleted. Refresh the catalogue and check that your account still has permission to manage this section.');
  return data.id;
}
async function deleteItem(id) {
  const item=state.items.find(entry=>entry.id===id);
  if(!item)throw new Error('This product is no longer in the catalogue. Refresh and try again.');
  if(!confirm('Delete “'+item.name+'”? Its variants and offer links will also be removed. This cannot be undone.'))return;
  await deleteAdminRecord('menu_items',id);
  state.items=state.items.filter(entry=>entry.id!==id);
  void audit('delete','menu_item',id,'Deleted menu item: '+item.name);
  toast('Deleted '+item.name+'.');
  renderPreservingViewport();
  void loadAdminData({silent:true,renderAfter:true});
}
function addCategory(){state.modal={type:"category-form",category:null};renderModal();}
async function saveOffer(form) {
  await validateAdminImageFields(form);
  const id=form.dataset.id; const title=fieldVal(form,'title'); if(!title)throw new Error('Add an offer title.');
  const toIso=name=>{const value=fieldVal(form,name);return value?new Date(value).toISOString():null;};
  const payload={title,title_ar:fieldVal(form,'title_ar'),slug:slugify(title),description:fieldVal(form,'description'),description_ar:fieldVal(form,'description_ar'),offer_type:fieldVal(form,'offer_type'),offer_price:fieldVal(form,'offer_price')===''?null:Number(fieldVal(form,'offer_price')),discount_amount:fieldVal(form,'discount_amount')===''?null:Number(fieldVal(form,'discount_amount')),image_url:fieldVal(form,'image_url'),starts_at:toIso('starts_at'),ends_at:toIso('ends_at'),timezone:fieldVal(form,'timezone')||'Africa/Cairo',terms:fieldVal(form,'terms'),terms_ar:fieldVal(form,'terms_ar'),status:fieldVal(form,'status'),is_published:checked(form,'is_published'),sort_order:id?(state.offers.find(x=>x.id===id)?.sort_order||state.offers.length+1):state.offers.length+1};
  if(payload.starts_at&&payload.ends_at&&Date.parse(payload.starts_at)>Date.parse(payload.ends_at))throw new Error('Offer end time must be after its start time.');
  const query=id?client.from('offers').update(payload).eq('id',id).select().single():client.from('offers').insert(payload).select().single(); const {data,error}=await query; if(error)throw error;
  const selectedIds=[...new Set(new FormData(form).getAll('menu_item_ids').map(String).filter(Boolean))];
  const {error:removeLinksError}=await client.from('offer_items').delete().eq('offer_id',data.id);if(removeLinksError)throw removeLinksError;
  if(selectedIds.length){const {error:insertLinksError}=await client.from('offer_items').insert(selectedIds.map(menu_item_id=>({offer_id:data.id,menu_item_id})));if(insertLinksError)throw insertLinksError;}
  await audit(id?'update':'create','offer',data.id,`${id?'Updated':'Created'} offer: ${title}`); state.modal=null; form.dataset.moonSaving='false';form.dataset.moonDirty='false';toast('Offer saved.'); await loadAdminData();
}
async function deleteOffer(id) {
  const offer=state.offers.find(entry=>entry.id===id);
  if(!offer)throw new Error('This offer is no longer in the catalogue. Refresh and try again.');
  if(!confirm('Delete offer “'+offer.title+'”? This cannot be undone.'))return;
  await deleteAdminRecord('offers',id);
  state.offers=state.offers.filter(entry=>entry.id!==id);
  void audit('delete','offer',id,'Deleted offer: '+offer.title);
  toast('Offer deleted.');
  renderPreservingViewport();
  void loadAdminData({silent:true,renderAfter:true});
}
function readSettingsForm(form) {
  const fd=new FormData(form); const next={...state.draftSettings};
  for(const [key,value] of fd.entries()) if(key!=='intent') next[key]=String(value).trim();
  next.brandName=next.brandName||'MOON'; next.currency=(next.currency||'EGP').toUpperCase(); next.tourVersion=Math.max(1,Number(next.tourVersion)||1); return next;
}
async function saveSettings(form,intent) {
  await validateAdminImageFields(form);
  const next=readSettingsForm(form);
  if(!/^[A-Z]{3}$/.test(next.currency))throw new Error('Currency must be a three-letter code, such as EGP or USD.');
  const latitude=String(next.mapLatitude||'').trim(),longitude=String(next.mapLongitude||'').trim();
  if(Boolean(latitude)!==Boolean(longitude))throw new Error('Enter both map coordinates, or leave both empty.');
  if(latitude&&longitude){
    const lat=Number(latitude),lng=Number(longitude);
    if(!Number.isFinite(lat)||lat< -90||lat>90||!Number.isFinite(lng)||lng< -180||lng>180)
      throw new Error('Map coordinates are invalid. Latitude must be between -90 and 90 and longitude between -180 and 180.');
  }
  state.draftSettings=next;
  const {error:draftError}=await client.from('site_settings_drafts').upsert({id:'main',config:next,updated_by:state.session.user.id,updated_at:new Date().toISOString()}); if(draftError)throw draftError;
  await audit('save_draft','site_settings','main','Saved global settings draft');
  if(intent==='publish') {
    const {error:publishError}=await client.from('site_settings_public').upsert({id:'main',config:next,updated_at:new Date().toISOString()}); if(publishError)throw publishError;
    state.settings={...DEFAULT_SETTINGS,...next}; await audit('publish','site_settings','main','Published global settings'); applyBranding(); await loadContent();
    toast('Settings published across the public website.');
  } else toast('Draft saved. The public site is unchanged.');
  render();
}
async function saveTourStep(form) {
  const id=form.closest('[data-step-id]').dataset.stepId; const title=fieldVal(form,'title');const title_ar=fieldVal(form,'title_ar');const body=fieldVal(form,'body');const body_ar=fieldVal(form,'body_ar'); const icon=fieldVal(form,'icon')||'✦';const target_selector=fieldVal(form,'target_selector');
  const {error}=await client.from('tour_steps').update({title,title_ar,body,body_ar,icon,target_selector,updated_at:new Date().toISOString()}).eq('id',id);if(error)throw error; await audit('update','tour_step',id,`Updated tour step ${title}`); form.dataset.moonSaving='false';form.dataset.moonDirty='false';toast('Tour step saved.'); await loadAdminData();
}
async function saveTourSettings(form) {
  const fd=new FormData(form); state.draftSettings={...state.draftSettings,tourEnabled:checked(form,'tourEnabled'),tourVersion:Math.max(1,Number(fd.get('tourVersion'))||1)};
  const {error:draftError}=await client.from('site_settings_drafts').upsert({id:'main',config:state.draftSettings,updated_by:state.session.user.id,updated_at:new Date().toISOString()}); if(draftError)throw draftError;
  const {error:pubError}=await client.from('site_settings_public').upsert({id:'main',config:state.draftSettings,updated_at:new Date().toISOString()});if(pubError)throw pubError;
  state.settings={...state.settings,...state.draftSettings};await audit('publish','tour_settings','main','Updated tour settings');form.dataset.moonSaving='false';form.dataset.moonDirty='false';toast('Tour settings published.');await loadContent();await loadAdminData();
}
async function loadProfiles() {
  const root=$('#profiles-list');
  if(!root||!client||!canManageStaff())return;
  const {data,error}=await client.from('profiles').select('id,email,display_name,role,created_at,last_seen_at,is_active').order('created_at');
  if(error){root.innerHTML=`<div class="notice">Unable to load team: ${esc(error.message)}</div>`;return;}
  state.teamProfiles=data||[];
  const owner=state.profile.role==='owner';
  root.innerHTML=`<div class="admin-table-wrap"><table class="admin-table moon-team-table"><thead><tr><th>Team member</th><th>Rank</th><th>Last active</th><th>Controls</th></tr></thead><tbody>${state.teamProfiles.map(member=>{
    const isSelf=member.id===state.session?.user?.id,isOwner=member.role==='owner',active=member.is_active!==false;
    const memberRank=roleRank(member.role);
    const canControl=!isSelf&&!isOwner&&memberRank<roleRank()&&hasPermission('staff.manage');
    const selectable=owner&&active&&!isSelf&&!isOwner;
    const rankControl=selectable?`<select data-action="staff-role" data-id="${esc(member.id)}" class="role-select">${state.staffRoles.filter(role=>role.is_active&&role.slug!=='owner'&&Number(role.rank)<roleRank()).map(role=>`<option value="${esc(role.slug)}" ${member.role===role.slug?'selected':''}>${esc(role.label)}</option>`).join('')}</select>`:`<span class="moon-rank-pill rank-${esc(member.role)}">${esc(roleLabel(member.role))}</span>`;
    const stateLabel=active?(member.last_seen_at?'Active':'Invited · awaiting sign-in'):'Access paused';
    const lastSeen=!active?'Access paused by an administrator':member.last_seen_at?'Last seen · '+new Intl.DateTimeFormat('en-EG',{dateStyle:'medium',timeStyle:'short'}).format(new Date(member.last_seen_at)):'Awaiting first sign-in';
    return `<tr class="${active?'':'moon-staff-paused'}"><td><strong>${esc(member.display_name||'MOON Team')}</strong><br><small>${esc(member.email||member.id)}</small></td><td>${rankControl}</td><td><span class="status ${active?'':'off'}">${esc(stateLabel)}</span><br><small>${esc(lastSeen)}</small></td><td>${canControl?`<button class="button ghost small" data-action="toggle-staff-active" data-id="${esc(member.id)}" data-active="${active?'true':'false'}">${active?'PAUSE ACCESS':'RESTORE ACCESS'}</button>`:isSelf?'<span class="status">You</span>':isOwner?'<span class="status">Owner</span>':''}</td></tr>`;
  }).join('')||'<tr><td colspan="4">No team members yet.</td></tr>'}</tbody></table></div>`;
}
async function loadAudit() {
  const root=$('#audit-list');if(!root||!client)return;const {data,error}=await client.from('audit_logs').select('id,actor_id,action,entity_type,entity_id,summary,created_at').order('created_at',{ascending:false}).limit(20);
  if(error){root.innerHTML=`<div class="notice">Unable to load activity: ${esc(error.message)}</div>`;return;}
  root.innerHTML=(data||[]).length?`<div class="admin-list">${data.map(log=>`<div class="admin-list-row"><div><h3>${esc(log.summary||`${log.action} · ${log.entity_type}`)}</h3><p>${esc(log.action)} · ${esc(log.entity_type)} · ${esc(new Date(log.created_at).toLocaleString())}</p></div><span class="status">Recorded</span></div>`).join('')}</div>`:'<p style="font-size:11px;color:#85847b">No activity has been recorded yet.</p>';
}

// Central, delegated event handling keeps the app small and works for dynamically rendered content.
document.addEventListener('error', event => {
  const image=event.target;
  if(!(image instanceof HTMLImageElement))return;
  const fallback=image.dataset.imageFallback;
  if(!fallback||image.dataset.fallbackApplied==='true')return;
  image.dataset.fallbackApplied='true';
  image.src=fallback;
}, true);

document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&bookFullscreenIsActive())void exitBookFullscreen();
});

document.addEventListener('click', async event => {
  const openMobileNav=$('.main-nav.open');
  if(openMobileNav&&!openMobileNav.contains(event.target)&&!event.target.closest('.mobile-toggle')) setMobileNavigation(false,$('.mobile-toggle'));
  const stop=event.target.closest('[data-stop-close]'); if(stop) event.stopPropagation();
  const link=event.target.closest('a[data-link]');
  if(link && !event.metaKey && !event.ctrlKey && !event.shiftKey && link.target!=='_blank') { event.preventDefault(); setRoute(link.getAttribute('href')); return; }
  const button=event.target.closest('[data-action]'); if(!button)return;
  if(button.classList.contains('modal-backdrop')&&event.target!==button)return;
  const action=button.dataset.action;
  try {
    if(action==='book-fullscreen') await enterBookFullscreen();
    else if(action==='book-fullscreen-exit') await exitBookFullscreen();
    else if(action==='mobile-search') {
      if(state.route!=='/menu')setRoute('/menu');
      requestAnimationFrame(()=>$('#menu-search')?.focus({preventScroll:true}));
    }
    else if(action==='open-connect') { state.modal={type:'connect'};renderModal();$('.moon-connect-sheet .modal-close')?.focus(); }
    else if(action==='menu-view') {
      state.menuPresentation=button.dataset.view==='book'?'book':'quick';
      try{localStorage.setItem('moon-menu-view',state.menuPresentation);}catch{}
      updateMenuResults();
      $$('.moon-menu-view-switch [data-view]').forEach(node=>{
        const selected=node.dataset.view===state.menuPresentation;
        node.classList.toggle('active',selected);
        node.setAttribute('aria-pressed',String(selected));
      });
    }
    else if(action==='admin-theme') {
      state.adminTheme=state.adminTheme==='dark'?'light':'dark';
      try{localStorage.setItem('moon-admin-theme',state.adminTheme);}catch{}
      const shell=$('.admin-shell');if(shell)shell.dataset.adminTheme=state.adminTheme;
      button.textContent=state.adminTheme==='dark'?'LIGHT MODE ☼':'DARK MODE ◐';
    }
    else if(action==='delete-staff-role') await deleteStaffRole(button.dataset.slug);
    else if(action==='refresh-content') { button.disabled=true; await loadContent(); render(); button.disabled=false; }
    else if(action==='refresh-live') { if(isDirtyAdminForm()){toast('Save or close your current edit before applying live changes.','error');return;} await loadAdminData({silent:false,renderAfter:true}); if(state.adminSection==='access'){await Promise.all([loadProfiles(),loadAudit()]);} }
    else if(action==='reload-team') { await Promise.all([loadProfiles(),loadAudit()]); }
    else if(action==='toggle-availability') { const nextAvailable=button.dataset.available!=='true';button.disabled=true;try{await setItemAvailability(button.dataset.id,nextAvailable);}finally{button.disabled=false;} }
    else if(action==='toggle-staff-active') await setStaffActive(button.dataset.id,button.dataset.active!=='true');
    else if(action==='mobile-nav') {
      const nav=$('#main-nav');
      setMobileNavigation(!nav?.classList.contains('open'),button);
    }
    else if(action==='dismiss-announcement') { const bar=button.closest('.announcement-bar');bar?.remove(); }
    else if(action==='category-filter') {
      state.activeCategory=button.dataset.category||'all';
      updateMenuResults();
      const selected=$('.category-pills [data-category]').find(element=>element.dataset.category===state.activeCategory);
      selected?.scrollIntoView({block:'nearest',inline:'nearest',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
    }
    else if(action==='book-next') turnMenuBook('next');
    else if(action==='book-prev') turnMenuBook('prev');
    else if(action==='book-jump-category') {
      const target=Math.max(0,Number(button.dataset.bookIndex)||0);
      state.menuBookPageIndex=window.matchMedia('(max-width: 760px)').matches?target:Math.floor(target/2)*2;
      updateMenuBook();
    }
    else if(action==='run-menu-zip-import') await importMenuPackageZip(button);
    else if(action==='publish-source-menu') await publishSourceMenuCatalog(button);
    else if(action==='download-menu-template') downloadMenuImportTemplate();
    else if(action==='preview-menu-import') await previewMenuImport();
    else if(action==='run-menu-import') await runMenuImport(button);
    else if(action==='refresh-insights') { await loadAdminInsights(true);renderPreservingViewport(); }
    else if(action==='review-approve') await moderateReview(button.dataset.id,'approved');
    else if(action==='review-hide') await moderateReview(button.dataset.id,'hidden');
    else if(action==='product-detail') {
      trackSiteEvent('product_view',state.route,button.dataset.id);
      modalReturnFocus=button;
      state.modal={type:'product',id:button.dataset.id};
      renderModal();
      $('.modal-close')?.focus();
    }
    else if(action==='close-modal') closeActiveModal();
    else if(action==='new-item') { state.modal={type:'item-form',item:null};renderModal(); }
    else if(action==='edit-item') { state.modal={type:'item-form',item:state.items.find(i=>i.id===button.dataset.id)};renderModal(); }
    else if(action==='delete-item') await deleteItem(button.dataset.id);
    else if(action==='add-category') await addCategory();
    else if(action==='new-event') { state.modal={type:'event-form',event:null};renderModal(); }
    else if(action==='edit-event') { state.modal={type:'event-form',event:state.events.find(entry=>entry.id===button.dataset.id)};renderModal(); }
    else if(action==='delete-event') await deleteEvent(button.dataset.id);
    else if(action==='new-offer') { state.modal={type:'offer-form',offer:null};renderModal(); }
    else if(action==='edit-offer') { state.modal={type:'offer-form',offer:state.offers.find(o=>o.id===button.dataset.id)};renderModal(); }
    else if(action==='delete-offer') await deleteOffer(button.dataset.id);
    else if(action==='admin-nav') { state.adminSection=button.dataset.section;setRoute(adminPath(state.adminSection)); if(state.adminSection==='access'){await loadProfiles();await loadAudit();} if(state.adminSection==='insights'){await loadAdminInsights(true);renderPreservingViewport();} }
    else if(action==='sign-out') await signOut();
    else if(action==='tour-replay') { sessionStorage.setItem('moon-tour-session-skip','1');if(state.route!=='/')setRoute('/');state.tourIndex=0;state.tourVisible=true;window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});renderTour(); }
    else if(action==='tour-next') { const steps=state.tourSteps.filter(s=>s.is_published!==false);if(state.tourIndex>=steps.length-1)completeTour();else{state.tourIndex++;renderTour();} }
    else if(action==='tour-back') { state.tourIndex=Math.max(0,state.tourIndex-1);renderTour(); }
    else if(action==='tour-skip') { sessionStorage.setItem('moon-tour-session-skip','1');completeTour(); }
    else if(action==='reload-audit') await loadAudit();
    else if(action==='admin-menu-filter') { $$('.admin-tabs [data-action="admin-menu-filter"]').forEach(el=>el.classList.toggle('active',el===button));filterAdminMenuRows(); }
  } catch(error) { console.error(error); toast(error.message||'Something went wrong. Please try again.','error'); }
});

document.addEventListener('input', event => {
  if(event.target.matches('form input,form textarea,form select')){const form=event.target.closest('form');if(form&&form.id!=='menu-search')form.dataset.moonDirty='true';}
  if(event.target.id==='admin-menu-search')filterAdminMenuRows();
  if(event.target.id==='menu-search') {
    state.menuSearch=event.target.value;
    updateMenuResults();
    clearTimeout(moonSearchAnalyticsTimer);
    if(state.menuSearch.trim().length>1)moonSearchAnalyticsTimer=window.setTimeout(()=>trackSiteEvent('menu_search',state.route),1100);
  }
  if(event.target.name==='product-variant') {
    const price=event.target.dataset.variantPrice;
    const currency=state.items.find(item=>item.id===state.modal?.id)?.currency||state.settings.currency;
    const modal=$('.product-modal-copy .modal-price');
    const item=state.items.find(entry=>entry.id===state.modal?.id);
    if(modal&&item)modal.innerHTML=menuPriceDisplay(item,price);
  }
  if(event.target.name==='accent'||event.target.name==='ink'||event.target.name==='paper') { const form=event.target.form;if(form?.id==='settings-form'){const value=event.target.value;if(/^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(value))document.documentElement.style.setProperty(`--${event.target.name}`,value);} }
});

document.addEventListener('click',event=>{
  const submit=event.target.closest?.('#item-form button[type="submit"]');
  if(submit)submit.dataset.moonClickSubmit='true';
},true);
document.addEventListener('input',event=>{
  const input=event.target;
  if(input instanceof HTMLInputElement&&input.matches('[data-image-url-target]'))scheduleAdminImagePreview(input);
});
document.addEventListener('paste',event=>{
  const input=event.target;
  if(input instanceof HTMLInputElement&&input.matches('[data-image-url-target]'))window.setTimeout(()=>void previewAdminImageUrl(input),0);
});
document.addEventListener('blur',event=>{
  const input=event.target;
  if(input instanceof HTMLInputElement&&input.matches('[data-image-url-target]'))void previewAdminImageUrl(input);
},true);
document.addEventListener('submit', async event => {
  const form=event.target;
  if(!(form instanceof HTMLFormElement))return;
  if(form.classList.contains('staff-role-create-form')){
    event.preventDefault();form.dataset.moonDirty='false';form.dataset.moonSaving='true';
    try{await createStaffRole(form);}catch(error){toast(error.message||'Unable to create rank.','error');}
    finally{form.dataset.moonSaving='false';form.dataset.moonDirty='false';}
    return;
  }
  if(form.classList.contains('staff-role-edit-form')){
    event.preventDefault();form.dataset.moonDirty='false';form.dataset.moonSaving='true';
    try{await saveStaffRoleDefinition(form);}catch(error){toast(error.message||'Unable to save rank.','error');}
    finally{form.dataset.moonSaving='false';form.dataset.moonDirty='false';}
    return;
  }
  if(form.id==='customer-review-form'){
    event.preventDefault();
    const feedback=$('#review-feedback');
    const honeypot=fieldVal(form,'website');
    if(honeypot)return;
    const rating=Number(fieldVal(form,'rating'));
    if(!Number.isInteger(rating)||rating<1||rating>5){if(feedback)feedback.textContent=state.language==='ar'?'اختر عدد النجوم أولاً.':'Choose a star rating first.';return;}
    const submit=$('button[type="submit"]',form);if(submit)submit.disabled=true;
    try{
      const payload={display_name:fieldVal(form,'display_name')||'MOON Guest',rating,message:fieldVal(form,'message'),locale:state.language,status:'pending'};
      const {error}=await client.from('customer_reviews').insert(payload);
      if(error)throw error;
      form.reset();
      if(feedback)feedback.textContent=state.language==='ar'?'شكرًا لك. تم إرسال تقييمك للمراجعة قبل النشر.':'Thank you. Your review has been submitted for approval.';
      toast(state.language==='ar'?'شكرًا لمشاركة رأيك.':'Thanks for sharing your feedback.');
    }catch(error){
      if(feedback)feedback.textContent=state.language==='ar'?'تعذر إرسال التقييم. حاول مرة أخرى.':error.message||'Unable to submit your review right now.';
    }finally{if(submit)submit.disabled=false;}
    return;
  }
  if(form.id==='staff-invite-form'){
    event.preventDefault();form.dataset.moonDirty='false';form.dataset.moonSaving='true';
    try{await inviteStaff(form);}
    catch(error){toast(error.message||'Unable to send invitation.','error');}
    finally{form.dataset.moonSaving='false';form.dataset.moonDirty='false';}
    return;
  }
  if(form.id==='admin-login-form'){
    event.preventDefault();form.dataset.moonDirty='false';form.dataset.moonSaving='true';
    try{if(client)await signIn(form);}
    finally{form.dataset.moonSaving='false';form.dataset.moonDirty='false';}
    return;
  }
  if(form.id==='item-form'){
    event.preventDefault();
    const submitter=event.submitter||form.querySelector('button[type="submit"][data-moon-click-submit="true"]');
    if(submitter?.dataset.moonClickSubmit!=='true'){
      const imageInput=form.querySelector('[data-image-url-target]');
      if(imageInput)void previewAdminImageUrl(imageInput);
      return;
    }
    delete submitter.dataset.moonClickSubmit;
    form.dataset.moonDirty='false';form.dataset.moonSaving='true';
    const submit=$('button[type="submit"]',form);
    const originalLabel=submit?.textContent||'CREATE ITEM';
    if(submit){submit.disabled=true;submit.textContent='SAVING ITEM…';}
    const msg=$('#item-form-error');
    if(msg)msg.textContent='';
    try{await saveItem(form);}
    catch(error){
      form.dataset.moonSaving='false';form.dataset.moonDirty='true';
      const message=error.message||'Unable to save menu item.';
      if(msg)msg.textContent=message;
      if(submit){submit.disabled=false;submit.textContent=originalLabel;}
      toast(message,'error');
    }
    return;
  }
  if(form.id==='event-form'){
    event.preventDefault();form.dataset.moonDirty='false';form.dataset.moonSaving='true';
    const submit=$('button[type="submit"]',form);if(submit)submit.disabled=true;
    const msg=$('#event-form-error');
    try{await saveEvent(form);}
    catch(error){form.dataset.moonSaving='false';form.dataset.moonDirty='true';if(msg)msg.textContent=error.message||'Unable to save event.';if(submit)submit.disabled=false;toast(error.message||'Unable to save event.','error');}
    return;
  }
  if(form.id==='offer-form'){
    event.preventDefault();form.dataset.moonDirty='false';form.dataset.moonSaving='true';
    const submit=$('button[type="submit"]',form);if(submit)submit.disabled=true;
    const msg=$('#offer-form-error');
    try{await saveOffer(form);}
    catch(error){form.dataset.moonSaving='false';form.dataset.moonDirty='true';if(msg)msg.textContent=error.message||'Unable to save offer.';if(submit)submit.disabled=false;}
    return;
  }
  if(form.id==='settings-form'){
    event.preventDefault();form.dataset.moonDirty='false';form.dataset.moonSaving='true';
    const submitter=event.submitter;const intent=submitter?.value||'draft';const msg=$('#settings-feedback');
    try{if(msg)msg.textContent='Saving…';await saveSettings(form,intent);if(msg&&form.isConnected)msg.textContent=intent==='publish'?'Published successfully.':'Draft saved. Not visible publicly yet.';}
    catch(error){form.dataset.moonSaving='false';form.dataset.moonDirty='true';console.error(error);if(msg)msg.textContent=error.message||'Unable to save settings.';toast(error.message||'Unable to save settings.','error');}
    return;
  }
  if(form.id==='tour-settings-form'){
    event.preventDefault();form.dataset.moonDirty='false';form.dataset.moonSaving='true';
    try{await saveTourSettings(form);}
    catch(error){form.dataset.moonSaving='false';form.dataset.moonDirty='true';toast(error.message||'Unable to save tour settings.','error');}
    return;
  }
  if(form.classList.contains('tour-step-form')){
    event.preventDefault();form.dataset.moonDirty='false';form.dataset.moonSaving='true';
    const submit=$('button[type="submit"]',form);if(submit)submit.disabled=true;
    try{await saveTourStep(form);}
    catch(error){form.dataset.moonSaving='false';form.dataset.moonDirty='true';toast(error.message||'Unable to save tour step.','error');if(submit)submit.disabled=false;}
    return;
  }
});

document.addEventListener('keydown', event => {
  if(event.key==='Enter'&&!event.isComposing&&event.target instanceof HTMLInputElement){
    const form=event.target.form;
    if(form&&['item-form','offer-form','category-form'].includes(form.id)){
      event.preventDefault();
      if(event.target.matches('[data-image-url-target]')){
        const imageInput=event.target;
        imageInput.blur();
        void previewAdminImageUrl(imageInput);
      }
      return;
    }
  }
  if(event.key==='Escape'&&$('.main-nav.open')&&!$('.modal-root [role="dialog"],.moon-palette-overlay.is-open,.moon-command-overlay.is-open')) {
    setMobileNavigation(false,$('.mobile-toggle'));
  }
  const dialog=$('.modal-root [role="dialog"]');
  if(!dialog && state.route==='/menu' && !$('.moon-palette-overlay.is-open,.moon-command-overlay.is-open')) {
    const typing=/input|textarea|select/i.test(event.target?.tagName||'')||event.target?.isContentEditable;
    if(!typing && (event.key==='ArrowRight'||event.key==='ArrowLeft')) {
      event.preventDefault();
      const forward=state.language==='ar'?event.key==='ArrowLeft':event.key==='ArrowRight';
      turnMenuBook(forward?'next':'prev');
      return;
    }
  }
  if(!dialog)return;
  if(event.key==='Escape') {
    event.preventDefault();
    closeActiveModal();
    return;
  }
  if(event.key!=='Tab')return;
  const focusable=[...dialog.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')]
    .filter(element=>!element.hidden && element.getClientRects().length);
  if(!focusable.length){event.preventDefault();return;}
  const first=focusable[0],last=focusable[focusable.length-1];
  if(!dialog.contains(document.activeElement)) {
    event.preventDefault();first.focus();
  } else if(event.shiftKey&&document.activeElement===first) {
    event.preventDefault();last.focus();
  } else if(!event.shiftKey&&document.activeElement===last) {
    event.preventDefault();first.focus();
  }
});

document.addEventListener('change', async event => {
  const target=event.target;
  if(target.matches('[data-action="staff-role"]')) {try{await updateStaffRole(target.dataset.id,target.value);}catch(error){toast(error.message||'Unable to update team rank.','error');await loadProfiles();}}
  if(target.matches('form input,form textarea,form select')){const form=target.closest('form');if(form&&form.id!=='menu-search')form.dataset.moonDirty='true';}
});

let moonBookSwipeStart=null,moonBookSwipedAt=0;
document.addEventListener('pointerdown',event=>{
  if(!event.isPrimary||event.button>0)return;
  if(!event.target.closest('#moon-book-fullscreen-shell')||event.target.closest('.moon-book-page-controls,.moon-book-fullscreen-bar'))return;
  moonBookSwipeStart={x:event.clientX,y:event.clientY};
},{passive:true});
document.addEventListener('pointerup',event=>{
  if(!moonBookSwipeStart)return;
  const start=moonBookSwipeStart;moonBookSwipeStart=null;
  const dx=event.clientX-start.x,dy=event.clientY-start.y;
  if(Math.abs(dx)<45||Math.abs(dx)<Math.abs(dy)*1.2)return;
  moonBookSwipedAt=Date.now();
  const forward=state.language==='ar'?dx>0:dx<0;
  turnMenuBook(forward?'next':'prev');
},{passive:true});
document.addEventListener('pointercancel',()=>{moonBookSwipeStart=null;},{passive:true});
document.addEventListener('dragstart',event=>{if(event.target.closest?.('#moon-book-fullscreen-shell'))event.preventDefault();});
// A swipe that ends on a product must not also open it.
window.addEventListener('click',event=>{
  if(Date.now()-moonBookSwipedAt<350&&event.target.closest('#moon-book-stage')){event.preventDefault();event.stopPropagation();}
},true);

// A short, soft tick for every clickable control, synthesised so there is no file to load.
let moonAudio=null;
function playMoonClick(){
  try{
    moonAudio=moonAudio||new (window.AudioContext||window.webkitAudioContext)();
    void moonAudio.resume();
    [1046,1568].forEach((pitch,i)=>{const t=moonAudio.currentTime+i*.045,o=moonAudio.createOscillator(),v=moonAudio.createGain();
      o.frequency.value=pitch;v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(.045,t+.008);v.gain.exponentialRampToValueAtTime(.0001,t+.18);
      o.connect(v).connect(moonAudio.destination);o.start(t);o.stop(t+.2);});
  }catch(error){console.debug('MOON click sound unavailable:',error);}
}
window.addEventListener('click',event=>{
  const control=event.target.closest?.('button,a[href],[role="button"],summary,.moon-rating-input label,input[type="checkbox"],input[type="submit"]');
  if(event.isTrusted&&control&&!control.disabled)playMoonClick();
},true);

// Fetch every product and event picture once, so later page changes paint from cache.
const moonWarmImages=new Map();
function warmPublicImages(){
  if(navigator.connection?.saveData)return;
  const template=document.createElement('template');
  template.innerHTML=state.items.map(productCard).join('')+state.offers.map(offer=>`<img src="${esc(safeImage(offer.image_url))}">`).join('');
  const queue=[...template.content.querySelectorAll('img')].filter(image=>!moonWarmImages.has(image.getAttribute('src')));
  const next=()=>{
    const source=queue.shift();
    if(!source)return;
    const image=new Image();
    moonWarmImages.set(source.getAttribute('src'),image);
    image.onload=image.onerror=next;
    for(const name of ['sizes','srcset','src']){const value=source.getAttribute(name);if(value)image.setAttribute(name,value);}
  };
  for(let i=0;i<4;i++)next();
}
window.addEventListener('popstate', async () => {
  const nextRoute=currentRoute();
  if(nextRoute.startsWith('/moon-control')){
    state.route=nextRoute;state.modal=null;state.tourVisible=false;render();
    if(client)await ensureAdminSession();
  }else{
    if(client&&!state.realtimeChannel)subscribeToLiveUpdates();
    setRoute(nextRoute,{popstate:true});
  }
});

let moonLastScrollY=window.scrollY,moonScrollFrame=0;
window.addEventListener('scroll',()=>{
  if(moonScrollFrame)return;
  moonScrollFrame=requestAnimationFrame(()=>{
    moonScrollFrame=0;
    const header=document.querySelector('[data-moon-site-header]');
    if(!header)return;
    const current=window.scrollY,delta=current-moonLastScrollY;
    if(current<36||delta< -5)header.classList.remove('is-scroll-hidden');
    else if(delta>7&&!document.querySelector('.moon-connect-sheet,.modal-root [role="dialog"]'))header.classList.add('is-scroll-hidden');
    moonLastScrollY=current;
  });
},{passive:true});

async function boot() {
  const introStartedAt=Date.now();
  // Translate the static cup loader immediately for returning Arabic visitors.
  if(state.language==='ar')applyLanguageToDOM(document.body);
  state.route=currentRoute();
  if(state.route==='/about'){state.route='/';history.replaceState({},'','/');}
  const initialRoute=state.route;
  const adminRoute=initialRoute.startsWith('/moon-control');
  let publicLoad=null;
  if(!adminRoute){
    if(client)subscribeToLiveUpdates();
    publicLoad=loadContent();
    // Show the real page promptly; the live catalogue can finish loading behind it.
    await Promise.race([publicLoad,new Promise(resolve=>window.setTimeout(resolve,850))]);
  }else if(client){
    await ensureAdminSession({deferRender:true});
  }else{
    state.adminLoading=false;
  }
  await waitForMoonBootIntro(introStartedAt);
  await dismissMoonBootLoader();
  render();
  if(publicLoad)void publicLoad.then(()=>{
    // Live catalogue results may finish after a visitor has already changed routes.
    // Refresh whichever public page is currently visible without showing a loader.
    if(!state.route.startsWith('/moon-control')){renderPreservingViewport();warmPublicImages();}
  });
  if(!adminRoute)trackSiteEvent('page_view',state.route);
  if(client) client.auth.onAuthStateChange((_event,session)=>{
    // Token refreshes are expected; re-check permissions on sign-in/out transitions only.
    if(_event==='SIGNED_OUT') {state.session=null;state.profile=null;state.realtimePending=false;subscribeToLiveUpdates();if(state.route.startsWith('/moon-control'))render();}
    // Successful password sign-in and invitation-link boot both load permissions explicitly; avoid a duplicate session refresh here.
  });
}

// MOON Control additions: uploadable public images, category editing, and promo-code management.
Object.assign(DEFAULT_SETTINGS, {
  facebook:'',messenger:'',tiktok:'',youtube:'',snapchat:'',xSocial:'',
  aboutImage:'https://images.unsplash.com/photo-1445116572660-236099ec97a0?auto=format&fit=crop&w=1100&q=85',
  aboutPageImage:'https://images.unsplash.com/photo-1445116572660-236099ec97a0?auto=format&fit=crop&w=1200&q=85',
  visitImage:'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1100&q=85',
  visitPageImage:'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1200&q=85',
  heroNote:'GOOD COFFEE. A LITTLE MORE ROOM TO BREATHE.',
  heroCaptionTitle:'Stay for the moment.', heroCaptionSub:'MADE THOUGHTFULLY, ALWAYS', heroStamp:'MOON',
  introOne:'Good coffee, without the rush', introTwo:'Little rituals, thoughtfully made', introThree:'Your everyday pause',
  homeMenuEyebrow:'THE MENU, AT A GLANCE', homeMenuTitle:'A few good reasons\nto take a pause.',
  homeMenuDescription:'From the first sip to the last little bite, find something that feels like your kind of moment.',
  homeStoryEyebrow:'A PLACE TO JUST BE', homeQuote:'Make room for the little things that make a day feel good.',
  homeVisitEyebrow:'YOUR NEXT PAUSE', homeVisitTitle:'Make a little\nroom for MOON.',
  menuPageEyebrow:'MADE FOR YOUR KIND OF MOMENT', menuPageTitle:'The menu.',
  menuPageIntro:'Good things, made thoughtfully. Explore the menu, take your time, and find your usual — or your new favourite.',
  offersPageEyebrow:'GOOD THINGS, FROM TIME TO TIME', offersPageTitle:'A little extra.',
  offersPageIntro:'Seasonal combinations, small treats, and thoughtful offers to make your next visit feel even better.',
  aboutPageEyebrow:'A NOTE FROM MOON', aboutPageTitle:'A good thing\nto come back to.',
  aboutPageBody:'We believe a café can be more than a quick stop. It can be a familiar corner, a thoughtful cup, a conversation that runs a little long, or a quiet moment between everything else.',
  aboutPageSecondParagraph:'At MOON, we keep the details considered and the experience easy — so you can enjoy the good things, at your own pace.',
  aboutPageQuote:'The small moments are the ones that make a day.',
  visitPageEyebrow:"WE'LL SAVE YOU A SPOT", visitPageTitle:'Come find us.',
  visitPageIntro:"Whether it's your first visit or part of your routine, here's what you need to make your way to MOON.",
  visitSectionTitle:'Your next pause\nstarts here.', footerKicker:'COFFEE · COMPANY · SLOW MOMENTS'
});;
Object.assign(state.settings,DEFAULT_SETTINGS);
Object.assign(state.draftSettings,DEFAULT_SETTINGS);
state.promoCodes=[];
ADMIN_SECTIONS.push({id:"codes",label:"Discount codes",icon:"%",desc:"Manage promotional codes and their terms."});
const MOON_MEDIA_BUCKET="moon-media";
const MOON_IMAGE_TYPES=["image/jpeg","image/png","image/webp","image/gif","image/avif"];

const adminImagePreviewJobs = new WeakMap();
const adminImagePreviewTimers = new WeakMap();
function previewAdminImageUrl(input) {
  const value=String(input?.value||'').trim();
  const field=input?.closest('.image-field');
  const preview=field?.querySelector('[data-image-preview]');
  const status=field?.querySelector('.upload-status');
  if(!value){
    if(preview){preview.hidden=true;preview.removeAttribute('src');delete preview.dataset.loadedUrl;}
    if(status)status.textContent='No image selected. You can add one later.';
    adminImagePreviewJobs.delete(input);
    return Promise.resolve(true);
  }
  const prior=adminImagePreviewJobs.get(input);
  if(prior?.url===value)return prior.promise;
  let parsed;
  try{parsed=new URL(value);}catch{
    if(status)status.textContent='Enter a complete public image URL.';
    return Promise.resolve(false);
  }
  if(!['https:','http:'].includes(parsed.protocol)){
    if(status)status.textContent='Use a public HTTPS or HTTP image URL.';
    return Promise.resolve(false);
  }
  const imageUrl=normalizeAdminImageUrl(value);
  if(!imageUrl){
    if(status)status.textContent='Use a public direct image URL. Google Drive and Dropbox share links are supported when link access is public.';
    return Promise.resolve(false);
  }
  if(imageUrl!==value)input.value=imageUrl;
  if(preview?.dataset.loadedUrl===imageUrl&&preview.complete&&preview.naturalWidth>0&&!preview.hidden)return Promise.resolve(true);
  if(preview)preview.hidden=true;
  if(status)status.textContent='Loading image preview…';
  let trackedPromise;
  const promise=new Promise(resolve=>{
    const probe=new Image();
    let settled=false,timeoutId=0;
    const finish=loaded=>{
      if(settled)return;
      settled=true;
      window.clearTimeout(timeoutId);
      const stillCurrent=String(input.value||'').trim()===value;
      if(loaded&&stillCurrent&&preview){
        preview.src=imageUrl;
        preview.dataset.loadedUrl=imageUrl;
        preview.hidden=false;
        if(status)status.textContent='Image preview ready. Save when you are ready.';
        resolve(true);
      }else{
        if(stillCurrent){
          if(preview){preview.hidden=true;delete preview.dataset.loadedUrl;}
          if(status)status.textContent='Image not reachable. Set sharing to “Anyone with the link” or paste a direct JPG, PNG, WebP, GIF or AVIF URL.';
        }
        resolve(false);
      }
    };
    timeoutId=window.setTimeout(()=>finish(false),8000);
    probe.onload=()=>finish(true);
    probe.onerror=()=>finish(false);
    probe.src=imageUrl;
    if(probe.complete)finish(probe.naturalWidth>0);
  });
  trackedPromise=promise.finally(()=>{
    if(adminImagePreviewJobs.get(input)?.promise===trackedPromise)adminImagePreviewJobs.delete(input);
  });
  adminImagePreviewJobs.set(input,{url:value,promise:trackedPromise});
  return trackedPromise;
}
function scheduleAdminImagePreview(input,delay=450) {
  const previous=adminImagePreviewTimers.get(input);
  if(previous)window.clearTimeout(previous);
  const timer=window.setTimeout(()=>{
    adminImagePreviewTimers.delete(input);
    void previewAdminImageUrl(input);
  },delay);
  adminImagePreviewTimers.set(input,timer);
}
async function validateAdminImageFields(form) {
  const fields=[...form.querySelectorAll('input[data-image-url-target]')];
  for(const input of fields){
    if(!String(input.value||'').trim())continue;
    const loaded=await previewAdminImageUrl(input);
    if(!loaded){
      const label=input.closest('.image-field')?.querySelector('label')?.textContent?.trim()||'Image';
      throw new Error(label+' could not be loaded. Paste a direct public image link or upload the image file.');
    }
  }
  return true;
}
function imageField(name,label,value,hint) {
  const id="moon-image-"+name.replace(/[^a-z0-9_-]/gi,"-");
  const current=value?safeExternal(value):"";
  const hasCurrent=Boolean(current&&current!=='#');
  return "<div class=\"field full image-field\"><label for=\""+id+"\">"+esc(label)+"</label>"+
    "<input id=\""+id+"\" name=\""+esc(name)+"\" type=\"url\" data-image-url-target=\"true\" value=\""+esc(value||"")+"\" placeholder=\"Paste a public image URL or upload below\">"+
    "<div class=\"image-upload-row\"><input type=\"file\" accept=\"image/jpeg,image/png,image/webp,image/gif,image/avif\" data-image-target=\""+esc(name)+"\" aria-label=\"Upload "+esc(label.toLowerCase())+"\">"+
    "<small class=\"upload-status\" data-upload-status=\""+esc(name)+"\">"+esc(hint||"Upload an image or paste a public URL.")+" Images up to 8 MB. Google Drive and Dropbox links are supported.</small></div>"+
    "<img class=\"admin-upload-preview\" data-image-preview=\""+esc(name)+"\" src=\""+esc(hasCurrent?current:"")+"\" alt=\"Image preview\" "+(hasCurrent?"":"hidden")+"></div>";
}
function livePromoCodes() {
  const now=Date.now();
  return (state.promoCodes||[]).filter(c=>c.is_published!==false&&c.is_active!==false&&(!c.starts_at||Date.parse(c.starts_at)<=now)&&(!c.ends_at||Date.parse(c.ends_at)>=now));
}
function promoDiscountLabel(c) {
  if(c.discount_type==="percentage")return state.language==="ar"?new Intl.NumberFormat("ar-EG").format(Number(c.discount_value))+"٪ خصم":Number(c.discount_value)+"% off";
  if(c.discount_type==="fixed_amount")return state.language==="ar"?money(c.discount_value)+" خصم":money(c.discount_value)+" off";
  return state.language==="ar"?"صنف مجاني":"Free item";
}
function promoCodeCard(c) {
  const title=localizedContent(c,'title','title_ar')||c.code;
  const description=localizedContent(c,'description','description_ar')||(state.language==='ar'?'عرض خاص من MOON.':'A special offer from MOON.');
  const terms=localizedContent(c,'terms','terms_ar');
  return "<article class=\"promo-code-card\"><div class=\"eyebrow\">MOON DISCOUNT CODE</div><h3>"+esc(title)+"</h3><p>"+esc(description)+"</p>"+
    "<div class=\"promo-code-value\"><strong>"+esc(c.code)+"</strong><span>"+esc(promoDiscountLabel(c))+"</span></div>"+
    (Number(c.minimum_spend)>0?"<small>Minimum spend: "+esc(money(c.minimum_spend))+"</small>":"")+
    (terms?"<small>"+esc(terms)+"</small>":"")+
    "<button type=\"button\" class=\"button secondary small\" data-action=\"copy-promo-code\" data-code=\""+esc(c.code)+"\">COPY CODE</button></article>";
}
function adminPromoCodes() {
  const rows=(state.promoCodes||[]).map(c=>{
    const linkedOffer=state.offers.find(o=>o.id===c.offer_id);
    const linked=c.offer_id?(state.language==="ar"?(linkedOffer?.title_ar||linkedOffer?.title||"عرض محدد"):(linkedOffer?.title||"selected offer")):(state.language==="ar"?"كود مستقل":"standalone");
    return "<div class=\"admin-list-row\"><div style=\"flex:1\"><h3>"+esc(state.language==="ar" ? (c.title_ar||c.title||c.code) : (c.title||c.code))+" <code class=\"admin-code\">"+esc(c.code)+"</code></h3><p>"+esc(state.language==="ar" ? (c.description_ar||c.description||"لا يوجد وصف") : (c.description||"No description"))+" · "+esc(promoDiscountLabel(c))+" · "+esc(linked)+"</p>"+
      "<div style=\"margin-top:8px\">"+(c.is_published&&c.is_active?"<span class=\"status\">Published / active</span>":"<span class=\"status draft\">Draft / inactive</span>")+
      (c.starts_at?" <small>From "+esc(formatDate(c.starts_at))+"</small>":"")+(c.ends_at?" <small> · Until "+esc(formatDate(c.ends_at))+"</small>":"")+"</div></div>"+
      "<div class=\"form-actions\" style=\"margin:0\"><button class=\"button ghost small\" data-action=\"edit-promo-code\" data-id=\""+esc(c.id)+"\">EDIT</button> <button class=\"confirm-delete\" data-action=\"delete-promo-code\" data-id=\""+esc(c.id)+"\">DELETE</button></div></div>";
  }).join("");
  return "<div class=\"admin-welcome\"><div><h1>Discount codes</h1><p>Create, edit, schedule and publish promotional codes visitors can see.</p></div><button class=\"button\" data-action=\"new-promo-code\">+ CREATE CODE</button></div>"+
    "<section class=\"admin-card\"><div class=\"admin-card-head\"><div><h2>Promotion codes</h2><p>"+(state.promoCodes||[]).length+" records. Only active, published codes within their dates appear publicly.</p></div></div>"+
    "<div class=\"admin-list\">"+(rows||"<p>No discount codes yet. Create one to get started.</p>")+"</div>"+
    "<div class=\"notice\">Codes are displayed for café/direct orders only. Checkout, redemption validation and automatic usage tracking are not enabled on this site. Usage limits are stored for reference.</div></section>";
}
function renderCategoryForm(category) {
  const editing=Boolean(category);
  const c=category||{name:"",name_ar:"",description:"",description_ar:"",image_url:"",is_published:false,sort_order:state.categories.length+1};
  return "<div class=\"modal-backdrop\" data-action=\"close-modal\"><section class=\"admin-modal\" role=\"dialog\" aria-modal=\"true\" aria-label=\""+(editing?"Edit":"Create")+" category\" data-stop-close>"+
    "<div class=\"modal-heading\"><div><div class=\"eyebrow\">MENU CATEGORIES</div><h2 class=\"serif\">"+(editing?"Edit category":"Add category")+"</h2></div><button class=\"modal-close\" data-action=\"close-modal\" aria-label=\"Close\">×</button></div>"+
    "<form id=\"category-form\" data-id=\""+esc(c.id||"")+"\"><div class=\"form-grid\"><div class=\"field\"><label>CATEGORY NAME</label><input name=\"name\" required value=\""+esc(c.name)+"\"></div>"+
    "<div class=\"field full\"><label>CATEGORY NAME · ARABIC</label><input name=\"name_ar\" dir=\"rtl\" lang=\"ar\" value=\""+esc(c.name_ar||"")+"\"></div>"+
    "<div class=\"field\"><label>DISPLAY ORDER</label><input name=\"sort_order\" type=\"number\" min=\"0\" step=\"1\" value=\""+esc(c.sort_order??state.categories.length+1)+"\"></div>"+
    "<div class=\"field full\"><label>DESCRIPTION</label><textarea name=\"description\">"+esc(c.description||"")+"</textarea></div>"+"<div class=\"field full\"><label>CATEGORY DESCRIPTION · ARABIC</label><textarea name=\"description_ar\" dir=\"rtl\" lang=\"ar\">"+esc(c.description_ar||"")+"</textarea></div>"+imageField("image_url","CATEGORY IMAGE",c.image_url,"Optional category image.")+"</div>"+
    "<div class=\"form-checks\"><label><input type=\"checkbox\" name=\"is_published\" "+(c.is_published?"checked":"")+"> Show category publicly</label></div>"+
    "<div class=\"form-actions\"><button class=\"button secondary\" type=\"button\" data-action=\"close-modal\">CANCEL</button><button class=\"button\" type=\"submit\">"+(editing?"SAVE CATEGORY":"CREATE CATEGORY")+" ↗</button></div><p class=\"error-text\" id=\"category-form-error\" role=\"status\"></p></form></section></div>";
}
function renderPromoCodeForm(codeRecord) {
  const editing=Boolean(codeRecord);
  const c=codeRecord||{code:"",title:"",title_ar:"",description:"",description_ar:"",terms_ar:"",offer_id:"",discount_type:"percentage",discount_value:"",minimum_spend:0,usage_limit:"",starts_at:"",ends_at:"",is_active:false,is_published:false,terms:""};
  const offerOptions='<option value="">Standalone code</option>'+(state.offers||[]).map(o=>'<option value="'+esc(o.id)+'" '+(o.id===c.offer_id?"selected":"")+'>'+esc(o.title)+'</option>').join("");
  const discountOptions=[["percentage","Percentage"],["fixed_amount","Fixed amount"],["free_item","Free item"]].map(([v,l])=>'<option value="'+v+'" '+(v===c.discount_type?"selected":"")+'>'+l+'</option>').join("");
  return "<div class=\"modal-backdrop\" data-action=\"close-modal\"><section class=\"admin-modal\" role=\"dialog\" aria-modal=\"true\" aria-label=\""+(editing?"Edit":"Create")+" discount code\" data-stop-close>"+
    "<div class=\"modal-heading\"><div><div class=\"eyebrow\">PROMOTIONAL CODES</div><h2 class=\"serif\">"+(editing?"Edit code":"Create a discount code")+"</h2></div><button class=\"modal-close\" data-action=\"close-modal\" aria-label=\"Close\">×</button></div>"+
    "<form id=\"promo-code-form\" data-id=\""+esc(c.id||"")+"\"><div class=\"form-grid\"><div class=\"field\"><label>CODE</label><input name=\"code\" required maxlength=\"40\" pattern=\"[A-Z0-9_-]{3,40}\" value=\""+esc(c.code)+"\" placeholder=\"MOON10\"><small>Uppercase letters, numbers, hyphens or underscores.</small></div>"+
    "<div class=\"field\"><label>DISPLAY TITLE</label><input name=\"title\" required value=\""+esc(c.title)+"\"></div><div class=\"field full\"><label>DESCRIPTION</label><textarea name=\"description\">"+esc(c.description||"")+"</textarea></div>"+
    "<div class=\"field\"><label>DISPLAY TITLE · ARABIC</label><input name=\"title_ar\" dir=\"rtl\" lang=\"ar\" value=\""+esc(c.title_ar||"")+"\"></div><div class=\"field full\"><label>DESCRIPTION · ARABIC</label><textarea name=\"description_ar\" dir=\"rtl\" lang=\"ar\">"+esc(c.description_ar||"")+"</textarea></div>"+
    "<div class=\"field\"><label>LINK TO OFFER</label><select name=\"offer_id\">"+offerOptions+"</select></div><div class=\"field\"><label>DISCOUNT TYPE</label><select name=\"discount_type\">"+discountOptions+"</select></div>"+
    "<div class=\"field\"><label>DISCOUNT VALUE</label><input name=\"discount_value\" type=\"number\" min=\"0\" step=\"0.01\" required value=\""+esc(c.discount_value)+"\"></div><div class=\"field\"><label>MINIMUM SPEND</label><input name=\"minimum_spend\" type=\"number\" min=\"0\" step=\"0.01\" value=\""+esc(c.minimum_spend??0)+"\"></div>"+
    "<div class=\"field\"><label>PLANNED MAX USES</label><input name=\"usage_limit\" type=\"number\" min=\"1\" step=\"1\" value=\""+esc(c.usage_limit??"")+"\"><small>Reference only without checkout.</small></div>"+
    "<div class=\"field\"><label>STARTS AT</label><input name=\"starts_at\" type=\"datetime-local\" value=\""+esc(toLocalDateTime(c.starts_at))+"\"></div><div class=\"field\"><label>ENDS AT</label><input name=\"ends_at\" type=\"datetime-local\" value=\""+esc(toLocalDateTime(c.ends_at))+"\"></div>"+
    "<div class=\"field full\"><label>TERMS & CONDITIONS · ARABIC</label><textarea name=\"terms_ar\" dir=\"rtl\" lang=\"ar\">"+esc(c.terms_ar||"")+"</textarea></div>"+
    "<div class=\"field full\"><label>TERMS & CONDITIONS</label><textarea name=\"terms\">"+esc(c.terms||"")+"</textarea></div></div>"+
    "<div class=\"form-checks\"><label><input type=\"checkbox\" name=\"is_active\" "+(c.is_active?"checked":"")+"> Active within the selected dates</label><label><input type=\"checkbox\" name=\"is_published\" "+(c.is_published?"checked":"")+"> Publish publicly</label></div>"+
    "<div class=\"notice\">This version displays codes for café/direct orders only. It does not validate codes at checkout or track redemption automatically.</div>"+
    "<div class=\"form-actions\"><button class=\"button secondary\" type=\"button\" data-action=\"close-modal\">CANCEL</button><button class=\"button\" type=\"submit\">"+(editing?"SAVE CODE":"CREATE CODE")+" ↗</button></div><p class=\"error-text\" id=\"promo-code-form-error\" role=\"status\"></p></form></section></div>";
}
async function loadPromoCodes(publicOnly) {
  if(!client)return;
  let query=client.from("promo_codes").select("*").order("created_at",{ascending:false});
  if(publicOnly)query=query.eq("is_published",true).eq("is_active",true);
  const result=await query;
  if(result.error){console.warn("Promo codes unavailable:",result.error.message);if(!publicOnly)toast("Could not load promo codes. Check database permissions.","error");return;}
  state.promoCodes=result.data||[];
}

async function saveCategory(form){
  await validateAdminImageFields(form);
  const id=form.dataset.id;const name=fieldVal(form,"name");if(!name)throw new Error("Enter a category name.");
  const payload={name,name_ar:fieldVal(form,"name_ar"),slug:slugify(name),description:fieldVal(form,"description"),description_ar:fieldVal(form,"description_ar"),image_url:fieldVal(form,"image_url"),sort_order:Math.max(0,Number(fieldVal(form,"sort_order"))||0),is_published:checked(form,"is_published"),updated_at:new Date().toISOString()};
  const query=id?client.from("menu_categories").update(payload).eq("id",id).select().single():client.from("menu_categories").insert(payload).select().single();
  const result=await query;if(result.error)throw result.error;
  await audit(id?"update":"create","menu_category",result.data.id,(id?"Updated":"Created")+" menu category: "+name);state.modal=null;form.dataset.moonSaving='false';form.dataset.moonDirty='false';toast("Category saved.");await loadAdminData();
}
async function deleteCategory(id){
  const c=state.categories.find(x=>x.id===id);if(!c)return;
  if(state.items.some(i=>i.category_id===id)){toast("Move or delete this category’s menu items before deleting the category.","error");return;}
  if(!confirm("Delete category \""+c.name+"\"? This cannot be undone."))return;
  await deleteAdminRecord("menu_categories",id);
  state.categories=state.categories.filter(entry=>entry.id!==id);
  void audit("delete","menu_category",id,"Deleted category: "+c.name);
  toast("Category deleted.");
  renderPreservingViewport();
  void loadAdminData({silent:true,renderAfter:true});
}
async function savePromoCode(form){
  const id=form.dataset.id;const code=fieldVal(form,"code").toUpperCase().replace(/\s+/g,"");const title=fieldVal(form,"title");
  if(!/^[A-Z0-9_-]{3,40}$/.test(code))throw new Error("Use 3–40 uppercase letters, numbers, hyphens or underscores for the code.");
  if(!title)throw new Error("Add a display title.");
  const toIso=name=>{const value=fieldVal(form,name);return value?new Date(value).toISOString():null;};
  const discount_type=fieldVal(form,"discount_type");const discount_value=Number(fieldVal(form,"discount_value"));const minimum_spend=Number(fieldVal(form,"minimum_spend")||0);const usageRaw=fieldVal(form,"usage_limit");
  if(!Number.isFinite(discount_value)||discount_value<0||(discount_type==="percentage"&&discount_value>100))throw new Error("Enter a valid discount value.");
  if(!Number.isFinite(minimum_spend)||minimum_spend<0)throw new Error("Minimum spend cannot be negative.");
  const starts_at=toIso("starts_at");const ends_at=toIso("ends_at");if(starts_at&&ends_at&&Date.parse(starts_at)>Date.parse(ends_at))throw new Error("Code end time must be after its start time.");
  const payload={code,title,title_ar:fieldVal(form,"title_ar"),description:fieldVal(form,"description"),description_ar:fieldVal(form,"description_ar"),offer_id:fieldVal(form,"offer_id")||null,discount_type,discount_value,minimum_spend,usage_limit:usageRaw?Math.max(1,Number(usageRaw)):null,starts_at,ends_at,is_active:checked(form,"is_active"),is_published:checked(form,"is_published"),terms:fieldVal(form,"terms"),terms_ar:fieldVal(form,"terms_ar"),updated_at:new Date().toISOString()};
  const query=id?client.from("promo_codes").update(payload).eq("id",id).select().single():client.from("promo_codes").insert(payload).select().single();const result=await query;if(result.error)throw result.error;
  await audit(id?"update":"create","promo_code",result.data.id,(id?"Updated":"Created")+" promo code: "+code);state.modal=null;form.dataset.moonSaving='false';form.dataset.moonDirty='false';toast("Discount code saved.");await loadAdminData();
}
async function deletePromoCode(id){
  const c=state.promoCodes.find(x=>x.id===id);if(!c)return;
  if(!confirm("Delete discount code \""+c.code+"\"? This cannot be undone."))return;
  await deleteAdminRecord("promo_codes",id);
  state.promoCodes=state.promoCodes.filter(entry=>entry.id!==id);
  void audit("delete","promo_code",id,"Deleted promo code: "+c.code);
  toast("Discount code deleted.");
  renderPreservingViewport();
  void loadAdminData({silent:true,renderAfter:true});
}
async function uploadImageForField(input,file){
  if(!client||!state.session||!state.profile)throw new Error("Sign in to MOON Control before uploading images.");
  if(!MOON_IMAGE_TYPES.includes(file.type))throw new Error("Upload a JPG, PNG, WebP, GIF or AVIF image.");
  if(file.size>8*1024*1024)throw new Error("Image is larger than 8 MB. Choose a smaller image.");
  const target=input.dataset.imageTarget,form=input.form,field=form?.elements.namedItem(target);
  if(!field)throw new Error("Could not find the image URL field.");
  const status=input.closest(".image-field")?.querySelector(".upload-status");if(status)status.textContent=target==='logoUrl'?'Preparing logo for MOON themes…':"Uploading image…";
  const submit=form?.querySelector('button[type="submit"]');
  const submitWasDisabled=Boolean(submit?.disabled);
  if(submit)submit.disabled=true;
  if(form)form.dataset.moonImageUploading='true';
  input.disabled=true;
  try{
    if(target==='logoUrl'){
      let canvas=await logoCanvasFromFile(file);
      const remove=$('[data-logo-remove-background]',form)?.checked!==false;
      const background=remove?removePlainLogoBackground(canvas):{removed:false,reason:'Original background retained by choice.'};
      const accent=logoAccentFromCanvas(canvas);
      const darkCanvas=createDarkLogoVariant(canvas);
      const faviconCanvas=createLogoFavicon(canvas,accent);
      const [lightBlob,darkBlob,faviconBlob]=await Promise.all([logoCanvasBlob(canvas),logoCanvasBlob(darkCanvas),logoCanvasBlob(faviconCanvas)]);
      if(status)status.textContent='Uploading theme-ready logo versions…';
      const [lightUrl,darkUrl,faviconUrl]=await Promise.all([
        storeLogoAsset(lightBlob,'logo-light'),storeLogoAsset(darkBlob,'logo-dark'),storeLogoAsset(faviconBlob,'favicon')
      ]);
      field.value=lightUrl;
      const darkField=form.elements.namedItem('logoDarkUrl');if(darkField)darkField.value=darkUrl;
      const faviconField=form.elements.namedItem('faviconUrl');if(faviconField)faviconField.value=faviconUrl;
      const accentField=form.elements.namedItem('accent');if(accentField)accentField.value=accent;
      const inkField=form.elements.namedItem('ink');if(inkField)inkField.value='#242622';
      const paperField=form.elements.namedItem('paper');if(paperField)paperField.value='#f7f5f0';
      const preview=input.closest('.image-field')?.querySelector('[data-image-preview]');if(preview){preview.src=lightUrl;preview.hidden=false;}
      const faviconPreview=$('[data-image-preview="faviconUrl"]',form);if(faviconPreview){faviconPreview.src=faviconUrl;faviconPreview.hidden=false;}
      updateLogoStudio(form,lightUrl,darkUrl,accent,(background.removed?'Plain background removed. ':'')+'Accent matched from the logo · calm ivory/charcoal surfaces prepared.');
      if(status)status.textContent='Logo prepared and uploaded. Check both theme previews, then Save & Publish.';
      toast('Smart logo prepared for light and dark themes. Review the branding, then publish.');
      canvas.width=canvas.height=0;darkCanvas.width=darkCanvas.height=0;faviconCanvas.width=faviconCanvas.height=0;
      return;
    }
    const ext=({"image/jpeg":"jpg","image/png":"png","image/webp":"webp","image/gif":"gif","image/avif":"avif"})[file.type];
    const randomId=(globalThis.crypto&&globalThis.crypto.randomUUID)?globalThis.crypto.randomUUID():Date.now().toString(36)+"-"+Math.random().toString(36).slice(2);
    const path=state.session.user.id+"/"+Date.now()+"-"+randomId+"."+ext;
    const result=await client.storage.from(MOON_MEDIA_BUCKET).upload(path,file,{cacheControl:"31536000",contentType:file.type,upsert:false});if(result.error)throw result.error;
    const publicUrl=client.storage.from(MOON_MEDIA_BUCKET).getPublicUrl(result.data.path).data.publicUrl;field.value=publicUrl;
    const preview=input.closest(".image-field")?.querySelector("[data-image-preview]");if(preview){preview.src=publicUrl;preview.dataset.loadedUrl=publicUrl;preview.hidden=false;}
    if(status)status.textContent="Image uploaded and preview ready. Save the form to use it.";toast("Image uploaded. Save the form to publish its URL.");
  }catch(error){if(status)status.textContent=error.message||"Upload failed. Choose another image or paste a public URL.";throw error;}
  finally{
    input.disabled=false;
    if(form)form.dataset.moonImageUploading='false';
    if(submit)submit.disabled=submitWasDisabled;
  }
}

document.addEventListener('click', event => {
  if(event.target.closest('[data-moon-skip-loader]')) {
    skipMoonBootIntro();
    return;
  }
  const button = event.target.closest('[data-moon-language-toggle]');
  if (!button) return;
  event.preventDefault();
  const target = savedLanguage() === 'ar' ? 'en' : 'ar';
  if (typeof window.MOON_DRINK_TRANSITION === 'function') {
    window.MOON_DRINK_TRANSITION(button, () => setMoonLanguage(target), 'language');
  } else setMoonLanguage(target);
});

document.addEventListener("click",async event=>{
  const button=event.target.closest("[data-action]");if(!button)return;const action=button.dataset.action;
  try{
    if(action==="edit-category"){state.modal={type:"category-form",category:state.categories.find(c=>c.id===button.dataset.id)};renderModal();}
    else if(action==="delete-category")await deleteCategory(button.dataset.id);
    else if(action==="new-promo-code"){state.modal={type:"promo-code-form",promoCode:null};renderModal();}
    else if(action==="edit-promo-code"){state.modal={type:"promo-code-form",promoCode:state.promoCodes.find(c=>c.id===button.dataset.id)};renderModal();}
    else if(action==="delete-promo-code")await deletePromoCode(button.dataset.id);
    else if(action==="copy-promo-code"){
      const code=button.dataset.code||"";
      if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(code);toast("Copied "+code+" to clipboard.");}
      else window.prompt("Copy this discount code:",code);
    }
  }catch(error){console.error(error);toast(error.message||"Something went wrong. Please try again.","error");}
});
document.addEventListener("change",async event=>{
  const input=event.target;if(!input.matches("input[type=\"file\"][data-image-target]"))return;
  const file=input.files&&input.files[0];if(!file)return;
  try{await uploadImageForField(input,file);}catch(error){console.error(error);toast(error.message||"Image upload failed.","error");}
});
document.addEventListener("submit",async event=>{
  const form=event.target;if(form.id!=="category-form"&&form.id!=="promo-code-form")return;
  event.preventDefault();form.dataset.moonDirty="false";form.dataset.moonSaving="true";const submit=form.querySelector("button[type=\"submit\"]");if(submit)submit.disabled=true;const errorText=form.querySelector(".error-text");
  try{if(form.id==="category-form")await saveCategory(form);else await savePromoCode(form);}
  catch(error){form.dataset.moonSaving="false";form.dataset.moonDirty="true";if(errorText)errorText.textContent=error.message||"Unable to save changes.";toast(error.message||"Unable to save changes.","error");if(submit)submit.disabled=false;}
});

boot();

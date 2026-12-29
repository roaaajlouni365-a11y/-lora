/* Shared customer interface helpers: site messages, one floating menu on phones, and fixed Arabic wording. */
(() => {
  'use strict';
  let arabic = false;
  try { arabic = localStorage.getItem('eb-lang') === 'ar'; } catch (_) {}
  const t = (en, ar) => arabic ? ar : en;

  // ---- Messages: the site's own notice instead of the browser window -------------------------------
  const NOTICE = 'elora.notice';
  let box, timer, last = null;
  function notice(message) {
    const text = String(message ?? '').trim();
    if (!text || !document.body) return;
    if (!box) {
      box = document.createElement('div');
      box.className = 'elora-notice';
      box.setAttribute('role', 'alert');
      const copy = document.createElement('p'), close = document.createElement('button');
      close.type = 'button';
      close.textContent = '×';
      close.setAttribute('aria-label', t('Close message', 'إغلاق الرسالة'));
      close.onclick = () => { box.classList.remove('is-open'); last = null; };
      box.append(copy, close);
    }
    // A modal dialog covers everything outside it, so the notice is shown inside the open one.
    const modals = document.querySelectorAll('dialog[open]');
    (modals[modals.length - 1] || document.body).append(box);
    box.firstChild.textContent = text;
    box.classList.add('is-open');
    last = { text, at: Date.now() };
    clearTimeout(timer);
    timer = setTimeout(() => { box.classList.remove('is-open'); last = null; }, Math.min(12000, 4500 + text.length * 45));
  }
  window.EloraNotice = notice;
  window.alert = notice;
  // Some actions show a message and open another page: carry the message over so it can be read.
  window.addEventListener('pagehide', () => {
    if (last && Date.now() - last.at < 2500) try { sessionStorage.setItem(NOTICE, last.text); } catch (_) {}
  });

  window.EloraConfirm = (message, action) => new Promise(resolve => {
    const dialog = document.createElement('dialog');
    dialog.className = 'elora-confirm';
    dialog.innerHTML = '<p id="eloraConfirmText"></p><div><button type="button" value="no"></button><button type="button" value="yes"></button></div>';
    dialog.setAttribute('aria-labelledby', 'eloraConfirmText');
    dialog.querySelector('p').textContent = message;
    const [no, yes] = dialog.querySelectorAll('button');
    no.textContent = t('Keep', 'تراجع');
    yes.textContent = action || t('Confirm', 'تأكيد');
    let answer = false;
    no.onclick = () => dialog.close();
    yes.onclick = () => { answer = true; dialog.close(); };
    dialog.addEventListener('close', () => { dialog.remove(); resolve(answer); });
    document.body.append(dialog);
    dialog.showModal();
  });

  // ---- Phones: assistant, language and theme sit behind one button -----------------------------------
  function floatingMenu() {
    const body = document.body;
    if (window.top !== window.self || body.matches('.elora-auth-page,.reg-unified,.el-register-page') || document.querySelector('.el-fab')) return;
    if (!document.querySelector('.eb-lang-toggle,.eb-theme-toggle')) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'el-fab';
    const set = open => {
      body.classList.toggle('el-fab-open', open);
      button.setAttribute('aria-expanded', String(open));
      button.setAttribute('aria-label', open ? t('Close quick options', 'إغلاق الخيارات السريعة') : t('Assistant, language and appearance', 'المساعد واللغة والمظهر'));
      button.innerHTML = '<i class="fa-solid fa-' + (open ? 'xmark' : 'ellipsis') + '" aria-hidden="true"></i>';
    };
    button.addEventListener('click', () => set(!body.classList.contains('el-fab-open')));
    document.addEventListener('click', event => {
      if (body.classList.contains('el-fab-open') && !event.target.closest('.el-fab,.eb-theme-toggle')) set(false);
    });
    document.addEventListener('keydown', event => { if (event.key === 'Escape' && body.classList.contains('el-fab-open')) { set(false); button.focus(); } });
    body.append(button);
    body.classList.add('el-has-fab');
    set(false);
  }

  function start() {
    floatingMenu();
    try {
      const waiting = sessionStorage.getItem(NOTICE);
      if (waiting) { sessionStorage.removeItem(NOTICE); notice(waiting); }
    } catch (_) {}
  }
  // The shared buttons are added on DOMContentLoaded; run after them.
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(start)); else setTimeout(start);

  // ---- Arabic: fixed wording for the interface. Anything else is still translated automatically ------
  if (!arabic) return;
  const words = {
    "Home": "الرئيسية",
    "Shop": "المتجر",
    "Gifts": "الهدايا",
    "Cakes": "الكيك",
    "Cakes & Desserts": "الكيك والحلويات",
    "Cake": "الكيك",
    "Flowers": "الورود",
    "Chocolate": "الشوكولاتة",
    "Build Your Package": "صمّم باقتك",
    "Build Your Package ↗": "صمّم باقتك ↗",
    "Services & Experiences": "الخدمات والتجارب",
    "Events": "المناسبات",
    "Photography": "التصوير",
    "Venues": "القاعات",
    "Activities": "الأنشطة",
    "How It Works": "كيف نعمل",
    "About Us": "من نحن",
    "Login": "تسجيل الدخول",
    "Your Account": "حسابك",
    "Wishlist": "المفضلة",
    "Notifications": "الإشعارات",
    "My Account": "حسابي",
    "☰ My Account": "☰ حسابي",
    "My Orders": "طلباتي",
    "My Bookings": "حجوزاتي",
    "Logout": "تسجيل الخروج",
    "All": "الكل",
    "Filters": "الفلاتر",
    "Products & services": "المنتجات والخدمات",
    "Featured": "مميز",
    "Price: Low to High": "السعر: من الأقل للأعلى",
    "Price: High to Low": "السعر: من الأعلى للأقل",
    "Highest Rated": "الأعلى تقييماً",
    "Newest": "الأحدث",
    "Filter Products": "فلترة المنتجات",
    "Filter Services": "فلترة الخدمات",
    "Price range": "نطاق السعر",
    "From (JOD)": "من (JOD)",
    "To (JOD)": "إلى (JOD)",
    "Occasion": "المناسبة",
    "Birthday": "عيد ميلاد",
    "Anniversary": "ذكرى سنوية",
    "Valentine's Day": "عيد الحب",
    "Congratulations": "تهنئة",
    "Graduation": "تخرج",
    "Wedding": "زفاف",
    "Other": "أخرى",
    "Product type": "نوع المنتج",
    "Service category": "نوع الخدمة",
    "Availability": "التوفر",
    "In stock only": "المتوفر فقط",
    "Apply filters": "تطبيق الفلاتر",
    "Reset": "إعادة ضبط",
    "Clear filters": "مسح الفلاتر",
    "No products match your filters.": "لا توجد منتجات مطابقة.",
    "Try another price range or clear your filters.": "جرّب نطاق سعر آخر أو امسح الفلاتر.",
    "Show more": "عرض المزيد",
    "Quick Links": "روابط سريعة",
    "Categories": "الأقسام",
    "Customer Support": "خدمة العملاء",
    "Contact Us": "تواصل معنا",
    "Help Center": "مركز المساعدة",
    "Refund & Cancellation": "الاسترجاع والإلغاء",
    "Explore": "استكشف",
    "AI Gift Suggestions": "اقتراحات هدايا ذكية",
    "Occasion Reminders": "تذكيرات المناسبات",
    "Subscriptions": "الاشتراكات",
    "← Back": "→ رجوع",
    "Product details": "تفاصيل المنتج",
    "Service details": "تفاصيل الخدمة",
    "Search products…": "ابحث عن منتج…",
    "Search services and experiences…": "ابحث عن خدمة أو تجربة…",
    "Booking temporarily unavailable": "الحجز غير متاح حالياً",
    "Discuss with coordinator": "السعر بالاتفاق مع المنسق",
    "Discuss with photographer": "السعر بالاتفاق مع المصوّر",
    "View photographer": "عرض ملف المصوّر",
    "Contact the photographer to discuss this service.": "تواصلي مع المصوّر لمناقشة هذه الخدمة.",
    "Discuss your event, availability, and a quote directly with the photographer.": "ناقشي مناسبتك والموعد وعرض السعر مباشرة مع المصوّر.",
    "Message Photographer": "مراسلة المصوّر",
    "Price to be agreed with photographer": "السعر بالاتفاق مع المصوّر",
    "Discuss with activity provider": "السعر بالاتفاق مع مقدّم النشاط",
    "View activity provider": "عرض ملف مقدّم النشاط",
    "View activity": "عرض النشاط",
    "Contact the activity provider to discuss this service.": "تواصلي مع مقدّم النشاط لمناقشة هذه الخدمة.",
    "Discuss your event, availability, and a quote directly with the activity provider.": "ناقشي مناسبتك والموعد وعرض السعر مباشرة مع مقدّم النشاط.",
    "Message Activity Provider": "مراسلة مقدّم النشاط",
    "Price to be agreed with activity provider": "السعر بالاتفاق مع مقدّم النشاط",
    "Activity Provider": "مقدّم النشاط",
    "Activity provider": "مقدّم نشاط",
    "Photographer": "مصوّر",
    "Event photographer": "مصوّر مناسبات",
    "Marketplace": "المتجر",
    "No reviews yet": "لا توجد تقييمات بعد",
    "No reviews yet. Reviews appear after an eligible purchase.": "لا توجد تقييمات بعد. تظهر التقييمات بعد الشراء.",
    "Add to Cart": "أضف إلى السلة",
    "Message Shop": "مراسلة المتجر",
    "Customer Reviews": "تقييمات الزبائن",
    "Out of stock": "غير متوفر",
    "In stock": "متوفر",
    "Your Cart": "سلتك",
    "Cart": "السلة",
    "Cart Items": "عناصر السلة",
    "Clear Cart": "إفراغ السلة",
    "Remove all items from your cart?": "حذف كل المنتجات من السلة؟",
    "Cancel": "إلغاء",
    "Your cart is empty": "سلتك فارغة",
    "Discover something special for your next celebration.": "اكتشف شيئاً مميزاً لمناسبتك القادمة.",
    "Explore Categories": "تصفّح الأقسام",
    "Order Summary": "ملخص الطلب",
    "Subtotal": "المجموع الفرعي",
    "Delivery": "التوصيل",
    "Total": "الإجمالي",
    "Proceed to Checkout": "متابعة إلى الدفع",
    "Continue Shopping": "متابعة التسوق",
    "Custom gift package": "باقة هدايا مخصصة",
    "Remove entire package": "حذف الباقة كاملة",
    "Checkout": "إتمام الطلب",
    "Review your details and place your order.": "راجع بياناتك وأكّد طلبك.",
    "Contact Information": "معلومات التواصل",
    "Full Name": "الاسم الكامل",
    "Phone Number": "رقم الهاتف",
    "Email Address": "البريد الإلكتروني",
    "Delivery Information": "معلومات التوصيل",
    "City": "المدينة",
    "Select City": "اختر المدينة",
    "Amman": "عمّان",
    "Irbid": "إربد",
    "Zarqa": "الزرقاء",
    "Area": "المنطقة",
    "Full Address": "العنوان الكامل",
    "Delivery Notes": "ملاحظات التوصيل",
    "(Optional)": "(اختياري)",
    "Payment Method": "طريقة الدفع",
    "Pay now": "ادفع الآن",
    "Order Number": "رقم الطلب",
    "Payment was cancelled. Your order is saved and not paid yet.": "أُلغي الدفع. طلبك محفوظ ولم يُدفع بعد.",
    "The payment page could not be opened. Your order is saved and not paid yet.": "تعذّر فتح صفحة الدفع. طلبك محفوظ ولم يُدفع بعد.",
    "Payment is awaiting confirmation. Your order is saved.": "الدفع بانتظار التأكيد. طلبك محفوظ.",
    "Payment received. Thank you!": "تم استلام الدفعة. شكراً لك!",
    "ORDER SAVED": "تم حفظ الطلب",
    "Complete Your Payment": "أكمل الدفع",
    "Your order is saved. The shop starts preparing it after payment.": "تم حفظ طلبك. يبدأ المتجر بتجهيزه بعد الدفع.",
    "Pay on delivery instead": "ادفع عند الاستلام",
    "Cash on Delivery": "الدفع عند الاستلام",
    "Pay when your order arrives.": "ادفع عند وصول طلبك.",
    "Card Payment (Stripe)": "الدفع بالبطاقة (Stripe)",
    "Card payment is not available yet.": "الدفع بالبطاقة غير متاح حالياً.",
    "Place Order": "تأكيد الطلب",
    "← Back to Cart": "→ العودة إلى السلة",
    "Enter your full name": "أدخل اسمك الكامل",
    "Enter your area": "أدخل منطقتك",
    "Street, building number...": "الشارع، رقم البناية...",
    "Any additional delivery instructions...": "أي تعليمات إضافية للتوصيل...",
    "Collapse sidebar": "طي القائمة",
    "Expand sidebar": "توسيع القائمة",
    "Close ×": "إغلاق ×",
    "Close": "إغلاق",
    "Account": "الحساب",
    "Overview": "نظرة عامة",
    "My Profile": "ملفي الشخصي",
    "AI Studio": "استوديو الذكاء الاصطناعي",
    "Shopping": "التسوق",
    "Reviews": "التقييمات",
    "Favorites": "المفضلة",
    "Messages": "الرسائل",
    "My Occasions": "مناسباتي",
    "My Reminders": "تذكيراتي",
    "My Recipients": "المستلمون",
    "Preferences": "التفضيلات",
    "Payment Methods": "طرق الدفع",
    "Settings": "الإعدادات",
    "Manage your orders, bookings, gifts, and special moments in one place.": "كل طلباتك وحجوزاتك وهداياك ومناسباتك في مكان واحد.",
    "Reminders": "التذكيرات",
    "Latest Order": "آخر طلب",
    "View All Orders →": "كل الطلبات ←",
    "View Details": "عرض التفاصيل",
    "Upcoming Occasion": "المناسبة القادمة",
    "View Reminders →": "كل التذكيرات ←",
    "Favorite People (Recipients)": "الأشخاص المفضلون (المستلمون)",
    "Manage Recipients →": "إدارة المستلمين ←",
    "+ Add Recipient": "+ إضافة مستلم",
    "Find the Perfect Gift": "ابحث عن الهدية المناسبة",
    "Discover gift ideas based on the occasion, your budget, and their interests.": "اكتشف أفكار هدايا حسب المناسبة والميزانية والاهتمامات.",
    "Find a Gift": "ابحث عن هدية",
    "Sign Out?": "تسجيل الخروج؟",
    "Sign Out": "تسجيل الخروج",
    "Search your purchases, check payment, and follow delivery.": "ابحث في مشترياتك وتابع الدفع والتوصيل.",
    "Search": "بحث",
    "Order status": "حالة الطلب",
    "All statuses": "كل الحالات",
    "Pending": "قيد الانتظار",
    "Confirmed": "مؤكد",
    "Preparing": "قيد التجهيز",
    "Ready": "جاهز",
    "Out for Delivery": "قيد التوصيل",
    "Delivered": "تم التسليم",
    "Rejected": "مرفوض",
    "★ Leave Feedback": "★ قيّم طلبك",
    "✓ Feedback submitted": "✓ تم إرسال تقييمك",
    "Feedback available after delivery": "يمكنك التقييم بعد التسليم",
    "Cancelled": "ملغي",
    "Completed": "مكتمل",
    "In Progress": "قيد التنفيذ",
    "Upcoming": "القادمة",
    "Payment status": "حالة الدفع",
    "All payments": "كل المدفوعات",
    "Unpaid": "غير مدفوع",
    "Paid": "مدفوع",
    "Refunded": "مسترد",
    "From": "من",
    "To": "إلى",
    "Sort by": "ترتيب حسب",
    "Newest first": "الأحدث أولاً",
    "Oldest first": "الأقدم أولاً",
    "Total: low to high": "الإجمالي: من الأقل للأعلى",
    "Total: high to low": "الإجمالي: من الأعلى للأقل",
    "Loading your orders…": "جارٍ تحميل طلباتك…",
    "View Order": "عرض الطلب",
    "Order ID, product or shop": "رقم الطلب أو المنتج أو المتجر",
    "No orders yet. Your purchases will appear here.": "لا توجد طلبات بعد. ستظهر مشترياتك هنا.",
    "Start shopping": "ابدأ التسوق",
    "Submit Review": "إرسال التقييم",
    "Maybe later": "لاحقاً",
    "How was your experience?": "كيف كانت تجربتك؟",
    "Your order has arrived!": "وصل طلبك!",
    "We hope it made your day a little brighter.": "نتمنى أنه أسعد يومك.",
    "Manage your event service bookings and track their status.": "أدر حجوزات خدمات مناسباتك وتابع حالتها.",
    "Explore Services": "تصفّح الخدمات",
    "All Bookings": "كل الحجوزات",
    "Loading your bookings…": "جارٍ تحميل حجوزاتك…",
    "Message Coordinator": "مراسلة المنسق",
    "Cancel Booking": "إلغاء الحجز",
    "No bookings yet": "لا توجد حجوزات بعد",
    "Birthday Planning": "تنظيم أعياد الميلاد",
    "Search by booking ID, service or coordinator...": "ابحث برقم الحجز أو الخدمة أو المنسق...",
    "Bookings": "الحجوزات",
    "Orders": "الطلبات",
    "Updates": "التحديثات",
    "Today": "اليوم",
    "Yesterday": "أمس",
    "Earlier": "سابقاً",
    "Open": "فتح",
    "Unread": "غير مقروء",
    "Read": "مقروء",
    "Mark as Read": "تعليم كمقروء",
    "Mark All as Read": "تعليم الكل كمقروء",
    "All Categories": "كل الفئات",
    "Store order update": "تحديث من المتجر",
    "Order placed": "تم الطلب",
    "Order cancelled": "أُلغي الطلب",
    "Price offer received": "وصلك عرض سعر",
    "Booking requested": "تم طلب الحجز",
    "Élora answered your feedback": "ردّت إيلورا على ملاحظتك",
    "My Favorites": "مفضلتي",
    "Clear All Favorites": "حذف كل المفضلة",
    "Search in favorites…": "ابحث في المفضلة…",
    "Your favorites are waiting.": "مفضلتك بانتظارك.",
    "Save the products and services you love to find them easily later.": "احفظ ما يعجبك لتجده بسهولة لاحقاً.",
    "Name": "الاسم",
    "Account Settings": "إعدادات الحساب",
    "Manage your Élora preferences and notification settings.": "أدر تفضيلاتك وإعدادات الإشعارات.",
    "General": "عام",
    "General Preferences": "التفضيلات العامة",
    "SECURITY": "الأمان",
    "Change Password": "تغيير كلمة المرور",
    "Current Password": "كلمة المرور الحالية",
    "New Password": "كلمة المرور الجديدة",
    "Confirm New Password": "تأكيد كلمة المرور الجديدة",
    "Customize how Élora works for you.": "خصّص إيلورا كما يناسبك.",
    "Language": "اللغة",
    "English": "الإنجليزية",
    "Arabic": "العربية",
    "Appearance": "المظهر",
    "Light": "فاتح",
    "Dark": "داكن",
    "System Default": "حسب الجهاز",
    "Notification Preferences": "تفضيلات الإشعارات",
    "Choose which updates you want to receive.": "اختر التحديثات التي تريد استلامها.",
    "Email Notifications": "إشعارات البريد",
    "Order Updates": "تحديثات الطلبات",
    "Booking Updates": "تحديثات الحجوزات",
    "Save Changes": "حفظ التغييرات",
    "Reset to Default": "استعادة الافتراضي",
    "Edit Profile": "تعديل الملف",
    "Personal Information": "المعلومات الشخصية",
    "First Name": "الاسم الأول",
    "Last Name": "اسم العائلة",
    "Date of Birth": "تاريخ الميلاد",
    "Not provided": "غير متوفر",
    "Gender": "الجنس",
    "Female": "أنثى",
    "Male": "ذكر",
    "Edit": "تعديل",
    "Delete": "حذف",
    "Pause": "إيقاف مؤقت",
    "Active": "نشط",
    "Approved": "معتمد",
    "Set Reminder": "إضافة تذكير",
    "+ Add Reminder": "+ إضافة تذكير",
    "List View": "عرض القائمة",
    "Calendar View": "عرض التقويم",
    "All Occasions": "كل المناسبات",
    "Gift Budget": "ميزانية الهدية",
    "Not set": "غير محدد",
    "Repeats": "التكرار",
    "One time": "مرة واحدة",
    "Next Reminder": "التذكير القادم",
    "Search a reminder…": "ابحث عن تذكير…",
    "Search by name…": "ابحث بالاسم…",
    "All Relationships": "كل العلاقات",
    "Friend": "صديق",
    "Family": "عائلة",
    "Partner": "شريك",
    "Colleague": "زميل",
    "Interests & Preferences": "الاهتمامات والتفضيلات",
    "+ Add interests": "+ إضافة اهتمامات",
    "Find your event coordinator": "ابحث عن منسّق مناسبتك",
    "Grid": "شبكة",
    "List": "قائمة",
    "All cities": "كل المدن",
    "Specialty": "التخصص",
    "All specialties": "كل التخصصات",
    "Activities & Workshops": "الأنشطة وورش العمل",
    "Event Planning": "تنظيم المناسبات",
    "Most services": "الأكثر خدمات",
    "Discuss your event": "ناقش مناسبتك",
    "View profile": "عرض الملف",
    "Search coordinators, services, or city": "ابحث عن منسق أو خدمة أو مدينة",
    "Conversations": "المحادثات",
    "Browse coordinators": "تصفّح المنسقين",
    "No conversations yet": "لا توجد محادثات بعد",
    "My Reviews": "تقييماتي",
    "Write a review": "اكتب تقييماً",
    "All reviews": "كل التقييمات",
    "Products": "المنتجات",
    "Services": "الخدمات",
    "Find what you need": "كل ما تحتاجه",
    "Search Élora": "ابحث في إيلورا",
    "Search gifts, cakes, flowers, photography...": "ابحث عن هدايا، كيك، ورود، تصوير...",
    "Search products, services and providers": "ابحث في المنتجات والخدمات والمتاجر",
    "Search results": "نتائج البحث",
    "Explore Élora": "استكشف إيلورا",
    "Search for products and providers.": "ابحث عن المنتجات والمتاجر.",
    "Sort results": "ترتيب النتائج",
    "Most Relevant": "الأكثر صلة",
    "Name A-Z": "الاسم: أبجدياً",
    "Providers": "المتاجر",
    "No Products Found": "لا توجد منتجات",
    "Try a different search term or browse all Élora categories.": "جرّب كلمة أخرى أو تصفّح كل أقسام إيلورا.",
    "Browse Categories": "تصفّح الأقسام",
    "No Providers Found": "لا توجد متاجر",
    "Try another search or explore available categories.": "جرّب بحثاً آخر أو تصفّح الأقسام المتاحة.",
    "Location": "الموقع",
    "Rating": "التقييم",
    "New": "جديد",
    "View Provider": "عرض المتجر",
    "Available from an Élora provider.": "متوفر من أحد متاجر إيلورا."
  };
  const lookup = new Map(Object.entries(words).map(([en, ar]) => [en.toLowerCase(), ar]));
  const say = text => lookup.get(text.toLowerCase());
  const patterns = [
    [/^(\d+) results?(?: found)?$/i, m => 'عدد النتائج: ' + m[1]],
    [/^(\d+) items and providers available$/i, m => 'المنتجات والمتاجر المتاحة: ' + m[1]],
    [/^Showing (\d+) of (\d+)(?: bookings?)?$/i, m => `عرض ${m[1]} من ${m[2]}`],
    [/^Showing (\d+)–(\d+) of (\d+) items$/i, m => `عرض ${m[1]}–${m[2]} من ${m[3]}`],
    [/^(\d+) of (\d+) matching orders$/i, m => `${m[1]} من ${m[2]} طلبات مطابقة`],
    [/^You have (\d+) items? in your cart\.?$/i, m => `عدد المنتجات في سلتك: ${m[1]}`],
    [/^Subtotal \((\d+) items?\)$/i, m => `المجموع الفرعي (${m[1]})`],
    [/^Quantity: (\d+)$/i, m => 'الكمية: ' + m[1]],
    [/^In stock · (\d+) available$/i, m => `متوفر · ${m[1]} قطعة`],
    [/^Currently in cart: (\d+)$/i, m => 'في السلة الآن: ' + m[1]],
    [/^In cart:? (\d+)$/i, m => 'في السلة: ' + m[1]],
    [/^Order: (.+)$/i, m => say(m[1]) && 'الطلب: ' + say(m[1])],
    [/^Payment: (.+)$/i, m => say(m[1]) && 'الدفع: ' + say(m[1])],
    [/^(.+) \((\d+)\)$/, m => say(m[1]) && `${say(m[1])} (${m[2]})`],
    [/^Welcome, (.+)$/, m => 'أهلاً، ' + m[1]],
    [/^Order #(.+)$/, m => 'طلب رقم ' + m[1]],
    [/^(\d+) services?$/i, m => 'الخدمات: ' + m[1]],
    [/^(\d+) coordinators?$/i, m => 'المنسقون: ' + m[1]],
    [/^In (\d+) days?$/i, m => `بعد ${m[1]} يوم`],
    [/^(\d+) (?:saved items?)$/i, m => 'العناصر المحفوظة: ' + m[1]],
    [/^Your saved items \((\d+) items?\)$/i, m => `العناصر المحفوظة (${m[1]})`],
    [/^(\d+(?:\.\d+)?) JOD$/, m => m[1] + ' JOD']
  ];
  function translate(raw) {
    const text = raw.trim().replace(/\s+/g, ' ');
    if (!text) return null;
    // The search word itself may be Arabic, so this heading is handled before the check below.
    const searched = text.match(/^Results for "(.*)"$/);
    if (searched) return `نتائج البحث عن "${searched[1]}"`;
    // Wording that is already Arabic must not go through the automatic translation again.
    if (/[\u0600-\u06FF]/.test(text)) return raw;
    // The customer's own name and initials are not words to translate.
    if (text === ownName || /^[A-Z]{1,2}$/.test(text)) return raw;
    const known = say(text);
    if (known) return raw.replace(raw.trim(), () => known);
    for (const [pattern, build] of patterns) {
      const match = text.match(pattern), built = match && build(match);
      if (built) return raw.replace(raw.trim(), () => built);
    }
    return null;
  }
  window.EloraArabicWord = say; // Lets a page search by the Arabic wording shown to the customer.
  let ownName = null;
  try { const user = window.EventBoxAuth?.current(); ownName = user && (user.name || [user.firstName, user.lastName].filter(Boolean).join(' ')).trim() || null; } catch (_) {}
  const untouchable = 'script,style,textarea,[contenteditable=true]';
  const foreign = '.notranslate:not([data-ui-ar]),[translate=no]:not([data-ui-ar])';
  function keep(element) { element.dataset.uiAr = ''; element.classList.add('notranslate'); element.setAttribute('translate', 'no'); }
  function visit(node) {
    const parent = node.parentElement;
    if (!parent || parent.closest(untouchable)) return;
    const next = translate(node.nodeValue);
    if (next === null) return;
    if (parent.closest(foreign)) {
      // Protected from automatic translation by the page; page content can still use the fixed wording.
      if (parent.closest('main') && next !== node.nodeValue) node.nodeValue = next;
      return;
    }
    if (parent.tagName === 'OPTION' && !parent.hasAttribute('value')) parent.value = parent.textContent.trim();
    const alone = ![...parent.childNodes].some(child => child !== node && child.textContent.trim());
    if (alone || parent.tagName === 'OPTION') {
      if (parent.dataset.uiAr === undefined) keep(parent);
      if (next !== node.nodeValue) node.nodeValue = next;
      return;
    }
    if (parent.dataset.uiAr !== undefined) { if (next !== node.nodeValue) node.nodeValue = next; return; }
    const span = document.createElement('span');
    keep(span);
    span.textContent = next;
    node.replaceWith(span);
  }
  function attributes(element) {
    for (const name of ['placeholder', 'aria-label', 'title']) {
      const value = element.getAttribute(name), known = value && say(value.trim().replace(/\s+/g, ' '));
      if (known && known !== value) element.setAttribute(name, known);
    }
  }
  function scan(root) {
    if (root.nodeType === 3) return visit(root);
    if (root.nodeType !== 1 || root.closest('script,style')) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(visit);
    attributes(root);
    root.querySelectorAll('[placeholder],[aria-label],[title]').forEach(attributes);
  }
  const watch = () => {
    document.documentElement.lang = 'ar';
    document.documentElement.dir = 'rtl';
    scan(document.body);
    new MutationObserver(records => {
      for (const record of records) {
        if (record.type === 'characterData') { if (record.target.isConnected) visit(record.target); }
        else record.addedNodes.forEach(node => { if (node.isConnected) scan(node); });
      }
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  };
  watch();
})();

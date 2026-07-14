// Bilingual (AR/EN) dictionary + tiny i18n helper. No framework, no build step —
// pages call I18N.t(key) or mark static nodes with data-i18n="key".
(function (global) {
  const DICT = {
    en: {
      appName: "Bahrain Customs Traveler Portal",
      appTag: "Restricted item declarations & permits",
      langToggle: "العربية",
      home: "Home",
      traveler: "Traveler",
      officer: "Customs Officer",
      agency: "Agency Reviewer",
      catalogue: "Item Catalogue",
      auditLog: "System Audit Log",

      // landing
      heroTitle: "Declare it before you fly. Or we'll find it when you land.",
      heroSub: "Pre-declare a restricted item and get a permit before travel, or track an item held by customs at arrival — routed automatically to the right government agency.",
      roleTravelerTitle: "I'm a traveler",
      roleTravelerDesc: "Declare an item, apply for a permit, or track an existing case.",
      roleOfficerTitle: "I'm a customs officer",
      roleOfficerDesc: "Log an undeclared item found at arrival and place it on hold.",
      roleAgencyTitle: "I'm an agency reviewer",
      roleAgencyDesc: "Review and decide on cases routed to your agency.",
      roleCatalogueTitle: "Browse the catalogue",
      roleCatalogueDesc: "Search restricted & prohibited items and required documents.",

      // demo login
      demoLoginTitle: "Demo sign-in (eKey / National ID simulation)",
      demoLoginNote: "This prototype simulates eKey / national ID login — no real government identity system is contacted.",
      fullName: "Full name",
      idNumber: "Passport / CPR number",
      phone: "Phone",
      email: "Email",
      continueBtn: "Continue",
      signIn: "Sign in",

      // traveler wizard
      wizardTitle: "Pre-arrival declaration",
      stepLogin: "Sign in",
      stepTrip: "Trip",
      stepItem: "Item",
      stepDocs: "Documents",
      stepReview: "Review",
      stepDone: "Submitted",
      tripDetails: "Trip details",
      travelDate: "Travel date",
      portOfEntry: "Port of entry",
      selectPort: "Select a port…",
      portAirport: "Bahrain International Airport",
      portCauseway: "King Fahd Causeway",
      portSeaport: "Khalifa Bin Salman Port",
      describeItem: "Describe or search for your item",
      itemSearchPlaceholder: "e.g. prescription medicine, oud oil, drone…",
      itemSearchHint: "Start typing — we'll match it against the restricted/prohibited item catalogue.",
      noMatches: "No catalogue match yet. Keep typing, or continue with a free-text description for manual review.",
      classifyAllowedTitle: "Allowed — no permit required",
      classifyAllowedBody: "This item is not restricted. You may travel with it, subject to normal customs limits.",
      classifyProhibitedTitle: "Prohibited — cannot be imported",
      classifyProhibitedBody: "This item cannot be brought into Bahrain under any circumstances. No permit application is possible.",
      classifyProhibitedPenalty: "Penalty notice",
      classifyRestrictedTitle: "Restricted — permit required",
      classifyRestrictedBody: "This item requires a permit before travel. Your case will be routed automatically to the responsible agency below.",
      routedAgency: "Responsible agency",
      quantity: "Quantity",
      estimatedValue: "Estimated value (BHD)",
      itemDescription: "Additional description",
      itemPhoto: "Item photo",
      uploadPhoto: "Tap to upload a photo",
      requiredDocuments: "Required documents",
      uploadDoc: "Upload",
      docUploaded: "Uploaded",
      reviewTitle: "Review your application",
      submitApplication: "Submit application",
      startOver: "Start over",
      backToCatalogue: "Back to catalogue",
      applicationSubmitted: "Application submitted",
      yourReference: "Your case reference",
      trackNote: "Save this reference to track your case status and download your permit once approved.",
      trackCase: "Track this case",
      goHome: "Return home",
      myCasesTitle: "Track a case",
      enterRef: "Enter case reference",
      lookupBtn: "Look up",
      caseNotFound: "No case found with that reference.",

      // officer console
      officerTitle: "Officer intake console",
      lookupTraveler: "Look up traveler",
      idOrPassport: "Passport / CPR number",
      searchBtn: "Search",
      travelerFound: "Traveler found",
      registerNew: "Register new traveler",
      logItem: "Log undeclared item",
      holdLocation: "Hold locker",
      assignLocker: "Assign locker",
      lockerAssigned: "Locker assigned",
      createHoldCase: "Place on hold & open case",
      printReceipt: "Print hold receipt",
      seizedTitle: "Prohibited item — seized",
      seizedBody: "This item is prohibited. It is seized and logged for disposal; no permit path is available.",
      logSeizure: "Log seizure",
      recentCases: "Recent at-arrival cases",
      releaseItem: "Release item to traveler",
      markClosed: "Mark case closed",

      // agency workspace
      agencyTitle: "Agency review workspace",
      selectAgency: "Reviewing as agency",
      queueTitle: "Case queue",
      noCases: "No cases in this queue yet.",
      caseDetail: "Case detail",
      documentsSection: "Documents",
      noDocuments: "No documents uploaded yet.",
      approve: "Approve",
      requestInfo: "Request more info",
      reject: "Reject",
      decisionNote: "Note (visible to traveler)",
      confirm: "Confirm",
      cancel: "Cancel",
      priorityHeld: "Held — priority",

      // catalogue
      catalogueTitle: "Restricted & prohibited item catalogue",
      catalogueSub: "Search the same catalogue used to auto-route pre-arrival declarations and at-arrival intake.",
      searchPlaceholder: "Search items…",
      allCategories: "All categories",
      allClassifications: "All classifications",
      classAllowed: "Allowed",
      classRestricted: "Restricted",
      classProhibited: "Prohibited",
      agencyContact: "Agency contact",

      // case detail
      caseRef: "Case reference",
      caseType: "Case type",
      typePre: "Pre-arrival declaration",
      typeAt: "At-arrival intake",
      status: "Status",
      timelineTitle: "Case timeline",
      notificationsTitle: "Notifications sent",
      permitTitle: "Approved permit",
      permitNote: "Show this QR code to a customs officer at the border to release your item.",
      holdInfo: "Hold information",
      retentionDeadline: "Retention deadline",
      disposalFlag: "Unclaimed past retention period — flagged for disposal",

      // statuses
      status_draft: "Draft",
      status_submitted: "Submitted",
      status_routed_to_agency: "Routed to agency",
      status_held: "Held",
      status_info_requested: "Info requested",
      status_approved: "Approved",
      status_rejected: "Rejected",
      status_closed: "Closed",

      footerNote: "Prototype build — agency directory is seed data and must be verified before production use.",
    },
    ar: {
      appName: "بوابة المسافرين لجمارك البحرين",
      appTag: "الإقرار عن الأصناف المقيدة وتصاريحها",
      langToggle: "English",
      home: "الرئيسية",
      traveler: "مسافر",
      officer: "ضابط جمارك",
      agency: "مراجع جهة حكومية",
      catalogue: "دليل الأصناف",
      auditLog: "سجل التدقيق",

      heroTitle: "أقرّ عنه قبل السفر… أو سنجده عند وصولك.",
      heroSub: "قدّم إقرارًا مسبقًا عن صنف مقيد واحصل على تصريح قبل السفر، أو تتبّع صنفًا احتجزته الجمارك عند الوصول — تتم إحالته تلقائيًا إلى الجهة الحكومية المختصة.",
      roleTravelerTitle: "أنا مسافر",
      roleTravelerDesc: "أقرّ عن صنف، تقدّم بطلب تصريح، أو تابع حالة طلب قائم.",
      roleOfficerTitle: "أنا ضابط جمارك",
      roleOfficerDesc: "سجّل صنفًا غير مصرّح عنه عُثر عليه عند الوصول وضعه تحت الحجز.",
      roleAgencyTitle: "أنا مراجع جهة حكومية",
      roleAgencyDesc: "راجع القضايا المحالة إلى جهتك واتخذ القرار بشأنها.",
      roleCatalogueTitle: "تصفّح الدليل",
      roleCatalogueDesc: "ابحث عن الأصناف المقيدة والممنوعة والمستندات المطلوبة.",

      demoLoginTitle: "تسجيل دخول تجريبي (محاكاة المفتاح الإلكتروني / الهوية الوطنية)",
      demoLoginNote: "هذا نموذج أولي يحاكي تسجيل الدخول عبر المفتاح الإلكتروني / الهوية الوطنية — لا يتم الاتصال بأي نظام حكومي فعلي.",
      fullName: "الاسم الكامل",
      idNumber: "رقم الجواز / رقم الهوية الشخصية",
      phone: "الهاتف",
      email: "البريد الإلكتروني",
      continueBtn: "متابعة",
      signIn: "تسجيل الدخول",

      wizardTitle: "إقرار ما قبل الوصول",
      stepLogin: "تسجيل الدخول",
      stepTrip: "الرحلة",
      stepItem: "الصنف",
      stepDocs: "المستندات",
      stepReview: "المراجعة",
      stepDone: "تم الإرسال",
      tripDetails: "تفاصيل الرحلة",
      travelDate: "تاريخ السفر",
      portOfEntry: "منفذ الدخول",
      selectPort: "اختر منفذًا…",
      portAirport: "مطار البحرين الدولي",
      portCauseway: "جسر الملك فهد",
      portSeaport: "ميناء خليفة بن سلمان",
      describeItem: "صف أو ابحث عن الصنف",
      itemSearchPlaceholder: "مثال: دواء بوصفة طبية، دهن العود، طائرة درون…",
      itemSearchHint: "ابدأ بالكتابة — سنطابقه مع دليل الأصناف المقيدة والممنوعة.",
      noMatches: "لا توجد مطابقة بعد في الدليل. أكمل الكتابة، أو تابع بوصف نصي حر للمراجعة اليدوية.",
      classifyAllowedTitle: "مسموح — لا حاجة لتصريح",
      classifyAllowedBody: "هذا الصنف غير مقيد. يمكنك السفر به ضمن الحدود الجمركية المعتادة.",
      classifyProhibitedTitle: "ممنوع — لا يمكن استيراده",
      classifyProhibitedBody: "لا يمكن إدخال هذا الصنف إلى البحرين تحت أي ظرف. لا يمكن تقديم طلب تصريح له.",
      classifyProhibitedPenalty: "إشعار بالعقوبة",
      classifyRestrictedTitle: "مقيد — يتطلب تصريحًا",
      classifyRestrictedBody: "يتطلب هذا الصنف تصريحًا قبل السفر. ستتم إحالة طلبك تلقائيًا إلى الجهة المختصة أدناه.",
      routedAgency: "الجهة المختصة",
      quantity: "الكمية",
      estimatedValue: "القيمة التقديرية (دينار بحريني)",
      itemDescription: "وصف إضافي",
      itemPhoto: "صورة الصنف",
      uploadPhoto: "اضغط لرفع صورة",
      requiredDocuments: "المستندات المطلوبة",
      uploadDoc: "رفع",
      docUploaded: "تم الرفع",
      reviewTitle: "راجع طلبك",
      submitApplication: "إرسال الطلب",
      startOver: "البدء من جديد",
      backToCatalogue: "العودة إلى الدليل",
      applicationSubmitted: "تم إرسال الطلب",
      yourReference: "الرقم المرجعي لطلبك",
      trackNote: "احتفظ بهذا الرقم لمتابعة حالة طلبك وتنزيل التصريح بعد الموافقة.",
      trackCase: "تتبّع هذا الطلب",
      goHome: "العودة للرئيسية",
      myCasesTitle: "تتبّع طلب",
      enterRef: "أدخل الرقم المرجعي للطلب",
      lookupBtn: "بحث",
      caseNotFound: "لم يتم العثور على طلب بهذا الرقم المرجعي.",

      officerTitle: "شاشة استلام الضابط",
      lookupTraveler: "البحث عن مسافر",
      idOrPassport: "رقم الجواز / رقم الهوية الشخصية",
      searchBtn: "بحث",
      travelerFound: "تم العثور على المسافر",
      registerNew: "تسجيل مسافر جديد",
      logItem: "تسجيل صنف غير مصرّح عنه",
      holdLocation: "خزانة الحجز",
      assignLocker: "تخصيص خزانة",
      lockerAssigned: "تم تخصيص الخزانة",
      createHoldCase: "وضع تحت الحجز وفتح طلب",
      printReceipt: "طباعة إيصال الحجز",
      seizedTitle: "صنف ممنوع — تمت مصادرته",
      seizedBody: "هذا الصنف ممنوع. تمت مصادرته وتسجيله تمهيدًا للإتلاف؛ لا يوجد مسار لإصدار تصريح.",
      logSeizure: "تسجيل المصادرة",
      recentCases: "أحدث طلبات الوصول",
      releaseItem: "تسليم الصنف للمسافر",
      markClosed: "إغلاق الطلب",

      agencyTitle: "شاشة مراجعة الجهة الحكومية",
      selectAgency: "المراجعة باسم الجهة",
      queueTitle: "قائمة القضايا",
      noCases: "لا توجد قضايا في هذه القائمة بعد.",
      caseDetail: "تفاصيل القضية",
      documentsSection: "المستندات",
      noDocuments: "لم يتم رفع أي مستندات بعد.",
      approve: "الموافقة",
      requestInfo: "طلب معلومات إضافية",
      reject: "الرفض",
      decisionNote: "ملاحظة (تظهر للمسافر)",
      confirm: "تأكيد",
      cancel: "إلغاء",
      priorityHeld: "محتجز — أولوية",

      catalogueTitle: "دليل الأصناف المقيدة والممنوعة",
      catalogueSub: "ابحث في الدليل نفسه المستخدم للإحالة التلقائية للإقرارات المسبقة واستلام الوصول.",
      searchPlaceholder: "ابحث عن صنف…",
      allCategories: "كل الفئات",
      allClassifications: "كل التصنيفات",
      classAllowed: "مسموح",
      classRestricted: "مقيد",
      classProhibited: "ممنوع",
      agencyContact: "بيانات تواصل الجهة",

      caseRef: "الرقم المرجعي للقضية",
      caseType: "نوع القضية",
      typePre: "إقرار ما قبل الوصول",
      typeAt: "استلام عند الوصول",
      status: "الحالة",
      timelineTitle: "المسار الزمني للقضية",
      notificationsTitle: "الإشعارات المرسلة",
      permitTitle: "التصريح المعتمد",
      permitNote: "أظهر رمز الاستجابة السريعة هذا لضابط الجمارك عند الحدود لتسليم صنفك.",
      holdInfo: "معلومات الحجز",
      retentionDeadline: "الموعد النهائي للاحتفاظ",
      disposalFlag: "غير مُستلَم بعد انتهاء مدة الاحتفاظ — مُعلَّم للإتلاف",

      status_draft: "مسودة",
      status_submitted: "تم الإرسال",
      status_routed_to_agency: "أُحيل إلى الجهة",
      status_held: "محتجز",
      status_info_requested: "مطلوب معلومات إضافية",
      status_approved: "تمت الموافقة",
      status_rejected: "مرفوض",
      status_closed: "مغلق",

      footerNote: "نموذج أولي — دليل الجهات بيانات تجريبية ويجب التحقق منها قبل الاستخدام الفعلي.",
    },
  };

  function getLang() {
    return localStorage.getItem("bcp_lang") || "ar";
  }

  function setLang(lang) {
    localStorage.setItem("bcp_lang", lang);
    applyDocumentDirection(lang);
  }

  function applyDocumentDirection(lang) {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }

  function t(key) {
    const lang = getLang();
    return (DICT[lang] && DICT[lang][key]) || DICT.en[key] || key;
  }

  function tr(entry) {
    // entry: {en: "...", ar: "..."} bilingual data-object field
    if (!entry) return "";
    const lang = getLang();
    return entry[lang] || entry.en || entry.ar || "";
  }

  function applyI18n(root) {
    const scope = root || document;
    scope.querySelectorAll("[data-i18n]").forEach((el) => {
      el.textContent = t(el.getAttribute("data-i18n"));
    });
    scope.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      el.setAttribute("placeholder", t(el.getAttribute("data-i18n-placeholder")));
    });
  }

  function initLangToggle(buttonEl) {
    applyDocumentDirection(getLang());
    if (buttonEl) {
      buttonEl.textContent = t("langToggle");
      buttonEl.addEventListener("click", () => {
        setLang(getLang() === "ar" ? "en" : "ar");
        location.reload();
      });
    }
  }

  global.I18N = { t, tr, getLang, setLang, applyI18n, initLangToggle, applyDocumentDirection };
})(window);

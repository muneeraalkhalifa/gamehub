// Restricted / prohibited item catalogue — powers auto-routing for both the
// pre-arrival wizard and the officer intake console, plus the standalone
// catalogue browser. SEED DATA — verify against the official list before production.
(function (global) {
  const CATEGORIES = {
    medicines: { en: "Medicines, supplements & alternative medicine", ar: "الأدوية والمكملات والطب البديل", emoji: "💊", agency: "nhra" },
    cosmetics: { en: "Cosmetics, detergents & disinfectants", ar: "مستحضرات التجميل والمنظفات والمطهرات", emoji: "🧴", agency: "moh_cpsg" },
    food: { en: "Imported food", ar: "الأغذية المستوردة", emoji: "🍱", agency: "moh_food" },
    nutrition: { en: "Infant formula, sports supplements & energy drinks", ar: "حليب الأطفال والمكملات الرياضية ومشروبات الطاقة", emoji: "🍼", agency: "moh_nutrition" },
    agriculture: { en: "Live plants/animals, produce & veterinary supplements", ar: "النباتات والحيوانات الحية والمنتجات الزراعية والمكملات البيطرية", emoji: "🌱", agency: "mun_agri" },
    environment: { en: "CITES species, oud oil, radioactive material, leather & chemicals", ar: "أنواع الأحياء المهددة، دهن العود، المواد المشعة، الجلود الطبيعية والكيماويات", emoji: "🌿", agency: "sce" },
    telecom: { en: "Phones & wireless devices", ar: "الهواتف والأجهزة اللاسلكية", emoji: "📡", agency: "tra" },
    antiquities: { en: "Coins, antiques & artefacts", ar: "العملات والتحف والقطع الأثرية", emoji: "🏺", agency: "baca" },
    media: { en: "Books & audio/video media", ar: "الكتب والوسائط السمعية والبصرية", emoji: "📀", agency: "moia" },
    security_items: { en: "Military clothing, bladed weapons, firearms, ammunition & 3D printers", ar: "الملابس العسكرية والأسلحة البيضاء والأسلحة النارية والذخيرة وطابعات ثلاثية الأبعاد", emoji: "🛡️", agency: "cid" },
    industry_goods: { en: "Vehicles, tyres, oils, electrical goods, toys & building materials", ar: "المركبات والإطارات والزيوت والأجهزة الكهربائية والألعاب ومواد البناء", emoji: "🚗", agency: "moic_standards" },
    general: { en: "General goods", ar: "سلع عامة", emoji: "🎒", agency: null },
  };

  const DOC_SETS = {
    medicines: [
      { en: "Doctor's prescription", ar: "وصفة طبية" },
      { en: "Medical report / letter", ar: "تقرير أو خطاب طبي" },
    ],
    cosmetics: [
      { en: "Safety data sheet (SDS)", ar: "نشرة بيانات السلامة" },
      { en: "Product label / ingredient list", ar: "بطاقة المنتج / قائمة المكونات" },
    ],
    food: [
      { en: "Health certificate", ar: "شهادة صحية" },
      { en: "Ingredient / allergen list", ar: "قائمة المكونات ومسببات الحساسية" },
    ],
    nutrition: [
      { en: "Nutrition facts label", ar: "بطاقة الحقائق الغذائية" },
      { en: "Purchase invoice", ar: "فاتورة الشراء" },
    ],
    agriculture: [
      { en: "Phytosanitary / veterinary health certificate", ar: "شهادة صحة نباتية أو بيطرية" },
      { en: "CITES permit (if applicable)", ar: "تصريح سايتس (إن وجد)" },
    ],
    environment: [
      { en: "CITES / SCE clearance permit", ar: "تصريح سايتس أو موافقة المجلس الأعلى للبيئة" },
      { en: "Chemical safety data sheet (if applicable)", ar: "نشرة بيانات السلامة الكيميائية (إن وجدت)" },
    ],
    telecom: [
      { en: "TRA type-approval certificate", ar: "شهادة اعتماد النوع من هيئة تنظيم الاتصالات" },
      { en: "Purchase invoice", ar: "فاتورة الشراء" },
    ],
    antiquities: [
      { en: "Provenance / ownership certificate", ar: "شهادة المصدر / الملكية" },
      { en: "Purchase invoice", ar: "فاتورة الشراء" },
    ],
    media: [
      { en: "Content declaration form", ar: "نموذج الإقرار عن المحتوى" },
    ],
    security_items: [
      { en: "CID authorization letter", ar: "خطاب تصريح من المباحث الجنائية" },
      { en: "Ownership / license document", ar: "وثيقة الملكية أو الترخيص" },
    ],
    industry_goods: [
      { en: "Conformity / BSMD certificate", ar: "شهادة مطابقة من إدارة المواصفات والمقاييس" },
      { en: "Purchase invoice", ar: "فاتورة الشراء" },
    ],
  };

  const ITEMS = [
    // --- medicines ---
    { id: "med_prescription", category: "medicines", classification: "restricted", nameEn: "Prescription medicine (personal supply)", nameAr: "دواء بوصفة طبية (استعمال شخصي)", keywords: ["medicine", "prescription", "pills", "دواء", "وصفة"] },
    { id: "med_supplement", category: "medicines", classification: "restricted", nameEn: "Dietary / herbal supplements", nameAr: "مكملات غذائية أو عشبية", keywords: ["supplement", "vitamins", "herbal", "مكملات", "أعشاب"] },
    { id: "med_altmedicine", category: "medicines", classification: "restricted", nameEn: "Alternative / traditional medicine", nameAr: "طب بديل أو تقليدي", keywords: ["traditional medicine", "طب بديل"] },
    { id: "med_otc_small", category: "general", classification: "allowed", nameEn: "Small quantity of over-the-counter medicine for personal use", nameAr: "كمية صغيرة من دواء دون وصفة للاستخدام الشخصي", keywords: ["paracetamol", "otc", "دواء بدون وصفة"] },

    // --- cosmetics / detergents ---
    { id: "cos_cosmetics", category: "cosmetics", classification: "restricted", nameEn: "Bulk cosmetics for resale", nameAr: "مستحضرات تجميل بكميات تجارية", keywords: ["cosmetics", "makeup", "مستحضرات تجميل"] },
    { id: "cos_detergent", category: "cosmetics", classification: "restricted", nameEn: "Industrial detergents", nameAr: "منظفات صناعية", keywords: ["detergent", "cleaning", "منظفات"] },
    { id: "cos_disinfectant", category: "cosmetics", classification: "restricted", nameEn: "Disinfectants / sanitising chemicals", nameAr: "مطهرات ومواد تعقيم", keywords: ["disinfectant", "sanitizer", "مطهر", "معقم"] },
    { id: "cos_personal", category: "general", classification: "allowed", nameEn: "Personal-use toiletries", nameAr: "مستلزمات عناية شخصية للاستخدام الفردي", keywords: ["toiletries", "shampoo", "مستحضرات عناية"] },

    // --- food ---
    { id: "food_imported", category: "food", classification: "restricted", nameEn: "Imported packaged food (bulk)", nameAr: "أغذية مستوردة معبأة (كميات كبيرة)", keywords: ["food", "snacks", "أغذية"] },
    { id: "food_meat", category: "food", classification: "restricted", nameEn: "Meat & dairy products", nameAr: "منتجات اللحوم والألبان", keywords: ["meat", "dairy", "cheese", "لحوم", "ألبان"] },
    { id: "food_personal", category: "general", classification: "allowed", nameEn: "Sealed snacks for personal consumption (small quantity)", nameAr: "وجبات خفيفة مغلقة للاستهلاك الشخصي (كمية صغيرة)", keywords: ["chips", "chocolate", "وجبات خفيفة"] },

    // --- nutrition ---
    { id: "nut_formula", category: "nutrition", classification: "restricted", nameEn: "Infant formula", nameAr: "حليب أطفال", keywords: ["infant formula", "baby milk", "حليب أطفال"] },
    { id: "nut_sports", category: "nutrition", classification: "restricted", nameEn: "Sports supplements (protein powder, pre-workout)", nameAr: "مكملات رياضية (بروتين، مكملات ما قبل التمرين)", keywords: ["protein", "sports supplement", "بروتين", "مكملات رياضية"] },
    { id: "nut_energy", category: "nutrition", classification: "restricted", nameEn: "Energy drinks (bulk)", nameAr: "مشروبات طاقة (كميات كبيرة)", keywords: ["energy drink", "مشروبات طاقة"] },

    // --- agriculture ---
    { id: "agr_plant", category: "agriculture", classification: "restricted", nameEn: "Live plants / seeds", nameAr: "نباتات حية أو بذور", keywords: ["plant", "seeds", "نباتات", "بذور"] },
    { id: "agr_animal", category: "agriculture", classification: "restricted", nameEn: "Live animals / pets", ar: "حيوانات حية", nameAr: "حيوانات حية أو أليفة", keywords: ["pet", "animal", "bird", "حيوان أليف"] },
    { id: "agr_produce", category: "agriculture", classification: "restricted", nameEn: "Fresh produce (fruit / vegetables)", nameAr: "منتجات زراعية طازجة (فواكه وخضروات)", keywords: ["fruit", "vegetables", "produce", "فواكه", "خضروات"] },
    { id: "agr_vet", category: "agriculture", classification: "restricted", nameEn: "Veterinary supplements / medicine", nameAr: "مكملات أو أدوية بيطرية", keywords: ["vet medicine", "أدوية بيطرية"] },

    // --- environment ---
    { id: "env_cites", category: "environment", classification: "restricted", nameEn: "CITES-listed species products (ivory, coral, exotic skins)", nameAr: "منتجات من أنواع مدرجة في سايتس (عاج، مرجان، جلود نادرة)", keywords: ["ivory", "coral", "cites", "عاج", "مرجان"] },
    { id: "env_oud", category: "environment", classification: "restricted", nameEn: "Oud oil / agarwood", nameAr: "دهن العود", keywords: ["oud", "agarwood", "عود", "دهن العود"] },
    { id: "env_radioactive", category: "environment", classification: "restricted", nameEn: "Radioactive material / sources", nameAr: "مواد أو مصادر مشعة", keywords: ["radioactive", "مشع"] },
    { id: "env_leather", category: "environment", classification: "restricted", nameEn: "Natural leather goods (exotic)", nameAr: "منتجات جلدية طبيعية (نادرة)", keywords: ["leather", "exotic skin", "جلود طبيعية"] },
    { id: "env_chemicals", category: "environment", classification: "restricted", nameEn: "Industrial / lab chemicals", nameAr: "كيماويات صناعية أو مخبرية", keywords: ["chemicals", "كيماويات"] },

    // --- telecom ---
    { id: "tel_phone_bulk", category: "telecom", classification: "restricted", nameEn: "Mobile phones (bulk, for resale)", nameAr: "هواتف نقالة (كميات تجارية)", keywords: ["phones bulk", "هواتف بالجملة"] },
    { id: "tel_wireless", category: "telecom", classification: "restricted", nameEn: "Wireless transmitters / radios / drones", nameAr: "أجهزة إرسال لاسلكي / أجهزة راديو / طائرات درون", keywords: ["drone", "walkie talkie", "wireless", "درون", "لاسلكي"] },
    { id: "tel_phone_personal", category: "general", classification: "allowed", nameEn: "Personal mobile phone (1–2 units)", nameAr: "هاتف نقال شخصي (١-٢ جهاز)", keywords: ["phone", "smartphone", "هاتف شخصي"] },

    // --- antiquities ---
    { id: "ant_coins", category: "antiquities", classification: "restricted", nameEn: "Old coins / currency", nameAr: "عملات قديمة", keywords: ["coins", "currency", "عملات"] },
    { id: "ant_artefact", category: "antiquities", classification: "restricted", nameEn: "Antiques & archaeological artefacts", nameAr: "تحف وقطع أثرية", keywords: ["antique", "artefact", "تحف", "آثار"] },

    // --- media ---
    { id: "med_books", category: "media", classification: "restricted", nameEn: "Books & printed publications (bulk)", nameAr: "كتب ومطبوعات (كميات كبيرة)", keywords: ["books", "publications", "كتب"] },
    { id: "med_avmedia", category: "media", classification: "restricted", nameEn: "Audio / video media (bulk)", nameAr: "وسائط سمعية وبصرية (كميات كبيرة)", keywords: ["dvd", "cd", "media", "أقراص"] },

    // --- security items ---
    { id: "sec_military_licensed", category: "security_items", classification: "restricted", nameEn: "Military-style clothing (licensed re-enactment / collector)", nameAr: "ملابس بطراز عسكري (بترخيص لأغراض تجميع أو تمثيل)", keywords: ["military clothing", "ملابس عسكرية"] },
    { id: "sec_licensed_firearm", category: "security_items", classification: "restricted", nameEn: "Licensed hunting firearm (with valid permit)", nameAr: "سلاح صيد مرخّص (بتصريح ساري)", keywords: ["hunting rifle", "licensed firearm", "بندقية صيد"] },
    { id: "sec_3dprinter", category: "security_items", classification: "restricted", nameEn: "3D printer", nameAr: "طابعة ثلاثية الأبعاد", keywords: ["3d printer", "طابعة ثلاثية الأبعاد"] },

    // --- industry goods ---
    { id: "ind_vehicle", category: "industry_goods", classification: "restricted", nameEn: "Vehicle / motorbike (personal import)", nameAr: "مركبة أو دراجة نارية (استيراد شخصي)", keywords: ["car", "vehicle", "motorbike", "مركبة", "سيارة"] },
    { id: "ind_tyres_new", category: "industry_goods", classification: "restricted", nameEn: "New tyres (bulk)", nameAr: "إطارات جديدة (كميات كبيرة)", keywords: ["tyres new", "إطارات جديدة"] },
    { id: "ind_oils", category: "industry_goods", classification: "restricted", nameEn: "Engine / industrial oils", nameAr: "زيوت محركات أو صناعية", keywords: ["oil", "زيوت"] },
    { id: "ind_electrical", category: "industry_goods", classification: "restricted", nameEn: "Electrical goods (bulk, uncertified)", nameAr: "أجهزة كهربائية (كميات كبيرة، غير معتمدة)", keywords: ["electrical goods", "أجهزة كهربائية"] },
    { id: "ind_toys", category: "industry_goods", classification: "restricted", nameEn: "Toys (bulk, for resale)", nameAr: "ألعاب (كميات تجارية)", keywords: ["toys", "ألعاب"] },
    { id: "ind_building", category: "industry_goods", classification: "restricted", nameEn: "Building materials", nameAr: "مواد بناء", keywords: ["building materials", "مواد بناء"] },

    // --- allowed / general ---
    { id: "gen_souvenirs", category: "general", classification: "allowed", nameEn: "Souvenirs & personal gifts", nameAr: "هدايا وتذكارات شخصية", keywords: ["souvenir", "gift", "هدايا", "تذكارات"] },
    { id: "gen_electronics_used", category: "general", classification: "allowed", nameEn: "Used personal electronics (laptop, camera)", nameAr: "أجهزة إلكترونية شخصية مستعملة (حاسوب، كاميرا)", keywords: ["laptop", "camera", "حاسوب", "كاميرا"] },
    { id: "gen_clothing", category: "general", classification: "allowed", nameEn: "Personal clothing & luggage", nameAr: "ملابس شخصية وأمتعة", keywords: ["clothes", "luggage", "ملابس", "أمتعة"] },

    // --- prohibited (always block, no permit path) ---
    { id: "pro_narcotics", category: null, classification: "prohibited", nameEn: "Narcotics / psychotropic substances", nameAr: "المخدرات والمؤثرات العقلية", keywords: ["drugs", "narcotics", "مخدرات"], penalty: { en: "Import of narcotics/psychotropics is a criminal offence under Bahrain law, carrying prosecution and severe penalties including imprisonment.", ar: "استيراد المخدرات والمؤثرات العقلية جريمة يعاقب عليها القانون البحريني، وتشمل الملاحقة القضائية وعقوبات مشددة قد تصل إلى السجن." } },
    { id: "pro_fireworks", category: null, classification: "prohibited", nameEn: "Fireworks / explosives", nameAr: "الألعاب النارية والمتفجرات", keywords: ["fireworks", "explosives", "ألعاب نارية", "متفجرات"], penalty: { en: "Fireworks and explosives are strictly prohibited and will be seized; import attempts may lead to prosecution.", ar: "الألعاب النارية والمتفجرات ممنوعة منعًا باتًا وسيتم مصادرتها؛ وقد تؤدي محاولة استيرادها إلى الملاحقة القضائية." } },
    { id: "pro_usedtyres", category: null, classification: "prohibited", nameEn: "Used tyres", nameAr: "الإطارات المستعملة", keywords: ["used tyres", "إطارات مستعملة"], penalty: { en: "Used tyres are banned from import for environmental and safety reasons and will be seized.", ar: "يُمنع استيراد الإطارات المستعملة لأسباب بيئية وسلامة وسيتم مصادرتها." } },
    { id: "pro_pearls", category: null, classification: "prohibited", nameEn: "Unprovenanced pearls", nameAr: "اللؤلؤ غير موثق المصدر", keywords: ["pearls", "لؤلؤ"], penalty: { en: "Pearls without proof of provenance are prohibited from import and will be seized pending investigation.", ar: "يُمنع استيراد اللؤلؤ دون إثبات مصدره وسيتم مصادرته لحين التحقيق." } },
    { id: "pro_spy", category: null, classification: "prohibited", nameEn: "Eavesdropping / spy devices", nameAr: "أجهزة التنصت والتجسس", keywords: ["spy device", "eavesdropping", "أجهزة تجسس"], penalty: { en: "Surveillance/eavesdropping equipment is prohibited and will be seized; use may constitute a criminal offence.", ar: "أجهزة التنصت والتجسس ممنوعة وسيتم مصادرتها؛ وقد يشكل استخدامها جريمة يعاقب عليها القانون." } },
    { id: "pro_whiteweapons", category: null, classification: "prohibited", nameEn: "White weapons (daggers, knives, knuckles)", nameAr: "الأسلحة البيضاء (الخناجر والسكاكين والمشاجب)", keywords: ["dagger", "knife", "knuckles", "خنجر", "سكين"], penalty: { en: "White weapons are prohibited from import and will be seized on arrival.", ar: "يُمنع استيراد الأسلحة البيضاء وسيتم مصادرتها عند الوصول." } },
    { id: "pro_firearms", category: null, classification: "prohibited", nameEn: "Unlicensed firearms / ammunition", nameAr: "الأسلحة النارية والذخيرة غير المرخصة", keywords: ["gun", "firearm", "ammunition", "سلاح ناري", "ذخيرة"], penalty: { en: "Unlicensed firearms and ammunition are strictly prohibited; import attempts will be referred for prosecution.", ar: "يُمنع منعًا باتًا استيراد الأسلحة النارية والذخيرة غير المرخصة؛ وستتم إحالة محاولات الاستيراد للملاحقة القضائية." } },
    { id: "pro_military", category: null, classification: "prohibited", nameEn: "Unauthorized military clothing", nameAr: "الملابس العسكرية غير المرخصة", keywords: ["military uniform", "ملابس عسكرية"], penalty: { en: "Unauthorized military clothing is prohibited from import and will be seized.", ar: "يُمنع استيراد الملابس العسكرية غير المرخصة وسيتم مصادرتها." } },
    { id: "pro_indecent", category: null, classification: "prohibited", nameEn: "Indecent films / publications", nameAr: "الأفلام والمطبوعات المخلة بالآداب", keywords: ["indecent", "مخل بالآداب"], penalty: { en: "Indecent material is prohibited from import under Bahrain law and will be seized.", ar: "يُمنع استيراد المواد المخلة بالآداب بموجب القانون البحريني وسيتم مصادرتها." } },
  ];

  function requiredDocsFor(item) {
    if (!item || item.classification !== "restricted") return [];
    return DOC_SETS[item.category] || [];
  }

  function agencyFor(item) {
    if (!item || item.classification !== "restricted" || !item.category) return null;
    const cat = CATEGORIES[item.category];
    return cat ? AgencyDirectory.byId(cat.agency) : null;
  }

  function search(query) {
    const q = (query || "").trim().toLowerCase();
    if (!q) return [];
    return ITEMS.filter((item) => {
      const hay = [item.nameEn, item.nameAr, ...(item.keywords || [])].join(" ").toLowerCase();
      return hay.includes(q);
    }).slice(0, 12);
  }

  function byId(id) {
    return ITEMS.find((i) => i.id === id) || null;
  }

  global.Catalogue = { CATEGORIES, ITEMS, DOC_SETS, search, byId, requiredDocsFor, agencyFor };
})(window);

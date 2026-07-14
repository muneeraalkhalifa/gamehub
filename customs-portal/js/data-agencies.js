// Agency directory — SEED DATA, per the build spec: "verify before production".
(function (global) {
  const AGENCIES = [
    {
      id: "nhra",
      name: { en: "National Health Regulatory Authority", ar: "الهيئة الوطنية لتنظيم المهن والخدمات الصحية" },
      categories: ["medicines"],
      phone: "17113333 / 17113270",
      email: "InspectionTeam@nhra.bh",
    },
    {
      id: "moh_cpsg",
      name: { en: "Ministry of Health – Consumer Product Safety", ar: "وزارة الصحة – سلامة المنتجات الاستهلاكية" },
      categories: ["cosmetics"],
      phone: "66701558",
      email: "CPSG@health.gov.bh",
    },
    {
      id: "moh_food",
      name: { en: "Ministry of Health – Food Control", ar: "وزارة الصحة – الرقابة على الأغذية" },
      categories: ["food"],
      phone: "66701558",
      email: "CPSG@health.gov.bh",
    },
    {
      id: "moh_nutrition",
      name: { en: "Ministry of Health – Nutrition", ar: "وزارة الصحة – إدارة التغذية" },
      categories: ["nutrition"],
      phone: "17282218",
      email: "PHDNutrition@health.gov.bh",
    },
    {
      id: "mun_agri",
      name: { en: "Ministry of Municipalities & Agriculture", ar: "وزارة البلديات والزراعة" },
      categories: ["agriculture"],
      phone: "17987200 / 17987216 / 17987210 / 17987039 / 17987363",
      email: "planthealth@mun.gov.bh / vetquarantine@mun.gov.bh",
    },
    {
      id: "sce",
      name: { en: "Supreme Council for Environment", ar: "المجلس الأعلى للبيئة" },
      categories: ["environment"],
      phone: "17386999 / 80001112",
      email: "cites.scientific@sce.gov.bh / chemicals@sce.gov.bh",
    },
    {
      id: "tra",
      name: { en: "Telecom Regulatory Authority", ar: "هيئة تنظيم الاتصالات" },
      categories: ["telecom"],
      phone: "17520000 / 17455555 / 17454944",
      email: "rlt@tra.org.bh",
    },
    {
      id: "baca",
      name: { en: "Bahrain Authority for Culture & Antiquities", ar: "هيئة البحرين للثقافة والآثار" },
      categories: ["antiquities"],
      phone: "17298777",
      email: "info@culture.gov.bh",
    },
    {
      id: "moia",
      name: { en: "Ministry of Information Affairs", ar: "وزارة شؤون الإعلام" },
      categories: ["media"],
      phone: "17454915 / 17455555",
      email: "tariq.alamer@info.gov.bh / dma@iaa.gov.bh",
    },
    {
      id: "cid",
      name: { en: "Ministry of Interior – CID", ar: "وزارة الداخلية – الإدارة العامة للمباحث الجنائية" },
      categories: ["security_items"],
      phone: "17390162 / 17742860",
      email: "cid.cc@interior.gov.bh",
    },
    {
      id: "moic_standards",
      name: { en: "Ministry of Industry & Commerce – Standards & Metrology", ar: "وزارة الصناعة والتجارة – إدارة المواصفات والمقاييس" },
      categories: ["industry_goods"],
      phone: "17282218",
      email: "PHDNutrition@health.gov.bh",
    },
  ];

  function byId(id) {
    return AGENCIES.find((a) => a.id === id) || null;
  }

  function byCategory(categoryId) {
    return AGENCIES.find((a) => a.categories.includes(categoryId)) || null;
  }

  global.AGENCIES = AGENCIES;
  global.AgencyDirectory = { all: AGENCIES, byId, byCategory };
})(window);

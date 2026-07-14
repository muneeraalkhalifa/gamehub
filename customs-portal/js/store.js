// Client-side "database" backed by localStorage. Stands in for the backend
// described in the build spec (Traveler / Case / Agency / Document / StatusEvent
// entities) so every module works fully client-side, no server required.
(function (global) {
  const DB_KEY = "bcp_db_v1";

  function emptyDb() {
    return { travelers: [], cases: [], documents: [], statusEvents: [], notifications: [], seq: 0 };
  }

  function load() {
    try {
      const raw = localStorage.getItem(DB_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }

  function save(db) {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  }

  function nextSeq() {
    db.seq = (db.seq || 0) + 1;
    return db.seq;
  }

  function id(prefix) {
    return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
  }

  function caseRef() {
    const year = new Date().getFullYear();
    const n = String(nextSeq()).padStart(6, "0");
    return `BHC-${year}-${n}`;
  }

  const RETENTION_DAYS = 90;

  let db = load();
  if (!db) {
    db = emptyDb();
    seed(db);
    save(db);
  }

  // ---------- travelers ----------
  function addTraveler(t) {
    const rec = {
      id: id("trv"),
      name: t.name,
      passport_or_cpr: t.passport_or_cpr,
      phone: t.phone || "",
      email: t.email || "",
      created_at: new Date().toISOString(),
    };
    db.travelers.push(rec);
    save(db);
    return rec;
  }

  function findTravelerByIdNumber(idNumber) {
    const q = (idNumber || "").trim().toLowerCase();
    return db.travelers.find((t) => t.passport_or_cpr.toLowerCase() === q) || null;
  }

  function getTraveler(travelerId) {
    return db.travelers.find((t) => t.id === travelerId) || null;
  }

  function findOrCreateTraveler(t) {
    const existing = findTravelerByIdNumber(t.passport_or_cpr);
    if (existing) return existing;
    return addTraveler(t);
  }

  // ---------- cases ----------
  function addCase(c) {
    const now = new Date().toISOString();
    const rec = {
      id: id("case"),
      ref: caseRef(),
      type: c.type, // pre_arrival | at_arrival
      traveler_id: c.traveler_id,
      item_category: c.item_category || null,
      item_id: c.item_id || null,
      item_name: c.item_name,
      item_description: c.item_description || "",
      photo_url: c.photo_url || null,
      agency_id: c.agency_id || null,
      status: c.status || "draft",
      quantity: c.quantity || 1,
      estimated_value: c.estimated_value || 0,
      hold_location: c.hold_location || null,
      retention_deadline: c.hold_location
        ? new Date(Date.now() + RETENTION_DAYS * 86400000).toISOString()
        : null,
      priority: !!c.priority,
      created_at: now,
      updated_at: now,
    };
    db.cases.push(rec);
    save(db);
    return rec;
  }

  function getCase(caseId) {
    return db.cases.find((c) => c.id === caseId) || null;
  }

  function getCaseByRef(ref) {
    const q = (ref || "").trim().toUpperCase();
    return db.cases.find((c) => c.ref.toUpperCase() === q) || null;
  }

  function updateCase(caseId, patch) {
    const c = getCase(caseId);
    if (!c) return null;
    Object.assign(c, patch, { updated_at: new Date().toISOString() });
    save(db);
    return c;
  }

  function listCasesByAgency(agencyId) {
    return db.cases
      .filter((c) => c.agency_id === agencyId)
      .sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
  }

  function listCasesByTraveler(travelerId) {
    return db.cases
      .filter((c) => c.traveler_id === travelerId)
      .sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
  }

  function listCasesByType(type) {
    return db.cases
      .filter((c) => c.type === type)
      .sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
  }

  function listAllCases() {
    return [...db.cases].sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
  }

  function isDisposalFlagged(c) {
    if (!c || !c.retention_deadline) return false;
    if (!["rejected", "held"].includes(c.status)) return false;
    return new Date(c.retention_deadline).getTime() < Date.now();
  }

  // ---------- documents ----------
  function addDocument(d) {
    const rec = {
      id: id("doc"),
      case_id: d.case_id,
      type: d.type,
      file_url: d.file_url,
      file_name: d.file_name || d.type,
      uploaded_at: new Date().toISOString(),
    };
    db.documents.push(rec);
    save(db);
    return rec;
  }

  function listDocumentsForCase(caseId) {
    return db.documents.filter((d) => d.case_id === caseId);
  }

  // ---------- status events (doubles as the audit trail) ----------
  function addStatusEvent(e) {
    const rec = {
      id: id("evt"),
      case_id: e.case_id,
      status: e.status,
      note: e.note || "",
      actor: e.actor,
      timestamp: new Date().toISOString(),
    };
    db.statusEvents.push(rec);
    save(db);
    return rec;
  }

  function listStatusEventsForCase(caseId) {
    return db.statusEvents
      .filter((e) => e.case_id === caseId)
      .sort((a, b) => (a.timestamp > b.timestamp ? 1 : -1));
  }

  function listAllStatusEvents() {
    return [...db.statusEvents].sort((a, b) => (a.timestamp < b.timestamp ? 1 : -1));
  }

  // ---------- notifications ----------
  function addNotification(n) {
    const rec = {
      id: id("ntf"),
      case_id: n.case_id,
      channel: n.channel, // sms | email | in_app
      message_en: n.message_en,
      message_ar: n.message_ar,
      timestamp: new Date().toISOString(),
    };
    db.notifications.push(rec);
    save(db);
    return rec;
  }

  function listNotificationsForCase(caseId) {
    return db.notifications
      .filter((n) => n.case_id === caseId)
      .sort((a, b) => (a.timestamp > b.timestamp ? 1 : -1));
  }

  function resetDemoData() {
    db = emptyDb();
    seed(db);
    save(db);
    location.reload();
  }

  function seed(target) {
    const now = Date.now();
    const iso = (offsetMs) => new Date(now + offsetMs).toISOString();

    const travelerA = {
      id: "trv_demo_ahmed",
      name: "Ahmed Al Khalifa",
      passport_or_cpr: "850145678",
      phone: "+973 3600 1122",
      email: "ahmed.demo@example.com",
      created_at: iso(-9 * 86400000),
    };
    const travelerB = {
      id: "trv_demo_fatima",
      name: "Fatima Yusuf",
      passport_or_cpr: "920098765",
      phone: "+973 3900 4455",
      email: "fatima.demo@example.com",
      created_at: iso(-6 * 86400000),
    };
    target.travelers.push(travelerA, travelerB);

    // Case 1: pre-arrival medicine case, routed to NHRA, awaiting review.
    const case1 = {
      id: "case_demo_1",
      ref: "BHC-2026-000001",
      type: "pre_arrival",
      traveler_id: travelerA.id,
      item_category: "medicines",
      item_id: "med_prescription",
      item_name: "Prescription medicine (personal supply)",
      item_description: "Blood pressure medication, 3-month supply.",
      photo_url: null,
      agency_id: "nhra",
      status: "routed_to_agency",
      quantity: 1,
      estimated_value: 25,
      hold_location: null,
      retention_deadline: null,
      priority: false,
      created_at: iso(-3 * 86400000),
      updated_at: iso(-3 * 86400000),
    };
    target.cases.push(case1);
    target.statusEvents.push(
      { id: "evt_d1_1", case_id: case1.id, status: "submitted", note: "Application submitted by traveler.", actor: "Traveler: Ahmed Al Khalifa", timestamp: iso(-3 * 86400000) },
      { id: "evt_d1_2", case_id: case1.id, status: "routed_to_agency", note: "Auto-routed to National Health Regulatory Authority.", actor: "System", timestamp: iso(-3 * 86400000 + 60000) }
    );
    target.documents.push({ id: "doc_d1_1", case_id: case1.id, type: "Doctor's prescription", file_url: null, file_name: "prescription.pdf", uploaded_at: iso(-3 * 86400000) });

    // Case 2: at-arrival, wireless device held, priority.
    const case2 = {
      id: "case_demo_2",
      ref: "BHC-2026-000002",
      type: "at_arrival",
      traveler_id: travelerB.id,
      item_category: "telecom",
      item_id: "tel_wireless",
      item_name: "Wireless transmitters / radios / drones",
      item_description: "Consumer drone, undeclared at arrival.",
      photo_url: null,
      agency_id: "tra",
      status: "held",
      quantity: 1,
      estimated_value: 450,
      hold_location: "Locker C-014",
      retention_deadline: iso(RETENTION_DAYS * 86400000 - 86400000),
      priority: true,
      created_at: iso(-1 * 86400000),
      updated_at: iso(-1 * 86400000),
    };
    target.cases.push(case2);
    target.statusEvents.push(
      { id: "evt_d2_1", case_id: case2.id, status: "submitted", note: "Undeclared item logged at arrival by officer.", actor: "Officer: Intake Desk 2", timestamp: iso(-1 * 86400000) },
      { id: "evt_d2_2", case_id: case2.id, status: "routed_to_agency", note: "Auto-routed to Telecom Regulatory Authority.", actor: "System", timestamp: iso(-1 * 86400000 + 30000) },
      { id: "evt_d2_3", case_id: case2.id, status: "held", note: "Item placed in hold locker C-014.", actor: "Officer: Intake Desk 2", timestamp: iso(-1 * 86400000 + 60000) }
    );

    // Case 3: pre-arrival, already approved — demonstrates the QR permit.
    const case3 = {
      id: "case_demo_3",
      ref: "BHC-2026-000003",
      type: "pre_arrival",
      traveler_id: travelerA.id,
      item_category: "environment",
      item_id: "env_oud",
      item_name: "Oud oil / agarwood",
      item_description: "50ml bottle of oud oil, personal gift.",
      photo_url: null,
      agency_id: "sce",
      status: "approved",
      quantity: 1,
      estimated_value: 60,
      hold_location: null,
      retention_deadline: null,
      priority: false,
      created_at: iso(-10 * 86400000),
      updated_at: iso(-8 * 86400000),
    };
    target.cases.push(case3);
    target.statusEvents.push(
      { id: "evt_d3_1", case_id: case3.id, status: "submitted", note: "Application submitted by traveler.", actor: "Traveler: Ahmed Al Khalifa", timestamp: iso(-10 * 86400000) },
      { id: "evt_d3_2", case_id: case3.id, status: "routed_to_agency", note: "Auto-routed to Supreme Council for Environment.", actor: "System", timestamp: iso(-10 * 86400000 + 30000) },
      { id: "evt_d3_3", case_id: case3.id, status: "approved", note: "Within personal-use limits. Permit granted.", actor: "Agency: Supreme Council for Environment", timestamp: iso(-8 * 86400000) }
    );
    target.notifications.push({
      id: "ntf_d3_1", case_id: case3.id, channel: "sms",
      message_en: "Your Bahrain Customs case BHC-2026-000003 has been approved. Show your QR permit at the border.",
      message_ar: "تمت الموافقة على قضيتكم لدى جمارك البحرين رقم BHC-2026-000003. يرجى إبراز رمز التصريح عند الحدود.",
      timestamp: iso(-8 * 86400000),
    });

    target.seq = 3;
  }

  global.Store = {
    RETENTION_DAYS,
    addTraveler,
    findTravelerByIdNumber,
    getTraveler,
    findOrCreateTraveler,
    addCase,
    getCase,
    getCaseByRef,
    updateCase,
    listCasesByAgency,
    listCasesByTraveler,
    listCasesByType,
    listAllCases,
    isDisposalFlagged,
    addDocument,
    listDocumentsForCase,
    addStatusEvent,
    listStatusEventsForCase,
    listAllStatusEvents,
    addNotification,
    listNotificationsForCase,
    resetDemoData,
  };
})(window);

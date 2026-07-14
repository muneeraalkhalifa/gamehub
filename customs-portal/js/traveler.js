(function () {
  I18N.initLangToggle(document.getElementById("langBtn"));
  I18N.applyI18n();

  const STEP_ORDER = ["login", "trip", "item", "docs", "review", "done"];
  const STEP_LABELS = ["stepLogin", "stepTrip", "stepItem", "stepDocs", "stepReview", "stepDone"];

  const state = {
    traveler: null,
    trip: { date: "", port: "" },
    matchedItem: null,
    classification: null,
    manualReview: false,
    qty: 1,
    value: 0,
    desc: "",
    photoDataUrl: null,
    requiredDocs: [],
    uploadedDocs: {}, // docLabelEn -> {dataUrl, fileName}
  };

  let currentStep = "login";

  // ---------- restore session ----------
  const savedTravelerId = localStorage.getItem("bcp_traveler_id");
  if (savedTravelerId) {
    const t = Store.getTraveler(savedTravelerId);
    if (t) {
      state.traveler = t;
      currentStep = "trip";
      const whoami = document.getElementById("whoami");
      whoami.style.display = "inline-flex";
      whoami.textContent = t.name;
    }
  }

  function renderStepDots() {
    const wrap = document.getElementById("stepDots");
    wrap.innerHTML = "";
    const idx = STEP_ORDER.indexOf(currentStep);
    STEP_ORDER.forEach((s, i) => {
      const d = document.createElement("div");
      d.className = "step-dot" + (i === idx ? " active" : i < idx ? " done" : "");
      d.textContent = I18N.t(STEP_LABELS[i]);
      wrap.appendChild(d);
    });
  }

  function showStep(step) {
    currentStep = step;
    STEP_ORDER.forEach((s) => {
      document.getElementById("step-" + s).style.display = s === step ? "block" : "none";
    });
    renderStepDots();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // ---------- step: login ----------
  document.getElementById("btnLogin").addEventListener("click", () => {
    const name = document.getElementById("loginName").value.trim();
    const idNum = document.getElementById("loginIdNum").value.trim();
    const phone = document.getElementById("loginPhone").value.trim();
    const email = document.getElementById("loginEmail").value.trim();
    if (!name || !idNum) return;
    const t = Store.findOrCreateTraveler({ name, passport_or_cpr: idNum, phone, email });
    state.traveler = t;
    localStorage.setItem("bcp_traveler_id", t.id);
    const whoami = document.getElementById("whoami");
    whoami.style.display = "inline-flex";
    whoami.textContent = t.name;
    showStep("trip");
  });

  // ---------- step: trip ----------
  document.getElementById("btnTripNext").addEventListener("click", () => {
    state.trip.date = document.getElementById("tripDate").value;
    state.trip.port = document.getElementById("tripPort").value;
    showStep("item");
  });

  // ---------- step: item ----------
  const itemSearch = document.getElementById("itemSearch");
  const itemResults = document.getElementById("itemResults");
  const itemNoMatch = document.getElementById("itemNoMatch");
  const classificationBox = document.getElementById("classificationBox");
  const restrictedDetails = document.getElementById("restrictedDetails");

  itemSearch.addEventListener("input", () => {
    const q = itemSearch.value;
    classificationBox.innerHTML = "";
    restrictedDetails.style.display = "none";
    state.matchedItem = null;
    state.classification = null;

    if (!q.trim()) {
      itemResults.innerHTML = "";
      itemNoMatch.style.display = "none";
      return;
    }
    const results = Catalogue.search(q);
    itemNoMatch.style.display = results.length ? "none" : "block";
    itemResults.innerHTML = "";
    results.forEach((item) => {
      const cat = Catalogue.CATEGORIES[item.category] || Catalogue.CATEGORIES.general;
      const btn = document.createElement("button");
      btn.className = "search-result";
      btn.innerHTML = `<span class="emoji">${cat.emoji}</span><span class="meta"><span class="name">${I18N.getLang() === "ar" ? item.nameAr : item.nameEn}</span><span class="cat">${I18N.tr(cat)}</span></span>`;
      btn.addEventListener("click", () => selectItem(item));
      itemResults.appendChild(btn);
    });
  });

  function selectItem(item) {
    state.matchedItem = item;
    state.classification = item.classification;
    state.manualReview = false;
    itemSearch.value = I18N.getLang() === "ar" ? item.nameAr : item.nameEn;
    itemResults.innerHTML = "";
    itemNoMatch.style.display = "none";
    renderClassification();
  }

  function renderClassification() {
    classificationBox.innerHTML = "";
    restrictedDetails.style.display = "none";
    const item = state.matchedItem;
    if (!item) return;

    if (item.classification === "allowed") {
      classificationBox.innerHTML = `
        <div class="notice notice-ok">
          <h3>${I18N.t("classifyAllowedTitle")}</h3>
          <p>${I18N.t("classifyAllowedBody")}</p>
        </div>
        <div class="btn-row">
          <button class="btn btn-secondary" id="btnSearchAgain">${I18N.t("backToCatalogue")}</button>
          <a class="btn btn-primary" href="index.html">${I18N.t("goHome")}</a>
        </div>`;
      document.getElementById("btnSearchAgain").addEventListener("click", resetItemSearch);
      return;
    }

    if (item.classification === "prohibited") {
      classificationBox.innerHTML = `
        <div class="notice notice-block">
          <h3>${I18N.t("classifyProhibitedTitle")}</h3>
          <p>${I18N.t("classifyProhibitedBody")}</p>
          <p><strong>${I18N.t("classifyProhibitedPenalty")}:</strong> ${I18N.tr(item.penalty)}</p>
        </div>
        <div class="btn-row">
          <button class="btn btn-secondary" id="btnSearchAgain">${I18N.t("backToCatalogue")}</button>
          <a class="btn btn-primary" href="index.html">${I18N.t("goHome")}</a>
        </div>`;
      document.getElementById("btnSearchAgain").addEventListener("click", resetItemSearch);
      return;
    }

    // restricted
    const agency = Catalogue.agencyFor(item);
    classificationBox.innerHTML = `
      <div class="notice notice-warn">
        <h3>${I18N.t("classifyRestrictedTitle")}</h3>
        <p>${I18N.t("classifyRestrictedBody")}</p>
        <p><strong>${I18N.t("routedAgency")}:</strong> ${agency ? I18N.tr(agency.name) : "—"}</p>
      </div>`;
    restrictedDetails.style.display = "block";
    state.requiredDocs = Catalogue.requiredDocsFor(item);
  }

  function resetItemSearch() {
    itemSearch.value = "";
    itemSearch.focus();
    classificationBox.innerHTML = "";
    restrictedDetails.style.display = "none";
    state.matchedItem = null;
  }

  document.getElementById("photoDrop").addEventListener("click", () => {
    document.getElementById("itemPhotoInput").click();
  });
  document.getElementById("itemPhotoInput").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      state.photoDataUrl = reader.result;
      const drop = document.getElementById("photoDrop");
      drop.classList.add("has-file");
      drop.textContent = file.name;
    };
    reader.readAsDataURL(file);
  });

  document.getElementById("btnItemNext").addEventListener("click", () => {
    state.qty = parseInt(document.getElementById("itemQty").value, 10) || 1;
    state.value = parseFloat(document.getElementById("itemValue").value) || 0;
    state.desc = document.getElementById("itemDesc").value.trim();
    renderDocsStep();
    showStep("docs");
  });

  // ---------- step: docs ----------
  function renderDocsStep() {
    const list = document.getElementById("docsList");
    list.innerHTML = "";
    if (!state.requiredDocs.length) {
      list.innerHTML = `<p class="muted small">—</p>`;
    }
    state.requiredDocs.forEach((doc, i) => {
      const label = I18N.tr(doc);
      const row = document.createElement("div");
      row.style.marginBottom = "14px";
      const uploaded = state.uploadedDocs[label];
      row.innerHTML = `
        <label>${label}</label>
        <label class="file-drop ${uploaded ? "has-file" : ""}" id="docDrop${i}">
          ${uploaded ? I18N.t("docUploaded") + ": " + uploaded.fileName : I18N.t("uploadDoc")}
        </label>
        <input type="file" id="docInput${i}" style="display:none" />`;
      list.appendChild(row);
      document.getElementById("docDrop" + i).addEventListener("click", () => document.getElementById("docInput" + i).click());
      document.getElementById("docInput" + i).addEventListener("change", (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          state.uploadedDocs[label] = { dataUrl: reader.result, fileName: file.name };
          const drop = document.getElementById("docDrop" + i);
          drop.classList.add("has-file");
          drop.textContent = I18N.t("docUploaded") + ": " + file.name;
        };
        reader.readAsDataURL(file);
      });
    });
  }

  document.getElementById("btnDocsNext").addEventListener("click", () => {
    renderReviewStep();
    showStep("review");
  });

  // ---------- step: review ----------
  function renderReviewStep() {
    const item = state.matchedItem;
    const agency = Catalogue.agencyFor(item);
    const box = document.getElementById("reviewSummary");
    box.innerHTML = `
      <div class="kv"><span>${I18N.t("fullName")}</span><span>${state.traveler.name}</span></div>
      <div class="kv"><span>${I18N.t("idNumber")}</span><span>${state.traveler.passport_or_cpr}</span></div>
      <div class="kv"><span>${I18N.t("travelDate")}</span><span>${state.trip.date || "—"}</span></div>
      <div class="kv"><span>${I18N.t("portOfEntry")}</span><span>${state.trip.port ? I18N.t("port" + capitalize(state.trip.port)) : "—"}</span></div>
      <div class="kv"><span>${I18N.t("describeItem")}</span><span>${I18N.getLang() === "ar" ? item.nameAr : item.nameEn}</span></div>
      <div class="kv"><span>${I18N.t("routedAgency")}</span><span>${agency ? I18N.tr(agency.name) : "—"}</span></div>
      <div class="kv"><span>${I18N.t("quantity")}</span><span>${state.qty}</span></div>
      <div class="kv"><span>${I18N.t("estimatedValue")}</span><span>${state.value} BHD</span></div>
      <div class="kv"><span>${I18N.t("requiredDocuments")}</span><span>${Object.keys(state.uploadedDocs).length}/${state.requiredDocs.length}</span></div>
    `;
  }

  function capitalize(s) {
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  // ---------- submit ----------
  document.getElementById("btnSubmit").addEventListener("click", () => {
    const item = state.matchedItem;
    const agency = Catalogue.agencyFor(item);
    const c = Store.addCase({
      type: "pre_arrival",
      traveler_id: state.traveler.id,
      item_category: item.category,
      item_id: item.id,
      item_name: I18N.getLang() === "ar" ? item.nameAr : item.nameEn,
      item_description: state.desc,
      photo_url: state.photoDataUrl,
      agency_id: agency ? agency.id : null,
      status: "submitted",
      quantity: state.qty,
      estimated_value: state.value,
    });
    Store.addStatusEvent({ case_id: c.id, status: "submitted", note: "Application submitted by traveler.", actor: `Traveler: ${state.traveler.name}` });
    Notify.notify(c.id, "submitted");

    Object.entries(state.uploadedDocs).forEach(([label, doc]) => {
      Store.addDocument({ case_id: c.id, type: label, file_url: doc.dataUrl, file_name: doc.fileName });
    });

    if (agency) {
      Store.updateCase(c.id, { status: "routed_to_agency" });
      Store.addStatusEvent({ case_id: c.id, status: "routed_to_agency", note: `Auto-routed to ${I18N.tr(agency.name)}.`, actor: "System" });
      Notify.notify(c.id, "routed_to_agency", I18N.tr(agency.name));
    }

    document.getElementById("doneRef").textContent = c.ref;
    document.getElementById("doneTrackLink").href = "case.html?ref=" + encodeURIComponent(c.ref);
    showStep("done");
  });

  // ---------- tabs ----------
  document.getElementById("tabWizard").addEventListener("click", () => switchTab("wizard"));
  document.getElementById("tabTrack").addEventListener("click", () => switchTab("track"));

  function switchTab(tab) {
    document.getElementById("wizardPane").style.display = tab === "wizard" ? "block" : "none";
    document.getElementById("trackPane").style.display = tab === "track" ? "block" : "none";
    document.getElementById("tabWizard").classList.toggle("active", tab === "wizard");
    document.getElementById("tabTrack").classList.toggle("active", tab === "track");
    if (tab === "track") renderMyCases();
  }

  function renderMyCases() {
    const card = document.getElementById("myCasesCard");
    const list = document.getElementById("myCasesList");
    if (!state.traveler) {
      card.style.display = "none";
      return;
    }
    const cases = Store.listCasesByTraveler(state.traveler.id);
    if (!cases.length) {
      card.style.display = "none";
      return;
    }
    card.style.display = "block";
    list.innerHTML = "";
    cases.forEach((c) => {
      const row = document.createElement("a");
      row.href = "case.html?ref=" + encodeURIComponent(c.ref);
      row.style.cssText = "display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px dashed var(--line-soft);text-decoration:none;color:inherit;";
      row.innerHTML = `<span><strong class="ref-code">${c.ref}</strong><br><span class="small muted">${c.item_name}</span></span><span class="badge badge-${c.status}">${I18N.t("status_" + c.status)}</span>`;
      list.appendChild(row);
    });
  }

  document.getElementById("btnTrackLookup").addEventListener("click", () => {
    const ref = document.getElementById("trackRefInput").value.trim();
    const c = Store.getCaseByRef(ref);
    const notFound = document.getElementById("trackNotFound");
    if (!c) {
      notFound.style.display = "block";
      return;
    }
    notFound.style.display = "none";
    location.href = "case.html?ref=" + encodeURIComponent(c.ref);
  });

  // ---------- init ----------
  showStep(currentStep);
})();

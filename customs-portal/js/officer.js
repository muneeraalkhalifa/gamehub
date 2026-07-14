(function () {
  I18N.initLangToggle(document.getElementById("langBtn"));
  I18N.applyI18n();

  const state = {
    traveler: null,
    matchedItem: null,
    photoDataUrl: null,
    lockerCode: null,
  };

  // ---------- traveler lookup ----------
  document.getElementById("btnLookup").addEventListener("click", () => {
    const idNum = document.getElementById("lookupInput").value.trim();
    const resultBox = document.getElementById("travelerResult");
    const registerBox = document.getElementById("registerBox");
    if (!idNum) return;
    const t = Store.findTravelerByIdNumber(idNum);
    if (t) {
      state.traveler = t;
      resultBox.innerHTML = `<div class="notice notice-ok"><h3>${I18N.t("travelerFound")}</h3><p>${t.name} — ${t.passport_or_cpr}</p></div>`;
      registerBox.style.display = "none";
      document.getElementById("itemCard").style.display = "block";
    } else {
      state.traveler = null;
      resultBox.innerHTML = "";
      registerBox.style.display = "block";
      document.getElementById("itemCard").style.display = "none";
    }
  });

  document.getElementById("btnRegister").addEventListener("click", () => {
    const idNum = document.getElementById("lookupInput").value.trim();
    const name = document.getElementById("regName").value.trim();
    const phone = document.getElementById("regPhone").value.trim();
    const email = document.getElementById("regEmail").value.trim();
    if (!idNum || !name) return;
    const t = Store.addTraveler({ name, passport_or_cpr: idNum, phone, email });
    state.traveler = t;
    document.getElementById("registerBox").style.display = "none";
    document.getElementById("travelerResult").innerHTML = `<div class="notice notice-ok"><h3>${I18N.t("travelerFound")}</h3><p>${t.name} — ${t.passport_or_cpr}</p></div>`;
    document.getElementById("itemCard").style.display = "block";
  });

  // ---------- item search & classification ----------
  const itemSearch = document.getElementById("itemSearch");
  const itemResults = document.getElementById("itemResults");
  const classificationBox = document.getElementById("classificationBox");
  const restrictedDetails = document.getElementById("restrictedDetails");

  itemSearch.addEventListener("input", () => {
    const q = itemSearch.value;
    classificationBox.innerHTML = "";
    restrictedDetails.style.display = "none";
    state.matchedItem = null;
    if (!q.trim()) { itemResults.innerHTML = ""; return; }
    const results = Catalogue.search(q);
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
    itemSearch.value = I18N.getLang() === "ar" ? item.nameAr : item.nameEn;
    itemResults.innerHTML = "";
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
        </div>`;
      return;
    }

    if (item.classification === "prohibited") {
      classificationBox.innerHTML = `
        <div class="notice notice-block">
          <h3>${I18N.t("seizedTitle")}</h3>
          <p>${I18N.t("seizedBody")}</p>
          <p><strong>${I18N.t("classifyProhibitedPenalty")}:</strong> ${I18N.tr(item.penalty)}</p>
        </div>
        <div class="btn-row">
          <button class="btn btn-danger btn-block" id="btnLogSeizure">${I18N.t("logSeizure")}</button>
        </div>`;
      document.getElementById("btnLogSeizure").addEventListener("click", logSeizure);
      return;
    }

    const agency = Catalogue.agencyFor(item);
    classificationBox.innerHTML = `
      <div class="notice notice-warn">
        <h3>${I18N.t("classifyRestrictedTitle")}</h3>
        <p><strong>${I18N.t("routedAgency")}:</strong> ${agency ? I18N.tr(agency.name) : "—"}</p>
      </div>`;
    restrictedDetails.style.display = "block";
  }

  document.getElementById("photoDrop").addEventListener("click", () => document.getElementById("itemPhotoInput").click());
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

  document.getElementById("btnAssignLocker").addEventListener("click", () => {
    const zone = String.fromCharCode(65 + Math.floor(Math.random() * 6)); // A-F
    const num = String(Math.floor(Math.random() * 90) + 10);
    state.lockerCode = `Locker ${zone}-${num}`;
    document.getElementById("lockerCode").value = state.lockerCode;
    document.getElementById("btnHoldCase").disabled = false;
  });

  function logSeizure() {
    const item = state.matchedItem;
    const c = Store.addCase({
      type: "at_arrival",
      traveler_id: state.traveler.id,
      item_category: item.category,
      item_id: item.id,
      item_name: I18N.getLang() === "ar" ? item.nameAr : item.nameEn,
      item_description: "",
      photo_url: null,
      agency_id: null,
      status: "rejected",
      quantity: 1,
      estimated_value: 0,
      hold_location: "Seizure store",
      priority: true,
    });
    Store.addStatusEvent({ case_id: c.id, status: "submitted", note: "Undeclared prohibited item logged at arrival.", actor: "Officer: Intake console" });
    Store.addStatusEvent({ case_id: c.id, status: "rejected", note: "Prohibited item — seized on arrival, no permit path available. Flagged for disposal.", actor: "Officer: Intake console" });
    Notify.notify(c.id, "rejected", I18N.tr(item.penalty));
    location.href = "case.html?ref=" + encodeURIComponent(c.ref);
  }

  document.getElementById("btnHoldCase").addEventListener("click", () => {
    const item = state.matchedItem;
    const agency = Catalogue.agencyFor(item);
    const qty = parseInt(document.getElementById("itemQty").value, 10) || 1;
    const value = parseFloat(document.getElementById("itemValue").value) || 0;
    const desc = document.getElementById("itemDesc").value.trim();

    const c = Store.addCase({
      type: "at_arrival",
      traveler_id: state.traveler.id,
      item_category: item.category,
      item_id: item.id,
      item_name: I18N.getLang() === "ar" ? item.nameAr : item.nameEn,
      item_description: desc,
      photo_url: state.photoDataUrl,
      agency_id: agency ? agency.id : null,
      status: "submitted",
      quantity: qty,
      estimated_value: value,
      hold_location: state.lockerCode,
      priority: true,
    });
    Store.addStatusEvent({ case_id: c.id, status: "submitted", note: "Undeclared item logged at arrival by officer.", actor: "Officer: Intake console" });
    Notify.notify(c.id, "submitted");

    if (agency) {
      Store.updateCase(c.id, { status: "routed_to_agency" });
      Store.addStatusEvent({ case_id: c.id, status: "routed_to_agency", note: `Auto-routed to ${I18N.tr(agency.name)}.`, actor: "System" });
      Notify.notify(c.id, "routed_to_agency", I18N.tr(agency.name));
    }

    Store.updateCase(c.id, { status: "held" });
    Store.addStatusEvent({ case_id: c.id, status: "held", note: `Item placed in ${state.lockerCode}.`, actor: "Officer: Intake console" });
    Notify.notify(c.id, "held", state.lockerCode);

    showReceipt(c);
    renderRecentCases();
    resetItemForm();
  });

  function resetItemForm() {
    state.matchedItem = null;
    state.photoDataUrl = null;
    state.lockerCode = null;
    itemSearch.value = "";
    classificationBox.innerHTML = "";
    restrictedDetails.style.display = "none";
    document.getElementById("lockerCode").value = "";
    document.getElementById("btnHoldCase").disabled = true;
    const drop = document.getElementById("photoDrop");
    drop.classList.remove("has-file");
    drop.textContent = I18N.t("uploadPhoto");
  }

  function showReceipt(c) {
    const traveler = Store.getTraveler(c.traveler_id);
    const win = document.getElementById("receiptPrint");
    win.innerHTML = `
      <div class="page narrow">
        <h1>${I18N.t("printReceipt")}</h1>
        <div class="kv"><span>${I18N.t("caseRef")}</span><span class="ref-code">${c.ref}</span></div>
        <div class="kv"><span>${I18N.t("fullName")}</span><span>${traveler.name}</span></div>
        <div class="kv"><span>${I18N.t("idOrPassport")}</span><span>${traveler.passport_or_cpr}</span></div>
        <div class="kv"><span>${I18N.t("describeItem")}</span><span>${c.item_name}</span></div>
        <div class="kv"><span>${I18N.t("holdLocation")}</span><span>${c.hold_location}</span></div>
        <div class="kv"><span>${I18N.t("retentionDeadline")}</span><span>${new Date(c.retention_deadline).toLocaleDateString()}</span></div>
      </div>`;
    const modalNote = document.createElement("div");
    modalNote.className = "notice notice-ok no-print";
    modalNote.innerHTML = `<h3>${I18N.t("lockerAssigned")}</h3><p class="ref-code">${c.ref} — ${c.hold_location}</p>
      <div class="btn-row"><button class="btn btn-secondary btn-sm" onclick="window.print()">${I18N.t("printReceipt")}</button>
      <a class="btn btn-primary btn-sm" href="case.html?ref=${encodeURIComponent(c.ref)}">${I18N.t("caseDetail")}</a></div>`;
    document.getElementById("classificationBox").prepend(modalNote);
  }

  // ---------- release / close ----------
  document.getElementById("btnReleaseLookup").addEventListener("click", () => {
    const ref = document.getElementById("releaseRefInput").value.trim();
    const box = document.getElementById("releaseResult");
    const c = Store.getCaseByRef(ref);
    if (!c) {
      box.innerHTML = `<p class="notice notice-block">${I18N.t("caseNotFound")}</p>`;
      return;
    }
    const canRelease = c.status === "approved";
    box.innerHTML = `
      <div class="kv"><span>${I18N.t("describeItem")}</span><span>${c.item_name}</span></div>
      <div class="kv"><span>${I18N.t("status")}</span><span class="badge badge-${c.status}">${I18N.t("status_" + c.status)}</span></div>
      ${canRelease ? `<div class="btn-row"><button class="btn btn-success btn-block" id="btnDoRelease">${I18N.t("releaseItem")}</button></div>`
        : `<p class="small muted">${I18N.t("markClosed")}: n/a</p>`}
    `;
    if (canRelease) {
      document.getElementById("btnDoRelease").addEventListener("click", () => {
        Store.updateCase(c.id, { status: "closed" });
        Store.addStatusEvent({ case_id: c.id, status: "closed", note: "Item released to traveler at border/locker.", actor: "Officer: Intake console" });
        Notify.notify(c.id, "closed");
        location.href = "case.html?ref=" + encodeURIComponent(c.ref);
      });
    }
  });

  // ---------- recent cases ----------
  function renderRecentCases() {
    const body = document.getElementById("recentBody");
    const cases = Store.listCasesByType("at_arrival").slice(0, 15);
    body.innerHTML = "";
    cases.forEach((c) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td class="ref-code">${c.ref}</td><td>${c.item_name}</td><td><span class="badge badge-${c.status}">${I18N.t("status_" + c.status)}</span>${c.priority ? ` <span class="badge badge-priority">${I18N.t("priorityHeld")}</span>` : ""}</td>`;
      tr.addEventListener("click", () => (location.href = "case.html?ref=" + encodeURIComponent(c.ref)));
      body.appendChild(tr);
    });
  }

  renderRecentCases();
})();

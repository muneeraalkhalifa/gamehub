(function () {
  I18N.initLangToggle(document.getElementById("langBtn"));
  I18N.applyI18n();

  const agencySelect = document.getElementById("agencySelect");
  AgencyDirectory.all.forEach((a) => {
    const opt = document.createElement("option");
    opt.value = a.id;
    opt.textContent = I18N.tr(a.name);
    agencySelect.appendChild(opt);
  });

  const savedAgency = localStorage.getItem("bcp_agency_id");
  if (savedAgency && AgencyDirectory.byId(savedAgency)) agencySelect.value = savedAgency;

  agencySelect.addEventListener("change", () => {
    localStorage.setItem("bcp_agency_id", agencySelect.value);
    closeDetail();
    renderQueue();
  });

  function renderQueue() {
    const agencyId = agencySelect.value;
    const cases = Store.listCasesByAgency(agencyId).sort((a, b) => {
      const pa = a.status === "held" ? 0 : 1;
      const pb = b.status === "held" ? 0 : 1;
      return pa - pb;
    });
    const body = document.getElementById("queueBody");
    const empty = document.getElementById("queueEmpty");
    body.innerHTML = "";
    empty.style.display = cases.length ? "none" : "block";
    cases.forEach((c) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td class="ref-code">${c.ref}</td><td>${c.item_name}</td><td><span class="badge badge-${c.status}">${I18N.t("status_" + c.status)}</span>${c.priority && c.status === "held" ? ` <span class="badge badge-priority">${I18N.t("priorityHeld")}</span>` : ""}</td>`;
      tr.addEventListener("click", () => openDetail(c.id));
      body.appendChild(tr);
    });
  }

  function closeDetail() {
    document.getElementById("detailCard").style.display = "none";
  }

  function openDetail(caseId) {
    const c = Store.getCase(caseId);
    const traveler = Store.getTraveler(c.traveler_id);
    const agency = AgencyDirectory.byId(c.agency_id);
    const docs = Store.listDocumentsForCase(c.id);
    const card = document.getElementById("detailCard");
    const box = document.getElementById("detailBox");
    card.style.display = "block";

    const actionable = ["submitted", "routed_to_agency", "held", "info_requested"].includes(c.status);

    box.innerHTML = `
      <div class="kv"><span>${I18N.t("caseRef")}</span><span class="ref-code">${c.ref}</span></div>
      <div class="kv"><span>${I18N.t("caseType")}</span><span>${c.type === "pre_arrival" ? I18N.t("typePre") : I18N.t("typeAt")}</span></div>
      <div class="kv"><span>${I18N.t("fullName")}</span><span>${traveler.name}</span></div>
      <div class="kv"><span>${I18N.t("idOrPassport")}</span><span>${traveler.passport_or_cpr}</span></div>
      <div class="kv"><span>${I18N.t("describeItem")}</span><span>${c.item_name}</span></div>
      <div class="kv"><span>${I18N.t("quantity")}</span><span>${c.quantity}</span></div>
      <div class="kv"><span>${I18N.t("estimatedValue")}</span><span>${c.estimated_value} BHD</span></div>
      ${c.item_description ? `<div class="kv"><span>${I18N.t("itemDescription")}</span><span>${c.item_description}</span></div>` : ""}
      ${c.hold_location ? `<div class="kv"><span>${I18N.t("holdLocation")}</span><span>${c.hold_location}</span></div>` : ""}
      <div class="kv"><span>${I18N.t("status")}</span><span class="badge badge-${c.status}">${I18N.t("status_" + c.status)}</span></div>
      ${c.photo_url ? `<div class="thumb-strip"><img src="${c.photo_url}" /></div>` : ""}

      <h3 style="margin-top:18px">${I18N.t("documentsSection")}</h3>
      ${docs.length ? docs.map((d) => `<div class="kv"><span>${d.type}</span><span><a href="${d.file_url || "#"}" target="_blank" rel="noopener">${d.file_name}</a></span></div>`).join("") : `<p class="muted small">${I18N.t("noDocuments")}</p>`}

      <p class="small muted" style="margin-top:14px"><a href="case.html?ref=${encodeURIComponent(c.ref)}">${I18N.t("timelineTitle")} →</a></p>

      ${actionable ? `
      <div id="actionArea" style="margin-top:18px; border-top:1px solid var(--line-soft); padding-top:14px;">
        <div class="btn-row">
          <button class="btn btn-success" data-action="approved">${I18N.t("approve")}</button>
          <button class="btn btn-secondary" data-action="info_requested">${I18N.t("requestInfo")}</button>
          <button class="btn btn-danger" data-action="rejected">${I18N.t("reject")}</button>
        </div>
        <div id="actionForm"></div>
      </div>` : ""}
    `;

    if (actionable) {
      box.querySelectorAll("[data-action]").forEach((btn) => {
        btn.addEventListener("click", () => renderActionForm(c, btn.getAttribute("data-action")));
      });
    }
  }

  function renderActionForm(c, action) {
    const form = document.getElementById("actionForm");
    form.innerHTML = `
      <label>${I18N.t("decisionNote")}</label>
      <textarea id="decisionNote"></textarea>
      <div class="btn-row">
        <button class="btn btn-primary" id="btnConfirmAction">${I18N.t("confirm")}</button>
        <button class="btn btn-ghost" id="btnCancelAction">${I18N.t("cancel")}</button>
      </div>
    `;
    document.getElementById("btnCancelAction").addEventListener("click", () => (form.innerHTML = ""));
    document.getElementById("btnConfirmAction").addEventListener("click", () => {
      const note = document.getElementById("decisionNote").value.trim();
      const agency = AgencyDirectory.byId(c.agency_id);
      Store.updateCase(c.id, { status: action });
      Store.addStatusEvent({ case_id: c.id, status: action, note: note || "—", actor: `Agency: ${I18N.tr(agency.name)}` });
      Notify.notify(c.id, action, note);
      renderQueue();
      openDetail(c.id);
    });
  }

  renderQueue();
})();

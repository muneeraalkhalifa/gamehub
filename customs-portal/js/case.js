(function () {
  I18N.initLangToggle(document.getElementById("langBtn"));
  I18N.applyI18n();

  const params = new URLSearchParams(location.search);
  const ref = params.get("ref") || "";
  const content = document.getElementById("content");
  const c = Store.getCaseByRef(ref);

  if (!c) {
    content.innerHTML = `
      <section class="card center">
        <p class="notice notice-block">${I18N.t("caseNotFound")}</p>
        <a class="btn btn-primary" href="index.html">${I18N.t("goHome")}</a>
      </section>`;
    return;
  }

  const traveler = Store.getTraveler(c.traveler_id);
  const agency = c.agency_id ? AgencyDirectory.byId(c.agency_id) : null;
  const docs = Store.listDocumentsForCase(c.id);
  const events = Store.listStatusEventsForCase(c.id);
  const notifications = Store.listNotificationsForCase(c.id);
  const disposalFlagged = Store.isDisposalFlagged(c);

  let html = `
    <section class="card">
      <h1 style="margin-top:0">${I18N.t("caseDetail")}</h1>
      <div class="kv"><span>${I18N.t("caseRef")}</span><span class="ref-code">${c.ref}</span></div>
      <div class="kv"><span>${I18N.t("caseType")}</span><span>${c.type === "pre_arrival" ? I18N.t("typePre") : I18N.t("typeAt")}</span></div>
      <div class="kv"><span>${I18N.t("fullName")}</span><span>${traveler.name}</span></div>
      <div class="kv"><span>${I18N.t("describeItem")}</span><span>${c.item_name}</span></div>
      <div class="kv"><span>${I18N.t("quantity")}</span><span>${c.quantity}</span></div>
      <div class="kv"><span>${I18N.t("estimatedValue")}</span><span>${c.estimated_value} BHD</span></div>
      ${agency ? `<div class="kv"><span>${I18N.t("routedAgency")}</span><span>${I18N.tr(agency.name)}</span></div>` : ""}
      <div class="kv"><span>${I18N.t("status")}</span><span class="badge badge-${c.status}">${I18N.t("status_" + c.status)}</span>${c.priority && c.status === "held" ? ` <span class="badge badge-priority">${I18N.t("priorityHeld")}</span>` : ""}</div>
      ${c.photo_url ? `<div class="thumb-strip"><img src="${c.photo_url}" /></div>` : ""}
    </section>`;

  if (c.hold_location) {
    html += `
      <section class="card">
        <h2>${I18N.t("holdInfo")}</h2>
        <div class="kv"><span>${I18N.t("holdLocation")}</span><span>${c.hold_location}</span></div>
        ${c.retention_deadline ? `<div class="kv"><span>${I18N.t("retentionDeadline")}</span><span>${new Date(c.retention_deadline).toLocaleDateString(I18N.getLang() === "ar" ? "ar-BH" : "en-GB")}</span></div>` : ""}
        ${disposalFlagged ? `<p class="notice notice-block">${I18N.t("disposalFlag")}</p>` : ""}
      </section>`;
  }

  if (c.status === "approved" && c.type === "pre_arrival") {
    html += `
      <section class="card">
        <h2>${I18N.t("permitTitle")}</h2>
        <p class="small muted">${I18N.t("permitNote")}</p>
        <div class="qr-box"><div id="qrHolder"></div><span class="ref-code">${c.ref}</span></div>
      </section>`;
  } else if (c.status === "approved" && c.type === "at_arrival") {
    html += `
      <section class="card">
        <div class="notice notice-ok">
          <p>${I18N.t("releaseItem")}: ${I18N.t("idOrPassport")} + ${I18N.t("caseRef")} (${c.ref})</p>
        </div>
      </section>`;
  }

  if (docs.length) {
    html += `
      <section class="card">
        <h2>${I18N.t("documentsSection")}</h2>
        ${docs.map((d) => `<div class="kv"><span>${d.type}</span><span><a href="${d.file_url || "#"}" target="_blank" rel="noopener">${d.file_name}</a></span></div>`).join("")}
      </section>`;
  }

  html += `
    <section class="card">
      <h2>${I18N.t("timelineTitle")}</h2>
      <ul class="timeline">
        ${events.map((e) => `
          <li>
            <div class="t-status">${I18N.t("status_" + e.status)}</div>
            <div class="t-meta">${e.actor} — ${new Date(e.timestamp).toLocaleString(I18N.getLang() === "ar" ? "ar-BH" : "en-GB")}</div>
            ${e.note ? `<div class="t-note">${e.note}</div>` : ""}
          </li>`).join("")}
      </ul>
    </section>`;

  if (notifications.length) {
    html += `
      <section class="card">
        <h2>${I18N.t("notificationsTitle")}</h2>
        <div class="toast-log">
          ${notifications.map((n) => `
            <div class="toast-item">
              <div class="chan">${n.channel}</div>
              <div>${I18N.getLang() === "ar" ? n.message_ar : n.message_en}</div>
            </div>`).join("")}
        </div>
      </section>`;
  }

  content.innerHTML = html;

  if (c.status === "approved" && c.type === "pre_arrival" && typeof qrcode === "function") {
    const payload = JSON.stringify({ ref: c.ref, name: traveler.name, id: traveler.passport_or_cpr, item: c.item_name, status: c.status });
    const qr = qrcode(0, "M");
    qr.addData(payload);
    qr.make();
    document.getElementById("qrHolder").innerHTML = qr.createSvgTag(5, 8);
  }
})();

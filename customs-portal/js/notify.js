// Notification engine — bilingual (AR/EN), fires on every status change,
// simulating SMS + email + in-app since no real gateway is wired up here.
(function (global) {
  const TEMPLATES = {
    submitted: {
      en: (r) => `Bahrain Customs: your case ${r} has been submitted and is pending routing.`,
      ar: (r) => `جمارك البحرين: تم إرسال قضيتكم رقم ${r} وهي قيد التوجيه.`,
    },
    routed_to_agency: {
      en: (r, extra) => `Bahrain Customs: your case ${r} has been routed to ${extra || "the responsible agency"} for review.`,
      ar: (r, extra) => `جمارك البحرين: تمت إحالة قضيتكم رقم ${r} إلى ${extra || "الجهة المختصة"} للمراجعة.`,
    },
    held: {
      en: (r, extra) => `Bahrain Customs: your item for case ${r} has been placed on hold${extra ? ` (${extra})` : ""}. Keep your case reference to track it.`,
      ar: (r, extra) => `جمارك البحرين: تم احتجاز الصنف الخاص بقضيتكم رقم ${r}${extra ? ` (${extra})` : ""}. يرجى الاحتفاظ بالرقم المرجعي لمتابعته.`,
    },
    info_requested: {
      en: (r, extra) => `Bahrain Customs: additional information is needed for case ${r}. ${extra || ""}`,
      ar: (r, extra) => `جمارك البحرين: مطلوب معلومات إضافية بخصوص قضيتكم رقم ${r}. ${extra || ""}`,
    },
    approved: {
      en: (r) => `Bahrain Customs: case ${r} has been approved. Show your QR permit at the border to release your item.`,
      ar: (r) => `جمارك البحرين: تمت الموافقة على قضيتكم رقم ${r}. يرجى إبراز رمز التصريح عند الحدود لتسليم الصنف.`,
    },
    rejected: {
      en: (r, extra) => `Bahrain Customs: case ${r} has been rejected. ${extra || ""}`,
      ar: (r, extra) => `جمارك البحرين: تم رفض قضيتكم رقم ${r}. ${extra || ""}`,
    },
    closed: {
      en: (r) => `Bahrain Customs: case ${r} is now closed.`,
      ar: (r) => `جمارك البحرين: تم إغلاق قضيتكم رقم ${r}.`,
    },
  };

  function notify(caseId, statusKey, extra) {
    const c = Store.getCase(caseId);
    if (!c) return [];
    const tpl = TEMPLATES[statusKey];
    if (!tpl) return [];
    const messageEn = tpl.en(c.ref, extra);
    const messageAr = tpl.ar(c.ref, extra);
    const channels = ["sms", "email", "in_app"];
    return channels.map((channel) =>
      Store.addNotification({ case_id: caseId, channel, message_en: messageEn, message_ar: messageAr })
    );
  }

  global.Notify = { notify };
})(window);

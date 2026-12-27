(function () {
  const form = document.querySelector("[data-contact-form]");
  if (!form) return;

  const message = form.elements.message;
  const counter = form.querySelector("[data-message-count]");
  const error = form.querySelector("[data-contact-error]");
  const submit = form.querySelector("button[type=submit]");

  message.addEventListener("input", () => { counter.textContent = message.value.length; });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    error.textContent = "";
    submit.disabled = true;
    const originalMarkup = submit.innerHTML;
    submit.textContent = "正在送出…";

    const values = new FormData(form);
    try {
      const result = await window.HCCCR_DATA.sendContactMessage({
        sender_name: String(values.get("sender_name") || "").trim(),
        sender_email: String(values.get("sender_email") || "").trim(),
        subject: String(values.get("subject") || "").trim(),
        message: String(values.get("message") || "").trim(),
        agreed_privacy: values.get("agreed_privacy") === "on",
        website: String(values.get("website") || ""),
      });
      const threadPath = window.HCCCR.appUrl(`/message-thread.html?id=${encodeURIComponent(result.id)}&token=${encodeURIComponent(result.access_token)}`);
      const threadLink = `${window.location.origin}${threadPath}`;
      form.innerHTML = `<div class="contact-success">
        <span class="icon-bubble icon-bubble--large"><i data-lucide="mail-check"></i></span>
        <h2 tabindex="-1" data-contact-success>訊息已送出</h2>
        <p>我們會在這個專屬連結回覆你。請存下來，不要轉傳。</p>
        <div class="thread-link-box"><i data-lucide="link"></i><input type="text" readonly value="${window.HCCCR.escapeHtml(threadLink)}" aria-label="專屬對話連結" data-tracking-link><button class="icon-button" type="button" data-copy-tracking-link title="複製連結"><i data-lucide="copy"></i><span class="sr-only">複製連結</span></button></div>
        <div class="contact-success__actions"><a class="button" href="${window.HCCCR.escapeHtml(threadLink)}">查看對話</a><a class="button button--ghost" href="${window.HCCCR.appUrl("/")}">返回首頁</a></div>
      </div>`;
      window.HCCCR.refreshIcons();
      form.querySelector("[data-contact-success]").focus();
      form.querySelector("[data-copy-tracking-link]")?.addEventListener("click", async () => {
        const input = form.querySelector("[data-tracking-link]");
        input?.select();
        try {
          await navigator.clipboard.writeText(input.value);
          window.HCCCR.showToast("連結已複製。");
        } catch (copyError) {
          window.HCCCR.showToast("複製失敗，請手動選取連結。", "error");
        }
      });
    } catch (submissionError) {
      console.error(submissionError);
      error.textContent = "目前無法送出，請稍後再試。連續送出多次時，需等待 10 分鐘。";
      submit.disabled = false;
      submit.innerHTML = originalMarkup;
      window.HCCCR.refreshIcons();
    }
  });
})();

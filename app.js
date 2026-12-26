(() => {
  const isEnglish = document.documentElement.lang === "en";
  const messages = isEnglish ? {
    open: "Open menu", close: "Close menu", invalidType: "Unsupported file type. Choose JPG, PNG, WEBP or PDF.",
    tooLarge: "The file is larger than 8 MB.", sending: "Sending...", sent: "Your enquiry has been sent successfully. We will be in touch.",
    failed: "Your enquiry could not be sent.", fallback: "A technical error occurred. Please try again or contact us by phone or email."
  } : {
    open: "Отвори менюто", close: "Затвори менюто", invalidType: "Неподдържан формат. Избери JPG, PNG, WEBP или PDF.",
    tooLarge: "Файлът е по-голям от 8 MB.", sending: "Изпращане...", sent: "Запитването е изпратено успешно. Ще се свържем с теб.",
    failed: "Запитването не беше изпратено.", fallback: "Възникна техническа грешка. Моля, опитай отново или използвай телефона или имейла."
  };
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".main-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? messages.close : messages.open);
    });
    nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    }));
  }
  const fileInput = document.getElementById("attachment-en");
  if (fileInput) {
    const fileName = fileInput.closest(".file-picker").querySelector(".file-picker-name");
    const chooseLabel = fileInput.closest(".file-picker").querySelector(".file-picker-button");
    fileInput.addEventListener("change", () => {
      fileName.textContent = fileInput.files && fileInput.files.length ? fileInput.files[0].name : "No file chosen";
    });
  }
  const form = document.getElementById("contact-form");
  const status = document.getElementById("form-status");
  if (form && status) {
    form.addEventListener("submit", async event => {
      event.preventDefault();
      const button = form.querySelector('button[type="submit"]');
      const original = button.innerHTML;
      const fileInput = form.querySelector('input[type="file"]');
      const selectedFile = fileInput && fileInput.files && fileInput.files[0];
      const allowedTypes = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
      if (selectedFile && !allowedTypes.includes(selectedFile.type)) {
        status.textContent = messages.invalidType; fileInput.focus(); return;
      }
      if (selectedFile && selectedFile.size > 8 * 1024 * 1024) {
        status.textContent = messages.tooLarge; fileInput.focus(); return;
      }
      button.disabled = true; button.textContent = messages.sending; status.textContent = "";
      try {
        const response = await fetch(form.action, { method: "POST", body: new FormData(form) });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.error || messages.failed);
        status.textContent = messages.sent; form.reset();
      } catch (error) {
        status.textContent = (error && error.message) || messages.fallback;
      } finally { button.disabled = false; button.innerHTML = original; }
    });
  }
})();

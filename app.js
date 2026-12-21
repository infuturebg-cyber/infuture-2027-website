(() => {
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".main-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Затвори менюто" : "Отвори менюто");
    });
    nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    }));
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
        status.textContent = "Неподдържан формат. Избери JPG, PNG, WEBP или PDF.";
        fileInput.focus();
        return;
      }
      if (selectedFile && selectedFile.size > 8 * 1024 * 1024) {
        status.textContent = "Файлът е по-голям от 8 MB.";
        fileInput.focus();
        return;
      }
      button.disabled = true;
      button.textContent = "Изпращане...";
      status.textContent = "";
      try {
        const response = await fetch(form.action, { method: "POST", body: new FormData(form) });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.error || "Запитването не беше изпратено.");
        status.textContent = "Запитването е изпратено успешно. Ще се свържем с теб.";
        form.reset();
      } catch (error) {
        status.textContent = (error && error.message) || "Възникна грешка. Моля, използвай телефона или имейла.";
      } finally {
        button.disabled = false;
        button.innerHTML = original;
      }
    });
  }
})();

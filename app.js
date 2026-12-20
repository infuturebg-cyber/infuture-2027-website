(() => {
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.main-nav');
  menuButton?.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(open));
  });
  nav?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    nav.classList.remove('open');
    menuButton?.setAttribute('aria-expanded', 'false');
  }));

  let language = localStorage.getItem('infuture-language') || 'bg';
  const langButton = document.querySelector('.lang-switch');
  function applyLanguage(lang) {
    language = lang;
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-bg][data-en]').forEach(el => {
      el.innerHTML = el.dataset[lang];
    });
    if (langButton) langButton.textContent = lang === 'bg' ? 'EN' : 'BG';
    localStorage.setItem('infuture-language', lang);
    document.title = lang === 'bg'
      ? 'INFUTURE | Техническа лаборатория за диагностика и ремонт'
      : 'INFUTURE | Technical Diagnostics & Repair Laboratory';
  }
  langButton?.addEventListener('click', () => applyLanguage(language === 'bg' ? 'en' : 'bg'));
  applyLanguage(language);
  document.getElementById('year').textContent = new Date().getFullYear();

  const form = document.getElementById('requestForm');
  const status = document.getElementById('formStatus');
  form?.addEventListener('submit', async (event) => {
    event.preventDefault();
    status.textContent = language === 'bg' ? 'Изпращане…' : 'Sending…';
    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    try {
      const response = await fetch('/api/contact', { method: 'POST', body: new FormData(form) });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || 'Request failed');
      status.textContent = language === 'bg'
        ? 'Запитването е изпратено успешно. Ще се свържем с теб.'
        : 'Your enquiry was sent successfully. We will contact you.';
      form.reset();
    } catch (error) {
      status.textContent = language === 'bg'
        ? 'Изпращането не беше успешно. Опитай отново или се свържи с нас по имейл.'
        : 'The message could not be sent. Please try again or contact us by email.';
    } finally {
      button.disabled = false;
    }
  });
})();
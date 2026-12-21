# INFUTURE SOLUTIONS — Website 2027

Това е нова mobile-first версия на сайта с по-голяма типография, по-висок контраст и ясно видими телефон, WhatsApp и имейл контакти.

## Файлова структура

- `index.html` — съдържание и структура
- `styles.css` — оформление и адаптация за телефон
- `app.js` — мобилно меню и изпращане на формата
- `functions/api/contact.js` — Cloudflare Pages Function за контактната форма
- `assets/favicon.svg` — икона
- `_headers`, `robots.txt`, `sitemap.xml` — настройки за сайта

## Публикуване в Cloudflare Pages

1. Разархивирай ZIP файла на компютър.
2. Качи файловете в GitHub repository или създай нов Cloudflare Pages проект чрез Git integration.
3. Build command: остави празно.
4. Build output directory: `/` или директорията, в която се намира `index.html`.
5. Увери се, че `functions/api/contact.js` е в папка `functions/api/` в корена на проекта.
6. Deploy и първо тествай адреса `*.pages.dev`.
7. Не променяй DNS и не свързвай основния домейн, преди да одобриш резултата.

**Важно за формата:** за изпращане на имейл са нужни Cloudflare Pages environment variables:
- `RESEND_API_KEY` — API ключ от Resend
- `CONTACT_TO` — `infuturebg@gmail.com`
- `CONTACT_FROM` — потвърден sender адрес/домейн в Resend

Без тези настройки телефонът, WhatsApp и имейл линковете работят, но формата ще покаже съобщение, че още не е конфигурирана.

## Проверки преди основния домейн

- Проверка на мобилен и desktop изглед.
- Проверка на телефонния линк и WhatsApp.
- Проверка на имейл линка.
- Изпращане на тестово запитване след настройка на Resend.
- Проверка на всички десет сервизни категории.
- Проверка на четливостта и контраста.

Тази версия не променя DNS, домейна или текущия публикуван сайт автоматично.

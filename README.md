
# INFUTURE SOLUTIONS – V7 Green Classic – Corrected

Коригирана версия: класическо компактно оформление с IF+ wordmark, светъл хедър и зелена идентичност. Съдържа одобрения пълен обхват от 10 сервизни направления.

## Deploy

- GitHub repository: infuturebg-cyber/infuture-2027-website
- Production branch: english-version-preview
- Cloudflare Pages project: infuture-2027-website
- Root directory: .
- Build command: (empty)
- Build output directory: .
- Keep `functions/api/contact.js` in place.

## Required Cloudflare Pages variables

- `RESEND_API_KEY` — Secret
- `CONTACT_TO` — infuturebg@gmail.com
- `CONTACT_FROM` — verified sender address in Resend, for example `INFUTURE SOLUTIONS <contact@infuturebg.com>`, only after sender/domain verification.

## Website versions

- Bulgarian version: `/`
- English version: `/en/`
- English privacy policy: `/en/privacy.html`
- Bulgarian privacy policy: `/privacy.html`

## Проверени корекции във V7

- Съгласувано във формата изпраща `privacy_ack`, както очаква API.
- Header и footer използват еднаква IF+ wordmark идентичност.
- Мобилната контактна лента използва две равни колони за двата бутона.
- Мобилните текстове и навигация са прегледани за четимост в CSS.

## Important

- Production deployments are generated from the `english-version-preview` branch.
- Preview deployments should be tested before production release.
- Do not remove or relocate `functions/api/contact.js`.
- Keep the existing Cloudflare Pages project and domain configuration.

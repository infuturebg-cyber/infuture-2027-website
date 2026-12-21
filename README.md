# INFUTURE SOLUTIONS – V7 Green Classic – Corrected

Коригирана версия: класическо компактно оформление с IF+ wordmark, светъл хедър и зелена идентичност. Съдържа одобрения пълен обхват от 10 сервизни направления.

## Deploy
- GitHub repository: infuture-2027-website, branch main
- Cloudflare Pages project: infuture-2027-website
- Root directory: `.`
- Keep `functions/api/contact.js` in place.

## Required Cloudflare Pages variables
- `RESEND_API_KEY` (Secret)
- `CONTACT_TO` = `infuturebg@gmail.com`
- `CONTACT_FROM` = verified sender address in Resend, e.g. `INFUTURE SOLUTIONS <contact@infuturebg.com>` only after sender/domain verification.

Do not change DNS or connect the production domain as part of this preview deployment. Test the Pages preview and contact form first.

## Проверени корекции във V7
- Съгласието във формата изпраща `privacy_ack`, както очаква API.
- Header и footer използват еднаква IF+ wordmark идентичност.
- Мобилната контактна лента използва две равни колони за двата бутона.
- Мобилните текстове и навигация са прегледани за четимост в CSS.

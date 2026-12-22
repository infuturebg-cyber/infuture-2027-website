
const MAX_FILE_SIZE = 8 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "application/pdf"]);
const EMAIL_RE = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/;
const PHONE_RE = /^[+\d][\d\s().-]{5,24}$/;
const MAX_REQUEST_SIZE = MAX_FILE_SIZE + 128 * 1024;
const ALLOWED_ORIGINS = new Set([
  "https://infuturebg.com",
  "https://www.infuturebg.com",
  "https://inFuture-2027-website.pages.dev",
  "https://english-version-preview.infuture-2027-website.pages.dev",
  "https://f02207fa.infuture-2027-website.pages.dev",
  "https://seo-infuturebg-brand-search.infuture-2027-website.pages.dev",
  "https://25d6a989.infuture-2027-website.pages.dev"
]);


export async function onRequestPost({ request, env }) {
  try {
    const origin = request.headers.get("Origin");
    const isProjectPreviewOrigin = (() => {
      if (!origin) return false;
      try {
        const url = new URL(origin);
        return url.protocol === "https:" &&
          /^[a-f0-9]+\\.infuture-2027-website\\.pages\\.dev$/i.test(url.hostname);
      } catch {
        return false;
      }
    })();
    if (origin && !ALLOWED_ORIGINS.has(origin) && !isProjectPreviewOrigin) {
      return json({ error: "Невалидна заявка." }, 403);
    }
    const declaredLength = Number(request.headers.get("Content-Length") || 0);
    if (declaredLength > MAX_REQUEST_SIZE) {
      return json({ error: "Заявката е твърде голяма. Максималният размер на файла е 8 MB." }, 413);
    }
    const form = await request.formData();

    // Honeypot: silently accept bot submissions without forwarding them.
    if (String(form.get("website") || "").trim()) {
      return json({ ok: true });
    }

    const name = clean(form.get("name"), 100);
    const reply = clean(form.get("reply"), 150);
    const device = clean(form.get("device"), 160);
    const message = clean(form.get("message"), 4000);
    const privacyAck = form.get("privacy_ack") === "yes";
    const isEmail = EMAIL_RE.test(reply);
    const isPhone = PHONE_RE.test(reply) && (reply.match(/\d/g) || []).length >= 7;

    if (!name || !reply || !device || !message || !privacyAck) {
      return json({ error: "Моля, попълни задължителните полета и потвърди, че си запознат/а с информацията за поверителност." }, 400);
    }
    if (!isEmail && !isPhone) {
      return json({ error: "Въведи валиден имейл адрес или телефонен номер за обратна връзка." }, 400);
    }
    if (!env.RESEND_API_KEY || !env.CONTACT_TO || !env.CONTACT_FROM) {
      return json({ error: "Формата все още не е конфигурирана. Моля, свържи се с нас по телефон или имейл." }, 503);
    }

    const payload = {
      from: env.CONTACT_FROM,
      to: [env.CONTACT_TO],
      subject: `Ново запитване от сайта – ${device}`,
      text: [
        "Ново запитване от сайта INFUTURE SOLUTIONS",
        "",
        `Име / Компания: ${name}`,
        `Телефон или имейл за обратна връзка: ${reply}`,
        `Оборудване: ${device}`,
        "",
        "Описание:",
        message
      ].join("\n")
    };

    // Resend's reply_to header must contain an email address, never a phone number.
    if (isEmail) payload.reply_to = reply;

    const attachment = form.get("attachment");
    if (attachment && typeof attachment === "object" && attachment.size > 0) {
      if (attachment.size > MAX_FILE_SIZE) {
        return json({ error: "Файлът е по-голям от 8 MB." }, 400);
      }
      if (!ALLOWED_TYPES.has(attachment.type)) {
        return json({ error: "Неподдържан формат на файла." }, 400);
      }
      const bytes = new Uint8Array(await attachment.arrayBuffer());
      if (!matchesFileSignature(bytes, attachment.type)) {
        return json({ error: "Съдържанието на файла не съответства на заявения формат." }, 400);
      }
      let binary = "";
      for (let i = 0; i < bytes.length; i += 0x8000) {
        binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
      }
      payload.attachments = [{
        filename: safeFilename(attachment.name || "attachment"),
        content: btoa(binary)
      }];
    }

    const sent = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    if (!sent.ok) {
      return json({ error: "В момента не успяхме да изпратим запитването. Моля, използвай телефона или имейла." }, 502);
    }
    return json({ ok: true });
  } catch {
    return json({ error: "Възникна техническа грешка. Моля, опитай отново или използвай директните контакти." }, 500);
  }
}

function matchesFileSignature(bytes, type) {
  if (type === "image/jpeg") return bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (type === "image/png") return bytes.length > 8 && [0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a].every((v,i) => bytes[i] === v);
  if (type === "image/webp") return bytes.length > 12 && String.fromCharCode(...bytes.slice(0,4)) === "RIFF" && String.fromCharCode(...bytes.slice(8,12)) === "WEBP";
  if (type === "application/pdf") return bytes.length > 5 && String.fromCharCode(...bytes.slice(0,5)) === "%PDF-";
  return false;
}
function clean(value, max) {
  return String(value || "").replace(/[<>\r\n\u0000-\u001F\u007F]/g, " ").trim().slice(0, max);
}
function safeFilename(value) {
  return String(value).replace(/[^\w.\-() ]/g, "_").slice(0, 100) || "attachment";
}
function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
  });
}

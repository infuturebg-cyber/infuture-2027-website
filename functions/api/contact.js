const MAX_FILE_SIZE = 8 * 1024 * 1024;
const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf"
]);

export async function onRequestPost({ request, env }) {
  const corsHeaders = {
    "Content-Type": "application/json; charset=utf-8"
  };

  const json = (body, status = 200) =>
    new Response(JSON.stringify(body), {
      status,
      headers: corsHeaders
    });

  if (!env.RESEND_API_KEY || !env.CONTACT_TO || !env.CONTACT_FROM) {
    return json({ error: "Contact form is not configured." }, 503);
  }

  let form;
  try {
    form = await request.formData();
  } catch {
    return json({ error: "Invalid form submission." }, 400);
  }

  if (String(form.get("website") || "").trim()) {
    return json({ ok: true });
  }

  const name = String(form.get("name") || "").trim().slice(0, 100);
  const email = String(form.get("email") || "").trim().slice(0, 160);
  const phone = String(form.get("phone") || "").trim().slice(0, 40);
  const customerType = String(form.get("customer_type") || "").trim().slice(0, 80);
  const service = String(form.get("service") || "").trim().slice(0, 120);
  const brand = String(form.get("brand") || "").trim().slice(0, 100);
  const model = String(form.get("model") || "").trim().slice(0, 100);
  const message = String(form.get("message") || "").trim().slice(0, 3000);
  const consent = String(form.get("consent") || "") === "on";

  if (!name || !email || !service || !message || !consent) {
    return json({ error: "Please complete all required fields." }, 400);
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json({ error: "Invalid email address." }, 400);
  }

  const attachment = form.get("attachment");
  const attachments = [];

  if (attachment && typeof attachment === "object" && attachment.size > 0) {
    if (attachment.size > MAX_FILE_SIZE) {
      return json({ error: "File exceeds 8 MB." }, 413);
    }

    if (!ALLOWED_TYPES.has(attachment.type)) {
      return json({ error: "Unsupported file type." }, 415);
    }

    const bytes = new Uint8Array(await attachment.arrayBuffer());
    let binary = "";

    for (let i = 0; i < bytes.length; i += 0x8000) {
      binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    }

    attachments.push({
      filename: (attachment.name || "attachment")
        .replace(/[^a-zA-Z0-9._-]/g, "_")
        .slice(0, 100),
      content: btoa(binary)
    });
  }

  const safe = (value) =>
    value.replace(/[<>&"]/g, ch => ({
      "<": "&lt;",
      ">": "&gt;",
      "&": "&amp;",
      '"': "&quot;"
    }[ch]));

  const html = `
    <h2>Ново запитване от infuturebg.com</h2>
    <p><b>Име / Компания:</b> ${safe(name)}</p>
    <p><b>Имейл:</b> ${safe(email)}</p>
    <p><b>Телефон:</b> ${safe(phone || "—")}</p>
    <p><b>Тип клиент:</b> ${safe(customerType || "—")}</p>
    <p><b>Направление:</b> ${safe(service)}</p>
    <p><b>Марка / Модел:</b> ${safe([brand, model].filter(Boolean).join(" / ") || "—")}</p>
    <p><b>Описание:</b><br>${safe(message).replace(/\n/g, "<br>")}</p>
  `;

  const payload = {
    from: env.CONTACT_FROM,
    to: [env.CONTACT_TO],
    reply_to: email,
    subject: `INFUTURE – запитване: ${service}`,
    html,
    ...(attachments.length ? { attachments } : {})
  };

  const sent = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  if (!sent.ok) {
    return json({ error: "Email delivery failed." }, 502);
  }

  return json({ ok: true });
}

export async function onRequest(context) {
  if (context.request.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Method not allowed." }),
      {
        status: 405,
        headers: {
          "Content-Type": "application/json",
          "Allow": "POST"
        }
      }
    );
  }

  return onRequestPost(context);
}

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });

export async function onRequestPost({ request, env }) {
  if (!env.CLOUDFLARE_API_TOKEN || !env.CLOUDFLARE_ACCOUNT_ID || !env.CONTACT_TO || !env.CONTACT_FROM) {
    console.error("Contact form email settings are not configured.");
    return json({ message: "The contact form is temporarily unavailable. Please try again later." }, 503);
  }

  let fields;
  try {
    fields = await request.formData();
  } catch {
    return json({ message: "Please submit the form again." }, 400);
  }

  // Silently accept bot submissions caught by the honeypot.
  if (String(fields.get("website") ?? "").trim()) {
    return json({ message: "Thanks — your message has been sent." });
  }

  const name = String(fields.get("name") ?? "").trim();
  const email = String(fields.get("email") ?? "").trim();
  const phone = String(fields.get("phone") ?? "").trim();
  const message = String(fields.get("multiline") ?? "").trim();

  if (
    !name || name.length > 120 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 ||
    phone.length > 40 ||
    !message || message.length > 5000
  ) {
    return json({ message: "Please check your details and try again." }, 400);
  }

  const emailText = [
    `Name: ${name}`,
    `Email: ${email}`,
    `Phone: ${phone || "Not provided"}`,
    "",
    "Message:",
    message,
  ].join("\n");

  let response;
  try {
    response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${env.CLOUDFLARE_ACCOUNT_ID}/email/sending/send`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.CLOUDFLARE_API_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: env.CONTACT_FROM,
        to: [env.CONTACT_TO],
        reply_to: email,
        subject: `Website contact form: ${name.replace(/[\r\n]/g, " ")}`,
        text: emailText,
      }),
    });
  } catch (error) {
    console.error("Could not connect to Cloudflare Email Sending:", error);
    return json({ message: "We couldn't send your message. Please try again later." }, 502);
  }

  let result;
  try {
    result = await response.json();
  } catch {
    result = null;
  }

  if (!response.ok || !result?.success) {
    const errors = Array.isArray(result?.errors)
      ? result.errors.map(({ code, message }) => ({ code, message }))
      : [];
    console.error("Cloudflare Email Sending request failed:", JSON.stringify({ status: response.status, errors }));
    return json({ message: "We couldn't send your message. Please try again later." }, 502);
  }

  return json({ message: "Thanks — your message has been sent." });
}

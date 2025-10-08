import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

function env(key: string) {
  return (process.env[key] ?? "").trim();
}
function smtpConfigured() {
  const required = ["SMTP_HOST", "SMTP_PORT", "SMTP_USER", "SMTP_PASS"];
  return required.every((k) => env(k));
}

export async function POST(req: NextRequest) {
  try {
    const { name, email, phone, topic, message, to } = await req.json();

    if (!name || !email || !message) {
      return NextResponse.json({ error: "Missing required fields." }, { status: 400 });
    }

    if (!smtpConfigured()) {
      return NextResponse.json(
        {
          error: "Email sending is not yet configured on the server. Please use the fallback.",
          code: "SMTP_NOT_CONFIGURED",
        },
        { status: 503 }
      );
    }

    // ✅ Robust dynamic import for CJS/ESM interop
    const mod = await import("nodemailer");
    const createTransport: typeof import("nodemailer")["createTransport"] =
      mod.createTransport ?? mod.default?.createTransport;

    if (typeof createTransport !== "function") {
      return NextResponse.json(
        { error: "Mailer library not available.", code: "MAILER_NOT_AVAILABLE" },
        { status: 503 }
      );
    }

    const transporter = createTransport({
      host: env("SMTP_HOST"),
      port: Number(env("SMTP_PORT")) || 465,
      secure: (process.env.SMTP_SECURE ?? "true") === "true",
      auth: { user: env("SMTP_USER"), pass: env("SMTP_PASS") },
    });

    const html = `
      <div style="font-family:Inter,system-ui,-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;line-height:1.6;color:#0F172A">
        <h2 style="margin:0 0 8px 0;">New contact form submission</h2>
        <p style="margin:0 0 16px 0;">Topic: <strong>${escapeHtml(topic || "—")}</strong></p>
        <p><strong>Name:</strong> ${escapeHtml(name)}</p>
        <p><strong>Email:</strong> ${escapeHtml(email)}</p>
        <p><strong>Phone:</strong> ${escapeHtml(phone || "—")}</p>
        <p style="margin-top:16px;"><strong>Message:</strong></p>
        <pre style="white-space:pre-wrap;background:#F8FAFC;padding:12px;border-radius:10px;border:1px solid #E2E8F0">${escapeHtml(
          message
        )}</pre>
      </div>
    `;

    await transporter.sendMail({
      from: `"Property Pear" <${env("FROM_EMAIL") || env("SMTP_USER")}>`,
      to: to || env("TO_EMAIL"),
      subject: `[Contact] ${topic || "New Inquiry"} — ${name}`,
      replyTo: email,
      text: `Name: ${name}\nEmail: ${email}\nPhone: ${phone || ""}\nTopic: ${topic || ""}\n\n${message}`,
      html,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Contact API error:", err);
    return NextResponse.json({ error: "Failed to send message." }, { status: 500 });
  }
}

function escapeHtml(s: string) {
  return s.replace(
    /[&<>"']/g,
    (m) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]!)
  );
}

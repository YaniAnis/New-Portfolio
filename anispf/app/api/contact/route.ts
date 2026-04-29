import { NextRequest, NextResponse } from "next/server";

// ── In-memory rate limiter ──────────────────────────────────────────
// Tracks { ip → [timestamp, timestamp, …] }
const rateLimitMap = new Map<string, number[]>();

const MAX_REQUESTS = parseInt(process.env.RATE_LIMIT_MAX_REQUESTS ?? "5", 10);
const WINDOW_MS = parseInt(process.env.RATE_LIMIT_WINDOW_MS ?? "900000", 10); // 15 min

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = rateLimitMap.get(ip) ?? [];

  // Keep only timestamps within the current window
  const recent = timestamps.filter((t) => now - t < WINDOW_MS);
  rateLimitMap.set(ip, recent);

  if (recent.length >= MAX_REQUESTS) {
    return true;
  }

  recent.push(now);
  rateLimitMap.set(ip, recent);
  return false;
}

// Periodically clean up stale entries (every 5 minutes)
setInterval(() => {
  const now = Date.now();
  for (const [ip, timestamps] of rateLimitMap.entries()) {
    const recent = timestamps.filter((t) => now - t < WINDOW_MS);
    if (recent.length === 0) {
      rateLimitMap.delete(ip);
    } else {
      rateLimitMap.set(ip, recent);
    }
  }
}, 5 * 60 * 1000);

// ── Validators ──────────────────────────────────────────────────────
const isValidName = (v: string) => typeof v === "string" && v.trim().length >= 2;
const isValidEmail = (v: string) =>
  typeof v === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
const isValidPhone = (v: string) =>
  typeof v === "string" && /^(\+?\d{10,15}|0\d{9,14})$/.test(v.trim());
const isValidBudget = (v: string) => typeof v === "string" && v.trim().length > 0;
const isValidMessage = (v: string) =>
  typeof v === "string" && v.trim().length >= 10 && v.trim().length <= 5000;

// ── POST /api/contact ───────────────────────────────────────────────
export async function POST(request: NextRequest) {
  try {
    // Get client IP
    const forwarded = request.headers.get("x-forwarded-for");
    const ip = forwarded?.split(",")[0]?.trim() ?? "unknown";

    // Rate limit check
    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: "Too many requests. Please try again later." },
        { status: 429 }
      );
    }

    // Parse and validate body
    const body = await request.json();
    const { name, email, phone, budget, message } = body;

    const errors: string[] = [];
    if (!isValidName(name)) errors.push("Name must be at least 2 characters.");
    if (!isValidEmail(email)) errors.push("Invalid email address.");
    if (!isValidPhone(phone)) errors.push("Invalid phone number.");
    if (!isValidBudget(budget)) errors.push("Budget is required.");
    if (!isValidMessage(message))
      errors.push("Message must be 10-5000 characters.");

    if (errors.length > 0) {
      return NextResponse.json({ error: errors.join(" ") }, { status: 400 });
    }

    // ── Send via EmailJS REST API (server-side) ───────────────────
    const serviceId = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
    const templateId = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID;
    const publicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;

    if (!serviceId || !templateId || !publicKey) {
      console.error("EmailJS env vars are not configured.");
      return NextResponse.json(
        { error: "Server configuration error." },
        { status: 500 }
      );
    }

    const emailRes = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        service_id: serviceId,
        template_id: templateId,
        user_id: publicKey,
        template_params: {
          from_name: name.trim(),
          from_email: email.trim(),
          phone: phone.trim(),
          budget: budget.trim(),
          message: message.trim(),
        },
      }),
    });

    if (!emailRes.ok) {
      const text = await emailRes.text();
      console.error("EmailJS error:", text);
      return NextResponse.json(
        { error: "Failed to send message. Please try again." },
        { status: 502 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Contact API error:", err);
    return NextResponse.json(
      { error: "An unexpected error occurred." },
      { status: 500 }
    );
  }
}

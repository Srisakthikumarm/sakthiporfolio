import { NextRequest, NextResponse } from "next/server";

interface ContactPayload {
  name?: string;
  email?: string;
  company?: string;
  role?: string;
  message?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as ContactPayload;
    const name = body.name?.trim() ?? "";
    const email = body.email?.trim() ?? "";
    const company = body.company?.trim() ?? "";
    const role = body.role?.trim() ?? "UI/UX Designer";
    const message = body.message?.trim() ?? "";

    if (!name || !email || !message) {
      return NextResponse.json(
        { ok: false, error: "Please provide your name, email, and a short message." },
        { status: 400 }
      );
    }

    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!emailValid) {
      return NextResponse.json(
        { ok: false, error: "Please enter a valid work or personal email address." },
        { status: 400 }
      );
    }

    // Optional webhook / Resend forwarding when configured in Vercel env vars
    const webhookUrl = process.env.PORTFOLIO_CONTACT_WEBHOOK_URL;
    if (webhookUrl) {
      await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          company,
          role,
          message,
          receivedAt: new Date().toISOString(),
        }),
      }).catch(() => {});
    }

    return NextResponse.json({
      ok: true,
      ticketId: `SK-${Date.now().toString(36).toUpperCase()}`,
      receivedAt: new Date().toISOString(),
      summary: `Thanks ${name}${company ? ` (${company})` : ""}! Your note regarding ${role} has been logged.`,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }
}

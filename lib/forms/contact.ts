import "server-only";

export const CONTACT_RECIPIENT = "hello@sooshii.com";
export const CONTACT_SUBJECTS = ["Product question", "Order question", "Custom rugs", "Other"] as const;

export async function deliverContact(input: { name: string; email: string; subject: string; message: string }): Promise<void> {
  const key = process.env.RESEND_API_KEY?.trim();
  const from = process.env.CONTACT_FROM_EMAIL?.trim();
  if (!key || !from || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(from)) throw new Error("Contact delivery is not configured.");
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: `SOOSHII <${from}>`, to: [CONTACT_RECIPIENT], reply_to: input.email,
      subject: `SOOSHII contact: ${input.subject}`,
      text: `From: ${input.name}\nEmail: ${input.email}\nSubject: ${input.subject}\n\n${input.message}`,
    }),
    cache: "no-store", signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error("Contact delivery failed.");
}

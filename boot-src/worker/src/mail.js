// Every email the engine sends goes through here: the sign-in code, a word to a maker about their listing, and a note to the desk.
// Two mail companies can be set up. When the first is slow, full or down, the second is tried.
const FROM = (env) => env.MAIL_FROM || "code@zeroingnow.com", NAME = "Zeroing", US = "contact@zeroingnow.com";
// mail stays off until the engine also has the key that scrambles emails and phones, so nothing readable is ever stored
export const canMail = (env) => !!(env.TEST_MAIL || (env.PII_KEY && (env.RESEND_KEY || env.BREVO_KEY || (env.EMAIL && env.EMAIL_ON === "1"))));
export async function send(env, to, { subject, text, html, reply, headers, once }) { // once: a name for this very email, so a second try never sends it twice
  if (env.TEST_POST) return void env.TEST_POST(to, { subject, text, ...(headers ? { html, headers } : {}) }); if (env.TEST_MAIL) return;
  const from = FROM(env), post = async (url, headers, body, again) => { const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json", ...headers }, body: JSON.stringify(body), signal: AbortSignal.timeout(10000) }); if (r.ok) return; const why = await r.text().catch(() => ""), full = r.status === 429 && /quota/i.test(why);
    if (r.status === 429 && !full && !again && ways.length === 1) { await new Promise((ok) => setTimeout(ok, 1100)); return post(url, headers, body, true); } // two at the same moment: wait a second, try once more, unless there is a second company to ask
    throw new Error("mail " + r.status + (full ? " full" : "")); };
  const ways = [
    env.RESEND_KEY && (() => post("https://api.resend.com/emails", { authorization: "Bearer " + env.RESEND_KEY, ...(once ? { "idempotency-key": once } : {}) }, { from: `${NAME} <${from}>`, to: [to], subject, text, ...(html ? { html } : {}), ...(reply ? { reply_to: US } : {}), ...(headers ? { headers } : {}) })),
    env.BREVO_KEY && (() => post("https://api.brevo.com/v3/smtp/email", { "api-key": env.BREVO_KEY }, { sender: { name: NAME, email: from }, to: [{ email: to }], subject, textContent: text, ...(html ? { htmlContent: html } : {}), ...(reply ? { replyTo: { email: US } } : {}), ...(headers ? { headers } : {}) })),
    env.EMAIL && env.EMAIL_ON === "1" && (() => env.EMAIL.send({ to, from: { email: from, name: NAME }, subject, text, ...(html ? { html } : {}), ...(reply ? { replyTo: US } : {}), ...(headers ? { headers } : {}) })),
  ].filter(Boolean);
  let last = new Error("mail off"); for (const w of ways) try { return void await w(); } catch (e) { last = e; } throw last;
}

// ---------- to a maker, after a person has looked at their listing. Their own words are never repeated in the mail. ----------
const PAGE = "https://zeroingnow.com/sell";
export const LETTERS = {
  live: () => ({ subject: "Your listing is up on Zeroing", text: `Hello,\n\nA person at Zeroing has looked at your listing, and it is up now.\n\nYou can change the price or mark it sold out yourself, at any time. Other changes are looked at first, and the listing people see now stays up until then.\n\nYour things are here: ${PAGE}\n\nThank you for sending it to us.\n\nZeroing` }),
  back: (up) => ({ subject: "Something to change on your listing", text: `Hello,\n\nThank you for sending us your listing. A person at Zeroing has looked at it, and there is something to change before it can go up.${up ? " The one people see now stays up until then." : ""}\n\nWe have written what it is beside your listing: ${PAGE}\n\nOpen it, make the change and send it again. If anything is unclear, reply to this email.\n\nZeroing` }),
  down: () => ({ subject: "We have taken your listing down for now", text: `Hello,\n\nA person at Zeroing has taken one of your listings down for now. We have written why beside it: ${PAGE}\n\nYou can change it and send it again. If you think we got it wrong, reply to this email and we will look once more.\n\nZeroing` }),
};

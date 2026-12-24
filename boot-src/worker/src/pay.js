// Razorpay, in test mode only. It lets the test checkout in the Zeroing app open Razorpay's own payment page with pretend money.
// It works only with a key that begins rzp_test_, so no real rupee can move through here, even by mistake.
const enc = new TextEncoder(), hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
export const payId = (env) => (/^rzp_test_\w+$/.test(env.RAZORPAY_ID || "") && env.RAZORPAY_SECRET ? env.RAZORPAY_ID : "");
export function state(env) { return { test: payId(env) }; }
export async function start(env, allowed, b) {
  const id = payId(env), rupees = Math.floor(Number(b.rupees)); if (!id) return { error: "Test payments aren't connected yet.", off: true };
  if (!(rupees >= 1 && rupees <= 100000)) return { error: "That amount doesn't look right." }; if (!(await allowed())) return { error: "That's a lot of tests for one day. Try again tomorrow." };
  try { const r = await fetch("https://api.razorpay.com/v1/orders", { method: "POST", headers: { "content-type": "application/json", authorization: "Basic " + btoa(`${id}:${env.RAZORPAY_SECRET}`) }, body: JSON.stringify({ amount: rupees * 100, currency: "INR", receipt: "test-" + Date.now().toString(36) }), signal: AbortSignal.timeout(10000) });
    const o = await r.json(); if (!r.ok || !/^order_\w+$/.test(o.id || "")) return { error: r.status === 401 ? "Razorpay didn't accept the test keys. Check both were pasted whole." : "Razorpay didn't answer. Try again in a minute." }; return { key: id, order: o.id, amount: rupees * 100 }; }
  catch { return { error: "Razorpay didn't answer. Try again in a minute." }; }
}
// Razorpay signs every payment. We work the signature out again with the secret; only a match counts as paid.
export async function check(env, b) {
  const o = String(b.order || ""), p = String(b.payment || ""), s = String(b.sign || ""); if (!payId(env) || !/^order_\w{6,40}$/.test(o) || !/^pay_\w{6,40}$/.test(p) || !/^[0-9a-f]{64}$/.test(s)) return { paid: false };
  const key = await crypto.subtle.importKey("raw", enc.encode(env.RAZORPAY_SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]), want = hex(await crypto.subtle.sign("HMAC", key, enc.encode(`${o}|${p}`)));
  let d = 0; for (let i = 0; i < 64; i++) d |= want.charCodeAt(i) ^ s.charCodeAt(i); return { paid: d === 0 };
}

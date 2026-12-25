// Passwords, for Boot and the Zeroing app. The password never leaves this phone: it is turned into a long key here, and only the key is sent.
(() => {
  const enc = new TextEncoder(), mail = (e) => String(e || "").trim().toLowerCase();
  // the ones people try first, and the ones thieves try first
  const COMMON = "password passw0rd password1 password123 qwerty qwertyui qwerty123 qwertyuiop asdfghjk asdfghjkl 1q2w3e4r 1qaz2wsx iloveyou welcome1 welcome123 admin123 abc12345 abcd1234 abcdefgh a1b2c3d4 letmein1 football cricket1 sachin10 dhoni007 india123 india1947 bharat123 indian123 krishna1 krishna123 ganesh123 jaimatadi jaishreeram waheguru omsairam sairam123 bismillah786 786786786 lakshmi123 mumbai123 delhi123 pakistan123 superman princess sunshine computer samsung1 redmi123 whatsapp facebook instagram zeroing1 zeroing123 bootboot changeme".split(" ");
  /** Says what is wrong with a password, or nothing. Length matters most, so there are no rules about signs and capitals. */
  function weak(pw, email) {
    const p = String(pw || ""), l = p.toLowerCase(), me = mail(email).split("@")[0].replace(/[^a-z0-9]/g, "");
    if ([...p].length < 8) return "Use at least 8 letters or numbers.";
    if (p.length > 200) return "That's too long. Use up to 200.";
    const runs = "01234567890123456789 9876543210987654321 abcdefghijklmnopqrstuvwxyz qwertyuiopasdfghjklzxcvbnm";
    if (new Set(l).size < 4 || runs.split(" ").some((r) => r.includes(l)) || COMMON.includes(l) || /^[6-9]\d{9}$/.test(l) || (me.length > 3 && l.replace(/[^a-z0-9]/g, "").replace(/\d+$/, "") === me.replace(/\d+$/, ""))) return "Too easy to guess. Three or four words you'll remember work well.";
    return "";
  }
  /** 600,000 rounds of PBKDF2-SHA-256, tied to the email. About a second on an ordinary phone. */
  async function key(email, pw) {
    const salt = await crypto.subtle.digest("SHA-256", enc.encode("zeroing|v1|" + mail(email))), k = await crypto.subtle.importKey("raw", enc.encode(String(pw).normalize("NFKC")), "PBKDF2", false, ["deriveBits"]);
    const b = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: 600000 }, k, 256);
    return btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  window.ZPass = { weak, key };
})();

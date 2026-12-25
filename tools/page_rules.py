"""Runs after the site is built. Writes each page's own safety rule (a Content-Security-Policy): only our files, and the exact inline
scripts we wrote (known by their fingerprint), can run on it. Boot's pages carry their own rule already, so they are left alone."""
import base64, hashlib, pathlib, re, sys
PUBLIC = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else pathlib.Path(__file__).resolve().parent.parent / "public")
RULE = ("default-src 'self'; script-src 'self'{own} https://eu-assets.i.posthog.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; "
        "img-src 'self' https: data: blob:; media-src 'self' https: blob:; connect-src 'self' https://formsubmit.co https://eu.i.posthog.com https://eu-assets.i.posthog.com https://zeroing-boot.zeroingindia.workers.dev https://raw.githubusercontent.com; "
        "frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com; form-action 'self' https://formsubmit.co; base-uri 'self'; object-src 'none'")
fp = lambda code: "'sha256-" + base64.b64encode(hashlib.sha256(code.encode()).digest()).decode() + "'"
n = 0
for f in sorted(PUBLIC.rglob("*.html")):
    if "boot" in f.relative_to(PUBLIC).parts[:1] or "graphify-out" in f.parts:
        continue
    t = f.read_text(encoding="utf-8")
    t = re.sub(r'<meta http-equiv="Content-Security-Policy"[^>]*>', "", t)
    own = [fp(code) for attrs, code in re.findall(r"<script\b(?![^>]*\bsrc=)([^>]*)>(.*?)</script>", t, re.S) if not re.search(r'type="?(application/|text/plain)', attrs)]
    bare = re.sub(r"<script\b.*?</script>|<style\b.*?</style>", "", t, flags=re.S)
    if re.search(r"<[a-z][^>]*\son[a-z]+=[\"']", bare):     # a handler written inside a tag would be ignored by the rule: say so, loudly
        print(f"::warning file={f.name}::this page has an on…= handler inside a tag; move it to a script")
    rule = '<meta http-equiv="Content-Security-Policy" content="' + RULE.format(own="".join(" " + x for x in dict.fromkeys(own))) + '">'
    if f.relative_to(PUBLIC).as_posix() == "app/index.html":  # the app's test checkout opens Razorpay's own payment page
        rule = rule.replace("script-src 'self'", "script-src 'self' https://checkout.razorpay.com").replace("frame-src ", "frame-src https://api.razorpay.com https://checkout.razorpay.com ").replace("connect-src 'self'", "connect-src 'self' https://*.razorpay.com")
    t, k = re.subn(r'(<meta charset="?utf-8"?\s*/?>)', lambda m: m.group(1) + rule, t, count=1, flags=re.I)
    if not k:
        t, k = re.subn(r"(<head[^>]*>)", lambda m: m.group(1) + rule, t, count=1, flags=re.I)
    if k:
        f.write_text(t, encoding="utf-8"); n += 1
print(f"page rules written: {n} pages")

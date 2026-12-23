package com.zeroingnow;

import android.content.Context;
import android.webkit.MimeTypeMap;
import android.webkit.WebResourceResponse;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.HashMap;
import java.util.Map;

/** Answers the app's own pages from inside the app, so they open at once and work with no internet.
 *  Lists that change (products, makers, prices) are asked for first, and kept for next time. */
final class Pages {
  private final Context c;
  Pages(Context c) { this.c = c.getApplicationContext(); }

  /** Null means: not ours, let the page load it from the internet. */
  WebResourceResponse answer(String host, String path) {
    if (host == null || path == null || path.contains("..")) return null;
    String p = path.startsWith("/") ? path.substring(1) : path;
    if (host.equals("raw.githubusercontent.com") && p.endsWith("/data/prices.json")) return fresh("https://" + host + path, "prices.json", null);
    if (!host.equals("zeroingnow.com")) return null;
    if (p.endsWith("/")) p += "index.html";
    if (p.endsWith("sw.js")) return new WebResourceResponse("text/javascript", "utf-8", new ByteArrayInputStream(new byte[0])); // the app is its own offline copy
    if (p.endsWith("catalog.json") || p.endsWith("brands.json") || p.endsWith("own.json") || p.endsWith("facts.json")) return fresh("https://" + host + path, p.replace('/', '_'), p);
    try { return give(p, c.getAssets().open("www/" + p)); } catch (IOException e) { return null; }
  }

  private WebResourceResponse fresh(String url, String name, String asset) {
    File kept = new File(new File(c.getFilesDir(), "kept"), name), dir = kept.getParentFile();
    // read again only after an hour, so the app opens at once
    if (!kept.exists() || System.currentTimeMillis() - kept.lastModified() > 3600000L) {
      try {
        byte[] b = get(url);
        if (dir != null && (dir.exists() || dir.mkdirs())) {
          File t = new File(dir, name + ".new");
          try (FileOutputStream o = new FileOutputStream(t)) { o.write(b); }
          if (!t.renameTo(kept)) return give(name, new ByteArrayInputStream(b));
        }
      } catch (IOException e) { /* offline: the last copy will do */ }
    }
    try { return give(name, new FileInputStream(kept)); } catch (IOException e) { /* never read yet */ }
    if (asset != null) try { return give(name, c.getAssets().open("www/" + asset)); } catch (IOException e) { /* not inside either */ }
    return null;
  }

  static byte[] get(String url) throws IOException {
    HttpURLConnection h = (HttpURLConnection) new URL(url).openConnection();
    h.setConnectTimeout(4000); h.setReadTimeout(9000);
    try {
      if (h.getResponseCode() != 200) throw new IOException("answered " + h.getResponseCode());
      try (InputStream in = h.getInputStream(); ByteArrayOutputStream o = new ByteArrayOutputStream()) {
        byte[] b = new byte[16384]; int n, all = 0;
        while ((n = in.read(b)) > 0) { all += n; if (all > 12_000_000) throw new IOException("too big"); o.write(b, 0, n); }
        byte[] r = o.toByteArray(); int i = 0; while (i < r.length && r[i] <= 32) i++;
        if (i == r.length || (r[i] != '{' && r[i] != '[')) throw new IOException("not a list"); // a hotel wifi page, for example
        return r;
      }
    } finally { h.disconnect(); }
  }

  private static WebResourceResponse give(String p, InputStream in) {
    String x = p.substring(p.lastIndexOf('.') + 1), m;
    switch (x) { case "js": m = "text/javascript"; break; case "json": m = "application/json"; break; case "webmanifest": m = "application/manifest+json"; break; case "woff2": m = "font/woff2"; break; case "svg": m = "image/svg+xml"; break; default: m = MimeTypeMap.getSingleton().getMimeTypeFromExtension(x); }
    if (m == null) m = "application/octet-stream";
    Map<String, String> h = new HashMap<>(); h.put("Access-Control-Allow-Origin", "https://zeroingnow.com"); h.put("Cache-Control", "no-cache");
    boolean text = m.startsWith("text/") || m.contains("json");
    return new WebResourceResponse(m, text ? "utf-8" : null, 200, "OK", h, in);
  }
}

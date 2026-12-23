package com.zeroingnow;

import android.Manifest;
import android.annotation.SuppressLint;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.graphics.Bitmap;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import androidx.activity.ComponentActivity;
import androidx.activity.EdgeToEdge;
import androidx.activity.OnBackPressedCallback;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.browser.customtabs.CustomTabsIntent;
import androidx.core.content.FileProvider;
import androidx.core.graphics.Insets;
import androidx.core.splashscreen.SplashScreen;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.util.Collections;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.json.JSONArray;
import org.json.JSONObject;

/** The whole screen. Pages live inside the app; everything outside Zeroing opens in the phone's own browser or app. */
public class MainActivity extends ComponentActivity {
  static final String SITE = "https://zeroingnow.com";
  // what the page can ask the phone for. Only our own pages get this, and only these few things.
  static final String BRIDGE = "(()=>{if(window!==top||!window.zphone)return;const say=(m)=>zphone.postMessage(JSON.stringify(m)),wait={};let n=0;zphone.onmessage=(e)=>{const m=JSON.parse(e.data);wait[m.id]?.(m);delete wait[m.id]};const ask=(m)=>new Promise((r)=>{m.id=++n;wait[m.id]=r;say(m)});"
    + "window.ZNative={drops:()=>ask({do:'drops'}).then((m)=>m.on),dropsOn:()=>ask({do:'dropsOn'}).then((m)=>m.on),dropsOff:()=>ask({do:'dropsOff'}).then((m)=>m.on)};"
    + "const b64=(f)=>new Promise((r)=>{const x=new FileReader();x.onload=()=>r({name:f.name,type:f.type,data:String(x.result).split(',')[1]});x.readAsDataURL(f)});"
    + "const share=async(d)=>{const files=d.files?await Promise.all([...d.files].slice(0,4).map(b64)):[];await ask({do:'share',title:d.title||'',text:[d.text,d.url].filter(Boolean).join('\\n'),files})};"
    + "try{Object.defineProperty(navigator,'share',{value:share,configurable:true});Object.defineProperty(navigator,'canShare',{value:(d)=>!d.files||[...d.files].every((f)=>/^image\\//.test(f.type)),configurable:true})}catch(e){}"
    + "const tell=()=>{try{say({do:'saved',list:localStorage.getItem('boot:saved')||'[]'})}catch(e){}};const set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){set.call(this,k,v);if(k==='boot:saved')tell()};addEventListener('load',tell)})()";

  private WebView web; private Pages pages; private ValueCallback<Uri[]> picking; private Uri photo; private androidx.webkit.JavaScriptReplyProxy asker; private int askId;
  private ActivityResultLauncher<Intent> pick; private ActivityResultLauncher<String> notify; private boolean ready;

  @Override protected void onCreate(Bundle b) {
    SplashScreen s = SplashScreen.installSplashScreen(this); super.onCreate(b); EdgeToEdge.enable(this);
    long until = System.currentTimeMillis() + 2500; s.setKeepOnScreenCondition(() -> !ready && System.currentTimeMillis() < until);
    pages = new Pages(this);
    pick = registerForActivityResult(new ActivityResultContracts.StartActivityForResult(), (r) -> {
      ValueCallback<Uri[]> p = picking; picking = null; if (p == null) return; Uri[] got = null;
      if (r.getResultCode() == RESULT_OK) { Uri u = r.getData() == null ? null : r.getData().getData(); if (u != null) got = new Uri[] { u }; else if (photo != null) got = new Uri[] { photo }; }
      p.onReceiveValue(got);
    });
    notify = registerForActivityResult(new ActivityResultContracts.RequestPermission(), (ok) -> { PriceWorker.plan(this, ok); reply(asker, askId, ok); });
    getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) { @Override public void handleOnBackPressed() { back(); } });
    build(); if (b == null || web.restoreState(b) == null) open(getIntent());
  }

  @SuppressLint("SetJavaScriptEnabled") private void build() {
    FrameLayout box = new FrameLayout(this); web = new WebView(this); web.setBackgroundColor(getColor(R.color.paper)); web.setOverScrollMode(View.OVER_SCROLL_NEVER); box.setBackgroundColor(getColor(R.color.paper));
    box.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT)); setContentView(box);
    ViewCompat.setOnApplyWindowInsetsListener(box, (v, i) -> { Insets n = i.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout() | WindowInsetsCompat.Type.ime()); v.setPadding(n.left, n.top, n.right, n.bottom); return WindowInsetsCompat.CONSUMED; });
    boolean dark = (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
    WindowInsetsControllerCompat bars = new WindowInsetsControllerCompat(getWindow(), box); bars.setAppearanceLightStatusBars(!dark); bars.setAppearanceLightNavigationBars(!dark);
    WebSettings w = web.getSettings(); w.setJavaScriptEnabled(true); w.setDomStorageEnabled(true); w.setAllowFileAccess(false); w.setAllowContentAccess(false); w.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW); w.setMediaPlaybackRequiresUserGesture(true); w.setSupportMultipleWindows(false); w.setGeolocationEnabled(false);
    w.setUserAgentString(w.getUserAgentString() + " ZeroingApp/" + BuildConfig.VERSION_NAME); WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG);
    Set<String> us = Collections.singleton(SITE);
    if (WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER) && WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT)) {
      WebViewCompat.addWebMessageListener(web, "zphone", us, (v, m, from, main, back) -> { if (main && m.getData() != null) asked(m.getData(), back); });
      WebViewCompat.addDocumentStartJavaScript(web, BRIDGE, us);
    }
    web.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) { return "GET".equals(r.getMethod()) ? pages.answer(r.getUrl().getHost(), r.getUrl().getPath()) : null; }
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return r.isForMainFrame() && outside(r.getUrl()); }
      @Override public void onPageStarted(WebView v, String u, Bitmap i) { ready = false; }
      @Override public void onPageFinished(WebView v, String u) { ready = true; }
      @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) { if (!r.isForMainFrame()) return; ready = true; Toast.makeText(MainActivity.this, R.string.offline, Toast.LENGTH_LONG).show(); if (v.canGoBack()) v.goBack(); else v.loadUrl(SITE + BuildConfig.START); }
      @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { ((ViewGroup) v.getParent()).removeView(v); v.destroy(); build(); web.loadUrl(SITE + BuildConfig.START); return true; } // the phone ran short of memory: start again instead of closing
    });
    web.setWebChromeClient(new WebChromeClient() { @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) { return choose(cb); } });
    web.setDownloadListener((u, a, c, m, n) -> outside(Uri.parse(u)));
  }

  /** Our own two apps' pages stay here. The website, shops, WhatsApp, mail and calls open where they belong. */
  private boolean outside(Uri u) {
    String h = u.getHost(), p = u.getPath() == null ? "" : u.getPath();
    if ("https".equals(u.getScheme()) && "zeroingnow.com".equals(h) && (p.startsWith("/app/") || p.startsWith("/boot/")) && !p.contains("/downloads/")) return false;
    try {
      if ("https".equals(u.getScheme()) || "http".equals(u.getScheme())) {
        if (h != null && (h.equals("wa.me") || h.endsWith("whatsapp.com") || h.endsWith("instagram.com") || h.endsWith("youtube.com"))) startActivity(new Intent(Intent.ACTION_VIEW, u).addCategory(Intent.CATEGORY_BROWSABLE));
        else new CustomTabsIntent.Builder().setShowTitle(true).setShareState(CustomTabsIntent.SHARE_STATE_ON).build().launchUrl(this, u);
      } else if ("mailto".equals(u.getScheme()) || "tel".equals(u.getScheme()) || "sms".equals(u.getScheme())) startActivity(new Intent("tel".equals(u.getScheme()) ? Intent.ACTION_DIAL : Intent.ACTION_SENDTO, u));
    } catch (ActivityNotFoundException | SecurityException e) { Toast.makeText(this, R.string.no_app, Toast.LENGTH_SHORT).show(); }
    return true;
  }

  private void open(Intent i) {
    String url = SITE + BuildConfig.START;
    if (i != null && Intent.ACTION_SEND.equals(i.getAction())) { // a link shared from any shop: straight into the check
      String t = i.getStringExtra(Intent.EXTRA_TEXT); Matcher m = Pattern.compile("https?://[^\\s\"<>]+").matcher(t == null ? "" : t);
      if (m.find()) url = SITE + "/boot/?url=" + Uri.encode(m.group()); else if (t != null && !t.trim().isEmpty() && BuildConfig.START.equals("/app/")) url = SITE + "/app/#/find?q=" + Uri.encode(t.trim().substring(0, Math.min(80, t.trim().length())));
    } else if (i != null && Intent.ACTION_VIEW.equals(i.getAction()) && i.getData() != null && "zeroingnow.com".equals(i.getData().getHost()) && !outsidePath(i.getData())) url = i.getData().toString();
    web.loadUrl(url);
  }
  private static boolean outsidePath(Uri u) { String p = u.getPath() == null ? "" : u.getPath(); return !(p.startsWith("/app/") || p.startsWith("/boot/")); }
  @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); setIntent(i); if (Intent.ACTION_MAIN.equals(i.getAction())) return; open(i); }

  /** Back closes a sheet first, then goes one page back, then leaves. */
  private void back() { web.evaluateJavascript("(()=>{const d=[...document.querySelectorAll('dialog[open]')].at(-1);if(!d)return 0;const x=d.querySelector('.x,[data-x],[data-act=close]');x?x.click():d.close();return 1})()", (r) -> { if ("1".equals(r)) return; if (web.canGoBack()) web.goBack(); else moveTaskToBack(true); }); }

  private boolean choose(ValueCallback<Uri[]> cb) {
    if (picking != null) picking.onReceiveValue(null); picking = cb; photo = null;
    Intent files = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("image/*"), all = Intent.createChooser(files, getString(R.string.pick));
    try { File f = File.createTempFile("photo", ".jpg", shared()); photo = FileProvider.getUriForFile(this, getPackageName() + ".files", f);
      Intent cam = new Intent(MediaStore.ACTION_IMAGE_CAPTURE).putExtra(MediaStore.EXTRA_OUTPUT, photo).addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION); cam.setClipData(ClipData.newRawUri("", photo));
      if (cam.resolveActivity(getPackageManager()) != null) all.putExtra(Intent.EXTRA_INITIAL_INTENTS, new Intent[] { cam }); else photo = null;
    } catch (IOException e) { photo = null; }
    try { pick.launch(all); return true; } catch (ActivityNotFoundException e) { picking = null; Toast.makeText(this, R.string.no_app, Toast.LENGTH_SHORT).show(); return false; }
  }
  private File shared() throws IOException { File d = new File(getCacheDir(), "shared"); if (!d.exists() && !d.mkdirs()) throw new IOException("no room"); File[] old = d.listFiles(); if (old != null) for (File f : old) if (System.currentTimeMillis() - f.lastModified() > 86400000L) f.delete(); return d; }

  private void asked(String said, androidx.webkit.JavaScriptReplyProxy to) {
    try {
      JSONObject m = new JSONObject(said); int id = m.optInt("id");
      switch (m.optString("do")) {
        case "saved": { String l = m.optString("list", "[]"); if (l.length() < 200000) getSharedPreferences(PriceWorker.PREFS, 0).edit().putString(PriceWorker.SAVED, new JSONArray(l).toString()).apply(); break; }
        case "drops": reply(to, id, getSharedPreferences(PriceWorker.PREFS, 0).getBoolean(PriceWorker.ON, false)); break;
        case "dropsOff": PriceWorker.plan(this, false); reply(to, id, false); break;
        case "dropsOn": if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) { asker = to; askId = id; notify.launch(Manifest.permission.POST_NOTIFICATIONS); } else { PriceWorker.plan(this, true); reply(to, id, true); } break;
        case "share": share(m); reply(to, id, true); break;
        default: break;
      }
    } catch (Exception e) { /* a page said something we don't understand: ignore it */ }
  }
  private void share(JSONObject m) throws Exception {
    Intent i = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, m.optString("text")).putExtra(Intent.EXTRA_SUBJECT, m.optString("title")); JSONArray f = m.optJSONArray("files");
    if (f != null && f.length() > 0) { JSONObject x = f.getJSONObject(0); if (x.optString("type").startsWith("image/")) { File o = new File(shared(), x.optString("name", "picture.png").replaceAll("[^A-Za-z0-9._-]", "_")); try (FileOutputStream s = new FileOutputStream(o)) { s.write(Base64.decode(x.getString("data"), Base64.DEFAULT)); } Uri u = FileProvider.getUriForFile(this, getPackageName() + ".files", o); i.setType(x.optString("type")).putExtra(Intent.EXTRA_STREAM, u).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION); i.setClipData(ClipData.newRawUri("", u)); } }
    startActivity(Intent.createChooser(i, null));
  }
  @SuppressLint("RequiresFeature") private void reply(androidx.webkit.JavaScriptReplyProxy to, int id, boolean on) { if (to != null) try { to.postMessage(new JSONObject().put("id", id).put("on", on).toString()); } catch (Exception e) { /* the page has gone */ } }

  @Override protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); web.saveState(b); }
  @Override protected void onDestroy() { if (isFinishing()) web.destroy(); super.onDestroy(); }
}

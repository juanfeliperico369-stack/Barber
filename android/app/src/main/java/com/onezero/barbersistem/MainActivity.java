package com.onezero.barbersistem;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.util.Base64;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.window.OnBackInvokedDispatcher;
import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;

/** Muestra la web empacada y le presta la cámara, el selector de fotos y el menú de compartir. */
public final class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final int FOTO = 1, CAMARA = 2;
    private WebView web;
    private ValueCallback<Uri[]> eleccion;
    private PermissionRequest espera;

    @SuppressLint("SetJavaScriptEnabled")
    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        FrameLayout marco = new FrameLayout(this); marco.setBackgroundColor(Color.BLACK);
        web = new WebView(this); web.setBackgroundColor(Color.BLACK); marco.addView(web); setContentView(marco);
        marco.setOnApplyWindowInsetsListener((v, x) -> {
            if (Build.VERSION.SDK_INT >= 30) { Insets s = x.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime()); v.setPadding(s.left, s.top, s.right, s.bottom); return WindowInsets.CONSUMED; }
            v.setPadding(x.getSystemWindowInsetLeft(), x.getSystemWindowInsetTop(), x.getSystemWindowInsetRight(), x.getSystemWindowInsetBottom()); return x.consumeSystemWindowInsets();
        });
        WebSettings s = web.getSettings(); s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setMediaPlaybackRequiresUserGesture(false); s.setAllowFileAccess(false); s.setSupportMultipleWindows(true);
        web.addJavascriptInterface(new Puente(), "BSNativo"); web.setWebViewClient(new Cliente()); web.setWebChromeClient(new Cromo());
        if (b == null || web.restoreState(b) == null) web.loadUrl("https://" + HOST + "/index.html");
        if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::atras);
    }
    @Override protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); web.saveState(b); }
    private void atras() { if (web.canGoBack()) web.goBack(); else finish(); }
    @SuppressWarnings("deprecation") @SuppressLint("GestureBackNavigation")
    @Override public void onBackPressed() { atras(); }
    @Override protected void onPause() { super.onPause(); web.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); }
    @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }

    private void afuera(Uri u) {
        if (!"https".equals(u.getScheme())) return;
        try { startActivity(new Intent(Intent.ACTION_VIEW, u).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); } catch (ActivityNotFoundException e) { /* el equipo no tiene navegador */ }
    }

    private final class Cliente extends WebViewClient {
        @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest q) {
            Uri u = q.getUrl(); String p = u.getPath();
            if (!HOST.equals(u.getHost()) || p == null || p.contains("..")) return vacio();
            p = p.equals("/") ? "index.html" : p.substring(1);
            try { WebResourceResponse r = new WebResourceResponse(tipo(p), p.matches(".*\\.(html|css|m?js|svg|webmanifest)") ? "utf-8" : null, getAssets().open(p)); return r; } catch (IOException e) { return vacio(); }
        }
        private WebResourceResponse vacio() { return new WebResourceResponse("text/plain", "utf-8", 404, "No", null, new ByteArrayInputStream(new byte[0])); }
        @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest q) { if (HOST.equals(q.getUrl().getHost())) return false; afuera(q.getUrl()); return true; }
    }
    private static String tipo(String p) {
        switch (p.substring(p.lastIndexOf('.') + 1)) {
            case "html": return "text/html"; case "css": return "text/css"; case "js": case "mjs": return "text/javascript"; case "wasm": return "application/wasm";
            case "svg": return "image/svg+xml"; case "png": return "image/png"; case "woff2": return "font/woff2"; case "webmanifest": return "application/manifest+json"; default: return "application/octet-stream";
        }
    }

    private final class Cromo extends WebChromeClient {
        /** «_blank»: se lee la dirección en una vista vacía y se abre en la app que corresponda. */
        @Override public boolean onCreateWindow(WebView v, boolean d, boolean gesto, android.os.Message m) {
            WebView t = new WebView(MainActivity.this);
            t.setWebViewClient(new WebViewClient() { @Override public boolean shouldOverrideUrlLoading(WebView x, WebResourceRequest q) { afuera(q.getUrl()); x.post(x::destroy); return true; } });
            ((WebView.WebViewTransport) m.obj).setWebView(t); m.sendToTarget(); return true;
        }
        @Override public void onPermissionRequest(PermissionRequest q) {
            boolean propia = HOST.equals(q.getOrigin().getHost()), video = q.getResources().length == 1 && PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(q.getResources()[0]);
            if (!propia || !video) { q.deny(); return; }
            if (checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) { q.grant(q.getResources()); return; }
            if (espera != null) espera.deny(); espera = q; requestPermissions(new String[]{Manifest.permission.CAMERA}, CAMARA);
        }
        @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> c, FileChooserParams p) {
            if (eleccion != null) eleccion.onReceiveValue(null); eleccion = c;
            try { startActivityForResult(new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("image/*"), FOTO); } catch (ActivityNotFoundException e) { eleccion = null; return false; }
            return true;
        }
    }
    @Override public void onRequestPermissionsResult(int k, String[] p, int[] r) {
        if (k != CAMARA || espera == null) return; PermissionRequest q = espera; espera = null;
        if (r.length > 0 && r[0] == PackageManager.PERMISSION_GRANTED) q.grant(q.getResources()); else q.deny();
    }
    @Override protected void onActivityResult(int k, int r, Intent d) {
        super.onActivityResult(k, r, d); if (k != FOTO || eleccion == null) return;
        eleccion.onReceiveValue(r == RESULT_OK && d != null && d.getData() != null ? new Uri[]{d.getData()} : null); eleccion = null;
    }

    static String mime(String n) { return n.endsWith(".png") ? "image/png" : n.endsWith(".json") ? "application/json" : "text/calendar"; }

    private final class Puente {
        @JavascriptInterface public void compartir(String nombre, String tipo, String b64) {
            if (!nombre.matches("[a-z0-9-]{1,60}\\.(png|ics|json)")) return;
            File d = new File(getCacheDir(), "compartir"); if (!d.isDirectory() && !d.mkdirs()) return;
            try (FileOutputStream o = new FileOutputStream(new File(d, nombre))) { o.write(Base64.decode(b64, Base64.DEFAULT)); } catch (IOException e) { return; }
            Uri u = Uri.parse("content://" + getPackageName() + ".compartidos/" + nombre); boolean cita = nombre.endsWith(".ics");
            Intent i = cita ? new Intent(Intent.ACTION_VIEW).setDataAndType(u, mime(nombre)) : new Intent(Intent.ACTION_SEND).setType(mime(nombre)).putExtra(Intent.EXTRA_STREAM, u);
            i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION); i.setClipData(ClipData.newRawUri("", u));
            runOnUiThread(() -> { try { startActivity(Intent.createChooser(i, null)); } catch (ActivityNotFoundException e) { /* ninguna app lo abre */ } });
        }
    }
}

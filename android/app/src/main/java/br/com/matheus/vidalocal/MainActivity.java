package br.com.matheus.vidalocal;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.os.Message;
import android.view.View;
import android.webkit.CookieManager;
import android.webkit.JsResult;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import androidx.webkit.JavaScriptReplyProxy;
import androidx.webkit.WebViewAssetLoader;
import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;
import org.json.JSONObject;
import java.io.OutputStream;
import java.io.File;
import java.io.FileOutputStream;
import android.util.AtomicFile;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** The complete static app is bundled; records are stored in private app files; exports use SAF. */
public class MainActivity extends Activity {
    public static final int WEB_VIEW_ID = View.generateViewId();
    private static final String HOST = "appassets.androidplatform.net";
    private static final String HOME = "https://" + HOST + "/assets/www/index.html";
    private static final int PICK_FILE = 100, EXPORT_JSON = 101;
    private WebView web;
    private AtomicFile localStore;
    private ValueCallback<Uri[]> fileCallback;
    private String exportJson, exportId;
    private byte[] exportBytes;
    private JavaScriptReplyProxy exportReply;
    private final ExecutorService io = Executors.newSingleThreadExecutor();

    @SuppressLint("SetJavaScriptEnabled")
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        localStore = new AtomicFile(new File(getFilesDir(), "vida-local-state.json"));
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(248, 248, 245));
        web.setId(WEB_VIEW_ID);
        web.setImportantForAutofill(View.IMPORTANT_FOR_AUTOFILL_NO_EXCLUDE_DESCENDANTS);
        android.widget.FrameLayout screen = new android.widget.FrameLayout(this);
        screen.addView(web, new android.widget.FrameLayout.LayoutParams(android.view.ViewGroup.LayoutParams.MATCH_PARENT, android.view.ViewGroup.LayoutParams.MATCH_PARENT));
        setContentView(screen);
        // Apply system insets to a native container, keeping WebView touch coordinates exact.
        screen.setOnApplyWindowInsetsListener((view, insets) -> {
            view.setPadding(insets.getSystemWindowInsetLeft(), insets.getSystemWindowInsetTop(), insets.getSystemWindowInsetRight(), insets.getSystemWindowInsetBottom());
            return insets;
        });
        screen.requestApplyInsets();
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(false);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(true); // only URIs explicitly chosen in the picker
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setSupportMultipleWindows(true);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setUseWideViewPort(true);
        settings.setLoadWithOverviewMode(true);
        settings.setBuiltInZoomControls(false);
        settings.setTextZoom(100);
        settings.setCacheMode(WebSettings.LOAD_NO_CACHE);
        CookieManager.getInstance().setAcceptCookie(false);
        CookieManager.getInstance().setAcceptThirdPartyCookies(web, false);
        WebViewAssetLoader assets = new WebViewAssetLoader.Builder().addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this)).build();
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                String path = uri.getPath();
                if (path != null && path.endsWith("/")) uri = uri.buildUpon().appendPath("index.html").build();
                WebResourceResponse response = assets.shouldInterceptRequest(uri);
                if (response != null && path != null && (path.endsWith(".mjs") || path.endsWith(".js"))) response.setMimeType("text/javascript");
                return response;
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if ("https".equals(uri.getScheme()) && HOST.equals(uri.getHost())) return false;
                if (request.isForMainFrame()) openExternal(uri);
                return true;
            }
        });
        if (WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) {
            WebViewCompat.addWebMessageListener(web, "VidaLocalFiles", Collections.singleton("https://" + HOST),
                (view, message, sourceOrigin, isMainFrame, reply) -> {
                    if (!isMainFrame || !"https".equals(sourceOrigin.getScheme()) || !HOST.equals(sourceOrigin.getHost())) return;
                    handleMessage(message.getData(), reply);
                });
        } else {
            new AlertDialog.Builder(this).setTitle("Atualize o Android System WebView").setMessage("A exportação de JSON requer uma versão atual do Android System WebView. Atualize-o na Play Store antes de usar o aplicativo.").setPositiveButton("Fechar", (dialog, which) -> finish()).setCancelable(false).show();
        }
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onConsoleMessage(android.webkit.ConsoleMessage message) {
                if (message.messageLevel() == android.webkit.ConsoleMessage.MessageLevel.ERROR) android.util.Log.e("VidaLocalWeb", message.message() + " [" + message.sourceId() + ":" + message.lineNumber() + "]");
                return true;
            }
            @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = callback;
                Intent intent = params.createIntent();
                intent.setAction(Intent.ACTION_OPEN_DOCUMENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                try { startActivityForResult(intent, PICK_FILE); }
                catch (ActivityNotFoundException error) { fileCallback.onReceiveValue(null); fileCallback = null; }
                return true;
            }
            @Override public boolean onJsBeforeUnload(WebView view, String url, String message, JsResult result) {
                new AlertDialog.Builder(MainActivity.this).setTitle("Alterações não exportadas")
                    .setMessage("Há um formulário não salvo ou uma gravação pendente.")
                    .setPositiveButton("Continuar no app", (dialog, which) -> result.cancel())
                    .setNegativeButton("Sair sem exportar", (dialog, which) -> result.confirm())
                    .setOnCancelListener(dialog -> result.cancel()).show();
                return true;
            }
            @Override public boolean onCreateWindow(WebView view, boolean dialog, boolean gesture, Message message) {
                if (!gesture) return false;
                WebView popup = new WebView(MainActivity.this);
                popup.setWebViewClient(new WebViewClient() {
                    @Override public boolean shouldOverrideUrlLoading(WebView child, WebResourceRequest request) { openExternal(request.getUrl()); child.destroy(); return true; }
                });
                ((WebView.WebViewTransport) message.obj).setWebView(popup); message.sendToTarget(); return true;
            }
        });
        web.loadUrl(HOME);
    }

    private void handleMessage(String raw, JavaScriptReplyProxy reply) {
        String id = "";
        try {
            JSONObject request = new JSONObject(raw);
            id = request.getString("id");
            String action = request.getString("action");
            if ("load-local".equals(action) || "save-local".equals(action)) {
                final String requestId = id;
                final String json = request.optString("json", "");
                io.execute(() -> {
                    try {
                        JSONObject response = new JSONObject();
                        response.put("id", requestId); response.put("ok", true);
                        if ("load-local".equals(action)) {
                            response.put("json", localStore.getBaseFile().exists() || new File(localStore.getBaseFile().getPath() + ".bak").exists() ? new String(localStore.readFully(), StandardCharsets.UTF_8) : JSONObject.NULL);
                        } else {
                            byte[] bytes = json.getBytes(StandardCharsets.UTF_8);
                            if (bytes.length > 128 * 1024 * 1024 || !"vida-local-completo".equals(new JSONObject(json).getString("format"))) throw new Exception("Dados locais inválidos ou maiores que 128 MB.");
                            FileOutputStream stream = localStore.startWrite();
                            try { stream.write(bytes); stream.getFD().sync(); localStore.finishWrite(stream); }
                            catch (Exception failure) { localStore.failWrite(stream); throw failure; }
                        }
                        runOnUiThread(() -> reply.postMessage(response.toString()));
                    } catch (Exception failure) { runOnUiThread(() -> reply(reply, requestId, false, "Falha no armazenamento local. " + failure.getMessage())); }
                });
                return;
            }
            if ("export-binary".equals(action)) {
                if (exportJson != null) throw new Exception("Conclua a exportação anterior.");
                String filename = request.getString("filename");
                if (filename.length() > 220 || filename.contains("/") || filename.contains("\\") || filename.equals(".") || filename.equals("..") || filename.matches(".*[\\x00-\\x1f].*")) throw new Exception("Nome de arquivo inválido.");
                byte[] bytes = android.util.Base64.decode(request.getString("base64"), android.util.Base64.DEFAULT);
                if (bytes.length > 256 * 1024 * 1024) throw new Exception("Arquivo maior que 256 MB.");
                exportBytes = bytes; exportJson = ""; exportId = id; exportReply = reply;
                Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/octet-stream").putExtra(Intent.EXTRA_TITLE, filename);
                startActivityForResult(intent, EXPORT_JSON); return;
            }
            if (!"export".equals(action)) throw new Exception("Operação não reconhecida.");
            if (exportJson != null) throw new Exception("Já existe uma exportação aberta. Conclua ou cancele a anterior.");
            String filename = request.getString("filename"), json = request.getString("json");
            if (!filename.matches("vida-local-completo-[A-Za-z0-9T.\\-]+\\.json") || json.getBytes(StandardCharsets.UTF_8).length > 32 * 1024 * 1024) throw new Exception("Arquivo inválido ou maior que 32 MB.");
            if (!"vida-local-completo".equals(new JSONObject(json).getString("format"))) throw new Exception("Formato de arquivo inválido.");
            exportJson = json; exportId = id; exportReply = reply;
            Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json").putExtra(Intent.EXTRA_TITLE, filename);
            startActivityForResult(intent, EXPORT_JSON);
        } catch (Exception error) {
            reply(reply, id, false, error.getMessage());
            if (id.equals(exportId)) { exportBytes = null; exportJson = null; exportId = null; exportReply = null; }
        }
    }
    private static void reply(JavaScriptReplyProxy proxy, String id, boolean ok, String error) {
        try { JSONObject response = new JSONObject(); response.put("id", id); response.put("ok", ok); if (error != null) response.put("error", error); proxy.postMessage(response.toString()); } catch (Exception ignored) { }
    }
    @Override protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        if (request == PICK_FILE) {
            if (fileCallback != null) fileCallback.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(result, data));
            fileCallback = null;
        }
        if (request == EXPORT_JSON && exportJson != null) {
            final String json = exportJson, id = exportId; final JavaScriptReplyProxy proxy = exportReply;
            final byte[] binary = exportBytes; exportBytes = null;
            exportJson = null; exportId = null; exportReply = null;
            if (result != RESULT_OK || data == null || data.getData() == null) { reply(proxy, id, false, "Exportação cancelada. Suas alterações continuam nesta sessão."); return; }
            final Uri uri = data.getData();
            io.execute(() -> {
                String error = null;
                try (OutputStream stream = getContentResolver().openOutputStream(uri, "wt")) {
                    if (stream == null) throw new Exception("Não foi possível abrir o local escolhido.");
                    stream.write(binary != null ? binary : json.getBytes(StandardCharsets.UTF_8)); stream.flush();
                } catch (Exception failure) { error = "Não foi possível salvar o JSON. Tente outro local. Suas alterações continuam nesta sessão."; }
                final String message = error;
                runOnUiThread(() -> reply(proxy, id, message == null, message));
            });
        }
    }
    private void openExternal(Uri uri) {
        if (!"https".equals(uri.getScheme()) && !"http".equals(uri.getScheme()) && !"mailto".equals(uri.getScheme())) return;
        try { startActivity(new Intent(Intent.ACTION_VIEW, uri)); } catch (ActivityNotFoundException ignored) { }
    }
    @Override public void onBackPressed() {
        web.evaluateJavascript("Boolean(window.vidaHasUnsaved && window.vidaHasUnsaved())", value -> {
            if ("true".equals(value)) new AlertDialog.Builder(this).setTitle("Exportou seu JSON?")
                .setMessage("Há um formulário não salvo ou uma gravação pendente. Continue no app para concluir.")
                .setPositiveButton("Continuar no app", null).setNegativeButton("Sair sem exportar", (dialog, which) -> finish()).show();
            else finish();
        });
    }
    @Override protected void onDestroy() {
        if (fileCallback != null) fileCallback.onReceiveValue(null);
        if (web != null) { web.stopLoading(); web.removeAllViews(); web.destroy(); }
        io.shutdown(); super.onDestroy();
    }
}

package br.com.matheus.vidalocal;

import android.app.Activity;
import android.app.Instrumentation;
import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.graphics.Bitmap;
import android.webkit.WebView;
import androidx.test.core.app.ActivityScenario;
import androidx.test.espresso.intent.Intents;
import androidx.test.espresso.intent.matcher.IntentMatchers;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import org.junit.Test;
import org.junit.runner.RunWith;
import java.io.File;
import java.io.FileOutputStream;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;
import static org.junit.Assert.*;

@RunWith(AndroidJUnit4.class)
public class TabletFlowTest {
    private ActivityScenario<MainActivity> scenario;
    private String evaluate(String code) throws Exception {
        CountDownLatch latch = new CountDownLatch(1); AtomicReference<String> value = new AtomicReference<>();
        scenario.onActivity(activity -> ((WebView)activity.findViewById(MainActivity.WEB_VIEW_ID)).evaluateJavascript(code, result -> { value.set(result); latch.countDown(); }));
        assertTrue("JavaScript respondeu", latch.await(10, TimeUnit.SECONDS)); return value.get();
    }
    private void tap(String selector) throws Exception {
        evaluate("(()=>{const el=document.querySelector("+org.json.JSONObject.quote(selector)+");el.scrollIntoView({behavior:'instant',block:'center'});window.__qaTap='';document.addEventListener('click',event=>window.__qaTap=event.target.closest('[data-action]')?.dataset.action||event.target.tagName,{once:true,capture:true});})()");
        String action=selector.contains("import")?"import-all":"export";
        String label=action.equals("export")?"Exportar tudo (.json)":"Importar JSON";
        androidx.test.uiautomator.UiDevice device=androidx.test.uiautomator.UiDevice.getInstance(InstrumentationRegistry.getInstrumentation());
        androidx.test.uiautomator.UiObject2 button=device.wait(androidx.test.uiautomator.Until.findObject(androidx.test.uiautomator.By.text(label)),10000);
        if(button==null)button=device.wait(androidx.test.uiautomator.Until.findObject(androidx.test.uiautomator.By.desc(label)),5000);
        assertNotNull("Botão acessível: "+label,button);
        button.click();
        until("window.__qaTap === "+org.json.JSONObject.quote(action));
    }
    private void until(String condition) throws Exception {
        for (int i=0; i<100; i++) { if ("true".equals(evaluate("Boolean("+condition+")"))) return; Thread.sleep(200); }
        fail("Condição não satisfeita: "+condition+"; "+evaluate("JSON.stringify({url:location.href,ready:document.readyState,runtime:typeof window.vidaHasUnsaved,text:document.body.innerText.slice(0,1200)})"));
    }
    @android.annotation.TargetApi(29)
    private void screenshot(String name) throws Exception {
        Bitmap image = InstrumentationRegistry.getInstrumentation().getUiAutomation().takeScreenshot();
        assertNotNull(image);
        android.content.ContentResolver resolver=InstrumentationRegistry.getInstrumentation().getTargetContext().getContentResolver();
        android.content.ContentValues values=new android.content.ContentValues();
        values.put(android.provider.MediaStore.MediaColumns.DISPLAY_NAME,name+".png");
        values.put(android.provider.MediaStore.MediaColumns.MIME_TYPE,"image/png");
        values.put(android.provider.MediaStore.MediaColumns.RELATIVE_PATH,"Download/vida-local-qa");
        android.net.Uri uri=resolver.insert(android.provider.MediaStore.Downloads.EXTERNAL_CONTENT_URI,values);
        assertNotNull(uri);
        try(java.io.OutputStream stream=resolver.openOutputStream(uri)){image.compress(Bitmap.CompressFormat.PNG,100,stream);}
    }
    @android.annotation.TargetApi(29)
    @Test public void offlineCalendarSurvivesRotationAndCancelledFilePickers() throws Exception {
        scenario = ActivityScenario.launch(MainActivity.class);
        try {
            until("typeof window.vidaHasUnsaved==='function' && document.querySelector('#vida-login-submit') && !document.querySelector('#vida-login-submit').disabled && typeof crypto.subtle==='object'");
            scenario.onActivity(activity -> assertFalse(((WebView)activity.findViewById(MainActivity.WEB_VIEW_ID)).getSettings().getDomStorageEnabled()));
            evaluate("document.querySelector('#vida-password').value=String.fromCharCode(50,55,51,33);document.querySelector('#vida-login').requestSubmit();");
            until("document.querySelector('[data-action=export]')");
            evaluate("document.querySelector('[data-module=calendar]').click()");
            until("document.querySelector('#visual-calendar')?.contentDocument?.querySelector('[data-year-note]') && !document.querySelector('#visual-calendar').contentDocument.querySelector('#app-shell').hidden");
            evaluate("var d=document.querySelector('#visual-calendar').contentDocument;d.querySelector('[data-year-note]').click();d.querySelector('#year-note').value='Teste de nota anual no tablet';d.querySelector('#year-note').dispatchEvent(new Event('input',{bubbles:true}));d.querySelector('#year-form').requestSubmit();");
            until("window.vidaHasUnsaved() && document.querySelector('[data-file-status]').textContent.includes('não exportadas')");
            evaluate("var d=document.querySelector('#visual-calendar').contentDocument;var y=d.querySelector('[data-band-month]').dataset.bandMonth.slice(0,4);d.querySelector('[data-band-month]').click();d.querySelector('#band-start').value=y+'-01';d.querySelector('#band-end').value=y+'-03';d.querySelector('#band-note').value='Contorno contínuo de três meses';d.querySelector('#band-form').requestSubmit();");
            until("document.querySelector('#visual-calendar').contentDocument.querySelectorAll('.month-outline path[data-band-id]').length===1");
            scenario.onActivity(activity -> activity.setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_PORTRAIT));
            until("innerHeight>innerWidth");
            assertEquals("true", evaluate("document.documentElement.scrollWidth<=innerWidth+1"));
            assertEquals("true",evaluate("var d=document.querySelector('#visual-calendar').contentDocument;d.documentElement.scrollWidth<=d.defaultView.innerWidth+1"));
            assertEquals("true",evaluate("var p=document.querySelector('#visual-calendar').contentDocument.querySelector('.month-outline path');(p.getAttribute('d').match(/M/g)||[]).length===1 && parseFloat(getComputedStyle(p).strokeWidth)>=4.5"));
            screenshot("tablet-retrato");
            scenario.onActivity(activity -> activity.setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_LANDSCAPE));
            until("innerWidth>innerHeight");
            assertEquals("true", evaluate("document.documentElement.scrollWidth<=innerWidth+1"));
            assertEquals("true", evaluate("document.querySelector('#visual-calendar').contentDocument.querySelector('#year-note').value==='Teste de nota anual no tablet'"));
            until("document.querySelector('#visual-calendar').contentDocument.querySelectorAll('.month-outline path[data-band-id]').length===1");
            assertEquals("true",evaluate("var d=document.querySelector('#visual-calendar').contentDocument;d.documentElement.scrollWidth<=d.defaultView.innerWidth+1"));
            screenshot("tablet-paisagem");
            Intents.init();
            try {
                Intents.intending(IntentMatchers.hasAction(Intent.ACTION_CREATE_DOCUMENT)).respondWith(new Instrumentation.ActivityResult(Activity.RESULT_CANCELED,null));
                tap("[data-action=export]");
                until("document.querySelector('#toast').textContent.includes('cancelada')");
                assertEquals("true", evaluate("window.vidaHasUnsaved()"));
                Intents.intended(IntentMatchers.hasAction(Intent.ACTION_CREATE_DOCUMENT));
                Intents.intending(IntentMatchers.hasAction(Intent.ACTION_OPEN_DOCUMENT)).respondWith(new Instrumentation.ActivityResult(Activity.RESULT_CANCELED,null));
                tap("[data-action=import-all]");
                Thread.sleep(500);
                Intents.intended(IntentMatchers.hasAction(Intent.ACTION_OPEN_DOCUMENT));
                assertEquals("true", evaluate("window.vidaHasUnsaved()"));
            } finally { Intents.release(); }

            // Exercise the real native write and WebView read using one disposable document.
            android.content.Context context = InstrumentationRegistry.getInstrumentation().getTargetContext();
            android.content.ContentResolver resolver = context.getContentResolver();
            android.content.ContentValues metadata = new android.content.ContentValues();
            metadata.put(android.provider.MediaStore.MediaColumns.DISPLAY_NAME, "vida-local-qa-"+System.currentTimeMillis()+".json");
            metadata.put(android.provider.MediaStore.MediaColumns.MIME_TYPE, "application/json");
            android.net.Uri document = resolver.insert(android.provider.MediaStore.Downloads.EXTERNAL_CONTENT_URI, metadata);
            assertNotNull(document);
            Intents.init();
            try {
                Intents.intending(IntentMatchers.hasAction(Intent.ACTION_CREATE_DOCUMENT)).respondWith(new Instrumentation.ActivityResult(Activity.RESULT_OK,new Intent().setData(document)));
                tap("[data-action=export]");
                until("document.querySelector('#toast').textContent.includes('salvo no local escolhido')");
                assertEquals("false", evaluate("window.vidaHasUnsaved()"));
                String json;
                try(java.io.InputStream input=resolver.openInputStream(document);java.io.ByteArrayOutputStream bytes=new java.io.ByteArrayOutputStream()) {
                    byte[] buffer=new byte[8192]; int count;
                    while((count=input.read(buffer))!=-1)bytes.write(buffer,0,count);
                    json=new String(bytes.toByteArray(),java.nio.charset.StandardCharsets.UTF_8);
                }
                org.json.JSONObject backup=new org.json.JSONObject(json);
                assertEquals("vida-local-completo",backup.getString("format"));
                assertTrue(backup.getJSONObject("calendar").getJSONObject("yearNotes").toString().contains("Teste de nota anual no tablet"));
                scenario.recreate();
                until("typeof window.vidaHasUnsaved==='function' && document.querySelector('#vida-login-submit') && !document.querySelector('#vida-login-submit').disabled");
                evaluate("document.querySelector('#vida-password').value=String.fromCharCode(50,55,51,33);document.querySelector('#vida-login').requestSubmit();");
                until("document.querySelector('[data-action=import-all]')");
                assertEquals("false",evaluate("window.vidaHasUnsaved()"));
                Intents.intending(IntentMatchers.hasAction(Intent.ACTION_OPEN_DOCUMENT)).respondWith(new Instrumentation.ActivityResult(Activity.RESULT_OK,new Intent().setData(document).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)));
                tap("[data-action=import-all]");
                until("document.querySelector('[data-action=confirm]') && document.querySelector('#modal-title').textContent.includes('Importar')");
                evaluate("document.querySelector('[data-action=confirm]').click()");
                until("document.querySelector('#toast').textContent.includes('Arquivo completo importado')");
                evaluate("document.querySelector('[data-module=calendar]').click()");
                until("document.querySelector('#visual-calendar')?.contentDocument?.querySelector('[data-year-note]') && !document.querySelector('#visual-calendar').contentDocument.querySelector('#app-shell').hidden");
                evaluate("document.querySelector('#visual-calendar').contentDocument.querySelector('[data-year-note]').click()");
                assertEquals("true",evaluate("document.querySelector('#visual-calendar').contentDocument.querySelector('#year-note').value==='Teste de nota anual no tablet'"));
            } finally { Intents.release(); resolver.delete(document,null,null); }

        } finally { if(scenario!=null){try{screenshot("tablet-estado-final");}catch(Exception ignored){}scenario.close();} }
    }
}

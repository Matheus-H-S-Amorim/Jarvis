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
    private void until(String condition) throws Exception {
        for (int i=0; i<100; i++) { if ("true".equals(evaluate("Boolean("+condition+")"))) return; Thread.sleep(200); }
        fail("Condição não satisfeita: "+condition);
    }
    private void screenshot(String name) throws Exception {
        Bitmap image = InstrumentationRegistry.getInstrumentation().getUiAutomation().takeScreenshot();
        assertNotNull(image);
        File dir = InstrumentationRegistry.getInstrumentation().getTargetContext().getExternalFilesDir(null);
        try (FileOutputStream stream = new FileOutputStream(new File(dir, name+".png"))) { image.compress(Bitmap.CompressFormat.PNG, 100, stream); }
    }
    @Test public void offlineCalendarSurvivesRotationAndCancelledFilePickers() throws Exception {
        scenario = ActivityScenario.launch(MainActivity.class);
        try {
            until("document.querySelector('#vida-login-submit') && typeof crypto.subtle==='object'");
            scenario.onActivity(activity -> assertFalse(((WebView)activity.findViewById(MainActivity.WEB_VIEW_ID)).getSettings().getDomStorageEnabled()));
            evaluate("document.querySelector('#vida-password').value=String.fromCharCode(50,55,51,33);document.querySelector('#vida-login').requestSubmit();");
            until("document.querySelector('[data-action=export]')");
            evaluate("document.querySelector('[data-module=calendar]').click()");
            until("document.querySelector('#visual-calendar')?.contentDocument?.querySelector('[data-year-note]') && !document.querySelector('#visual-calendar').contentDocument.querySelector('#app-shell').hidden");
            evaluate("var d=document.querySelector('#visual-calendar').contentDocument;d.querySelector('[data-year-note]').click();d.querySelector('#year-note').value='Teste de nota anual no tablet';d.querySelector('#year-note').dispatchEvent(new Event('input',{bubbles:true}));d.querySelector('#year-form').requestSubmit();");
            until("window.vidaHasUnsaved() && document.querySelector('[data-file-status]').textContent.includes('não exportadas')");
            scenario.onActivity(activity -> activity.setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_PORTRAIT));
            until("innerHeight>innerWidth");
            assertEquals("true", evaluate("document.documentElement.scrollWidth<=innerWidth+1"));
            screenshot("tablet-retrato");
            scenario.onActivity(activity -> activity.setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_LANDSCAPE));
            until("innerWidth>innerHeight");
            assertEquals("true", evaluate("document.documentElement.scrollWidth<=innerWidth+1"));
            assertEquals("true", evaluate("document.querySelector('#visual-calendar').contentDocument.querySelector('#year-note').value==='Teste de nota anual no tablet'"));
            screenshot("tablet-paisagem");
            Intents.init();
            try {
                Intents.intending(IntentMatchers.hasAction(Intent.ACTION_CREATE_DOCUMENT)).respondWith(new Instrumentation.ActivityResult(Activity.RESULT_CANCELED,null));
                evaluate("document.querySelector('[data-action=export]').click()");
                until("document.querySelector('#toast').textContent.includes('cancelada')");
                assertEquals("true", evaluate("window.vidaHasUnsaved()"));
                Intents.intended(IntentMatchers.hasAction(Intent.ACTION_CREATE_DOCUMENT));
                Intents.intending(IntentMatchers.hasAction(Intent.ACTION_OPEN_DOCUMENT)).respondWith(new Instrumentation.ActivityResult(Activity.RESULT_CANCELED,null));
                evaluate("document.querySelector('[data-action=import-all]').click()");
                Thread.sleep(500);
                Intents.intended(IntentMatchers.hasAction(Intent.ACTION_OPEN_DOCUMENT));
                assertEquals("true", evaluate("window.vidaHasUnsaved()"));
            } finally { Intents.release(); }
        } finally { if(scenario!=null)scenario.close(); }
    }
}

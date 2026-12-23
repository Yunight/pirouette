package io.github.yunight.pirouette;

import static androidx.test.espresso.intent.Intents.intending;
import static androidx.test.espresso.intent.matcher.IntentMatchers.hasAction;
import static org.junit.Assert.*;

import android.app.Activity;
import android.app.Instrumentation.ActivityResult;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.SystemClock;
import androidx.lifecycle.Lifecycle;
import androidx.test.core.app.ActivityScenario;
import androidx.test.espresso.intent.Intents;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import java.io.File;
import java.nio.file.Files;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;
import org.junit.After;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;

/** Vérifie sur un appareil Android ce que les tests du navigateur ne voient pas. */
@RunWith(AndroidJUnit4.class)
public class PirouetteTest {

    private final Context context = InstrumentationRegistry.getInstrumentation().getTargetContext();
    private ActivityScenario<MainActivity> scenario;

    @Before
    public void open() {
        Intents.init();
        scenario = ActivityScenario.launch(MainActivity.class);
        waitFor("!!document.querySelector('#app')?.children.length");
    }

    @After
    public void close() {
        scenario.close();
        Intents.release();
    }

    @Test
    public void useAppContext() {
        assertEquals("io.github.yunight.pirouette", context.getPackageName());
    }

    @Test
    public void phraseInterrompueEstTerminee() {
        waitFor("window.voix || (Capacitor.Plugins.TextToSpeech.getSupportedVoices().then(r => window.voix = r.voices.length), false)");
        js(
            "window.fin = null; Capacitor.Plugins.TextToSpeech" +
            ".speak({ text: 'One two three four five six seven eight nine ten eleven twelve', lang: 'en-US' })" +
            ".then(() => window.fin = 'dite', () => window.fin = 'coupee');" +
            "setTimeout(() => Capacitor.Plugins.TextToSpeech.stop(), 300)"
        );
        waitFor("window.fin");
        assertEquals("\"coupee\"", js("window.fin"));
    }

    @Test
    public void sauvegardeEcriteDansLeFichierChoisi() throws Exception {
        File file = new File(context.getCacheDir(), "sauvegarde.json");
        Files.write(file.toPath(), "une ancienne sauvegarde plus longue que la nouvelle".getBytes());
        intending(hasAction(Intent.ACTION_CREATE_DOCUMENT)).respondWith(
            new ActivityResult(Activity.RESULT_OK, new Intent().setData(Uri.fromFile(file)))
        );
        js("Capacitor.Plugins.SaveFile.save({ name: 'essai.json', data: '{\"é\":1}' }).then(r => window.enregistre = r.saved)");
        waitFor("window.enregistre === true");
        assertEquals("{\"é\":1}", new String(Files.readAllBytes(file.toPath()), "UTF-8"));
    }

    @Test
    public void retourRevientALEcranPrecedent() {
        String start = js("location.hash");
        js("location.hash = '#/essai-retour'");
        waitFor("location.hash === '#/essai-retour'");
        scenario.onActivity((activity) -> activity.getOnBackPressedDispatcher().onBackPressed());
        waitFor("location.hash !== '#/essai-retour'");
        assertEquals(start, js("location.hash"));
        assertEquals(Lifecycle.State.RESUMED, scenario.getState());
    }

    private void waitFor(String condition) {
        long end = SystemClock.uptimeMillis() + 30000;
        while (!"true".equals(js("!!(" + condition + ")"))) {
            assertTrue("Toujours faux : " + condition, SystemClock.uptimeMillis() < end);
            SystemClock.sleep(200);
        }
    }

    private String js(String code) {
        CountDownLatch done = new CountDownLatch(1);
        AtomicReference<String> value = new AtomicReference<>();
        scenario.onActivity((activity) ->
            activity.getBridge().getWebView().evaluateJavascript(code, (result) -> {
                value.set(result);
                done.countDown();
            })
        );
        try {
            assertTrue("La page ne répond pas", done.await(20, TimeUnit.SECONDS));
        } catch (InterruptedException e) {
            throw new AssertionError(e);
        }
        return value.get();
    }
}

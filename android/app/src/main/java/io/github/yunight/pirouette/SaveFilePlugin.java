package io.github.yunight.pirouette;

import android.app.Activity;
import android.content.Intent;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

/** Enregistre un fichier JSON à l'endroit choisi par le parent, sans demander de permission. */
@CapacitorPlugin(name = "SaveFile")
public class SaveFilePlugin extends Plugin {

    @PluginMethod
    public void save(PluginCall call) {
        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT)
            .addCategory(Intent.CATEGORY_OPENABLE)
            .setType("application/json")
            .putExtra(Intent.EXTRA_TITLE, call.getString("name"));
        startActivityForResult(call, intent, "onDocumentChosen");
    }

    @ActivityCallback
    private void onDocumentChosen(PluginCall call, ActivityResult result) {
        if (call == null) return;
        Intent chosen = result.getData();
        boolean saved = result.getResultCode() == Activity.RESULT_OK && chosen != null && chosen.getData() != null;
        if (saved) {
            // « wt » vide d'abord le fichier : une ancienne sauvegarde plus longue ne laisse pas de reste.
            try (OutputStream out = getContext().getContentResolver().openOutputStream(chosen.getData(), "wt")) {
                if (out == null) throw new IOException("Fichier inaccessible");
                out.write(call.getString("data", "").getBytes(StandardCharsets.UTF_8));
            } catch (IOException | SecurityException e) {
                call.reject("Enregistrement impossible", e);
                return;
            }
        }
        call.resolve(new JSObject().put("saved", saved));
    }
}

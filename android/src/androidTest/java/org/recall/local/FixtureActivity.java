package org.recall.local;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Bitmap;
import android.net.Uri;
import android.os.Bundle;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;

// Standalone test UID has no access to the target APK's Kotlin runtime.
public class FixtureActivity extends Activity {
    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        String mode = getIntent().getStringExtra("mode");
        ArrayList<Uri> uris = new ArrayList<>();
        uris.add(Uri.parse("content://org.recall.local.fixtures/square.png"));
        uris.add(Uri.parse("content://org.recall.local.fixtures/note.txt"));
        File image = new File(getFilesDir(), "square.png");
        File note = new File(getFilesDir(), "note.txt");
        if ("revoke".equals(mode)) {
            // Invalidate only the second stream after delivery, before confirmation.
            revokeUriPermission(uris.get(1), Intent.FLAG_GRANT_READ_URI_PERMISSION);
            finish();
            return;
        }
        try (FileOutputStream png = new FileOutputStream(image);
             FileOutputStream txt = new FileOutputStream(note)) {
            Bitmap.createBitmap(2, 2, Bitmap.Config.ARGB_8888).compress(Bitmap.CompressFormat.PNG, 100, png);
            txt.write("rcl0 synthetic file".getBytes(StandardCharsets.UTF_8));
        } catch (IOException error) {
            throw new IllegalStateException(error);
        }
        boolean single = "image".equals(mode);
        Intent share = new Intent(single ? Intent.ACTION_SEND : Intent.ACTION_SEND_MULTIPLE)
            .setPackage("org.recall.local")
            .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        if (single) {
            share.setType("image/png").putExtra(Intent.EXTRA_STREAM, uris.get(0));
        } else {
            share.setType("*/*").putParcelableArrayListExtra(Intent.EXTRA_STREAM, uris);
        }
        if ("chooser".equals(mode)) {
            share.setPackage(null);
            startActivity(Intent.createChooser(share, null));
        } else {
            startActivity(share);
        }
        finish();
    }
}

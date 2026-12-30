package org.recall.probe;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.database.Cursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;

import java.io.File;
import java.io.FileNotFoundException;

public class Fixtures extends ContentProvider {
    public boolean onCreate() { return true; }

    public String getType(Uri uri) {
        switch (uri.getLastPathSegment()) {
            case "square.png": return "image/png";
            case "note.txt": return "text/plain";
            default: throw new IllegalArgumentException("Unknown fixture");
        }
    }

    public ParcelFileDescriptor openFile(Uri uri, String mode) throws FileNotFoundException {
        if (!"r".equals(mode)) throw new SecurityException();
        getType(uri);
        File file = new File(getContext().getFilesDir(), uri.getLastPathSegment());
        return ParcelFileDescriptor.open(file, ParcelFileDescriptor.MODE_READ_ONLY);
    }

    public Cursor query(Uri uri, String[] columns, String selection, String[] args, String sort) { return null; }
    public Uri insert(Uri uri, ContentValues values) { return null; }
    public int update(Uri uri, ContentValues values, String where, String[] args) { return 0; }
    public int delete(Uri uri, String where, String[] args) { return 0; }
}

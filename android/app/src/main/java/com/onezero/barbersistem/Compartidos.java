package com.onezero.barbersistem;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.File;
import java.io.FileNotFoundException;

/** Entrega a otra app solo el archivo que la persona decidió compartir. */
public final class Compartidos extends ContentProvider {
    private File archivo(Uri u) throws FileNotFoundException {
        String n = u.getLastPathSegment();
        if (n == null || !n.matches("[a-z0-9-]{1,60}\\.(png|ics)")) throw new FileNotFoundException();
        File f = new File(new File(getContext().getCacheDir(), "compartir"), n);
        if (!f.isFile()) throw new FileNotFoundException();
        return f;
    }
    @Override public boolean onCreate() { return true; }
    @Override public ParcelFileDescriptor openFile(Uri u, String modo) throws FileNotFoundException { return ParcelFileDescriptor.open(archivo(u), ParcelFileDescriptor.MODE_READ_ONLY); }
    @Override public String getType(Uri u) { return String.valueOf(u.getLastPathSegment()).endsWith(".png") ? "image/png" : "text/calendar"; }
    @Override public Cursor query(Uri u, String[] p, String s, String[] a, String o) {
        MatrixCursor c = new MatrixCursor(new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE});
        try { File f = archivo(u); c.addRow(new Object[]{f.getName(), f.length()}); } catch (FileNotFoundException e) { /* sin fila: no existe */ }
        return c;
    }
    @Override public Uri insert(Uri u, ContentValues v) { return null; }
    @Override public int delete(Uri u, String s, String[] a) { return 0; }
    @Override public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }
}

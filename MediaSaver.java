package com.frameflow.app;

import android.content.ContentResolver;
import android.content.ContentValues;
import android.net.Uri;
import android.os.Build;
import android.provider.MediaStore;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileInputStream;
import java.io.InputStream;
import java.io.OutputStream;

@CapacitorPlugin(name = "MediaSaver")
public class MediaSaver extends Plugin {

    @PluginMethod
    public void save(PluginCall call) {
        String path = call.getString("path");
        String name = call.getString("name", "FRAMEFLOW.mp4");
        String mime = call.getString("mime", "video/mp4");
        String target = call.getString("target", "gallery");
        if (path == null) {
            call.reject("path nahi mila");
            return;
        }
        if (Build.VERSION.SDK_INT < 29) {
            call.reject("Android 10 se purane phone par Share button use karo");
            return;
        }
        try {
            if (path.startsWith("file://")) {
                path = Uri.parse(path).getPath();
            }
            File src = new File(path);
            if (!src.exists()) {
                call.reject("file nahi mili: " + path);
                return;
            }
            ContentResolver r = getContext().getContentResolver();
            boolean dl = "downloads".equals(target);
            ContentValues v = new ContentValues();
            v.put(MediaStore.MediaColumns.DISPLAY_NAME, name);
            v.put(MediaStore.MediaColumns.MIME_TYPE, mime);
            v.put(MediaStore.MediaColumns.RELATIVE_PATH, dl ? "Download/FRAMEFLOW" : "Movies/FRAMEFLOW");
            v.put(MediaStore.MediaColumns.IS_PENDING, 1);
            Uri col = dl ? MediaStore.Downloads.EXTERNAL_CONTENT_URI : MediaStore.Video.Media.EXTERNAL_CONTENT_URI;
            Uri uri = r.insert(col, v);
            if (uri == null) {
                call.reject("MediaStore mein jagah nahi bani");
                return;
            }
            InputStream in = new FileInputStream(src);
            OutputStream out = r.openOutputStream(uri);
            if (out == null) {
                in.close();
                call.reject("file likhne ke liye nahi khuli");
                return;
            }
            byte[] buf = new byte[65536];
            int n;
            while ((n = in.read(buf)) > 0) {
                out.write(buf, 0, n);
            }
            out.flush();
            out.close();
            in.close();
            ContentValues d = new ContentValues();
            d.put(MediaStore.MediaColumns.IS_PENDING, 0);
            r.update(uri, d, null, null);
            JSObject ret = new JSObject();
            ret.put("uri", uri.toString());
            call.resolve(ret);
        } catch (Exception e) {
            call.reject("Save nahi hua: " + e.getMessage());
        }
    }
}

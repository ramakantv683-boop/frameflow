package com.frameflow.app;

import android.content.ContentResolver;
import android.content.ContentValues;
import android.net.Uri;
import android.os.Build;
import android.provider.MediaStore;
import android.util.Base64;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.OutputStream;
import java.util.HashMap;
import java.util.Map;

@CapacitorPlugin(name = "MediaSaver")
public class MediaSaver extends Plugin {

    private static class Job {
        Uri uri;
        OutputStream out;
        long bytes;
    }

    private final Map<String, Job> jobs = new HashMap<>();

    @PluginMethod
    public void begin(PluginCall call) {
        String name = call.getString("name", "FRAMEFLOW.mp4");
        String mime = call.getString("mime", "video/mp4");
        String target = call.getString("target", "gallery");
        if (Build.VERSION.SDK_INT < 29) {
            call.reject("Android 10 se purane phone par ye save nahi chalta");
            return;
        }
        try {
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
            OutputStream out = r.openOutputStream(uri);
            if (out == null) {
                call.reject("file likhne ke liye nahi khuli");
                return;
            }
            Job j = new Job();
            j.uri = uri;
            j.out = out;
            String id = String.valueOf(System.nanoTime());
            jobs.put(id, j);
            JSObject ret = new JSObject();
            ret.put("id", id);
            call.resolve(ret);
        } catch (Exception e) {
            call.reject("Shuru nahi hua: " + e.getMessage());
        }
    }

    @PluginMethod
    public void append(PluginCall call) {
        String id = call.getString("id");
        String data = call.getString("data");
        Job j = id == null ? null : jobs.get(id);
        if (j == null || data == null) {
            call.reject("job nahi mila");
            return;
        }
        try {
            byte[] b = Base64.decode(data, Base64.DEFAULT);
            j.out.write(b);
            j.bytes += b.length;
            JSObject ret = new JSObject();
            ret.put("bytes", j.bytes);
            call.resolve(ret);
        } catch (Exception e) {
            call.reject("Likhne mein dikkat: " + e.getMessage());
        }
    }

    @PluginMethod
    public void finish(PluginCall call) {
        String id = call.getString("id");
        Job j = id == null ? null : jobs.remove(id);
        if (j == null) {
            call.reject("job nahi mila");
            return;
        }
        try {
            j.out.flush();
            j.out.close();
            ContentValues d = new ContentValues();
            d.put(MediaStore.MediaColumns.IS_PENDING, 0);
            getContext().getContentResolver().update(j.uri, d, null, null);
            JSObject ret = new JSObject();
            ret.put("uri", j.uri.toString());
            ret.put("bytes", j.bytes);
            call.resolve(ret);
        } catch (Exception e) {
            call.reject("Poora nahi hua: " + e.getMessage());
        }
    }

    @PluginMethod
    public void abort(PluginCall call) {
        String id = call.getString("id");
        Job j = id == null ? null : jobs.remove(id);
        if (j != null) {
            try {
                j.out.close();
            } catch (Exception e) {
            }
            try {
                getContext().getContentResolver().delete(j.uri, null, null);
            } catch (Exception e) {
            }
        }
        call.resolve();
    }
}

package com.frameflow.app;

import android.content.ContentResolver;
import android.content.ContentValues;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.provider.MediaStore;
import androidx.media3.common.C;
import androidx.media3.common.Effect;
import androidx.media3.common.MediaItem;
import androidx.media3.common.VideoFrameProcessingException;
import androidx.media3.common.audio.AudioProcessor;
import androidx.media3.common.audio.BaseAudioProcessor;
import androidx.media3.common.util.UnstableApi;
import androidx.media3.effect.BitmapOverlay;
import androidx.media3.effect.Crop;
import androidx.media3.effect.OverlayEffect;
import androidx.media3.effect.OverlaySettings;
import androidx.media3.effect.Presentation;
import androidx.media3.effect.TextureOverlay;
import androidx.media3.transformer.Composition;
import androidx.media3.transformer.DefaultEncoderFactory;
import androidx.media3.transformer.EditedMediaItem;
import androidx.media3.transformer.EditedMediaItemSequence;
import androidx.media3.transformer.Effects;
import androidx.media3.transformer.ExportException;
import androidx.media3.transformer.ExportResult;
import androidx.media3.transformer.ProgressHolder;
import androidx.media3.transformer.Transformer;
import androidx.media3.transformer.VideoEncoderSettings;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.common.collect.ImmutableList;
import java.io.File;
import java.io.FileInputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.ByteBuffer;
import java.util.ArrayList;
import java.util.List;
import org.json.JSONObject;

@UnstableApi
class FFVolumeProcessor extends BaseAudioProcessor {
    private final float gain;

    FFVolumeProcessor(float g) {
        gain = g;
    }

    @Override
    protected AudioProcessor.AudioFormat onConfigure(AudioProcessor.AudioFormat in)
            throws AudioProcessor.UnhandledAudioFormatException {
        if (in.encoding != C.ENCODING_PCM_16BIT) {
            throw new AudioProcessor.UnhandledAudioFormatException(in);
        }
        return in;
    }

    @Override
    public void queueInput(ByteBuffer input) {
        int size = input.remaining();
        ByteBuffer out = replaceOutputBuffer(size);
        while (input.remaining() >= 2) {
            int v = (int) (input.getShort() * gain);
            if (v > 32767) v = 32767;
            if (v < -32768) v = -32768;
            out.putShort((short) v);
        }
        out.flip();
    }
}

@UnstableApi
class FFStateOverlay extends BitmapOverlay {
    static class St {
        long sUs;
        long eUs;
        File f;
        float ax;
        float ay;
    }

    static volatile long lastPts = 0;

    private final List<St> sts;
    private int idx = -2;
    private Bitmap bmp;
    private final Bitmap empty = Bitmap.createBitmap(1, 1, Bitmap.Config.ARGB_8888);
    private OverlaySettings cur = new OverlaySettings.Builder().build();

    FFStateOverlay(List<St> s) {
        sts = s;
        bmp = empty;
    }

    private int find(long us) {
        int lo = 0;
        int hi = sts.size() - 1;
        int r = -1;
        while (lo <= hi) {
            int m = (lo + hi) >>> 1;
            if (sts.get(m).sUs <= us) {
                r = m;
                lo = m + 1;
            } else {
                hi = m - 1;
            }
        }
        if (r >= 0 && us >= sts.get(r).eUs) return -1;
        return r;
    }

    private void sync(long us) {
        if (us > lastPts) lastPts = us;
        int i = find(us);
        if (i == idx) return;
        idx = i;
        if (i < 0) {
            bmp = empty;
            cur = new OverlaySettings.Builder().build();
            return;
        }
        St s = sts.get(i);
        Bitmap b = BitmapFactory.decodeFile(s.f.getAbsolutePath());
        if (b == null) b = empty;
        bmp = b;
        cur = new OverlaySettings.Builder().setBackgroundFrameAnchor(s.ax, s.ay).build();
    }

    @Override
    public Bitmap getBitmap(long presentationTimeUs) throws VideoFrameProcessingException {
        sync(presentationTimeUs);
        return bmp;
    }

    @Override
    public OverlaySettings getOverlaySettings(long presentationTimeUs) {
        sync(presentationTimeUs);
        return cur;
    }
}

@CapacitorPlugin(name = "FastExport")
@androidx.annotation.OptIn(markerClass = UnstableApi.class)
public class FastExport extends Plugin {

    private volatile String state = "idle";
    private volatile String msg = "";
    private volatile String uriOut = "";
    private volatile int pct = 0;
    private volatile long totalUs = 0;
    private volatile long durMs = 0;
    private volatile long bytes = 0;
    private Transformer transformer;
    private File outFile;
    private String outName = "FRAMEFLOW.mp4";
    private final Handler ui = new Handler(Looper.getMainLooper());
    private Runnable poller;

    @PluginMethod
    public void status(PluginCall call) {
        JSObject r = new JSObject();
        r.put("state", state);
        r.put("p", pct);
        r.put("msg", msg);
        r.put("uri", uriOut);
        r.put("bytes", bytes);
        r.put("ms", durMs);
        call.resolve(r);
    }

    @PluginMethod
    public void cancel(final PluginCall call) {
        getBridge().executeOnMainThread(new Runnable() {
            @Override
            public void run() {
                try {
                    if (transformer != null) transformer.cancel();
                } catch (Exception e) {
                }
                transformer = null;
                if ("running".equals(state) || "saving".equals(state)) {
                    state = "cancelled";
                }
                if (outFile != null) outFile.delete();
                call.resolve();
            }
        });
    }

    @PluginMethod
    public void start(final PluginCall call) {
        getBridge().executeOnMainThread(new Runnable() {
            @Override
            public void run() {
                try {
                    doStart(call);
                } catch (Throwable e) {
                    state = "error";
                    msg = e.getMessage() == null ? e.toString() : e.getMessage();
                    call.reject(msg);
                }
            }
        });
    }

    private void doStart(final PluginCall call) throws Exception {
        if ("running".equals(state) || "saving".equals(state)) {
            throw new Exception("Pehla export abhi chal raha hai");
        }
        final int W = call.getInt("width", 1080);
        final int H = call.getInt("height", 1920);
        int bps = call.getInt("bitrate", 8000000);
        boolean cover = Boolean.TRUE.equals(call.getBoolean("cover", true));
        outName = call.getString("name", "FRAMEFLOW.mp4");
        JSArray items = call.getArray("items");
        JSObject music = call.getObject("music");
        if (items == null || items.length() == 0) throw new Exception("Koi clip nahi bheji gayi");

        File base = new File(getContext().getCacheDir(), "ffx");
        List<EditedMediaItem> list = new ArrayList<>();
        for (int i = 0; i < items.length(); i++) {
            JSONObject o = items.getJSONObject(i);
            String fn = o.getString("file");
            File f = new File(base, fn);
            if (!f.exists()) throw new Exception("clip file nahi mili: " + fn);
            List<Effect> fxl = new ArrayList<>();
            JSONObject cr = o.optJSONObject("crop");
            if (cr != null) {
                double l = cr.optDouble("l", 0);
                double t = cr.optDouble("t", 0);
                double r = cr.optDouble("r", 0);
                double b = cr.optDouble("b", 0);
                if (l > 0 || t > 0 || r > 0 || b > 0) {
                    fxl.add(new Crop(
                        (float) (-1 + 2 * l / 100.0),
                        (float) (1 - 2 * r / 100.0),
                        (float) (-1 + 2 * b / 100.0),
                        (float) (1 - 2 * t / 100.0)));
                }
            }
            fxl.add(Presentation.createForWidthAndHeight(
                W, H, cover ? Presentation.LAYOUT_SCALE_TO_FIT_WITH_CROP : Presentation.LAYOUT_SCALE_TO_FIT));
            Effects fx = new Effects(ImmutableList.<AudioProcessor>of(), ImmutableList.copyOf(fxl));
            String type = o.optString("type", "vid");
            if ("vid".equals(type)) {
                MediaItem.ClippingConfiguration.Builder cc = new MediaItem.ClippingConfiguration.Builder();
                long st = o.optLong("startMs", 0);
                long en = o.optLong("endMs", 0);
                cc.setStartPositionMs(st);
                if (en > 0) cc.setEndPositionMs(en);
                MediaItem mi = new MediaItem.Builder()
                    .setUri(Uri.fromFile(f))
                    .setClippingConfiguration(cc.build())
                    .build();
                list.add(new EditedMediaItem.Builder(mi).setEffects(fx).build());
            } else {
                long d = o.optLong("durMs", 3000);
                MediaItem mi = MediaItem.fromUri(Uri.fromFile(f));
                list.add(new EditedMediaItem.Builder(mi)
                    .setDurationUs(d * 1000L)
                    .setFrameRate(30)
                    .setEffects(fx)
                    .build());
            }
        }

        EditedMediaItemSequence.Builder sb = new EditedMediaItemSequence.Builder();
        for (EditedMediaItem e : list) sb.addItem(e);
        EditedMediaItemSequence videoSeq = sb.build();

        Composition.Builder cb;
        if (music != null && music.optString("file", "").length() > 0) {
            File mf = new File(base, music.getString("file"));
            if (!mf.exists()) throw new Exception("music file nahi mili");
            float vol = (float) music.optDouble("volume", 1.0);
            Effects afx = new Effects(
                ImmutableList.<AudioProcessor>of(new FFVolumeProcessor(vol)),
                ImmutableList.<Effect>of());
            EditedMediaItem ai = new EditedMediaItem.Builder(MediaItem.fromUri(Uri.fromFile(mf)))
                .setRemoveVideo(true)
                .setEffects(afx)
                .build();
            EditedMediaItemSequence.Builder ab = new EditedMediaItemSequence.Builder();
            ab.addItem(ai);
            ab.setIsLooping(true);
            cb = new Composition.Builder(videoSeq, ab.build());
        } else {
            cb = new Composition.Builder(videoSeq);
        }

        FFStateOverlay.lastPts = 0;
        totalUs = call.getData().optLong("totalMs", 0) * 1000L;
        JSArray ovs = call.getArray("overlays");
        List<FFStateOverlay.St> sts = new ArrayList<>();
        if (ovs != null) {
            for (int i = 0; i < ovs.length(); i++) {
                JSONObject o = ovs.getJSONObject(i);
                FFStateOverlay.St s = new FFStateOverlay.St();
                s.sUs = (long) o.getDouble("s") * 1000L;
                s.eUs = (long) o.getDouble("e") * 1000L;
                s.f = new File(base, o.getString("f"));
                s.ax = (float) o.optDouble("ax", 0);
                s.ay = (float) o.optDouble("ay", 0);
                if (s.f.exists()) sts.add(s);
            }
        }
        FFStateOverlay ov = new FFStateOverlay(sts);
        cb.setEffects(new Effects(
            ImmutableList.<AudioProcessor>of(),
            ImmutableList.<Effect>of(new OverlayEffect(ImmutableList.<TextureOverlay>of(ov)))));
        Composition comp = cb.build();

        outFile = new File(getContext().getCacheDir(), "ffx_out_" + System.currentTimeMillis() + ".mp4");
        final File outRef = outFile;
        DefaultEncoderFactory ef = new DefaultEncoderFactory.Builder(getContext())
            .setRequestedVideoEncoderSettings(new VideoEncoderSettings.Builder().setBitrate(bps).build())
            .build();

        state = "running";
        msg = "";
        pct = 0;
        durMs = 0;
        bytes = 0;
        uriOut = "";

        transformer = new Transformer.Builder(getContext())
            .setEncoderFactory(ef)
            .addListener(new Transformer.Listener() {
                @Override
                public void onCompleted(Composition composition, ExportResult exportResult) {
                    final long ms = exportResult.durationMs;
                    state = "saving";
                    pct = 100;
                    new Thread(new Runnable() {
                        @Override
                        public void run() {
                            try {
                                saveGallery(outRef);
                                durMs = ms;
                                state = "done";
                            } catch (Throwable e) {
                                msg = e.getMessage() == null ? e.toString() : e.getMessage();
                                state = "error";
                            }
                            outRef.delete();
                        }
                    }).start();
                }

                @Override
                public void onError(Composition composition, ExportResult exportResult, ExportException ex) {
                    msg = "Export fail: " + ex.getErrorCodeName() + " " + ex.getMessage();
                    state = "error";
                    outRef.delete();
                }
            })
            .build();
        transformer.start(comp, outRef.getAbsolutePath());

        poller = new Runnable() {
            @Override
            public void run() {
                if (transformer != null && "running".equals(state)) {
                    ProgressHolder h = new ProgressHolder();
                    int s = transformer.getProgress(h);
                    if (s == Transformer.PROGRESS_STATE_AVAILABLE) pct = h.progress;
                    if (totalUs > 0 && FFStateOverlay.lastPts > 0) {
                        int x = (int) Math.min(99, FFStateOverlay.lastPts * 100 / totalUs);
                        if (x > pct) pct = x;
                    }
                    ui.postDelayed(this, 300);
                }
            }
        };
        ui.post(poller);

        JSObject r = new JSObject();
        r.put("ok", true);
        call.resolve(r);
    }

    private void saveGallery(File src) throws Exception {
        if (Build.VERSION.SDK_INT < 29) {
            throw new Exception("Android 10 se purane phone par Gallery save nahi chalta");
        }
        ContentResolver r = getContext().getContentResolver();
        ContentValues v = new ContentValues();
        v.put(MediaStore.MediaColumns.DISPLAY_NAME, outName);
        v.put(MediaStore.MediaColumns.MIME_TYPE, "video/mp4");
        v.put(MediaStore.MediaColumns.RELATIVE_PATH, "Movies/FRAMEFLOW");
        v.put(MediaStore.MediaColumns.IS_PENDING, 1);
        Uri uri = r.insert(MediaStore.Video.Media.EXTERNAL_CONTENT_URI, v);
        if (uri == null) throw new Exception("Gallery mein jagah nahi bani");
        OutputStream out = r.openOutputStream(uri);
        if (out == null) throw new Exception("Gallery file nahi khuli");
        InputStream in = new FileInputStream(src);
        byte[] buf = new byte[65536];
        int n;
        long total = 0;
        while ((n = in.read(buf)) > 0) {
            out.write(buf, 0, n);
            total += n;
        }
        out.flush();
        out.close();
        in.close();
        ContentValues d = new ContentValues();
        d.put(MediaStore.MediaColumns.IS_PENDING, 0);
        r.update(uri, d, null, null);
        bytes = total;
        uriOut = uri.toString();
    }
}

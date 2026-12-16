package com.frameflow.app;

import android.content.ContentResolver;
import android.content.ContentValues;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.media.MediaCodec;
import android.media.MediaCodecInfo;
import android.media.MediaExtractor;
import android.media.MediaFormat;
import android.media.MediaMuxer;
import android.net.Uri;
import android.opengl.EGL14;
import android.opengl.EGLConfig;
import android.opengl.EGLContext;
import android.opengl.EGLDisplay;
import android.opengl.EGLExt;
import android.opengl.EGLSurface;
import android.opengl.GLES20;
import android.opengl.GLUtils;
import android.os.Build;
import android.os.Handler;
import android.os.HandlerThread;
import android.os.ParcelFileDescriptor;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.Surface;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.nio.FloatBuffer;

@CapacitorPlugin(name = "VideoExporter")
public class VideoExporter extends Plugin {

    private static final int SR = 44100;

    interface Job {
        void run() throws Exception;
    }

    private HandlerThread ht;
    private Handler hd;
    private MediaCodec venc, aenc;
    private MediaMuxer vmux, amux;
    private int vTrack = -1, aTrack = -1;
    private boolean vStarted, aStarted, hasAudio, active;
    private File vFile, aFile;
    private EGLDisplay eglDpy = EGL14.EGL_NO_DISPLAY;
    private EGLContext eglCtx = EGL14.EGL_NO_CONTEXT;
    private EGLSurface eglSurf = EGL14.EGL_NO_SURFACE;
    private Surface inSurf;
    private int prog, tex, aPos, aTex, uTex;
    private int W, H, fps;
    private long audioSamples, lastPtsUs, frames;
    private String outName = "FRAMEFLOW.mp4";
    private final MediaCodec.BufferInfo vInfo = new MediaCodec.BufferInfo();
    private final MediaCodec.BufferInfo aInfo = new MediaCodec.BufferInfo();
    private FloatBuffer vbuf, tbuf;

    private synchronized void ensureThread() {
        if (ht == null) {
            ht = new HandlerThread("ff-export");
            ht.start();
            hd = new Handler(ht.getLooper());
        }
    }

    private void post(final PluginCall call, final Job j) {
        ensureThread();
        hd.post(new Runnable() {
            @Override
            public void run() {
                try {
                    j.run();
                } catch (Throwable e) {
                    call.reject(e.getMessage() == null ? e.toString() : e.getMessage());
                }
            }
        });
    }

    /* ---------------- begin ---------------- */
    @PluginMethod
    public void begin(final PluginCall call) {
        post(call, new Job() {
            public void run() throws Exception {
                cleanup();
                W = call.getInt("width", 1080);
                H = call.getInt("height", 1920);
                fps = call.getInt("fps", 30);
                int br = call.getInt("bitrate", 8000000);
                hasAudio = Boolean.TRUE.equals(call.getBoolean("audio", false));
                outName = call.getString("name", "FRAMEFLOW.mp4");
                vFile = File.createTempFile("ffv", ".mp4", getContext().getCacheDir());
                aFile = File.createTempFile("ffa", ".mp4", getContext().getCacheDir());

                MediaFormat f = MediaFormat.createVideoFormat("video/avc", W, H);
                f.setInteger(MediaFormat.KEY_COLOR_FORMAT, MediaCodecInfo.CodecCapabilities.COLOR_FormatSurface);
                f.setInteger(MediaFormat.KEY_BIT_RATE, br);
                f.setInteger(MediaFormat.KEY_FRAME_RATE, fps);
                f.setInteger(MediaFormat.KEY_I_FRAME_INTERVAL, 1);
                try {
                    venc = MediaCodec.createEncoderByType("video/avc");
                    venc.configure(f, null, null, MediaCodec.CONFIGURE_FLAG_ENCODE);
                } catch (Exception e) {
                    throw new Exception("Is phone ka encoder " + W + "x" + H + " support nahi karta. Kam resolution chuno. (" + e.getMessage() + ")");
                }
                inSurf = venc.createInputSurface();
                venc.start();
                vmux = new MediaMuxer(vFile.getAbsolutePath(), MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4);
                initEgl(inSurf);

                if (hasAudio) {
                    MediaFormat af = MediaFormat.createAudioFormat("audio/mp4a-latm", SR, 2);
                    af.setInteger(MediaFormat.KEY_AAC_PROFILE, MediaCodecInfo.CodecProfileLevel.AACObjectLC);
                    af.setInteger(MediaFormat.KEY_BIT_RATE, 128000);
                    af.setInteger(MediaFormat.KEY_MAX_INPUT_SIZE, 65536);
                    aenc = MediaCodec.createEncoderByType("audio/mp4a-latm");
                    aenc.configure(af, null, null, MediaCodec.CONFIGURE_FLAG_ENCODE);
                    aenc.start();
                    amux = new MediaMuxer(aFile.getAbsolutePath(), MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4);
                }
                active = true;
                frames = 0;
                audioSamples = 0;
                lastPtsUs = 0;
                JSObject r = new JSObject();
                r.put("ok", true);
                call.resolve(r);
            }
        });
    }

    private void initEgl(Surface s) throws Exception {
        eglDpy = EGL14.eglGetDisplay(EGL14.EGL_DEFAULT_DISPLAY);
        if (eglDpy == EGL14.EGL_NO_DISPLAY) throw new Exception("EGL display nahi mila");
        int[] ver = new int[2];
        if (!EGL14.eglInitialize(eglDpy, ver, 0, ver, 1)) throw new Exception("EGL init nahi hua");
        int[] attr = {
            EGL14.EGL_RED_SIZE, 8,
            EGL14.EGL_GREEN_SIZE, 8,
            EGL14.EGL_BLUE_SIZE, 8,
            EGL14.EGL_ALPHA_SIZE, 8,
            EGL14.EGL_RENDERABLE_TYPE, EGL14.EGL_OPENGL_ES2_BIT,
            EGLExt.EGL_RECORDABLE_ANDROID, 1,
            EGL14.EGL_NONE
        };
        EGLConfig[] cfgs = new EGLConfig[1];
        int[] num = new int[1];
        if (!EGL14.eglChooseConfig(eglDpy, attr, 0, cfgs, 0, 1, num, 0) || num[0] < 1) throw new Exception("EGL config nahi mila");
        int[] ctxAttr = {EGL14.EGL_CONTEXT_CLIENT_VERSION, 2, EGL14.EGL_NONE};
        eglCtx = EGL14.eglCreateContext(eglDpy, cfgs[0], EGL14.EGL_NO_CONTEXT, ctxAttr, 0);
        int[] sAttr = {EGL14.EGL_NONE};
        eglSurf = EGL14.eglCreateWindowSurface(eglDpy, cfgs[0], s, sAttr, 0);
        if (!EGL14.eglMakeCurrent(eglDpy, eglSurf, eglSurf, eglCtx)) throw new Exception("EGL surface nahi bani");

        String vs = "attribute vec4 aPos;attribute vec2 aTex;varying vec2 vTex;void main(){gl_Position=aPos;vTex=aTex;}";
        String fs = "precision mediump float;varying vec2 vTex;uniform sampler2D uTex;void main(){gl_FragColor=texture2D(uTex,vTex);}";
        int v = shader(GLES20.GL_VERTEX_SHADER, vs);
        int f = shader(GLES20.GL_FRAGMENT_SHADER, fs);
        prog = GLES20.glCreateProgram();
        GLES20.glAttachShader(prog, v);
        GLES20.glAttachShader(prog, f);
        GLES20.glLinkProgram(prog);
        int[] ok = new int[1];
        GLES20.glGetProgramiv(prog, GLES20.GL_LINK_STATUS, ok, 0);
        if (ok[0] == 0) throw new Exception("GL program link nahi hua");
        aPos = GLES20.glGetAttribLocation(prog, "aPos");
        aTex = GLES20.glGetAttribLocation(prog, "aTex");
        uTex = GLES20.glGetUniformLocation(prog, "uTex");
        int[] t = new int[1];
        GLES20.glGenTextures(1, t, 0);
        tex = t[0];
        GLES20.glBindTexture(GLES20.GL_TEXTURE_2D, tex);
        GLES20.glTexParameteri(GLES20.GL_TEXTURE_2D, GLES20.GL_TEXTURE_MIN_FILTER, GLES20.GL_LINEAR);
        GLES20.glTexParameteri(GLES20.GL_TEXTURE_2D, GLES20.GL_TEXTURE_MAG_FILTER, GLES20.GL_LINEAR);
        GLES20.glTexParameteri(GLES20.GL_TEXTURE_2D, GLES20.GL_TEXTURE_WRAP_S, GLES20.GL_CLAMP_TO_EDGE);
        GLES20.glTexParameteri(GLES20.GL_TEXTURE_2D, GLES20.GL_TEXTURE_WRAP_T, GLES20.GL_CLAMP_TO_EDGE);
        float[] pos = {-1f, -1f, 1f, -1f, -1f, 1f, 1f, 1f};
        float[] tc = {0f, 1f, 1f, 1f, 0f, 0f, 1f, 0f};
        vbuf = ByteBuffer.allocateDirect(pos.length * 4).order(ByteOrder.nativeOrder()).asFloatBuffer();
        vbuf.put(pos).position(0);
        tbuf = ByteBuffer.allocateDirect(tc.length * 4).order(ByteOrder.nativeOrder()).asFloatBuffer();
        tbuf.put(tc).position(0);
    }

    private int shader(int type, String src) throws Exception {
        int s = GLES20.glCreateShader(type);
        GLES20.glShaderSource(s, src);
        GLES20.glCompileShader(s);
        int[] ok = new int[1];
        GLES20.glGetShaderiv(s, GLES20.GL_COMPILE_STATUS, ok, 0);
        if (ok[0] == 0) throw new Exception("GL shader compile nahi hua");
        return s;
    }

    /* ---------------- frame ---------------- */
    @PluginMethod
    public void frame(final PluginCall call) {
        post(call, new Job() {
            public void run() throws Exception {
                if (!active) throw new Exception("Export shuru nahi hua");
                String d = call.getString("data");
                int idx = call.getInt("index", 0);
                if (d == null) throw new Exception("frame data nahi mila");
                byte[] jb = Base64.decode(d, Base64.DEFAULT);
                BitmapFactory.Options o = new BitmapFactory.Options();
                o.inPreferredConfig = Bitmap.Config.ARGB_8888;
                Bitmap bm = BitmapFactory.decodeByteArray(jb, 0, jb.length, o);
                if (bm == null) throw new Exception("frame decode nahi hua");
                long pts = (long) idx * 1000000000L / fps;
                drawBitmap(bm, pts);
                bm.recycle();
                lastPtsUs = pts / 1000L;
                frames++;
                drainVideo(false);
                call.resolve();
            }
        });
    }

    private void drawBitmap(Bitmap b, long ptsNs) {
        GLES20.glBindTexture(GLES20.GL_TEXTURE_2D, tex);
        GLUtils.texImage2D(GLES20.GL_TEXTURE_2D, 0, b, 0);
        GLES20.glViewport(0, 0, W, H);
        GLES20.glClearColor(0f, 0f, 0f, 1f);
        GLES20.glClear(GLES20.GL_COLOR_BUFFER_BIT);
        GLES20.glUseProgram(prog);
        GLES20.glActiveTexture(GLES20.GL_TEXTURE0);
        GLES20.glUniform1i(uTex, 0);
        GLES20.glEnableVertexAttribArray(aPos);
        GLES20.glVertexAttribPointer(aPos, 2, GLES20.GL_FLOAT, false, 8, vbuf);
        GLES20.glEnableVertexAttribArray(aTex);
        GLES20.glVertexAttribPointer(aTex, 2, GLES20.GL_FLOAT, false, 8, tbuf);
        GLES20.glDrawArrays(GLES20.GL_TRIANGLE_STRIP, 0, 4);
        GLES20.glDisableVertexAttribArray(aPos);
        GLES20.glDisableVertexAttribArray(aTex);
        EGLExt.eglPresentationTimeANDROID(eglDpy, eglSurf, ptsNs);
        EGL14.eglSwapBuffers(eglDpy, eglSurf);
    }

    private void drainVideo(boolean eos) throws Exception {
        long deadline = System.currentTimeMillis() + 20000;
        while (true) {
            int idx = venc.dequeueOutputBuffer(vInfo, eos ? 20000 : 0);
            if (idx == MediaCodec.INFO_TRY_AGAIN_LATER) {
                if (!eos) return;
                if (System.currentTimeMillis() > deadline) throw new Exception("Video encoder band nahi hua");
                continue;
            }
            if (idx == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) {
                vTrack = vmux.addTrack(venc.getOutputFormat());
                vmux.start();
                vStarted = true;
                continue;
            }
            if (idx < 0) continue;
            ByteBuffer out = venc.getOutputBuffer(idx);
            if ((vInfo.flags & MediaCodec.BUFFER_FLAG_CODEC_CONFIG) != 0) vInfo.size = 0;
            if (vInfo.size > 0 && out != null && vStarted) {
                out.position(vInfo.offset);
                out.limit(vInfo.offset + vInfo.size);
                vmux.writeSampleData(vTrack, out, vInfo);
            }
            boolean end = (vInfo.flags & MediaCodec.BUFFER_FLAG_END_OF_STREAM) != 0;
            venc.releaseOutputBuffer(idx, false);
            if (end) return;
        }
    }

    /* ---------------- audio ---------------- */
    @PluginMethod
    public void audio(final PluginCall call) {
        post(call, new Job() {
            public void run() throws Exception {
                if (!active || aenc == null) throw new Exception("Audio encoder chalu nahi hai");
                String d = call.getString("data");
                if (d == null) throw new Exception("audio data nahi mila");
                byte[] pcm = Base64.decode(d, Base64.DEFAULT);
                int off = 0;
                int guard = 0;
                while (off < pcm.length) {
                    int ii = aenc.dequeueInputBuffer(10000);
                    if (ii < 0) {
                        drainAudio(false);
                        if (++guard > 3000) throw new Exception("Audio encoder atak gaya");
                        continue;
                    }
                    guard = 0;
                    ByteBuffer ib = aenc.getInputBuffer(ii);
                    ib.clear();
                    int n = Math.min(ib.remaining(), pcm.length - off);
                    n -= n % 4;
                    if (n <= 0) n = Math.min(4, pcm.length - off);
                    ib.put(pcm, off, n);
                    long pts = audioSamples * 1000000L / SR;
                    aenc.queueInputBuffer(ii, 0, n, pts, 0);
                    audioSamples += n / 4;
                    off += n;
                    drainAudio(false);
                }
                call.resolve();
            }
        });
    }

    private void drainAudio(boolean eos) throws Exception {
        long deadline = System.currentTimeMillis() + 20000;
        while (true) {
            int idx = aenc.dequeueOutputBuffer(aInfo, eos ? 20000 : 0);
            if (idx == MediaCodec.INFO_TRY_AGAIN_LATER) {
                if (!eos) return;
                if (System.currentTimeMillis() > deadline) throw new Exception("Audio encoder band nahi hua");
                continue;
            }
            if (idx == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) {
                aTrack = amux.addTrack(aenc.getOutputFormat());
                amux.start();
                aStarted = true;
                continue;
            }
            if (idx < 0) continue;
            ByteBuffer out = aenc.getOutputBuffer(idx);
            if ((aInfo.flags & MediaCodec.BUFFER_FLAG_CODEC_CONFIG) != 0) aInfo.size = 0;
            if (aInfo.size > 0 && out != null && aStarted) {
                out.position(aInfo.offset);
                out.limit(aInfo.offset + aInfo.size);
                amux.writeSampleData(aTrack, out, aInfo);
            }
            boolean end = (aInfo.flags & MediaCodec.BUFFER_FLAG_END_OF_STREAM) != 0;
            aenc.releaseOutputBuffer(idx, false);
            if (end) return;
        }
    }

    /* ---------------- finish ---------------- */
    @PluginMethod
    public void finish(final PluginCall call) {
        post(call, new Job() {
            public void run() throws Exception {
                if (!active) throw new Exception("Export shuru nahi hua");
                if (frames == 0) throw new Exception("Ek bhi frame nahi bheja gaya");
                venc.signalEndOfInputStream();
                drainVideo(true);
                if (!vStarted) throw new Exception("Video encoder ne kuch output nahi diya");
                vmux.stop();
                vmux.release();
                vmux = null;
                boolean audioOk = false;
                if (hasAudio && aenc != null) {
                    int tries = 0;
                    while (true) {
                        int ii = aenc.dequeueInputBuffer(20000);
                        if (ii >= 0) {
                            aenc.queueInputBuffer(ii, 0, 0, audioSamples * 1000000L / SR, MediaCodec.BUFFER_FLAG_END_OF_STREAM);
                            break;
                        }
                        drainAudio(false);
                        if (++tries > 500) throw new Exception("Audio ka aakhir band nahi hua");
                    }
                    drainAudio(true);
                    if (aStarted) {
                        amux.stop();
                        audioOk = true;
                    }
                    amux.release();
                    amux = null;
                }
                JSObject res = finalMux(audioOk);
                res.put("ms", frames * 1000L / fps);
                res.put("frames", frames);
                cleanup();
                call.resolve(res);
            }
        });
    }

    private JSObject finalMux(boolean audioOk) throws Exception {
        if (Build.VERSION.SDK_INT < 29) throw new Exception("Android 10 se purane phone par Gallery save nahi chalta");
        ContentResolver r = getContext().getContentResolver();
        ContentValues v = new ContentValues();
        v.put(MediaStore.MediaColumns.DISPLAY_NAME, outName);
        v.put(MediaStore.MediaColumns.MIME_TYPE, "video/mp4");
        v.put(MediaStore.MediaColumns.RELATIVE_PATH, "Movies/FRAMEFLOW");
        v.put(MediaStore.MediaColumns.IS_PENDING, 1);
        Uri uri = r.insert(MediaStore.Video.Media.EXTERNAL_CONTENT_URI, v);
        if (uri == null) throw new Exception("Gallery mein jagah nahi bani");
        ParcelFileDescriptor pfd = r.openFileDescriptor(uri, "rw");
        if (pfd == null) throw new Exception("Gallery file nahi khuli");
        MediaMuxer mux = new MediaMuxer(pfd.getFileDescriptor(), MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4);
        MediaExtractor ve = new MediaExtractor();
        MediaExtractor ae = null;
        try {
            ve.setDataSource(vFile.getAbsolutePath());
            ve.selectTrack(0);
            int vt = mux.addTrack(ve.getTrackFormat(0));
            int at = -1;
            if (audioOk) {
                ae = new MediaExtractor();
                ae.setDataSource(aFile.getAbsolutePath());
                ae.selectTrack(0);
                at = mux.addTrack(ae.getTrackFormat(0));
            }
            mux.start();
            ByteBuffer buf = ByteBuffer.allocate(8 * 1024 * 1024);
            MediaCodec.BufferInfo bi = new MediaCodec.BufferInfo();
            while (true) {
                long vtm = ve.getSampleTime();
                long atm = ae != null ? ae.getSampleTime() : -1;
                if (vtm < 0 && atm < 0) break;
                boolean useV = vtm >= 0 && (atm < 0 || vtm <= atm);
                MediaExtractor ex = useV ? ve : ae;
                buf.clear();
                int n = ex.readSampleData(buf, 0);
                if (n < 0) {
                    ex.advance();
                    continue;
                }
                bi.set(0, n, ex.getSampleTime(), ex.getSampleFlags());
                mux.writeSampleData(useV ? vt : at, buf, bi);
                ex.advance();
            }
            mux.stop();
        } finally {
            try {
                mux.release();
            } catch (Exception e) {
            }
            ve.release();
            if (ae != null) ae.release();
        }
        long size = pfd.getStatSize();
        pfd.close();
        ContentValues d = new ContentValues();
        d.put(MediaStore.MediaColumns.IS_PENDING, 0);
        r.update(uri, d, null, null);
        JSObject res = new JSObject();
        res.put("uri", uri.toString());
        res.put("bytes", size);
        res.put("audio", audioOk);
        return res;
    }

    /* ---------------- abort / cleanup ---------------- */
    @PluginMethod
    public void abort(final PluginCall call) {
        post(call, new Job() {
            public void run() throws Exception {
                cleanup();
                call.resolve();
            }
        });
    }

    private void cleanup() {
        active = false;
        try {
            if (venc != null) {
                try {
                    venc.stop();
                } catch (Exception e) {
                }
                venc.release();
            }
        } catch (Exception e) {
        }
        venc = null;
        try {
            if (aenc != null) {
                try {
                    aenc.stop();
                } catch (Exception e) {
                }
                aenc.release();
            }
        } catch (Exception e) {
        }
        aenc = null;
        try {
            if (vmux != null) {
                try {
                    if (vStarted) vmux.stop();
                } catch (Exception e) {
                }
                vmux.release();
            }
        } catch (Exception e) {
        }
        vmux = null;
        try {
            if (amux != null) {
                try {
                    if (aStarted) amux.stop();
                } catch (Exception e) {
                }
                amux.release();
            }
        } catch (Exception e) {
        }
        amux = null;
        try {
            if (eglDpy != EGL14.EGL_NO_DISPLAY) {
                EGL14.eglMakeCurrent(eglDpy, EGL14.EGL_NO_SURFACE, EGL14.EGL_NO_SURFACE, EGL14.EGL_NO_CONTEXT);
                if (eglSurf != EGL14.EGL_NO_SURFACE) EGL14.eglDestroySurface(eglDpy, eglSurf);
                if (eglCtx != EGL14.EGL_NO_CONTEXT) EGL14.eglDestroyContext(eglDpy, eglCtx);
                EGL14.eglTerminate(eglDpy);
            }
        } catch (Exception e) {
        }
        eglDpy = EGL14.EGL_NO_DISPLAY;
        eglCtx = EGL14.EGL_NO_CONTEXT;
        eglSurf = EGL14.EGL_NO_SURFACE;
        if (inSurf != null) {
            try {
                inSurf.release();
            } catch (Exception e) {
            }
            inSurf = null;
        }
        vStarted = false;
        aStarted = false;
        vTrack = -1;
        aTrack = -1;
        if (vFile != null) {
            vFile.delete();
            vFile = null;
        }
        if (aFile != null) {
            aFile.delete();
            aFile = null;
        }
    }
  }

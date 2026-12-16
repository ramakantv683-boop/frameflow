package com.frameflow.app;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(MediaSaver.class);
        registerPlugin(VideoExporter.class);
        super.onCreate(savedInstanceState);
    }
}

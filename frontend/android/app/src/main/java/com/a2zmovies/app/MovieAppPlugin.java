package com.a2zmovies.app;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name="MovieApp")
public class MovieAppPlugin extends Plugin {
    @PluginMethod public void orientation(PluginCall call){
        MainActivity activity = (MainActivity)getActivity();
        activity.runOnUiThread(()->{
            activity.playerMode(Boolean.TRUE.equals(call.getBoolean("landscape")),
                Boolean.TRUE.equals(call.getBoolean("movie")));
            call.resolve();
        });
    }
    @PluginMethod public void checkUpdates(PluginCall call){
        MainActivity activity = (MainActivity)getActivity();
        activity.runOnUiThread(()->{
            activity.updates.check(true);
            call.resolve();
        });
    }
}

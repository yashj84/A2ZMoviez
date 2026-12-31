package com.a2zmovies.app;

import com.getcapacitor.Plugin;
import com.getcapacitor.JSObject;
import java.net.URL;
import java.net.UnknownHostException;
import java.net.SocketTimeoutException;
import java.net.ConnectException;
import java.io.IOException;
import javax.net.ssl.HttpsURLConnection;
import javax.net.ssl.SSLException;
import java.util.concurrent.atomic.AtomicBoolean;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name="MovieApp")
public class MovieAppPlugin extends Plugin {
    private final AtomicBoolean probing = new AtomicBoolean(false);

    // Fixed public hosts, no credentials, redirects, cookies, media, or response bodies.
    // Default platform certificate and hostname verification remains enabled.
    private static String reachability(String address) {
        HttpsURLConnection connection = null;
        try {
            connection = (HttpsURLConnection)new URL(address).openConnection();
            connection.setConnectTimeout(5000);
            connection.setReadTimeout(5000);
            connection.setInstanceFollowRedirects(false);
            connection.setUseCaches(false);
            connection.setRequestMethod("HEAD");
            int status=connection.getResponseCode();
            return status>=100 && status<=599 ? "HTTP-"+status : "IO";
        } catch(UnknownHostException e){return "DNS";}
          catch(SSLException e){return "TLS";}
          catch(SocketTimeoutException e){return "TIMEOUT";}
          catch(ConnectException e){return "CONNECT";}
          catch(IOException | RuntimeException e){return "IO";}
        finally {if(connection!=null)connection.disconnect();}
    }
    @PluginMethod public void probeCatalog(PluginCall call) {
        if(!probing.compareAndSet(false,true)){call.reject("Probe in progress");return;}
        new Thread(()->{
            try {
                JSObject result=new JSObject();
                result.put("api",reachability("https://api.themoviedb.org/3/configuration"));
                result.put("images",reachability("https://image.tmdb.org/t/p/w342/"));
                call.resolve(result);
            } finally {probing.set(false);}
        },"catalog-diagnostics").start();
    }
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


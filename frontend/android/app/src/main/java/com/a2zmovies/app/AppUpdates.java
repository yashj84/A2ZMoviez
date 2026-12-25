package com.a2zmovies.app;

import android.app.AlertDialog;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.net.Uri;
import android.os.SystemClock;
import android.widget.Toast;
import androidx.lifecycle.Lifecycle;
import org.json.JSONArray;
import org.json.JSONObject;
import java.io.*;
import java.net.URL;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import javax.net.ssl.HttpsURLConnection;

final class AppUpdates {
    private final MainActivity app;
    private final ExecutorService worker=Executors.newSingleThreadExecutor();
    private long nextCheck;
    private boolean busy, manual;
    private AlertDialog dialog;
    private volatile boolean closed;
    AppUpdates(MainActivity activity){app=activity;}

    void close(){
        closed=true;
        worker.shutdownNow();
        if(dialog!=null)dialog.dismiss();
    }
    private boolean visible(){
        return !closed && !app.isFinishing() && !app.isDestroyed() &&
            app.getLifecycle().getCurrentState().isAtLeast(Lifecycle.State.STARTED);
    }
    void resume(){
        if(!app.watching() && SystemClock.elapsedRealtime()>=nextCheck)check(false);
    }
    private void message(String text){
        if(visible()) Toast.makeText(app,text,Toast.LENGTH_LONG).show();
    }
    private static HttpsURLConnection connect(String address) throws IOException {
        URL url=new URL(address);
        for(int i=0;i<5;i++){
            if(!ReleasePolicy.trusted(url))throw new IOException("Unexpected update host");
            HttpsURLConnection request=(HttpsURLConnection)url.openConnection();
            request.setRequestProperty("User-Agent","A2ZMoviez-Android");
            request.setRequestProperty("Accept-Encoding","identity");
            request.setInstanceFollowRedirects(false);
            request.setUseCaches(false);
            request.setConnectTimeout(12000);
            request.setReadTimeout(25000);
            int code=request.getResponseCode();
            if(code==200)return request;
            String location=request.getHeaderField("Location");
            request.disconnect();
            if(code==404)throw new FileNotFoundException();
            if(code<300 || code>=400 || location==null)throw new IOException("HTTP "+code);
            url=new URL(url,location);
        }
        throw new IOException("Too many redirects");
    }
    private JSONArray releases() throws Exception {
        HttpsURLConnection request=connect(ReleasePolicy.ENDPOINT);
        try(InputStream in=request.getInputStream();ByteArrayOutputStream bytes=new ByteArrayOutputStream()){
            byte[] chunk=new byte[8192];int n;
            while((n=in.read(chunk))!=-1){
                if(bytes.size()+n>1024*1024)throw new IOException();
                bytes.write(chunk,0,n);
            }
            return new JSONArray(bytes.toString("UTF-8"));
        }finally{request.disconnect();}
    }
    private PackageInfo installed() throws Exception {
        return app.getPackageManager().getPackageInfo(app.getPackageName(), 0);
    }
    void check(boolean user){
        if(busy){
            if(user){manual=true;message("Checking for updates…");}
            return;
        }
        if(closed || (dialog!=null && dialog.isShowing()))return;
        manual=user;
        if(user)message("Checking for updates…");
        nextCheck=SystemClock.elapsedRealtime()+6*60*60*1000L;
        busy=true;
        worker.execute(()->{
            try{
                String current=installed().versionName;
                JSONArray list=releases();
                String best=current;
                long bytes=0;
                for(int i=0;i<list.length();i++){
                    JSONObject release=list.optJSONObject(i);
                    if(release==null)continue;
                    String version=ReleasePolicy.stableVersion(release.optString("tag_name"),
                        release.optBoolean("draft",true),release.optBoolean("prerelease",false));
                    if(!ReleasePolicy.newer(version,best))continue;
                    JSONArray assets=release.optJSONArray("assets");
                    if(assets==null)continue;
                    for(int j=0;j<assets.length();j++){
                        JSONObject asset=assets.optJSONObject(j);
                        if(asset==null)continue;
                        long size=asset.optLong("size",-1);
                        if(!ReleasePolicy.matchesAsset(version,asset.optString("name"),size,
                                asset.optString("digest"),asset.optString("state"),
                                asset.optString("browser_download_url")))continue;
                        best=version;
                        bytes=size;
                        break;
                    }
                }
                if(bytes==0){finish("A2ZMoviez "+current+" · Up to date.");return;}
                final String selected=best;
                final long selectedSize=bytes;
                app.runOnUiThread(()->offer(current,selected,selectedSize));
            }catch(FileNotFoundException e){finish("No published update is available yet.");}
            catch(Exception e){finish("Couldn’t check for updates. Try again later.");}
        });
    }
    private void finish(String text){
        app.runOnUiThread(()->{busy=false;if(manual)message(text);});
    }
    private void offer(String current,String version,long size){
        busy=false;
        if(!visible() || app.watching()){nextCheck=0;return;}
        dialog=new AlertDialog.Builder(app).setTitle("A2ZMoviez update")
            .setMessage("Version "+version+" is available. You have "+current+".\n\n"+
                String.format(java.util.Locale.US,"Open the official GitHub release page (%.1f MB APK)?",size/1048576.0))
            .setNegativeButton("Later",null)
            .setPositiveButton("View release",(d,w)->app.getWindow().getDecorView().post(()->openRelease(version)))
            .show();
    }
    private void openRelease(String version){
        if(!visible() || !ReleasePolicy.valid(version))return;
        try {
            app.startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(ReleasePolicy.releasePage(version))));
        } catch(Exception e){message("Could not open the official release page.");}
    }
}

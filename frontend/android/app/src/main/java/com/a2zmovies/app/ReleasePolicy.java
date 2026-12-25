package com.a2zmovies.app;

import java.net.URL;
import java.util.Locale;

final class ReleasePolicy {
    static final String REPO = "yashj84/A2ZMoviez";
    static final String ENDPOINT = "https://api.github.com/repos/" + REPO + "/releases?per_page=30";
    static final int MAX_BYTES = 150 * 1024 * 1024;
    static boolean valid(String version) {
        return version != null && version.matches("(0|[1-9][0-9]{0,7})(\\.(0|[1-9][0-9]{0,7})){2}");
    }
    static boolean newer(String candidate,String installed) {
        if (!valid(candidate) || !valid(installed)) return false;
        String[] a=candidate.split("\\."), b=installed.split("\\.");
        for(int i=0;i<3;i++){
            int d=Integer.parseInt(a[i])-Integer.parseInt(b[i]);
            if(d!=0) return d>0;
        }
        return false;
    }
    static String stableVersion(String tag,boolean draft,boolean prerelease) {
        if (draft || prerelease || tag==null || !tag.startsWith("v")) return null;
        String version=tag.substring(1);
        return valid(version)?version:null;
    }
    static String asset(String version){return "A2ZMoviez-"+version+".apk";}
    static boolean matchesAsset(String version,String name,long size,String digest,String state,String url){
        return valid(version) && asset(version).equals(name) && size>0 && size<=MAX_BYTES
            && "uploaded".equals(state) && digest!=null && digest.matches("sha256:[0-9a-f]{64}")
            && ("https://github.com/"+REPO+"/releases/download/v"+version+"/"+asset(version)).equals(url);
    }
    static String releasePage(String version){
        if(!valid(version))throw new IllegalArgumentException();
        return "https://github.com/"+REPO+"/releases/tag/v"+version;
    }
    static boolean trusted(URL url){
        String host=url.getHost().toLowerCase(Locale.ROOT);
        return url.getProtocol().equals("https") && url.getUserInfo()==null &&
            (url.getPort()==-1 || url.getPort()==443) &&
            host.equals("api.github.com");
    }
}

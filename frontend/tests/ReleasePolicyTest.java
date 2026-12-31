package com.a2zmovies.app;

import java.net.URL;

public class ReleasePolicyTest {
    public static void main(String[] args) throws Exception {
        assert ReleasePolicy.newer("1.3.1", "1.3.0");
        assert ReleasePolicy.newer("1.10.0", "1.9.9");
        assert ReleasePolicy.newer("2.0.0", "1.9.9");
        for (String value: new String[]{"1.3.0","1.2.9","1.4","1.4.0-rc1","1.4.0/../../bad","999999999.1.1","1.x.3","01.0.0",""}) {
            assert !ReleasePolicy.newer(value, "1.3.0"):value;
        }
        assert ReleasePolicy.releasePage("1.3.2").equals("https://github.com/yashj84/A2ZMoviez/releases/tag/v1.3.2");
        assert ReleasePolicy.trusted(new URL(ReleasePolicy.ENDPOINT));
        assert !ReleasePolicy.trusted(new URL("https://release-assets.githubusercontent.com/asset"));
        for (String url:new String[]{"http://github.com/a","https://github.com.fake.example/file","https://bad@github.com/file","https://github.com:8000/file","https://example.com"}) {
            assert !ReleasePolicy.trusted(new URL(url)):url;
        }
        assert "1.4.0".equals(ReleasePolicy.stableVersion("v1.4.0",false,false));
        assert ReleasePolicy.stableVersion("v1.4.0",true,false)==null;
        assert ReleasePolicy.stableVersion("v1.4.0",false,true)==null;
        for (String tag : new String[]{"v1.4.1-preview","v1.4.1-beta","1.4.1","v../1.4.1","v","v1.4.1/"})
            assert ReleasePolicy.stableVersion(tag,false,false)==null;
        String apk="A2ZMoviez-1.4.0.apk";
        String url="https://github.com/yashj84/A2ZMoviez/releases/download/v1.4.0/"+apk;
        String digest="sha256:"+"a".repeat(64);
        assert ReleasePolicy.matchesAsset("1.4.0",apk,123,digest,"uploaded",url);
        assert !ReleasePolicy.matchesAsset("1.4.0",apk,0,digest,"uploaded",url);
        assert !ReleasePolicy.matchesAsset("1.4.0",apk,123,"","uploaded",url);
        assert !ReleasePolicy.matchesAsset("1.4.0",apk,123,digest,"uploaded",url.replace("github.com","example.org"));
        assert !ReleasePolicy.matchesAsset("1.4.0",apk,123,digest,"new",url);
        assert !ReleasePolicy.matchesAsset("1.4.0","A2ZMoviez-v1.4.0.apk",123,digest,"uploaded",url);
        assert ReleasePolicy.newer("1.4.1","1.4.0");
        String next="A2ZMoviez-1.4.1.apk";
        assert ReleasePolicy.matchesAsset("1.4.1",next,123,digest,"uploaded","https://github.com/yashj84/A2ZMoviez/releases/download/v1.4.1/"+next);
        assert ReleasePolicy.newer("1.4.2","1.4.1");
        assert ReleasePolicy.matchesAsset("1.4.2","A2ZMoviez-1.4.2.apk",123,digest,"uploaded","https://github.com/yashj84/A2ZMoviez/releases/download/v1.4.2/A2ZMoviez-1.4.2.apk");
        System.out.println("Version ordering, asset naming and redirect validation passed.");
    }
}


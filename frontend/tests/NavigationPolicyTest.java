package com.a2zmovies.app;

public class NavigationPolicyTest {
    public static void main(String[] args) {
        assert NavigationPolicy.allows("https://localhost/movie/42",true);
        assert !NavigationPolicy.allows("https://localhost/movie/42",false);
        assert NavigationPolicy.allows("https://player.cinezo.live/movie/42",false);
        assert NavigationPolicy.allows("about:blank",false);
        assert !NavigationPolicy.allows("https://player.cinezo.live/movie/42",true);
        for (String value:new String[]{"https://ads.example/popup",
               "https://vidsrc.sh/", "https://vidfast.vc/", "https://player.vidfast.vc/",
               "https://vidspark.to/", "https://vidlink.pro/", "https://vidly.pro/",
               "https://vaplayer.ru/", "https://vidbolt.xyz/","https://player.cinezo.live.example/",
               "https://player.cinezo.live@attacker.example/","https://guest@player.cinezo.live/",
               "https://localhost:3000/","http://player.cinezo.live/","https://player.cinezo.live:8443/",
               "file:///sdcard/test","javascript:void(0)","data:text/html,test",
               "market://details","intent://ad","https://player.cinezo.live/app%2EApK?ad=1",
               "https://player.cinezo.live/a.zip","https://localhost.attacker.example/","malformed url"}) {
            assert !NavigationPolicy.allows(value,false):value;
            assert !NavigationPolicy.allows(value,true):value;
        }
        for (String provider:args)assert NavigationPolicy.allows(provider,false):provider;
        System.out.println("Navigation rules passed for "+args.length+" movie/TV URLs plus block cases");
    }
}

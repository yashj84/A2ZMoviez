package com.a2zmovies.app;

import java.net.URI;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Locale;
import java.util.Set;

final class NavigationPolicy {
    private static final Set<String> EMBEDS = new HashSet<>(Arrays.asList(
        "player.cinezo.live", "cinesrc.st", "flaxmovies.xyz", "player.vidzee.wtf"
    ));
    static boolean allows(String address, boolean main) {
        if (address == null || address.isEmpty()) return false;
        if (!main && "about:blank".equals(address)) return true;
        try {
            URI uri = URI.create(address);
            if (!"https".equalsIgnoreCase(uri.getScheme()) || uri.getHost()==null ||
                    uri.getRawUserInfo()!=null || (uri.getPort()!=-1 && uri.getPort()!=443)) return false;
            String host = uri.getHost().toLowerCase(Locale.ROOT);
            if (main) return "localhost".equals(host);
            String path = uri.getPath().toLowerCase(Locale.ROOT);
            return EMBEDS.contains(host) && !path.matches(".*[.](apk|apks|xapk|aab|exe|msi|zip)(/.*)?$");
        } catch (IllegalArgumentException invalid) {
            return false;
        }
    }
}

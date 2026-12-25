package com.a2zmovies.app;

final class MovieTaps {
    private final int slop, radius, timeout;
    private long downTime, previousUp;
    private float startX, startY, previousX, previousY;
    private boolean tracking, pending, second;

    MovieTaps(int slop, int radius, int timeout) {
        this.slop = slop;
        this.radius = radius;
        this.timeout = timeout;
    }

    void reset() { tracking = pending = second = false; }

    void down(long time, float x, float y) {
        second = pending && time >= previousUp && time - previousUp <= timeout
            && near(x - previousX, y - previousY, radius);
        pending = false;
        tracking = true;
        downTime = time;
        startX = x;
        startY = y;
    }

    private static boolean near(float dx, float dy, int limit) {
        return dx * dx + dy * dy <= (float) limit * limit;
    }

    void move(float x, float y) {
        if (tracking && !near(x - startX, y - startY, slop)) reset();
    }

    boolean up(long time, float x, float y) {
        move(x, y);
        if (!tracking || time < downTime || time - downTime > timeout) {
            reset();
            return false;
        }
        tracking = false;
        if (second) {
            reset();
            return true;
        }
        previousUp = time;
        previousX = startX;
        previousY = startY;
        pending = true;
        return false;
    }
}

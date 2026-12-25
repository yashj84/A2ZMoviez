package com.a2zmovies.app;
public class MovieTapsTest {
    static boolean tap(MovieTaps g,long t,float x){
        g.down(t,x,100);
        return g.up(t+50,x+2,102);
    }
    public static void main(String[] args){
        MovieTaps g = new MovieTaps(10,75,300);
        assert !tap(g,0,100) && tap(g,160,115);
        assert !tap(g,300,100);
        assert !tap(g,800,100);
        assert !tap(g,930,300);
        g.down(1050,300,100);
        g.move(315,100);
        assert !g.up(1080,300,100);
        assert !tap(g,1150,300);
        g.reset();
        assert !tap(g,1300,300);
        g.down(1450,300,100);
        assert !g.up(2000,300,100);
        assert !tap(g,2110,300);
        g.down(2220,300,100);
        g.reset();
        assert !g.up(2250,300,100);
        assert !tap(g,2400,300) && tap(g,2550,304);
        System.out.println("Double tap, slow taps, drag, distance, long press and cancellation passed.");
    }
}

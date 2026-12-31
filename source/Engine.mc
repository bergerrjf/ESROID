import Toybox.Math;
class Watts {
    var lap, ln, ride, rn;
    var ring as Toybox.Lang.Array;
    var pos,count,sum30,fourth,windows,np;
    function initialize() {
        ring=new [30];
        ride=0.0d; rn=0;
        resetLap();
    }
    function gap() {
        pos=0; count=0; sum30=0.0d;
    }
    // Both displayed statistics belong to the current lap. No rolling
    // window or fourth-power accumulator may cross a lap boundary.
    function resetLap() {
        lap=0.0d; ln=0;
        windows=0; fourth=0.0d; np=null;
        gap();
    }
    function add(w) { 
        lap+=w; ln++; ride+=w; rn++;
        // Lap NP uses complete 30-s windows. A gap breaks only the current window.
        if (count==30) { sum30-=ring[pos]; } else { count++; }
        ring[pos]=w;
        sum30+=w;
        pos=(pos+1)%30;
        if (count==30) {
            var m=sum30/30.0d;
            fourth+=m*m*m*m;
            windows++;
            np=Math.sqrt(Math.sqrt(fourth/windows));
        }
    }
    function avgRide() { return rn>0 ? ride/rn : null; }
    function avgLap() { return ln>0 ? lap/ln : null; }
    function correct(p, cfg as Toybox.Lang.Array) {
        if (p == null) { return null; }
        if (p <= 0) { return 0.0; }
        if (cfg[3] == 0) { return p * 1.0; }
        var result = p * (cfg[0] / 1000.0 + p * (cfg[2] / 1000000.0)) + cfg[1] / 100.0;
        return result > 0 ? result : 0.0;
    }
}

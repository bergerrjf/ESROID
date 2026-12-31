// ESROID-06 [{"name":"Schwelle","repeat":false,"watts":[200,300,160,300,160,200]},{"name":"Wechsel","repeat":true,"watts":[295,160]},{"name":"VO2max","repeat":false,"watts":[200,360,180,360,180,360,180,360,200]},{"name":"Gaisberg","repeat":false,"watts":[220,320,200]},{"name":"Z2","repeat":false,"watts":[220]},{"name":"Steps","repeat":false,"watts":[100,110,120,130,140,150,160,170,180,190,200,210,220,230,240,250,260,270,280,290,300,310,320,330,340,350,360,370,380,390,400]}]
// Built-in target sequences; Manual mode is built into the app.
module EsroidPrograms {
    function count() { return 6; }
    function defaultIndex() { return 5; }
    function label(index) {
        if (index == 0) { return "Schwelle"; }
        if (index == 1) { return "Wechsel"; }
        if (index == 2) { return "VO2max"; }
        if (index == 3) { return "Gaisberg"; }
        if (index == 4) { return "Z2"; }
        if (index == 5) { return "Steps"; }
        return "";
    }
    function cycles(index) {
        if (index == 0) { return false; }
        if (index == 1) { return true; }
        if (index == 2) { return false; }
        if (index == 3) { return false; }
        if (index == 4) { return false; }
        if (index == 5) { return false; }
        return false;
    }
    function steps(index) as Toybox.Lang.Array {
        if (index == 0) { return [200, 300, 160, 300, 160, 200]; }
        if (index == 1) { return [295, 160]; }
        if (index == 2) { return [200, 360, 180, 360, 180, 360, 180, 360, 200]; }
        if (index == 3) { return [220, 320, 200]; }
        if (index == 4) { return [220]; }
        if (index == 5) { return [100, 110, 120, 130, 140, 150, 160, 170, 180, 190, 200, 210, 220, 230, 240, 250, 260, 270, 280, 290, 300, 310, 320, 330, 340, 350, 360, 370, 380, 390, 400]; }
        return [];
    }
}

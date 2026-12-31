import Toybox.Application;
import Toybox.Application.Storage;
import Toybox.Activity;
import Toybox.System;

import Toybox.WatchUi;
import Toybox.Graphics;
import Toybox.Math;

// Device screen size, not data-field slot width, chooses the layout/font scale.
var displayScaleCache=null;
function displayScale() {
    if (displayScaleCache==null) { displayScaleCache=System.getDeviceSettings().screenWidth>=400 ? 2 : 1; }
    return displayScaleCache;
}
function defaults() as Toybox.Lang.Array { return [1000,0,0,0]; }
// Stable Garmin activity-profile ID, not its editable display name.
// Missing profile information must never enable a saved meter correction.
function activeProfile() as Toybox.Lang.Array {
    try {
        var p=Activity.getProfileInfo();
        if (p!=null && p.uniqueIdentifier!=null) {
            var name=p.name==null?"Unnamed profile":p.name;
            return ["calP1_"+p.uniqueIdentifier.toString(),name];
        }
    } catch (ex) {}
    return [null,"Profile unavailable"];
}
function profileLabel() { return activeProfile()[1]; }
function profileCalibration(key) as Toybox.Lang.Array {
    var d=defaults();
    if (key!=null) {
        try {
            var c=Storage.getValue(key);
            if (c instanceof Toybox.Lang.Array && c.size()==4) {
                var low=[700,-3000,-150,0];
                var high=[1200,3000,150,1];
                var valid=true;
                for (var i=0;i<4;i++) {
                    if (!(c[i] instanceof Toybox.Lang.Number) || c[i]<low[i] || c[i]>high[i]) { valid=false; }
                }
                if (valid) { return [c[0],c[1],c[2],c[3]]; }
            }
        } catch (ex) {}
    }
    return [d[0],d[1],d[2],d[3]];
}
function saveProfileCalibration(key,cfg as Toybox.Lang.Array) {
    var current=activeProfile()[0];
    if (key==null || current==null || !key.equals(current)) { return false; }
    try {
        Storage.setValue(key,[cfg[0],cfg[1],cfg[2],cfg[3]]);
        return true;
    } catch (ex) { return false; }
}
function storedConfig() as Toybox.Lang.Array {
    return profileCalibration(activeProfile()[0]);
}
// Separate app ID; style preference is independent of the ride calibration snapshot.
var courierPreference = null;
function classicDisplay() {
    if (courierPreference==null) {
        courierPreference=Storage.getValue("courier08")==1;
    }
    return courierPreference;
}
function setClassicDisplay(enabled) {
    Storage.setValue("courier08",enabled?1:0);
    courierPreference=enabled;
}
class SpiderApp extends Application.AppBase {
    function initialize() { AppBase.initialize(); }
    function getInitialView() { return [new Panel()]; }
    function getSettingsView() {
        return [new SettingsHome(),new OpenSettings()];
    }
}

function gaugeTarget() { return currentPlan().target(); }
function manualTarget() {
    var v=Storage.getValue("aim") as Toybox.Lang.Number or Null;
    if (v==null || v<50 || v>1000) { return 300; }
    return v;
}
class Panel extends WatchUi.DataField {
    var cfg as Toybox.Lang.Array;
    var face;
    var timer, lapStart, hr, smooth, lastTime, e, started;
    function initialize() {
        DataField.initialize();
        face=new GaugeFace();
        cfg=defaults();
        onTimerReset();
    }
    function onTimerReset() {
        cfg=storedConfig();
        e=new Watts();
        currentPlan().restart();
        started=false;
        timer=0; lapStart=0; lastTime=null; hr=null; smooth=null;
    }
    function onTimerLap() { e.resetLap(); lapStart=timer; currentPlan().advance(); }
    function onTimerPause() { smooth=null; e.gap(); }
    function onTimerStop() { smooth=null; e.gap(); }
    function compute(info) {
        if (info.timerTime!=null) { timer=info.timerTime; }
        hr=info.currentHeartRate;
        if (info.timerState!=Activity.TIMER_STATE_ON) { smooth=null; return; }
        var t=info.timerTime;
        if (t!=null && lastTime!=null) {
            if (t==lastTime) { if (info.currentPower==null) { smooth=null; e.gap(); } return; }
            if (t-lastTime>1600) { e.gap(); smooth=null; }
        }
        lastTime=t;
        if (!started) { cfg=storedConfig(); }
        var power=e.correct(info.currentPower,cfg);
        if (power!=null) { started=true; e.add(power); } else { e.gap(); }
        smooth=damped(smooth,power);
    }
    function damped(old,v) {
        if (v==null || old==null) { return v; }
        return old+0.28346869*(v-old);
    }
    function onUpdate(dc) {
        if (!started) { cfg=storedConfig(); }
        face.useCourier=classicDisplay();
        face.courierScale=displayScale();
        var w=dc.getWidth();
        var h=dc.getHeight();
        var bg=getBackgroundColor();
        var fg=bg==Graphics.COLOR_BLACK ? Graphics.COLOR_WHITE : Graphics.COLOR_BLACK;
        dc.setColor(fg,bg);
        dc.clear();
        dc.setColor(fg,Graphics.COLOR_TRANSPARENT);
        if (w>=190*face.courierScale && h>=210*face.courierScale) {
            if (face.useCourier) {
                face.classicGauge(dc,w,h,fg,face.clock(timer-lapStart),gaugeTarget(),smooth,hr,e.avgLap(),cfg[3]==1?"CORR W":"POWER W");
            } else {
                face.gauge(dc,w,h,fg,face.clock(timer-lapStart),gaugeTarget(),smooth,hr,e.avgLap(),cfg[3]==1?"CORR W":"POWER W",e.np,currentPlan().nextValue());
            }
        } else {
            face.box(dc,0,0,w,h,cfg[3]==1?"CORR W":"POWER W",face.num(smooth));
        }
    }
}

class GaugeFace {
    function num(v) {
        return v==null ? "--" : Math.round(v).toNumber().toString();
    }
    function clock(ms) {
        var sec=ms/1000;
        var mm=(sec/60)%60;
        var ss=(sec%60).format("%02d");
        if (sec>=3600) { return (sec/3600).toString()+":"+mm.format("%02d")+":"+ss; }
        return mm.toString()+":"+ss;
    }
    var numbers = [Graphics.FONT_NUMBER_HOT,Graphics.FONT_NUMBER_MEDIUM,
        Graphics.FONT_NUMBER_MILD,Graphics.FONT_LARGE,Graphics.FONT_MEDIUM,
        Graphics.FONT_SMALL,Graphics.FONT_TINY,Graphics.FONT_XTINY];
    var headings = [Graphics.FONT_MEDIUM,Graphics.FONT_SMALL,
        Graphics.FONT_TINY,Graphics.FONT_XTINY];
    var useCourier=false;
    // Load only fonts that fit their slot, then reuse the resources.
    var courierScale=1;
    var courierDigits=[Rez.Fonts.C64,Rez.Fonts.C48,Rez.Fonts.C36,Rez.Fonts.C26,Rez.Fonts.C21,Rez.Fonts.C17];
    var courierDigitWidths=[49,38,29,21,17,14];
    var courierDigitHeights=[64,48,36,26,21,17];
    var digitCache=[null,null,null,null,null,null];
    var courierLabels=[Rez.Fonts.L26,Rez.Fonts.L21,Rez.Fonts.L16,Rez.Fonts.L14,Rez.Fonts.L12,Rez.Fonts.N12];
    var courierLabelWidths=[21,17,13,11,9,7];
    var courierLabelHeights=[26,21,16,14,12,12];
    var labelCache=[null,null,null,null,null,null];
    function classicFont(dc,kind,w,h,s) {
        var numeric=kind==1 || kind==3 || kind==4;
        if (kind==3 && h>36*courierScale) { h=36*courierScale; }
        if (numeric && kind!=4 && s=="--" && h>26*courierScale) { h=26*courierScale; }
        var ids=(numeric?courierDigits:courierLabels) as Toybox.Lang.Array;
        var widths=(numeric?courierDigitWidths:courierLabelWidths) as Toybox.Lang.Array;
        var heights=(numeric?courierDigitHeights:courierLabelHeights) as Toybox.Lang.Array;
        var cache=(numeric?digitCache:labelCache) as Toybox.Lang.Array;
        // The narrow mixed-letter/digit NEXT slot needs the compact derived font.
        var first=kind==2?5:0;
        for (var i=first;i<ids.size();i++) {
            if (h>=heights[i]*courierScale && w>=widths[i]*courierScale*s.length()) {
                if (cache[i]==null) { cache[i]=WatchUi.loadResource(ids[i]); }
                var f=cache[i];
                if (dc.getFontHeight(f)<=h && dc.getTextWidthInPixels(s,f)<=w) { return f; }
            }
        }
        // Only unusually narrow data fields may need a native fallback.
        return null;
    }
    function selectFont(dc,choices,kind,w,h,s) {
        if (useCourier) {
            var f=classicFont(dc,kind,w,h,s);
            if (f!=null) { return f; }
        }
        return fitFont(dc,choices,w,h,s);
    }
    function fitFont(dc,choices as Toybox.Lang.Array,w,h,s) {
        for (var i=0;i<choices.size();i++) {
            var f=choices[i];
            if (dc.getFontHeight(f)<=h && dc.getTextWidthInPixels(s,f)<=w) { return f; }
        }
        return Graphics.FONT_XTINY;
    }
    function box(dc,x,y,w,h,title,s) {
        var mid=x+w/2;
        var align=Graphics.TEXT_JUSTIFY_CENTER|Graphics.TEXT_JUSTIFY_VCENTER;
        var label=selectFont(dc,headings,0,w-6,h/3,title);
        var lh=dc.getFontHeight(label);
        var f=selectFont(dc,s=="--" ? headings : numbers,1,w-6,h-lh-4,s);
        var fh=dc.getFontHeight(f);
        var top=y+(h-lh-fh-2)/2;
        dc.drawText(mid,top+lh/2,label,title,align);
        dc.drawText(mid,top+lh+2+fh/2,f,s,align);
    }
    function pair(dc,y,h,left,a,right,b) {
        var w=dc.getWidth();
        if (y>0) { dc.drawLine(0,y,w-1,y); }
        dc.drawLine(w/2,y,w/2,y+h-1);
        box(dc,0,y,w/2,h,left,a);
        box(dc,w/2,y,w/2,h,right,b);
    }
    // Original Spider Gauge 0.1–0.3 body, with the original Courier resource
    // sizes and integer row proportions. Only the missing-data frame is new.
    function classicBox(dc,x,y,w,h,title,s) {
        var mid=x+w/2;
        var limit=h>=100*courierScale?26*courierScale:(h>=73*courierScale?21*courierScale:16*courierScale);
        var label=selectFont(dc,headings,0,w-4,limit,title);
        var lh=dc.getFontHeight(label);
        var f=selectFont(dc,numbers,4,w-4,h-lh-4,s);
        var fh=dc.getFontHeight(f);
        var top=y+(h-lh-fh-2)/2;
        var align=Graphics.TEXT_JUSTIFY_CENTER|Graphics.TEXT_JUSTIFY_VCENTER;
        dc.drawText(mid,top+lh/2,label,title,align);
        dc.drawText(mid,top+lh+2+fh/2,f,s,align);
    }
    function classicPair(dc,y,h,left,a,right,b) {
        var w=dc.getWidth();
        if (y>0) { dc.drawLine(0,y,w-1,y); }
        dc.drawLine(w/2,y,w/2,y+h-1);
        classicBox(dc,0,y,w/2,h,left,a);
        classicBox(dc,w/2,y,w/2,h,right,b);
    }
    function classicGauge(dc,w,h,fg,lapClock,aim,smooth,hr,lap,title) {
        var top=h*33/100;
        var bottom=h*56/100;
        var split=h*78/100;
        var k=w>=380?2:1;
        var width=w-16*k;
        var mid=w/2;
        var colors=[0x6600CC,0x3333FF,0x0099FF,0x00CCCC,0x00CC66,0x00CC00,0x66CC00,0xFFFF00,0xFF9900,0xFF6600,0xFF0000];
        dc.setColor(fg,Graphics.COLOR_TRANSPARENT);
        classicBox(dc,0,0,w,top,title,num(smooth));
        for (var i=0;i<11;i++) {
            var a=8*k+width*i/11;
            var b=8*k+width*(i+1)/11;
            dc.setColor(colors[i],Graphics.COLOR_TRANSPARENT);
            dc.fillRectangle(a,top+9*k,b-a,bottom-top-18*k);
        }
        dc.setColor(Graphics.COLOR_BLACK,Graphics.COLOR_TRANSPARENT);
        dc.fillRectangle(mid-k,top+9*k,3*k,8*k);
        dc.fillRectangle(mid-k,bottom-17*k,3*k,8*k);
        if (smooth!=null) {
            var delta=(smooth-aim)/60.0;
            if (delta>1) { delta=1; }
            if (delta< -1) { delta= -1; }
            var x=mid+Math.round(delta*(width/2-3*k)).toNumber();
            dc.setColor(Graphics.COLOR_WHITE,Graphics.COLOR_TRANSPARENT);
            dc.fillRectangle(x-6*k,top+3*k,13*k,bottom-top-6*k);
            dc.setColor(Graphics.COLOR_BLACK,Graphics.COLOR_TRANSPARENT);
            dc.fillRectangle(x-4*k,top+3*k,9*k,bottom-top-6*k);
        } else {
            var needleTop=top+3*k;
            var needleHeight=bottom-top-6*k;
            dc.setColor(Graphics.COLOR_WHITE,Graphics.COLOR_TRANSPARENT);
            dc.drawRectangle(mid-6*k,needleTop,13*k,needleHeight);
            dc.drawRectangle(mid-5*k,needleTop+k,11*k,needleHeight-2*k);
            dc.setColor(Graphics.COLOR_BLACK,Graphics.COLOR_TRANSPARENT);
            dc.drawRectangle(mid-4*k,needleTop+2*k,9*k,needleHeight-4*k);
        }
        dc.setColor(fg,Graphics.COLOR_TRANSPARENT);
        classicPair(dc,bottom,split-bottom,"TARGET W",aim.toString(),"HR",num(hr));
        classicPair(dc,split,h-split,"LAP W",num(lap),"LAP TIME",lapClock);
    }
    // Layout coordinates are scaled from the approved Edge 540 246 x 322 face.
    function drawFit(dc,choices,kind,mid,y,w,h,s) {
        var missing=[Graphics.FONT_LARGE,Graphics.FONT_MEDIUM,Graphics.FONT_SMALL,Graphics.FONT_TINY,Graphics.FONT_XTINY];
        var font=selectFont(dc,s=="--"?missing:choices,kind,w,h,s);
        dc.drawText(mid,y+h/2,font,s,Graphics.TEXT_JUSTIFY_CENTER|Graphics.TEXT_JUSTIFY_VCENTER);
    }
    function gauge(dc,w,h,fg,lapClock,aim,smooth,hr,avg,title,np,nextW) {
        var mid=w/2;
        var side=w*82/246;
        var center=w-2*side;
        var k=w>=380?2:1;
        var width=w-16*k;
        var barTop=h*104/322;
        var barBottom=h*171/322;
        var split=h*248/322;
        var needleTop=h*98/322;
        var needleBottom=h*177/322;
        var colors=[0x6600CC,0x3333FF,0x0099FF,0x00CCCC,0x00CC66,0x00CC00,0x66CC00,0xFFFF00,0xFF9900,0xFF6600,0xFF0000];
        var big=[Graphics.FONT_NUMBER_THAI_HOT,Graphics.FONT_NUMBER_HOT,Graphics.FONT_NUMBER_MEDIUM,Graphics.FONT_NUMBER_MILD,Graphics.FONT_LARGE,Graphics.FONT_MEDIUM,Graphics.FONT_SMALL,Graphics.FONT_TINY,Graphics.FONT_XTINY];
        var labels=k==2?[Graphics.FONT_LARGE,Graphics.FONT_MEDIUM,Graphics.FONT_SMALL,Graphics.FONT_TINY,Graphics.FONT_XTINY]:headings;
        dc.setColor(fg,Graphics.COLOR_TRANSPARENT);
        drawFit(dc,labels,0,mid,h*1/322,center-4,h*15/322,"TARGET W");
        drawFit(dc,big,1,mid,h*16/322,center-4,h*51/322,aim.toString());
        if (nextW!=null) {
            drawFit(dc,labels,2,mid,h*67/322,center-4,h*15/322,"NEXT "+nextW.toString()+" W");
        }
        drawFit(dc,labels,0,side/2,h*24/322,side-4,h*15/322,"LAP AVP");
        drawFit(dc,labels,0,w-side/2,h*24/322,side-4,h*15/322,"LAP NP");
        drawFit(dc,big,1,side/2,h*39/322,side-4,h*55/322,num(avg));
        drawFit(dc,big,1,w-side/2,h*39/322,side-4,h*55/322,num(np));
        // Fixed target indicator: upward arrow, centred on the green band.
        var tip=h*84/322;
        var base=h*92/322;
        dc.fillPolygon([[mid,tip],[mid-7*k,base],[mid+7*k,base]]);
        dc.fillRectangle(mid-k,base,2*k,barTop-base-2*k);
        for (var i=0;i<11;i++) {
            var a=8*k+width*i/11;
            var b=8*k+width*(i+1)/11;
            dc.setColor(colors[i],Graphics.COLOR_TRANSPARENT);
            dc.fillRectangle(a,barTop,b-a,barBottom-barTop);
        }
        dc.setColor(Graphics.COLOR_BLACK,Graphics.COLOR_TRANSPARENT);
        dc.fillRectangle(mid-k,barTop,3*k,8*k);
        dc.fillRectangle(mid-k,barBottom-8*k,3*k,8*k);
        if (smooth!=null) {
            var delta=(smooth-aim)/60.0;
            if (delta>1) { delta=1; }
            if (delta< -1) { delta= -1; }
            // Preserve full +/-60 W range while keeping the whole needle on-screen.
            var x=mid+Math.round(delta*(width/2-3*k)).toNumber();
            dc.setColor(Graphics.COLOR_WHITE,Graphics.COLOR_TRANSPARENT);
            dc.fillRectangle(x-6*k,needleTop,13*k,needleBottom-needleTop);
            dc.setColor(Graphics.COLOR_BLACK,Graphics.COLOR_TRANSPARENT);
            dc.fillRectangle(x-4*k,needleTop,9*k,needleBottom-needleTop);
        } else {
            // Missing power is not zero or on target: show a hollow framed needle.
            dc.setColor(Graphics.COLOR_WHITE,Graphics.COLOR_TRANSPARENT);
            dc.drawRectangle(mid-6*k,needleTop,13*k,needleBottom-needleTop);
            dc.drawRectangle(mid-5*k,needleTop+k,11*k,needleBottom-needleTop-2*k);
            dc.setColor(Graphics.COLOR_BLACK,Graphics.COLOR_TRANSPARENT);
            dc.drawRectangle(mid-4*k,needleTop+2*k,9*k,needleBottom-needleTop-4*k);
        }
        dc.setColor(fg,Graphics.COLOR_TRANSPARENT);
        drawFit(dc,k==2?big:numbers,3,mid,h*179/322,w-8,h*53/322,num(smooth));
        drawFit(dc,labels,0,mid,h*232/322,w-8,h*16/322,title);
        dc.drawLine(0,split,w-1,split);
        dc.drawLine(mid,split,mid,h-1);
        drawFit(dc,labels,0,mid/2,h*250/322,mid-6,h*15/322,"HR");
        drawFit(dc,labels,0,mid+mid/2,h*250/322,mid-6,h*15/322,"LAP TIME");
        drawFit(dc,big,1,mid/2,h*265/322,mid-6,h-h*265/322,num(hr));
        drawFit(dc,big,1,mid+mid/2,h*265/322,mid-6,h-h*265/322,lapClock);
    }
}

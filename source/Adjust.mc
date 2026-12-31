import Toybox.Application.Storage;
import Toybox.WatchUi;
import Toybox.Graphics;
import Toybox.Lang;

// Each edit is stored immediately. The active ride keeps its calibration snapshot.
function displayValue(k,v) {
    if (k==0) { return (v/1000.0).format("%.3f"); }
    if (k==1) { return (v/100.0).format("%.2f")+" W"; }
    if (k==2) { return v.toString(); }
    if (k==3) { return v==1?"ON":"OFF"; }
    return v.toString()+" W";
}
function settingName(k) {
    if (k==7) { return "Target"; }
    if (k==11) { return "Wechsel High"; }
    if (k==12) { return "Wechsel Low"; }
    var names=["Gain","Offset","q x 1M","Correction"];
    return names[k];
}
function boundedValue(k,v) {
    if (k==7 || k==11 || k==12) { return v<50?50:(v>1000?1000:v); }
    var low=[700,-3000,-150,0,50];
    var high=[1200,3000,150,1,700];
    if (v<low[k]) { return low[k]; }
    if (v>high[k]) { return high[k]; }
    return v;
}
function styleLabel() { return classicDisplay() ? "Classic Courier" : "Modern"; }
class EditSettings extends WatchUi.Menu2InputDelegate {
    var cfg as Lang.Array;
    var profile, profileName;
    var menu;
    function initialize() {
        Menu2InputDelegate.initialize();
        var p=activeProfile();
        profile=p[0]; profileName=p[1];
        cfg=profileCalibration(profile);
        menu=new WatchUi.Menu2({:title=>"ESROID 0.8.6 OSS1"});
        menu.addItem(new WatchUi.MenuItem("Target W",displayValue(7,gaugeTarget()),7,null));
        menu.addItem(new WatchUi.MenuItem("Program",currentPlan().name(),9,null));
        menu.addItem(new WatchUi.MenuItem("Wechsel High W",displayValue(11,currentPlan().wechselValue(0)),11,null));
        menu.addItem(new WatchUi.MenuItem("Wechsel Low W",displayValue(12,currentPlan().wechselValue(1)),12,null));
        menu.addItem(new WatchUi.MenuItem("Display style",styleLabel(),8,null));
        for (var i=0;i<4;i++) {
            var k=i;
            menu.addItem(new WatchUi.MenuItem(settingName(k),displayValue(k,cfg[k]),k,null));
        }
        menu.addItem(new WatchUi.MenuItem("Reset calibration","This profile",6,null));
        menu.addItem(new WatchUi.MenuItem("Profile",profileName,10,null));
    }
    function refresh() {
        for (var i=0;i<4;i++) {
            var k=i;
            menu.getItem(i+5).setSubLabel(displayValue(k,cfg[k]));
        }
        menu.getItem(4).setSubLabel(styleLabel());
        WatchUi.requestUpdate();
    }
    function refreshWechsel() {
        menu.getItem(0).setSubLabel(displayValue(7,gaugeTarget()));
        menu.getItem(2).setSubLabel(displayValue(11,currentPlan().wechselValue(0)));
        menu.getItem(3).setSubLabel(displayValue(12,currentPlan().wechselValue(1)));
        WatchUi.requestUpdate();
    }
    function setCalibration(k,v) {
        cfg[k]=v;
        return saveCalibration();
    }
    function saveCalibration() {
        var saved=saveProfileCalibration(profile,cfg);
        if (!saved) {
            cfg=profileCalibration(profile);
            menu.getItem(10).setSubLabel("Not saved: check profile");
        }
        refresh();
        return saved;
    }
    function onSelect(item as WatchUi.MenuItem) as Void {
        var k=item.getId() as Lang.Number;
        if (k==10) { return; }
        if (k==9) {
            var pick=new ChoosePlan(menu);
            WatchUi.pushView(pick.menu,pick,WatchUi.SLIDE_IMMEDIATE);
        } else if (k==8) {
            setClassicDisplay(!classicDisplay());
            refresh();
        } else if (k==7) {
            var targetEdit=new EditNumber(self,k,gaugeTarget());
            WatchUi.pushView(targetEdit.menu,targetEdit,WatchUi.SLIDE_IMMEDIATE);
        } else if (k==11 || k==12) {
            var wechselEdit=new EditNumber(self,k,currentPlan().wechselValue(k-11));
            WatchUi.pushView(wechselEdit.menu,wechselEdit,WatchUi.SLIDE_IMMEDIATE);
        } else if (k==6) {
            cfg=defaults();
            saveCalibration();
        } else if (k==3) {
            setCalibration(3,1-cfg[3]);
        } else {
            var edit=new EditNumber(self,k,cfg[k]);
            WatchUi.pushView(edit.menu,edit,WatchUi.SLIDE_IMMEDIATE);
        }
    }
}
class EditNumber extends WatchUi.Menu2InputDelegate {
    var parent as EditSettings;
    var key, value, menu, count;
    function initialize(owner,k,v) {
        Menu2InputDelegate.initialize();
        parent=owner;
        key=k;
        value=v;
        count=0;
        if (k==7) {
            menu=new WatchUi.Menu2({:title=>(currentPlan().id<0?"Target (auto-save)":"This lap only")});
            steps(5); steps(25); steps(1);
            return;
        }
        if (k==11 || k==12) {
            menu=new WatchUi.Menu2({:title=>settingName(k)+" (auto-save)"});
            steps(5); steps(25); steps(1);
            return;
        }
        menu=new WatchUi.Menu2({:title=>settingName(k)});
        steps(1);
        steps(10);
        if (k==0 || k==1) { steps(100); }
    }
    function steps(n) {
        var s=displayValue(key,n);
        var current=displayValue(key,value);
        menu.addItem(new WatchUi.MenuItem("+"+s,current,n,null));
        menu.addItem(new WatchUi.MenuItem("-"+s,current,-n,null));
        count+=2;
    }
    function onSelect(item as WatchUi.MenuItem) as Void {
        var delta=item.getId() as Lang.Number;
        var next=boundedValue(key,value+delta);
        if (next==value) { return; }
        value=next;
        var label=displayValue(key,value);
        if (key==7) {
            currentPlan().adjust(value);
            parent.menu.getItem(0).setSubLabel(label);
        } else if (key==11 || key==12) {
            if (!currentPlan().setWechselTarget(key-11,value)) {
                value=currentPlan().wechselValue(key-11);
                label="Not saved: "+displayValue(key,value);
            }
            parent.refreshWechsel();
        } else {
            if (!parent.setCalibration(key,value)) {
                value=parent.cfg[key];
                label="Not saved";
            }
        }
        for (var i=0;i<count;i++) { menu.getItem(i).setSubLabel(label); }
        WatchUi.requestUpdate();
    }
}
class SettingsHome extends WatchUi.View {
    function initialize() { View.initialize(); }
    function onUpdate(dc) {
        var cfg=storedConfig();
        var x=dc.getWidth()/2;
        var y=dc.getHeight()/2;
        var k=displayScale();
        var heading=k==2?Graphics.FONT_LARGE:Graphics.FONT_MEDIUM;
        var detail=k==2?Graphics.FONT_MEDIUM:Graphics.FONT_SMALL;
        var align=Graphics.TEXT_JUSTIFY_CENTER|Graphics.TEXT_JUSTIFY_VCENTER;
        dc.setColor(Graphics.COLOR_WHITE,Graphics.COLOR_BLACK);
        dc.clear();
        dc.drawText(x,y-104*k,heading,"ESROID 0.8.6 OSS1",align);
        dc.drawText(x,y-76*k,detail,profileLabel(),align);
        dc.drawText(x,y-48*k,detail,currentPlan().name()+" "+gaugeTarget().toString()+" W",align);
        dc.drawText(x,y-16*k,detail,styleLabel(),align);
        dc.drawText(x,y+16*k,detail,cfg[3]==1?"Correction ON":"Correction OFF",align);
        dc.drawText(x,y+50*k,detail,k==2?"Tap to edit":"Menu to edit",align);
        dc.drawText(x,y+76*k,detail,"Back to return",align);
    }
}
class OpenSettings extends WatchUi.BehaviorDelegate {
    function initialize() { BehaviorDelegate.initialize(); }
    function onMenu() {
        var v=new EditSettings();
        WatchUi.pushView(v.menu,v,WatchUi.SLIDE_IMMEDIATE);
        return true;
    }
    function onSelect() { return onMenu(); }
    function onTap(clickEvent as WatchUi.ClickEvent) as Lang.Boolean { return onMenu(); }
}

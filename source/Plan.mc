import Toybox.Lang;
import Toybox.Application.Storage;
import Toybox.WatchUi;

// A shared controller lets the settings menu change the live field in place.
var activePlan = null;
function currentPlan() {
    if (activePlan==null) { activePlan=new LapPlan(); }
    return activePlan;
}
class LapPlan {
    var id, step, overrideW;
    var values as Lang.Array = [];
    function initialize() {
        var label=Storage.getValue("program06");
        // New installations use Steps; persisted choices (including Manual) remain intact.
        var selected=label==null ? EsroidPrograms.defaultIndex() : -1;
        if (label instanceof Lang.String) {
            for (var i=0;i<EsroidPrograms.count();i++) {
                if (EsroidPrograms.label(i).equals(label)) { selected=i; break; }
            }
        }
        loadPlan(selected);
    }
    function loadPlan(i) {
        id=i;
        values=EsroidPrograms.steps(id);
        restart();
    }
    function selectPlan(i) {
        loadPlan(i);
        Storage.setValue("program06",name());
    }
    function name() { return id<0 ? "Manual" : EsroidPrograms.label(id); }
    function restart() { step=0; overrideW=null; }
    function nextIndex() {
        if (step+1<values.size()) { return step+1; }
        return EsroidPrograms.cycles(id) ? 0 : step;
    }
    function advance() { step=nextIndex(); overrideW=null; }
    function nextValue() {
        if (id<0) { return null; }
        return values[nextIndex()];
    }
    function target() {
        if (id<0) { return manualTarget(); }
        if (overrideW!=null) { return overrideW; }
        return values[step];
    }
    function adjust(w) {
        if (id<0) { Storage.setValue("aim",w); }
        else { overrideW=w; }
    }
}
class ChoosePlan extends WatchUi.Menu2InputDelegate {
    var owner, menu;
    function initialize(parentMenu) {
        Menu2InputDelegate.initialize();
        owner=parentMenu;
        menu=new WatchUi.Menu2({:title=>"Program"});
        menu.addItem(new WatchUi.MenuItem("Manual",manualTarget().toString()+" W",0,null));
        for (var n=0;n<EsroidPrograms.count();n++) {
            var i=(EsroidPrograms.defaultIndex()+n)%EsroidPrograms.count();
            var steps=EsroidPrograms.steps(i);
            var sub=steps[0].toString()+" W / "+steps.size().toString()+(EsroidPrograms.cycles(i)?" repeat":" steps");
            menu.addItem(new WatchUi.MenuItem(EsroidPrograms.label(i),sub,i+1,null));
        }
    }
    function onSelect(item as WatchUi.MenuItem) as Void {
        var id=item.getId() as Lang.Number;
        currentPlan().selectPlan(id-1);
        owner.getItem(0).setSubLabel(gaugeTarget().toString()+" W");
        owner.getItem(1).setSubLabel(currentPlan().name());
        WatchUi.popView(WatchUi.SLIDE_IMMEDIATE);
        WatchUi.requestUpdate();
    }
}

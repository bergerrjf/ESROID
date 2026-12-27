// Exercises the actual profile storage helpers, adapted only for JS syntax.
// The API result itself is mocked; no device settings context is verified here.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/../source/Spider.mc','utf8');

const legacy=[950,500,0,1];
const state={cal1:legacy.slice()}, writes=[];
let active={name:'Road',uniqueIdentifier:123456789012345n}, fail=false, storageFail=false;
const Storage={getValue:k=>structuredClone(state[k]??null),setValue:(k,v)=>{if(storageFail)throw Error('storage');writes.push(k);state[k]=structuredClone(v)}};
const Activity={getProfileInfo(){if(fail)throw Error('API');return active}};
const code=src.slice(src.indexOf('function defaults()'),src.indexOf('class SpiderApp'))
 .replaceAll(' as Toybox.Lang.Array','')
 .replace(/(\w+) instanceof Toybox.Lang.Array/g,'Array.isArray($1)')
 .replace('c[i] instanceof Toybox.Lang.Number','Number.isInteger(c[i])')
 .replaceAll('.size()','.length').replace('!key.equals(current)','key!==current');
const helpers=Function('Storage','Activity',code+'return {defaults,activeProfile,profileCalibration,storedConfig,saveProfileCalibration'+'};')(Storage,Activity);
const {activeProfile,storedConfig,saveProfileCalibration,defaults}=helpers;
const d=defaults().slice(0,4);
const current=()=>storedConfig().slice(0,4);
const save=cfg=>saveProfileCalibration(activeProfile()[0],cfg);
assert.deepEqual(d,[1000,0,0,0]);assert.deepEqual(current(),d);
const road=activeProfile()[0];assert.equal(road,'calP1_123456789012345');
assert(save([1000,0,0,1]));assert.deepEqual(current(),[1000,0,0,1]);
assert(save([925,1000,2,1]));
const snapshot=storedConfig(); active={name:'Gravel',uniqueIdentifier:11n};
assert.deepEqual(current(),d);assert.equal(saveProfileCalibration(road,[1000,0,0,1]),false);
assert(save([900,200,0,0]));assert.deepEqual(current(),[900,200,0,0]);
active={name:'Renamed Road',uniqueIdentifier:123456789012345n};
assert.deepEqual(current(),[925,1000,2,1]);
active={name:'Renamed Road',uniqueIdentifier:99n};assert.deepEqual(current(),d);
assert(save([900,0,0,1]));assert(save(d));assert.deepEqual(current(),d);
active={name:'Road',uniqueIdentifier:123456789012345n};
assert.deepEqual(current(),[925,1000,2,1]);assert.deepEqual(snapshot.slice(0,4),[925,1000,2,1]);
assert.deepEqual(state.cal1,legacy);assert(!writes.includes('cal1'));
for(const a of [null,{name:'Road',uniqueIdentifier:null}]){
 active=a;assert.deepEqual(current(),d);assert.equal(save([900,0,0,1]),false);
}
active={name:'Road',uniqueIdentifier:123456789012345n};fail=true;
assert.deepEqual(current(),d);assert.equal(save([900,0,0,1]),false);fail=false;
storageFail=true;assert.equal(save([900,0,0,1]),false);storageFail=false;
state[road]=[1000,0,0,2];assert.deepEqual(current(),d);
state[road]=[1000,0,0,1];assert.deepEqual(current(),[1000,0,0,1]);

console.log('Profile isolation, rename, duplicate names, fresh OFF, legacy rollback, reset, invalid data and write rejection passed');

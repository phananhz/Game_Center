const test=require('node:test'),a=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=fs.readFileSync(require.resolve('../public/stats.js'),'utf8');
function load(store={},blocked=false){const window={};vm.runInNewContext(source,{window,localStorage:{getItem(k){if(blocked)throw Error('blocked');return store[k]||null;},setItem(k,v){if(blocked)throw Error('blocked');store[k]=v;}}});return window.GameStats;}
test('imports both old counters exactly once and deduplicates restored finished games',()=>{
 const store={'banchoi.stats.v1':JSON.stringify({played:5,wins:3,bestStreak:2,recorded:{old:true}}),'banchoi.typhu.stats':JSON.stringify({played:4,wins:2,ids:{old:true}})};
 let stats=load(store);a.equal(stats.snapshot().played,9);a.equal(stats.snapshot().wins,5);a.equal(stats.snapshot().bestStreak,2);
 a.equal(stats.record('uno','old',true),false);a.equal(stats.record('typhu','old',true),false);
 stats=load(store);a.equal(stats.snapshot().played,9);stats.record('typhu','new',true);a.equal(stats.snapshot().played,10);
});
test('shared streak crosses games, resets on defeat, survives reload and separates equal ids',()=>{
 const store={};let stats=load(store);stats.record('uno','a',true);stats.record('typhu','a',true);
 stats=load(store);a.equal(stats.snapshot().streak,2);a.equal(stats.snapshot().bestStreak,2);
 stats.record('uno','b',false);stats.record('typhu','c',true);a.equal(stats.snapshot().played,4);a.equal(stats.snapshot().wins,3);a.equal(stats.snapshot().streak,1);a.equal(stats.snapshot().bestStreak,2);
 a.equal(stats.record('typhu','c',true),false);a.equal(stats.snapshot().played,4);
});
test('independent tabs reread totals before recording',()=>{
 const store={},first=load(store),second=load(store);first.record('uno','a',true);second.record('typhu','b',true);a.equal(first.snapshot().played,2);
});
test('malformed and blocked storage does not prevent gameplay or in-session counting',()=>{
 const stats=load({'banchoi.totals.v1':'broken','banchoi.stats.v1':'null'});a.equal(stats.snapshot().played,0);
 const blocked=load({},true);blocked.record('uno','a',true);a.equal(blocked.snapshot().played,1);a.equal(blocked.record('uno','a',true),false);
});

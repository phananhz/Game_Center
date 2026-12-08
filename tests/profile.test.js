const test=require('node:test'),a=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const Uno=require('../public/engine'),Ty=require('../public/typhu-engine');
const source=fs.readFileSync(require.resolve('../public/stats'),'utf8');
function session(store={},fail=false){const window={TyPhu:Ty};vm.runInNewContext(source,{window,localStorage:{getItem(k){return store[k]||null;},setItem(k,v){if(fail)throw Error('blocked');store[k]=v;}}});return window.GameStats;}
function seed(store,values){const data=JSON.parse(store['banchoi.totals.v1']);data.profile={ratings:{uno:0,typhu:0},...values};store['banchoi.totals.v1']=JSON.stringify(data);}
function match(api,game,ranked=true){
 const level=api.nextRank(game).level;let s;
 if(game==='uno')s=Uno.create(2,level);else {s=Ty.create(3,level);s.initialCash=1500;s.goCash=200;s.rules={parking:false,goBonus:false,bankSale:true,escalatingRent:false};}
 a.ok(api.begin(game,s,ranked));return s;
}
function end(s,game,won=true){s.winner=won?0:1;if(game==='uno')s.moves=20;else s.round=10;}
test('rank boundaries show V to I with increasing tier costs',()=>{
 const api=session();for(const [points,name,remaining] of [[0,'Đồng V',100],[99,'Đồng V',1],[100,'Đồng IV',100],[400,'Đồng I',100],[500,'Bạc V',120],[1100,'Vàng V',150],[1850,'Bạch Kim V',200],[2850,'Kim Cương V',250],[4100,'Cao Thủ V',300],[5300,'Cao Thủ I',0]]){
  const r=api.rank(points);a.equal(r.name,name);a.equal(r.remaining,remaining);
 }
});
test('separate ranked points and shared wallet settle atomically once across reloads',()=>{
 const store={};let api=session(store);const uno=match(api,'uno');end(uno,'uno');const first=api.settle('uno',uno);
 a.equal(first.delta,35);a.ok(first.coins>=50);a.equal(api.currentRank('uno').points,35);a.equal(api.currentRank('typhu').points,0);
 const balance=api.profile().coins;api=session(store);a.equal(api.settle('uno',uno).coins,first.coins);a.equal(api.profile().coins,balance);
 const ty=match(api,'typhu');end(ty,'typhu');api.settle('typhu',ty);a.equal(api.currentRank('uno').points,35);a.equal(api.currentRank('typhu').points,35);a.ok(api.profile().coins>balance);
});
test('casual games earn coins without ranked points; legacy and unregistered saves do not earn rewards',()=>{
 const api=session(),s=match(api,'uno',false);end(s,'uno');a.ok(api.settle('uno',s).coins>0);a.equal(api.currentRank('uno').points,0);
 const old=Uno.create(2,'hard');old.id='old';end(old,'uno');a.equal(api.settle('uno',old),null);
});
test('invalid ranked setup is refused and changing match rules voids reward eligibility',()=>{
 const api=session();const invalid=Uno.create(6,'easy');a.equal(api.begin('uno',invalid,true),false);
 const s=match(api,'typhu');s.goCash=1000;end(s,'typhu');a.equal(api.settle('typhu',s),null);a.equal(api.profile().coins,0);
});
test('opening a new ranked game penalizes an abandoned game once; points stay nonnegative',()=>{
 const store={},api=session(store);seed(store,{ratings:{uno:105,typhu:900}});
 const old=match(api,'uno');a.equal(api.nextRank('uno').points,97);const next=match(api,'uno');a.equal(api.currentRank('uno').points,97);a.equal(api.currentRank('typhu').points,900);
 end(old,'uno');a.equal(api.settle('uno',old),null);end(next,'uno',false);a.equal(api.settle('uno',next).delta,-8);a.equal(api.currentRank('uno').points,89);
});
test('shop checks balance, ownership, rank locks and allows equipping only purchased items',()=>{
 const store={},api=session(store);a.equal(api.buy('avatar-cat').ok,false);a.equal(api.equip('avatar-cat'),false);a.equal(api.buy('missing').ok,false);
 seed(store,{coins:1000,ratings:{uno:0,typhu:0}});a.equal(api.buy('piece-dragon').ok,false);
 a.equal(api.buy('avatar-cat').ok,true);a.equal(api.profile().coins,880);a.equal(api.buy('avatar-cat').ok,false);a.equal(api.profile().coins,880);
 a.equal(api.equip('avatar-cat'),true);a.equal(session(store).equipped('avatar').id,'avatar-cat');a.equal(api.equip('default','avatar'),true);a.equal(api.equipped('avatar'),null);
});
test('failed purchase persistence rolls back wallet and ownership',()=>{
 const store={},api=session(store);seed(store,{coins:500});const blocked=session(store,true);a.equal(blocked.buy('avatar-cat').ok,false);a.equal(blocked.profile().coins,500);a.equal(blocked.profile().owned['avatar-cat'],undefined);
});
test('achievement rewards are automatic and one-time; unfinished games receive none',()=>{
 const api=session();const s=match(api,'uno');end(s,'uno');const first=api.settle('uno',s);a.ok(first.unlocked.includes('Chiến thắng đầu tiên'));
 const second=match(api,'uno');end(second,'uno');const receipt=api.settle('uno',second);a.equal(receipt.unlocked.length,0);a.equal(receipt.coins,50);
 const unfinished=match(api,'uno');a.equal(api.settle('uno',unfinished),null);
});
test('all cosmetic items leave engine random draws and economy inside a game untouched',()=>{
 const store={},api=session(store);seed(store,{coins:10000,ratings:{uno:6000,typhu:6000}});
 const s=Ty.create(3,'master'),before=JSON.stringify(s);api.catalog.forEach(item=>{a.equal(api.buy(item.id).ok,true);a.equal(api.equip(item.id),true);});a.equal(JSON.stringify(s),before);
});

test('ranked Ty Phu accepts every official map with equal map-specific capital and rejects inflated capital',()=>{
 for(const map of Ty.maps){
  const api=session(),state=Ty.create(3,'easy',map.id);state.initialCash=map.cash;state.goCash=200;state.rules={parking:false,goBonus:false,bankSale:true,escalatingRent:false};
  a.ok(api.begin('typhu',state,true),map.id);a.ok(state.players.every(p=>p.cash===map.cash));
  const bad=Ty.create(3,'easy',map.id);bad.initialCash=map.cash+10000;bad.goCash=200;bad.rules=state.rules;
  a.equal(session().begin('typhu',bad,true),false);
 }
});

test('a valid registered ranked victory is rewarded even if it finishes unusually fast',()=>{
 const api=session(),s=match(api,'uno');s.winner=0;s.moves=7;a.equal(api.settle('uno',s).delta,35);
});

test('rival records persist once, separating wins against the champion from neutral table meetings',()=>{
 const store={};let api=session(store),s=match(api,'uno');end(s,'uno');api.settle('uno',s);
 a.equal(api.rival('uno',1).met,1);a.equal(api.rival('uno',1).wins,1);a.equal(api.rival('uno',2).wins,1);
 api=session(store);api.settle('uno',s);a.equal(api.rival('uno',1).met,1);
 s=match(api,'uno');end(s,'uno',false);api.settle('uno',s);
 a.equal(api.rival('uno',1).met,2);a.equal(api.rival('uno',1).losses,1);a.equal(api.rival('uno',2).met,2);a.equal(api.rival('uno',2).losses,0);
 a.equal(api.rival('typhu',1).met,0);a.equal(api.rivalFocus('uno'),null);
 s=match(api,'uno');end(s,'uno');api.settle('uno',s);a.equal(api.rivalFocus('uno').record.met,3);
});
test('shared champions count a draw only for co-winners, with no fabricated losses to other bots',()=>{
 const api=session(),s=match(api,'typhu',false);end(s,'typhu');s.winners=[0,1];api.settle('typhu',s);
 a.equal(api.rival('typhu',1).draws,1);a.equal(api.rival('typhu',1).wins,0);a.equal(api.rival('typhu',2).wins,1);
});
test('the same roster scales from easy to master by each game rank and cannot retain a manual difficulty override',()=>{
 const expected=['easy','easy','hard','expert','extreme','master'];
 for(const [index,points] of [0,500,1100,1850,2850,4100].entries())for(const game of ['uno','typhu']){
  const store={},api=session(store);seed(store,{ratings:{uno:game==='uno'?points:0,typhu:game==='typhu'?points:0}});
  const s=match(api,game);a.equal(s.difficulty,expected[index]);a.equal(api.currentRank(game).level,expected[index]);
  a.equal(api.currentRank(game==='uno'?'typhu':'uno').level,'easy');
 }
});

test('opponent records use the saved bot ID, not its seat, including IDs above six',()=>{
 const store={},api=session(store),s=Uno.create(2,'easy',[50,17]);a.ok(api.begin('uno',s,true));end(s,'uno');api.settle('uno',s);
 a.equal(api.rival('uno',50).wins,1);a.equal(api.rival('uno',17).wins,1);a.equal(api.rival('uno',1).met,0);
 const next=Uno.create(2,'easy',[17,50]);a.ok(api.begin('uno',next,true));next.winner=1;next.moves=20;api.settle('uno',next);
 a.equal(api.rival('uno',17).losses,1);a.equal(api.rival('uno',50).losses,0);a.equal(api.rival('uno',50).met,2);
 session(store).settle('uno',next);a.equal(api.rival('uno',17).met,2);
});
test('changing a ranked opponent lineup mid-game invalidates rewards without altering difficulty mapping',()=>{
 const api=session(),s=Uno.create(2,'easy',[7,50]);a.ok(api.begin('uno',s,true));s.botIds=[0,8,49];end(s,'uno');a.equal(api.settle('uno',s),null);a.equal(api.currentRank('uno').points,0);
});

const test=require('node:test'),a=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
function engine(file,initialSeed=123456){let seed=initialSeed,count=0;const math=Object.create(Math);math.random=()=>{count++;seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};const module={exports:{}};vm.runInNewContext(fs.readFileSync(require.resolve(file),'utf8'),{module,Math:math,require(name){if(name==='./bots')return require('../public/bots');throw Error(name);}});return {G:module.exports,calls:()=>count};}
test('every ranked difficulty receives the same seeded Uno deal and Ty Phu dice stream',()=>{
 let uno=null,ty=null;
 for(const level of ['easy','medium','hard','expert','extreme','master']){
  const u=engine('../public/engine'),s=u.G.create(2,level);const deal=JSON.stringify({hands:s.hands,deck:s.deck,pile:s.pile,turn:s.turn,dealer:s.dealer});if(uno===null)uno=deal;else a.equal(deal,uno);
  const t=engine('../public/typhu-engine'),state=t.G.create(3,level);t.G.chooseStarter(state);const rolls=[];
  for(let i=0;i<20;i++){state.phase='roll';state.players[state.turn].jail=0;t.G.roll(state);rolls.push(state.dice.slice());}
  const result=JSON.stringify(rolls);if(ty===null)ty=result;else a.equal(result,ty);
 }
});
test('advanced Uno decisions neither read hidden cards/deck nor consume gameplay randomness',()=>{
 const {G,calls}=engine('../public/engine');
 const hidden=new Proxy([{c:'red',v:'9'}],{get(target,key){if(key!=='length')throw Error('hidden hand read');return target.length;}});
 const s={hands:[hidden,[{c:'red',v:'4'},{c:'blue',v:'4'},{c:'wild',v:'+4'}],hidden],turn:1,direction:1,color:'red',difficulty:'master'};
 Object.defineProperty(s,'deck',{get(){throw Error('future deck read');}});
 const before=calls(),move=G.advancedMove(s,1,[0,1,2]);a.notEqual(move.index,2);a.equal(calls(),before);a.equal(s.hands[1].length,3);
});
test('upper-level Uno simulations preserve all cards and finish without waiting on a human bot',()=>{
 for(const level of ['expert','extreme','master'])for(let game=0;game<8;game++){
  const {G}=engine('../public/engine',123456+game),s=G.create(2,level);let guard=0;
  while(s.winner===null&&guard++<6000){
   if(s.turn!==0){a.equal(G.bot(s),true);}
   else if(s.pendingDrawFour)G.resolveDrawFour(s,0,false);
   else if(s.openingColor)G.chooseOpeningColor(s,'red');
   else {const options=s.hands[0].map((_,i)=>i).filter(i=>G.legal(s,0,i));if(options.length)G.play(s,0,options[0],'blue',true);else if(s.drawn!==null)G.pass(s,0);else G.take(s,0);}
   a.equal(s.deck.length+s.pile.length+s.hands.reduce((n,h)=>n+h.length,0),108);
  }
  a.notEqual(s.winner,null);
 }
});

test('changing bot identities does not change seeded deals or dice, only their later decisions',()=>{
 const first=engine('../public/engine'),second=engine('../public/engine');const x=first.G.create(2,'master',[1,2]),y=second.G.create(2,'master',[50,17]);
 a.equal(JSON.stringify(x.deck),JSON.stringify(y.deck));a.equal(JSON.stringify(x.hands),JSON.stringify(y.hands));a.equal(JSON.stringify(x.pile),JSON.stringify(y.pile));a.equal(first.calls(),second.calls());
 const t1=engine('../public/typhu-engine'),t2=engine('../public/typhu-engine'),s1=t1.G.create(3,'master','vietnam',[1,2,3]),s2=t2.G.create(3,'master','vietnam',[50,25,17]);
 t1.G.chooseStarter(s1);t2.G.chooseStarter(s2);a.equal(s1.turn,s2.turn);
 for(let i=0;i<12;i++){for(const [e,s] of [[t1,s1],[t2,s2]]){s.phase='roll';s.players[s.turn].jail=0;e.G.roll(s);}a.equal(JSON.stringify(s1.dice),JSON.stringify(s2.dice));a.equal(s1.rng,s2.rng);}
});

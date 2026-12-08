const test=require('node:test'),a=require('node:assert/strict'),G=require('../public/typhu-engine');
function setup(){const s=G.create(2,'extreme');s.turn=1;s.phase='end';s.players[1].cash=3000;for(const id of [1,3,6,8,9])s.board[id].owner=1;return s;}
test('extreme forecasts and construction search do not inspect hidden future or mutate state',()=>{
 const s=setup(),before=JSON.stringify(s),analysis=G.analyzeBoard(s,1),plan=G.extremeBuildPlan(s,1,analysis);
 a.ok(plan);a.equal(JSON.stringify(s),before);
 const changed=JSON.parse(before);changed.rng=999999;changed.chanceDeck=[39,12];changed.chestDeck=[0,13];
 a.deepEqual(G.analyzeBoard(changed,1),analysis);a.deepEqual(G.extremeBuildPlan(changed,1,analysis),plan);
 const cash=s.players[1].cash;G.bot(s);a.ok(s.board.some(t=>t.level>0));a.ok(s.players[1].cash>=analysis.reserve);a.ok(s.players[1].cash<cash);
});
test('extreme values a completing and blocking property more highly than hard valuation',()=>{
 const s=setup();s.board[3].owner=null;s.players[0].pos=34;s.players[2].pos=34;const analysis=G.analyzeBoard(s,1);
 a.ok(G.extremeValue(s,s.board[3],1,analysis)>G.strategicValue(s,s.board[3],1,analysis));
 s.board[1].owner=0;const danger=G.analyzeBoard(s,1);
 a.ok(G.extremeValue(s,s.board[3],1,danger)>G.strategicValue(s,s.board[3],1,danger));
});
test('extreme keeps liquidity under rent pressure and avoids unaffordable purchases',()=>{
 const s=setup();s.phase='buy';s.players[1].pos=21;s.players[1].cash=500;
 for(const id of [26,27,29]){s.board[id].owner=0;s.board[id].level=4;}
 const extreme=G.analyzeBoard(s,1);s.players[1].difficulty='hard';const hard=G.analyzeBoard(s,1);s.players[1].difficulty='extreme';
 a.ok(extreme.reserve>hard.reserve);G.bot(s);a.equal(s.phase,'auction');a.equal(s.board[21].owner,null);
});
test('extreme negotiation refuses cash-only completion and asks more for ordinary land',()=>{
 const s=setup();s.board[1].owner=0;s.board[3].owner=1;s.players[0].cash=100000;
 const o={from:0,to:1,give:[],want:[3],cashGive:99999,cashWant:0};a.equal(G.submitOffer(s,o),false);
 const ordinary=G.create(2,'extreme');ordinary.board[3].owner=1;const bid={...o,cashGive:60};
 a.equal(G.submitOffer(ordinary,bid),true);a.ok(ordinary.offer.counter);a.ok(ordinary.offer.cashGive>60);
});
test('extreme survives full mixed phases with 2 and 7 seats without illegal money or stuck turns',()=>{
 for(const bots of [1,6])for(let game=0;game<3;game++){
  const s=G.create(bots,'extreme');s.rng=1234+game;s.mode='rounds';s.roundLimit=12;let steps=0;
  while(s.winner===null&&steps++<15000){
   if(s.offer){G.answerOffer(s,false);continue;}
   const actor=s.phase==='auction'?s.auction.actor:s.phase==='debt'?s.debt.player:s.turn;
   if(actor!==0){a.notEqual(G.bot(s),false,'stuck bot '+s.phase);}
   else if(s.phase==='roll')G.roll(s);
   else if(s.phase==='buy'){if(!G.buy(s))G.auction(s);}
   else if(s.phase==='auction'){const value=s.auction.bid+10;G.bid(s,value<=Math.min(s.players[0].cash,s.board[s.auction.tile].price)?value:null);}
   else if(s.phase==='debt'){
    if(G.resolveDebt(s))continue;
    const assets=G.owned(s,0);let sold=false;for(const t of assets)if(t.level&&G.build(s,t.id,true)){sold=true;break;}
    if(!sold){for(const t of assets)if(G.sellToBank(s,[t.id])){sold=true;break;}}
    if(!sold)G.bankrupt(s);
   }else if(s.phase==='end')G.end(s);else throw Error(s.phase);
   a.ok(s.players.every(p=>Number.isFinite(p.cash)&&p.cash>=0));
   a.equal(s.houses+s.board.reduce((n,t)=>n+(t.level===5?0:t.level),0),32);
   a.equal(s.hotels+s.board.filter(t=>t.level===5).length,12);
  }
  a.notEqual(s.winner,null,'game did not finish');
 }
});

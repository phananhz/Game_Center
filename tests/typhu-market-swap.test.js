const test=require('node:test'),a=require('node:assert/strict'),G=require('../public/typhu-engine');
test('market announces one round ahead, lasts exactly two rounds and restores without rerolling',()=>{
 const s=G.create(2);G.syncMarket(s);a.equal(s.market.startRound,4);a.equal(G.marketInfo(s),null);
 s.round=3;G.syncMarket(s);a.equal(G.marketInfo(s).active,false);a.match(G.marketInfo(s).text,/vòng 4/);
 s.round=4;G.syncMarket(s);a.equal(G.marketInfo(s).active,true);
 const restored=JSON.parse(JSON.stringify(s));G.syncMarket(restored);a.deepEqual(restored.market,s.market);
 s.round=5;a.equal(G.marketInfo(s).active,true);s.round=6;a.equal(G.marketInfo(s),null);G.syncMarket(s);
 a.equal(s.market.startRound,8);a.equal(s.market.kind,'build');
});
test('market rent affects only its group and stacks once with showdown',()=>{
 const s=G.create(2);s.round=6;G.syncShowdown(s);s.round=8;
 s.market={kind:'rent',group:0,startRound:8,endRound:10};s.board[1].owner=0;s.board[6].owner=0;
 const before=G.rent(s,s.board[1]);a.equal(G.marketRentFactor(s,s.board[1]),1.25);a.equal(G.marketRentFactor(s,s.board[6]),1);
 s.round=10;a.equal(G.rent(s,s.board[1]),Math.ceil(Math.ceil(s.board[1].price/10)*G.rentFactor(s)));
});
test('construction discount charges displayed price without repricing existing assets or refunds',()=>{
 const s=G.create(2);s.round=8;s.market={kind:'build',startRound:8,endRound:10};s.board[1].owner=s.board[3].owner=0;
 const price=G.purchaseBuildCost(s,s.board[1]),base=G.buildCost(s,s.board[1]),cash=s.players[0].cash;
 a.equal(price,base*.8);a.equal(G.build(s,1,false),true);a.equal(s.players[0].cash,cash-price);
 const wealth=G.wealth(s,0);s.round=10;a.equal(G.purchaseBuildCost(s,s.board[1]),base);a.equal(G.wealth(s,0),wealth);
 a.equal(G.build(s,1,true),true);a.equal(s.players[0].cash,cash-price+base/2);
});
function exchange(level='hard'){
 const s=G.create(2,level);s.round=3;s.turn=1;s.phase='end';s.players.forEach(p=>p.cash=3000);
 s.board[1].owner=1;s.board[3].owner=0;s.board[6].owner=1;s.board[8].owner=s.board[9].owner=0;
 return s;
}
test('bots proactively offer a mutual group exchange, explain it and wait for human approval',()=>{
 for(const level of ['super-easy','easy','medium','hard']){
  const s=exchange(level);a.equal(G.bot(s),true);a.ok(s.offer,'missing swap for '+level);a.deepEqual(s.offer.give,[6]);a.deepEqual(s.offer.want,[3]);
  a.equal(s.board[6].owner,1);a.match(G.tradeExplanation(s,s.offer),/sẽ đủ nhóm/);
  a.equal(G.answerOffer(s,true),true);a.equal(s.board[3].owner,1);a.equal(s.board[6].owner,0);
 }
});
test('mutual swaps respect human rejection cooldown and do not interrupt play',()=>{
 const s=exchange();G.bot(s);G.answerOffer(s,false);s.turnSerial++;s.turn=1;s.phase='end';s.round=4;
 a.equal(G.bot(s),true);a.equal(s.offer,null);
});
test('bot-to-bot swaps satisfy the selling policy and transfer atomically',()=>{
 const s=exchange();for(const id of [3,8,9])s.board[id].owner=2;
 a.equal(G.bot(s),true);a.equal(s.board[3].owner,1);a.equal(s.board[6].owner,2);
});

const test=require('node:test'),a=require('node:assert/strict'),G=require('../public/typhu-engine');
function setup(level='medium'){
 const s=G.create(2,level);s.round=10;s.players[0].cash=100000;
 s.board[1].owner=0;s.board[3].owner=1;
 return s;
}
function offer(extra={}){return {from:0,to:1,give:[],want:[3],cashGive:50000,cashWant:0,...extra};}
test('cash alone cannot buy the final color property on any difficulty',()=>{
 for(const level of ['super-easy','easy','medium','hard']){
  const s=setup(level),before=s.players.map(p=>p.cash);
  a.equal(G.accepts(s,offer()),false);a.equal(G.submitOffer(s,offer()),false);
  a.equal(s.board[3].owner,1);a.deepEqual(s.players.map(p=>p.cash),before);a.equal(s.offer,undefined);
  a.match(s.lastTradeRejection,/chiến lược/);
 }
});
test('balanced group-building exchange works after the per-land cooldown survives restore',()=>{
 let s=setup();s.board[6].owner=0;s.board[8].owner=s.board[9].owner=1;
 a.equal(G.submitOffer(s,offer()),false);
 s=JSON.parse(JSON.stringify(s));const swap=offer({give:[6],cashGive:1000});
 a.equal(G.submitOffer(s,swap),false);a.match(s.lastTradeRejection,/vòng 13/);
 s.round=12;a.equal(G.submitOffer(s,swap),false);a.equal(s.botTradeRejections['1:3'],13);
 s.round=13;a.equal(G.submitOffer(s,swap),true);a.equal(s.board[3].owner,0);a.equal(s.board[6].owner,1);
});
test('bots protect a completed group and unrelated gifts cannot bypass their strategy',()=>{
 const s=setup();s.board[1].owner=1;s.board[39].owner=0;
 a.equal(G.submitOffer(s,offer({give:[39]})),false);a.equal(s.board[1].owner,1);a.equal(s.board[3].owner,1);
});
test('ordinary isolated properties still sell and invalid offers never start cooldowns',()=>{
 const s=setup();s.board[1].owner=null;
 a.equal(G.submitOffer(s,offer({want:[39]})),false);a.equal(s.botTradeRejections,undefined);
 a.equal(G.submitOffer(s,offer()),true);a.equal(s.board[3].owner,0);
});
test('counteroffers recheck strategy at acceptance when another acquisition completes the buyer group',()=>{
 const s=setup();s.board[1].owner=null;
 a.equal(G.submitOffer(s,offer({cashGive:40})),true);a.ok(s.offer&&s.offer.counter);
 s.board[1].owner=0;
 a.equal(G.answerOffer(s,true),false);a.equal(s.board[3].owner,1);a.ok(s.offer);
 a.equal(G.answerOffer(s,false),true);
});
test('strategy analysis is read-only and consumes no RNG',()=>{
 const s=setup(),before=JSON.stringify(s);G.botTradeReason(s,offer());a.equal(JSON.stringify(s),before);
});

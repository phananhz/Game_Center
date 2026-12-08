const test=require('node:test'),a=require('node:assert/strict'),G=require('../public/typhu-engine');
function arrive(s,id){
 for(let seed=1;seed<10000;seed++){
  const copy=JSON.parse(JSON.stringify(s));copy.rng=seed;copy.phase='roll';
  G.roll(copy);
  if(copy.players[copy.turn].pos===id){Object.assign(s,copy);return;}
 }
 throw Error('No dice seed for destination '+id);
}
function active(bots=2){const s=G.create(bots);G.syncShowdown(s);s.round=6;return s;}
test('small tables develop for five rounds; saved escalation clock survives restore',()=>{
 const s=G.create(2);G.syncShowdown(s);a.equal(s.showdown.startRound,6);s.round=5;a.equal(G.rentFactor(s),1);
 s.round=6;a.equal(G.rentFactor(s),2);s.round=9;a.equal(G.rentFactor(s),2.5);
 const restored=JSON.parse(JSON.stringify(s));G.syncShowdown(restored);a.equal(G.rentFactor(restored),2.5);a.deepEqual(restored.showdown,s.showdown);
});
test('elimination gives one full preparation round; duel preserves accumulated pressure',()=>{
 const s=G.create(5);s.round=20;s.players.slice(3).forEach(p=>p.out=true);G.syncShowdown(s);
 a.equal(s.showdown.startRound,22);s.round=22;a.equal(G.rentFactor(s),2);
 s.round=34;a.equal(G.rentFactor(s),4);s.players[2].out=true;G.syncShowdown(s);
 a.equal(s.showdown.startRound,36);a.equal(G.rentFactor(s),4);
 s.round=36;a.equal(G.rentFactor(s),4);s.round=38;a.equal(G.rentFactor(s),5);
});
test('showdown replaces the old rent multiplier, taxes current cash and modestly increases configured GO reward',()=>{
 const s=active();s.rules={escalatingRent:true};s.round=30;s.goCash=400;
 a.equal(G.rentFactor(s),6);s.players[0].cash=87030;
 a.equal(G.taxAmount(s,s.board[4]),6963);a.equal(G.taxAmount(s,s.board[38]),10444);a.equal(G.goReward(s),460);
 const duel=active(1);duel.goCash=400;duel.players[0].cash=10000;
 a.equal(G.taxAmount(duel,duel.board[4]),1200);a.equal(G.taxAmount(duel,duel.board[38]),1800);a.equal(G.goReward(duel),500);
 duel.players[0].cash=0;a.equal(G.taxAmount(duel,duel.board[4]),200);
});
test('tax is removed from circulation and the same debt amount survives payment later',()=>{
 const s=active();s.rules={parking:true};s.players[0].cash=10000;arrive(s,4);
 a.equal(s.players[0].cash,9200);a.equal(s.parkingPot||0,0);
 const poor=active(1);poor.rules={parking:true};poor.players[0].cash=1;arrive(poor,4);
 a.equal(poor.phase,'debt');a.equal(poor.debt.amount,200);poor.players[0].cash=300;
 G.resolveDebt(poor);a.equal(poor.players[0].cash,100);a.equal(poor.parkingPot||0,0);
});
test('bank penalties and repairs escalate on every map; rewards and player transfers do not',()=>{
 for(const mapId of ['vietnam','metro']){
  for(const [card,expected] of [[12,-15],[10,50],[14,-50]]){
   const s=active();s.mapId=mapId;s.players.forEach(p=>p.cash=10000);s.chanceDeck=[card];s.eventDeckSizes={chance:40};
   const multiplier=mapId==='metro'?(card===10?2.2:2.15):1;
   arrive(s,7);
   const amount=card===12?Math.round(expected*multiplier*2):(expected<0?-Math.round(-expected*multiplier):Math.round(expected*multiplier))*(card===14?2:1);
   a.equal(s.players[0].cash,10000+amount,mapId+' card '+card);
  }
  const s=active();s.mapId=mapId;s.players[0].cash=10000;s.board[1].owner=0;s.board[1].level=1;s.chanceDeck=[13];s.eventDeckSizes={chance:40};arrive(s,7);
  a.equal(s.players[0].cash,10000-Math.round(25*(mapId==='metro'?2.15*1.5:1)*2));
 }
});

test('GO keeps base during preparation and boosts passing and exact landing without round inflation',()=>{
 for(const bots of [1,2]){
  const s=G.create(bots);G.syncShowdown(s);s.goCash=200;
  a.equal(G.goReward(s),200);s.round=6;
  const reward=bots===1?250:230;a.equal(G.goReward(s),reward);
  s.round=100;a.equal(G.goReward(s),reward);
  s.players[0].pos=39;const before=s.players[0].cash;arrive(s,5);
  a.equal(s.players[0].cash,before+reward);
  for(const bonus of [false,true]){
   const landed=active(bots);landed.goCash=200;landed.rules={goBonus:bonus};landed.players[0].pos=34;
   const cash=landed.players[0].cash;arrive(landed,0);
   a.equal(landed.players[0].cash,cash+reward*(bonus?2:1));
  }
  s.goCash=0;a.equal(G.goReward(s),0);
 }
});

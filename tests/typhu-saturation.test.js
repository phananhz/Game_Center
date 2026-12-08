const test=require('node:test'),a=require('node:assert/strict'),G=require('../public/typhu-engine');
function full(mode='standard'){
 const s=G.create(4);s.mode=mode;s.round=10;
 s.board.forEach(t=>{if(['land','rail','utility'].includes(t.type))t.owner=t.id%s.players.length;});
 return s;
}
test('only completely purchased boards trigger saturation, including rail and utility, with a full preparation round',()=>{
 const s=full();s.board[12].owner=null;G.syncSaturation(s);a.equal(s.saturation,undefined);
 s.board[12].owner=1;G.syncSaturation(s);a.equal(s.saturation.startRound,12);a.equal(G.rentFactor(s),1);
 s.round=11;a.equal(G.saturationInfo(s).waiting,true);s.round=12;G.syncSaturation(s);a.equal(G.rentFactor(s),1.5);
 s.round=15;a.equal(G.rentFactor(s),2);s.round=18;a.equal(G.rentFactor(s),2.5);s.round=21;a.equal(G.rentFactor(s),3);s.round=24;a.equal(G.rentFactor(s),3.5);s.round=100;a.equal(G.rentFactor(s),16);
 const restored=JSON.parse(JSON.stringify(s));G.syncSaturation(restored);a.equal(G.rentFactor(restored),16);
});
test('saturation clock persists through restore and property sales; limited modes keep their rules',()=>{
 const s=full();G.syncSaturation(s);s.round=15;G.syncSaturation(s);
 const restored=JSON.parse(JSON.stringify(s));restored.board[12].owner=null;G.syncSaturation(restored);
 a.deepEqual(restored.saturation,s.saturation);a.equal(G.rentFactor(restored),2);
 for(const mode of ['rounds','time','target']){const limited=full(mode);G.syncSaturation(limited);a.equal(G.saturationInfo(limited),null);a.equal(G.rentFactor(limited),1);}
});
test('eight full rounds without bankruptcy enables survival but never changes GO reward',()=>{
 const s=full();G.syncSaturation(s);s.players[0].cash=10000;s.goCash=400;s.round=19;G.syncSaturation(s);
 a.equal(G.saturationInfo(s).survival,false);a.equal(G.taxAmount(s,s.board[4]),200);
 s.round=20;G.syncSaturation(s);a.equal(G.saturationInfo(s).survival,true);
 a.equal(G.taxAmount(s,s.board[4]),800);a.equal(G.taxAmount(s,s.board[38]),1200);a.equal(G.goReward(s),400);
 const restored=JSON.parse(JSON.stringify(s));G.syncSaturation(restored);a.equal(G.saturationInfo(restored).survival,true);
 s.players[4].out=true;s.round=21;G.syncSaturation(s);a.equal(G.saturationInfo(s).survival,true);
});
test('bankruptcy before survival resets the eight-round stability clock',()=>{
 const s=full();G.syncSaturation(s);s.round=17;s.players[4].out=true;G.syncSaturation(s);
 a.equal(G.saturationInfo(s).survivalRound,25);s.round=20;G.syncSaturation(s);a.equal(G.saturationInfo(s).survival,false);
 s.round=25;G.syncSaturation(s);a.equal(G.saturationInfo(s).survival,true);
});
test('showdown preserves the larger rent factor without multiplication',()=>{
 const s=full();G.syncSaturation(s);s.round=21;s.players[4].out=s.players[3].out=true;
 G.syncSaturation(s);G.syncShowdown(s);a.equal(G.rentFactor(s),3);s.round=23;a.equal(G.rentFactor(s),3);s.round=26;a.equal(G.rentFactor(s),3.5);
});
function arrive(s,id){for(let seed=1;seed<10000;seed++){const copy=JSON.parse(JSON.stringify(s));copy.rng=seed;copy.phase='roll';G.roll(copy);if(copy.players[0].pos===id){Object.assign(s,copy);return;}}throw Error('seed');}
test('survival bank penalties are doubled and tax leaves circulation instead of filling parking',()=>{
 const s=full();G.syncSaturation(s);s.round=20;G.syncSaturation(s);s.players.forEach(p=>p.cash=10000);s.rules={parking:true};
 arrive(s,4);a.equal(s.players[0].cash,9200);a.equal(s.parkingPot||0,0);
 const card=full();G.syncSaturation(card);card.round=20;G.syncSaturation(card);card.chanceDeck=[12];card.eventDeckSizes={chance:40};card.players[0].cash=10000;
 arrive(card,7);a.equal(card.players[0].cash,9970);
});
test('purchasing the last asset schedules saturation automatically',()=>{
 const s=full();s.board[39].owner=null;s.players[0].pos=39;s.phase='buy';a.equal(G.buy(s),true);a.equal(s.saturation.startRound,12);
});

test('saturated bots propose a multi-plot exchange to finish both fragmented groups',()=>{
 const s=full();s.difficulty='medium';s.turn=1;s.phase='end';s.players.forEach(p=>p.cash=10000);
 s.board.forEach(t=>{if(t.owner!==null)t.owner=3;});
 s.board[11].owner=s.board[13].owner=0;s.board[14].owner=1;
 s.board[6].owner=s.board[8].owner=1;s.board[9].owner=0;
 G.syncSaturation(s);a.equal(G.bot(s),true);a.ok(s.offer);a.deepEqual(s.offer.give,[6,8]);a.deepEqual(s.offer.want,[11,13]);
 a.equal(G.answerOffer(s,true),true);a.equal(s.board[11].owner,1);a.equal(s.board[6].owner,0);
});

const test=require('node:test'),a=require('node:assert/strict'),G=require('../public/typhu-engine');
test('40 unique squares, 28 purchasable assets and no mortgage fields',()=>{const s=G.create(3);a.equal(s.board.length,40);a.equal(s.board.filter(x=>['land','rail','utility'].includes(x.type)).length,28);a.equal(new Set(s.board.map(x=>x.id)).size,40);a.ok(!JSON.stringify(s).includes('mortgage'));});
test('purchase charges once and refuses replay',()=>{const s=G.create(1);s.players[0].pos=1;s.phase='buy';const cash=s.players[0].cash;a.equal(G.buy(s),true);a.equal(s.players[0].cash,cash-s.board[1].price);a.equal(G.buy(s),false);});
test('building is even and sale restores stock',()=>{const s=G.create(1);s.board[1].owner=s.board[3].owner=0;a.equal(G.build(s,1,false),true);a.equal(G.build(s,1,false),false);a.equal(G.build(s,3,false),true);a.equal(G.build(s,1,true),true);a.equal(s.houses,31);});
test('multi-asset trade is atomic and disallows developed groups',()=>{const s=G.create(1);s.board[1].owner=0;s.board[6].owner=1;const o={from:0,to:1,give:[1],want:[6],cashGive:100,cashWant:0};a.equal(G.validOffer(s,o),true);s.board[1].level=1;a.equal(G.validOffer(s,o),false);});
test('saved RNG reproduces the same next dice and result',()=>{const s=G.create(2),clone=JSON.parse(JSON.stringify(s));G.roll(s);G.roll(clone);a.deepEqual(s,clone);});
test('auction rejects unaffordable or unchanged bids',()=>{const s=G.create(1);s.phase='buy';s.players[0].pos=1;G.auction(s);a.equal(G.bid(s,9999),false);a.equal(G.bid(s,0),false);a.equal(G.bid(s,10),true);G.bid(s,null);a.equal(s.board[1].owner,0);a.equal(s.players[0].cash,1490);});
test('simulations keep exclusive ownership and never negative cash',()=>{for(let game=0;game<30;game++){const s=G.create(1+game%3,'medium');s.mode='rounds';s.roundLimit=8;let n=0;while(s.winner===null&&n++<30000){let actor=s.phase==='auction'?s.auction.actor:s.phase==='debt'?s.debt.player:s.turn;let ok;if(s.phase==='trade')ok=G.answerOffer(s,false);else if(actor)ok=G.bot(s);else if(s.phase==='roll')ok=G.roll(s);else if(s.phase==='buy')ok=s.players[0].cash>s.board[s.players[0].pos].price+100?G.buy(s):G.auction(s);else if(s.phase==='auction')ok=G.bid(s,null);else if(s.phase==='end')ok=G.end(s);else if(s.phase==='debt'){ok=G.resolveDebt(s);if(!ok){const assets=G.owned(s,0);for(const t of assets){if(G.build(s,t.id,true)){ok=true;break;}}if(!ok)ok=G.bankrupt(s);}}a.ok(ok,'blocked '+s.phase);for(const p of s.players)a.ok(p.cash>=0);a.equal(s.houses+s.board.reduce((sum,t)=>sum+(t.level===5?0:t.level),0),32);a.equal(s.hotels+s.board.filter(t=>t.level===5).length,12);}a.notEqual(s.winner,null,'game failed to finish '+s.phase);}});

test('three failed jail rolls with debt resumes movement after payment',()=>{const s=G.create(1);s.players[0].pos=10;s.players[0].jail=1;s.players[0].cash=0;let seed;for(seed=1;seed<10000;seed++){const copy=JSON.parse(JSON.stringify(s));copy.rng=seed;G.roll(copy);if(copy.phase==='debt'){Object.assign(s,copy);break;}}a.equal(s.phase,'debt');a.ok(s.afterDebt.steps>0);s.players[0].cash=100;const steps=s.afterDebt.steps;G.resolveDebt(s);a.equal(s.players[0].pos,(10+steps)%40);});
test('round limit counts a complete circuit even with nonzero starter',()=>{const s=G.create(2);s.turn=1;s.roundRemaining=[0,1,2];s.phase='end';s.extraRoll=false;G.end(s);a.equal(s.round,1);s.phase='end';G.end(s);a.equal(s.round,1);s.phase='end';G.end(s);a.equal(s.round,2);});
test('fractional jail cards and infinite cash are rejected',()=>{const s=G.create(1),o={from:0,to:1,give:[],want:[],cashGive:0,cashWant:0,cardGive:.5};s.players[0].free=1;a.equal(G.validOffer(s,o),false);o.cardGive=0;o.cashGive=Infinity;a.equal(G.validOffer(s,o),false);});
test('bot bankruptcy still auctions assets and skips eliminated players',()=>{const s=G.create(2);s.turn=1;s.board[1].owner=1;s.phase='debt';s.debt={player:1,amount:5000,to:null};G.bankrupt(s);a.equal(s.phase,'auction');a.equal(s.auction.actor,0);G.bid(s,10);G.bid(s,null);a.equal(s.board[1].owner,0);a.equal(s.turn,2);a.equal(s.players[1].out,true);});
test('last house is auctioned when multiple players can build',()=>{const s=G.create(2);for(const id of [1,3])s.board[id].owner=0;for(const id of [6,8,9])s.board[id].owner=1;s.houses=1;a.equal(G.build(s,1,false),true);a.equal(s.phase,'auction');a.equal(s.auction.kind,'building');G.bid(s,50);G.bid(s,null);a.equal(s.board[1].level,1);a.equal(s.houses,0);a.equal(s.players[0].cash,1450);});

test('whole-group hotel liquidation works when the bank has no houses',()=>{const s=G.create(1);s.board[1].owner=s.board[3].owner=0;s.board[1].level=s.board[3].level=5;s.hotels=10;s.houses=0;s.players[0].cash=0;s.phase='debt';s.debt={player:0,amount:200,to:null};a.equal(G.sellGroup(s,1,0),true);a.equal(s.players[0].cash,250);a.equal(s.hotels,12);a.equal(s.board[1].level,0);a.equal(G.resolveDebt(s),true);});

test('infinite ignores caps and continues until the last survivor',()=>{const s=G.create(2);s.mode='infinite';s.round=999;s.activeMs=999999999;s.phase='end';G.end(s);a.equal(s.winner,null);s.phase='debt';s.debt={player:1,amount:99999,to:null};G.bankrupt(s);a.equal(s.winner,null);a.equal(s.players[1].out,true);s.phase='debt';s.debt={player:0,amount:99999,to:null};G.bankrupt(s);a.equal(s.winner,2);a.equal(s.endReason,'last-survivor');});
test('zero cash is not bankruptcy while the player can still continue',()=>{const s=G.create(2);s.mode='infinite';s.players[0].cash=0;s.phase='end';G.end(s);a.equal(s.winner,null);a.equal(s.players[0].out,false);});
test('target ends after an accepted transaction, not before approval',()=>{const s=G.create(2);s.round=3;s.mode='target';s.assetTarget=2000;s.players[0].cash=1900;s.phase='end';const offer={from:1,to:0,give:[],want:[],cashGive:100,cashWant:0};G.submitOffer(s,offer);a.equal(s.winner,null);G.answerOffer(s,true);a.equal(s.winner,0);a.equal(s.endReason,'asset-target');});

test('parallel purchase preserves the auction and protects its leading bid',()=>{
 const s=G.create(2);s.turn=2;s.phase='auction';s.board[39].owner=1;
 s.auction={tile:3,bid:1000,leader:0,actor:2,active:[true,true,true]};
 const offer={from:0,to:1,give:[],want:[39],cashGive:600,cashWant:0};
 a.equal(G.submitOffer(s,offer),false);a.equal(s.board[39].owner,1);
 offer.cashGive=500;a.equal(G.submitOffer(s,offer),true);
 a.equal(s.board[39].owner,0);a.equal(s.players[0].cash,1000);
 a.equal(s.phase,'auction');a.equal(s.auction.actor,2);a.equal(s.auction.bid,1000);
});

test('parallel counteroffer survives a turn change and rejects a stale transfer',()=>{
 const s=G.create(2);s.turn=1;s.phase='end';s.board[39].owner=1;
 const offer={from:0,to:1,give:[],want:[39],cashGive:200,cashWant:0};
 a.equal(G.submitOffer(s,offer),true);a.equal(s.offer.counter,true);a.equal(s.phase,'end');
 a.equal(G.end(s),true);a.equal(s.turn,2);
 s.board[39].owner=2;
 a.equal(G.answerOffer(s,true),false);a.equal(s.players[0].cash,1500);
 a.equal(G.answerOffer(s,false),true);a.equal(s.phase,'roll');a.equal(s.turn,2);
});
test('target includes land and full building value and waits for debt resolution',()=>{const s=G.create(1);s.mode='target';s.assetTarget=2000;s.players[0].cash=1800;s.board[1].owner=0;s.board[1].level=3;a.equal(G.wealth(s,0),2020);s.phase='debt';s.debt={player:0,amount:100,to:null};a.equal(G.checkGoal(s),false);G.resolveDebt(s);a.equal(s.winner,null);s.players[0].cash+=100;G.checkGoal(s);a.equal(s.winner,0);});
test('standard still requires the last surviving player',()=>{const s=G.create(2);s.phase='debt';s.debt={player:1,amount:99999,to:null};G.bankrupt(s);a.equal(s.winner,null);});

test('human bankruptcy leaves remaining bots active in every mode',()=>{for(const mode of ['standard','infinite','rounds','time','target']){const s=G.create(3);s.mode=mode;s.phase='debt';s.debt={player:0,amount:99999,to:null};G.bankrupt(s);a.equal(s.winner,null);a.equal(s.players.filter(p=>!p.out).length,3);a.equal(G.bot(s),true);}});
test('restoring a spectator save keeps bots playing',()=>{const s=G.create(3);s.players[0].out=true;s.turn=1;G.checkEnd(s);a.equal(s.winner,null);a.equal(G.bot(s),true);});
test('six named bots take part in a complete seven-player round',()=>{
 const s=G.create(6);a.equal(s.players.length,7);a.equal(new Set(s.players.map(p=>p.name)).size,7);
 a.ok(s.players.every(p=>!/^Bot /.test(p.name)));
 for(let i=0;i<7;i++){a.equal(s.turn,i);s.phase='end';s.extraRoll=false;G.end(s);}
 a.equal(s.turn,0);a.equal(s.round,2);
});
test('escalating rent uses capped stages for land, rail and utilities',()=>{
 const s=G.create(6);s.rules={escalatingRent:true};s.board[1].owner=1;s.board[5].owner=1;s.board[12].owner=1;s.dice=[3,4];
 for(const [round,factor] of [[1,1],[5,1],[6,1.5],[10,1.5],[11,2],[15,2],[16,3],[100,3]]){
  s.round=round;a.equal(G.rentFactor(s),factor);
  a.equal(G.rent(s,s.board[1]),Math.ceil(Math.ceil(s.board[1].price/10)*factor));
  a.equal(G.rent(s,s.board[5]),Math.ceil(25*factor));a.equal(G.rent(s,s.board[12]),Math.ceil(28*factor));
 }
 s.rules={};a.equal(G.rentFactor(s),1);
});
test('escalating rent preserves configured start reward',()=>{
 const initial=G.create(1);initial.rules={escalatingRent:true};initial.round=20;initial.goCash=350;initial.players[0].pos=39;
 let checked=false;
 for(let seed=1;seed<100;seed++){
  const s=JSON.parse(JSON.stringify(initial));s.rng=seed;G.roll(s);
  if(s.phase==='buy'){a.equal(s.players[0].cash,1850);checked=true;break;}
 }
 a.ok(checked);
});
test('private sale chance decreases with price and rejected offer can sell to bank',()=>{
 const s=G.create(2);s.board[1].owner=0;s.phase='end';s.rng=123456;
 const offer={from:0,to:1,give:[1],want:[],cashGive:0,cashWant:s.board[1].price,cardGive:0,cardWant:0};
 const normal=G.saleChance(s,offer);offer.cashWant=Math.floor(s.board[1].price/2);a.ok(G.saleChance(s,offer)>normal);
 offer.cashWant=s.board[1].price*2;a.ok(G.saleChance(s,offer)<normal);
 let rejected;
 for(let seed=1;seed<100;seed++){const copy=JSON.parse(JSON.stringify(s));copy.rng=seed*99999;G.submitOffer(copy,offer);if(!copy.lastSale.accepted){rejected=copy;break;}}
 a.ok(rejected);a.equal(rejected.board[1].owner,0);a.equal(rejected.players[0].cash,1500);
 a.equal(G.sellToBank(rejected,[1]),true);a.equal(rejected.players[0].cash,1500+Math.floor(s.board[1].price/2));a.equal(rejected.board[1].owner,null);
 a.equal(G.sellToBank(rejected,[1]),false);
});
test('bank sale refuses developed groups and invalid bundles atomically',()=>{
 const s=G.create(1);s.board[1].owner=0;s.board[3].owner=0;s.board[3].level=1;
 a.equal(G.sellToBank(s,[1]),false);a.equal(s.players[0].cash,1500);
 s.board[3].level=0;a.equal(G.sellToBank(s,[1,5]),false);a.equal(s.board[1].owner,0);
 a.equal(G.sellToBank(s,[1,1]),false);
});

const test=require('node:test'),assert=require('node:assert/strict'),G=require('../public/typhu-engine');
function eventState(type,id){
 const s=G.create(3,'hard');s.rng=12345;
 const probe=JSON.parse(JSON.stringify(s));G.roll(probe);
 const destination=type==='chance'?36:33;
 s.players[0].pos=destination-probe.dice[0]-probe.dice[1];
 s[type+'Deck']=[id].concat(Array.from({length:40},(_,i)=>i).filter(i=>i!==id));
 s.eventDeckSizes={chance:40,chest:40};return s;
}
test('board analysis sees public rent exposure without consuming RNG or changing state',()=>{
 const s=G.create(3,'hard');s.players[1].pos=20;
 let calm=G.analyzeBoard(s,1);s.board[26].owner=0;s.board[27].owner=0;s.board[29].owner=0;s.board[27].level=5;
 const before=JSON.stringify(s),danger=G.analyzeBoard(s,1);
 assert.ok(danger.expectedLoss>calm.expectedLoss);assert.ok(danger.reserve>calm.reserve);assert.equal(JSON.stringify(s),before);
 assert.ok(danger.incoming.every(Number.isFinite));
});
test('a completing color-group asset has more strategic value than an isolated asset',()=>{
 const s=G.create(2,'hard');const isolated=G.strategicValue(s,s.board[1],1,G.analyzeBoard(s,1));s.board[3].owner=1;
 assert.ok(G.strategicValue(s,s.board[1],1,G.analyzeBoard(s,1))>isolated);
});
test('hard bot preserves cash when expensive properties are within likely dice range',()=>{
 const s=G.create(2,'hard');s.turn=1;s.phase='buy';s.players[1].pos=21;s.players[1].cash=500;
 s.board[26].owner=s.board[27].owner=s.board[29].owner=0;s.board[27].level=5;s.board[29].level=4;
 G.bot(s);assert.equal(s.phase,'auction');assert.equal(s.board[21].owner,null);
});
test('hard bot chooses building by expected incremental income per construction cost',()=>{
 const s=G.create(2,'hard');s.turn=1;s.phase='end';s.players[1].cash=3000;
 for(const id of [1,3,6,8,9])s.board[id].owner=1;
 const analysis=G.analyzeBoard(s,1);
 const choices=[1,3,6,8,9].map(id=>({id,score:Math.ceil(s.board[id].price/10)*3*(analysis.incoming[id]+.025)/50})).sort((a,b)=>b.score-a.score);
 G.bot(s);assert.equal(s.board[choices[0].id].level,1);assert.equal(s.board.reduce((n,t)=>n+t.level,0),1);
});
test('bot sells to bank to pay a debt before declaring bankruptcy',()=>{
 const s=G.create(2,'hard');s.turn=1;s.phase='debt';s.debt={player:1,amount:20,to:null};s.players.forEach(p=>p.cash=0);s.board[1].owner=1;
 G.bot(s);assert.equal(s.players[1].out,false);assert.equal(s.board[1].owner,null);assert.equal(s.players[1].cash,35);
 G.bot(s);assert.equal(s.phase,'end');assert.equal(s.players[1].cash,15);
});
test('bank auctions after human bankruptcy exclude the spectator and continue to last survivor',()=>{
 const s=G.create(3,'hard');s.mode='infinite';s.board[1].owner=0;s.phase='debt';s.debt={player:0,amount:99999,to:null};
 G.bankrupt(s);assert.equal(s.phase,'auction');assert.equal(s.auction.active[0],false);assert.notEqual(s.auction.actor,0);assert.equal(s.winner,null);
 let guard=0;while(s.phase==='auction'&&guard++<30)G.bot(s);assert.notEqual(s.phase,'auction');assert.notEqual(s.turn,0);
 s.phase='debt';s.debt={player:2,amount:99999,to:1};G.bankrupt(s);
 s.phase='debt';s.debt={player:3,amount:99999,to:1};G.bankrupt(s);assert.equal(s.winner,1);assert.equal(s.endReason,'last-survivor');
});
test('all 80 event cards execute with valid money and board positions',()=>{
 for(const type of ['chance','chest'])for(let id=0;id<40;id++){
  const s=eventState(type,id);G.roll(s);assert.ok(s.lastCard);assert.ok(s.events>=1);
  assert.ok(s.players.every(p=>Number.isFinite(p.cash)&&p.cash>=0&&p.pos>=0&&p.pos<40));
  assert.equal(s[type+'Deck'].length+(s.players.reduce((n,p)=>n+(p.freeCards||[]).filter(c=>c.type===type).length,0)),40);
 }
});
test('new portfolio-based events charge or reward the correct number of assets',()=>{
 let s=eventState('chance',38);s.board[1].owner=s.board[3].owner=0;G.roll(s);assert.equal(s.players[0].cash,1550);
 s=eventState('chest',33);s.board[1].owner=s.board[3].owner=0;G.roll(s);assert.equal(s.players[0].cash,1470);
});
test('expanding saved event decks keeps held jail cards out of the draw pile',()=>{
 const s=eventState('chest',0);s.chestDeck=Array.from({length:16},(_,i)=>i).filter(i=>i!==4);delete s.eventDeckSizes;
 s.players[1].freeCards=[{type:'chest',id:4}];s.players[1].free=1;G.roll(s);
 assert.equal(s.chestDeck.includes(4),false);assert.equal(s.chestDeck.length,39);assert.ok(s.chestDeck.includes(39));
 s.turn=1;s.phase='roll';s.players[1].jail=3;G.release(s);assert.equal(s.chestDeck.length,40);assert.equal(s.chestDeck.includes(4),true);
});
test('all bots share a five-round offer cooldown and rejected land is left alone for ten rounds',()=>{
 const s=G.create(2);s.board[1].owner=s.board[3].owner=0;s.phase='end';
 function request(from,id){return {from:from,to:0,give:[],want:[id],cashGive:100,cashWant:0};}
 assert.equal(G.submitOffer(s,request(1,1)),false);
 s.round=3;assert.equal(G.submitOffer(s,request(1,1)),true);G.answerOffer(s,false);
 s.round=4;assert.equal(G.submitOffer(s,request(2,3)),false);assert.equal(s.phase,'end');
 s.round=8;assert.equal(G.submitOffer(s,request(2,1)),false);assert.equal(G.submitOffer(s,request(2,3)),true);G.answerOffer(s,false);
 const restored=JSON.parse(JSON.stringify(s));restored.round=12;assert.equal(G.submitOffer(restored,request(1,1)),false);
 restored.round=13;assert.equal(G.submitOffer(restored,request(1,1)),true);
});
test('throttled offers do not block bot turns or debt liquidation',()=>{
 const s=G.create(2,'hard');s.round=1;s.turn=1;s.phase='end';s.board[1].owner=0;s.board[3].owner=1;
 assert.equal(G.bot(s),true);assert.notEqual(s.phase,'trade');
 s.turn=1;s.phase='debt';s.debt={player:1,amount:2000,to:null};s.players[1].cash=0;s.players[2].cash=0;
 assert.equal(G.bot(s),true);assert.equal(s.board[3].owner,null);assert.equal(s.players[1].cash,30);
});

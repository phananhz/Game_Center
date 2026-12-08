const test=require('node:test'),a=require('node:assert/strict'),B=require('../public/bots'),U=require('../public/engine'),T=require('../public/typhu-engine');
test('bot identities, styles and portraits stay stable independently of rank and never consume random',()=>{
 const random=Math.random;Math.random=()=>{throw Error('unexpected RNG');};
 try{for(const game of ['uno','typhu']){
  const bots=B.list(game);a.equal(bots.length,50);a.equal(new Set(bots.map(b=>b.id)).size,50);a.equal(new Set(bots.map(b=>b.style)).size,50);
  for(const bot of bots){a.equal(B.get(game,bot.seat).style,bot.style);a.ok(bot.description);a.ok(B.line(game,bot.seat,'opening'));a.ok(B.line(game,bot.seat,'win'));}
  a.equal(B.get(game,0),null);a.equal(B.get(game,51),null);
 }}finally{Math.random=random;}
});
test('Uno personalities bias their own cards without changing legality or reading opponents',()=>{
 const attack={c:'red',v:'+2'},wild={c:'wild',v:'wild'},number={c:'red',v:'9'};
 a.ok(B.unoBias(attack,1)>B.unoBias(number,1));a.ok(B.unoBias(number,2)>B.unoBias(wild,2));a.ok(B.unoBias(wild,3)>B.unoBias(number,3));
 const s=U.create(2,'easy');s.turn=1;const cardCount=s.deck.length+s.pile.length+s.hands.reduce((n,h)=>n+h.length,0);U.bot(s);a.equal(s.deck.length+s.pile.length+s.hands.reduce((n,h)=>n+h.length,0),cardCount);
});
test('Ty Phu auction preferences differ while every bot must respect cash and reserve',()=>{
 a.ok(B.propertyFactor({type:'rail'},4)>B.propertyFactor({type:'land'},4));a.ok(B.propertyFactor({type:'utility'},6)>B.propertyFactor({type:'land'},6));
 a.ok(B.get('typhu',2).reserve>B.get('typhu',1).reserve);
 for(let player=1;player<=6;player++){
  const s=T.create(6,'easy');s.turn=player;s.players[player].pos=5;s.phase='buy';T.auction(s);s.auction.actor=player;s.players[player].cash=5;
  a.equal(T.bot(s),true);a.equal(s.players[player].cash,5);a.equal(s.auction.bid,0);
 }
});

test('random matchmaking can reach all 50 bots, never duplicates a seat, and leaves gameplay random alone',()=>{
 const random=Math.random;Math.random=()=>{throw Error('gameplay random must not be used for roster selection');};
 try{for(const game of ['uno','typhu']){
  const all=B.pick(game,50);a.equal(new Set(all).size,50);a.ok(all.includes(50));
  for(let i=0;i<20;i++){const ids=B.pick(game,6);a.equal(ids.length,6);a.equal(new Set(ids).size,6);a.ok(ids.every(n=>n>=1&&n<=50));}
 }}finally{Math.random=random;}
});
test('lineups follow bot identity rather than seat and preserve names and styles through save/restore',()=>{
 const ids=[50,17,42],s=U.create(3,'easy',ids);a.deepEqual(s.botIds,[0,...ids]);a.equal(U.name(s,1),B.get('uno',50).name);
 a.equal(U.name(s,2),B.get('uno',17).name);const restored=JSON.parse(JSON.stringify(s));a.equal(B.forSeat('uno',restored,1).id,'uno-50');
 const ty=T.create(3,'easy','vietnam',ids);a.equal(ty.players[1].name,B.get('typhu',50).name);a.equal(B.forSeat('typhu',ty,3).style,B.get('typhu',42).style);
 a.equal(B.assign('typhu',ty,[7,7,9]),false);a.equal(B.assign('typhu',ty,[51,2,3]),false);
});

test('all 50 bots per game have distinct decision preference vectors rather than name-only copies',()=>{
 const cards=[{c:'red',v:'+2'},{c:'wild',v:'wild'},{c:'red',v:'9'},{c:'red',v:'reverse'},{c:'blue',v:'0'}];
 a.equal(new Set(B.list('uno').map(b=>JSON.stringify(cards.map(c=>B.unoBias(c,b.number))))).size,50);
 a.equal(new Set(B.list('typhu').map(b=>JSON.stringify([b.reserve,b.land,b.rail,b.utility,b.build,b.trade,b.preferredGroup]))).size,50);
 const fs=require('node:fs'),path=require('node:path');for(const game of ['uno','typhu'])for(const b of B.list(game))a.ok(fs.existsSync(path.join(__dirname,'../public',b.avatar)));
});

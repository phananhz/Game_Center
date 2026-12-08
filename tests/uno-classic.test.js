const test=require('node:test'),assert=require('node:assert/strict'),Uno=require('../public/engine');
function state(hand){return {version:1,classic:true,hands:[hand,[{c:'green',v:'1'}],[{c:'blue',v:'9'}]],pile:[{c:'red',v:'2'}],deck:Array.from({length:30},()=>({c:'yellow',v:'6'})),turn:0,direction:1,color:'red',winner:null,drawn:null,log:[],moves:0};}
test('classic UNO can be caught, rescued, or expire on the next action',()=>{
 let s=state([{c:'red',v:'5'},{c:'blue',v:'7'}]);Uno.play(s,0,0,'red',false);
 assert.equal(s.hands[0].length,1);assert.equal(s.unoPending,0);assert.equal(Uno.catchUno(s,1),true);assert.equal(s.hands[0].length,3);assert.equal(Uno.catchUno(s,2),false);
 s=state([{c:'red',v:'5'},{c:'blue',v:'7'}]);Uno.play(s,0,0,'red',false);assert.equal(Uno.callUno(s,0),true);assert.equal(Uno.catchUno(s,1),false);
 s=state([{c:'red',v:'5'},{c:'blue',v:'7'}]);Uno.play(s,0,0,'red',false);Uno.take(s,1);assert.equal(Uno.catchUno(s,2),false);
});
test('illegal draw four challenge penalizes actor and challenger retains turn',()=>{
 const s=state([{c:'wild',v:'+4'},{c:'red',v:'7'}]);assert.equal(Uno.play(s,0,0,'blue',true),true);
 assert.equal(s.turn,1);assert.equal(s.hands[1].length,1);assert.equal(Uno.take(s,1),false);assert.equal(Uno.play(s,1,0,'green',false),false);
 assert.equal(Uno.resolveDrawFour(s,2,true),false);assert.equal(Uno.resolveDrawFour(s,1,true),true);
 assert.equal(s.hands[0].length,5);assert.equal(s.hands[1].length,1);assert.equal(s.turn,1);assert.equal(s.lastChallenge.guilty,true);
});
test('legal draw four challenge gives six cards and final card settles before scoring',()=>{
 const s=state([{c:'wild',v:'+4'}]);Uno.play(s,0,0,'blue',true);assert.equal(s.winner,null);
 const restored=JSON.parse(JSON.stringify(s));Uno.resolveDrawFour(restored,1,true);
 assert.equal(restored.hands[1].length,7);assert.equal(restored.winner,0);assert.equal(restored.lastChallenge.guilty,false);
 assert.equal(Uno.resolveDrawFour(restored,1,true),false);
});
test('accepting a bluff draws four without revealing the hand',()=>{
 const s=state([{c:'wild',v:'+4'},{c:'red',v:'5'}]);Uno.play(s,0,0,'blue',true);Uno.resolveDrawFour(s,1,false);
 assert.equal(s.hands[1].length,5);assert.equal(s.turn,2);assert.deepEqual(s.lastChallenge.cards,[]);
});
test('all opening actions and seven seats conserve the deck and choose starter correctly',()=>{
 const random=Math.random;let seed=1;Math.random=()=>{seed=seed*16807%2147483647;return(seed-1)/2147483646;};
 const found=new Set();
 try{for(let game=0;game<300;game++){
  const s=Uno.create(6,'medium'),card=s.pile[0],first=(s.dealer+1)%7;found.add(card.v);
  assert.equal(s.hands.length,7);assert.equal(s.hands.flat().length+s.deck.length+s.pile.length,108);assert.notEqual(card.v,'+4');
  assert.equal(s.turn,card.v==='reverse'?s.dealer:['skip','+2'].includes(card.v)?(first+1)%7:first);
  if(card.v==='+2')assert.equal(s.hands[first].length,9);
  else assert.ok(s.hands.every(hand=>hand.length===7));
  if(s.openingColor){assert.equal(Uno.take(s,0),false);assert.equal(Uno.chooseOpeningColor(s,'blue'),true);assert.equal(s.color,'blue');}
 }for(const card of ['reverse','skip','+2','wild'])assert.ok(found.has(card));}finally{Math.random=random;}
});
test('seven-player bots finish without reading hidden challenge evidence',()=>{
 for(let game=0;game<15;game++){
  let s=Uno.create(6,'hard'),turns=0;
  while(s.winner===null&&turns++<15000){
   if(s.turn===0){if(s.openingColor)Uno.chooseOpeningColor(s,'blue');else if(s.pendingDrawFour)Uno.resolveDrawFour(s,0,game%2===0);else {const move=Uno.hint(s);if(move)Uno.play(s,0,move.index,move.color,true);else Uno.take(s,0);}}
   else Uno.bot(s);
   assert.equal(s.hands.flat().length+s.deck.length+s.pile.length,108);
   if(turns%15===0)s=JSON.parse(JSON.stringify(s));
  }assert.notEqual(s.winner,null);
 }
});

const test=require('node:test'),assert=require('node:assert/strict'),Uno=require('../public/engine');
function fixture(card,hand){return {version:1,hands:[hand,[{c:'blue',v:'3'},{c:'green',v:'4'}]],pile:[card],deck:[{c:'yellow',v:'6'},{c:'green',v:'8'},{c:'red',v:'3'},{c:'blue',v:'1'}],turn:0,direction:1,color:card.c,winner:null,drawn:null,log:[],moves:0};}
test('deck contains 108 cards and never opens with draw four',()=>{const s=Uno.create(3,'medium');assert.equal(s.hands.length,4);assert.equal(s.hands.flat().length+s.deck.length+s.pile.length,108);assert.notEqual(s.pile[0].v,'+4');});
test('reject wrong turn and invalid cards; +4 requires no matching color',()=>{const s=fixture({c:'red',v:'2'},[{c:'blue',v:'9'},{c:'wild',v:'+4'},{c:'red',v:'7'}]);assert.equal(Uno.legal(s,0,0),false);assert.equal(Uno.legal(s,0,1),false);assert.equal(Uno.play(s,1,0,'blue',true),false);});
test('forgot UNO gets penalty; reverse skips opponent in duel',()=>{const s=fixture({c:'red',v:'2'},[{c:'red',v:'reverse'},{c:'blue',v:'9'}]);assert.equal(Uno.play(s,0,0,'red',false),true);assert.equal(s.hands[0].length,3);assert.equal(s.turn,0);});
test('draw then play only drawn card, or pass',()=>{const s=fixture({c:'red',v:'2'},[{c:'red',v:'9'}]);s.deck.push({c:'red',v:'7'});Uno.take(s,0);assert.equal(Uno.legal(s,0,0),false);assert.equal(Uno.legal(s,0,1),true);assert.equal(Uno.take(s,0),false);assert.equal(Uno.pass(s,0),true);assert.equal(s.turn,1);});
test('draw penalty still applies to final card',()=>{const s=fixture({c:'red',v:'2'},[{c:'red',v:'+2'}]);Uno.play(s,0,0,'red',true);assert.equal(s.winner,0);assert.equal(s.hands[1].length,4);});
test('clockwise follows bottom, left, top, right; reverse follows the opposite order',()=>{
  const s=fixture({c:'red',v:'2'},[{c:'red',v:'3'},{c:'blue',v:'9'}]);
  s.hands=[[{c:'red',v:'3'},{c:'blue',v:'9'}],[{c:'red',v:'4'},{c:'blue',v:'9'}],[{c:'red',v:'5'},{c:'blue',v:'9'}],[{c:'red',v:'6'},{c:'blue',v:'9'}]];
  for(const p of [0,1,2,3]){assert.equal(s.turn,p);Uno.play(s,p,0,'red',true);}assert.equal(s.turn,0);
  s.hands[0]=[{c:'red',v:'reverse'},{c:'blue',v:'9'}];Uno.play(s,0,0,'red',true);assert.equal(s.turn,3);assert.equal(s.direction,-1);
});
test('bot refuses to play a human turn and skip/penalty records explain missed turns',()=>{
  const s=fixture({c:'red',v:'2'},[{c:'red',v:'3'},{c:'blue',v:'9'}]);assert.equal(Uno.bot(s),false);assert.equal(s.moves,0);
  s.turn=1;s.hands[1]=[{c:'red',v:'+2'},{c:'blue',v:'8'}];Uno.bot(s);assert.equal(s.lastAction.skipped,0);assert.equal(s.lastAction.penalty,2);assert.ok(s.log.some(x=>x.includes('Bạn rút 2 lá và mất lượt')));
});
test('simulated games preserve all 108 cards and reach a winner',()=>{for(let game=0;game<100;game++){const s=Uno.create(1+game%3,'medium');let turns=0;while(s.winner===null&&turns++<10000){if(s.turn===0){if(s.openingColor){Uno.chooseOpeningColor(s,'red');continue;}if(s.pendingDrawFour){Uno.resolveDrawFour(s,0,false);continue;}const i=s.hands[0].findIndex((_,i)=>Uno.legal(s,0,i));if(i<0)Uno.take(s,0);else Uno.play(s,0,i,'blue',true);}else Uno.bot(s);assert.equal(s.hands.flat().length+s.deck.length+s.pile.length,108);}assert.notEqual(s.winner,null);}});
test('hard bot blocks a public one-card threat without reading the opponent hand',()=>{
  const s=fixture({c:'red',v:'2'},[{c:'blue',v:'9'}]);s.turn=1;s.difficulty='hard';
  s.hands[1]=[{c:'red',v:'5'},{c:'red',v:'skip'},{c:'wild',v:'wild'}];
  Object.defineProperty(s.hands[0],0,{get(){throw new Error('Bot read a hidden card');}});
  assert.equal(Uno.bot(s),true);assert.equal(s.pile.at(-1).v,'skip');
});
test('hard bot chooses a color from its remaining hand and hint never mutates state',()=>{
  const s=fixture({c:'red',v:'2'},[{c:'red',v:'3'},{c:'blue',v:'9'}]);
  const original=JSON.stringify(s),hint=Uno.hint(s);assert.equal(hint.index,0);assert.equal(JSON.stringify(s),original);
  s.turn=1;s.difficulty='hard';s.hands[1]=[{c:'wild',v:'wild'},{c:'blue',v:'8'},{c:'blue',v:'7'}];Uno.bot(s);assert.equal(s.color,'blue');
});
test('100 hard-bot games finish while preserving all cards',()=>{
  for(let game=0;game<100;game++) {
    const s=Uno.create(1+game%3,'hard');let turns=0;
    while(s.winner===null&&turns++<10000){if(s.turn===0){if(s.openingColor){Uno.chooseOpeningColor(s,'red');continue;}if(s.pendingDrawFour){Uno.resolveDrawFour(s,0,false);continue;}const move=Uno.hint(s);if(move)Uno.play(s,0,move.index,move.color,true);else Uno.take(s,0);}else Uno.bot(s);
      assert.equal(s.hands.flat().length+s.deck.length+s.pile.length,108);
    }assert.notEqual(s.winner,null);
  }
});
test('super easy uses exactly the same seven-card deal as normal difficulty',()=>{
  const original=Math.random;let seed=123;
  function random(){seed=(seed*16807)%2147483647;return(seed-1)/2147483646;}
  try {Math.random=random;const normal=Uno.create(3,'easy');seed=123;const simple=Uno.create(3,'super-easy');
    assert.deepEqual(simple.hands,normal.hands);assert.deepEqual(simple.deck,normal.deck);assert.deepEqual(simple.pile,normal.pile);
    assert.ok(simple.hands.every(hand=>hand.length===7||hand.length===9));
  }finally{Math.random=original;}
});
test('super easy may draw voluntarily but can still legally win',()=>{
  const original=Math.random;
  try {
    let s=fixture({c:'red',v:'2'},[{c:'blue',v:'9'}]);s.difficulty='super-easy';s.turn=1;s.hands[1]=[{c:'red',v:'5'}];
    Math.random=()=>0;Uno.bot(s);assert.equal(s.winner,null);assert.equal(s.hands[1].length,2);
    s=fixture({c:'red',v:'2'},[{c:'blue',v:'9'}]);s.difficulty='super-easy';s.turn=1;s.hands[1]=[{c:'red',v:'5'}];
    Math.random=()=>0.99;Uno.bot(s);assert.equal(s.winner,1);
  }finally{Math.random=original;}
});
test('super easy prefers a normal card over an attack when choosing to play',()=>{
  const s=fixture({c:'red',v:'2'},[{c:'blue',v:'9'}]);s.difficulty='super-easy';s.turn=1;s.hands[1]=[{c:'red',v:'5'},{c:'red',v:'skip'}];
  const original=Math.random;try{Math.random=()=>0.9;Uno.bot(s);assert.equal(s.pile.at(-1).v,'5');}finally{Math.random=original;}
});
test('100 super-easy games finish normally and preserve every card',()=>{
  for(let game=0;game<100;game++) {
    const s=Uno.create(1+game%3,'super-easy');let moves=0;
    while(s.winner===null&&moves++<10000) {
      if(s.turn===0){if(s.openingColor){Uno.chooseOpeningColor(s,'red');continue;}if(s.pendingDrawFour){Uno.resolveDrawFour(s,0,false);continue;}const move=Uno.hint(s);if(move)Uno.play(s,0,move.index,move.color,true);else Uno.take(s,0);}else Uno.bot(s);
      assert.equal(s.hands.flat().length+s.deck.length+s.pile.length,108);
    }assert.notEqual(s.winner,null);
  }
});

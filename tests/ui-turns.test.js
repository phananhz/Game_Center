const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const Uno = require('../public/engine');

// Exercise the actual UI controller with a small DOM and a deterministic clock.
// This catches stale timers consuming human turns without a browser dependency.
function controller(initial, extraStore={}) {
  const nodes = {}, store = {...extraStore,'banchoi.uno.v1':JSON.stringify(initial)}, timers = new Map();
  let now = 0, id = 0;
  function node() {
    const n = {className:'',children:[],style:{},attributes:{},hidden:false,disabled:false,
      appendChild(child){this.children.push(child);child.parentNode=this;return child;},
      insertBefore(child,before){const i=this.children.indexOf(before);this.children.splice(i<0?this.children.length:i,0,child);child.parentNode=this;return child;},
      removeChild(child){this.children.splice(this.children.indexOf(child),1);child.parentNode=null;},
      setAttribute(k,v){this.attributes[k]=v;},getAttribute(k){return this.attributes[k];},
      getBoundingClientRect(){return {left:0,top:0,width:80,height:116};},
      focus(){},querySelector(selector){return get('query:'+selector);},
      getElementsByTagName(){return this.children;}
    };
    Object.defineProperty(n,'innerHTML',{set(value){this.children=[];},get(){return '';}});
    Object.defineProperty(n,'lastChild',{get(){return this.children[this.children.length-1];}});
    return n;
  }
  function get(id){return nodes[id] || (nodes[id]=node());}
  get('table').hidden=true;get('modal').hidden=true;
  const document={getElementById:get,createElement:node,body:node(),activeElement:node()};
  vm.runInNewContext(fs.readFileSync(require.resolve('../public/stats.js'),'utf8')+'\n'+fs.readFileSync(require.resolve('../public/app'),'utf8'),{
    Uno,document,window:{BotRoster:require('../public/bots'),pageXOffset:0,pageYOffset:0,matchMedia(){return {matches:false};}},
    localStorage:{getItem(k){return store[k]||null;},setItem(k,v){store[k]=v;}},
    setTimeout(fn,delay){timers.set(++id,{fn,at:now+delay});return id;},clearTimeout(id){timers.delete(id);}
  });
  get('open-setup').onclick();get('resume').onclick();
  return {get,stored(key){return store[key];},save(){return JSON.parse(store['banchoi.uno.v1']);},advance(ms){
    const end=now+ms;let guard=0;
    while(true){const pending=[...timers.entries()].filter(([,v])=>v.at<=end).sort((a,b)=>a[1].at-b[1].at);if(!pending.length)break;
      assert.ok(guard++<1000,'timer loop');const [key,timer]=pending[0];timers.delete(key);now=timer.at;timer.fn();
    }now=end;
  }};
}
function fixture(turn=0) {
  return {version:1,hands:[[{c:'red',v:'3'},{c:'blue',v:'8'}],[{c:'red',v:'5'},{c:'green',v:'9'},{c:'yellow',v:'2'}]],
    pile:[{c:'red',v:'7'}],deck:[{c:'blue',v:'2'},{c:'green',v:'4'},{c:'yellow',v:'8'}],
    turn,direction:1,color:'red',winner:null,drawn:null,difficulty:'medium',log:[],moves:0};
}
test('human turn waits indefinitely; bot timer stops after returning control',()=>{
  let ui=controller(fixture());ui.advance(20000);assert.equal(ui.save().moves,0);assert.equal(ui.get('draw').disabled,false);
  ui=controller(fixture(1));ui.advance(10000);assert.equal(ui.save().turn,0);assert.equal(ui.save().moves,1);
  assert.equal(ui.get('turn-title').textContent,'Đến lượt bạn!');assert.equal(ui.get('hand').children[0].disabled,false);
  ui.advance(20000);assert.equal(ui.save().moves,1);
});
test('UNO lights only in a valid state, announces on click and avoids penalty',()=>{
  const ui=controller(fixture());assert.equal(ui.get('uno-call').disabled,false);
  ui.get('uno-call').onclick();assert.equal(ui.get('uno-call').attributes['aria-pressed'],'true');
  assert.equal(ui.get('uno-burst').className,'uno-burst visible');
  ui.get('hand').children[0].onclick();ui.advance(850);
  assert.equal(ui.save().hands[0].length,1);assert.equal(ui.get('uno-call').disabled,true);
  assert.ok(ui.save().log.includes('Bạn hô UNO!'));
});
test('UNO stays disabled with more than 2 cards, no legal card, or bot turn',()=>{
  const s=fixture();s.hands[0].push({c:'blue',v:'9'});assert.equal(controller(s).get('uno-call').disabled,true);
  s.hands[0]=[{c:'green',v:'2'},{c:'blue',v:'8'}];assert.equal(controller(s).get('uno-call').disabled,true);
  assert.equal(controller(fixture(1)).get('uno-call').disabled,true);
});
test('reverse returns control to human without another bot action',()=>{
  const s=fixture(1);s.hands.push([{c:'red',v:'9'},{c:'green',v:'2'}],[{c:'blue',v:'2'},{c:'yellow',v:'4'}]);
  s.hands[1]=[{c:'red',v:'reverse'},{c:'green',v:'1'}];
  const ui=controller(s);ui.advance(20000);assert.equal(ui.save().turn,0);assert.equal(ui.save().direction,-1);assert.equal(ui.save().moves,1);
  assert.equal(ui.get('orbit-n').textContent,'←');assert.equal(ui.get('turn-order').textContent,'Bạn → Kem → Nắng → Mây → Bạn');
});
test('pause freezes bot timers and resume continues the same game',()=>{
  const ui=controller(fixture(1));ui.get('pause').onclick();ui.advance(20000);assert.equal(ui.save().moves,0);
  ui.get('resume-play').onclick();ui.advance(5000);assert.equal(ui.save().moves,1);assert.equal(ui.save().turn,0);
});
test('hint does not play for the user; sorting cannot change the drawn-card rule',()=>{
  const ui=controller(fixture());ui.get('hint').onclick();assert.equal(ui.save().moves,0);
  assert.ok(ui.get('hand').children[0].className.includes('hinted'));
  const s=fixture();s.drawn=1;s.hands[0][1]={c:'red',v:'8'};
  const drawn=controller(s);assert.equal(drawn.get('sort').disabled,true);drawn.get('sort').onclick();assert.equal(drawn.save().drawn,1);
});
test('finished game is counted once even after restoring it',()=>{
  const s=fixture();s.id='test-finish';s.hands[0]=[{c:'red',v:'3'}];
  const ui=controller(s);ui.get('hand').children[0].onclick();ui.advance(850);
  const stats=ui.stored('banchoi.stats.v1');assert.equal(JSON.parse(stats).played,1);assert.equal(JSON.parse(stats).wins,1);
  const restored=controller(ui.save(),{'banchoi.stats.v1':stats});assert.equal(JSON.parse(restored.stored('banchoi.stats.v1')).played,1);
  restored.get('rematch').onclick();assert.equal(restored.save().winner,null);assert.ok(restored.save().turn>=0&&restored.save().turn<restored.save().hands.length);
});

test('series points survive restore without counting a round twice',()=>{
  const s=fixture();s.id='series-round';s.hands[0]=[{c:'red',v:'3'}];
  s.series={target:500,scores:[0,0],rounds:0,lastId:null};
  const ui=controller(s);ui.get('hand').children[0].onclick();ui.advance(850);
  const saved=ui.save();assert.equal(saved.series.rounds,1);assert.ok(saved.series.scores[0]>0);
  const restored=controller(saved);assert.deepEqual(restored.save().series,saved.series);
  restored.get('rematch').onclick();assert.equal(restored.save().winner,null);
  assert.deepEqual(restored.save().series.scores,saved.series.scores);
});
test('reaching series target starts a fresh series on rematch',()=>{
  const s=fixture();s.id='series-final';s.hands[0]=[{c:'red',v:'3'}];
  s.series={target:500,scores:[499,0],rounds:2,lastId:'previous-round'};
  const ui=controller(s);ui.get('hand').children[0].onclick();ui.advance(850);
  assert.ok(ui.save().series.scores[0]>=500);
  ui.get('rematch').onclick();assert.deepEqual(ui.save().series.scores,[0,0]);assert.equal(ui.save().series.rounds,0);
});
test('human can resolve restored draw-four challenge and inspect evidence',()=>{
 const s=fixture();s.pendingDrawFour={actor:1,victim:0,illegal:true,cards:[{c:'red',v:'5'},{c:'wild',v:'+4'}],color:'red'};
 s.hands[1]=[{c:'red',v:'5'}];const ui=controller(s);
 assert.equal(ui.get('draw').disabled,true);
 assert.equal(ui.get('modal').hidden,false);ui.get('challenge-four').onclick();ui.advance(850);
 assert.equal(ui.save().pendingDrawFour,null);assert.equal(ui.save().turn,0);assert.equal(ui.get('modal').hidden,false);
 assert.equal(ui.get('challenge-cards').children.length,2);ui.get('challenge-continue').onclick();assert.equal(ui.get('modal').hidden,true);
});
test('catch button and late UNO call work before the next action',()=>{
 let s=fixture();s.unoPending=1;s.hands[1]=[{c:'red',v:'5'}];let ui=controller(s);
 ui.get('rule-decisions').children.find(n=>n.textContent.includes('Bắt lỗi')).onclick();ui.advance(850);
 assert.equal(ui.save().hands[1].length,3);assert.equal(ui.save().unoPending,null);
 s=fixture(1);s.unoPending=0;s.hands[0]=[{c:'blue',v:'8'}];ui=controller(s);
 assert.equal(ui.get('uno-call').disabled,false);ui.get('uno-call').onclick();assert.equal(ui.save().unoPending,null);
});

test('restored +4 prompts immediately and can be left and resumed without losing state',()=>{
 const s=fixture();s.pendingDrawFour={actor:1,victim:0,illegal:false,cards:[{c:'wild',v:'+4'}],color:'red'};s.deck.push({c:'blue',v:'1'});
 let ui=controller(s);assert.equal(ui.get('modal').hidden,false);assert.equal(ui.get('close-modal').hidden,true);
 ui.get('leave-decision').onclick();assert.ok(ui.save().pendingDrawFour);
 ui=controller(ui.save());assert.equal(ui.get('modal').hidden,false);ui.get('accept-four').onclick();ui.advance(850);
 assert.equal(ui.save().pendingDrawFour,null);assert.equal(ui.save().hands[0].length,6);
});
test('opening wild resumes with a color selection instead of locked controls',()=>{
 const s=fixture();s.openingColor=true;s.pile=[{c:'wild',v:'wild'}];const ui=controller(s);
 assert.equal(ui.get('modal').hidden,false);ui.get('opening-colors').children.find(n=>n.textContent==='Lam').onclick();ui.advance(0);
 assert.equal(ui.save().openingColor,false);assert.equal(ui.save().color,'blue');assert.equal(ui.get('draw').disabled,false);
});
test('invalid saved draw index is repaired and a valid drawn card still has a pass action',()=>{
 for(const drawn of [undefined,99,-1]){const s=fixture();s.drawn=drawn;const ui=controller(s);assert.equal(ui.save().drawn,null);assert.equal(ui.get('draw').disabled,false);}
 const s=fixture();s.drawn=1;const ui=controller(s);assert.equal(ui.get('draw').disabled,true);assert.equal(ui.get('pass').hidden,false);assert.equal(ui.get('pass').disabled,false);
 ui.get('pass').onclick();ui.advance(0);assert.equal(ui.save().turn,1);
});
test('pausing during a +4 animation resumes into the required decision',()=>{
 const s=fixture(1);s.hands[1]=[{c:'wild',v:'+4'},{c:'green',v:'9'}];s.difficulty='hard';
 const ui=controller(s);ui.advance(1300);assert.ok(ui.save().pendingDrawFour);
 ui.get('pause').onclick();ui.advance(850);ui.get('resume-play').onclick();assert.equal(ui.get('modal').hidden,false);
 ui.get('accept-four').onclick();ui.advance(850);assert.equal(ui.save().pendingDrawFour,null);
});

test('home counters include Ty Phu and persist shared completed Uno wins after reload',()=>{
 const finished=fixture();finished.winner=0;finished.id='shared-uno';
 const ui=controller(finished,{'banchoi.typhu.stats':JSON.stringify({played:2,wins:1,ids:{old:true}})});
 assert.equal(ui.get('stats-played').textContent,3);assert.equal(ui.get('stats-wins').textContent,2);assert.equal(ui.get('stats-rate').textContent,'67%');
 const reload=controller(ui.save(),{'banchoi.totals.v1':ui.stored('banchoi.totals.v1'),'banchoi.stats.v1':ui.stored('banchoi.stats.v1')});
 assert.equal(reload.get('stats-played').textContent,3);
});
test('Uno setup, pace and reduced motion survive reload and opening setup again',()=>{
 const settings={'banchoi.uno.setup.v1':JSON.stringify({bots:'6',difficulty:'hard','series-mode':'1000'}),'banchoi.pace':'700','banchoi.motion':'reduce'};
 const ui=controller(fixture(),settings);assert.equal(ui.get('bot-pace').value,'700');assert.equal(ui.get('reduce-motion').checked,true);
 ui.get('open-setup').onclick();assert.equal(ui.get('bots').value,'6');assert.equal(ui.get('difficulty').value,'hard');assert.equal(ui.get('series-mode').value,'1000');
 ui.get('bots').value='4';ui.get('bots').onchange();
 const reload=controller(fixture(),{'banchoi.uno.setup.v1':ui.stored('banchoi.uno.setup.v1')});reload.get('open-setup').onclick();assert.equal(reload.get('bots').value,'4');
});

test('ranked Uno setup locks custom fields and opens a rank-controlled registered game',()=>{
 const ui=controller(fixture());ui.get('open-setup').onclick();ui.get('match-mode').value='ranked';ui.get('match-mode').onchange();
 assert.equal(ui.get('bots').disabled,true);assert.equal(ui.get('uno-custom-settings').hidden,true);ui.get('start').onclick();
 const state=ui.save();assert.equal(state.ranked,true);assert.equal(state.difficulty,'easy');assert.equal(state.hands.length,3);assert.equal(state.series,undefined);
 assert.equal(JSON.parse(ui.stored('banchoi.totals.v1')).profile.active.uno.id,state.id);
});

test('Uno seats hide personality labels and keep public quotes and difficulty',()=>{
 const ui=controller(fixture(1));const seat=ui.get('opponents').children[0];
 assert.ok(!seat.children[0].children.some(n=>n.children&&n.children.some(c=>c.className==='bot-style')));
 assert.ok(ui.get('bot-quote').textContent.includes('Mây'));assert.equal(ui.save().difficulty,'medium');
});

test('restored Uno lineup uses selected bot names and personality beyond the original six',()=>{
 const s=Uno.create(2,'easy',[50,17]);s.turn=1;const ui=controller(s);const text=JSON.stringify(ui.get('opponents').children.map(n=>n.children[0].children[1].children.map(c=>c.textContent)));
 assert.ok(text.includes(require('../public/bots').get('uno',50).name));assert.ok(ui.get('bot-quote').textContent.includes(require('../public/bots').get('uno',50).name));
 assert.equal(ui.save().difficulty,'easy');assert.deepEqual(ui.save().botIds,[0,50,17]);
});

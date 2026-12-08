const test=require('node:test'),a=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
function setup(reduced=false,roster=null){
 const nodes={},events={},timers=new Map();let clock=0,serial=0,ready=0,lineup=null;
 function node(){const n={children:[],style:{},className:'',setAttribute(){},appendChild(c){c.parentNode=this;this.children.push(c);},removeChild(c){this.children.splice(this.children.indexOf(c),1);c.parentNode=null;},focus(){}};Object.defineProperty(n,'id',{get(){return n._id;},set(id){n._id=id;nodes[id]=n;}});return n;}
 const document={body:node(),activeElement:node(),createElement:node,getElementById(id){return nodes[id]||null;},addEventListener(name,fn){events[name]=fn;}};
 const window={BotRoster:roster,GameStats:{equipped(type){return type==='avatar'?{icon:'🐱'}:type==='frame'?{id:'frame-gold'}:null;},nextRank(){return {tier:0,name:'Đồng V',levelLabel:'Dễ',points:0};}},matchMedia(){return {matches:reduced};},addEventListener(name,fn){events[name]=fn;}};
 vm.runInNewContext(fs.readFileSync(require.resolve('../public/matchmaking'),'utf8'),{window,document,setTimeout(fn,ms){timers.set(++serial,{fn,at:clock+ms});return serial;},clearTimeout(id){timers.delete(id);}});
 function advance(ms){const end=clock+ms;while(true){const due=[...timers].filter(([,v])=>v.at<=end).sort((a,b)=>a[1].at-b[1].at)[0];if(!due)break;timers.delete(due[0]);clock=due[1].at;due[1].fn();}clock=end;}
 return {api:window.RankedMatchmaking,document,events,nodes,advance,enter(ids){lineup=ids;ready++;},get lineup(){return lineup;},get ready(){return ready;}};
}
test('rank matchmaking waits before game creation and ignores double-clicks',()=>{
 const ui=setup();a.equal(ui.api.start('uno',ui.enter),true);a.equal(ui.api.start('uno',ui.enter),false);a.equal(ui.ready,0);
 ui.advance(900);a.equal(ui.ready,0);a.ok(ui.nodes.matchmaking.children[0].children.some(n=>String(n.textContent).includes('Đã tìm đủ 2 bot')));
 ui.advance(2500);a.equal(ui.ready,1);a.equal(ui.document.body.children.length,0);ui.advance(5000);a.equal(ui.ready,1);
});
test('cancelling matchmaking creates no match and leaves no timers or scroll lock',()=>{
 const ui=setup();ui.api.start('typhu',ui.enter);ui.advance(800);ui.api.cancel();ui.advance(5000);a.equal(ui.ready,0);a.equal(ui.document.body.children.length,0);a.equal(ui.document.body.style.overflow,'');
 a.equal(ui.api.start('typhu',ui.enter),true);ui.advance(3400);a.equal(ui.ready,1);
});
test('hidden tab cancels pending match and reduced motion still waits for explicit start',()=>{
 const ui=setup(true);ui.api.start('uno',ui.enter);ui.advance(300);a.equal(ui.ready,0);ui.document.hidden=true;ui.events.visibilitychange();ui.advance(500);a.equal(ui.ready,0);
 ui.document.hidden=false;ui.api.start('uno',ui.enter);ui.advance(500);a.equal(ui.ready,1);
});

test('matchmaking uses the equipped shop avatar and frame for the human seat',()=>{
 const ui=setup();ui.api.start('typhu',ui.enter);
 function collect(n){return [n,...n.children.flatMap(collect)];}
 const all=collect(ui.document.body);a.ok(all.some(n=>n.className==='match-shop-avatar'&&n.textContent==='🐱'));
 a.ok(all.some(n=>n.className.includes('equipped-frame')));ui.api.cancel();
});

test('the randomly previewed lineup is exactly the one delivered to the match creator',()=>{
 const roster=require('../public/bots'),ui=setup(false,roster);ui.api.start('typhu',ui.enter);ui.advance(900);
 function walk(n){return [n,...n.children.flatMap(walk)];}
 const names=walk(ui.document.body).filter(n=>n.className.split(' ').includes('match-seat')).map(n=>n.children[1].textContent);
 a.equal(names.length,3);a.equal(new Set(names).size,3);ui.advance(2500);a.equal(ui.ready,1);
 a.deepEqual(ui.lineup.map(id=>roster.get('typhu',id).name),names);
});

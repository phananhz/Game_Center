const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),G=require('../public/typhu-engine');
function controller(initial,extraStore={}){
 const nodes={},store={...extraStore,'banchoi.typhu.v1':JSON.stringify(initial)},timers=new Map();let now=0,serial=0;
 function node(tag='div'){const n={tagName:tag.toUpperCase(),children:[],className:'',style:{},hidden:false,value:'',checked:false,clientWidth:800,clientHeight:500,
  appendChild(child){this.children.push(child);child.parentNode=this;if(this.tagName==='SELECT'&&!this.value)this.value=child.value;return child;},
  removeChild(child){this.children.splice(this.children.indexOf(child),1);child.parentNode=null;},
  getElementsByTagName(tag){return this.children.flatMap(child=>[...(child.tagName===tag.toUpperCase()?[child]:[]),...child.getElementsByTagName(tag)]);},setAttribute(){},focus(){},scrollIntoView(){},querySelectorAll(selector){return selector==='.tile'?this.children.filter(n=>n.className.startsWith('tile ')):[];}
 };
 Object.defineProperty(n,'id',{set(value){nodes[value]=this;},get(){return Object.keys(nodes).find(key=>nodes[key]===this);}});
 Object.defineProperty(n,'innerHTML',{set(){this.children=[];},get(){return '';}});return n;}
 function get(id){return nodes[id]||(nodes[id]=node());}
 const document={getElementById:get,createElement:node,body:node(),hidden:false};get('game').hidden=true;get('dialog').hidden=true;
 vm.runInNewContext(fs.readFileSync(require.resolve('../public/stats.js'),'utf8')+'\n'+fs.readFileSync(require.resolve('../public/typhu-app.js'),'utf8'),{
  TyPhu:G,document,window:{BotRoster:require('../public/bots'),TyPhu:G,TyPhuArt:{avatars:['','','',''],landmarks:{}},confirm(){return true;},matchMedia(){return {matches:false};}},
  localStorage:{getItem(key){return store[key]||null;},setItem(key,value){store[key]=value;}},
  setTimeout(fn,delay){timers.set(++serial,{fn,at:now+delay});return serial;},clearTimeout(id){timers.delete(id);},setInterval(){return ++serial;}
 });
 get('resume').onclick();
 return {get,stored(key){return store[key];},save(){return JSON.parse(store['banchoi.typhu.v1']);},advance(ms){const end=now+ms;let guard=0;while(true){const pending=[...timers.entries()].filter(([,t])=>t.at<=end).sort((a,b)=>a[1].at-b[1].at);if(!pending.length)break;assert.ok(guard++<2000);const [id,timer]=pending[0];timers.delete(id);now=timer.at;timer.fn();}now=end;}};
}
test('bankrupt human can choose spectate; bots advance and player controls stay disabled',()=>{
 const s=G.create(3,'hard');s.mode='infinite';s.phase='debt';s.debt={player:0,amount:99999,to:null};
 const ui=controller(s);ui.get('controls').children.find(n=>n.textContent==='Tuyên bố phá sản').onclick();
 assert.equal(ui.save().players[0].out,true);assert.equal(ui.save().winner,null);assert.equal(ui.get('dialog').hidden,false);
 const serial=ui.save().turnSerial;ui.advance(10000);assert.equal(ui.save().turnSerial,serial);
 ui.get('dialog-content').children.find(n=>n.textContent==='Xem tiếp').onclick();ui.advance(10000);
 assert.ok(ui.save().turnSerial>serial);assert.equal(ui.get('trade-open').disabled,true);assert.equal(ui.get('manage-assets').disabled,true);
 assert.ok(ui.get('mode-status').textContent.includes('Bạn đang xem'));
});
test('restored spectator continues without stopping on bot event cards',()=>{
 const s=G.create(3,'hard');s.mode='infinite';s.players[0].out=true;s.spectatorNotified=true;s.turn=1;
 const ui=controller(s);ui.advance(20000);assert.ok(ui.save().turnSerial>1);assert.equal(ui.get('dialog').hidden,true);
});
test('incoming trade clearly names what human pays and receives',()=>{
 const s=G.create(2);s.phase='trade';s.board[8].owner=0;s.offer={from:1,to:0,give:[],want:[8],cashGive:168,cashWant:0,returnPhase:'end'};
 const ui=controller(s);const description=ui.get('controls').children.find(n=>n.textContent&&n.textContent.includes('gửi giao dịch'));
 assert.ok(description.textContent.includes('Bạn đưa: Điện Biên + 0 tiền'));assert.ok(description.textContent.includes('Bạn nhận: không có đất + 168 tiền'));
});

test('trade form keeps payment directions clear and percentage prices only appear for sales',()=>{
 const s=G.create(2);s.board[1].owner=0;s.board[3].owner=1;
 const ui=controller(s);ui.get('trade-open').onclick();
 assert.equal(ui.get('dialog').className,'overlay trade-overlay');
 const give=ui.get('trade-give').getElementsByTagName('input')[0];give.checked=true;give.onchange();
 const prices=ui.get('dialog-content').children.find(n=>n.className==='quick-sale-prices');assert.equal(prices.hidden,false);
 ui.get('trade-cash-want').value=50;ui.get('trade-cash-want').oninput();
 const summary=ui.get('dialog-content').children.find(n=>n.className==='trade-summary');
 assert.ok(summary.children[0].textContent.includes('Bạn trả: Hà Giang'));
 assert.ok(summary.children[1].textContent.includes('50 tiền'));
 const want=ui.get('trade-want').getElementsByTagName('input')[0];want.checked=true;want.onchange();assert.equal(prices.hidden,true);
 ui.get('trade-target').value=2;ui.get('trade-target').onchange();assert.equal(give.checked,true);
});

test('bots keep playing while the human drafts and sends a property purchase',()=>{
 const s=G.create(2,'easy');s.turn=1;s.phase='end';s.board[39].owner=1;s.rng=1;
 const ui=controller(s);ui.get('trade-open').onclick();
 const want=ui.get('trade-want').getElementsByTagName('input')[0];want.checked=true;want.onchange();
 ui.get('trade-cash-give').value=600;ui.get('trade-cash-give').oninput();
 ui.advance(2000);
 const before=ui.save();assert.equal(before.turn,2);assert.ok(before.turnSerial>s.turnSerial);
 assert.equal(ui.get('dialog').hidden,false);assert.equal(want.checked,true);
 const actions=ui.get('dialog-content').children.find(n=>n.className==='trade-actions');
 actions.children.find(n=>n.textContent==='Gửi đề nghị').onclick();
 const after=ui.save();assert.equal(after.board[39].owner,0);assert.equal(after.turn,before.turn);
 assert.equal(after.phase,before.phase);assert.equal(after.players[0].cash,before.players[0].cash-600);
 ui.advance(10000);
 const continued=ui.save();assert.ok(continued.turnSerial>after.turnSerial||continued.phase!==after.phase);
});

test('deed allows successive even builds without switching the selected property',()=>{
 const map=G.maps.find(m=>m.name.includes('miền Tây'));
 const s=G.create(2,'medium',map.id);
 const [mountain,forest,city]=s.board.filter(t=>['Núi Sam','Trà Sư','Long Xuyên'].includes(t.name));
 for(const tile of [mountain,forest,city])tile.owner=0;
 const ui=controller(s);
 ui.get('board').querySelectorAll('.tile')[mountain.id].onclick();
 const detail=ui.get('tile-detail');
 const build=()=>detail.children.find(n=>n.className==='deed-build-button');
 const shortcuts=()=>detail.children.find(n=>n.className==='deed-build-group').getElementsByTagName('button');
 build().onclick();
 assert.equal(build().disabled,true);
 assert.ok(detail.children.some(n=>n.textContent&&n.textContent.includes('Trà Sư (0 nhà)')));
 shortcuts().find(n=>n.textContent.startsWith('Trà Sư')).onclick();
 shortcuts().find(n=>n.textContent.startsWith('Long Xuyên')).onclick();
 assert.equal(ui.get('tile-name').textContent,'Núi Sam');
 assert.equal(build().disabled,false);
 build().onclick();
 const saved=ui.save();
 assert.deepEqual([mountain,forest,city].map(tile=>saved.board[tile.id].level),[2,1,1]);
 assert.equal(saved.players[0].cash,s.players[0].cash-4*G.buildCost(s,mountain));
});

test('purchase button opens a pending counteroffer and can continue into a new purchase',()=>{
 const s=G.create(2);s.phase='end';s.board[24].owner=1;s.board[39].owner=2;
 s.offer={from:0,to:2,give:[],want:[39],cashGive:600,cashWant:0,counter:true};
 const ui=controller(s);
 ui.get('board').querySelectorAll('.tile')[24].onclick();
 ui.get('tile-detail').children.find(n=>n.textContent==='Đề nghị mua').onclick();
 assert.equal(ui.get('dialog').hidden,false);
 assert.equal(ui.get('dialog-title').textContent,'Đề nghị đang chờ trả lời');
 ui.get('dialog-content').children.find(n=>n.textContent==='Từ chối và mở giao dịch mới').onclick();
 assert.equal(ui.save().offer,null);
 assert.equal(ui.get('dialog-title').textContent,'Giao dịch tài sản');
 assert.equal(Number(ui.get('trade-target').value),1);
 assert.equal(ui.get('trade-want').getElementsByTagName('input')[0].checked,true);
});

test('purchase button explains pause and resumes into a purchase form',()=>{
 const s=G.create(2);s.board[24].owner=1;
 const ui=controller(s);ui.get('pause').onclick();
 ui.get('board').querySelectorAll('.tile')[24].onclick();
 ui.get('tile-detail').children.find(n=>n.textContent==='Đề nghị mua').onclick();
 assert.equal(ui.get('dialog-title').textContent,'Ván đang tạm dừng');
 ui.get('dialog-content').children.find(n=>n.textContent==='Tiếp tục và mở giao dịch').onclick();
 assert.equal(ui.get('dialog-title').textContent,'Giao dịch tài sản');
 assert.equal(ui.get('pause').textContent,'Tạm dừng');
});

test('sidebar builds an entire group to hotels and updates immediately after a sale',()=>{
 const s=G.create(1);s.players[0].cash=10000;s.board[1].owner=s.board[3].owner=0;
 const ui=controller(s);
 const select=id=>ui.get('board').querySelectorAll('.tile')[id].onclick();
 const build=()=>ui.get('tile-detail').children.find(n=>n.className==='deed-build-button');
 for(let level=0;level<5;level++){
  for(const id of [1,3]){
   select(id);assert.equal(build().disabled,false);
   assert.ok(build().textContent.includes(level===4?'khách sạn':'thứ '+(level+1)));
   build().onclick();assert.equal(ui.save().board[id].level,level+1);
  }
 }
 assert.equal(build().textContent,'Đã đạt cấp tối đa');assert.equal(build().disabled,true);
 ui.get('tile-detail').children.find(n=>n.textContent==='Bán công trình').onclick();
 assert.equal(build().disabled,false);assert.ok(build().textContent.includes('Nâng lên khách sạn'));
 build().onclick();assert.equal(ui.save().board[3].level,5);
});

test('market banner and purchase quote reflect a restored active construction discount',()=>{
 const s=G.create(2);s.round=8;s.market={kind:'build',startRound:8,endRound:10};s.board[1].owner=s.board[3].owner=0;
 const ui=controller(s);assert.equal(ui.get('market-status').hidden,false);assert.ok(ui.get('market-status').textContent.includes('giảm 20%'));
 ui.get('assets').children[0].onclick();
 assert.ok(ui.get('tile-detail').children.some(n=>n.textContent&&n.textContent.includes('40 tiền')));
 assert.equal(ui.save().market.startRound,8);
});

test('restored full board announces saturation and saves its preparation clock',()=>{
 const s=G.create(4);s.round=10;s.board.forEach(t=>{if(['land','rail','utility'].includes(t.type))t.owner=t.id%5;});
 const ui=controller(s);assert.equal(ui.get('saturation-status').hidden,false);
 assert.ok(ui.get('saturation-status').textContent.includes('vòng 12'));assert.equal(ui.save().saturation.startRound,12);
});

test('Ty Phu restores audio pace motion and setup, and preserves new preferences on reload',()=>{
 const s=G.create(2),store={'banchoi.typhu.preferences.v1':JSON.stringify({audio:true,pace:500,motion:true}),'banchoi.typhu.setup.v1':JSON.stringify({'player-name':'Duy',difficulty:'extreme',bots:'6',mode:'infinite'})};
 const ui=controller(s,store);assert.equal(ui.get('audio').textContent,'Âm thanh: Bật');assert.equal(ui.get('pace').value,'500');assert.equal(ui.get('motion').checked,true);assert.equal(ui.get('player-name').value,'Duy');assert.equal(ui.get('difficulty').value,'extreme');
 ui.get('audio').onclick();ui.get('pace').value='1800';ui.get('pace').onchange();
 const reload=controller(s,{'banchoi.typhu.preferences.v1':ui.stored('banchoi.typhu.preferences.v1')});assert.equal(reload.get('audio').textContent,'Âm thanh: Tắt');assert.equal(reload.get('pace').value,'1800');assert.equal(reload.get('motion').checked,true);
});
test('Ty Phu completed games contribute to shared counts only once after restore',()=>{
 const s=G.create(2);s.id='shared-ty';s.winner=0;s.phase='finished';
 const ui=controller(s);const totals=ui.stored('banchoi.totals.v1');assert.equal(JSON.parse(totals).played,1);assert.equal(JSON.parse(totals).wins,1);
 const reload=controller(ui.save(),{'banchoi.totals.v1':totals,'banchoi.typhu.stats':ui.stored('banchoi.typhu.stats')});assert.equal(JSON.parse(reload.stored('banchoi.totals.v1')).played,1);
});

test('ranked Ty Phu normalizes custom settings and registers its randomly selected map',()=>{
 const ui=controller(G.create(2));ui.get('match-mode').value='ranked';ui.get('match-mode').onchange();
 ui.get('initial-cash').value='10000';ui.get('bots').value='6';ui.get('difficulty').value='master';ui.get('start').onclick();
 const state=ui.save(),map=G.mapConfig(state.mapId);assert.equal(state.ranked,true);assert.equal(state.players.length,4);assert.equal(state.difficulty,'easy');
 assert.equal(state.initialCash,map.cash);assert.ok(state.players.every(p=>p.cash===map.cash));
 assert.equal(JSON.parse(ui.stored('banchoi.totals.v1')).profile.active.typhu.id,state.id);
});

test('equipped shop avatar and piece appear on the real Ty Phu controller',()=>{
 const s=G.create(2);const data={played:0,wins:0,recorded:{},streak:0,bestStreak:0,profile:{ratings:{uno:0,typhu:0},coins:0,owned:{'avatar-cat':true,'piece-crown':true},equipped:{avatar:'avatar-cat',piece:'piece-crown'}}};
 const ui=controller(s,{'banchoi.totals.v1':JSON.stringify(data)});assert.equal(ui.get('players').children[0].children[0].textContent,'🐱');assert.equal(ui.save().piece,'♛');
});

test('Ty Phu hides personality labels while keeping names and selected difficulty',()=>{
 const s=G.create(3,'easy');s.turn=2;const ui=controller(s);
 assert.ok(!ui.get('players').children[2].children.some(n=>n.className==='bot-style'));
 assert.ok(!ui.get('bot-quote').textContent.includes('Giữ tiền'));
 assert.ok(ui.get('bot-quote').textContent.includes('Hoàng Nam'));assert.equal(ui.save().difficulty,'easy');
});

test('restored Ty Phu lineup keeps a random bot identity and portrait at its current seat',()=>{
 const s=G.create(3,'medium','vietnam',[50,25,17]);s.turn=1;const ui=controller(s),bot=require('../public/bots').get('typhu',50);
 assert.equal(ui.get('players').children[1].children[0].src,bot.avatar);assert.equal(ui.get('players').children[1].children[1].textContent,bot.name);
 assert.ok(ui.get('bot-quote').textContent.includes(bot.name));assert.equal(ui.save().difficulty,'medium');
});

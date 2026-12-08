(function(){'use strict';var s=null,timer=null,paused=false,busy=false,pace=1000,audioOn=false,audioCtx=null,dialogPaused=false,selected=0,key='banchoi.typhu.v1',colors=['#956047','#7cbcd2','#ba6f9d','#d08b35','#bd4144','#d0b43a','#4b9d65','#4c6eaf'];function e(id){return document.getElementById(id);}function button(parent,label,fn){var b=document.createElement('button');b.textContent=label;b.onclick=fn;parent.appendChild(b);return b;}function save(){window.GameStats.observe('typhu',s);trackWealth();try{var previous=localStorage.getItem(key);if(previous)localStorage.setItem(key+'.backup',previous);localStorage.setItem(key,JSON.stringify(s));}catch(ignore){e('status').textContent='Không lưu được trên máy.';}}function actor(){return s.phase==='trade'?0:s.phase==='auction'?s.auction.actor:s.phase==='debt'?s.debt.player:s.turn;}
function act(fn){if(paused||busy)return;var old=JSON.parse(JSON.stringify(s));if(fn()===false){e('event-message').textContent='Thao tác chưa hợp lệ: kiểm tra tiền, nhóm màu hoặc số công trình.';return;}save();render();effects(old);if(!old.players[0].out&&s.players[0].out)showSpectatorNotice();schedule();}function schedule(){clearTimeout(timer);if(paused||busy||s.winner!==null||actor()===0)return;var game=s,who=actor();timer=setTimeout(function(){if(s===game&&actor()===who&&!paused)act(function(){return TyPhu.bot(s);});},pace);}function start(v){s=v;if(window.ProfileUI)window.ProfileUI.apply();var equippedPiece=window.GameStats.equipped('piece');if(equippedPiece)s.piece=equippedPiece.icon;e('trade-feedback').textContent='';s.players.forEach(function(p,i){if(i&&/^Bot \d+$/.test(p.name))p.name=TyPhu.playerNames[i];});TyPhu.checkEnd(s);TyPhu.syncSaturation(s);TyPhu.syncShowdown(s);TyPhu.syncMarket(s);TyPhu.checkGoal(s);if(!s.id)s.id='typhu-'+Date.now()+'-'+Math.random().toString(36).slice(2);if(!s.rng)s.rng=1;paused=false;e('welcome').hidden=true;e('game').hidden=false;save();render();showSpectatorNotice();schedule();}function pos(i){if(i<=10)return[10-i,10];if(i<=20)return[0,20-i];if(i<=30)return[i-20,0];return[10,i-30];}function detail(){
 var t=s.board[selected],p=e('tile-detail'),cost=TyPhu.buildCost(s,t);e('tile-name').textContent=t.name;p.innerHTML='';if(t.type==='land'&&(!s.mapId||s.mapId==='vietnam')){var photo=document.createElement('img');photo.src=window.TyPhuArt.landmarks[t.id];photo.alt='Minh họa '+t.name;photo.className='deed-hero';p.appendChild(photo);}if(t.type==='tax')line(p,'Thuế trên bản đồ này: '+TyPhu.taxAmount(s,t)+' tiền.');line(p,t.owner===null?'Ngân hàng':s.players[t.owner].name+' sở hữu');if(window.matchMedia&&window.matchMedia('(max-width:1100px)').matches)button(p,'Về bàn cờ',function(){e('board').scrollIntoView(true);});
 if(['land','rail','utility'].indexOf(t.type)>=0){line(p,'Giá mua: '+t.price);if(t.type==='land'){var base=Math.ceil(t.price/10);var table=document.createElement('table');var caption=document.createElement('caption');caption.textContent='Tiền thuê theo cấp công trình';table.appendChild(caption);['Chưa xây nhà','Đủ nhóm màu','1 nhà','2 nhà','3 nhà','4 nhà','Khách sạn'].forEach(function(label,i){var row=document.createElement('tr'),a=document.createElement('td'),b=document.createElement('td');if((t.level===0&&i===0)||(t.level>0&&i===t.level+1))row.className='current-rent';a.textContent=label;b.textContent=Math.ceil((i===0?base:i===1?base*2:base*[5,15,40,60,90][i-2])*TyPhu.rentFactor(s)*TyPhu.mapRentFactor(s,t,Math.max(0,i-1))*TyPhu.marketRentFactor(s,t));row.appendChild(a);row.appendChild(b);table.appendChild(row);});p.appendChild(table);line(p,'Hệ số tiền thuê hiện tại ×'+TyPhu.rentFactor(s));line(p,'Xây / nâng cấp: '+TyPhu.purchaseBuildCost(s,t)+' · Bán công trình: '+cost/2);line(p,t.level===5?'Đang có khách sạn':'Đang có '+t.level+' nhà');}else line(p,t.type==='rail'?'Thuê '+[25,50,100,200].map(function(value){return Math.ceil(value*TyPhu.rentFactor(s)*TyPhu.mapRentFactor(s,t,0));}).join(' / ')+' theo số nhà ga.':'Thuê tổng xúc xắc ×'+(4*TyPhu.rentFactor(s)*TyPhu.mapRentFactor(s,t,0))+' hoặc ×'+(10*TyPhu.rentFactor(s)*TyPhu.mapRentFactor(s,t,0))+' theo số dịch vụ.');}
 if(t.owner===0){
  if(t.type==='land')deedConstruction(p,t);
  if(t.level&&actor()===0)button(p,'Thanh lý công trình cả nhóm',function(){act(function(){return TyPhu.sellGroup(s,t.id,0);});});
  button(p,'Giao dịch tài sản này',function(){tradeForm(t.id,true);});
  if(!t.level)button(p,'Bán ngân hàng (50%)',function(){act(function(){if(t.group>=0&&s.board.some(function(x){return x.group===t.group&&x.level>0;}))return false;return TyPhu.sellToBank(s,[t.id]);});});
 }
 else if(t.owner!==null)button(p,'Đề nghị mua',function(){tradeForm(t.id,false);});
}

function deedConstruction(panel,tile){
 var label=tile.level===5?'Đã đạt cấp tối đa':tile.level===4?'Nâng lên khách sạn':'Xây nhà thứ '+(tile.level+1);
 var build=button(panel,label+(tile.level<5?' · '+TyPhu.purchaseBuildCost(s,tile)+' tiền':''),function(){buildFromDeed(tile);});
 build.className='deed-build-button';
 var sell=button(panel,'Bán công trình',function(){if(TyPhu.canSell(s,tile.id,0))act(function(){return TyPhu.build(s,tile.id,true);});});
 build.disabled=paused||busy||!TyPhu.canBuild(s,tile.id,0);
 sell.disabled=paused||busy||!TyPhu.canSell(s,tile.id,0);
 if(!build.disabled)return;
 line(panel,paused?'Tiếp tục ván để xây.':busy?'Chờ quân cờ di chuyển xong để xây.':buildReason(tile));
 if(paused||busy)return;
 var eligible=s.board.filter(function(plot){return plot.id!==tile.id&&plot.group===tile.group&&TyPhu.canBuild(s,plot.id,0);});
 if(!eligible.length)return;
 var group=document.createElement('div');group.className='deed-build-group';panel.appendChild(group);
 line(group,'Có thể xây ngay ở các ô cùng nhóm');
 eligible.forEach(function(plot){
  var next=plot.level===4?'khách sạn':(plot.level+1)+' nhà';
  button(group,plot.name+' → '+next+' · '+TyPhu.purchaseBuildCost(s,plot)+' tiền',function(){buildFromDeed(plot);});
 });
}

function buildFromDeed(tile){
 if(paused||busy||!TyPhu.canBuild(s,tile.id,0)){detail();return;}
 var sidebar=e('tile-detail').parentNode,scroll=sidebar&&sidebar.scrollTop;
 act(function(){return TyPhu.build(s,tile.id,false);});
 var feedback=document.createElement('p');feedback.setAttribute('role','status');
 feedback.textContent=s.phase==='auction'?'Đang đấu giá công trình cuối cùng trong ngân hàng.':tile.name+' hiện có '+(tile.level===5?'khách sạn.':tile.level+' nhà.');
 e('tile-detail').appendChild(feedback);
 if(sidebar)sidebar.scrollTop=scroll;
}

function buildReason(t){
 if(t.level===5)return 'Đã đạt cấp khách sạn.';
 if(s.winner!==null)return 'Ván đã kết thúc.';
 if(s.turn!==0||['roll','end'].indexOf(s.phase)<0)return 'Xây trong lượt của bạn, trước khi đổ xúc xắc hoặc kết thúc lượt.';
 var group=s.board.filter(function(x){return x.group===t.group;});
 var missing=group.filter(function(x){return x.owner!==0;});
 if(missing.length)return 'Cần sở hữu thêm '+missing.map(function(x){return x.name;}).join(', ')+' để xây.';
 var lower=group.filter(function(x){return x.level<t.level;});
 if(lower.length)return 'Để xây đều, hãy nâng '+lower.map(function(x){return x.name+' ('+x.level+' nhà)';}).join(', ')+' lên '+t.level+' nhà trước.';
 if(s.players[0].cash<TyPhu.purchaseBuildCost(s,t))return 'Bạn chưa đủ tiền nâng cấp.';
 return t.level===4?'Ngân hàng chưa có khách sạn để bán.':'Ngân hàng chưa có nhà để bán.';
}
function inspectProperty(id){
 selected=id;detail();
 if(window.matchMedia&&window.matchMedia('(max-width:1100px)').matches){
  var sidebar=document.querySelector('.property-sidebar');
  sidebar.scrollIntoView(true);
 }
}
function render(){e('pause').textContent=paused?'Tiếp tục ván':'Tạm dừng';e('players').innerHTML='';s.players.forEach(function(p,i){var n=document.createElement('div');n.className='player'+(actor()===i?' active':'')+(p.out?' out':'');var a=document.createElement('strong'),b=document.createElement('span');a.textContent=p.name;b.textContent=i===0?p.cash+' tiền'+(s.mode==='target'?' / '+TyPhu.wealth(s,i)+' tài sản':'')+' · '+TyPhu.owned(s,i).length+' tài sản'+(p.jail?' · Trong tù':'')+(p.out?' · Phá sản':''):p.out?'Đã phá sản':p.jail?'Trong tù':actor()===i?'Đang chơi':'Chờ lượt';var avatarItem=i===0?window.GameStats.equipped('avatar'):null;var avatar=document.createElement(avatarItem?'span':'img');if(avatarItem){avatar.textContent=avatarItem.icon;}else{avatar.src=i&&window.BotRoster?window.BotRoster.forSeat('typhu',s,i).avatar:window.TyPhuArt.avatars[i%4];avatar.alt='';}avatar.className='player-avatar'+(avatarItem?' shop-avatar':'');n.appendChild(avatar);n.appendChild(a);n.appendChild(b);if(i&&window.BotRoster){var persona=window.BotRoster.forSeat('typhu',s,i),record=window.GameStats.rival('typhu',persona.number);if(record.met)n.title='Đối đầu: Bạn '+record.wins+'–'+record.losses+' bot';}var number=document.createElement('span');number.className='player-number';number.textContent='P'+(i+1);n.appendChild(number);e('players').appendChild(n);});var old=e('board').querySelectorAll('.tile');for(var j=0;j<old.length;j++)old[j].parentNode.removeChild(old[j]);s.board.forEach(function(t,i){var n=document.createElement('button'),xy=pos(i);n.className='tile tile-'+t.type+(t.owner!==null?' owner-'+t.owner:'')+(s.players[s.turn].pos===i?' current':'')+(selected===i?' selected':'');n.style.left=xy[0]*100/11+'%';n.style.top=xy[1]*100/11+'%';n.setAttribute('aria-label',t.name);var stripe=document.createElement('span');stripe.className='stripe';stripe.style.background=t.group>=0?colors[t.group]:'#989baf';n.appendChild(stripe);var label=document.createElement('b');label.textContent=t.name;n.appendChild(label);if(t.type==='land'&&(!s.mapId||s.mapId==='vietnam')){var image=document.createElement('img');image.src=window.TyPhuArt.landmarks[t.id];image.alt='';image.className='landmark-thumb';n.appendChild(image);}var icon=document.createElement('span');icon.className='tile-icon';icon.textContent={go:'➜',jail:'▥','jail-go':'⚑',rest:'P',chance:'?',chest:'✦',tax:'◈',rail:'▣',utility:t.id===12?'ϟ':'≈'}[t.type]||'';n.appendChild(icon);var info=document.createElement('small');info.textContent=['land','rail','utility'].indexOf(t.type)>=0?t.price:'';n.appendChild(info);var houses=document.createElement('span');houses.className='buildings';houses.textContent=t.level===5?'▣':Array(t.level+1).join('⌂');n.appendChild(houses);var tokens=document.createElement('span');tokens.className='tokens';s.players.forEach(function(p,k){if(!p.out&&p.pos===i){var token=document.createElement('span');token.className='token p'+k;token.textContent=k===0?(s.piece||'◆'):['','●','★','▲','■','✦','⬟'][k];tokens.appendChild(token);}});n.appendChild(tokens);if(t.owner!==null){var flag=document.createElement('span');flag.className='ownership-flag owner-'+t.owner;flag.textContent='P'+(t.owner+1);flag.title=s.players[t.owner].name+' sở hữu';flag.setAttribute('aria-label',flag.title);n.appendChild(flag);}n.onclick=function(){inspectProperty(i);};e('board').appendChild(n);});updatePlayerTag(s.players[0].pos);paintDice();e('bank').textContent='Ngân hàng: '+s.houses+' nhà · '+s.hotels+' khách sạn';var c=e('controls'),diceActions=e('dice-actions');c.innerHTML='';diceActions.innerHTML='';e('manage-assets').disabled=s.players[0].out||s.winner!==null||busy;e('status').textContent=s.winner!==null?s.players[s.winner].name+' chiến thắng!':paused?'Ván đã tạm dừng':(s.phase==='trade'?'Bạn':s.players[actor()].name)+' · '+({roll:'Tung xúc xắc',buy:'Mua hoặc đấu giá',auction:'Đang đấu giá',end:'Quản lý tài sản / kết thúc lượt',debt:'Giải quyết khoản nợ',trade:'Đề nghị giao dịch'}[s.phase]||s.phase);if(s.phase==='auction'&&s.auction.humanLimit){line(diceActions,'Giá tối đa của bạn: '+s.auction.humanLimit);if(actor()!==0&&s.auction.leader!==null)line(c,s.players[s.auction.leader].name+' đang dẫn · '+s.auction.bid+' tiền');}if(s.winner!==null){record();button(c,'Xem kết quả',result);button(c,'Ván mới',function(){e('game').hidden=true;e('welcome').hidden=false;});}else if(actor()===0&&!paused&&!s.players[0].out){if(s.phase==='roll'){button(diceActions,'Đổ xúc xắc',function(){act(function(){return TyPhu.roll(s);});});if(s.players[0].jail)button(c,'Trả phí / dùng thẻ ra tù',function(){act(function(){return TyPhu.release(s);});});}if(s.phase==='buy'){button(c,'Mua '+s.board[s.players[0].pos].price,function(){act(function(){return TyPhu.buy(s);});});button(c,'Đấu giá',function(){act(function(){return TyPhu.auction(s);});});}if(s.phase==='auction')auctionControls(c);if(s.phase==='trade')tradeResponse(c);if(s.phase==='end')button(diceActions,'Kết thúc lượt',function(){act(function(){return TyPhu.end(s);});});if(s.phase==='debt'){var d=document.createElement('p');d.textContent='Cần thanh toán '+s.debt.amount+'. Bán công trình hoặc chào bán đất.';c.appendChild(d);button(c,'Bán tài sản để trả nợ',manageAssets);button(c,'Thanh toán',function(){act(function(){return TyPhu.resolveDebt(s);});});button(c,'Tuyên bố phá sản',function(){if(window.confirm('Bạn muốn tuyên bố phá sản?'))act(function(){return TyPhu.bankrupt(s);});});}}e('assets').innerHTML='';TyPhu.owned(s,0).forEach(function(t){button(e('assets'),t.name+' · '+(t.level===5?'Khách sạn':t.level+' nhà'),function(){inspectProperty(t.id);});});e('log').innerHTML='';s.log.forEach(function(x){var li=document.createElement('li');li.textContent=x;e('log').appendChild(li);});e('mode-status').textContent=({standard:'Tiêu chuẩn',infinite:'Vô hạn · Người sống sót cuối cùng',target:'Mục tiêu '+s.assetTarget,rounds:'Theo vòng',time:'Theo thời gian'}[s.mode]||'Tiêu chuẩn')+(s.ranked?' · Đấu hạng '+s.rankAtStart:'')+' · '+TyPhu.mapConfig(s.mapId).name+' · Vòng '+s.round+' · '+Math.floor((s.activeMs||0)/60000)+' phút';if(paused&&s.winner===null){line(diceActions,'Đang tạm dừng');button(diceActions,'Tiếp tục ván',togglePause);}else if(actor()!==0&&s.winner===null)line(diceActions,'Chờ '+s.players[actor()].name);if(s.players.some(function(p,i){return i&&!p.out&&(p.difficulty||s.difficulty)==='extreme';}))e('mode-status').textContent+=' · Bot Cực hạn';if(s.players[0].out&&s.winner===null)e('mode-status').textContent+=' · Bạn đang xem';if(!TyPhu.showdownInfo(s)&&s.rules&&s.rules.escalatingRent)e('mode-status').textContent+=' · Thuê ×'+TyPhu.rentFactor(s)+(s.round===5||s.round===10||s.round===15?' · Vòng sau tăng thuê':'');var saturation=TyPhu.saturationInfo(s);e('saturation-status').hidden=!saturation;e('saturation-status').textContent=saturation?(saturation.waiting?'Bão hòa từ vòng '+saturation.startRound:'Bão hòa · Thuê ×'+TyPhu.rentFactor(s)+(saturation.survival?' · Sinh tồn: thuế theo tiền mặt': ' · Sinh tồn từ vòng '+saturation.survivalRound+' nếu không ai phá sản')):'';var market=TyPhu.marketInfo(s);e('market-status').hidden=!market;e('market-status').textContent=market?market.text:'';var duel=TyPhu.showdownInfo(s);if(duel)e('mode-status').textContent+=' · Quyết chiến '+duel.players+' người'+(duel.waiting?' từ vòng '+duel.startRound:'')+' · Thuê ×'+TyPhu.rentFactor(s);updateBuildReminder();if(s.lastCard)e('event-message').textContent=(s.lastCard.type==='chance'?'Cơ hội · ':'Vận may · ')+s.lastCard.title;else e('event-message').textContent='';detail();refreshTrade();renderBotQuote();}
var mapSelect=e('map-select');
TyPhu.maps.forEach(function(map){
 var option=document.createElement('option');option.value=map.id;option.textContent=map.name;mapSelect.appendChild(option);
});
var randomMapOption=document.createElement('option');
randomMapOption.value='random';
randomMapOption.textContent='Ngẫu nhiên';
mapSelect.appendChild(randomMapOption);
function describeMap(){
 if(mapSelect.value==='random'){
  e('map-info').textContent='Bốc một trong '+TyPhu.maps.length+' bản đồ khi mở ván. Để trống tiền ban đầu nếu muốn dùng mức vốn của bản đồ được bốc.';
  return;
 }
 var map=TyPhu.mapConfig(mapSelect.value);
 e('map-info').textContent='Giá tài sản ×'+map.price+' · Thưởng sự kiện ×'+map.reward+' · Phí sự kiện và thuế ×'+map.penalty+' · '+(TyPhu.rulesForMap(map.id).text||'Luật kinh tế tiêu chuẩn.');
}
mapSelect.onchange=function(){e('initial-cash').value=mapSelect.value==='random'?'':TyPhu.mapConfig(mapSelect.value).cash;describeMap();};
describeMap();
e('build-reminder').onclick=manageAssets;
e('start').onclick=function(){
 saveSetup();
 if(e('match-mode').value==='ranked'){startRankedTy();return;}
 var mapId=mapSelect.value;
 if(mapId==='random')mapId=TyPhu.maps[Math.floor(Math.random()*TyPhu.maps.length)].id;
 var botCount=Number(e('bots').value),lineup=window.BotRoster?window.BotRoster.pick('typhu',botCount):null;var game=TyPhu.create(botCount,e('difficulty').value,mapId,lineup);game.mode=e('mode').value;game.assetTarget=Math.max(1000,Math.min(1000000,Number(e('asset-target').value)||10000));game.roundLimit=Math.max(5,Math.min(100,Number(e('round-limit').value)||20));game.timeLimit=Math.max(5,Math.min(180,Number(e('time-limit').value)||30))*60000;game.rules={parking:e('parking').checked,goBonus:e('go-bonus').checked,bankSale:true,escalatingRent:e('escalating-rent').checked};game.piece=e('piece').value;game.players[0].name=e('player-name').value.replace(/^\s+|\s+$/g,'')||'Bạn';var initial=Math.max(500,Math.min(10000,Number(e('initial-cash').value)||TyPhu.mapConfig(game.mapId).cash));game.initialCash=initial;game.players.forEach(function(p,i){p.cash=initial;if(i)p.difficulty=e('level-'+i).value||game.difficulty;});game.goCash=Math.max(0,Math.min(1000,Number(e('go-cash').value)||0));if(game.mode==='target'&&game.assetTarget<=initial){e('welcome-note').textContent='Mục tiêu tài sản phải lớn hơn tiền khởi đầu.';return;}e('welcome-note').textContent='';TyPhu.chooseStarter(game);window.GameStats.begin('typhu',game,false);start(game);};e('resume').onclick=function(){try{var v=JSON.parse(localStorage.getItem(key));if(validState(v))start(v);else e('resume').textContent='Chưa có ván lưu';}catch(ignore){try{var backup=JSON.parse(localStorage.getItem(key+'.backup'));if(backup&&backup.board.length===40){start(backup);e('event-message').textContent='Đã phục hồi bản lưu dự phòng.';}}catch(err){e('welcome-note').textContent='Không đọc được bản lưu hoặc bản dự phòng.';}}};function togglePause(){
 if(!s||s.winner!==null)return;
 paused=!paused;
 render();
 schedule();
}
e('pause').onclick=togglePause;e('save').onclick=function(){save();e('status').textContent='Đã lưu ván trên máy.';};e('home').onclick=function(){paused=true;clearTimeout(timer);save();window.location.href='/';};e('new').onclick=function(){if(busy)return;if(window.confirm('Bắt đầu ván mới?')){clearTimeout(timer);e('game').hidden=true;e('welcome').hidden=false;}};document.onvisibilitychange=function(){if(document.hidden&&s){paused=true;clearTimeout(timer);render();}};
function validState(v){return v&&(!v.botIds||window.BotRoster&&Array.isArray(v.botIds)&&v.botIds[0]===0&&v.players&&window.BotRoster.valid('typhu',v.botIds.slice(1),v.players.length-1))&&v.version===1&&Array.isArray(v.board)&&v.board.length===40&&v.board.every(function(t,i){return t&&t.id===i&&typeof t.price==='number'&&t.level>=0&&t.level<=5;})&&Array.isArray(v.players)&&v.players.length>=2&&v.players.length<=7&&v.players.every(function(p){return typeof p.cash==='number'&&isFinite(p.cash)&&p.cash>=0&&p.pos>=0&&p.pos<40;})&&v.board.every(function(t){return t.owner===null||typeof t.owner==='number'&&t.owner>=0&&t.owner<v.players.length;})&&v.turn>=0&&v.turn<v.players.length&&['roll','buy','auction','end','debt','trade','finished'].indexOf(v.phase)>=0;}
function updatePlayerTag(id){
 var tag=e('your-token-tag');
 if(!tag){
  tag=document.createElement('span');
  tag.id='your-token-tag';
  tag.className='your-token-tag';
  tag.textContent='Bạn';
  e('board').appendChild(tag);
 }
 tag.hidden=s.players[0].out;
 var xy=pos(id);
 tag.className='your-token-tag'+(xy[1]===0?' tag-below':'');
 tag.style.left=(xy[0]+.5)*100/11+'%';
 tag.style.top=(xy[1]+.5)*100/11+'%';
 tag.setAttribute('aria-label','Bạn đang ở '+s.board[id].name);
}
function renderBotQuote(){
 var box=e('bot-quote');if(!window.BotRoster){box.hidden=true;return;}
 var who=s.winner!==null?s.winner:actor();box.hidden=who===0||s.players[who].out;
 if(box.hidden){box.textContent='';return;}
 var event=s.winner!==null?'win':s.phase==='debt'?'debt':s.phase==='auction'?'auction':s.round===1?'opening':'play';
 box.textContent=s.players[who].name+' — “'+window.BotRoster.line('typhu',window.BotRoster.forSeat('typhu',s,who).number,event)+'”';
}
function paintDice(){var box=e('dice');box.innerHTML='';s.dice.forEach(function(value){var face=document.createElement('span');face.className='dice-face face-'+value;face.setAttribute('aria-label','Xúc xắc '+value);for(var i=0;i<9;i++){var dot=document.createElement('i');dot.className='dot d'+i;face.appendChild(dot);}box.appendChild(face);});}
function sound(freq){
 if(!audioOn)return;
 try{
  var A=window.AudioContext||window.webkitAudioContext;if(!A)return;
  if(!audioCtx||audioCtx.state==='closed')audioCtx=new A();
  var context=audioCtx;
  function play(){
   if(!audioOn||audioCtx!==context||context.state==='suspended'||context.state==='interrupted'||context.state==='closed')return;
   try{
    var o=context.createOscillator(),g=context.createGain(),at=context.currentTime;
    o.frequency.value=freq;g.gain.setValueAtTime(.05,at);g.gain.exponentialRampToValueAtTime(.001,at+.15);
    o.connect(g);g.connect(context.destination);o.onended=function(){o.disconnect();g.disconnect();};o.start(at);o.stop(at+.16);
   }catch(ignore){}
  }
  if(context.state&&context.state!=='running'&&context.resume){
   var pending=context.resume();if(pending&&pending.then){pending.then(play,function(){});return;}
  }
  play();
 }catch(ignore){}
}
function showSpectatorNotice(){
 if(!s.players[0].out||s.winner!==null||s.spectatorNotified)return;
 s.spectatorNotified=true;save();
 var box=openDialog('Bạn đã phá sản');
 line(box,'Bạn có thể tiếp tục xem các người chơi còn lại thi đấu đến khi xác định người thắng.');
 button(box,'Xem tiếp',closeDialog);
 button(box,'Lưu và về sảnh',function(){e('home').onclick();});
}
function showEventCard(old){
 if(old.turn!==0||parallelDialog||!s.lastCard||s.events===old.events||s.winner!==null||s.players[0].out)return;
 var card=s.lastCard,box=openDialog(card.type==='chance'?'Cơ hội':'Vận may');
 var face=document.createElement('div');face.className='event-card-face';
 line(face,card.title);
 var instructions={holdings:'Tiền thưởng hoặc phí tính theo số tài sản đang sở hữu.',go:'Di chuyển đến địa điểm trên thẻ.',rail:'Di chuyển đến nhà ga gần nhất. Tiền thuê theo nội dung thẻ.',utility:'Đến ô dịch vụ và thanh toán theo xúc xắc nếu có chủ.',back:'Lùi ba ô và thực hiện tác dụng của ô đến.',jail:'Chuyển đến Nhà tù.',free:'Giữ thẻ này để ra tù miễn phí.',cash:'Nhận thưởng hoặc trả khoản phí trên thẻ.',repairs:'Trả phí bảo trì theo số nhà và khách sạn đang sở hữu.','pay-each':'Trả tiền cho từng người chơi còn lại.','collect-each':'Nhận tiền từ từng người chơi còn lại.'};
 line(face,card.kind==='back'?'Lùi '+card.value+' ô và thực hiện tác dụng của ô đến.':instructions[card.kind]||'Thực hiện sự kiện trên thẻ.');
 var player=old.turn,change=s.players[player].cash-old.players[player].cash;
 line(face,change?'Tiền thay đổi '+(change>0?'+':'')+change:'Tiền mặt giữ nguyên');
 line(face,'Đang ở '+s.board[s.players[player].pos].name);
 if(s.phase==='debt')line(face,'Cần thanh toán '+s.debt.amount+' tiền.');
 box.appendChild(face);
 button(box,'Tiếp tục',closeDialog);
}
function effects(old){var skip=e('motion').checked,game=s;if(old.phase==='roll'&&s.phase!=='roll'&&!(s.phase==='auction'&&s.auction.kind==='building')){sound(440);if(!skip){busy=true;updateBuildReminder();detail();e('manage-assets').disabled=true;var buttons=e('game').querySelectorAll('#controls button,#dice-actions button');for(var k=0;k<buttons.length;k++)buttons[k].disabled=true;e('board').className='rolling';setTimeout(function(){if(s!==game)return;e('board').className='moving';animateMove(old,function(){if(s!==game)return;busy=false;render();showEventCard(old);schedule();});},window.matchMedia&&window.matchMedia('(pointer: coarse)').matches?480:850);}}if(!busy)showEventCard(old);for(var i=0;i<s.players.length;i++){var change=s.players[i].cash-old.players[i].cash;if(change){var n=document.createElement('span');n.className='money-float '+(change>0?'gain':'loss');n.textContent=(change>0?'+':'')+change;var seat=e('players').children[i];seat.appendChild(n);(function(node){setTimeout(function(){if(node.parentNode)node.parentNode.removeChild(node);},1500);}(n));}}if(s.winner!==null){record();setTimeout(function(){if(s===game)result();},900);}}
function animateMove(old,done){
 var who=old.turn,from=old.players[who].pos,to=s.players[who].pos;if(from===to){done();return;}
 var game=s,steps=(s.dice[0]+s.dice[1]),path=[],i;for(i=1;i<=steps;i++)path.push((from+i)%40);
 if(s.players[who].jail)path=[to];else if(path[path.length-1]!==to)path.push(to);
 var boardWidth=e('board').clientWidth,boardHeight=e('board').clientHeight;
 var ghost=document.createElement('span');ghost.className='token travel-token p'+who;ghost.textContent=who===0?(s.piece||'◆'):['','●','★','▲','■','✦','⬟'][who];e('board').appendChild(ghost);
 var tokens=e('board').querySelectorAll('.tile .token.p'+who);for(i=0;i<tokens.length;i++)tokens[i].style.visibility='hidden';
 function place(id){if(who===0)updatePlayerTag(id);var xy=pos(id);ghost.style.left='0';ghost.style.top='0';ghost.style.transform='translate('+((xy[0]+.5)*boardWidth/11)+'px,'+((xy[1]+.5)*boardHeight/11)+'px) translate(-50%,-50%)';}place(from);var cursor=0;
 function step(){if(s!==game){if(ghost.parentNode)ghost.parentNode.removeChild(ghost);return;}if(paused){setTimeout(step,150);return;}if(cursor<path.length){place(path[cursor++]);sound(260+cursor*18);setTimeout(step,110);}else{if(ghost.parentNode)ghost.parentNode.removeChild(ghost);done();}}setTimeout(step,100);
}
var parallelDialog=false,refreshTradeDialog=null;
function openDialog(title,parallel){
 var dialog=e('dialog');
 if(dialog.hidden||parallelDialog)dialogPaused=paused;
 parallelDialog=!!parallel;refreshTradeDialog=null;
 if(!parallelDialog){paused=true;clearTimeout(timer);}
 dialog.className='overlay';dialog.hidden=false;e('dialog-content').innerHTML='<h2 id="dialog-title"></h2>';e('dialog-title').textContent=title;e('dialog-close').focus();return e('dialog-content');
}
function closeDialog(){
 var dialog=e('dialog');if(dialog.hidden)return;
 dialog.className='overlay';dialog.hidden=true;refreshTradeDialog=null;
 if(parallelDialog){parallelDialog=false;return;}
 paused=dialogPaused;if(s){render();schedule();}
}
function tradeAct(action){
 var legacyTrade=s.phase==='trade';
 if(paused||action()===false)return false;
 save();
 if(busy)refreshTrade();else render();
 if(legacyTrade||s.winner!==null)schedule();
 return true;
}
function line(parent,value){var p=document.createElement('p');p.textContent=value;parent.appendChild(p);return p;}
function auctionControls(container){
 var auction=s.auction,minimum=auction.bid+10,cash=s.players[0].cash;
 var target=s.board[auction.kind==='building'?auction.targets[0]:auction.tile];
 if(target)line(container,(auction.kind==='building'?'Công trình ở ':'')+target.name);
 line(container,auction.leader===null?'Chưa có giá đấu':s.players[auction.leader].name+' đang dẫn · '+auction.bid+' tiền');
 var input=document.createElement('input');
 input.type='number';input.min=minimum;input.max=cash;input.step=1;input.value=minimum;
 input.setAttribute('aria-label','Mức giá đấu');
 container.appendChild(input);
 [10,50,100].forEach(function(increase){
  var quick=button(container,'+'+increase,function(){input.value=auction.bid+increase;});
  quick.disabled=auction.bid+increase>cash;
 });
 var error=line(container,'');error.setAttribute('role','status');
 function place(auto){
  var value=Number(input.value);
  if(!isFinite(value)||Math.floor(value)!==value||value<minimum||value>cash){
   error.textContent='Nhập giá nguyên từ '+minimum+' đến '+cash+' tiền.';return;
  }
  act(function(){return auto?TyPhu.setAuctionLimit(s,value):TyPhu.bid(s,value);});
 }
 button(container,'Đặt giá',function(){place(false);}).disabled=minimum>cash;
 button(container,'Dùng làm giá tối đa',function(){place(true);}).disabled=minimum>cash;
 button(container,'Bỏ cuộc',function(){act(function(){return TyPhu.bid(s,null);});});
 line(container,'Để đặt trần, nhập số tiền rồi bấm Dùng làm giá tối đa. Game chỉ tự trả mức giá hợp lệ thấp nhất.');
}
function tradeResponse(container){
 var offer=s.offer;
 var title=offer.counter?s.players[offer.to].name+' gửi giá mới.':s.players[offer.from].name+' gửi giao dịch.';
 line(container,title+' '+offerDescription(offer));var explanation=TyPhu.tradeExplanation(s,offer);if(explanation)line(container,explanation);
 if(offer.counter&&typeof offer.originalCashGive==='number'){
  line(container,'Tiền bạn trả: '+offer.originalCashGive+' → '+offer.cashGive);
 }
 var accept=button(container,offer.counter?'Chấp nhận giá mới':'Chấp nhận',function(){
  if(s.offer!==offer||!tradeAct(function(){return TyPhu.answerOffer(s,true);}))refreshTrade();
  else e('trade-feedback').textContent='Đã hoàn tất giao dịch.';
 });
 accept.disabled=paused||!TyPhu.canTradeDuringTurn(s,offer);
 if(!paused&&accept.disabled)line(container,'Điều kiện đã thay đổi. Kiểm tra tiền, tài sản và cam kết đấu giá.');
 button(container,'Từ chối',function(){if(s.offer===offer)tradeAct(function(){return TyPhu.answerOffer(s,false);});}).disabled=paused;
}
function refreshTrade(){
 var pending=e('pending-trade');
 pending.hidden=!s.offer||s.phase==='trade'||s.players[0].out||s.winner!==null;
 pending.innerHTML='';
 if(!pending.hidden)tradeResponse(pending);
 e('trade-open').disabled=paused||s.players[0].out||s.winner!==null||!!s.offer;
 if(refreshTradeDialog)refreshTradeDialog();
}
function offerDescription(offer){
 var outgoing=offer.from===0?offer.give:offer.want;
 var incoming=offer.from===0?offer.want:offer.give;
 var cashOut=offer.from===0?offer.cashGive:offer.cashWant;
 var cashIn=offer.from===0?offer.cashWant:offer.cashGive;
 var cardsOut=(offer.from===0?offer.cardGive:offer.cardWant)||0,cardsIn=(offer.from===0?offer.cardWant:offer.cardGive)||0;
 function assets(ids){return ids.length?ids.map(function(id){return s.board[id].name;}).join(', '):'không có đất';}
 return 'Bạn đưa: '+assets(outgoing)+' + '+cashOut+' tiền'+(cardsOut?' + '+cardsOut+' thẻ ra tù':'')+'. Bạn nhận: '+assets(incoming)+' + '+cashIn+' tiền'+(cardsIn?' + '+cardsIn+' thẻ ra tù':'')+'.';
}

function tradeForm(id,selling){
 if(!s||s.players[0].out||s.winner!==null)return;
 if(paused){
  var resumeBox=openDialog('Ván đang tạm dừng');
  line(resumeBox,'Tiếp tục ván để gửi đề nghị mua tài sản.');
  button(resumeBox,'Tiếp tục và mở giao dịch',function(){closeDialog();if(paused)togglePause();tradeForm(id,selling);});
  return;
 }
 if(s.offer){
  var pendingOffer=s.offer,box=openDialog('Đề nghị đang chờ trả lời',true);
  line(box,'Hãy trả lời đề nghị hiện tại trước khi gửi đề nghị mua mới.');
  line(box,offerDescription(pendingOffer));var explanation=TyPhu.tradeExplanation(s,pendingOffer);if(explanation)line(box,explanation);
  var note=line(box,'');
  var accept=button(box,pendingOffer.counter?'Chấp nhận giá mới':'Chấp nhận',function(){
   if(s.offer!==pendingOffer){note.textContent='Đề nghị đã thay đổi. Đóng bảng để kiểm tra lại.';return;}
   if(tradeAct(function(){return TyPhu.answerOffer(s,true);}))closeDialog();
   else note.textContent='Điều kiện đã thay đổi. Kiểm tra tiền, tài sản và cam kết đấu giá.';
  });
  button(box,'Từ chối và mở giao dịch mới',function(){
   if(s.offer===pendingOffer&&!tradeAct(function(){return TyPhu.answerOffer(s,false);}))return;
   closeDialog();tradeForm(id,selling);
  });
  refreshTradeDialog=function(){accept.disabled=paused||s.offer!==pendingOffer||!TyPhu.canTradeDuringTurn(s,pendingOffer);};
  refreshTradeDialog();return;
 }
 e('trade-feedback').textContent='';
 var box=openDialog('Giao dịch tài sản',true);e('dialog').className='overlay trade-overlay';
 var top=document.createElement('div');top.className='trade-topbar';box.appendChild(top);
 var label=document.createElement('label');label.textContent='Giao dịch với';top.appendChild(label);
 var target=document.createElement('select');target.id='trade-target';target.setAttribute('aria-label','Người nhận đề nghị');label.appendChild(target);
 s.players.forEach(function(player,index){
  if(index&&!player.out){var option=document.createElement('option');option.value=index;option.textContent=player.name;target.appendChild(option);}
 });
 if(id!==undefined&&s.board[id].owner)target.value=s.board[id].owner;
 var balance=line(top,'');
 var columns=document.createElement('div');columns.className='trade-columns';box.appendChild(columns);
 function panel(title){var section=document.createElement('section'),heading=document.createElement('h3');heading.textContent=title;section.appendChild(heading);columns.appendChild(section);return section;}
 var givePanel=panel('Bạn trả'),wantPanel=panel('Bạn nhận');
 var give=document.createElement('div'),want=document.createElement('div');give.id='trade-give';want.id='trade-want';give.className=want.className='trade-asset-list';givePanel.appendChild(give);wantPanel.appendChild(want);
 function field(parent,title,id){var label=document.createElement('label');label.textContent=title;var input=document.createElement('input');input.id=id;input.type='number';input.min=0;input.step=1;input.value=0;label.appendChild(input);parent.appendChild(label);return input;}
 var cashGive=field(givePanel,'Tiền bạn trả','trade-cash-give'),cashWant=field(wantPanel,'Tiền bạn nhận','trade-cash-want');
 var advanced=document.createElement('details'),advancedTitle=document.createElement('summary');advanced.className='trade-advanced';advancedTitle.textContent='Kèm thẻ ra tù';advanced.appendChild(advancedTitle);box.appendChild(advanced);
 var cardGive=field(advanced,'Thẻ bạn trả','trade-card-give'),cardWant=field(advanced,'Thẻ bạn nhận','trade-card-want');
 var prices=document.createElement('div');prices.className='quick-sale-prices';box.appendChild(prices);
 var summary=document.createElement('div');summary.className='trade-summary';summary.setAttribute('aria-live','polite');box.appendChild(summary);
 var probability=line(box,'');probability.className='trade-probability';
 var error=line(box,'');error.className='trade-validation';error.setAttribute('role','status');
 var actions=document.createElement('div');actions.className='trade-actions';box.appendChild(actions);
 function ids(parent){var inputs=parent.getElementsByTagName('input'),result=[];for(var index=0;index<inputs.length;index++)if(inputs[index].checked)result.push(Number(inputs[index].value));return result;}
 function offer(){return {from:0,to:Number(target.value),give:ids(give),want:ids(want),cashGive:Number(cashGive.value),cashWant:Number(cashWant.value),cardGive:Number(cardGive.value),cardWant:Number(cardWant.value)};}
 function names(ids){return ids.length?ids.map(function(id){return s.board[id].name;}).join(', '):'Không có tài sản';}
 function preview(){
  var value=offer();summary.innerHTML='';
  balance.textContent='Tiền của bạn: '+s.players[0].cash;
  line(summary,'Bạn trả: '+names(value.give)+' · '+value.cashGive+' tiền'+(value.cardGive?' · '+value.cardGive+' thẻ ra tù':''));
  line(summary,'Bạn nhận: '+names(value.want)+' · '+value.cashWant+' tiền'+(value.cardWant?' · '+value.cardWant+' thẻ ra tù':''));
  line(summary,'Tiền còn lại nếu đồng ý: '+(s.players[0].cash-value.cashGive+value.cashWant));
  var chance=TyPhu.saleChance(s,value);prices.hidden=chance===null;probability.hidden=chance===null;
  if(chance!==null){var original=value.give.reduce(function(total,id){return total+s.board[id].price;},0);probability.textContent='Chào bán '+value.give.length+' tài sản · Giá gốc '+original+' · Khả năng đồng ý '+Math.round(chance*100)+'%';}
  send.disabled=paused||!!s.offer||!TyPhu.canTradeDuringTurn(s,value);send.textContent=chance===null?'Gửi đề nghị':'Chào bán · '+value.cashWant+' tiền';
  if(s.winner!==null||s.players[0].out)error.textContent='Bạn đã kết thúc ván chơi.';
  else if(s.offer)error.textContent='Có đề nghị đang chờ. Về bàn cờ để trả lời trước.';
  else if(value.cashGive>s.players[0].cash)error.textContent='Bạn không đủ tiền cho đề nghị này.';
  else if(send.disabled)error.textContent='Kiểm tra chủ đất, công trình, tiền, thẻ và cam kết đấu giá của hai bên.';
  else error.textContent='';
 }
 function list(parent,player,selectedId){
  parent.innerHTML='';
  TyPhu.owned(s,player).forEach(function(tile){
   var label=document.createElement('label'),input=document.createElement('input'),info=document.createElement('span'),name=document.createElement('strong'),price=document.createElement('small');
   input.type='checkbox';input.value=tile.id;
   input.disabled=s.board.some(function(t){return tile.group>=0&&t.group===tile.group&&t.level>0;});input.checked=tile.id===selectedId&&!input.disabled;
   label.className='trade-property'+(input.disabled?' unavailable':'');label.style.borderLeftColor=tile.group>=0?colors[tile.group]:'#929cab';
   name.textContent=tile.name;price.textContent=input.disabled?'Cần bán hết công trình trong nhóm':'Giá gốc '+tile.price;
   info.appendChild(name);info.appendChild(price);label.appendChild(input);label.appendChild(info);parent.appendChild(label);input.onchange=preview;
  });
  if(!parent.children.length)line(parent,player===0?'Bạn chưa có tài sản để trả.':'Người này chưa có tài sản để chuyển.');
 }
 function refreshBuyer(){list(want,Number(target.value),!selling?id:-1);preview();}
 button(actions,'Hủy',closeDialog);
 button(actions,'Gợi ý giá',function(){var value=offer(),sellValue=value.give.reduce(function(total,id){return total+s.board[id].price;},0),buyValue=value.want.reduce(function(total,id){return total+s.board[id].price;},0);var net=buyValue-Math.floor(sellValue*.7);cashGive.value=Math.max(0,net);cashWant.value=Math.max(0,-net);preview();});
 var send=button(actions,'Gửi đề nghị',function(){
  var value=offer();if(paused||s.offer||!TyPhu.canTradeDuringTurn(s,value)){preview();return;}
  var chance=TyPhu.saleChance(s,value);
  if(chance!==null&&value.cashWant===0&&!window.confirm('Bạn đang tặng tài sản với giá 0 tiền. Tiếp tục?'))return;
  if(!tradeAct(function(){return TyPhu.submitOffer(s,value);})){save();error.textContent=s.lastTradeRejection||s.players[value.to].name+' từ chối đề nghị.';return;}
  closeDialog();
  if(chance===null&&!s.offer)e('trade-feedback').textContent='Đã hoàn tất giao dịch với '+s.players[value.to].name+'.';
  if(chance!==null&&s.winner===null){
   var receipt=openDialog(s.lastSale.accepted?'Đã bán tài sản':'Chào bán bị từ chối',true);
   line(receipt,s.players[value.to].name+(s.lastSale.accepted?' đã trả '+value.cashWant+' tiền.':' chưa đồng ý với giá '+value.cashWant+'. Bạn vẫn có thể bán cho ngân hàng.'));
   if(!s.lastSale.accepted){
    var bankPrice=value.give.reduce(function(total,id){return total+Math.floor(s.board[id].price/2);},0);
    var bankNote=line(receipt,'');
    var bank=button(receipt,'Bán ngân hàng · Nhận '+bankPrice,function(){
     if(tradeAct(function(){return TyPhu.sellToBank(s,value.give);}))closeDialog();
     else bankNote.textContent='Chưa thể bán. Hãy kiểm tra lượt chơi và tài sản trong mục quản lý.';
    });
    refreshTradeDialog=function(){
     bank.disabled=paused||s.winner!==null||actor()!==0||['roll','end','debt'].indexOf(s.phase)<0;
     bankNote.textContent=bank.disabled?'Bạn có thể bán cho ngân hàng vào lượt của mình.':'';
    };
    refreshTradeDialog();
   }
   button(receipt,'Tiếp tục',closeDialog);
  }
 });
 [50,75,100,125,150].forEach(function(percent){button(prices,percent+'% giá gốc',function(){var value=offer(),original=value.give.reduce(function(total,id){return total+s.board[id].price;},0);cashWant.value=Math.floor(original*percent/100);cashGive.value=0;cardGive.value=0;cardWant.value=0;preview();});});
 target.onchange=refreshBuyer;[cashGive,cashWant,cardGive,cardWant].forEach(function(input){input.oninput=preview;});list(give,0,selling?id:-1);refreshBuyer();
 refreshTradeDialog=preview;
}
function saleActions(parent,tile,perform){
 var blocked=s.board.some(function(t){return tile.group>=0&&t.group===tile.group&&t.level>0;});
 var allowed=actor()===0&&['roll','end','debt'].indexOf(s.phase)>=0&&s.winner===null;
 var trade=button(parent,'Chào bán cho người chơi',function(){closeDialog();tradeForm(tile.id,true);});trade.disabled=!allowed||blocked;
 {
  var price=Math.floor(tile.price/2);
  var bank=button(parent,'Bán ngân hàng · Nhận '+price,function(){
   if(!window.confirm('Bán '+tile.name+' cho ngân hàng và nhận '+price+' tiền?'))return;
   perform(function(){
    if(tile.owner!==0||actor()!==0||['roll','end','debt'].indexOf(s.phase)<0||s.board.some(function(t){return tile.group>=0&&t.group===tile.group&&t.level>0;}))return false;
    return TyPhu.sellToBank(s,[tile.id]);
   });
  });bank.disabled=!allowed||blocked;
 }
 if(blocked)line(parent,'Bán hết nhà / khách sạn trong nhóm trước khi bán đất.');
}
function updateBuildReminder(){
 var reminder=e('build-reminder');
 var options=paused||busy||s.winner!==null||s.players[0].out?[]:TyPhu.owned(s,0).filter(function(tile){return TyPhu.canBuild(s,tile.id,0);});
 reminder.hidden=!options.length;
 if(options.length)reminder.textContent='Có thể xây nhà / khách sạn ('+options.length+')';
}
function manageAssets(scrollPosition){
 if(!s||busy||s.players[0].out)return;
 var payingDebt=s.phase==='debt'&&s.debt.player===0;
 var box=openDialog(payingDebt?'Bán tài sản để trả nợ':'Quản lý tài sản');
 e('dialog').className='overlay assets-overlay';
 var layout=document.createElement('div');layout.className='assets-layout';box.appendChild(layout);
 var overview=document.createElement('div');overview.className='assets-overview';layout.appendChild(overview);
 var inventory=document.createElement('div');inventory.className='assets-inventory';layout.appendChild(inventory);
 inventory.setAttribute('role','region');inventory.setAttribute('aria-label','Tài sản của bạn');inventory.tabIndex=0;
 line(overview,'Tiền mặt · '+s.players[0].cash);
 line(overview,'Tổng tài sản · '+TyPhu.wealth(s,0));
 if(payingDebt){
  line(overview,'Khoản nợ · '+s.debt.amount);
  var shortfall=Math.max(0,s.debt.amount-s.players[0].cash);
  var balance=line(overview,shortfall?'Còn thiếu '+shortfall+' tiền':'Đã đủ tiền trả nợ');
  balance.className='assets-debt-balance';
 }
 var plan=TyPhu.debtSalePlan(s);
 if(plan&&plan.shortfall){
  var advice=document.createElement('section');advice.className='asset-advice';overview.appendChild(advice);
  line(advice,plan.raised>=plan.shortfall?'Gợi ý bán để đủ trả nợ':'Gợi ý bán để giảm khoản thiếu');
  plan.steps.forEach(function(step){line(advice,step.label+' · Nhận '+step.amount+' · Giảm '+step.lost+' tiền thuê theo giá hiện tại');});
  line(advice,'Thu về '+plan.raised+' tiền · Còn thiếu '+Math.max(0,plan.shortfall-plan.raised));
  line(advice,'Mức giảm thuê cộng chênh lệch trên các tài sản, tính theo hệ số và xúc xắc hiện tại.');
 }
 function perform(action){var position=inventory.scrollTop;closeDialog();act(action);if(s.winner===null)manageAssets(position);}
 for(var group=0;group<8;group++){
  var all=s.board.filter(function(t){return t.group===group;});
  var mine=all.filter(function(t){return t.owner===0;});
  if(!mine.length)continue;
  var section=document.createElement('section');section.className='asset-group';section.style.borderLeftColor=colors[group];inventory.appendChild(section);
  var missing=all.filter(function(t){return t.owner!==0;}).map(function(t){return t.name;});
  if(!payingDebt)line(section,missing.length?'Còn thiếu '+missing.join(', '):'Đã đủ nhóm màu');
  mine.forEach(function(tile){
   var row=document.createElement('div');row.className='asset-row';section.appendChild(row);
   line(row,tile.name+' · '+(tile.level===5?'Khách sạn':tile.level+' nhà')+' · Thuê '+TyPhu.rent(s,tile));
   var actions=document.createElement('div');actions.className='asset-actions';row.appendChild(actions);
   if(!payingDebt){
    var build=button(actions,'Xây / nâng cấp',function(){perform(function(){return TyPhu.build(s,tile.id,false);});});
    build.disabled=!TyPhu.canBuild(s,tile.id,0);
    if(build.disabled)line(row,buildReason(tile));
   }
   if(tile.level){
    var sell=button(actions,'Bán '+(tile.level===5?'khách sạn':'1 nhà')+' · Nhận '+(TyPhu.buildCost(s,tile)/2),function(){perform(function(){return TyPhu.build(s,tile.id,true);});});
    sell.disabled=!TyPhu.canSell(s,tile.id,0);
   }
   saleActions(actions,tile,perform);
  });
  if(mine.some(function(t){return t.level>0;})){
   (function(id){var sell=button(section,'Thanh lý công trình cả nhóm',function(){perform(function(){return TyPhu.sellGroup(s,id,0);});});sell.disabled=actor()!==0||['roll','end','debt'].indexOf(s.phase)<0;}(mine[0].id));
  }
 }
 var special=TyPhu.owned(s,0).filter(function(t){return t.group<0;});
 special.forEach(function(t){var row=document.createElement('div');row.className='asset-row';inventory.appendChild(row);line(row,t.name+' · Giá mua '+t.price);var actions=document.createElement('div');actions.className='asset-actions';row.appendChild(actions);saleActions(actions,t,perform);});
 if(!TyPhu.owned(s,0).length)line(inventory,'Bạn chưa sở hữu tài sản.');
 var footer=document.createElement('div');footer.className='assets-footer';box.appendChild(footer);
 button(footer,'Về bàn cờ',closeDialog);
 if(payingDebt){var pay=button(footer,'Trả nợ và tiếp tục',function(){closeDialog();act(function(){return TyPhu.resolveDebt(s);});});pay.disabled=s.players[0].cash<s.debt.amount||s.debt.player!==0;}
 if(typeof scrollPosition==='number')inventory.scrollTop=scrollPosition;
}
function refreshCareer(){
 try{var career=JSON.parse(localStorage.getItem('banchoi.typhu.stats'));if(career)e('stats').textContent=career.played+' ván hoàn thành · '+career.wins+' ván thắng · Kỷ lục tài sản '+(career.bestWealth||0);}catch(ignore){}
}
function trackWealth(){
 if(!s)return;
 s.peakWealth=Math.max(s.peakWealth||0,TyPhu.wealth(s,0));
 try{
  var career=JSON.parse(localStorage.getItem('banchoi.typhu.stats'))||{played:0,wins:0,ids:{}};
  career.bestWealth=Math.max(career.bestWealth||0,s.peakWealth);
  localStorage.setItem('banchoi.typhu.stats',JSON.stringify(career));
 }catch(ignore){}
 refreshCareer();
}
function record(){var receipt=window.GameStats.settle('typhu',s);if(receipt)s.rewardReceipt=receipt;var stats;try{stats=JSON.parse(localStorage.getItem('banchoi.typhu.stats'))||{played:0,wins:0,ids:{}};}catch(ignore){stats={played:0,wins:0,ids:{}};}if(!stats.ids[s.id]){stats.played++;if(s.winner===0||s.winners&&s.winners.indexOf(0)>=0)stats.wins++;stats.ids[s.id]=true;try{localStorage.setItem('banchoi.typhu.stats',JSON.stringify(stats));}catch(ignore){}}}
function result(){if(s.winner===null)return;refreshCareer();var box=openDialog(s.winners&&s.winners.length>1?'Đồng hạng nhất!':s.winner===0?'Bạn là tỷ phú!':s.players[s.winner].name+' chiến thắng');sound(880);if(window.ProfileUI)window.ProfileUI.receipt(box,s.rewardReceipt);if(window.GamePresentation)window.GamePresentation.result(box,s.winner===0);if(s.players[0].out)line(box,'Bạn đã phá sản. Đây là kết quả cuối cùng của bàn chơi.');if(s.endReason==='asset-target')line(box,'Đã đạt mục tiêu '+s.assetTarget+' tổng tài sản.');if(s.endReason==='last-survivor')line(box,'Người chơi còn lại cuối cùng chiến thắng.');var ranking=s.players.map(function(p,i){return {name:p.name,value:TyPhu.wealth(s,i),out:p.out};}).sort(function(a,b){return b.value-a.value;});ranking.forEach(function(p,i){line(box,(i+1)+'. '+p.name+' · '+p.value+' tài sản'+(p.out?' · Phá sản':''));});line(box,'Tiền thuê bạn thu: '+(s.players[0].rentReceived||0)+' · Tiền thuê bạn trả: '+(s.players[0].rentPaid||0));line(box,'Kỷ lục trong ván '+(s.peakWealth||TyPhu.wealth(s,0))+' tài sản');line(box,'Vòng '+s.round+' · '+Math.floor((s.activeMs||0)/60000)+' phút chơi');button(box,'Chơi lại cùng thiết lập',function(){if(s.ranked){closeDialog();startRankedTy();return;}var game=TyPhu.create(s.players.length-1,s.difficulty,s.mapId,window.BotRoster?window.BotRoster.pick('typhu',s.players.length-1):null);game.goCash=s.goCash;game.initialCash=s.initialCash;game.players.forEach(function(player,index){if(typeof s.initialCash==='number')player.cash=s.initialCash;if(index===0)player.name=s.players[index].name;player.difficulty=s.players[index].difficulty;});TyPhu.chooseStarter(game);game.mode=s.mode;game.rules=s.rules;game.roundLimit=s.roundLimit;game.timeLimit=s.timeLimit;game.assetTarget=s.assetTarget;game.piece=s.piece;window.GameStats.begin('typhu',game,false);closeDialog();start(game);});button(box,'Về sảnh',function(){closeDialog();e('game').hidden=true;e('welcome').hidden=false;});}
function requestCloud(method){var token;try{token=localStorage.getItem('banchoi.typhu.cloud');if(!token){if(method==='GET')throw new Error('Thiết bị chưa có khóa cloud.');var crypto=window.crypto||window.msCrypto,bytes=new Uint8Array(32);crypto.getRandomValues(bytes);token='';for(var i=0;i<bytes.length;i++)token+=('0'+bytes[i].toString(16)).slice(-2);localStorage.setItem('banchoi.typhu.cloud',token);}}catch(err){line(openDialog('Lưu cloud'),err.message);return;}var xhr=new XMLHttpRequest();xhr.open(method,'/api/typhu-save',true);xhr.timeout=15000;xhr.setRequestHeader('Authorization','Bearer '+token);xhr.setRequestHeader('Content-Type','application/json');xhr.onreadystatechange=function(){if(xhr.readyState!==4)return;var data;try{data=JSON.parse(xhr.responseText);}catch(ignore){data={error:'Không đọc được phản hồi.'};}if(xhr.status===200&&method==='GET'&&validState(data.state)){closeDialog();start(data.state);}else line(openDialog('Lưu cloud'),xhr.status===200?'Đã lưu ván lên cloud.':data.error||'Không kết nối được cloud.');};xhr.ontimeout=function(){line(openDialog('Lưu cloud'),'Kết nối quá lâu. Bản trên máy vẫn giữ nguyên.');};xhr.send(method==='PUT'?JSON.stringify({state:s}):null);}
function applyPreferences(){
 e('audio').textContent='Âm thanh: '+(audioOn?'Bật':'Tắt');e('audio').setAttribute('aria-pressed',audioOn?'true':'false');
 document.body.className=(document.body.className||'').replace(/(?:^|\s)no-motion(?=\s|$)/g,'')+(e('motion').checked?' no-motion':'');
 e('pace').value=String(pace);
}
function savePreferences(){try{localStorage.setItem('banchoi.typhu.preferences.v1',JSON.stringify({audio:audioOn,pace:pace,motion:e('motion').checked}));}catch(ignore){}}
function restorePreferences(){
 var prefs={};try{prefs=JSON.parse(localStorage.getItem('banchoi.typhu.preferences.v1'))||{};}catch(ignore){}
 audioOn=prefs.audio===true;if([500,1000,1800].indexOf(prefs.pace)>=0)pace=prefs.pace;
 e('motion').checked=typeof prefs.motion==='boolean'?prefs.motion:window.LegacyMobile===true||!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);
 applyPreferences();
}
restorePreferences();
e('motion').onchange=function(){applyPreferences();savePreferences();};e('dialog-close').onclick=closeDialog;e('trade-open').onclick=function(){tradeForm();};e('manage-assets').onclick=manageAssets;e('cloud').onclick=function(){requestCloud('PUT');};e('restore-cloud').onclick=function(){requestCloud('GET');};e('audio').onclick=function(){audioOn=!audioOn;applyPreferences();savePreferences();sound(660);};e('pace').onchange=function(){pace=Number(this.value);savePreferences();schedule();};
e('rules').onclick=function(){var box=openDialog('Luật cờ tỷ phú');line(box,'Mua đất, thu tiền thuê, sở hữu đủ nhóm màu để xây đều tối đa 4 nhà rồi nâng khách sạn. Không có thế chấp.');line(box,'Tung đôi được thêm lượt; 3 lần đôi liên tiếp vào tù. Trong tù thử tung đôi tối đa 3 lượt, trả 50 hoặc dùng thẻ ra tù.');line(box,'Không mua đất sẽ mở đấu giá theo lượt đặt giá. Mỗi lần tăng ít nhất 10; bỏ cuộc không quay lại.');line(box,'Bán công trình nhận 50% giá xây. Trước khi bán đất trong nhóm màu phải bán hết công trình của nhóm.');line(box,'Thiếu tiền: bán công trình, giao dịch đất hoặc phá sản. Tài sản phá sản với ngân hàng được đưa ra đấu giá.');line(box,'Chơi nhanh tính tiền mặt + giá đất + toàn bộ giá xây công trình; hòa tài sản thì so tiền mặt.');line(box,'Tiêu chuẩn / Vô hạn: khi tất cả tài sản có chủ và còn hơn 3 người, bão hòa được báo trước một vòng đầy đủ. Thuê ×1,5 rồi tăng 0,5 mỗi 3 vòng, không giới hạn trần. Sau 8 vòng liên tiếp không ai phá sản, bật sinh tồn: thuế 8% / 12% tiền mặt, thẻ phạt / bảo trì ×2, tiền nộp ngân hàng không vào quỹ đỗ xe. Thưởng Xuất phát giữ nguyên. Khi còn 3 người chuyển quyết chiến, giữ hệ số thuê cao hơn, không nhân chồng.');line(box,'Thị trường đổi mỗi 4 vòng, báo trước 1 vòng và có hiệu lực 2 vòng: du lịch tăng thuê 25% cho một nhóm màu, hoặc vật liệu giảm 20% giá xây nhà / khách sạn. Giá bán công trình và giá trị tài sản không đổi. Bot chủ động tìm trao đổi giúp đôi bên đủ nhóm và giải thích lợi ích trước khi bạn chấp nhận.');line(box,'Bot có thể từ chối bán đất chiến lược dù trả nhiều tiền. Muốn mua ô hoàn thành nhóm, hãy đổi tài sản giúp bot đủ nhóm, gom ga hoặc đủ cặp dịch vụ. Bot bảo vệ nhóm hoàn chỉnh và so lợi thế hai bên. Đề nghị bị từ chối phải chờ 3 vòng trước khi hỏi lại cùng ô.');line(box,'Quyết chiến khi còn 3 người: thuê ×2, tăng 0,5 mỗi 3 vòng; thuế 8% / 12%, thưởng Xuất phát tăng 15% so với mức gốc. Còn 2 người: thuê ít nhất ×3, tăng 1 mỗi 2 vòng; thuế 12% / 18%, thưởng tăng 25% so với mức gốc. Thẻ phạt và bảo trì ×2 / ×3; tiền nộp ngân hàng không vào quỹ đỗ xe. Có một vòng chuẩn bị; bàn bắt đầu với 2–3 người áp dụng từ vòng 6.');line(box,'Có 40 thẻ Cơ hội và 40 thẻ Vận may. Nếu bạn phá sản có thể xem tiếp, chế độ vô hạn kết thúc khi chỉ còn một người.');if(s&&s.rules&&s.rules.escalatingRent)line(box,'Tiền thuê tăng theo vòng, tối đa ×3. Thưởng Xuất phát giữ nguyên.');};
var lastTime=Date.now();setInterval(function(){var now=Date.now(),elapsed=Math.min(now-lastTime,1500);lastTime=now;if(s&&!paused&&!document.hidden&&!e('game').hidden&&s.winner===null){s.activeMs=(s.activeMs||0)+elapsed;if(Math.floor(s.activeMs/5000)!==Math.floor((s.activeMs-elapsed)/5000))save();if(s.mode==='time'&&s.activeMs>=s.timeLimit&&s.phase==='roll'&&!busy){TyPhu.endQuick(s);save();render();result();}}},1000);
refreshCareer();

function startRankedTy(){if(window.RankedMatchmaking)window.RankedMatchmaking.start('typhu',startRankedTyNow);else startRankedTyNow();}
function startRankedTyNow(lineup){
 if(!lineup&&window.BotRoster)lineup=window.BotRoster.pick('typhu',3);
 var r=window.GameStats.nextRank('typhu'),map=TyPhu.maps[Math.floor(Math.random()*TyPhu.maps.length)],game=TyPhu.create(3,r.level,map.id,lineup);
 game.initialCash=map.cash;game.goCash=200;game.mode='standard';game.rules={parking:false,goBonus:false,bankSale:true,escalatingRent:false};
 game.players[0].name=e('player-name').value.replace(/^\s+|\s+$/g,'')||'Bạn';
 game.players.forEach(function(p,i){if(i)p.difficulty=r.level;});
 TyPhu.chooseStarter(game);window.GameStats.begin('typhu',game,true);start(game);
}
function syncRankedSetup(){
 var ranked=e('match-mode').value==='ranked',r=window.GameStats.nextRank('typhu');e('welcome').className=ranked?'ranked-setup':'';
 e('ranked-help').textContent=ranked?'Đấu hạng '+r.name+': 3 bot theo rank, bốc ngẫu nhiên 1 trong 10 bản đồ, vốn theo bản đồ, thưởng Xuất phát 200. Mọi người dùng cùng vốn và luật. Bỏ ván hạng rồi mở ván mới sẽ bị trừ điểm.':'Đấu thường: tùy chỉnh tự do, nhận Xu và thành tích, không đổi rank.';
 setupFields.forEach(function(id){if(id!=='player-name'&&id!=='match-mode')e(id).disabled=ranked;});
 if(!ranked)updateModeSettings();
}
function updateModeSettings(){var mode=e('mode').value;e('round-setting').hidden=mode!=='rounds';e('time-setting').hidden=mode!=='time';e('target-setting').hidden=mode!=='target';e('round-limit').disabled=mode!=='rounds';e('time-limit').disabled=mode!=='time';e('asset-target').disabled=mode!=='target';e('mode-help').textContent={standard:'Chơi đến khi chỉ còn một người chưa phá sản.',infinite:'Không giới hạn vòng hay thời gian. Chơi đến người sống sót cuối cùng. Nếu bạn phá sản, có thể xem các bot tiếp tục.',target:'Ai đạt mục tiêu tổng tài sản sẽ thắng. Tổng tài sản = tiền mặt + giá đất + giá xây dựng công trình.',rounds:'Kết thúc sau số vòng đã chọn; so tổng tài sản.',time:'Chỉ tính thời gian đang chơi; kết thúc sau khi giải quyết xong thao tác đang dở.'}[mode];}
e('mode').onchange=updateModeSettings;
var setupStorageKey='banchoi.typhu.setup.v1';
var setupFields=['match-mode','player-name','bots','difficulty','map-select','initial-cash','go-cash',
 'mode','round-limit','time-limit','asset-target','piece','escalating-rent','parking','go-bonus',
 'level-1','level-2','level-3','level-4','level-5','level-6'];
function saveSetup(){
 var settings={};
 setupFields.forEach(function(id){
  var field=e(id);
  settings[id]=field.type==='checkbox'?field.checked:field.value;
 });
 try{localStorage.setItem(setupStorageKey,JSON.stringify(settings));}catch(ignore){}
}
function restoreSetup(){
 try{
  var settings=JSON.parse(localStorage.getItem(setupStorageKey));
  if(!settings)return;
  setupFields.forEach(function(id){
   var field=e(id),value=settings[id],previous=field.value;
   if(field.type==='checkbox'){
    if(typeof value==='boolean')field.checked=value;
   }else if(typeof value==='string'){
    field.value=value;
    if(field.tagName==='SELECT'&&field.selectedIndex<0)field.value=previous;
   }
  });
 }catch(ignore){}
}
restoreSetup();
describeMap();
updateModeSettings();syncRankedSetup();
e('match-mode').onchange=syncRankedSetup;
setupFields.forEach(function(id){
 var field=e(id),previousChange=field.onchange;
 field.onchange=function(){
  if(previousChange)previousChange.call(this);
  saveSetup();
 };
 if(field.type==='text'||field.type==='number')field.oninput=saveSetup;
});

if(window.location&&/[?&]ranked=1(?:&|$)/.test(window.location.search||'')){e('match-mode').value='ranked';syncRankedSetup();}
}());

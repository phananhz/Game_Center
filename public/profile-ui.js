(function(root){
 'use strict';
 var api=root.GameStats,hub=document.getElementById('profile-hub'),overlay=document.getElementById('profile-modal'),body=document.getElementById('profile-content'),tab='shop',returnFocus=null,rivalGame='uno',rivalQuery='';
 var types={avatar:'Avatar',piece:'Quân cờ',card:'Mặt sau bài',theme:'Màu bàn',frame:'Khung avatar',effect:'Hiệu ứng chiến thắng'};
 function node(tag,text,parent,cls){var n=document.createElement(tag);if(text!==null)n.textContent=text;if(cls)n.className=cls;if(parent)parent.appendChild(n);return n;}
 function button(label,parent,fn,cls){var b=node('button',label,parent,cls||'small');b.type='button';b.onclick=fn;return b;}
 function rankCard(game,title,parent){
  var r=api.currentRank(game),card=node('article',null,parent,'rank-card tier-'+r.tier);
  node('span',title,card,'eyebrow');node('h3',r.name,card);node('p',r.points+' điểm tổng · Bot '+r.levelLabel,card);
  var bar=node('div',null,card,'rank-track');bar.setAttribute('role','progressbar');bar.setAttribute('aria-label',title+' · '+r.name);bar.setAttribute('aria-valuemin','0');bar.setAttribute('aria-valuemax',String(r.required));bar.setAttribute('aria-valuenow',String(Math.min(r.progress,r.required)));
  var fill=node('span',null,bar);fill.style.width=Math.min(100,r.progress/r.required*100)+'%';
  var focus=api.rivalFocus(game);if(focus&&root.BotRoster){var familiar=root.BotRoster.get(game,focus.seat);node('p','Đối thủ quen mặt: '+familiar.name+' · Bạn '+focus.record.wins+'–'+focus.record.losses+' bot',card,'rival-focus');}
  node('small',r.top?'Đã đạt cấp cao nhất · tiếp tục tích điểm':r.progress+' / '+r.required+' điểm · còn '+r.remaining+' điểm lên cấp',card);
  if(game==='uno')button('Đấu hạng Uno',card,function(){if(root.openRankedUno)root.openRankedUno();});
  else {var link=node('a','Đấu hạng Cờ tỷ phú',card,'small rank-link');link.href='/typhu.html?ranked=1';}
 }
 function refresh(){
  if(!hub)return;var p=api.profile();hub.innerHTML='';
  var top=node('div',null,hub,'profile-top'),identity=node('div',null,top,'profile-identity'),avatar=api.equipped('avatar');
  node('span',avatar?avatar.icon:'✳',identity,'profile-avatar');var title=node('div',null,identity);node('h2','Hồ sơ của bạn',title);node('p',p.coins+' Xu Bàn Chơi',title,'wallet');
  var actions=node('div',null,top,'profile-actions');button('Shop',actions,function(){open('shop');});button('Kho đồ',actions,function(){open('inventory');});button('Thành tích',actions,function(){open('achievements');});button('Đối thủ',actions,function(){open('rivals');});
  var ranks=node('div',null,hub,'rank-cards');rankCard('uno','UNO',ranks);rankCard('typhu','CỜ TỶ PHÚ',ranks);
  node('p','Mỗi game có rank riêng: V → IV → III → II → I. Xu và vật phẩm dùng chung, chỉ thay đổi ngoại hình.',hub,'profile-note');
  apply();
 }
 function apply(){
  ['theme','card','frame','effect'].forEach(function(type){var item=api.equipped(type);document.body.setAttribute('data-'+type,item?item.id:'default');});
  var avatar=api.equipped('avatar'),human=document.querySelector('#player-seat .avatar');if(human)human.textContent=avatar?avatar.icon:'B';
 }
 function draw(message){
  if(!body)return;body.innerHTML='';var p=api.profile();
  node('h2',tab==='shop'?'Shop Bàn Chơi':tab==='inventory'?'Kho đồ':tab==='rivals'?'Đối thủ quen mặt':'Thành tích',body).id='profile-title';
  node('p','Ví: '+p.coins+' xu · Vật phẩm sở hữu vĩnh viễn, không tăng sức mạnh trong trận.',body,'profile-note');
  var tabs=node('div',null,body,'profile-tabs');['shop','inventory','achievements','rivals'].forEach(function(t){var b=button({shop:'Shop',inventory:'Kho đồ',achievements:'Thành tích',rivals:'Đối thủ'}[t],tabs,function(){tab=t;draw();});b.setAttribute('aria-pressed',String(t===tab));});
  var status=node('p',message||'',body,'shop-status');status.setAttribute('role','status');
  var grid=node('div',null,body,'shop-grid');
  if(tab==='rivals'){drawRivals(grid);}
  else if(tab==='achievements')api.achievements.forEach(function(item){
   var card=node('article',null,grid,'shop-card'),progress=Math.min(item.goal,p.counters[item.field]||0);
   node('span',p.claimed[item.id]?'✓':'◇',card,'shop-icon');node('h3',item.name,card);node('p',progress+' / '+item.goal,card);node('strong',p.claimed[item.id]?'Đã nhận '+item.reward+' xu':'Thưởng '+item.reward+' xu',card);
  });
  else {
   var shown=0;api.catalog.forEach(function(item){
    if(tab==='inventory'&&!p.owned[item.id])return;shown++;
    var card=node('article',null,grid,'shop-card '+item.id);node('span',item.icon,card,'shop-icon');node('small',types[item.type],card);node('h3',item.name,card);
    if(item.tier)node('p','Yêu cầu '+api.tiers[item.tier].name+' ở một game',card,'profile-note');
    if(p.owned[item.id]){var active=p.equipped[item.type]===item.id;var equip=button(active?'Đang dùng':'Trang bị',card,function(){var ok=api.equip(item.id);refresh();draw(ok?'Đã trang bị '+item.name+'.':'Không lưu được lựa chọn.');});equip.disabled=active;}
    else {var buy=button('Mua · '+item.price+' xu',card,function(){var result=api.buy(item.id);refresh();draw(result.ok?'Đã mua '+item.name+'. Mở Kho đồ hoặc bấm Trang bị để dùng.':result.error);});buy.disabled=p.coins<item.price||!!item.tier&&Math.max(api.currentRank('uno').tier,api.currentRank('typhu').tier)<item.tier;}
   });
   if(tab==='inventory'){
    if(!shown)node('p','Kho đồ còn trống. Hoàn thành ván và thành tích để nhận xu, rồi ghé Shop.',grid);
    var reset=node('div',null,body,'profile-tabs');Object.keys(types).forEach(function(type){if(p.equipped[type])button('Mặc định: '+types[type],reset,function(){api.equip('default',type);refresh();draw('Đã dùng ngoại hình mặc định.');});});
   }
  }
  node('p','Hồ sơ lưu trên trình duyệt này. Ván cũ không nhận thưởng hồi tố. Đấu hạng dùng thiết lập cố định; bot không được xem bài ẩn, xúc xắc hoặc thẻ sắp tới.',body,'profile-note');
 }
 function drawRivals(grid){
  if(!root.BotRoster)return;
  var filters=document.createElement('div');filters.className='rival-filters';body.insertBefore(filters,grid);
  var games=node('div',null,filters,'profile-tabs');['uno','typhu'].forEach(function(game){var control=button((game==='uno'?'Uno':'Cờ tỷ phú')+' · 50 bot',games,function(){rivalGame=game;draw();});control.setAttribute('aria-pressed',String(game===rivalGame));});
  var label=node('label','Tìm theo tên',filters);label.htmlFor='rival-search';var search=node('input',null,filters,'rival-search');search.id='rival-search';search.type='search';search.placeholder='Ví dụ: Mây, Minh Anh…';search.value=rivalQuery;
  var status=node('p','',filters,'profile-note');status.setAttribute('role','status');
  function renderCards(){
   grid.innerHTML='';var game=rivalGame,rank=api.currentRank(game),query=rivalQuery.toLocaleLowerCase();
   var matches=root.BotRoster.list(game).filter(function(bot){return bot.name.toLocaleLowerCase().indexOf(query)>=0;});
   status.textContent=matches.length+' / 50 bot · Ghép ngẫu nhiên mỗi trận, độ khó theo rank '+rank.name;
   matches.forEach(function(bot){
    var r=api.rival(game,bot.number),card=node('article',null,grid,'shop-card rival-card');
    var img=node('img',null,card,'rival-portrait');img.src=bot.avatar;img.alt='Chân dung '+bot.name;img.loading='lazy';
    node('small',game==='uno'?'UNO':'CỜ TỶ PHÚ',card);node('h3',bot.name,card);
    node('p','Đấu hạng của bạn: '+rank.name+' · Bot '+rank.levelLabel,card,'profile-note');
    node('p',r.met?'Gặp '+r.met+' ván · Bạn thắng '+r.wins+' · Bot thắng '+r.losses+(r.draws?' · Hòa '+r.draws:''):'Chưa gặp trong ván đã hoàn thành',card,'rival-score');
    if(r.met>=3)node('span','Đối thủ quen mặt',card,'rival-tag');
    node('p','“'+bot.opening+'”',card,'rival-quote');
   });
   if(!matches.length)node('p','Chưa tìm thấy bot phù hợp.',grid);
  }
  search.oninput=function(){rivalQuery=this.value;renderCards();};renderCards();
  node('p','Bạn vô địch: thắng đối đầu các bot; bot nào vô địch: tính thua với bot đó. Các bot khác chỉ tăng số lần cùng bàn. Mỗi bot giữ nguyên định danh và phong cách khi đổi vị trí hoặc tải lại ván. Không có bot cố định mạnh hơn rank của bạn.',body,'profile-note');
 }
 function open(which){if(!overlay)return;tab=which;returnFocus=document.activeElement;draw();overlay.hidden=false;document.getElementById('profile-close').focus();}
 function close(){if(!overlay)return;overlay.hidden=true;if(returnFocus&&returnFocus.focus)returnFocus.focus();}
 function receipt(parent,r){if(!r)return;var box=node('section',null,parent,'reward-receipt');node('strong','+'+r.coins+' xu'+(r.ranked?' · '+(r.delta>=0?'+':'')+r.delta+' điểm hạng':''),box);if(r.unlocked&&r.unlocked.length)node('p','Thành tích: '+r.unlocked.join(' · '),box);}
 if(overlay){document.getElementById('profile-close').onclick=close;overlay.onclick=function(e){if(e.target===overlay)close();};document.addEventListener('keydown',function(e){
  if(overlay.hidden)return;if(e.key==='Escape'||e.keyCode===27){close();e.preventDefault();}
  if(e.key==='Tab'||e.keyCode===9){var list=overlay.querySelectorAll('button:not(:disabled),a[href]');var first=list[0],last=list[list.length-1];if(e.shiftKey&&document.activeElement===first){last.focus();e.preventDefault();}else if(!e.shiftKey&&document.activeElement===last){first.focus();e.preventDefault();}}
 });}
 root.ProfileUI={refresh:refresh,apply:apply,receipt:receipt};refresh();apply();
 if(root.addEventListener)root.addEventListener('storage',refresh);
}(window));

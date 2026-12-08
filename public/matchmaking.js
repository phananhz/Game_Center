(function(root){
 'use strict';
 var active=null;
 function node(tag,text,parent,cls){var n=document.createElement(tag);if(text!==null)n.textContent=text;if(cls)n.className=cls;if(parent)parent.appendChild(n);return n;}
 function start(game,ready){
  if(active||typeof ready!=='function')return false;
  var lineup=root.BotRoster?root.BotRoster.pick(game,game==='uno'?2:3):null;
  var rank=root.GameStats.nextRank(game),focus=document.activeElement,oldOverflow=document.body.style.overflow,oldRootOverflow=document.documentElement?document.documentElement.style.overflow:'';
  var layer=node('div',null,document.body,'overlay matchmaking'),panel=node('section',null,layer,'match-panel');
  layer.id='matchmaking';layer.setAttribute('data-rank-tier',String(rank.tier));panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-labelledby','match-title');
  var atmosphere=node('div',null,panel,'match-atmosphere');atmosphere.setAttribute('aria-hidden','true');for(var spark=0;spark<16;spark++){var mote=node('i',null,atmosphere);mote.style.left=((spark*37)%100)+'%';mote.style.top=((spark*19)%100)+'%';mote.style.animationDelay=(spark*.17)+'s';}
  node('span','ĐẤU HẠNG · '+(game==='uno'?'UNO':'CỜ TỶ PHÚ'),panel,'eyebrow');
  var emblem=node('div',String(['◇','◈','✦','❖','◆','♛'][rank.tier]),panel,'match-emblem');emblem.setAttribute('aria-hidden','true');
  node('h2',rank.name,panel).id='match-title';node('p',rank.points+' điểm · Bot '+rank.levelLabel,panel,'match-rank');
  var status=node('p','Đang chọn đối thủ phù hợp với rank…',panel,'match-status');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
  var versus=node('div',null,panel,'match-versus'),human=node('div',null,versus,'match-human');
  var avatar=root.GameStats.equipped?root.GameStats.equipped('avatar'):null,frame=root.GameStats.equipped?root.GameStats.equipped('frame'):null;
  var portrait=node('div',null,human,'match-player-portrait'+(frame?' equipped-frame':''));
  if(avatar)node('span',avatar.icon,portrait,'match-shop-avatar');else {var photo=node('img',null,portrait);photo.src='/avatars/p0.svg';photo.alt='Avatar của bạn';}
  var nameField=document.getElementById('player-name');node('strong',game==='typhu'&&nameField&&nameField.value?nameField.value:'Bạn',human);
  node('small',rank.name,human);node('span','VS',versus,'match-vs');
  var seats=node('div',null,versus,'match-seats'),names=lineup?lineup.map(function(n){return root.BotRoster.get(game,n).name;}):game==='uno'?['Mây','Nắng']:['Minh Anh','Hoàng Nam','Thu Hà'],cards=[];
  names.forEach(function(name,i){var card=node('div',null,seats,'match-seat');card.style.animationDelay=(i*.15)+'s';var face=node('div',null,card,'match-face');
   var photo=node('img',null,face);photo.src=lineup?root.BotRoster.get(game,lineup[i]).avatar:'/avatars/p'+(i+1)+'.svg';photo.alt='Avatar bot';node('span','?',face,'match-search-mark');
   node('strong','Đang tìm bot…',card);var persona=root.BotRoster?root.BotRoster.get(game,lineup?lineup[i]:i+1):null;node('small','BOT · '+rank.levelLabel,card);cards.push(card);
  });
  var track=node('div',null,panel,'match-track'),fill=node('span',null,track);
  node('p','Đối thủ là bot. '+(game==='typhu'?'Bản đồ bốc ngẫu nhiên khi vào bàn. ':'')+'Không xem trước chia bài, xúc xắc hoặc thẻ.',panel,'match-note');
  var cancel=node('button','Hủy ghép bàn',panel,'small match-cancel');cancel.type='button';
  var token={timers:[],layer:layer,cancel:null};active=token;document.body.style.overflow='hidden';if(document.documentElement)document.documentElement.style.overflow='hidden';
  function finish(){
   token.timers.forEach(function(t){clearTimeout(t);});if(layer.parentNode)layer.parentNode.removeChild(layer);
   document.body.style.overflow=oldOverflow||'';if(document.documentElement)document.documentElement.style.overflow=oldRootOverflow||'';active=null;if(focus&&focus.focus)focus.focus();
  }
  function stop(){if(active!==token)return;finish();}
  token.cancel=stop;cancel.onclick=stop;cancel.focus();
  function later(fn,ms){token.timers.push(setTimeout(function(){if(active===token)fn();},ms));}
  var reduced=root.LegacyMobile===true||!!(root.matchMedia&&root.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var motion=document.getElementById(game==='uno'?'reduce-motion':'motion');if(motion&&motion.checked)reduced=true;
  if(reduced)layer.className+=' match-reduced';
  later(function(){cards.forEach(function(card,i){card.className+=' found';card.children[1].textContent=names[i];if(root.GameStats.rival){var rival=root.GameStats.rival(game,lineup?lineup[i]:i+1);if(rival.met){var score=node('span','Bạn '+rival.wins+'–'+rival.losses+' bot',card,'match-rival-score');score.title='Kết quả vô địch trong các ván đã gặp nhau';}}});fill.style.width='65%';status.textContent='Đã tìm đủ '+names.length+' bot · Cùng luật, cùng vốn, không có ưu đãi.';},reduced?100:900);
  later(function(){layer.className+=' match-ready';fill.style.width='100%';status.textContent='Bàn đã sẵn sàng · Đang vào trận!';},reduced?300:2200);
  later(function(){finish();ready(lineup);},reduced?500:3400);return true;
 }
 function cancel(){if(active)active.cancel();}
 document.addEventListener('keydown',function(e){if(!active)return;if(e.stopImmediatePropagation&&(e.key==='Escape'||e.keyCode===27||e.key==='Tab'||e.keyCode===9))e.stopImmediatePropagation();if(e.key==='Escape'||e.keyCode===27){e.preventDefault();cancel();}else if(e.key==='Tab'||e.keyCode===9){e.preventDefault();}});
 document.addEventListener('visibilitychange',function(){if(document.hidden)cancel();});
 if(root.addEventListener)root.addEventListener('pagehide',cancel);root.RankedMatchmaking={start:start,cancel:cancel};
}(window));

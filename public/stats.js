(function(root){
 'use strict';
 var key='banchoi.totals.v1',memory=null;
 function read(name){try{return JSON.parse(localStorage.getItem(name));}catch(ignore){return null;}}
 function count(n){return typeof n==='number'&&isFinite(n)&&n>=0?Math.floor(n):0;}
 function valid(s){return s&&typeof s.played==='number'&&typeof s.wins==='number'&&s.recorded&&typeof s.recorded==='object';}
 function write(s){memory=s;try{localStorage.setItem(key,JSON.stringify(s));return true;}catch(ignore){return false;}}
 function snapshot(){
  var saved=read(key);if(valid(saved)){memory=saved;return saved;}if(memory)return memory;
  var uno=read('banchoi.stats.v1')||{},ty=read('banchoi.typhu.stats')||{};
  var s={played:count(uno.played)+count(ty.played),wins:count(uno.wins)+count(ty.wins),
   streak:0,bestStreak:Math.max(count(uno.bestStreak),count(ty.bestStreak)),recorded:{}};
  // Older per-game totals have no reliable shared chronology. Preserve their totals
  // and best streak; start the combined current streak with the next completed game.
  function importIds(ids,game){if(ids&&typeof ids==='object')Object.keys(ids).forEach(function(id){if(ids[id])s.recorded[game+':'+id]=true;});}
  importIds(uno.recorded,'uno');importIds(ty.ids,'typhu');write(s);return s;
 }
 function record(game,id,won,match){
  if(!id||(game!=='uno'&&game!=='typhu'))return false;
  var s=snapshot(),token=game+':'+id;
  if(Object.prototype.hasOwnProperty.call(s.recorded,token))return false;
  s.recorded[token]=true;s.played++;if(won){s.wins++;s.streak=count(s.streak)+1;s.bestStreak=Math.max(count(s.bestStreak),s.streak);}else s.streak=0;
  if(match){award(s,game,match,won);recordRivals(s,game,match);}
  write(s);return true;
 }

 // Bronze and Silver share novice decisions; strategic planning starts at Gold.
 var tiers=[{name:'Đồng',step:100,level:'easy'},{name:'Bạc',step:120,level:'easy'},{name:'Vàng',step:150,level:'hard'},
  {name:'Bạch Kim',step:200,level:'expert'},{name:'Kim Cương',step:250,level:'extreme'},{name:'Cao Thủ',step:300,level:'master'}];
 var catalog=[
  {id:'avatar-cat',type:'avatar',name:'Mèo tài phiệt',icon:'🐱',price:120},
  {id:'avatar-fox',type:'avatar',name:'Cáo thương nhân',icon:'🦊',price:220},
  {id:'avatar-robot',type:'avatar',name:'Robot chiến thuật',icon:'🤖',price:300},
  {id:'piece-star',type:'piece',name:'Ngôi sao',icon:'★',price:150},
  {id:'piece-crown',type:'piece',name:'Vương miện',icon:'♛',price:300},
  {id:'piece-dragon',type:'piece',name:'Rồng Cao Thủ',icon:'🐉',price:600,tier:4},
  {id:'card-neon',type:'card',name:'Bài Neon',icon:'✦',price:180},
  {id:'card-galaxy',type:'card',name:'Bài Ngân hà',icon:'✧',price:350},
  {id:'theme-ocean',type:'theme',name:'Bàn Đại dương',icon:'≈',price:250},
  {id:'theme-royal',type:'theme',name:'Bàn Hoàng gia',icon:'♜',price:500,tier:2},
  {id:'frame-gold',type:'frame',name:'Khung Ánh vàng',icon:'◇',price:200},
  {id:'effect-stars',type:'effect',name:'Mưa sao chiến thắng',icon:'🌟',price:300}
 ];
 var achievements=[
  {id:'first',name:'Chiến thắng đầu tiên',field:'wins',goal:1,reward:50},
  {id:'play10',name:'Khởi động',field:'plays',goal:10,reward:80},
  {id:'play50',name:'Người chơi bền bỉ',field:'plays',goal:50,reward:200},
  {id:'win5',name:'Đang vào phom',field:'wins',goal:5,reward:100},
  {id:'win20',name:'Chuyên gia chiến thắng',field:'wins',goal:20,reward:250},
  {id:'streak3',name:'Hat-trick',field:'bestStreak',goal:3,reward:100},
  {id:'uno',name:'Tay bài bản lĩnh',field:'unoWins',goal:1,reward:60},
  {id:'typhu',name:'Nhà đầu tư',field:'typhuWins',goal:1,reward:80},
  {id:'group',name:'Gom đủ sắc màu',field:'groups',goal:1,reward:60},
  {id:'builder',name:'Nhà kiến thiết',field:'buildings',goal:5,reward:100},
  {id:'comeback',name:'Lội ngược dòng',field:'comebacks',goal:1,reward:150},
  {id:'extreme',name:'Kẻ thách thức',field:'extremeWins',goal:1,reward:300}
 ];
 function profile(data){
  if(!data.profile)data.profile={};var p=data.profile;
  if(!p.ratings)p.ratings={uno:0,typhu:0};p.ratings.uno=count(p.ratings.uno);p.ratings.typhu=count(p.ratings.typhu);
  p.coins=count(p.coins);if(!p.owned)p.owned={};if(!p.equipped)p.equipped={};if(!p.claimed)p.claimed={};if(!p.counters)p.counters={};if(!p.active)p.active={};if(!p.rivals)p.rivals={};return p;
 }
 function rank(points){
  points=count(points);var start=0,t=0;
  for(;t<tiers.length-1;t++){if(points<start+tiers[t].step*5)break;start+=tiers[t].step*5;}
  var division=Math.min(4,Math.floor((points-start)/tiers[t].step)),base=start+division*tiers[t].step;
  var top=t===tiers.length-1&&division===4;
  return {tier:t,division:division,name:tiers[t].name+' '+['V','IV','III','II','I'][division],points:points,
   progress:points-base,required:tiers[t].step,remaining:top?0:Math.max(0,base+tiers[t].step-points),level:tiers[t].level,levelLabel:['Dễ','Vừa','Khó','Tinh anh','Cực hạn','Bậc thầy'][t],top:top};
 }
 function currentRank(game){return rank(profile(snapshot()).ratings[game]);}
 function nextRank(game){var p=profile(snapshot()),old=p.active[game],penalty=old&&old.ranked?Math.min(p.ratings[game],8+rank(old.rating).tier*4):0;return rank(p.ratings[game]-penalty);}
 function signature(game,s){return JSON.stringify(game==='uno'?{players:s.hands.length,difficulty:s.difficulty,series:!!s.series,classic:s.classic,botIds:s.botIds||null,strength:s.aiStrength||0}:
  {players:s.players.length,difficulty:s.difficulty,botIds:s.botIds||null,levels:s.players.map(function(p){return p.difficulty||s.difficulty;}),map:s.mapId,mode:s.mode,rules:s.rules,strength:s.aiStrength||0,initialCash:s.initialCash,goCash:s.goCash});}
 function id(game){return game+'-'+Date.now()+'-'+(++serial);}
 var serial=0;
 function begin(game,s,ranked){
  if(['uno','typhu'].indexOf(game)<0)return false;
  var seats=game==='uno'?s.hands.length:s.players.length;if(s.botIds&&(!Array.isArray(s.botIds)||s.botIds.length!==seats||s.botIds[0]!==0||!s.botIds.slice(1).every(function(n,i,a){return typeof n==='number'&&n%1===0&&n>=1&&n<=50&&a.indexOf(n)===i;})))return false;
  var data=snapshot(),p=profile(data),old=p.active[game],penalty=0;
  if(ranked){var expected=nextRank(game);if(s.difficulty!==expected.level||s.winner!==null)return false;
   if(game==='uno'){if(s.hands.length!==3||!s.classic||s.series||s.moves!==0)return false;}
   else {var map=root.TyPhu&&root.TyPhu.maps.filter(function(m){return m.id===s.mapId;})[0];if(!map||s.players.length!==4||s.mode!=='standard'||s.initialCash!==map.cash||s.goCash!==200||!s.rules||s.rules.parking||s.rules.goBonus||s.rules.escalatingRent||s.players.some(function(player){return player.cash!==map.cash||player.out||(player.difficulty||s.difficulty)!==expected.level;}))return false;}
  }
  if(old&&old.ranked&&!Object.prototype.hasOwnProperty.call(data.recorded,game+':'+old.id)){
   penalty=Math.min(p.ratings[game],8+rank(old.rating).tier*4);p.ratings[game]-=penalty;
   data.recorded[game+':'+old.id]=true;
  }
  s.id=id(game);s.ranked=!!ranked;s.rankAtStart=rank(p.ratings[game]).name;s.aiStrength=ranked?rank(p.ratings[game]).division:0;
  p.active[game]={id:s.id,ranked:!!ranked,rating:p.ratings[game],level:s.difficulty,signature:signature(game,s)};
  write(data);return {penalty:penalty};
 }
 function observe(game,s){
  if(game!=='typhu'||!s)return;
  if(!s.personalMilestones)s.personalMilestones={};var f=s.personalMilestones;
  if(s.phase==='debt'&&s.debt&&s.debt.player===0)f.debt=true;
  var own=s.board.filter(function(t){return t.owner===0;}),colors={};
  own.forEach(function(t){if(t.group>=0)colors[t.group]=(colors[t.group]||0)+1;});
  var complete=0;Object.keys(colors).forEach(function(g){if(s.board.filter(function(t){return String(t.group)===g;}).every(function(t){return t.owner===0;}))complete++;});
  f.groups=Math.max(f.groups||0,complete);f.buildings=Math.max(f.buildings||0,own.reduce(function(n,t){return n+t.level;},0));
 }
 function award(data,game,s,won){
  var p=profile(data),ticket=p.active[game],token=game+':'+s.id;
  if(!ticket||ticket.id!==s.id||ticket.signature!==signature(game,s))return;
  delete p.active[game];
  var coins=20+(won?30:0)+(won?(ticket.level==='master'||ticket.level==='extreme'?30:ticket.level==='expert'||ticket.level==='hard'?15:0):0);
  var delta=0;if(ticket.ranked){var tier=rank(ticket.rating).tier;delta=won?35+tier*5:-(8+tier*4);delta=Math.max(-p.ratings[game],delta);p.ratings[game]+=delta;}
  var c=p.counters;c.plays=count(c.plays)+1;c.wins=count(c.wins)+(won?1:0);c.streak=won?count(c.streak)+1:0;c.bestStreak=Math.max(count(c.bestStreak),c.streak);
  c[game+'Wins']=count(c[game+'Wins'])+(won?1:0);var flags=s.personalMilestones||{};
  c.groups=Math.max(count(c.groups),count(flags.groups));c.buildings=Math.max(count(c.buildings),count(flags.buildings));
  if(won&&flags.debt)c.comebacks=count(c.comebacks)+1;
  if(won&&ticket.ranked&&(ticket.level==='extreme'||ticket.level==='master'))c.extremeWins=count(c.extremeWins)+1;
  var unlocked=[];achievements.forEach(function(item){if(!p.claimed[item.id]&&count(c[item.field])>=item.goal){p.claimed[item.id]=true;coins+=item.reward;unlocked.push(item.name);}});
  p.coins+=coins;data.recorded[token]={coins:coins,delta:delta,ranked:ticket.ranked,unlocked:unlocked};
 }
 function settle(game,s){
  if(!s||typeof s.winner!=='number'||s.winner<0||s.winner%1)return null;
  observe(game,s);var won=s.winner===0||!!(s.winners&&s.winners.indexOf(0)>=0);record(game,s.id,won,s);
  var receipt=snapshot().recorded[game+':'+s.id];return typeof receipt==='object'?receipt:null;
 }
 function recordRivals(data,game,s){
  var total=game==='uno'?s.hands&&s.hands.length:s.players&&s.players.length;
  if(!total||s.winner<0||s.winner>=total)return;
  var p=profile(data),winners=Array.isArray(s.winners)?s.winners:[s.winner],human=winners.indexOf(0)>=0;
  for(var seat=1;seat<total;seat++){
   var number=s.botIds?s.botIds[seat]:seat;if(typeof number!=='number'||number%1||number<1||number>50)continue;var id=game+'-'+number,r=p.rivals[id]||{met:0,wins:0,losses:0,draws:0},bot=winners.indexOf(seat)>=0;
   r.met=count(r.met)+1;r.wins=count(r.wins)+(human&&!bot?1:0);r.losses=count(r.losses)+(!human&&bot?1:0);r.draws=count(r.draws)+(human&&bot?1:0);
   p.rivals[id]=r;
  }
 }
 function rival(game,seat){
  var r=profile(snapshot()).rivals[game+'-'+seat]||{};
  return {met:count(r.met),wins:count(r.wins),losses:count(r.losses),draws:count(r.draws)};
 }
 function rivalFocus(game){
  var records=profile(snapshot()).rivals,best=null;for(var seat=1;seat<=50;seat++){var value=records[game+'-'+seat]||{},r={met:count(value.met),wins:count(value.wins),losses:count(value.losses),draws:count(value.draws)};if(r.met>=3&&(!best||r.met>best.record.met))best={seat:seat,record:r};}return best;
 }
 function find(itemId){return catalog.filter(function(i){return i.id===itemId;})[0];}
 function buy(itemId){
  var item=find(itemId),data=snapshot(),backup=JSON.parse(JSON.stringify(data)),p=profile(data);if(!item)return {ok:false,error:'Vật phẩm không tồn tại.'};
  if(p.owned[item.id])return {ok:false,error:'Bạn đã sở hữu vật phẩm này.'};
  if(item.tier&&Math.max(rank(p.ratings.uno).tier,rank(p.ratings.typhu).tier)<item.tier)return {ok:false,error:'Cần đạt '+tiers[item.tier].name+' ở ít nhất một game.'};
  if(p.coins<item.price)return {ok:false,error:'Bạn chưa đủ xu.'};
  p.coins-=item.price;p.owned[item.id]=true;if(!write(data)){memory=backup;return {ok:false,error:'Trình duyệt không cho lưu. Chưa thể xác nhận giao dịch.'};}return {ok:true};
 }
 function equip(itemId,type){
  var data=snapshot(),backup=JSON.parse(JSON.stringify(data)),p=profile(data),item=find(itemId);
  if(itemId==='default'){if(['avatar','piece','card','theme','frame','effect'].indexOf(type)<0)return false;delete p.equipped[type];}
  else {if(!item||!p.owned[item.id])return false;p.equipped[item.type]=item.id;}
  var ok=write(data);if(!ok)memory=backup;return ok;
 }
 function equipped(type){var p=profile(snapshot()),item=find(p.equipped[type]);return item&&p.owned[item.id]?item:null;}
 snapshot();root.GameStats={snapshot:snapshot,record:record,rank:rank,currentRank:currentRank,nextRank:nextRank,profile:function(){return profile(snapshot());},
  rival:rival,rivalFocus:rivalFocus,tiers:tiers,catalog:catalog,achievements:achievements,begin:begin,observe:observe,settle:settle,buy:buy,equip:equip,equipped:equipped};
}(window));

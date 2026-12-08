(function(root){'use strict';
var roster=typeof module!=='undefined'&&module.exports?require('./bots'):root.BotRoster;
var names=['Xuất phát','Hà Giang','Vận may','Cao Bằng','Thuế','Ga Bắc','Lào Cai','Cơ hội','Điện Biên','Sơn La','Nhà tù','Hạ Long','Điện lực','Hải Phòng','Ninh Bình','Ga Đông','Thanh Hóa','Vận may','Nghệ An','Hà Tĩnh','Đỗ xe','Huế','Cơ hội','Đà Nẵng','Hội An','Ga Trung','Quy Nhơn','Nha Trang','Cấp nước','Đà Lạt','Vào tù','Phan Thiết','Vũng Tàu','Vận may','Cần Thơ','Ga Nam','Cơ hội','Phú Quốc','Thuế cao cấp','Sài Gòn'];
var groups=[[1,3],[6,8,9],[11,13,14],[16,18,19],[21,23,24],[26,27,29],[31,32,34],[37,39]];
var regions=[
 'Đồng Văn|Mèo Vạc|Quản Bạ|Yên Minh|Mù Cang Chải|Sa Pa|Bắc Hà|Y Tý|Bát Xát|Si Ma Cai|Mộc Châu|Mai Châu|Tà Xùa|Bắc Yên|Pha Đin|Mường Lay|Sìn Hồ|Phong Thổ|Than Uyên|Tam Đường|Trạm Tấu|Nghĩa Lộ',
 'Hồ Gươm|Hồ Tây|Ba Đình|Bát Tràng|Đường Lâm|Sóc Sơn|Tam Đảo|Tây Thiên|Tràng An|Tam Cốc|Vân Long|Bái Đính|Cúc Phương|Đồ Sơn|Cát Bà|Lan Hạ|Tuần Châu|Bãi Cháy|Vân Đồn|Cô Tô|Yên Tử|Móng Cái',
 'Sầm Sơn|Hải Tiến|Cửa Lò|Cửa Hội|Thiên Cầm|Kỳ Ninh|Nhật Lệ|Đá Nhảy|Phong Nha|Bảo Ninh|Cửa Tùng|Cửa Việt|Cồn Cỏ|Lăng Cô|Thuận An|Mỹ Khê|Sơn Trà|Non Nước|Cửa Đại|Cù Lao Chàm|Sa Huỳnh|Lý Sơn',
 'Quy Nhơn|Kỳ Co|Eo Gió|Ghềnh Ráng|Sông Cầu|Vũng Rô|Tuy Hòa|Đại Lãnh|Dốc Lết|Nha Trang|Hòn Mun|Cam Ranh|Bình Ba|Bình Hưng|Vĩnh Hy|Ninh Chữ|Mũi Dinh|Cà Ná|Cổ Thạch|Mũi Né|Kê Gà|Phú Quý',
 'Buôn Ma Thuột|Buôn Đôn|Hồ Lắk|Dray Nur|Krông Nô|Tà Đùng|Gia Nghĩa|Đắk Mil|Pleiku|Biển Hồ|Chư Đăng Ya|Măng Đen|Kon Tum|Ngọc Hồi|Đà Lạt|Langbiang|Hồ Tuyền Lâm|Trại Mát|Cầu Đất|Di Linh|Bảo Lộc|Dambri',
 'Bến Ninh Kiều|Cái Răng|Phong Điền|Vị Thanh|Ngã Bảy|Sóc Trăng|Bạc Liêu|Gành Hào|Cà Mau|Đất Mũi|U Minh|Rạch Giá|Hà Tiên|Châu Đốc|Núi Sam|Trà Sư|Long Xuyên|Sa Đéc|Cao Lãnh|Vĩnh Long|Cái Bè|Mỹ Tho',
 'Bến Thành|Bình Tây|Chợ Lớn|Bến Bạch Đằng|Thảo Điền|Cần Giờ|Củ Chi|Thủ Dầu Một|Lái Thiêu|Dĩ An|Biên Hòa|Bửu Long|Trị An|Cát Tiên|Long Khánh|Hồ Tràm|Hồ Cốc|Long Hải|Bãi Trước|Bãi Sau|Côn Đảo|Bến Đầm',
 'Bãi Sao|Bãi Khem|Gành Dầu|Cửa Cạn|Ông Lang|Dương Đông|Hàm Ninh|An Thới|Hòn Thơm|Hòn Móng Tay|Hòn Mây Rút|Hòn Gầm Ghì|Rạch Vẹm|Bãi Dài|Hòn Sơn|Nam Du|Hòn Ngang|Hòn Mấu|Hải Tặc|Hòn Nghệ|Thổ Chu|Hòn Tre',
 'Hoàn Kiếm|Tràng Tiền|Phố Huế|Kim Mã|Trúc Bạch|Quảng An|Cầu Giấy|Mỹ Đình|Văn Quán|Văn Giang|Thủy Nguyên|Lạch Tray|Bạch Đằng|Hòn Gai|Bãi Cháy|Sơn Trà|An Thượng|Cẩm Châu|Bến Nghé|Tân Định|Phú Mỹ Hưng|Thủ Thiêm'
];
var maps=[
 {id:'vietnam',name:'Một vòng Việt Nam',price:1,reward:1,penalty:1,cash:1500},
 {id:'highlands',name:'Đường núi Tây Bắc',price:.6,reward:1.2,penalty:1.15,cash:1100},
 {id:'north',name:'Di sản miền Bắc',price:.85,reward:1.3,penalty:1.3,cash:1350},
 {id:'central',name:'Ven biển miền Trung',price:1.1,reward:1.4,penalty:1.5,cash:1650},
 {id:'south-coast',name:'Vịnh biển Nam Trung Bộ',price:1.3,reward:1.55,penalty:1.6,cash:1900},
 {id:'plateau',name:'Cao nguyên xanh',price:.75,reward:1.45,penalty:1.25,cash:1250},
 {id:'delta',name:'Chợ nổi miền Tây',price:.7,reward:1.5,penalty:1.2,cash:1200},
 {id:'southeast',name:'Đông Nam Bộ',price:1.5,reward:1.6,penalty:1.75,cash:2100},
 {id:'islands',name:'Đảo ngọc',price:1.75,reward:1.9,penalty:1.85,cash:2400},
 {id:'metro',name:'Đại đô thị',price:2.1,reward:2.2,penalty:2.15,cash:2800}
];
function mapConfig(id){return maps.filter(function(map){return map.id===id;})[0]||maps[0];}
var mapRules={
 highlands:{build:.8,featured:['back','go'],text:'Xây nhà rẻ hơn 20%, đầu bộ thẻ ưu tiên các chuyến đi và lùi ô.'},
 north:{empty:1.25,featured:['go'],text:'Đất chưa có công trình thu thêm 25% tiền thuê, đầu bộ thẻ ưu tiên chuyến đi.'},
 central:{house:1.2,featured:['repairs','go'],text:'Đất có công trình thu thêm 20% tiền thuê, đầu bộ thẻ ưu tiên chuyến đi và bảo trì.'},
 'south-coast':{house:1.3,build:1.1,featured:['go','utility'],text:'Công trình tăng 30% tiền thuê nhưng xây đắt hơn 10%, đầu bộ thẻ ưu tiên di chuyển.'},
 plateau:{build:.9,repairs:.7,featured:['holdings','repairs'],text:'Xây rẻ hơn 10%, giảm 30% phí bảo trì sau hệ số bản đồ.'},
 delta:{rail:1.35,featured:['collect-each','pay-each','rail'],text:'Nhà ga tăng 35% tiền thuê, đầu bộ thẻ ưu tiên đi ga và thu hoặc trả tiền theo người.'},
 southeast:{utility:1.4,featured:['utility','holdings'],text:'Điện và nước tăng 40% tiền thuê, đầu bộ thẻ ưu tiên dịch vụ và sự kiện theo tài sản.'},
 islands:{empty:.85,house:1.35,featured:['go','cash'],text:'Đất trống giảm 15% tiền thuê, đất có công trình tăng 35%.'},
 metro:{build:1.25,repairs:1.5,featured:['repairs','holdings'],text:'Xây đắt hơn 25%, phí bảo trì tăng thêm 50% sau hệ số bản đồ.'}
};
function rulesForMap(id){return mapRules[id]||{};}
function buildCost(s,tile){
 return Math.round(50*(1+Math.floor(tile.group/2))*(rulesForMap(s.mapId).build||1));
}
function mapRentFactor(s,tile,level){
 var rules=rulesForMap(s.mapId);
 return (tile.type==='land'?rules[level?'house':'empty']:rules[tile.type])||1;
}
function marketInfo(s){
 var m=s.market,round=s.round||1;if(!m||round<m.startRound-1||round>=m.endRound)return null;
 var names=m.kind==='rent'?groups[m.group].map(function(id){return s.board[id].name;}).join(' / '):'';
 return {kind:m.kind,group:m.group,active:round>=m.startRound,startRound:m.startRound,endRound:m.endRound,
  text:(round<m.startRound?'Sắp tới từ vòng '+m.startRound:'Đang diễn ra')+' · '+(m.kind==='rent'?'Du lịch bùng nổ: '+names+' tăng thuê 25%':'Vật liệu giảm giá: xây nhà / khách sạn giảm 20%')+' · hết vòng '+(m.endRound-1)};
}
function syncMarket(s){
 if(s.winner!==null)return;
 var round=s.round||1;
 if(!s.market||round>=s.market.endRound){
  var start=Math.ceil((round+1)/4)*4;
  s.market={kind:(start/4)%2?'rent':'build',group:((s.rng>>>0)+start/4)%8,startRound:start,endRound:start+2};
 }
 var m=s.market;
 if(round>=m.startRound-1&&!m.announced){m.announced=true;log(s,'Thị trường · '+marketInfo(s).text);}
 if(round>=m.startRound&&!m.started){m.started=true;log(s,'Thị trường · '+marketInfo(s).text);}
}
function marketRentFactor(s,tile){var m=marketInfo(s);return m&&m.active&&m.kind==='rent'&&tile.type==='land'&&tile.group===m.group?1.25:1;}
function purchaseBuildCost(s,tile){var m=marketInfo(s);return Math.round(buildCost(s,tile)*(m&&m.active&&m.kind==='build'?.8:1));}
// Once the board fills, selling back to the bank cannot reset the pressure clock.
function saturationInfo(s){
 var d=s.saturation,round=s.round||1;
 if(!d||['standard','infinite'].indexOf(s.mode)<0)return null;
 var waiting=round<d.startRound,alive=s.players.filter(function(p){return !p.out;}).length;
 var survival=!!d.survivalStarted||!waiting&&alive===d.alive&&round>=d.stableRound+8;
 return {waiting:waiting,startRound:d.startRound,factor:waiting?1:1.5+Math.floor((round-d.startRound)/3)*.5,
  survival:survival,survivalRound:d.stableRound+8};
}
function syncSaturation(s){
 if(s.winner!==null||['standard','infinite'].indexOf(s.mode)<0)return;
 var round=s.round||1,alive=s.players.filter(function(p){return !p.out;}).length;
 if(!s.saturation){
  if(alive<=3||!s.board.every(function(t){return ['land','rail','utility'].indexOf(t.type)<0||t.owner!==null;}))return;
  s.saturation={startRound:round+2,stableRound:round+2,alive:alive};
  log(s,'Thị trường bão hòa: toàn bộ tài sản đã có chủ. Tăng thuê từ vòng '+(round+2)+'.');
 }
 var d=s.saturation;
 if(alive!==d.alive){d.alive=alive;d.stableRound=Math.max(round,d.startRound);d.survivalAnnounced=false;}
 var info=saturationInfo(s);
 if(!info.waiting&&!d.started){d.started=true;log(s,'Bão hòa bắt đầu: tiền thuê tăng thêm ×0,5 mỗi 3 vòng, không giới hạn trần. Thưởng Xuất phát giữ nguyên.');}
 if(info.survival&&!d.survivalAnnounced){d.survivalStarted=true;d.survivalAnnounced=true;log(s,'Sinh tồn: 8 vòng không ai phá sản. Thuế 8% / 12% tiền mặt, thẻ phạt và bảo trì ×2; tiền nộp ngân hàng không vào quỹ đỗ xe.');}
}
function pressureStage(s){var stage=showdownStage(s),sat=saturationInfo(s);return stage||(sat&&sat.survival?3:0);}
// Persist the escalation clock so restoring a game never resets the pressure.
function showdownInfo(s){
 var d=s.showdown,round=s.round||1;
 if(!d)return null;
 var waiting=round<d.startRound;
 return {players:d.players,waiting:waiting,startRound:d.startRound,
  factor:waiting?(d.previousFactor||1):d.base+Math.floor((round-d.startRound)/(d.players===2?2:3))*(d.players===2?1:.5),
  activePlayers:waiting?(d.previousPlayers||0):d.players};
}
function syncShowdown(s){
 if(s.winner!==null)return;
 var alive=s.players.filter(function(p){return !p.out;}).length;
 if(alive<2||alive>3||s.showdown&&s.showdown.players===alive)return;
 var previous=showdownInfo(s),sat=saturationInfo(s),floor=sat?sat.factor:1,round=s.round||1;
 var initial=!s.showdown&&s.players.length<=3&&round<=5;
 s.showdown={players:alive,startRound:initial?6:round+2,base:Math.max(alive===2?3:2,Math.max(previous?previous.factor:1,floor)),
  previousFactor:Math.max(previous?previous.factor:1,floor),previousPlayers:previous?previous.activePlayers:0};
 log(s,'Quyết chiến '+alive+' người: áp dụng từ vòng '+s.showdown.startRound+'.');
}
function showdownStage(s){var info=showdownInfo(s);return info?info.activePlayers:0;}
function goReward(s){var stage=showdownStage(s);return Math.floor((typeof s.goCash==='number'?s.goCash:200)*(stage===2?125:stage===3?115:100)/100);}
function eventAmount(s,amount){var map=mapConfig(s.mapId);return Math.round(amount*(amount<0?map.penalty*(pressureStage(s)===2?3:pressureStage(s)===3?2:1):map.reward));}
function taxAmount(s,tile,player){var stage=pressureStage(s),base=Math.round((tile.id===4?200:100)*mapConfig(s.mapId).penalty);if(!stage)return base;var rate=stage===2?(tile.id===4?.12:.18):(tile.id===4?.08:.12);return Math.max(base,Math.ceil(s.players[typeof player==='number'?player:s.turn].cash*rate));}
function board(map){var region=maps.indexOf(map)-1,locations=region<0?null:regions[region].split('|'),landIndex=0;return names.map(function(n,i){var g=-1;groups.forEach(function(a,j){if(a.indexOf(i)>=0)g=j;});var type=g>=0?'land':[5,15,25,35].indexOf(i)>=0?'rail':[12,28].indexOf(i)>=0?'utility':[2,17,33].indexOf(i)>=0?'chest':[7,22,36].indexOf(i)>=0?'chance':i===4||i===38?'tax':i===30?'jail-go':i===10?'jail':i===0?'go':'rest';return {id:i,name:locations&&type==='land'?locations[landIndex++]:n,type:type,group:g,price:Math.round((type==='land'?60+g*40+(i%3)*10:type==='rail'?200:150)*map.price/5)*5,owner:null,level:0};});}
function botNumber(s,player){var bot=roster.forSeat('typhu',s,player);return bot?bot.number:0;}
var playerNames=['Bạn','Minh Anh','Hoàng Nam','Thu Hà','Gia Huy','Ngọc Linh','Tuấn Kiệt'];
function create(bots,level,mapId,lineup){var map=mapConfig(mapId);bots=Math.max(1,Math.min(6,Math.floor(Number(bots)||1)));var state={version:1,rng:(Math.floor(Math.random()*4294967295)||1),mapId:map.id,board:board(map),players:Array.apply(null,Array(bots+1)).map(function(_,i){return {name:playerNames[i],cash:map.cash,pos:0,jail:0,free:0,out:false};}),turn:0,phase:'roll',double:0,dice:[1,1],log:['Bắt đầu ván.'],winner:null,difficulty:level||'medium',houses:32,hotels:12,events:0,round:1,turnSerial:1,tradeTurn:0,activeMs:0,mode:'standard',roundLimit:20,timeLimit:1800000};if(lineup&&lineup.length===bots)roster.assign('typhu',state,lineup);return state;}
function random(s){var x=s.rng|0;x^=x<<13;x^=x>>>17;x^=x<<5;s.rng=x>>>0;return s.rng/4294967296;}
function shuffled(s,a){for(var i=a.length-1;i>0;i--){var j=Math.floor(random(s)*(i+1)),v=a[i];a[i]=a[j];a[j]=v;}return a;}
function log(s,t){s.log.unshift(t);s.log=s.log.slice(0,60);}
function owned(s,p){return s.board.filter(function(x){return x.owner===p;});}
function full(s,p,g){return groups[g].every(function(i){return s.board[i].owner===p;});}
function baseRent(s,t){if(t.type==='rail')return 25*Math.pow(2,owned(s,t.owner).filter(function(x){return x.type==='rail';}).length-1);if(t.type==='utility')return (s.dice[0]+s.dice[1])*(owned(s,t.owner).filter(function(x){return x.type==='utility';}).length===2?10:4);var base=Math.ceil(t.price/10);return t.level?base*[1,5,15,40,60,90][t.level]:base*(full(s,t.owner,t.group)?2:1);}
function rentFactor(s){
 var sat=saturationInfo(s),floor=sat?sat.factor:1,info=showdownInfo(s);if(info&&info.activePlayers)return Math.max(floor,info.factor);
 if(!s.rules||!s.rules.escalatingRent)return floor;
 var round=s.round||1;
 return Math.max(floor,round>=16?3:round>=11?2:round>=6?1.5:1);
}
function rent(s,t){return Math.ceil(baseRent(s,t)*rentFactor(s)*mapRentFactor(s,t,t.level)*marketRentFactor(s,t));}
function next(s){s.turnSerial=(s.turnSerial||0)+1;var i=s.turn;do{i=(i+1)%s.players.length;}while(s.players[i].out);var pending=(s.roundRemaining||s.players.map(function(_,k){return k;})).filter(function(k){return k!==s.turn&&!s.players[k].out;});if(!pending.length){s.round=(s.round||1)+1;pending=s.players.map(function(_,k){return k;}).filter(function(k){return !s.players[k].out;});}s.roundRemaining=pending;syncSaturation(s);syncShowdown(s);syncMarket(s);if(s.showdown&&s.round===s.showdown.startRound&&pending.length===s.players.filter(function(p){return !p.out;}).length)log(s,'Quyết chiến bắt đầu: thuê ×'+rentFactor(s)+', thuế theo tiền mặt, tăng nhẹ thưởng Xuất phát.');if(!showdownStage(s)&&s.rules&&s.rules.escalatingRent&&[5,10,15].indexOf(s.round)>=0&&pending.length===s.players.filter(function(p){return !p.out;}).length)log(s,'Vòng sau tăng tiền thuê lên ×'+(s.round===5?1.5:s.round===10?2:3)+'. Thưởng Xuất phát giữ nguyên.');s.turn=i;s.phase='roll';s.double=0;if(s.mode==='rounds'&&s.round>s.roundLimit||s.mode==='time'&&s.activeMs>=s.timeLimit)endQuick(s);}
function wealth(s,p){return s.players[p].cash+owned(s,p).reduce(function(sum,t){return sum+t.price+(t.level===5?5:t.level)*buildCost(s,t);},0);}
function endQuick(s){var ranking=s.players.map(function(p,i){return {id:i,cash:p.cash,total:p.out?-1:wealth(s,i)};}).sort(function(a,b){return b.total-a.total||b.cash-a.cash;});s.ranking=ranking;s.winners=ranking.filter(function(p){return p.total===ranking[0].total&&p.cash===ranking[0].cash;}).map(function(p){return p.id;});s.winner=ranking[0].id;s.phase='finished';}
function finish(s){
 var alive=s.players.filter(function(player){return !player.out;});
 if(alive.length===1){
  s.winner=s.players.indexOf(alive[0]);s.phase='finished';s.endReason='last-survivor';
 }
}
function debt(s,p,amount,to,kind){if(s.players[p].cash>=amount){s.players[p].cash-=amount;if(to!==null)s.players[to].cash+=amount;else if(!pressureStage(s)&&s.rules&&s.rules.parking)s.parkingPot=(s.parkingPot||0)+amount;if(kind==='rent'){s.players[p].rentPaid=(s.players[p].rentPaid||0)+amount;if(to!==null)s.players[to].rentReceived=(s.players[to].rentReceived||0)+amount;}log(s,s.players[p].name+' trả '+amount+(to===null?' cho ngân hàng':' cho '+s.players[to].name));return true;}s.debt={player:p,amount:amount,to:to,kind:kind||null};s.phase='debt';return false;}
function bankrupt(s){if(!s.debt)return false;var d=s.debt,p=s.players[d.player];owned(s,d.player).forEach(function(t){var cost=buildCost(s,t);p.cash+=(t.level===5?5:t.level)*cost/2;if(t.level===5){s.hotels++;}else s.houses+=t.level;t.level=0;if(d.to===null){if(!s.bankAuctions)s.bankAuctions=[];s.bankAuctions.push(t.id);}t.owner=d.to;});if(d.to!==null)s.players[d.to].cash+=p.cash;p.cash=0;p.out=true;log(s,p.name+' phá sản.');if(p.freeCards){p.freeCards.forEach(function(c){if(d.to!==null){if(!s.players[d.to].freeCards)s.players[d.to].freeCards=[];s.players[d.to].freeCards.push(c);s.players[d.to].free++;}else s[c.type+'Deck'].push(c.id);});}p.free=0;p.freeCards=[];s.debt=null;finish(s);if(s.winner===null){if(d.player===s.turn){s.pendingPayments=[];s.afterDebt=null;if(s.bankAuctions&&s.bankAuctions.length){s.resumeAfterAuctions=true;openBankAuction(s);}else next(s);}else if(s.bankAuctions&&s.bankAuctions.length){s.restoreAfterAuctions=true;openBankAuction(s);}else settlePayments(s);}return true;}
function resolveDebt(s){if(!s.debt)return false;var d=s.debt;if(s.players[d.player].cash<d.amount)return false;s.debt=null;debt(s,d.player,d.amount,d.to,d.kind);s.phase='end';if(s.afterDebt){var a=s.afterDebt;s.afterDebt=null;move(s,a.steps);}else if(s.pendingPayments&&s.pendingPayments.length)settlePayments(s);return true;}

var chance=[
{title:'Khởi đầu mới',kind:'go',value:0},{title:'Chuyến tàu gần nhất',kind:'rail',value:2},{title:'Hành trình đường sắt',kind:'rail',value:2},{title:'Đến Đà Nẵng',kind:'go',value:23},{title:'Thăm Sài Gòn',kind:'go',value:39},{title:'Đến Hạ Long',kind:'go',value:11},{title:'Hóa đơn dịch vụ',kind:'utility'},{title:'Lùi ba ô',kind:'back',value:3},{title:'Lệnh vào tù',kind:'jail'},{title:'Thẻ ra tù miễn phí',kind:'free'},{title:'Cổ tức',kind:'cash',value:50},{title:'Khoản đầu tư có lãi',kind:'cash',value:150},{title:'Phạt giao thông',kind:'cash',value:-15},{title:'Sửa chữa công trình',kind:'repairs',house:25,hotel:100},{title:'Tiệc cộng đồng',kind:'pay-each',value:50},{title:'Đến Ga Bắc',kind:'go',value:5}];
var chest=[
{title:'Về Xuất phát',kind:'go',value:0},{title:'Ngân hàng hoàn tiền',kind:'cash',value:200},{title:'Viện phí',kind:'cash',value:-50},{title:'Bán đồ cũ',kind:'cash',value:50},{title:'Thẻ ra tù miễn phí',kind:'free'},{title:'Vào tù',kind:'jail'},{title:'Quỹ hưu trí',kind:'cash',value:100},{title:'Hoàn thuế',kind:'cash',value:20},{title:'Mừng sinh nhật',kind:'collect-each',value:10},{title:'Bảo hiểm đáo hạn',kind:'cash',value:100},{title:'Học phí',kind:'cash',value:-50},{title:'Phí điều trị',kind:'cash',value:-100},{title:'Phí tư vấn',kind:'cash',value:25},{title:'Bảo trì khu phố',kind:'repairs',house:40,hotel:115},{title:'Giải thưởng',kind:'cash',value:10},{title:'Nhận thừa kế',kind:'cash',value:100}];
// New cards are appended to preserve IDs in older saved games.
chance=chance.concat([
 {title:'Chuyến đi Hà Giang',kind:'go',value:1},
 {title:'Khám phá Cao Bằng',kind:'go',value:3},
 {title:'Du lịch Lào Cai',kind:'go',value:6},
 {title:'Hành trình Điện Biên',kind:'go',value:8},
 {title:'Ghé thăm Sơn La',kind:'go',value:9},
 {title:'Nghỉ dưỡng Ninh Bình',kind:'go',value:14},
 {title:'Khám phá Huế',kind:'go',value:21},
 {title:'Nắng biển Quy Nhơn',kind:'go',value:26},
 {title:'Kỳ nghỉ Nha Trang',kind:'go',value:27},
 {title:'Cuối tuần Đà Lạt',kind:'go',value:29},
 {title:'Về miền Tây Cần Thơ',kind:'go',value:34},
 {title:'Chuyến bay Phú Quốc',kind:'go',value:37},
 {title:'Hội nghị tại Sài Gòn',kind:'go',value:39},
 {title:'Chậm chuyến, lùi hai ô',kind:'back',value:2},
 {title:'Quay lại bốn ô lấy hành lý',kind:'back',value:4},
 {title:'Trúng thưởng chuyến du lịch: nhận 120',kind:'cash',value:120},
 {title:'Hợp đồng quảng cáo: nhận 180',kind:'cash',value:180},
 {title:'Bán cổ phần: nhận 90',kind:'cash',value:90},
 {title:'Phạt đỗ xe: trả 40',kind:'cash',value:-40},
 {title:'Sửa xe khẩn cấp: trả 85',kind:'cash',value:-85},
 {title:'Vé máy bay bổ sung: trả 60',kind:'cash',value:-60},
 {title:'Kiểm định nhà: 15 mỗi nhà, 75 mỗi khách sạn',kind:'repairs',house:15,hotel:75},
 {title:'Đầu tư sinh lời: nhận 25 mỗi tài sản',kind:'holdings',value:25},
 {title:'Tài trợ hội chợ: trả mỗi người 20',kind:'pay-each',value:20}
]);
chest=chest.concat([
 {title:'Thưởng cuối năm: nhận 150',kind:'cash',value:150},
 {title:'Học bổng gia đình: nhận 80',kind:'cash',value:80},
 {title:'Hoàn phí dịch vụ: nhận 35',kind:'cash',value:35},
 {title:'Bán đồ sưu tầm: nhận 75',kind:'cash',value:75},
 {title:'Thưởng tiết kiệm: nhận 60',kind:'cash',value:60},
 {title:'Hợp tác kinh doanh: nhận 130',kind:'cash',value:130},
 {title:'Giải chạy cộng đồng: nhận 45',kind:'cash',value:45},
 {title:'Hoàn bảo hiểm: nhận 110',kind:'cash',value:110},
 {title:'Khách hàng tri ân: nhận 55',kind:'cash',value:55},
 {title:'Thu nhập bản quyền: nhận 95',kind:'cash',value:95},
 {title:'Sửa mái nhà: trả 65',kind:'cash',value:-65},
 {title:'Khám sức khỏe: trả 75',kind:'cash',value:-75},
 {title:'Gia hạn giấy phép: trả 45',kind:'cash',value:-45},
 {title:'Phí vệ sinh khu phố: trả 30',kind:'cash',value:-30},
 {title:'Đóng góp thư viện: trả 25',kind:'cash',value:-25},
 {title:'Sửa điện gia đình: trả 55',kind:'cash',value:-55},
 {title:'Mua thiết bị học tập: trả 90',kind:'cash',value:-90},
 {title:'Lệ phí kiểm tra tài sản: trả 15 mỗi tài sản',kind:'holdings',value:-15},
 {title:'Thưởng quản lý tốt: nhận 20 mỗi tài sản',kind:'holdings',value:20},
 {title:'Cải tạo khu phố: 20 mỗi nhà, 90 mỗi khách sạn',kind:'repairs',house:20,hotel:90},
 {title:'Quà tân gia: nhận từ mỗi người 15',kind:'collect-each',value:15},
 {title:'Mừng khai trương: nhận từ mỗi người 25',kind:'collect-each',value:25},
 {title:'Ủng hộ hoạt động chung: trả mỗi người 10',kind:'pay-each',value:10},
 {title:'Về nhà đón năm mới: đến Xuất phát',kind:'go',value:0}
]);
function prepareEventDeck(s,type,source){
 var key=type+'Deck';
 if(!s[key]){
  var deck=shuffled(s,source.map(function(_,id){return id;}));
  var featured=rulesForMap(s.mapId).featured||[];
  var promoted=deck.filter(function(id){return featured.indexOf(source[id].kind)>=0;}).slice(0,3);
  deck=deck.filter(function(id){return promoted.indexOf(id)<0;});
  promoted.forEach(function(id,index){deck.splice(index*3,0,id);});
  s[key]=deck;
 }
 if(!s.eventDeckSizes)s.eventDeckSizes={};
 if(s.eventDeckSizes[type]!==source.length){
  var held=[];s.players.forEach(function(player){(player.freeCards||[]).forEach(function(card){if(card.type===type)held.push(card.id);});});
  for(var id=0;id<source.length;id++)if(s[key].indexOf(id)<0&&held.indexOf(id)<0)s[key].push(id);
  s.eventDeckSizes[type]=source.length;
 }
}
function jail(s){var p=s.players[s.turn];p.pos=10;p.jail=3;s.double=0;s.extraRoll=false;s.phase='end';}
function settlePayments(s){while(s.pendingPayments&&s.pendingPayments.length){var d=s.pendingPayments.shift();if(s.players[d.player].out||d.to!==null&&s.players[d.to].out)continue;if(!debt(s,d.player,d.amount,d.to))return;}s.phase='end';}
function drawCard(s,type){
 var source=type==='chance'?chance:chest,key=type+'Deck',p=s.players[s.turn],i,t,amount=0;
 prepareEventDeck(s,type,source);
 var id=s[key].shift(),card=source[id];if(card.kind!=='free')s[key].push(id);else{if(!p.freeCards)p.freeCards=[];p.freeCards.push({type:type,id:id});p.free++;}
 var value=card.value,house=card.house,hotel=card.hotel,title=card.title;
 if((!s.mapId||s.mapId==='vietnam')&&pressureStage(s)){var pressure=pressureStage(s)===2?3:2;if((card.kind==='cash'||card.kind==='holdings')&&value<0){value*=pressure;title+=' · Phạt ×'+pressure;}if(card.kind==='repairs'){house*=pressure;hotel*=pressure;title+=' · Bảo trì ×'+pressure;}}
 if(s.mapId&&s.mapId!=='vietnam'){
  if(card.kind==='go')title='Đi đến '+s.board[value].name;
  if(card.kind==='cash'||card.kind==='holdings'||card.kind==='pay-each'||card.kind==='collect-each'){
   value=card.kind==='pay-each'?Math.round(value*mapConfig(s.mapId).penalty):eventAmount(s,value);
   title=title.split(':')[0];
   title+=' · '+(value<0||card.kind==='pay-each'?'Trả ':'Nhận ')+Math.abs(value)+' tiền'+(card.kind==='holdings'?' mỗi tài sản':card.kind.indexOf('-each')>=0?' mỗi người':'');
  }
  if(card.kind==='repairs'){var factor=rulesForMap(s.mapId).repairs||1;house=Math.round(-eventAmount(s,-house)*factor);hotel=Math.round(-eventAmount(s,-hotel)*factor);title=title.split(':')[0]+' · '+house+' mỗi nhà, '+hotel+' mỗi khách sạn';}
 }
 s.lastCard={title:title,kind:card.kind,type:type,value:value,house:house,hotel:hotel};s.events++;log(s,title);s.phase='end';
 if(card.kind==='cash'){if(value>0)p.cash+=value;else debt(s,s.turn,-value,null);}
 if(card.kind==='holdings'){amount=owned(s,s.turn).length*value;if(amount>=0)p.cash+=amount;else debt(s,s.turn,-amount,null);}
 if(card.kind==='jail')jail(s);
 if(card.kind==='go')move(s,(value-p.pos+40)%40||40);
 if(card.kind==='back')move(s,-value);
 if(card.kind==='rail'||card.kind==='utility'){
  var options=card.kind==='rail'?[5,15,25,35]:[12,28];var steps=41;
  for(i=0;i<options.length;i++)steps=Math.min(steps,(options[i]-p.pos+40)%40||40);
  s.rentMultiplier=card.kind==='rail'?2:1;s.utilitySpecial=card.kind==='utility';move(s,steps);
 }
 if(card.kind==='repairs'){owned(s,s.turn).forEach(function(x){amount+=x.level===5?hotel:x.level*house;});if(amount)debt(s,s.turn,amount,null);}
 if(card.kind==='pay-each'||card.kind==='collect-each'){
  s.pendingPayments=[];for(i=1;i<s.players.length;i++){var other=(s.turn+i)%s.players.length;if(!s.players[other].out)s.pendingPayments.push({player:card.kind==='pay-each'?s.turn:other,to:card.kind==='pay-each'?other:s.turn,amount:value});}settlePayments(s);
 }
}

function land(s){var p=s.players[s.turn],t=s.board[p.pos];log(s,p.name+' đến '+t.name);s.phase='end';if(t.type==='go'&&s.rules&&s.rules.goBonus)p.cash+=goReward(s);if(t.type==='rest'&&s.rules&&s.rules.parking){p.cash+=s.parkingPot||0;s.parkingPot=0;}if(t.type==='jail-go'){jail(s);return;}if(t.type==='tax'){debt(s,s.turn,taxAmount(s,t),null);return;}if(t.type==='chance'||t.type==='chest'){drawCard(s,t.type);return;}if(['land','rail','utility'].indexOf(t.type)<0)return;if(t.owner===null)s.phase='buy';else if(t.owner!==s.turn){var price=rent(s,t)*(s.rentMultiplier||1);if(s.utilitySpecial){var dice=[1+Math.floor(random(s)*6),1+Math.floor(random(s)*6)];price=Math.ceil((dice[0]+dice[1])*10*rentFactor(s)*mapRentFactor(s,t,t.level));log(s,'Xúc xắc dịch vụ '+dice.join(' + '));}debt(s,s.turn,price,t.owner,'rent');}s.rentMultiplier=1;s.utilitySpecial=false;}
function roll(s){if(s.phase!=='roll')return false;var p=s.players[s.turn];s.extraRoll=false;s.lastCard=null;s.dice=[1+Math.floor(random(s)*6),1+Math.floor(random(s)*6)];var same=s.dice[0]===s.dice[1];log(s,p.name+' tung '+s.dice.join(' + '));if(p.jail){if(same){p.jail=0;s.double=0;}else{p.jail--;if(p.jail){s.phase='end';return true;}if(!debt(s,s.turn,50,null)){s.afterDebt={steps:s.dice[0]+s.dice[1]};return true;}}}else{s.double=same?s.double+1:0;s.extraRoll=same;if(s.double===3){p.pos=10;p.jail=3;s.double=0;s.extraRoll=false;s.phase='end';return true;}}move(s,s.dice[0]+s.dice[1]);return true;}
function move(s,steps){var p=s.players[s.turn],pos=p.pos+steps;if(steps>0&&pos>=40){p.cash+=goReward(s);log(s,p.name+' qua Xuất phát, nhận '+goReward(s)+'.');}p.pos=(pos+40)%40;land(s);}
function buy(s){if(s.phase!=='buy')return false;var t=s.board[s.players[s.turn].pos],p=s.players[s.turn];if(p.cash<t.price)return false;p.cash-=t.price;t.owner=s.turn;s.phase='end';log(s,p.name+' mua '+t.name);return true;}

function openBankAuction(s){var id=s.bankAuctions.shift(),first=0;while(s.players[first].out)first++;s.auction={kind:'property',tile:id,bid:0,leader:null,actor:first,active:s.players.map(function(p){return !p.out;})};s.phase='auction';}
function finishAuction(s,a){
 if(a.leader!==null){s.players[a.leader].cash-=a.bid;
  if(a.kind==='building'){var tile=s.board[a.targets[a.leader]];if(tile.level===4){s.hotels--;s.houses+=4;}else s.houses--;tile.level++;log(s,s.players[a.leader].name+' thắng đấu giá công trình: '+a.bid);}
  else{s.board[a.tile].owner=a.leader;log(s,s.players[a.leader].name+' thắng đấu giá '+s.board[a.tile].name+': '+a.bid);}
 }
 s.auction=null;
 if(s.bankAuctions&&s.bankAuctions.length){openBankAuction(s);return;}
 if(s.restoreAfterAuctions){s.restoreAfterAuctions=false;settlePayments(s);return;}if(s.resumeAfterAuctions){s.resumeAfterAuctions=false;next(s);return;}
 s.phase=a.returnPhase||'end';
}
function scarceAuction(s,id){var requested=s.board[id],hotel=requested.level===4,targets=[],active=[],count=0;
 s.players.forEach(function(p,i){var options=owned(s,i).filter(function(t){if(t.type!=='land'||!full(s,i,t.group)||t.level===5||(t.level===4)!==hotel)return false;var min=Math.min.apply(null,groups[t.group].map(function(x){return s.board[x].level;}));return t.level===min&&p.cash>=purchaseBuildCost(s,t);});targets[i]=i===s.turn?id:options.length?options[0].id:null;active[i]=!p.out&&options.length>0;if(active[i])count++;});
 if(count<2)return false;s.auction={kind:'building',tile:id,targets:targets,active:active,bid:0,leader:null,actor:s.turn,returnPhase:s.phase};s.phase='auction';return true;
}

function auction(s){if(s.phase!=='buy')return false;s.auction={tile:s.players[s.turn].pos,bid:0,leader:null,actor:s.turn,active:s.players.map(function(p){return !p.out;})};s.phase='auction';return true;}
function bid(s,value){if(value!==null&&(typeof value!=='number'||!isFinite(value)||Math.floor(value)!==value))return false;var a=s.auction;if(s.phase!=='auction'||!a)return false;var p=a.actor;if(value!==null&&(value<a.bid+10||value>s.players[p].cash))return false;if(value===null)a.active[p]=false;else{a.bid=value;a.leader=p;}var eligible=a.active.filter(Boolean).length;if(!eligible||(eligible===1&&a.leader!==null&&a.active[a.leader])){finishAuction(s,a);return true;}do{a.actor=(a.actor+1)%s.players.length;}while(!a.active[a.actor]||a.actor===a.leader);return true;}
function setAuctionLimit(s,limit){
 var auction=s.auction;
 if(s.phase!=='auction'||!auction||auction.actor!==0||!isFinite(limit)||Math.floor(limit)!==limit||limit<auction.bid+10||limit>s.players[0].cash)return false;
 auction.humanLimit=limit;
 return bid(s,auction.bid+10);
}
function advanceBotBid(s,amount){
 var previous=s.auction;
 if(!bid(s,amount))return false;
 var auction=s.auction;
 if(s.phase==='auction'&&auction===previous&&auction.actor===0&&typeof auction.humanLimit==='number'){
  var minimum=auction.bid+10;
  if(minimum<=auction.humanLimit&&minimum<=s.players[0].cash)return bid(s,minimum);
  delete auction.humanLimit;
  log(s,'Bạn dừng đấu giá vì giá tiếp theo vượt hạn mức.');
  return bid(s,null);
 }
 return true;
}
function build(s,id,sell){var t=s.board[id],p=s.phase==='debt'?s.debt.player:s.turn;if(s.winner!==null||['roll','end','debt'].indexOf(s.phase)<0||t.owner!==p||t.type!=='land')return false;var cost=sell?buildCost(s,t):purchaseBuildCost(s,t),ls=groups[t.group].map(function(i){return s.board[i].level;});if(sell){if(!t.level||t.level!==Math.max.apply(null,ls))return false;if(t.level===5){if(s.houses<4)return false;s.hotels++;s.houses-=4;}else s.houses++;t.level--;s.players[p].cash+=cost/2;}else{if(!full(s,p,t.group)||t.level===5||t.level!==Math.min.apply(null,ls)||s.players[p].cash<cost||s.phase==='debt')return false;if((t.level===4?s.hotels:s.houses)===1&&scarceAuction(s,id))return true;if(t.level===4){if(!s.hotels)return false;s.hotels--;s.houses+=4;}else{if(!s.houses)return false;s.houses--;}t.level++;s.players[p].cash-=cost;}return true;}
function end(s){if(s.phase!=='end')return false;if(s.extraRoll&&!s.players[s.turn].jail){s.phase='roll';}else next(s);return true;}
function release(s){var p=s.players[s.turn];if(s.phase!=='roll'||!p.jail)return false;if(p.free){p.free--;if(p.freeCards&&p.freeCards.length){var c=p.freeCards.shift();s[c.type+'Deck'].push(c.id);}}else if(p.cash>=50)p.cash-=50;else return false;p.jail=0;return true;}
function trade(s,from,to,id,price){var t=s.board[id];if(['roll','end','debt'].indexOf(s.phase)<0||from===to||s.players[to].out||t.owner!==from||typeof price!=='number'||!isFinite(price)||Math.floor(price)!==price||price<0||s.players[to].cash<price||t.group>=0&&groups[t.group].some(function(i){return s.board[i].level>0;}))return false;s.players[to].cash-=price;s.players[from].cash+=price;t.owner=to;log(s,'Chuyển nhượng '+t.name+' với giá '+price);return true;}

function canTransfer(s,p,ids){return ids.every(function(id,i){var t=s.board[id];return ids.indexOf(id)===i&&t&&t.owner===p&&(t.group<0||groups[t.group].every(function(x){return s.board[x].level===0;}));});}
function canTradeDuringTurn(s,o){
 if(s.winner!==null||!validOffer(s,o))return false;
 var auction=s.phase==='auction'&&s.auction;
 if(!auction)return true;
 if(auction.leader===o.from&&s.players[o.from].cash-o.cashGive+o.cashWant<auction.bid||
    auction.leader===o.to&&s.players[o.to].cash+o.cashGive-o.cashWant<auction.bid)return false;
 if(auction.kind!=='building')return true;
 return !o.give.concat(o.want).some(function(id){
  return s.board[id].group>=0&&auction.targets.some(function(target,player){
   return auction.active[player]&&target!==null&&s.board[target].group===s.board[id].group;
  });
 });
}
function validOffer(s,o){return o&&typeof o.from==='number'&&typeof o.to==='number'&&o.from!==o.to&&s.players[o.from]&&s.players[o.to]&&!s.players[o.from].out&&!s.players[o.to].out&&Array.isArray(o.give)&&Array.isArray(o.want)&&(o.give.length+o.want.length+o.cashGive+o.cashWant+(o.cardGive||0)+(o.cardWant||0)>0)&&canTransfer(s,o.from,o.give)&&canTransfer(s,o.to,o.want)&&isFinite(o.cashGive)&&isFinite(o.cashWant)&&o.cashGive>=0&&o.cashWant>=0&&Math.floor(o.cashGive)===o.cashGive&&Math.floor(o.cashWant)===o.cashWant&&s.players[o.from].cash>=o.cashGive&&s.players[o.to].cash>=o.cashWant&&Math.floor(o.cardGive||0)===(o.cardGive||0)&&Math.floor(o.cardWant||0)===(o.cardWant||0)&&(o.cardGive||0)>=0&&(o.cardWant||0)>=0&&(o.cardGive||0)<=(s.players[o.from].free||0)&&(o.cardWant||0)<=(s.players[o.to].free||0);}
function offerValue(s,ids,p){return ids.reduce(function(sum,id){var t=s.board[id],bonus=0;if(t.group>=0){var missing=groups[t.group].filter(function(x){return s.board[x].owner!==p&&ids.indexOf(x)<0;}).length;if(!missing)bonus=t.price*.6;}return sum+t.price+bonus;},0);}
function completesAfterTrade(s,group,player,incoming,outgoing){
 return groups[group].every(function(id){
  return incoming.indexOf(id)>=0||(s.board[id].owner===player&&outgoing.indexOf(id)<0);
 });
}
function sellerPremium(s,offer,difficulty){
 var considered=[],premium=0;
 var weight=difficulty==='master'?1.7:difficulty==='extreme'?1.5:difficulty==='expert'?1.2:difficulty==='hard'?1:difficulty==='medium'?.7:difficulty==='easy'?.35:.15;
 offer.want.forEach(function(id){
  var tile=s.board[id],group=tile.group;
  if(group<0||considered.indexOf(group)>=0)return;
  considered.push(group);
  if(full(s,offer.to,group)&&!completesAfterTrade(s,group,offer.to,offer.give,offer.want))premium+=tile.price*.55;
  if(completesAfterTrade(s,group,offer.from,offer.want,offer.give))premium+=tile.price*.4;
 });
 return Math.ceil(premium*weight);
}
function minimumTradePayment(s,o){
 var difficulty=s.players[o.to].difficulty||s.difficulty;
 var receive=offerValue(s,o.give,o.to)+o.cashGive+(o.cardGive||0)*50;
 var pay=offerValue(s,o.want,o.to)+o.cashWant+(o.cardWant||0)*50;
 var reserve=100;
 if(['hard','expert','extreme','master'].indexOf(difficulty)>=0){
  var analysis=analyzeBoard(s,o.to);reserve=analysis.reserve;
  receive=o.give.reduce(function(total,id){return total+strategicValue(s,s.board[id],o.to,analysis);},0)+o.cashGive+(o.cardGive||0)*50;
  pay=o.want.reduce(function(total,id){return total+strategicValue(s,s.board[id],o.to,analysis);},0)+o.cashWant+(o.cardWant||0)*50;
 }
 var factor=difficulty==='master'?1.28:difficulty==='extreme'?1.2:difficulty==='expert'?1.12:difficulty==='hard'?1.08:difficulty==='super-easy'?.75:difficulty==='easy'?.9:1;
 var seller=roster.forSeat('typhu',s,o.to);factor*=seller?seller.trade:1;
 return Math.max(0,Math.ceil(pay*factor+sellerPremium(s,o,difficulty)-(receive-o.cashGive)),reserve-s.players[o.to].cash+o.cashWant);
}
// Evaluate the portfolio after both sides of the exchange, not just its cash price.
function tradeBenefits(s,o,player,incoming,outgoing){
 var before=analyzeBoard(s,player),copy=JSON.parse(JSON.stringify(s));
 incoming.forEach(function(id){copy.board[id].owner=player;});
 outgoing.forEach(function(id){copy.board[id].owner=player===o.from?o.to:o.from;});
 var after=analyzeBoard(copy,player),groupsGained=0,groupsLost=0;
 groups.forEach(function(_,g){if(!full(s,player,g)&&full(copy,player,g))groupsGained++;if(full(s,player,g)&&!full(copy,player,g))groupsLost++;});
 var strategicAsset=incoming.some(function(id){var t=copy.board[id];return t.type==='rail'&&owned(copy,player).filter(function(x){return x.type==='rail';}).length>=2||t.type==='utility'&&owned(copy,player).filter(function(x){return x.type==='utility';}).length===2;});
 return {groupsGained:groupsGained,groupsLost:groupsLost,strategicAsset:strategicAsset,
  gain:after.income-before.income+before.expectedLoss-after.expectedLoss};
}
function botTradeReason(s,o){
 if(!o||o.to===0||!validOffer(s,o)||!o.want.length)return '';
 var history=s.botTradeRejections||{},until=0;
 if(o.from===0)o.want.forEach(function(id){until=Math.max(until,history[o.to+':'+id]||0);});
 if((s.round||1)<until)return 'Bot đang giữ tài sản này và sẽ xem xét lại từ vòng '+until+'.';
 var buyer=tradeBenefits(s,o,o.from,o.want,o.give),seller=tradeBenefits(s,o,o.to,o.give,o.want);
 if(buyer.groupsGained||seller.groupsLost){
  if(!seller.groupsGained&&!(seller.strategicAsset&&seller.groupsLost===0))return 'Bot giữ đất chiến lược: hãy đổi tài sản giúp bot đủ nhóm màu, gom ga hoặc đủ cặp dịch vụ; chỉ tăng tiền chưa đủ.';
  var difficulty=s.players[o.to].difficulty||s.difficulty;
  var weight=difficulty==='master'?1.7:difficulty==='extreme'?1.5:difficulty==='expert'?1.2:difficulty==='hard'?1:difficulty==='medium'?.75:difficulty==='easy'?.5:.3;
  if(seller.groupsGained<seller.groupsLost||buyer.gain>0&&seller.gain<buyer.gain*weight)return 'Lợi thế sau trao đổi nghiêng quá nhiều về bên mua. Bot cần tài sản chiến lược tốt hơn.';
 }
 return '';
}
function rejectBotTrade(s,o,reason){
 s.lastTradeRejection=reason;
 if(o.from===0&&o.want.length){
  if(!s.botTradeRejections)s.botTradeRejections={};
  o.want.forEach(function(id){var key=o.to+':'+id;if(!s.botTradeRejections[key]||s.botTradeRejections[key]<=(s.round||1))s.botTradeRejections[key]=(s.round||1)+3;});
 }
 log(s,s.players[o.to].name+' từ chối: '+reason);return false;
}
function accepts(s,offer){
 return validOffer(s,offer)&&!botTradeReason(s,offer)&&offer.cashGive>=minimumTradePayment(s,offer);
}
function transferCards(s,from,to,count){for(var i=0;i<count;i++){s.players[from].free--;s.players[to].free++;if(s.players[from].freeCards&&s.players[from].freeCards.length){if(!s.players[to].freeCards)s.players[to].freeCards=[];s.players[to].freeCards.push(s.players[from].freeCards.shift());}}}
function executeOffer(s,o){if(!validOffer(s,o))return false;o.give.forEach(function(id){s.board[id].owner=o.to;});o.want.forEach(function(id){s.board[id].owner=o.from;});s.players[o.from].cash+=o.cashWant-o.cashGive;s.players[o.to].cash+=o.cashGive-o.cashWant;transferCards(s,o.from,o.to,o.cardGive||0);transferCards(s,o.to,o.from,o.cardWant||0);log(s,s.players[o.from].name+' giao dịch với '+s.players[o.to].name);return true;}
function sellToBank(s,ids){
 var player=s.phase==='debt'&&s.debt?s.debt.player:s.turn;
 if(s.winner!==null||player!==0||['roll','end','debt'].indexOf(s.phase)<0||!Array.isArray(ids)||!ids.length||!canTransfer(s,0,ids))return false;
 var value=ids.reduce(function(total,id){return total+Math.floor(s.board[id].price/2);},0);
 ids.forEach(function(id){s.board[id].owner=null;});
 s.players[0].cash+=value;
 log(s,s.players[0].name+' bán tài sản cho ngân hàng, nhận '+value);
 return true;
}
function saleChance(s,o){
 if(!o||o.from!==0||o.to===0||!o.give.length||o.want.length||o.cashGive||o.cardGive||o.cardWant)return null;
 if(!validOffer(s,o))return 0;
 var original=o.give.reduce(function(total,id){return total+s.board[id].price;},0);
 var ratio=o.cashWant/original;
 var probability=1.16-.7*ratio;
 if(['hard','expert','extreme','master'].indexOf(s.players[o.to].difficulty||s.difficulty)>=0){
  var analysis=analyzeBoard(s,o.to);
  var value=o.give.reduce(function(total,id){return total+strategicValue(s,s.board[id],o.to,analysis);},0);
  probability+=(value/original-1)*.08;
  if(s.players[o.to].cash-o.cashWant<analysis.reserve)probability*=.4;
 }
 return Math.max(.05,Math.min(.95,probability));
}
function mayContactHuman(s,offer){
 if(offer.from===0||offer.to!==0)return true;
 var history=s.humanOfferHistory||{},round=s.round||1;
 if(round<3||typeof history.lastRound==='number'&&round-history.lastRound<5)return false;
 return offer.want.every(function(id){return !history.rejectedUntil||!history.rejectedUntil[id]||round>=history.rejectedUntil[id];});
}
function rememberHumanOffer(s,offer){
 if(offer.from===0||offer.to!==0)return;
 if(!s.humanOfferHistory)s.humanOfferHistory={};
 s.humanOfferHistory.lastRound=s.round||1;
}
function submitOffer(s,offer){
 if(s.offer||!canTradeDuringTurn(s,offer))return false;
 s.lastTradeRejection='';
 var chance=saleChance(s,offer);
 if(chance!==null){
  var accepted=random(s)<chance;
  if(accepted)executeOffer(s,offer);
  s.lastSale={buyer:offer.to,price:offer.cashWant,accepted:accepted,chance:chance};
  log(s,s.players[offer.to].name+(accepted?' đã mua đất với giá ':' từ chối giá chào ')+offer.cashWant);
  return true;
 }
 if(offer.to===0){
  if(!mayContactHuman(s,offer))return false;
  rememberHumanOffer(s,offer);
  s.offer=offer;
  return true;
 }
 var refusal=botTradeReason(s,offer);if(refusal)return rejectBotTrade(s,offer,refusal);
 if(accepts(s,offer))return executeOffer(s,offer);
 var minimum=minimumTradePayment(s,offer);
 var counter={from:offer.from,to:offer.to,give:offer.give,want:offer.want,cashWant:offer.cashWant,
  cardGive:offer.cardGive,cardWant:offer.cardWant,counter:true,originalCashGive:offer.cashGive,cashGive:minimum};
 var purePurchase=offer.want.length&&!offer.give.length&&!offer.cardGive&&!offer.cardWant&&!offer.cashWant;
 if(!validOffer(s,counter)||(purePurchase&&offer.cashGive<minimum*.3)){
  return rejectBotTrade(s,offer,'Giá trị trao đổi chưa đủ. Bot sẽ xem xét tài sản này sau 3 vòng.');
 }
 s.offer=counter;
 return true;
}
function answerOffer(s,yes){
 var o=s.offer;
 if(!o||s.winner!==null||yes&&(!canTradeDuringTurn(s,o)||!!botTradeReason(s,o)||!executeOffer(s,o)))return false;
 if(!yes&&o.from!==0&&o.to===0){
  if(!s.humanOfferHistory)s.humanOfferHistory={};
  if(!s.humanOfferHistory.rejectedUntil)s.humanOfferHistory.rejectedUntil={};
  o.want.forEach(function(id){s.humanOfferHistory.rejectedUntil[id]=(s.round||1)+10;});
 }
 if(s.phase==='trade')s.phase=o.returnPhase;
 s.offer=null;
 return true;
}
// Two-turn forecasts use visible positions and the exact distribution of 2 dice.
// They never inspect the RNG or the order of event cards.
function landingForecast(s,player,horizon){
 var current=[],result=[],step,position,total;
 for(position=0;position<40;position++){current[position]=0;result[position]=0;}
 current[s.players[player].pos]=1;
 for(step=0;step<(horizon||2);step++){
  var nextPositions=[];for(position=0;position<40;position++)nextPositions[position]=0;
  for(position=0;position<40;position++){
   if(!current[position])continue;
   for(total=2;total<=12;total++){
    var destination=(position+total)%40;
    if(destination===30)destination=10;
    nextPositions[destination]+=current[position]*(6-Math.abs(7-total))/36;
   }
  }
  for(position=0;position<40;position++)result[position]+=nextPositions[position]*Math.pow(.65,step);
  current=nextPositions;
 }
 return result;
}
function analyzeBoard(s,player){
 var level=s.players[player].difficulty||s.difficulty,extreme=['expert','extreme','master'].indexOf(level)>=0,horizon=level==='master'?4:extreme?3:2;
 var incoming=[],self=landingForecast(s,player,horizon),expectedLoss=0,nearbyLoss=0,unowned=0;
 for(var id=0;id<40;id++)incoming[id]=0;
 s.players.forEach(function(other,index){
  if(index===player||other.out)return;
  var forecast=landingForecast(s,index,horizon);
  for(var tile=0;tile<40;tile++)incoming[tile]+=forecast[tile];
 });
 s.board.forEach(function(tile){
  if(['land','rail','utility'].indexOf(tile.type)>=0&&tile.owner===null)unowned++;
  if(tile.owner!==null&&tile.owner!==player){
   var charge=tile.type==='utility'?7*(owned(s,tile.owner).filter(function(t){return t.type==='utility';}).length===2?10:4)*rentFactor(s)*mapRentFactor(s,tile,tile.level):rent(s,tile);
   expectedLoss+=self[tile.id]*charge;
   if(self[tile.id]>.07)nearbyLoss=Math.max(nearbyLoss,charge);
  }
  if(tile.type==='tax')expectedLoss+=self[tile.id]*taxAmount(s,tile,player);
 });
 var income=owned(s,player).reduce(function(sum,tile){return sum+incoming[tile.id]*rent(s,tile);},0);
 return {incoming:incoming,expectedLoss:expectedLoss,nearbyLoss:nearbyLoss,income:income,unowned:unowned,reserve:Math.ceil(extreme?Math.max(100,100+expectedLoss*2.2+nearbyLoss*.5-Math.min(income*.3,150)):120+expectedLoss*1.8+nearbyLoss*.2)};
}
function strategicValue(s,tile,player,analysis){
 var value=tile.price,base=Math.ceil(tile.price/10),yieldValue=base;
 if(tile.group>=0){
  var group=groups[tile.group],mine=0,strongestRival=0;
  s.players.forEach(function(other,index){
   var count=group.filter(function(id){return s.board[id].owner===index;}).length;
   if(index===player)mine=count;else if(!other.out)strongestRival=Math.max(strongestRival,count);
  });
  var completes=mine+(tile.owner===player?0:1)>=group.length;
  value*=completes?2.3:mine?1.45:1;
  if(tile.owner!==player&&strongestRival===group.length-1)value+=tile.price*.35;
  yieldValue=tile.level?base*[1,5,15,40,60,90][tile.level]:base*(completes?2:1);
 }else if(tile.type==='rail'){
  var rails=owned(s,player).filter(function(t){return t.type==='rail';}).length+(tile.owner===player?0:1);
  yieldValue=25*Math.pow(2,rails-1);value+=tile.price*(rails-1)*.2;
 }else if(tile.type==='utility'){
  var utilities=owned(s,player).filter(function(t){return t.type==='utility';}).length+(tile.owner===player?0:1);
  yieldValue=7*(utilities===2?10:4);value+=utilities===2?80:0;
 }
 return Math.round(value+yieldValue*rentFactor(s)*mapRentFactor(s,tile,tile.level)*marketRentFactor(s,tile)*(analysis.incoming[tile.id]+.025)*6);
}
// Bounded beam search: compare legal sequences of up to four builds.
// Forecast weights are public and fixed; simulation never rolls dice or draws cards.
function extremeBuildPlan(s,player,analysis){
 var initialCash=s.players[player].cash,baseIncome=0,best=null,beam=[{state:s,first:null,score:0}],seen={};
 function income(state){return owned(state,player).reduce(function(sum,t){return sum+(analysis.incoming[t.id]+.025)*rent(state,t);},0);}
 baseIncome=income(s);
 var level=s.players[player].difficulty||s.difficulty,maxDepth=(level==='master'?5:level==='expert'?2:4)+Math.floor((s.aiStrength||0)/2),width=level==='master'?8:6;
 for(var depth=0;depth<maxDepth;depth++){
  var candidates=[];
  beam.forEach(function(node){
   owned(node.state,player).forEach(function(tile){
    if(!canBuild(node.state,tile.id,player)||node.state.players[player].cash-purchaseBuildCost(node.state,tile)<analysis.reserve)return;
    var copy=JSON.parse(JSON.stringify(node.state));
    if(!build(copy,tile.id,false))return;
    var first=node.first===null?tile.id:node.first,spent=initialCash-copy.players[player].cash;
    // A scarce-building auction is an action, not an assumed win.
    var score=copy.phase==='auction'?.01:(income(copy)-baseIncome)*5*roster.buildWeight(botNumber(s,player))-spent*.35;
    var signature=copy.board.map(function(t){return t.level;}).join(',')+':'+copy.phase;
    if(seen[signature])return;seen[signature]=true;
    var item={state:copy,first:first,score:score};
    if(!best||score>best.score)best=item;
    if(copy.phase!=='auction')candidates.push(item);
   });
  });
  candidates.sort(function(a,b){return b.score-a.score;});beam=candidates.slice(0,width);if(!beam.length)break;
 }
 return best&&best.score>0?{id:best.first,score:best.score}:null;
}
function extremeValue(s,tile,player,analysis){
 var value=strategicValue(s,tile,player,analysis);
 if(tile.group>=0&&tile.owner!==player){
  var group=groups[tile.group],missing=group.filter(function(id){return id!==tile.id&&s.board[id].owner!==player;}).length;
  if(!missing){
   var cost=group.reduce(function(sum,id){return sum+purchaseBuildCost(s,s.board[id])*3;},0);
   var potential=group.reduce(function(sum,id){var t=s.board[id];return sum+Math.ceil(t.price/10)*40*rentFactor(s)*mapRentFactor(s,t,3)*marketRentFactor(s,t)*(analysis.incoming[id]+.025);},0);
   var affordable=s.players[player].cash-tile.price-analysis.reserve>=cost;
   value+=Math.max(0,potential*(affordable?2:1)-cost*.3);
  }
  s.players.forEach(function(p,rival){if(rival===player||p.out)return;if(group.every(function(id){return id===tile.id||s.board[id].owner===rival;}))value+=tile.price*.6;});
 }
 return Math.round(value);
}
function strategicBuild(s,player,analysis){
 var choice=null,best=-Infinity,cost,score;
 owned(s,player).forEach(function(tile){
  if(!canBuild(s,tile.id,player))return;
  cost=purchaseBuildCost(s,tile);
  if(s.players[player].cash-cost<analysis.reserve)return;
  var base=Math.ceil(tile.price/10),levels=[2,5,15,40,60,90];
  score=roster.buildWeight(botNumber(s,player),tile)*marketRentFactor(s,tile)*base*(levels[tile.level+1]*mapRentFactor(s,tile,tile.level+1)-levels[tile.level]*mapRentFactor(s,tile,tile.level))*rentFactor(s)*(analysis.incoming[tile.id]+.025)/cost;
  if(score>best){best=score;choice=tile;}
 });
 return choice&&build(s,choice.id,false);
}
function tradeExplanation(s,o){
 if(!o||!validOffer(s,o))return '';
 function newly(player,incoming,outgoing){return groups.filter(function(_,g){return !full(s,player,g)&&completesAfterTrade(s,g,player,incoming,outgoing);}).map(function(ids){return ids.map(function(id){return s.board[id].name;}).join(' / ');});}
 var from=newly(o.from,o.want,o.give),to=newly(o.to,o.give,o.want),parts=[];
 if(from.length)parts.push(s.players[o.from].name+' sẽ đủ nhóm '+from.join('; '));
 if(to.length)parts.push(s.players[o.to].name+' sẽ đủ nhóm '+to.join('; '));
 return parts.join('. ');
}
function saturatedSwap(s,player,analysis){
 if(!saturationInfo(s))return null;
 var best=null,bestScore=0;
 groups.forEach(function(wantedGroup){
  var want=wantedGroup.filter(function(id){return s.board[id].owner!==player;});
  if(!want.length||want.length>2)return;
  var rival=s.board[want[0]].owner;
  if(rival===null||s.players[rival].out||!want.every(function(id){return s.board[id].owner===rival;})||!canTransfer(s,rival,want))return;
  groups.forEach(function(givenGroup){
   var give=givenGroup.filter(function(id){return s.board[id].owner!==rival;});
   if(givenGroup===wantedGroup||!give.length||give.length>2||!give.every(function(id){return s.board[id].owner===player;})||!canTransfer(s,player,give))return;
   var o={from:player,to:rival,give:give,want:want,cashGive:0,cashWant:0};
   if(!validOffer(s,o)||!mayContactHuman(s,o))return;
   var theirs=analyzeBoard(s,rival);
   var gain=want.reduce(function(n,id){return n+strategicValue(s,s.board[id],player,analysis);},0)-give.reduce(function(n,id){return n+strategicValue(s,s.board[id],player,analysis);},0);
   var compensation=want.reduce(function(n,id){return n+strategicValue(s,s.board[id],rival,theirs);},0)-give.reduce(function(n,id){return n+strategicValue(s,s.board[id],rival,theirs);},0);
   o.cashGive=rival===0?Math.max(0,Math.ceil(compensation)):minimumTradePayment(s,o);
   if(!canTradeDuringTurn(s,o)||s.players[player].cash-o.cashGive<analysis.reserve||rival!==0&&!accepts(s,o))return;
   var score=gain-o.cashGive;if(score>bestScore){best=o;bestScore=score;}
  });
 });
 return best;
}
function mutualSwap(s,player,analysis){
 var mine=owned(s,player).filter(function(t){return t.group>=0&&!full(s,player,t.group)&&canTransfer(s,player,[t.id]);}),best=null,bestScore=-Infinity;
 s.board.forEach(function(wanted){
  var rival=wanted.owner;if(rival===null||rival===player||wanted.group<0||s.players[rival].out||!canTransfer(s,rival,[wanted.id]))return;
  mine.forEach(function(given){
   if(given.group===wanted.group)return;
   var o={from:player,to:rival,give:[given.id],want:[wanted.id],cashGive:0,cashWant:0};
   if(!validOffer(s,o)||!completesAfterTrade(s,wanted.group,player,o.want,o.give)||!completesAfterTrade(s,given.group,rival,o.give,o.want)||!mayContactHuman(s,o))return;
   var rivalAnalysis=analyzeBoard(s,rival),mineValue=strategicValue(s,wanted,player,analysis)-strategicValue(s,given,player,analysis);
   var rivalValue=strategicValue(s,given,rival,rivalAnalysis)-strategicValue(s,wanted,rival,rivalAnalysis);
   if(rival===0)o.cashGive=Math.max(0,Math.ceil(-rivalValue));else o.cashGive=minimumTradePayment(s,o);
   if(!canTradeDuringTurn(s,o)||s.players[player].cash-o.cashGive<analysis.reserve||rival!==0&&!accepts(s,o))return;
   var score=mineValue-o.cashGive;if(score>0&&score>bestScore){best=o;bestScore=score;}
  });
 });
 return best;
}
function swapForGroup(s,player,analysis,candidates){
 var best=null,bestScore=0;
 var offered=owned(s,player).filter(function(tile){return tile.group>=0&&!full(s,player,tile.group)&&canTransfer(s,player,[tile.id]);});
 candidates.forEach(function(wanted){
  var rival=wanted.owner;
  if(!groups[wanted.group].every(function(id){return id===wanted.id||s.board[id].owner===player;}))return;
  var rivalAnalysis=analyzeBoard(s,rival);
  offered.forEach(function(given){
   if(given.group===wanted.group||!canTransfer(s,rival,[wanted.id]))return;
   var gain=strategicValue(s,wanted,player,analysis)-strategicValue(s,given,player,analysis);
   var rivalGain=strategicValue(s,given,rival,rivalAnalysis)-strategicValue(s,wanted,rival,rivalAnalysis);
   var rivalCompletes=groups[given.group].every(function(id){return id===given.id||s.board[id].owner===rival;});
   var offer={from:player,to:rival,give:[given.id],want:[wanted.id],cashGive:0,cashWant:0};
   if(!validOffer(s,offer)||!mayContactHuman(s,offer))return;
   offer.cashGive=rival===0?Math.max(0,Math.ceil(-rivalGain)):minimumTradePayment(s,offer);
   var score=gain-offer.cashGive-(rivalCompletes?Math.max(0,rivalGain)*.55+given.price*.35:0);
   if(score>bestScore&&s.players[player].cash-offer.cashGive>=analysis.reserve&&validOffer(s,offer)){
    best=offer;bestScore=score;
   }
  });
 });
 return best;
}
function strategicTrade(s,player,analysis){
 if(s.tradeTurn===s.turnSerial)return false;
 s.tradeTurn=s.turnSerial;
 var candidates=s.board.filter(function(tile){return tile.owner!==null&&tile.owner!==player&&!s.players[tile.owner].out&&tile.group>=0&&owned(s,player).some(function(t){return t.group===tile.group;});});
 var swap=saturatedSwap(s,player,analysis)||mutualSwap(s,player,analysis)||swapForGroup(s,player,analysis,candidates);
 if(swap&&(swap.to===0?submitOffer(s,swap):accepts(s,swap)&&canTradeDuringTurn(s,swap)&&executeOffer(s,swap)))return true;
 candidates.sort(function(a,b){return strategicValue(s,b,player,analysis)/b.price-strategicValue(s,a,player,analysis)/a.price;});
 for(var index=0;index<candidates.length;index++){
  var tile=candidates[index],limit=Math.min(strategicValue(s,tile,player,analysis),s.players[player].cash-analysis.reserve);
  var price=Math.ceil(Math.min(limit,tile.price*2));
  if(price<tile.price)continue;
  var offer={from:player,to:tile.owner,give:[],want:[tile.id],cashGive:price,cashWant:0};
  if(!validOffer(s,offer))continue;
  if(offer.to===0){if(submitOffer(s,offer))return true;continue;}
  if(accepts(s,offer)&&canTradeDuringTurn(s,offer))return executeOffer(s,offer);
 }
 return false;
}
function liquidateForDebt(s,player,analysis){
 if(resolveDebt(s))return true;
 var buildings=owned(s,player).filter(function(tile){return tile.level>0;});
 buildings.sort(function(a,b){
  function loss(tile){var base=Math.ceil(tile.price/10),levels=[2,5,15,40,60,90],refund=buildCost(s,tile)/2;return (levels[tile.level]-levels[tile.level-1])*base*(analysis.incoming[tile.id]+.025)/refund;}
  return loss(a)-loss(b);
 });
 for(var index=0;index<buildings.length;index++)if(build(s,buildings[index].id,true))return true;
 for(index=0;index<buildings.length;index++)if(sellGroup(s,buildings[index].id,player))return true;
 var properties=owned(s,player).filter(function(tile){return tile.level===0&&(tile.group<0||groups[tile.group].every(function(id){return s.board[id].level===0;}));});
 properties.sort(function(a,b){return strategicValue(s,a,player,analysis)/a.price-strategicValue(s,b,player,analysis)/b.price;});
 if(!s.debt.offered)s.debt.offered=[];
 for(index=0;index<properties.length;index++){
  var property=properties[index];
  if(s.debt.offered.indexOf(property.id)>=0)continue;
  s.debt.offered.push(property.id);
  for(var buyer=0;buyer<s.players.length;buyer++){
   if(buyer===player||s.players[buyer].out)continue;
   var offer={from:player,to:buyer,give:[property.id],want:[],cashGive:0,cashWant:Math.floor(property.price*.7)};
   if(!validOffer(s,offer))continue;
   if(buyer===0){if(submitOffer(s,offer))return true;continue;}
   var refusal=botTradeReason(s,offer);if(refusal)return rejectBotTrade(s,offer,refusal);
 if(accepts(s,offer))return executeOffer(s,offer);
  }
 }
 // The same 50% bank sale available to the human is also a last resort for bots.
 if(properties.length){var sale=properties[0];sale.owner=null;s.players[player].cash+=Math.floor(sale.price/2);log(s,s.players[player].name+' bán '+sale.name+' cho ngân hàng.');return true;}
 return bankrupt(s);
}
function botTrade(s,p){var analysis=analyzeBoard(s,p);if(s.tradeTurn!==s.turnSerial){var swap=saturatedSwap(s,p,analysis)||mutualSwap(s,p,analysis);if(swap){s.tradeTurn=s.turnSerial;return swap.to===0?submitOffer(s,swap):executeOffer(s,swap);}}if(s.tradeTurn===s.turnSerial)return false;s.tradeTurn=s.turnSerial;var mine=owned(s,p),others=s.board.filter(function(t){return t.owner!==null&&t.owner!==p&&t.group>=0&&mine.some(function(x){return x.group===t.group;});});for(var i=0;i<others.length;i++){var t=others[i],o={from:p,to:t.owner,give:[],want:[t.id],cashGive:Math.ceil(t.price*1.4),cashWant:0};if(s.players[p].cash-o.cashGive>=300&&validOffer(s,o)){if(o.to===0){if(submitOffer(s,o))return true;continue;}if(accepts(s,o))return executeOffer(s,o);}}return false;}

function bot(s){
 var actor=s.phase==='auction'?s.auction.actor:s.phase==='debt'?s.debt.player:s.turn;
 if(actor===0||s.winner!==null||s.players[actor].out)return false;
 var player=s.players[actor],difficulty=player.difficulty||s.difficulty;
 var analysis=analyzeBoard(s,actor),personalReserve=roster.forSeat('typhu',s,actor).reserve;
 var extreme=['expert','extreme','master'].indexOf(difficulty)>=0,strategic=extreme||difficulty==='hard'||difficulty==='medium',reserve=strategic?analysis.reserve:({easy:650,'super-easy':800}[difficulty]||350);
 if(difficulty==='medium')reserve=Math.max(250,reserve*.7);
 reserve+=personalReserve*(difficulty==='easy'?.35:1);analysis.reserve=reserve;
 if(s.phase==='roll'){
  if(player.jail&&(extreme||difficulty==='hard')&&(player.free||analysis.unowned>8&&player.cash-50>reserve)&&analysis.expectedLoss<150)return release(s);
  return roll(s);
 }
 if(s.phase==='buy'){
  var property=s.board[player.pos],value=extreme?extremeValue(s,property,actor,analysis):strategic?strategicValue(s,property,actor,analysis):property.price;
  return player.cash-property.price>reserve&&property.price<=value?buy(s):auction(s);
 }
 if(s.phase==='auction'){
  var tile=s.board[s.auction.kind==='building'?s.auction.targets[actor]:s.auction.tile];
  if(!tile)return advanceBotBid(s,null);
  var value=s.auction.kind==='building'?purchaseBuildCost(s,tile):extreme?extremeValue(s,tile,actor,analysis):strategic?strategicValue(s,tile,actor,analysis):tile.price*(difficulty==='easy'?.65:.8);
  if(difficulty==='medium')value=Math.min(value,tile.price*1.25);
  var limit=Math.min(player.cash-reserve,value*(s.auction.kind==='building'?1:roster.propertyFactor(tile,roster.forSeat('typhu',s,actor).number)));
  return advanceBotBid(s,s.auction.bid+10<=limit?s.auction.bid+10:null);
 }
 if(s.phase==='debt')return liquidateForDebt(s,actor,analysis);
 if(s.phase==='end'){
  // Novices do not proactively assemble monopolies through trades.
  if(strategic?strategicTrade(s,actor,analysis):difficulty!=='easy'&&difficulty!=='super-easy'&&botTrade(s,actor))return true;
  if(extreme){var plan=extremeBuildPlan(s,actor,analysis);if(plan&&build(s,plan.id,false))return true;}
  if(difficulty==='hard'&&strategicBuild(s,actor,analysis))return true;
  if(!extreme&&difficulty!=='hard'&&difficulty!=='super-easy'&&player.cash>Math.max(reserve,600)){
   var assets=owned(s,actor);for(var index=0;index<assets.length;index++){
    if(difficulty==='easy'&&(player.easyBuildTurn===s.turnSerial||player.cash-purchaseBuildCost(s,assets[index])<reserve))continue;
    if(build(s,assets[index].id,false)){if(difficulty==='easy')player.easyBuildTurn=s.turnSerial;return true;}
   }
  }
  return end(s);
 }
 return false;
}
function chooseStarter(s){var candidates=s.players.map(function(_,i){return i;}),best,leaders,attempt=0;while(candidates.length>1&&attempt++<100){best=0;leaders=[];candidates.forEach(function(i){var total=2+Math.floor(random(s)*6)+Math.floor(random(s)*6);log(s,s.players[i].name+' tung chọn lượt: '+total);if(total>best){best=total;leaders=[i];}else if(total===best)leaders.push(i);});candidates=leaders;}s.turn=candidates[0];s.roundRemaining=s.players.map(function(_,i){return i;});s.roundStart=s.turn;log(s,s.players[s.turn].name+' đi trước.');return s.turn;}
function canBuild(s,id,p){var t=s.board[id];if(!t||t.owner!==p||t.type!=='land'||s.turn!==p||['roll','end'].indexOf(s.phase)<0||!full(s,p,t.group)||t.level>=5||s.players[p].cash<purchaseBuildCost(s,t))return false;return t.level===Math.min.apply(null,groups[t.group].map(function(i){return s.board[i].level;}))&&(t.level===4?s.hotels>0:s.houses>0);}
function canSell(s,id,p){var t=s.board[id];if(!t||t.owner!==p||t.type!=='land'||!t.level||['roll','end','debt'].indexOf(s.phase)<0||(s.phase==='debt'?s.debt.player:s.turn)!==p)return false;return t.level===Math.max.apply(null,groups[t.group].map(function(i){return s.board[i].level;}))&&(t.level!==5||s.houses>=4);}
function sellGroup(s,id,p){var t=s.board[id];if(!t||t.owner!==p||t.group<0||['roll','end','debt'].indexOf(s.phase)<0||(s.phase==='debt'?s.debt.player:s.turn)!==p)return false;var group=groups[t.group].map(function(i){return s.board[i];});if(!group.some(function(x){return x.level>0;})||group.some(function(x){return x.owner!==p;}))return false;group.forEach(function(x){s.players[p].cash+=(x.level===5?5:x.level)*buildCost(s,x)/2;if(x.level===5)s.hotels++;else s.houses+=x.level;x.level=0;});log(s,s.players[p].name+' thanh lý công trình cả nhóm.');return true;}
function debtSalePlan(s){
 if(s.phase!=='debt'||s.debt.player!==0)return null;
 var simulation=JSON.parse(JSON.stringify(s)),steps=[],raised=0,loss=0;
 var shortfall=Math.max(0,s.debt.amount-s.players[0].cash);
 function portfolioRent(state){
  return owned(state,0).reduce(function(total,tile){return total+rent(state,tile);},0);
 }
 while(raised<shortfall){
  var before=portfolioRent(simulation),best=null;
  function consider(tile,method,label){
   var copy=JSON.parse(JSON.stringify(simulation));
   if(!method(copy))return;
   var amount=copy.players[0].cash-simulation.players[0].cash;
   var lost=Math.max(0,before-portfolioRent(copy));
   var score=(lost+1)/Math.min(amount,shortfall-raised);
   if(!best||score<best.score)best={state:copy,amount:amount,lost:lost,score:score,label:label};
  }
  owned(simulation,0).forEach(function(tile){
   if(tile.level){
    if(canSell(simulation,tile.id,0))consider(tile,function(state){return build(state,tile.id,true);},'Bán '+(tile.level===5?'khách sạn':'1 nhà')+' ở '+tile.name);
    if(tile.level===5&&simulation.houses<4)consider(tile,function(state){return sellGroup(state,tile.id,0);},'Thanh lý công trình nhóm '+tile.name);
   }else if(canTransfer(simulation,0,[tile.id])){
    consider(tile,function(state){return sellToBank(state,[tile.id]);},'Bán '+tile.name+' cho ngân hàng');
   }
  });
  if(!best)break;
  simulation=best.state;raised+=best.amount;loss+=best.lost;steps.push({label:best.label,amount:best.amount,lost:best.lost});
 }
 return {steps:steps,raised:raised,loss:loss,shortfall:shortfall};
}
function checkGoal(s){
 if(s.winner!==null||s.mode!=='target'||['roll','end','buy'].indexOf(s.phase)<0)return false;
 var target=Number(s.assetTarget)||10000;
 var eligible=s.players.map(function(p,i){return {id:i,value:p.out?-1:wealth(s,i),cash:p.cash};}).filter(function(p){return p.value>=target;}).sort(function(a,b){return b.value-a.value||b.cash-a.cash;});
 if(!eligible.length)return false;
 s.winner=eligible[0].id;s.winners=eligible.filter(function(p){return p.value===eligible[0].value&&p.cash===eligible[0].cash;}).map(function(p){return p.id;});
 s.phase='finished';s.endReason='asset-target';log(s,s.players[s.winner].name+' đạt mục tiêu tài sản '+target+'.');return true;
}
var api={saturationInfo:saturationInfo,syncSaturation:syncSaturation,extremeBuildPlan:extremeBuildPlan,extremeValue:extremeValue,marketInfo:marketInfo,syncMarket:syncMarket,marketRentFactor:marketRentFactor,purchaseBuildCost:purchaseBuildCost,tradeExplanation:tradeExplanation,botTradeReason:botTradeReason,showdownInfo:showdownInfo,syncShowdown:syncShowdown,goReward:goReward,buildCost:buildCost,mapRentFactor:mapRentFactor,rulesForMap:rulesForMap,maps:maps,mapConfig:mapConfig,taxAmount:taxAmount,debtSalePlan:debtSalePlan,setAuctionLimit:setAuctionLimit,analyzeBoard:analyzeBoard,strategicValue:strategicValue,sellToBank:sellToBank,saleChance:saleChance,playerNames:playerNames,rentFactor:rentFactor,checkEnd:finish,checkGoal:checkGoal,sellGroup:sellGroup,canBuild:canBuild,canSell:canSell,chooseStarter:chooseStarter,validOffer:validOffer,canTradeDuringTurn:canTradeDuringTurn,submitOffer:submitOffer,answerOffer:answerOffer,accepts:accepts,wealth:wealth,endQuick:endQuick,create:create,roll:roll,buy:buy,auction:auction,bid:bid,build:build,end:end,release:release,trade:trade,bot:bot,rent:rent,owned:owned,resolveDebt:resolveDebt,bankrupt:bankrupt};['setAuctionLimit','sellToBank','roll','buy','auction','bid','build','sellGroup','end','release','trade','submitOffer','answerOffer','resolveDebt','bankrupt','bot'].forEach(function(name){var action=api[name];api[name]=function(){syncSaturation(arguments[0]);syncShowdown(arguments[0]);syncMarket(arguments[0]);var ok=action.apply(null,arguments);if(ok!==false){checkGoal(arguments[0]);syncSaturation(arguments[0]);syncShowdown(arguments[0]);}return ok;};});if(typeof module!=='undefined')module.exports=api;else root.TyPhu=api;
}(this));

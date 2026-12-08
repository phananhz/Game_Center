(function(root){
 'use strict';
 var names={"uno":["Mây","Nắng","Kem","Minh Anh","Gia Huy","Ngọc Linh","Gió","Mưa","Sương","Sao","Trăng","Bông","Cốm","Mít","Na","Dâu","Cam","Quýt","Mơ","Đào","Tùng","Trúc","Mai","Lan","Sen","Hạ","Thu","Đông","Xuân","Biển","Sóng","Cát","Núi","Suối","Rừng","Chớp","Bão","Tuyết","Ngân","Lam","Hổ Phách","San Hô","Thiên Thanh","Bình Minh","Hoàng Hôn","Hải Âu","Sơn Ca","Bách","Nhật","An Nhiên"],"typhu":["Minh Anh","Hoàng Nam","Thu Hà","Gia Huy","Ngọc Linh","Tuấn Kiệt","Bảo Ngọc","Quang Minh","Khánh Linh","Đức Anh","Phương Anh","Hải Đăng","Thanh Trúc","Nhật Minh","Thảo Vy","Anh Khoa","Hà My","Trung Kiên","Ngọc Anh","Minh Quân","Bảo An","Đình Phong","Khánh An","Hữu Phúc","Mai Chi","Duy Khánh","Tú Anh","Hoàng Long","Kim Ngân","Đức Huy","Yến Nhi","Quốc Bảo","Ngọc Hân","Thành Đạt","Bích Ngọc","Minh Khang","Hương Giang","Thiên Phúc","Ánh Dương","Nam Phong","Diệu Linh","Chí Thành","Hồng Nhung","Tiến Dũng","Bảo Châu","Đăng Khoa","Phương Thảo","Hải Nam","Quỳnh Anh","An Khang"]};
 var styles={uno:[
  ['Tấn công','Ưu tiên lá chặn lượt khi có cơ hội.','Một lá bài có thể đổi cả thế trận.','Đến lúc tăng nhịp rồi!'],
  ['Kiên nhẫn','Giữ lá đổi màu cho thời điểm cần thiết.','Cứ bình tĩnh, mình chơi từng lá thôi.','Mình còn vài phương án để xoay màu.'],
  ['Xả điểm','Ưu tiên đưa lá nhiều điểm ra khỏi tay.','Tay bài gọn thì đường đi cũng thoáng.','Bớt một lá, thêm một cơ hội.'],
  ['Đọc nhịp','Chú ý chiều chơi và số bài công khai.','Mình sẽ theo sát nhịp bàn này.','Đổi chiều cũng là một cách mở đường.'],
  ['Gom màu','Giữ tay bài có nhiều nước đi liên tiếp.','Chọn màu hợp tay là đã có lợi thế.','Mình đang nối các nước đi lại.'],
  ['Linh hoạt','Cân nhắc giữa giữ lá và tạo sức ép.','Mỗi lượt là một bài toán mới.','Để xem nước này mở ra điều gì.']
 ],typhu:[
  ['Săn đấu giá','Sẵn sàng tranh giá nhưng vẫn giữ tiền dự phòng.','Đấu giá vui nhất là biết lúc nào nên dừng.','Mình sẽ cân nhắc giá trị ô này.'],
  ['Giữ tiền','Ưu tiên thanh khoản để chống các khoản thuê lớn.','Tiền dự phòng là đường lui của mình.','Giữ được tiền cũng là một nước đi.'],
  ['Kiến thiết','Ưu tiên công trình tạo nguồn thu bền vững.','Đất tốt cần một kế hoạch xây dựng tốt.','Mình đang tính bước đầu tư tiếp theo.'],
  ['Gom ga','Ưu tiên kết nối các nhà ga khi hợp ngân sách.','Các tuyến đường sắt là hướng đầu tư của mình.','Kết nối đúng tài sản sẽ tạo khác biệt.'],
  ['Đàm phán','Tìm trao đổi có lợi cho cả hai, không bán rẻ nhóm mạnh.','Một giao dịch tốt phải có lợi cho hai phía.','Có lẽ chúng ta tìm được một trao đổi hợp lý.'],
  ['Linh hoạt','Quan tâm dịch vụ và cân bằng danh mục tài sản.','Mình chọn cơ hội theo tình hình bàn cờ.','Không phải lúc nào mua nhiều cũng là tốt.']
 ]};
 var reserves=[0,180,70,90,120,110];
 var archetypes={uno:['Áp lực','Dẫn nhịp','Giữ lá mạnh','Xả điểm','Đổi hướng','Gom màu','Chặn đích','Nối chuỗi','Kiên định','Cân bằng'],typhu:['Đấu giá','Dự phòng','Xây dựng','Đường sắt','Dịch vụ','Thương lượng','Gom nhóm','Đầu tư đều','Chớp cơ hội','Danh mục']};
 var variants=['thận trọng','chớp thời cơ','bền bỉ','tạo sức ép','giữ đường lui'];
 var detail={uno:['tạo sức ép bằng lá đặc biệt','chọn màu để dẫn nhịp','giữ lá đổi màu','xả các lá nhiều điểm','tận dụng đảo chiều','giữ tay bài cùng màu','chặn người sắp hết bài','nối các nước đi của mình','ưu tiên đường đi ổn định','cân bằng tấn công và giữ bài'],
  typhu:['tranh đấu giá có tính toán','giữ tiền dự phòng','đầu tư công trình','gom nhà ga','kết nối điện và nước','trao đổi tài sản','hoàn thành nhóm màu','phân bổ đầu tư đều','tận dụng cơ hội đúng giá','cân bằng danh mục tài sản']};
 function get(game,number){
  if(!names[game]||number<1||number>50||number%1)return null;
  var i=number-1,a=i%10,v=Math.floor(i/10),legacy=styles[game][i],style=legacy?legacy[0]:archetypes[game][a]+' · '+variants[v];
  var description=legacy?legacy[1]:'Ưu tiên '+detail[game][a]+', phong cách '+variants[v]+'.';
  return {id:game+'-'+number,number:number,seat:number,name:names[game][i],style:style,description:description,
   opening:legacy?legacy[2]:'Mình thích '+detail[game][a]+'. Cùng thử một ván nhé!',play:legacy?legacy[3]:'Mình sẽ '+detail[game][a]+' khi có cơ hội.',
   avatar:'/avatars/bots/'+game+'-'+number+'.svg',reserve:i<6?reserves[i]:40+(i*37)%190,
   attack:i<6?0:((a*3+v*2)%11-3)*.65,wild:i<6?0:-2-((a+v)%5),points:i<6?0:.05+((a*2+v)%7)*.025,
   color:((i*3)%7)*.12,preferredGroup:i<6?null:i%8,land:i<6?1:.93+(i%5)*.035,
   rail:i===3?1.25:i<6?1:.9+(i%7)*.055,utility:i===5?1.2:i<6?1:.92+((i*3)%7)*.055,
   build:i===2?1.12:i===1?.95:i<6?1:.91+(i%8)*.035,trade:i<6?1:.96+(i%7)*.015};
 }
 function valid(game,ids,count){return names[game]&&Array.isArray(ids)&&ids.length===count&&ids.every(function(n,i){return typeof n==='number'&&n%1===0&&n>=1&&n<=50&&ids.indexOf(n)===i;});}
 function forSeat(game,state,seat){return get(game,state&&state.botIds?state.botIds[seat]:seat);}
 function assign(game,state,ids){
  var count=game==='uno'?(state.hands.length?state.hands.length-1:ids.length):state.players.length-1;
  if(!valid(game,ids,count))return false;
  state.botIds=[0].concat(ids);state.botNames=['Bạn'].concat(ids.map(function(n){return get(game,n).name;}));
  if(game==='typhu')state.players.forEach(function(p,i){if(i)p.name=state.botNames[i];});return true;
 }
 var fallbackSeed=0;
 function pick(game,count){
  if(!names[game])return [];count=Math.max(1,Math.min(50,Math.floor(Number(count)||1)));
  var ids=names[game].map(function(_,i){return i+1;}),cryptoApi=root.crypto||root.msCrypto||(typeof crypto!=='undefined'?crypto:null);
  if(!cryptoApi||typeof cryptoApi.getRandomValues!=='function')cryptoApi=null;
  fallbackSeed=(fallbackSeed+Date.now()+2654435761)>>>0;if(!fallbackSeed)fallbackSeed=1;
  function randomIndex(size){
   var limit=Math.floor(4294967296/size)*size,value;
   do{if(cryptoApi&&cryptoApi.getRandomValues){try{var bytes=new Uint32Array(1);cryptoApi.getRandomValues(bytes);value=bytes[0];}catch(ignore){cryptoApi=null;}}
    if(!cryptoApi){var x=fallbackSeed|0;x^=x<<13;x^=x>>>17;x^=x<<5;fallbackSeed=x>>>0;value=fallbackSeed;}
   }while(value>=limit);return value%size;
  }
  for(var i=ids.length-1;i>0;i--){var j=randomIndex(i+1),tmp=ids[i];ids[i]=ids[j];ids[j]=tmp;}return ids.slice(0,count);
 }
 function list(game){return names[game]?names[game].map(function(_,i){return get(game,i+1);}):[];}
 function line(game,seat,event){
  var bot=get(game,seat);if(!bot)return '';
  if(event==='win')return 'Một ván hay! Hẹn bạn ở lần tái đấu.';
  if(event==='lose')return 'Bạn chơi tốt đấy. Lần tới mình sẽ thử cách khác.';
  if(event==='uno')return 'UNO! Chỉ còn một lá nữa thôi.';
  if(event==='debt')return 'Mình cần xoay lại tài sản để xử lý khoản nợ này.';
  if(event==='auction')return 'Mình sẽ đặt giá trong khả năng của mình.';
  return event==='play'?bot.play:bot.opening;
 }
 function unoBias(card,number){
  var bot=get('uno',number);if(!bot)return 0;var i=number-1,attack=['skip','reverse','+2','+4'].indexOf(card.v)>=0;
  var points=card.c==='wild'?50:/^[0-9]$/.test(card.v)?Number(card.v):20;
  if(i===0)return attack?6:0;if(i===1)return card.c==='wild'?-7:attack?-2:3;
  if(i===2)return points*.18;if(i===3)return card.v==='reverse'?5:attack?2:0;
  if(i===4)return card.c==='wild'?-6:3;if(i===5)return points*.1+(attack?1:0);
  return (attack?bot.attack:0)+(card.c==='wild'?bot.wild:bot.color)+points*bot.points+(card.v==='reverse'?(i%5)*.4:0);
 }
 function propertyFactor(tile,number){var bot=get('typhu',number);if(!bot)return 1;if(number===1)return 1.08;return tile.type==='rail'?bot.rail:tile.type==='utility'?bot.utility:bot.land;}
 function buildWeight(number,tile){var bot=get('typhu',number);return bot?bot.build*(tile&&bot.preferredGroup!==null&&tile.group===bot.preferredGroup?1.1:1):1;}
 var api={pick:pick,valid:valid,assign:assign,forSeat:forSeat,get:get,list:list,line:line,unoBias:unoBias,propertyFactor:propertyFactor,buildWeight:buildWeight};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.BotRoster=api;
}(this));

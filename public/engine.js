(function (root) {
  'use strict';
  var roster=typeof module!=='undefined'&&module.exports?require('./bots'):root.BotRoster;
  var colors = ['red', 'yellow', 'green', 'blue'];
  function shuffle(a) { var i, j, t; for (i = a.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function deck() { var a = [], c, v, k; for (c = 0; c < 4; c++) { a.push({c:colors[c],v:'0'}); for (v = 1; v <= 12; v++) { for (k = 0; k < 2; k++) a.push({c:colors[c],v:v < 10 ? String(v) : ['skip','reverse','+2'][v-10]}); } } for (k = 0; k < 4; k++) { a.push({c:'wild',v:'wild'}); a.push({c:'wild',v:'+4'}); } return shuffle(a); }
  function next(s, steps) { return (s.turn + s.direction * steps + s.hands.length * 4) % s.hands.length; }
  function draw(s, p, count) { var i, top; for (i = 0; i < count; i++) { if (!s.deck.length && s.pile.length > 1) { top = s.pile.pop(); s.deck = shuffle(s.pile); s.pile = [top]; } if (s.deck.length) s.hands[p].push(s.deck.pop()); } }
  var playerNames = ['Bạn','Mây','Nắng','Kem','Minh Anh','Gia Huy','Ngọc Linh'];
  function create(bots, difficulty, lineup) {
    bots = Math.max(1, Math.min(6, Math.floor(Number(bots) || 1)));
    var s = {version:1,classic:true,deck:deck(),pile:[],hands:[],turn:0,direction:1,color:'red',winner:null,drawn:null,difficulty:difficulty,log:[],moves:0};
    if(lineup&&lineup.length===bots)roster.assign('uno',s,lineup);
    var p, first, candidates = [], round, highest, leaders, number;
    for (p=0;p<=bots;p++) candidates.push(p);
    for (round=0;candidates.length>1&&round<20;round++) {
      highest=-1;leaders=[];
      for(p=0;p<candidates.length;p++) {
        var candidateCard=s.deck[(p+round*7)%s.deck.length];number=(/^[0-9]$/).test(candidateCard.v)?Number(candidateCard.v):0;
        log(s,name(s,candidates[p])+' rút số chọn người chia: '+number);
        if(number>highest){highest=number;leaders=[candidates[p]];}
        else if(number===highest)leaders.push(candidates[p]);
      }
      candidates=leaders;
    }
    s.dealer=candidates[Math.floor(Math.random()*candidates.length)];
    s.turn=(s.dealer+1)%(bots+1);
    for(p=0;p<=bots;p++){s.hands.push([]);draw(s,p,7);}
    do {first=s.deck.pop();if(first.v==='+4')s.deck.unshift(first);}while(first.v==='+4');
    s.pile.push(first);s.color=first.c;
    if(first.v==='reverse'){s.direction=-1;s.turn=s.dealer;}
    if(first.v==='skip')s.turn=next(s,1);
    if(first.v==='+2'){draw(s,s.turn,2);s.turn=next(s,1);}
    if(first.v==='wild'){
      if(s.turn===0){s.openingColor=true;s.color='red';}
      else s.color=bestColor(s.hands[s.turn]);
    }
    log(s,name(s,s.dealer)+' chia bài. '+name(s,s.turn)+' đi trước.');
    return s;
  }
  function beginAction(s){s.unoPending=null;}
  function callUno(s,p){
    if(s.winner!==null||s.unoPending!==p||s.hands[p].length!==1)return false;
    s.unoPending=null;log(s,name(s,p)+' hô UNO!');return true;
  }
  function catchUno(s,p){
    var target=s.unoPending;
    if(s.winner!==null||typeof target!=='number'||target===p||!s.hands[p]||s.hands[target].length!==1)return false;
    draw(s,target,2);s.unoPending=null;log(s,name(s,p)+' bắt lỗi '+name(s,target)+' quên UNO: rút 2 lá.');return true;
  }
  function chooseOpeningColor(s,color){
    if(!s.openingColor||colors.indexOf(color)<0)return false;
    s.color=color;s.openingColor=false;return true;
  }
  function resolveDrawFour(s,p,challenge){
    var pending=s.pendingDrawFour;
    if(!pending||s.turn!==p||pending.victim!==p||s.winner!==null)return false;
    beginAction(s);s.pendingDrawFour=null;
    var guilty=challenge&&pending.illegal;
    var recipient=guilty?pending.actor:p,count=guilty?4:challenge?6:4;
    draw(s,recipient,count);
    s.lastChallenge={challenger:p,actor:pending.actor,reviewed:p!==0||!challenge,challenged:challenge,guilty:guilty,cards:challenge?pending.cards:[],color:pending.color,count:count,recipient:recipient};
    log(s,challenge?(guilty?'Thách thức đúng: ':'Thách thức sai: ')+name(s,recipient)+' rút '+count+' lá.':name(s,p)+' nhận 4 lá và mất lượt.');
    s.turn=guilty?p:next(s,1);
    if(!s.hands[pending.actor].length)s.winner=pending.actor;
    s.moves++;return true;
  }
  function legal(s, p, index) { var card = s.hands[p][index], top = s.pile[s.pile.length-1], i; if (s.pendingDrawFour||s.openingColor)return false; if (!card || s.winner !== null || s.turn !== p || (s.drawn !== null && index !== s.drawn)) return false; if (card.v === '+4') { if(s.classic)return true; for (i = 0; i < s.hands[p].length; i++) if (s.hands[p][i].c === s.color) return false; return true; } return card.c === 'wild' || card.c === s.color || card.v === top.v; }
  function log(s, message) { s.log.push(message); if (s.log.length > 30) s.log.shift(); }
  function name(s,p) { var bot=p?roster.forSeat('uno',s,p):null;return bot?bot.name:playerNames[p]||'Người chơi '+(p+1); }
  function play(s, p, index, color, uno) { if (!legal(s,p,index)) return false; var card = s.hands[p][index], steps = 1, oldColor=s.color, evidence=s.hands[p].slice(), illegalFour=card.v==='+4'&&s.hands[p].some(function(c){return c.c===oldColor;}); if (card.c === 'wild' && colors.indexOf(color) < 0) return false; beginAction(s);s.hands[p].splice(index,1); s.pile.push(card); s.color = card.c === 'wild' ? color : card.c; s.drawn = null; s.moves++; log(s,name(s,p)+' đánh '+label(card)+'.'); if (s.hands[p].length === 1) { if (!uno && s.classic) {s.unoPending=p;log(s,name(s,p)+' còn 1 lá, chưa hô UNO.');} else if (!uno) { draw(s,p,2); log(s,name(s,p)+' quên hô UNO, rút 2 lá.'); } else log(s,name(s,p)+' hô UNO!'); } if (s.hands[p].length === 0 && !(s.classic&&card.v==='+4')) s.winner = p;
    if (card.v === 'reverse') { s.direction *= -1; if (s.hands.length === 2) steps = 2; }
    s.lastAction = {actor:p, type:'play', card:label(card), skipped:null, penalty:0};
    if (card.v === 'skip') { steps = 2; s.lastAction.skipped = next(s,1); log(s,name(s,next(s,1))+' bị cấm lượt.'); }
    if(s.classic&&card.v==='+4'){var victimFour=next(s,1);s.pendingDrawFour={actor:p,victim:victimFour,illegal:illegalFour,cards:evidence,color:oldColor};s.turn=victimFour;return true;}
    if (card.v === '+2' || card.v === '+4') { var victim = next(s,1); s.lastAction.skipped = victim; s.lastAction.penalty = card.v === '+2' ? 2 : 4; draw(s,victim,s.lastAction.penalty); log(s,name(s,victim)+' rút '+s.lastAction.penalty+' lá và mất lượt.'); steps = 2; }
    s.turn = next(s,steps); return true; }
  function take(s,p) { if(s.pendingDrawFour||s.openingColor)return false; if (s.turn !== p || s.winner !== null || s.drawn !== null) return false; beginAction(s);var before = s.hands[p].length; draw(s,p,1); s.drawn = s.hands[p].length > before ? before : null; s.moves++; log(s,name(s,p)+' rút bài.'); if (s.drawn === null || !legal(s,p,s.drawn)) { s.drawn = null; s.turn = next(s,1); } return true; }
  function pass(s,p) { if (s.turn !== p || s.drawn === null || s.winner !== null) return false; s.drawn = null; s.turn = next(s,1); return true; }
  function bestColor(hand) { var counts = [0,0,0,0], i, n = 0; for (i=0;i<hand.length;i++) if (colors.indexOf(hand[i].c)>=0) counts[colors.indexOf(hand[i].c)]++; for(i=1;i<4;i++) if(counts[i]>counts[n]) n=i; return colors[n]; }
  function points(card) { return card.c === 'wild' ? 50 : (/^[0-9]$/).test(card.v) ? Number(card.v) : 20; }
  function hardMove(s,p,options) {
    var i,j,card,remaining,color,count,score,best=-Infinity,choice=null,target,threat;
    // Only our own hand, opponents' public card counts and the public pile.
    for(i=0;i<options.length;i++) {
      card=s.hands[p][options[i]];remaining=[];
      for(j=0;j<s.hands[p].length;j++) if(j!==options[i]) remaining.push(s.hands[p][j]);
      color=card.c==='wild'?bestColor(remaining):card.c;count=0;
      for(j=0;j<remaining.length;j++) if(remaining[j].c===color) count++;
      target=card.v==='reverse'&&s.hands.length>2?next(s,s.hands.length-1):next(s,1);
      threat=s.hands[target].length<=2;
      score=count*5+points(card)*0.12+personalityScore(card,p,s);
      if(card.c==='wild')score-=18;
      if(card.v==='skip'||card.v==='+2'||card.v==='+4'||(card.v==='reverse'&&s.hands.length===2)) score+=threat?45:3;
      if(card.v==='reverse'&&s.hands.length>2) {
        if(s.hands[next(s,1)].length<=2)score+=24;
        if(threat)score-=25;
      }
      if(remaining.length===1 && (remaining[0].c===color || remaining[0].c==='wild' || remaining[0].v===card.v))score+=22;
      if(!remaining.length)score+=10000;
      if(score>best){best=score;choice={index:options[i],color:color};}
    }
    return choice;
  }
  // Small deterministic search over our own hand. Opponent hands and draw order
  // never enter the decision; attack targets use only public hand sizes.
  function advancedMove(s,p,options){
    var depth=s.hands[p].length>12?2:s.difficulty==='master'?4:s.difficulty==='extreme'?3:2;
    function future(hand,color,value,left){
      if(!left||!hand.length)return 0;
      var best=0;
      var indices=[];for(var k=0;k<hand.length;k++)if(hand[k].c==='wild'||hand[k].c===color||hand[k].v===value)indices.push(k);
      indices.sort(function(a,b){return points(hand[b])-points(hand[a]);});indices=indices.slice(0,6);
      for(var at=0;at<indices.length;at++){
        var i=indices[at],card=hand[i];if(card.c!=='wild'&&card.c!==color&&card.v!==value)continue;
        var remaining=hand.slice();remaining.splice(i,1);
        var nextColor=card.c==='wild'?bestColor(remaining):card.c;
        var gain=8+points(card)*.08+(remaining.length===0?80:0)+future(remaining,nextColor,card.v,left-1)*.65;
        if(gain>best)best=gain;
      }
      return best;
    }
    var choice=null,best=-Infinity;
    options.slice().sort(function(a,b){return points(s.hands[p][b])-points(s.hands[p][a]);}).slice(0,12).forEach(function(index){
      var card=s.hands[p][index],hand=s.hands[p].slice();hand.splice(index,1);
      var candidates=card.c==='wild'?colors:[card.c];
      candidates.forEach(function(color){
        var score=hardMove(s,p,[index]); // The base heuristic already respects turn direction.
        var target=card.v==='reverse'&&s.hands.length>2?next(s,s.hands.length-1):next(s,1),threat=s.hands[target].length;
        var attacks=card.v==='skip'||card.v==='+2'||card.v==='+4'||card.v==='reverse'&&s.hands.length===2;
        var ownColor=hand.filter(function(c){return c.c===color;}).length;
        var value=future(hand,color,card.v,depth)*(2+(s.aiStrength||0)*.12)+ownColor*5+points(card)*.15+personalityScore(card,p,s)*.5;
        if(card.c==='wild')value-=15;
        if(attacks)value+=threat===1?100:threat===2?40:3;
        if(card.v==='reverse'&&s.hands.length>2&&s.hands[next(s,1)].length===1)value+=50;
        // Do not bluff +4 into a challenge when holding the current color.
        if(card.v==='+4'&&s.hands[p].some(function(c){return c.c===s.color;}))value-=160;
        if(hand.length===0)value+=10000;
        if(score&&score.color===color)value+=2;
        if(value>best){best=value;choice={index:index,color:color};}
      });
    });return choice;
  }
  function superEasyBot(s) {
    var p=s.turn,options=[],gentle=[],i,card;
    for(i=0;i<s.hands[p].length;i++)if(legal(s,p,i)) {
      options.push(i);card=s.hands[p][i];
      if((/^[0-9]$/).test(card.v)||card.v==='wild')gentle.push(i);
    }
    // Same deal and rules as other levels. Weak decisions only:
    // often draw voluntarily, pass a playable draw, and prefer non-attack cards.
    if(s.drawn!==null && (!options.length || Math.random()<0.8))return pass(s,p);
    if(s.drawn===null && (!options.length || Math.random()<0.72))return take(s,p);
    if(!options.length)return pass(s,p);
    if(gentle.length)options=gentle;
    return play(s,p,options[Math.floor(Math.random()*options.length)],colors[Math.floor(Math.random()*4)],Math.random()>=0.4);
  }
  function personalityScore(card,player,state){var bot=roster.forSeat('uno',state,player);return bot?roster.unoBias(card,bot.number):0;}
  function bot(s) { if (s.turn === 0 || s.winner !== null) return false; if(s.pendingDrawFour)return resolveDrawFour(s,s.turn,['expert','extreme','master'].indexOf(s.difficulty)>=0?false:Math.random()<.35);if(s.openingColor)return chooseOpeningColor(s,bestColor(s.hands[s.turn]));if(typeof s.unoPending==='number'&&s.unoPending!==s.turn&&Math.random()<(s.difficulty==='super-easy'?.15:s.difficulty==='easy'?.3:.8))return catchUno(s,s.turn);if(s.difficulty==='super-easy')return superEasyBot(s); var p=s.turn, options=[],i,chosen,score,best=-999; for(i=0;i<s.hands[p].length;i++) if(legal(s,p,i)) options.push(i); if (!options.length) { take(s,p); return true; } if(['hard','expert','extreme','master'].indexOf(s.difficulty)>=0){var move=s.difficulty==='hard'?hardMove(s,p,options):advancedMove(s,p,options);return play(s,p,move.index,move.color,true);} chosen=options[Math.floor(Math.random()*options.length)]; if(s.difficulty==='medium') { for(i=0;i<options.length;i++) { var card=s.hands[p][options[i]]; score=(card.c==='wild'?-4:2)+personalityScore(card,p,s)*(s.difficulty==='easy'?.4:.75); if(card.c===bestColor(s.hands[p])) score+=2; if(['skip','reverse','+2','+4'].indexOf(card.v)>=0 && s.hands[next(s,1)].length<=2) score+=s.difficulty==='easy'?2:8; if(score>best) { best=score; chosen=options[i]; } } } return play(s,p,chosen,bestColor(s.hands[p]),true); }
  function label(card) { var names={red:'Đỏ',yellow:'Vàng',green:'Lục',blue:'Lam',wild:'Đổi màu'}, values={skip:'Cấm lượt',reverse:'Đảo chiều',wild:'Đổi màu'}; return (values[card.v]||card.v)+(card.c==='wild'?'':' '+names[card.c]); }
  function canCallUno(s,p) { var i; if(!s || s.winner!==null || s.turn!==p || s.hands[p].length!==2) return false; for(i=0;i<s.hands[p].length;i++) if(legal(s,p,i)) return true; return false; }
  function hint(s) { var options=[],i; if(s.turn!==0||s.winner!==null)return null; for(i=0;i<s.hands[0].length;i++)if(legal(s,0,i))options.push(i);return options.length?hardMove(s,0,options):null; }
  var api={name:name,advancedMove:advancedMove,names:playerNames,callUno:callUno,catchUno:catchUno,chooseOpeningColor:chooseOpeningColor,resolveDrawFour:resolveDrawFour,create:create,legal:legal,play:play,take:take,pass:pass,bot:bot,label:label,colors:colors,canCallUno:canCallUno,points:points,hint:hint}; if(typeof module!=='undefined' && module.exports) module.exports=api; else root.Uno=api;
}(this));



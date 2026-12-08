(function () {
  'use strict';
  var state = null, timer = null, selected = null, saved = null, storageKey = 'banchoi.uno.v1', modalReturn = null;
  var requiredChoiceVisible = false;
  var animating = false, reducedMotion = false, effectTimer = null;
  var unoArmed = false, noticedTurn = null, noticeTimer = null, unoTimer = null, transitionTimer = null;
  var paused = false, botPace = 1300, soundEnabled = false, audioContext = null;
  var stats = {played:0,wins:0,streak:0,bestStreak:0,points:0,recorded:{}};
  try {
    var storedStats = JSON.parse(localStorage.getItem('banchoi.stats.v1'));
    if(storedStats && typeof storedStats.played === 'number' && storedStats.recorded) stats = storedStats;
    soundEnabled = localStorage.getItem('banchoi.audio') === 'on';
    var storedPace = Number(localStorage.getItem('banchoi.pace'));
    if([700,1300,2000].indexOf(storedPace)>=0) botPace=storedPace;
  } catch(ignore) {}
  var motionChoice=null;try {motionChoice=localStorage.getItem('banchoi.motion');}catch(ignore){}
  reducedMotion=motionChoice==='reduce'||motionChoice!=='full'&&window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function el(id) { return document.getElementById(id); }
  function text(node, value) { node.textContent = value; }
  function show(id, visible) { el(id).hidden = !visible; }
  function modal(html) { requiredChoiceVisible=false;el('close-modal').hidden=false;clearTimeout(timer); modalReturn = document.activeElement; el('dialog-body').innerHTML = html; show('modal',true); el('close-modal').focus(); if(state) syncControls(); }
  function close() {
    if(requiredChoiceVisible)return;
    if(state&&state.lastChallenge&&!state.lastChallenge.reviewed){
      state.lastChallenge.reviewed=true;
      persist();
    }
    paused=false;
    show('modal',false);
    if(modalReturn&&modalReturn.focus)modalReturn.focus();
    if(state){syncControls();announceTurn();}
    if(!showRequiredChoice())schedule();
  }
  function valid(s) { return s && (!s.botIds||window.BotRoster&&Array.isArray(s.botIds)&&s.botIds[0]===0&&s.hands&&window.BotRoster.valid('uno',s.botIds.slice(1),s.hands.length-1)) && s.version===1 && s.hands && s.hands.length>=2 && s.hands.length<=7 && s.pile && s.pile.length && s.deck && typeof s.turn==='number' && s.turn>=0 && s.turn<s.hands.length; }
  try { saved = JSON.parse(localStorage.getItem(storageKey)); if(!valid(saved)) saved=null; } catch(e) { saved=null; }
  function persist() { try { localStorage.setItem(storageKey,JSON.stringify(state)); saved=state; text(el('save-status'),'Đã tự lưu ván trên máy.'); } catch(e) { text(el('save-status'),'Máy không cho phép lưu. Ván chỉ giữ khi trang đang mở.'); } }
  function updateStats() {
    if(window.ProfileUI)window.ProfileUI.refresh();
    var totals=window.GameStats.snapshot();
    text(el('stats-played'),totals.played);text(el('stats-wins'),totals.wins);
    text(el('stats-rate'),(totals.played?Math.round(totals.wins/totals.played*100):0)+'%');
    text(el('stats-streak'),totals.bestStreak);
  }
  function activate(nextState, deal) {
    clearTimeout(timer);clearTimeout(transitionTimer);clearTimeout(effectTimer);clearTimeout(unoTimer);
    requiredChoiceVisible=false;state=nextState;
    state.classic=true;if(window.ProfileUI)window.ProfileUI.apply();
    if(typeof state.drawn!=='number'||state.drawn%1!==0||state.drawn<0||state.drawn>=state.hands[state.turn].length)state.drawn=null;
    paused=false;unoArmed=false;noticedTurn=null;animating=false;selected=null;
    if(!state.id)state.id='game-'+Date.now()+'-'+Math.random().toString(36).slice(2);
    show('modal',false);el('action-toast').className='action-toast';el('uno-burst').className='uno-burst';
    animating = !!deal && !reducedMotion;
    render();
    if (animating) dealOpeningHand();
    else { if(state.lastChallenge&&!state.lastChallenge.reviewed)showChallengeResult();else if(!showRequiredChoice()){revealDrawnCard();finish();schedule();} }
  }
  function unlockAudio(ready) {
    if(!soundEnabled)return;
    try {
      var Audio = window.AudioContext || window.webkitAudioContext;
      if(!Audio) {soundEnabled=false;updateSoundButton();return;}
      if(!audioContext||audioContext.state==='closed')audioContext=new Audio();
      var context=audioContext;
      function done(){if(soundEnabled&&audioContext===context&&context.state!=='suspended'&&context.state!=='interrupted'&&context.state!=='closed'&&ready)ready(context);}
      if(context.state&&context.state!=='running'&&context.resume){
        var pending=context.resume();
        if(pending&&pending.then){pending.then(done,function(){});return;}
      }
      done();
    } catch(ignore) {}
  }
  function tone(kind) {
    unlockAudio(function(context){
      try {
        var frequencies=kind==='win'?[523,659,784,1047]:kind==='uno'?[659,880]:kind==='turn'?[587,784]:kind==='draw'?[330]:[440,554];
        var i,osc,gain,at=context.currentTime;
        for(i=0;i<frequencies.length;i++) {
          osc=context.createOscillator();gain=context.createGain();osc.type='sine';osc.frequency.value=frequencies[i];
          gain.gain.setValueAtTime(0.0001,at+i*.09);gain.gain.exponentialRampToValueAtTime(.055,at+i*.09+.01);gain.gain.exponentialRampToValueAtTime(.0001,at+i*.09+.16);
          osc.connect(gain);gain.connect(context.destination);
          (function(o,g){o.onended=function(){o.disconnect();g.disconnect();};}(osc,gain));
          osc.start(at+i*.09);osc.stop(at+i*.09+.18);
        }
      }catch(ignore) {}
    });
  }
  function updateSoundButton() {text(el('audio-toggle'),'Âm thanh: '+(soundEnabled?'Bật':'Tắt'));el('audio-toggle').setAttribute('aria-pressed',soundEnabled?'true':'false');}
  function cardNode(card, index) {
    var node=document.createElement(index===null?'div':'button'),symbol=document.createElement('span'),corner=document.createElement('span');
    var bottom=document.createElement('span'),type=document.createElement('span'),symbols={skip:'⊘',reverse:'↔',wild:'✦'};
    var labels={skip:'CẤM LƯỢT',reverse:'ĐẢO CHIỀU',wild:'ĐỔI MÀU','+2':'RÚT HAI','+4':'RÚT BỐN'};
    node.className='card '+card.c;symbol.className='symbol';text(symbol,symbols[card.v]||card.v);
    corner.className='corner';bottom.className='corner-bottom';type.className='card-type';
    text(corner,card.v==='wild'?'✦':symbols[card.v]||card.v);text(bottom,corner.textContent);text(type,labels[card.v]||'');
    node.appendChild(corner);node.appendChild(symbol);node.appendChild(bottom);node.appendChild(type);
    node.setAttribute('aria-label',Uno.label(card));
    if(index!==null){node.type='button';node.disabled=!Uno.legal(state,0,index);if(!node.disabled)node.className+=' playable';node.onclick=function(){choose(index);};}
    return node;
  }
  function seatPosition(p) {
    if (state.hands.length === 2) return 'north';
    if (state.hands.length === 3) return p === 1 ? 'west' : 'east';
    return ['south', 'west', 'north', 'east'][p]||'north';
  }
  function playerName(p){return Uno.name(state,p);}
  function makeSeat(p) {
    var node = document.createElement('div'), badge = document.createElement('div');
    var avatar = document.createElement('span'), info = document.createElement('div');
    var strong = document.createElement('strong'), count = document.createElement('span');
    var fan = document.createElement('div'), i, back, angle, total = Math.min(state.hands[p].length, 10);
    node.id = 'seat-' + p;
    node.className = 'opponent seat-' + seatPosition(p) + (state.turn === p && state.winner === null ? ' active' : '');
    badge.className = 'seat-badge'; avatar.className = 'avatar avatar-' + p; if(window.BotRoster){var portrait=document.createElement('img');portrait.src=window.BotRoster.forSeat('uno',state,p).avatar;portrait.alt=playerName(p);portrait.className='bot-avatar-image';avatar.appendChild(portrait);}else text(avatar,['B','M','N','K','A','H','L'][p]);
    text(strong, playerName(p));
    text(count, state.hands[p].length + ' lá' + (state.hands[p].length === 1 ? ' · UNO!' : '') + (state.turn === p && state.winner === null ? ' · Đang chơi' : ''));
    info.appendChild(strong); info.appendChild(count);if(window.BotRoster){var bot=window.BotRoster.forSeat('uno',state,p),record=window.GameStats.rival('uno',bot.number);if(record.met)badge.title='Đối đầu: Bạn '+record.wins+'–'+record.losses+' bot';}badge.appendChild(avatar); badge.appendChild(info); node.appendChild(badge);
    fan.className = 'bot-fan'; fan.setAttribute('aria-hidden', 'true');
    for (i = 0; i < total; i++) {
      back = document.createElement('span'); back.className = 'mini-back'; text(back, 'bc');
      angle = (i - (total - 1) / 2) * 6;
      back.style.left = '50%'; back.style.marginLeft = ((i - (total - 1) / 2) * 16 - 20) + 'px';
      back.style.transform = 'rotate(' + angle + 'deg)'; fan.appendChild(back);
    }
    node.appendChild(fan); return node;
  }
  function syncControls() {
    var mine = state && state.turn === 0 && state.winner === null;
    var ready = mine && !animating && !paused && el('modal').hidden;
    var cards = el('hand').children, i, canUno = (ready && Uno.canCallUno(state, 0)) || (!animating&&!paused&&el('modal').hidden&&state.unoPending===0);
    if (!mine || state.hands[0].length !== 2) unoArmed = false;
    for (i = 0; i < cards.length; i++) {
      cards[i].disabled = !ready || !Uno.legal(state, 0, i);
      cards[i].className = cards[i].className.replace(' playable', '');
      if (!cards[i].disabled) cards[i].className += ' playable';
    }
    el('draw').disabled = !ready || state.drawn !== null || !!state.pendingDrawFour || !!state.openingColor;
    el('pass').disabled = !ready;
    el('hint').disabled = !ready || !!state.pendingDrawFour || !!state.openingColor;
    el('sort').disabled = animating || paused || !el('modal').hidden || state.drawn !== null || !!state.pendingDrawFour || !!state.openingColor;
    el('pause').disabled = state.winner !== null;
    el('uno-call').disabled = !canUno || unoArmed;
    el('uno-call').className = 'uno-button' + (unoArmed ? ' armed' : '');
    el('uno-call').setAttribute('aria-pressed', unoArmed ? 'true' : 'false');
    text(el('uno-call'), unoArmed ? 'Đã hô UNO!' : 'Hô UNO!');
    el('uno-call').title = state.unoPending===0?'Hô UNO trước khi bị đối thủ bắt lỗi.':unoArmed ? 'Đã hô UNO. Hãy đánh lá hợp lệ.' : 'Chỉ dùng khi đến lượt bạn, còn 2 lá và có lá đánh được. Hô trước khi đánh còn 1 lá.';
    text(el('arena').querySelector('.hand-hint'), canUno || unoArmed ? (state.unoPending===0?'Còn 1 lá · Hô UNO ngay!':unoArmed ? 'Đã hô UNO · Đánh một lá ngay nhé!' : 'Còn 2 lá · Hô UNO trước khi đánh!') : 'Bấm lá sáng để đánh');
    renderDecisions();
    el('turn-banner').className = 'sr-only';
    if (state.winner !== null) {
      text(el('turn-title'), state.winner === 0 ? 'Bạn thắng ván này!' : playerName(state.winner) + ' đã thắng.');
      text(el('turn-detail'), 'Ván chơi đã kết thúc.');
    } else if (mine) {
      text(el('turn-title'), state.pendingDrawFour?'Chọn cách xử lý +4':state.openingColor?'Chọn màu mở đầu':animating ? 'Sắp đến lượt bạn…' : 'Đến lượt bạn!');
      text(el('turn-detail'), animating ? 'Chờ lá bài về bàn.' : state.drawn !== null ? 'Đánh lá vừa rút hoặc bấm Bỏ qua.' : 'Bấm lá sáng để đánh. Nếu không có lá phù hợp, bấm bộ Rút bài.');
    } else {
      text(el('turn-title'), 'Lượt ' + playerName(state.turn) + ' · Bạn đang chờ');
      var last = state.lastAction;
      text(el('turn-detail'), last && last.skipped === 0 ? (last.penalty ? 'Bạn nhận +' + last.penalty + ': rút ' + last.penalty + ' lá và mất lượt theo luật.' : 'Bạn bị lá Cấm lượt chặn lượt này.') : 'Bot chỉ chơi trong lượt của mình. Đến lượt bạn, bàn sẽ dừng để chờ bạn.');
      if (last && last.skipped === 0) text(el('turn-status'), el('turn-detail').textContent + ' Đang chờ ' + playerName(state.turn) + '.');
    }
  }
  function showRequiredChoice(){
    if(!state||paused||animating||el('table').hidden||!el('modal').hidden||state.winner!==null||state.turn!==0)return false;
    if(state.pendingDrawFour){
      modal('<h2 id="dialog-title">Bạn nhận lá +4</h2><p id="draw-four-explanation"></p><button class="primary" id="accept-four">Nhận 4 lá và bỏ lượt</button><button class="small" id="challenge-four">Thách thức +4</button><button class="small" id="leave-decision">Lưu và về sảnh</button>');
      text(el('draw-four-explanation'),playerName(state.pendingDrawFour.actor)+' vừa đánh +4. Bạn cần chọn một trong hai cách xử lý trước khi chơi tiếp. Thách thức sai phải rút 6 lá.');
      el('accept-four').onclick=function(){requiredChoiceVisible=false;show('modal',false);transition(function(){return Uno.resolveDrawFour(state,0,false);});};
      el('challenge-four').onclick=function(){requiredChoiceVisible=false;show('modal',false);transition(function(){return Uno.resolveDrawFour(state,0,true);});};
      el('accept-four').focus();
    }else if(state.openingColor){
      modal('<h2 id="dialog-title">Chọn màu mở đầu</h2><p>Lá mở đầu là Đổi màu. Chọn màu để bắt đầu lượt của bạn.</p><div id="opening-colors"></div><button class="small" id="leave-decision">Lưu và về sảnh</button>');
      Uno.colors.forEach(function(color){var button=document.createElement('button');button.className='small';button.textContent={red:'Đỏ',yellow:'Vàng',green:'Lục',blue:'Lam'}[color];button.onclick=function(){requiredChoiceVisible=false;show('modal',false);transition(function(){return Uno.chooseOpeningColor(state,color);});};el('opening-colors').appendChild(button);});
      el('opening-colors').children[0].focus();
    }else return false;
    requiredChoiceVisible=true;el('close-modal').hidden=true;el('leave-decision').onclick=leave;return true;
  }
  function revealDrawnCard(){
    if(!state||state.turn!==0||state.drawn===null||!el('modal').hidden)return;
    var card=el('hand').children[state.drawn];
    if(card)el('hand').scrollLeft=Math.max(0,card.offsetLeft-el('hand').offsetLeft-el('hand').clientWidth/2+40);
  }
  function renderDecisions(){
    var box=el('rule-decisions');box.innerHTML='';
    if(paused||animating||!el('modal').hidden||state.winner!==null)return;
    function action(label,fn){var button=document.createElement('button');button.className='small';button.textContent=label;button.onclick=fn;box.appendChild(button);}
    if(typeof state.unoPending==='number'&&state.unoPending!==0){
      action('Bắt lỗi '+playerName(state.unoPending)+' quên UNO',function(){transition(function(){return Uno.catchUno(state,0);});});
    }
    if(state.openingColor&&state.turn===0){
      var label=document.createElement('p');label.textContent='Lá mở đầu là Đổi màu. Bạn chọn màu bắt đầu.';box.appendChild(label);
      Uno.colors.forEach(function(color){action({red:'Đỏ',yellow:'Vàng',green:'Lục',blue:'Lam'}[color],function(){transition(function(){return Uno.chooseOpeningColor(state,color);});});});
    }
    if(state.pendingDrawFour&&state.turn===0){
      var message=document.createElement('p');message.textContent=playerName(state.pendingDrawFour.actor)+' đánh +4. Thách thức sai phải rút 6 lá.';box.appendChild(message);
      action('Nhận 4 lá',function(){transition(function(){return Uno.resolveDrawFour(state,0,false);});});
      action('Thách thức +4',function(){transition(function(){return Uno.resolveDrawFour(state,0,true);});});
    }
  }
  function showChallengeResult(){
    var result=state.lastChallenge;
    modal('<h2 id="dialog-title">'+(result.guilty?'Thách thức đúng':'Thách thức sai')+'</h2><p id="challenge-description"></p><div id="challenge-cards" class="discard-history"></div><button class="primary" id="challenge-continue">Tiếp tục</button>');
    text(el('challenge-description'),playerName(result.recipient)+' rút '+result.count+' lá. Màu trước +4 là '+({red:'Đỏ',yellow:'Vàng',green:'Lục',blue:'Lam'}[result.color])+'. Đây là bài của người đánh tại thời điểm đó.');
    result.cards.forEach(function(card){el('challenge-cards').appendChild(cardNode(card,null));});
    el('challenge-continue').onclick=function(){state.lastChallenge.reviewed=true;persist();close();finish();};
  }
  function announceTurn() {
    if (!state || animating || el('table').hidden || !el('modal').hidden) return;
    if(state.pendingDrawFour&&state.turn===0)text(el('turn-status'),'Chọn Nhận 4 lá hoặc Thách thức +4 để tiếp tục.');
    if(state.openingColor)text(el('turn-status'),'Chọn màu mở đầu bên dưới bàn để bắt đầu ván.');
    if (state.turn === 0 && state.winner === null && noticedTurn !== 0) {
      el('player-seat').className += ' turn-arrival';
      tone('turn');
      clearTimeout(noticeTimer);
      noticeTimer = setTimeout(function () { el('player-seat').className = el('player-seat').className.replace(' turn-arrival', ''); }, 2200);
    }
    noticedTurn = state.turn;
  }
  function unoEffect(message) {
    tone('uno');
    text(el('uno-burst'), message);
    el('uno-burst').className = 'uno-burst';
    // Restart the CSS burst even when two UNO calls happen close together.
    void el('uno-burst').offsetWidth;
    el('uno-burst').className = 'uno-burst visible';
    clearTimeout(unoTimer);
    unoTimer = setTimeout(function () { el('uno-burst').className = 'uno-burst'; }, 1600);
  }
  function render() {
    var i, node, top, start, colors = {red:'Đỏ',blue:'Lam',yellow:'Vàng',green:'Lục'};
    show('home', false); show('table', true);
    el('arena').className = 'arena color-' + state.color + (reducedMotion ? ' reduced-motion' : '')+(state.hands.length>4?' many-players':'');
    el('opponents').innerHTML = '';
    for (i = 1; i < state.hands.length; i++) el('opponents').appendChild(makeSeat(i));
    el('top-card').innerHTML = '';
    start = Math.max(0, state.pile.length - 5);
    for (i = start; i < state.pile.length; i++) {
      top = cardNode(state.pile[i], null); top.className += ' pile-card';
      top.style.transform = 'rotate(' + ((i * 13 % 19) - 9) + 'deg)';
      top.style.left = (i - state.pile.length + 1) * 3 + 'px';
      top.style.top = (state.pile.length - 1 - i) * 2 + 'px';
      if (i !== state.pile.length - 1) top.setAttribute('aria-hidden', 'true');
      el('top-card').appendChild(top);
    }
    el('hand').innerHTML = '';
    for (i = 0; i < state.hands[0].length; i++) el('hand').appendChild(cardNode(state.hands[0][i], i));
    text(el('hand-count'), '· ' + state.hands[0].length + ' lá');
    text(el('difficulty-badge'), (state.ranked?'HẠNG '+state.rankAtStart+' · ':state.series?'GIẢI '+state.series.target+' ĐIỂM · ':'')+'BOT '+({'super-easy':'SIÊU DỄ',easy:'DỄ',medium:'VỪA',hard:'KHÓ',expert:'TINH ANH',extreme:'CỰC HẠN',master:'BẬC THẦY'}[state.difficulty]||'VỪA'));
    text(el('direction'), state.direction === 1 ? 'CHIỀU KIM ĐỒNG HỒ ↻' : 'NGƯỢC CHIỀU KIM ĐỒNG HỒ ↺');
    text(el('orbit-n'), state.direction === 1 ? '→' : '←');
    text(el('orbit-e'), state.direction === 1 ? '↓' : '↑');
    text(el('orbit-s'), state.direction === 1 ? '←' : '→');
    text(el('orbit-w'), state.direction === 1 ? '↑' : '↓');
    var order = ['Bạn'], names = Uno.names, seat;
    for (i = 1; i < state.hands.length; i++) {
      seat = (state.direction * i + state.hands.length) % state.hands.length;
      order.push(playerName(seat));
    }
    text(el('turn-order'), order.join(' → ') + ' → Bạn');
    text(el('turn-status'), state.winner !== null ? (state.winner === 0 ? 'Bạn đã thắng!' : playerName(state.winner) + ' thắng ván này.') : state.turn === 0 ? (state.drawn !== null ? 'Đánh lá vừa rút hoặc chọn bỏ qua.' : 'Đến lượt bạn. Chọn một lá bài hoặc rút bài.') : playerName(state.turn) + ' đang suy nghĩ…');
    text(el('color-indicator'), 'MÀU HIỆN TẠI · ' + colors[state.color].toUpperCase());
    text(el('deck-count'), state.deck.length + ' lá để rút'); text(el('pile-count'), state.pile.length + ' lá đã đánh');
    text(el('player-state'), state.winner === 0 ? 'Thắng ván!' : state.turn === 0 && state.winner === null ? 'Đến lượt bạn' : state.hands[0].length + ' lá bài');
    el('player-seat').className = 'player-seat' + (state.turn === 0 && state.winner === null ? ' active' : '');
    el('draw').disabled = state.turn !== 0 || state.winner !== null || state.drawn !== null;
    show('pass', state.turn === 0 && state.drawn !== null && state.winner === null);
    el('logs').innerHTML = '';
    for (i = state.log.length - 1; i >= 0; i--) { node = document.createElement('li'); text(node, state.log[i]); el('logs').appendChild(node); }
    text(el('discard-total'), '· ' + state.pile.length + ' lá'); el('discard-history').innerHTML = '';
    for (i = 0; i < state.pile.length; i++) el('discard-history').appendChild(cardNode(state.pile[i], null));
    syncControls();announceTurn();renderBotQuote();persist();
  }
  // Capture screen positions before updating the DOM. Only public played cards
  // are shown face up; every draw animation uses a card back.
  function renderBotQuote(){
    var box=el('bot-quote');if(!window.BotRoster){box.hidden=true;return;}
    var actor=state.winner!==null?state.winner:state.turn;box.hidden=actor===0;
    if(actor===0){box.textContent='';return;}
    var event=state.winner!==null?'win':state.hands[actor].length===1?'uno':state.moves?'play':'opening';
    box.textContent=playerName(actor)+' — “'+window.BotRoster.line('uno',window.BotRoster.forSeat('uno',state,actor).number,event)+'”';
  }
  function fly(card, from, to, back, delay) {
    var node = back ? document.createElement('div') : cardNode(card, null);
    if (back) { node.className = 'card flight-back'; text(node, 'bc'); }
    node.className += ' flying-card'; node.setAttribute('aria-hidden', 'true');
    node.style.left = from.left + window.pageXOffset + from.width / 2 - 40 + 'px';
    node.style.top = from.top + window.pageYOffset + from.height / 2 - 58 + 'px';
    node.style.visibility = 'hidden';
    document.body.appendChild(node);
    setTimeout(function () {
      node.style.visibility = '';
      node.className += ' in-flight';
      node.style.transform = 'translate(' + (to.left + to.width / 2 - from.left - from.width / 2) + 'px,' + (to.top + to.height / 2 - from.top - from.height / 2) + 'px) rotate(' + (back ? -12 : 8) + 'deg)';
      node.style.opacity = '0.85';
    }, 25 + delay);
    setTimeout(function () { if (node.parentNode) node.parentNode.removeChild(node); }, 510 + delay);
  }
  function dealOpeningHand() {
    var game = state, source = el('draw').getBoundingClientRect();
    var piles = [el('hand')], delay = 0, card, seat, round, destinations = [];
    for (seat = 1; seat < game.hands.length; seat++) {
      piles.push(playerNode(seat).querySelector('.bot-fan'));
    }
    for (round = 0; round < game.hands[0].length; round++) {
      for (seat = 0; seat < piles.length; seat++) {
        card = piles[seat].children[round];
        if (!card) continue;
        destinations.push({card:card,rect:card.getBoundingClientRect()});
      }
    }
    for (seat = 0; seat < destinations.length; seat++) {
      card = destinations[seat].card;
      card.style.visibility = 'hidden';
      fly(null, source, destinations[seat].rect, true, delay);
      revealDealtCard(card, delay + 510);
      delay += 55;
    }
    text(el('hand-count'), 'Đang chia bài…');
    transitionTimer = setTimeout(function () {
      if (state !== game) return;
      animating = false;
      if (el('table').hidden) return;
      render();
      if(!showRequiredChoice()){revealDrawnCard();finish();schedule();}
    }, delay + 510);
  }
  function revealDealtCard(card, delay) {
    setTimeout(function () { card.style.visibility = ''; }, delay);
  }
  function playerNode(p) { return p === 0 ? el('player-seat') : el('seat-' + p); }
  function transition(action, handIndex) {
    if (animating || paused || !el('modal').hidden) return;
    clearTimeout(timer);
    var actor = state.turn, beforeTop = state.pile[state.pile.length - 1], before = [], i;
    var sourceNode = actor === 0 && typeof handIndex === 'number' ? el('hand').children[handIndex] : playerNode(actor);
    var source = sourceNode.getBoundingClientRect(), drawRect = el('draw').getBoundingClientRect();
    for (i = 0; i < state.hands.length; i++) before.push(state.hands[i].length);
    var previousChallenge=state.lastChallenge;
    if (!action()) { schedule(); return; }
    var currentGame = state;
    animating = true;
    if (actor !== 0) noticedTurn = actor;
    render();
    var afterTop = state.pile[state.pile.length - 1], played = afterTop !== beforeTop, drew = false;
    var delay = 0, gained, j, destination;
    if (!reducedMotion) {
      if (played) {
        fly(afterTop, source, el('top-card').getBoundingClientRect(), false, 0);
        el('top-card').lastChild.className += ' arriving-card'; delay = 130;
      }
      for (i = 0; i < state.hands.length; i++) {
        gained = state.hands[i].length - before[i] + (played && i === actor ? 1 : 0);
        if (gained > 0) {
          drew = true; destination = playerNode(i).getBoundingClientRect();
          for (j = 0; j < Math.min(gained, 4); j++) fly(null, drawRect, destination, true, delay + j * 70);
        }
      }
    }
    if (played) {
      tone('play');
      text(el('action-toast'), (actor === 0 ? 'Bạn' : playerName(actor)) + ' · ' + Uno.label(afterTop));
      specialEffect(afterTop, actor, before);
      el('action-toast').className = 'action-toast visible';
      clearTimeout(effectTimer); effectTimer = setTimeout(function () { el('action-toast').className = 'action-toast'; }, 1600);
    } else tone('draw');
    var duration = !reducedMotion && (played || drew) ? 850 : 0;
    el('arena').className += ' is-animating';
    syncControls();
    clearTimeout(transitionTimer);
    transitionTimer = setTimeout(function () {
      if (state !== currentGame) return;
      animating = false;
      el('arena').className = el('arena').className.replace(' is-animating', '');
      if (el('table').hidden) return;
      syncControls(); announceTurn();if(state.lastChallenge!==previousChallenge&&state.lastChallenge&&state.lastChallenge.challenged&&state.lastChallenge.challenger===0)showChallengeResult();else if(!showRequiredChoice()){revealDrawnCard();finish();schedule();}
    }, duration);
  }
  function schedule() {
    clearTimeout(timer);
    // A timer belongs to one game and one bot turn. It cannot consume a human turn.
    if (!state || paused || animating || el('table').hidden || !el('modal').hidden || state.turn === 0 || state.winner !== null) return;
    var expectedGame = state, expectedBot = state.turn;
    timer = setTimeout(function () {
      if (state !== expectedGame || state.turn !== expectedBot || state.turn === 0 || paused || animating || !el('modal').hidden || el('table').hidden) return;
      transition(function () { return Uno.bot(state); });
    }, botPace);
  }
  function specialEffect(card,actor,before) {
    var target=state.lastAction&&state.lastAction.skipped, seat, badge;
    if(target!==null && typeof target==='number') {
      seat=playerNode(target);badge=document.createElement('span');badge.className='seat-effect';
      text(badge,card.v==='skip'?'⊘ Mất lượt':card.v+' lá');seat.appendChild(badge);
      if(!reducedMotion)seat.className+=' penalty-hit';
      setTimeout(function(){if(badge.parentNode)badge.parentNode.removeChild(badge);},1800);
    }
    if(!reducedMotion && card.v==='reverse')el('arena').className+=' direction-change';
    if(!reducedMotion && card.c==='wild')el('arena').className+=' wild-shift';
    if(actor!==0&&before[actor]===2&&state.hands[actor].length===1) {
      text(el('action-toast'),playerName(actor)+' hô UNO!');
      playerNode(actor).className+=' bot-uno';tone('uno');
    }
  }
  function recordResult() {
    if(!state.id)state.id='game-'+Date.now()+'-'+Math.random().toString(36).slice(2);
    var score=0,p,i;
    for(p=0;p<state.hands.length;p++)if(p!==state.winner)for(i=0;i<state.hands[p].length;i++)score+=Uno.points(state.hands[p][i]);
    var receipt=window.GameStats.settle('uno',state);if(receipt)state.rewardReceipt=receipt;
    if(!stats.recorded[state.id]) {
      stats.recorded[state.id]=true;stats.played++;
      if(state.winner===0){stats.wins++;stats.streak++;stats.points+=score;stats.bestStreak=Math.max(stats.bestStreak,stats.streak);}else stats.streak=0;
      try{localStorage.setItem('banchoi.stats.v1',JSON.stringify(stats));}catch(ignore){}
      updateStats();
    }
    if(state.series && state.series.lastId!==state.id){
      state.series.scores[state.winner]+=score;
      state.series.rounds++;
      state.series.lastId=state.id;
      persist();
    }
    updateStats();persist();return score;
  }
  function finish() {
    if(state.winner===null)return;
    var score=recordResult(),winner=state.winner===0;
    if(winner)tone('win');
    modal('<div class="result-art '+(winner?'result-win':'')+'" aria-hidden="true">'+(winner?'✦':'◇')+'</div><span class="eyebrow">KẾT THÚC VÁN</span><h2 id="dialog-title">'+(winner?'Bạn thắng rồi!':'Một ván hay!')+'</h2><p>'+(winner?'Bạn đã đánh hết bài trước các bot.':playerName(state.winner)+' đã hết bài. Một ván nữa để gỡ lại nhé?')+'</p><div class="result-grid"><div><strong>'+score+'</strong><span>Điểm của người thắng</span></div><div><strong>'+state.moves+'</strong><span>Hành động trong ván</span></div></div><p class="result-note">Điểm: lá số theo giá trị · lá đặc biệt 20 · lá đổi màu 50.</p><button class="primary" id="rematch">Chơi lại cùng thiết lập</button><button class="small" id="again">Đổi thiết lập</button><button class="small" id="result-home">Về sảnh</button>');
    if(window.GamePresentation)window.GamePresentation.result(el('dialog-body'),winner);if(window.ProfileUI)window.ProfileUI.receipt(el('dialog-body'),state.rewardReceipt);
    if(state.series){
      var series=state.series,leader=0;
      for(var player=1;player<series.scores.length;player++)if(series.scores[player]>series.scores[leader])leader=player;
      var complete=series.scores[leader]>=series.target;
      var summary=document.createElement('section');summary.className='series-score';
      var heading=document.createElement('h3');heading.textContent=(complete?'Kết thúc giải':'Giải đấu')+' · Mục tiêu '+series.target+' điểm';summary.appendChild(heading);
      for(var index=0;index<series.scores.length;index++){
        var row=document.createElement('p');row.textContent=(index===0?'Bạn':playerName(index))+' · '+series.scores[index]+' điểm';summary.appendChild(row);
      }
      if(complete){var champion=document.createElement('strong');champion.textContent=(leader===0?'Bạn':playerName(leader))+' thắng giải sau '+series.rounds+' ván';summary.appendChild(champion);}
      el('dialog-body').insertBefore(summary,el('rematch'));
      el('rematch').textContent=complete?'Bắt đầu giải mới':'Ván tiếp theo';
      el('rematch').onclick=function(){
        var next=createUnoMatch(false,state.hands.length-1,state.difficulty,series.target,state.botIds?state.botIds.slice(1):null);
        next.series=complete?newSeries(next.hands.length,series.target):JSON.parse(JSON.stringify(series));
        activate(next,true);
      };
    }else el('rematch').onclick=function(){launchUnoMatch(!!state.ranked,state.hands.length-1,state.difficulty,0);};
    el('again').onclick=setup;el('result-home').onclick=leave;
  }
  function pauseGame() {
    if(!state||state.winner!==null||!el('modal').hidden||el('table').hidden)return;
    paused=true;persist();
    modal('<span class="eyebrow">NGHỈ TAY MỘT CHÚT</span><h2 id="dialog-title">Bàn chơi đang chờ bạn.</h2><p>Bot đã tạm dừng. Ván được giữ nguyên để bạn quay lại.</p><button class="primary" id="resume-play">Chơi tiếp</button><button class="small" id="pause-home">Lưu và về sảnh</button>');
    el('resume-play').onclick=close;el('pause-home').onclick=leave;
  }
  function leave() {requiredChoiceVisible=false;clearTimeout(timer);paused=false;show('modal',false);persist();show('table',false);show('home',true);updateStats();}
  function commit(color) { var index = selected; transition(function () { var ok = Uno.play(state,0,index,color,unoArmed); if(ok) {selected=null;unoArmed=false;} return ok; }, index); }
  function choose(index) {
    if (animating || !Uno.legal(state, 0, index)) return;
    unlockAudio();selected = index;
    var card = state.hands[0][index];
    if (card.c !== 'wild') { commit(card.c); return; }
    modal('<h2 id="dialog-title">Bạn chọn màu nào?</h2><div class="color-options"><button class="red" data-color="red">Đỏ</button><button class="yellow" data-color="yellow">Vàng</button><button class="green" data-color="green">Lục</button><button class="blue" data-color="blue">Lam</button></div>');
    var buttons = el('dialog-body').getElementsByTagName('button'), i;
    for (i = 0; i < buttons.length; i++) buttons[i].onclick = function () {
      show('modal', false); commit(this.getAttribute('data-color'));
    };
  }
  function newSeries(players,target){
    var scores=[];for(var i=0;i<players;i++)scores.push(0);
    return {target:target,scores:scores,rounds:0,lastId:null};
  }
  function saveUnoSetup(){
    var settings={};['bots','difficulty','series-mode','match-mode'].forEach(function(id){settings[id]=el(id).value;});
    try{localStorage.setItem('banchoi.uno.setup.v1',JSON.stringify(settings));}catch(ignore){}
  }
  function restoreUnoSetup(){
    var settings={};try{settings=JSON.parse(localStorage.getItem('banchoi.uno.setup.v1'))||{};}catch(ignore){}
    var choices={bots:['1','2','3','4','5','6'],difficulty:['super-easy','easy','medium','hard','expert','extreme','master'],'series-mode':['0','500','1000'],'match-mode':['casual','ranked']};
    var defaults={bots:'2',difficulty:'medium','series-mode':'0','match-mode':'casual'};
    Object.keys(choices).forEach(function(id){el(id).value=choices[id].indexOf(settings[id])>=0?settings[id]:defaults[id];});
  }
  function launchUnoMatch(ranked,bots,level,target){
    function enter(lineup){activate(createUnoMatch(ranked,bots,level,target,lineup),true);}
    if(ranked&&window.RankedMatchmaking)window.RankedMatchmaking.start('uno',enter);else enter();
  }
  function createUnoMatch(ranked,bots,level,target,lineup){
    var count=ranked?2:bots;if(!lineup&&window.BotRoster)lineup=window.BotRoster.pick('uno',count);var r=window.GameStats.nextRank('uno'),next=Uno.create(count,ranked?r.level:level,lineup);
    if(!ranked&&target)next.series=newSeries(next.hands.length,target);
    window.GameStats.begin('uno',next,ranked);return next;
  }
  function syncRankedSetup(){
    var ranked=el('match-mode').value==='ranked',r=window.GameStats.nextRank('uno');
    el('uno-custom-settings').hidden=ranked;['bots','difficulty','series-mode'].forEach(function(id){el(id).disabled=ranked;});
    el('ranked-help').textContent=ranked?'Đấu hạng: 2 bot, một ván cổ điển. Rank '+r.name+' · bot '+r.levelLabel+'. Mở ván mới khi bỏ dở ván hạng sẽ bị trừ điểm.':'Đấu thường nhận Xu và thành tích, không thay đổi điểm rank.';
  }
  window.openRankedUno=function(){setup();el('match-mode').value='ranked';syncRankedSetup();};
  function setup() {
    clearTimeout(timer);
    modal('<span class="eyebrow">CHỌN ĐỐI THỦ CỦA BẠN</span><h2 id="dialog-title">Một ván Uno nhé?</h2><label for="match-mode">Loại trận</label><select id="match-mode"><option value="casual">Đấu thường · Tùy chỉnh</option><option value="ranked">Đấu hạng · Bot theo rank Uno</option></select><p id="ranked-help" class="mode-help"></p><div id="uno-custom-settings"><label for="bots">Số bot</label><select id="bots"><option value="1">1 bot · Đấu tay đôi</option><option value="2" selected>2 bot · Bàn ba người</option><option value="3">3 bot</option><option value="4">4 bot</option><option value="5">5 bot</option><option value="6">6 bot · 7 người</option></select><label for="difficulty">Độ khó</label><select id="difficulty"><option value="super-easy">Siêu dễ</option><option value="easy">Dễ</option><option value="medium" selected>Vừa</option><option value="hard">Khó</option><option value="expert">Tinh anh</option><option value="extreme">Cực hạn</option><option value="master">Bậc thầy</option></select><label for="series-mode">Thi đấu</label><select id="series-mode"><option value="0">Một ván</option><option value="500">Giải đấu 500 điểm</option><option value="1000">Giải đấu 1000 điểm</option></select></div><button class="primary" id="start">Bắt đầu ván mới ↗</button>'+(saved&&(saved.winner===null||saved.series)?'<button class="small" id="resume">Tiếp tục ván đã lưu</button>':'')+'<button class="small" id="restore-cloud">Khôi phục bản cloud trên thiết bị này</button>');
    restoreUnoSetup();
    ['bots','difficulty','series-mode'].forEach(function(id){el(id).onchange=saveUnoSetup;});el('match-mode').onchange=function(){saveUnoSetup();syncRankedSetup();};syncRankedSetup();
    el('start').onclick=function(){saveUnoSetup();unlockAudio();var ranked=el('match-mode').value==='ranked';launchUnoMatch(ranked,parseInt(el('bots').value,10),el('difficulty').value,Number(el('series-mode').value));};
    if(el('resume'))el('resume').onclick=function(){unlockAudio();activate(saved);};
    el('restore-cloud').onclick=restoreCloud;
  }
  function request(method,token,data,callback){var xhr=new XMLHttpRequest();xhr.open(method,'/api/save',true);xhr.timeout=15000;xhr.setRequestHeader('Authorization','Bearer '+token);if(data)xhr.setRequestHeader('Content-Type','application/json');xhr.onreadystatechange=function(){if(xhr.readyState===4){var result;try{result=JSON.parse(xhr.responseText);}catch(e){result={error:'Không đọc được phản hồi máy chủ.'};}callback(xhr.status>=200&&xhr.status<300,result);}};xhr.ontimeout=function(){callback(false,{error:'Kết nối quá lâu. Ván trên máy vẫn được giữ.'});};xhr.send(data?JSON.stringify(data):null);}
  function token(create){var t=localStorage.getItem('banchoi.cloud.token');if(!t&&create){var crypto=window.crypto||window.msCrypto;if(!crypto||!crypto.getRandomValues)throw new Error('Trình duyệt chưa hỗ trợ tạo khóa lưu cloud an toàn.');var bytes=new Uint8Array(32),i;crypto.getRandomValues(bytes);t='';for(i=0;i<bytes.length;i++)t+=('0'+bytes[i].toString(16)).slice(-2);localStorage.setItem('banchoi.cloud.token',t);}return t;}
  function cloudMessage(message){modal('<h2 id="dialog-title">Lưu trữ cloud</h2><p id="cloud-message"></p>');text(el('cloud-message'),message);}
  function restoreCloud(){var key;try{key=token(false);}catch(e){cloudMessage('Không truy cập được bộ nhớ trình duyệt.');return;}if(!key){cloudMessage('Thiết bị này chưa có khóa lưu cloud. Hãy chơi và lưu cloud một ván trước.');return;}request('GET',key,null,function(ok,result){if(ok&&valid(result.state)){activate(result.state);}else cloudMessage(result.error||'Bản lưu không hợp lệ.');});}
  el('save-cloud').onclick=function(){var key;try{key=token(true);}catch(e){cloudMessage(e.message);return;}el('save-cloud').disabled=true;request('PUT',key,{state:state},function(ok,result){el('save-cloud').disabled=false;cloudMessage(ok?'Đã lưu lên Supabase. Bạn có thể khôi phục từ thiết bị này khi còn giữ dữ liệu trình duyệt.':result.error||'Không lưu được cloud. Ván trên máy vẫn được giữ.');});};
  el('reduce-motion').checked = reducedMotion;
  updateStats();updateSoundButton();el('bot-pace').value=String(botPace);
  el('audio-toggle').onclick=function(){soundEnabled=!soundEnabled;unlockAudio();updateSoundButton();try{localStorage.setItem('banchoi.audio',soundEnabled?'on':'off');}catch(ignore){}if(soundEnabled)tone('turn');};
  el('bot-pace').onchange=function(){botPace=Number(this.value);try{localStorage.setItem('banchoi.pace',String(botPace));}catch(ignore){}schedule();};
  el('pause').onclick=pauseGame;
  el('new-game').onclick=function(){if(!state||state.winner!==null){setup();return;}modal('<h2 id="dialog-title">Mở một ván mới?</h2><p>Ván hiện tại sẽ kết thúc khi bạn bắt đầu ván mới. Ván bỏ dở không tính vào thống kê.</p><button id="confirm-new" class="primary">Chọn thiết lập ván mới</button><button id="cancel-new" class="small">Quay lại ván này</button>');el('confirm-new').onclick=setup;el('cancel-new').onclick=close;};
  el('sort').onclick=function(){if(animating||paused||state.drawn!==null||!el('modal').hidden)return;var rank=['red','yellow','green','blue','wild'];state.hands[0].sort(function(a,b){return rank.indexOf(a.c)-rank.indexOf(b.c)||Uno.points(a)-Uno.points(b)||(a.v<b.v?-1:a.v>b.v?1:0);});selected=null;render();};
  el('hint').onclick=function(){if(state.turn!==0||animating||paused||!el('modal').hidden)return;var move=Uno.hint(state);if(!move){text(el('turn-status'),'Chưa có lá hợp lệ. Bấm bộ Rút bài để rút một lá.');return;}var card=el('hand').children[move.index];card.className+=' hinted';el('hand').scrollLeft=Math.max(0,card.offsetLeft-el('hand').offsetLeft-el('hand').clientWidth/2+40);text(el('turn-status'),'Gợi ý: '+Uno.label(state.hands[0][move.index])+(Uno.canCallUno(state,0)?' · Nhớ hô UNO trước khi đánh.':'.'));};
  document.onvisibilitychange=function(){if(document.hidden)pauseGame();else updateStats();};
  if(window.addEventListener)window.addEventListener('storage',updateStats);
  el('uno-call').onclick = function () {
    if(animating||paused||!state||!el('modal').hidden)return;
    if(state.unoPending===0){Uno.callUno(state,0);persist();unoEffect('UNO!');syncControls();return;}
    if(unoArmed||!Uno.canCallUno(state,0))return;
    unoArmed = true;
    unlockAudio();
    unoEffect('UNO!');
    syncControls();
    text(el('turn-detail'), 'Bạn đã hô UNO! Bấm một lá hợp lệ để đánh còn 1 lá.');
  };
  el('reduce-motion').onchange = function () { reducedMotion = this.checked; try { localStorage.setItem('banchoi.motion', reducedMotion ? 'reduce' : 'full'); } catch(ignore) {} if(state) el('arena').className = el('arena').className.replace(' reduced-motion','') + (reducedMotion ? ' reduced-motion' : ''); };
  el('open-setup').onclick=setup;el('close-modal').onclick=close;el('draw').onclick=function(){if(state.turn!==0 || animating)return; transition(function(){unoArmed=false;return Uno.take(state,0);});};el('pass').onclick=function(){if(state.turn!==0 || animating)return; transition(function(){unoArmed=false;return Uno.pass(state,0);});};el('leave').onclick=leave;
  el('sound').onclick=function(){clearTimeout(timer);modal('<span class="eyebrow">LUẬT CỦA BÀN CHƠI</span><h2 id="dialog-title">Ít luật, nhiều niềm vui.</h2><ul><li>Mỗi người bắt đầu với 7 lá. Đánh cùng màu, cùng số hoặc cùng ký hiệu.</li><li>Đổi màu đánh được bất kỳ lúc nào. +4 hợp lệ khi không có bài cùng màu hiện tại. Có thể đánh liều, nhưng người kế tiếp được thách thức: đúng phạt người đánh 4 lá, sai người thách thức rút 6 lá.</li><li>+2 và +4 buộc người kế tiếp rút bài và mất lượt. Không cộng dồn lá phạt.</li><li>Mỗi lượt được rút 1 lá. Nếu hợp lệ, bạn có thể đánh chính lá đó hoặc bỏ qua.</li><li>Khi đến lượt, còn 2 lá và có lá đánh được, nút Hô UNO sẽ sáng. Bấm nút rồi đánh để còn 1 lá. Quên hô sẽ bị phạt 2 lá nếu đối thủ bắt lỗi trước hành động tiếp theo. Bạn có thể hô bổ sung trước khi bị bắt.</li><li>Đảo chiều trong bàn 2 người tương đương cấm lượt.</li><li>Ai hết bài trước thắng ván. Chế độ giải đấu cộng điểm tới 500 hoặc 1.000 điểm. Lá mở đầu và người đi trước được xử lý theo luật cổ điển.</li></ul><p>Bản Lumia dùng giao diện nhẹ. Kết nối HTTPS và hiệu năng vẫn cần kiểm tra trên điện thoại thật.</p>');};
  document.onkeydown=function(e){e=e||window.event;if(!el('modal').hidden){if(e.keyCode===27)close();if(e.keyCode===9){var list=el('modal').querySelectorAll('button:not([hidden]),select,a,input');var first=list[0],last=list[list.length-1];if(e.shiftKey&&document.activeElement===first){last.focus();e.preventDefault();}else if(!e.shiftKey&&document.activeElement===last){first.focus();e.preventDefault();}}}};
}());







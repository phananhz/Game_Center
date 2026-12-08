(function () {
  var button = document.createElement('button');
  button.className = 'small fullscreen-toggle';
  button.textContent = 'Toàn màn hình';
  var header = document.querySelector('.header');
  if (header) header.appendChild(button);
  function update() {
    button.textContent = document.fullscreenElement || document.webkitFullscreenElement || document.body.classList.contains('focus-game') ? 'Thoát toàn màn hình' : 'Toàn màn hình';
  }
  button.onclick = function () {
    var root = document.documentElement;
    var exit = document.exitFullscreen || document.webkitExitFullscreen;
    var enter = root.requestFullscreen || root.webkitRequestFullscreen;
    if (document.fullscreenElement || document.webkitFullscreenElement) {
      if (exit) exit.call(document);
    } else if (document.body.classList.contains('focus-game')) {
      document.body.classList.remove('focus-game');
    } else if (enter) {
      try {
        var promise = enter.call(root);
        if (promise && promise.catch) promise.catch(function () { document.body.classList.add('focus-game'); update(); });
      } catch (error) { document.body.classList.add('focus-game'); }
    } else {
      document.body.classList.add('focus-game');
    }
    update();
  };
  document.addEventListener('fullscreenchange', update);
  document.addEventListener('webkitfullscreenchange', update);
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') { document.body.classList.remove('focus-game'); update(); }
  });
  window.GamePresentation = {
    result: function (container, won) {
      if (!container) return;
      var art = document.createElement('div');
      art.className = 'game-result-emblem ' + (won ? 'victory' : 'defeat');
      art.textContent = won ? '★' : '◇';
      art.setAttribute('aria-hidden', 'true');
      container.insertBefore(art, container.firstChild);
      if (!won) return;
      var confetti = document.createElement('div');
      confetti.className = 'game-confetti';
      confetti.setAttribute('aria-hidden', 'true');
      for (var i = 0; i < (window.matchMedia && window.matchMedia('(pointer: coarse)').matches ? 10 : 26); i++) {
        var piece = document.createElement('span');
        if(window.GameStats&&window.GameStats.equipped('effect'))piece.textContent='★';
        piece.style.left = (i * 37 % 100) + '%';
        piece.style.background = ['#e6b654','#67b49b','#8e89d8','#e78c86'][i % 4];
        piece.style.animationDelay = (i % 7) * 0.09 + 's';
        confetti.appendChild(piece);
      }
      container.appendChild(confetti);
      setTimeout(function () { if (confetti.parentNode) confetti.parentNode.removeChild(confetti); }, 3000);
    }
  };
}());

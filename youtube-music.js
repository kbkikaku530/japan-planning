(() => {
  let player, started = false, ready = false;
  const types = ['click', 'touchend', 'keydown'];
  const start = () => {
    if (!ready || started || document.hidden) return;
    player.playVideo();
  };
  const removeListeners = () => types.forEach(type => window.removeEventListener(type, start, true));
  window.onYouTubeIframeAPIReady = () => {
    player = new YT.Player('opening-music', {
      events: {
        onReady: () => { ready = true; start(); },
        onStateChange: event => {
          if (event.data === YT.PlayerState.PLAYING) {
            started = true;
            removeListeners();
          }
        },
        onError: removeListeners
      }
    });
  };
  types.forEach(type => window.addEventListener(type, start, {capture: true, passive: true}));
  const script = document.createElement('script');
  script.src = 'https://www.youtube.com/iframe_api';
  document.head.appendChild(script);
})();

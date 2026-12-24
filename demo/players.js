document.querySelectorAll('.demo-cover').forEach(cover => {
  cover.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();

    const player = document.createElement('iframe');
    player.className = 'demo-player';
    player.title = cover.getAttribute('aria-label');
    player.src = cover.dataset.playerSrc;
    player.allow = 'autoplay; fullscreen';
    player.allowFullscreen = true;
    cover.replaceWith(player);
    player.focus();
  });
});

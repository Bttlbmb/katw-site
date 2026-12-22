'use strict';

(() => {
  // Both the initial play link and native controls can start a recording.
  const players = document.querySelectorAll('.episode audio');
  for (const player of players) {
    player.addEventListener('play', () => {
      if (player.paused) return;
      for (const other of players) {
        if (other !== player && !other.paused) other.pause();
      }
    });
  }

  // Attach the MP3 only after activation. Without JavaScript the link opens it directly.
  for (const start of document.querySelectorAll('.audio-start')) {
    const audio = start.parentElement.querySelector('audio');
    const label = start.querySelector('span');
    const action = label.textContent;
    start.setAttribute('role', 'button');
    start.addEventListener('keydown', event => {
      if (event.key === ' ') {
        event.preventDefault();
        if (!event.repeat) start.click();
      }
    });
    start.addEventListener('click', async event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (start.hasAttribute('aria-busy')) return;
      start.setAttribute('aria-busy', 'true');
      label.textContent = 'Loading…';
      try {
        audio.src = start.href;
        await audio.play();
        const focused = document.activeElement === start;
        start.hidden = true;
        audio.hidden = false;
        if (focused) audio.focus({preventScroll:true});
      } catch (error) {
        label.textContent = error.name === 'AbortError' ? action : 'Retry playback';
      } finally {
        start.removeAttribute('aria-busy');
      }
    });
  }

  // Browsers can ignore "download" for a cross-origin MP3. Fetch only on
  // explicit clicks, keeping the real URL available for copying or Save Link As.
  for (const link of document.querySelectorAll('.media-links a[download]')) {
    if (link.origin === location.origin || !window.fetch || !window.AbortController) continue;
    const label = link.querySelector('.download-details span');
    const detail = link.querySelector('small');
    const name = link.getAttribute('aria-label');
    const size = detail.textContent;
    function showDownload(text, note, description) {
      label.textContent = text;
      detail.textContent = note;
      link.setAttribute('aria-label', description);
    }
    let active;
    link.addEventListener('click', async event => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (active) {
        active.abort();
        return;
      }
      active = new AbortController();
      showDownload('Downloading…', 'Cancel', 'Cancel download');
      try {
        const response = await fetch(link.href, {signal:active.signal, credentials:'omit'});
        if (response.status !== 200 || !/^audio\/mpeg\b/i.test(response.headers.get('Content-Type'))) {
          throw new Error('Expected an MP3 file');
        }
        const file = await response.blob();
        if (!file.size) throw new Error('Empty recording');
        const save = document.createElement('a');
        save.href = URL.createObjectURL(file);
        save.download = link.download;
        document.body.append(save);
        save.click();
        save.remove();
        setTimeout(() => URL.revokeObjectURL(save.href), 60000);
      } catch (error) {
        if (!active.signal.aborted) {
          showDownload('Download failed', 'Retry', 'Download failed. Retry');
          return;
        }
      } finally {
        active = null;
      }
      showDownload('Download MP3', size, name);
    });
  }

  const play = document.querySelector('[data-youtube]');
  if (!play || location.protocol === 'file:') return;

  // Only episodes without an MP3 use the click-to-load video fallback.
  play.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const frame = document.createElement('iframe');
    const url = new URL('https://www.youtube-nocookie.com/embed/' + play.dataset.youtube);
    url.search = new URLSearchParams({autoplay:1, playsinline:1});
    frame.src = url;
    frame.title = 'Korea and the World – ' + play.dataset.guest;
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    play.replaceWith(frame);
    frame.focus();
  });
})();

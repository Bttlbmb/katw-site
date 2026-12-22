'use strict';

(() => {
  const form = document.querySelector('.archive-tools');
  const results = document.querySelector('.search-results');
  const search = form.elements.s;
  const year = form.elements.year;
  const topic = form.elements.topic;
  const plain = text => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
    .replace(/[’']/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
    .replace(/\bk pop\b/g, 'kpop');

  const episodes = Array.from(document.querySelectorAll('.archive-item'), row => {
    const {number, year, topics} = row.dataset;
    const guest = plain(row.querySelector('h2').textContent);
    const notes = window.episodeNotes?.[number] || '';
    const date = row.querySelector('.archive-date').textContent;
    const teaser = row.querySelector('p').textContent;
    const words = plain([guest, topics, number, date, teaser, notes].join(' '));
    return {row, number: Number(number), year, guest, topics: topics.split('|'), words};
  });

  function filter() {
    const q = search.value.trim();
    const id = q.match(/^(?:ep(?:isode)?\.?\s*)?#?\s*(\d{1,3})$/i);
    const terms = plain(q);
    const tokens = terms.split(' ');
    const guestPhrase = tokens.length > 1 && episodes.some(ep => ep.guest.includes(terms));
    let count = 0;
    for (const ep of episodes) {
      let matches;
      if (id) matches = ep.number === Number(id[1]);
      else if (guestPhrase) matches = ep.guest.includes(terms);
      else matches = tokens.every(word => ep.words.includes(word));
      ep.row.hidden = !matches || (year.value !== '' && year.value !== ep.year)
        || (topic.value !== '' && !ep.topics.includes(topic.value));
      if (!ep.row.hidden) count++;
    }
    results.hidden = !q && !year.value && !topic.value;
    results.querySelector('[role=status]').textContent = count
      ? count + (count === 1 ? ' episode' : ' episodes') : 'No episodes found.';
  }

  function restore() {
    const params = new URLSearchParams(location.search);
    for (const field of [search, year, topic]) {
      field.value = params.get(field.name) || '';
      if (field.selectedIndex === -1) field.selectedIndex = 0;
    }
    document.querySelector('#mobile-menu input').value = search.value;
    filter();
  }

  function update() {
    filter();
    document.querySelector('#mobile-menu input').value = search.value;
    const url = new URL(location.href);
    for (const field of [search, year, topic]) {
      if (field.value.trim()) url.searchParams.set(field.name, field.value.trim());
      else url.searchParams.delete(field.name);
    }
    if (location.protocol !== 'file:') history.replaceState(null, '', url);
  }

  form.addEventListener('submit', event => {event.preventDefault(); update();});
  search.addEventListener('input', update);
  for (const select of [year, topic]) select.addEventListener('change', update);
  results.querySelector('a').addEventListener('click', event => {
    event.preventDefault();
    form.reset();
    update();
    search.focus();
  });
  form.hidden = false;
  restore();
  window.addEventListener('popstate', restore);
})();

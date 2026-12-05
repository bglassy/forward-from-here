(() => {
  const menuButton = document.querySelector('.menu-toggle');
  const mobileNav = document.querySelector('.mobile-nav');
  if (menuButton && mobileNav) {
    menuButton.addEventListener('click', () => {
      const open = menuButton.getAttribute('aria-expanded') === 'true';
      menuButton.setAttribute('aria-expanded', String(!open));
      mobileNav.hidden = open;
    });
  }

  const searchToggle = document.querySelector('.search-toggle');
  const searchPanel = document.querySelector('.search-panel');
  const searchClose = document.querySelector('.search-close');
  const searchInput = document.querySelector('#site-search');
  const searchResults = document.querySelector('#search-results');
  const closeSearch = () => {
    if (searchPanel) searchPanel.hidden = true;
    if (searchInput) searchInput.value = '';
    if (searchResults) searchResults.innerHTML = '';
  };
  searchToggle?.addEventListener('click', () => {
    if (!searchPanel) return;
    searchPanel.hidden = !searchPanel.hidden;
    if (!searchPanel.hidden) setTimeout(() => searchInput?.focus(), 30);
  });
  searchClose?.addEventListener('click', closeSearch);
  searchInput?.addEventListener('input', () => {
    if (!searchResults) return;
    const q = searchInput.value.trim().toLowerCase();
    if (!q) { searchResults.innerHTML = ''; return; }
    const posts = (window.FFH_POSTS || []).filter(p => `${p.title} ${p.excerpt}`.toLowerCase().includes(q)).slice(0, 6);
    searchResults.innerHTML = posts.length ? posts.map(p => `<a class="search-result" href="/post.php?slug=${encodeURIComponent(p.slug)}"><strong>${escapeHtml(p.title)}</strong><span>${escapeHtml(p.excerpt || '')}</span></a>`).join('') : '<div class="search-result"><span>No reflections found.</span></div>';
  });

  document.querySelectorAll('.subscribe-form').forEach(form => {
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const input = form.querySelector('input[type="email"]');
      const note = form.parentElement?.querySelector('.form-note') || form.nextElementSibling;
      const button = form.querySelector('button');
      if (!input || !input.value.trim()) return;
      const old = button?.textContent;
      if (button) { button.disabled = true; button.textContent = 'Joining…'; }
      if (note) { note.textContent = ''; note.classList.remove('error'); }
      try {
        const body = new FormData();
        body.append('email', input.value.trim());
        const response = await fetch('/subscribe.php', { method: 'POST', body, headers: {'X-Requested-With':'fetch'} });
        const data = await response.json();
        if (!response.ok || !data.ok) throw new Error(data.message || 'Could not subscribe right now.');
        if (note) note.textContent = data.message || 'You’re on the list.';
        input.value = '';
      } catch (err) {
        if (note) { note.textContent = err.message || 'Could not subscribe right now.'; note.classList.add('error'); }
      } finally {
        if (button) { button.disabled = false; button.textContent = old || 'Subscribe'; }
      }
    });
  });

  function escapeHtml(str) {
    return String(str).replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
  }
})();

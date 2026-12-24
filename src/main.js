function syncChromeMetrics() {
  const topbarEl = document.getElementById('topbar');
  const filterBarEl = document.getElementById('filter-bar');
  const root = document.documentElement;

  if (topbarEl) {
    root.style.setProperty('--topbar-h', `${Math.ceil(topbarEl.getBoundingClientRect().height)}px`);
  }
  if (filterBarEl) {
    root.style.setProperty('--filter-h', `${Math.ceil(filterBarEl.getBoundingClientRect().height)}px`);
  }
  map.invalidateSize();
}

if (typeof ResizeObserver !== 'undefined') {
  const ro = new ResizeObserver(() => syncChromeMetrics());
  const topbarEl = document.getElementById('topbar');
  const filterBarEl = document.getElementById('filter-bar');
  if (topbarEl) ro.observe(topbarEl);
  if (filterBarEl) ro.observe(filterBarEl);
}
window.addEventListener('resize', () => syncChromeMetrics(), { passive: true });
window.addEventListener('orientationchange', () => setTimeout(syncChromeMetrics, 150), { passive: true });

supabase.auth.onAuthStateChange((_event, session) => {
  currentUser = session?.user || null;
  if (currentUser) {
    userLabel.textContent = currentUser.email;
    userLabel.title = currentUser.email;
    userLabel.dataset.loggedIn = 'true';
    btnLogin.textContent = 'ออกจากระบบ';
    btnAdd.disabled = false;
  } else {
    userLabel.textContent = 'โหมดดูอย่างเดียว';
    userLabel.title = '';
    userLabel.dataset.loggedIn = 'false';
    btnLogin.textContent = 'ล็อกอิน Google';
    btnAdd.disabled = true;
  }
  syncPanelButtons();
  requestAnimationFrame(syncChromeMetrics);
});

syncChromeMetrics();
setTimeout(syncChromeMetrics, 200);

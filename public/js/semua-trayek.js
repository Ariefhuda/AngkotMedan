document.addEventListener('angkot:data', () => {
  renderRouteExplorer();
  document.getElementById('explorer-search').addEventListener('input', handleExplorerSearch);
  const chips = document.querySelectorAll('.explorer-filter-btn');
  chips.forEach(btn => {
    btn.addEventListener('click', () => {
      explorerFilter = btn.dataset.filter || '';
      explorerPage = 1;
      chips.forEach(c => c.setAttribute('aria-pressed', String(c === btn)));
      renderRouteExplorer();
    });
  });
});

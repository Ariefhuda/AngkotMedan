document.addEventListener('angkot:data', () => {
  document.getElementById('stat-routes').textContent = ANGKOT_ROUTES.length;
  document.getElementById('stat-stops').textContent = ALL_STOPS.length;
  document.getElementById('stat-operators').textContent = new Set(ANGKOT_ROUTES.map(r => r.operator)).size;

  // Panduan warna disusun dari data: warna, jumlah trayek, dan operator yang memakainya.
  const groups = new Map();
  ANGKOT_ROUTES.forEach(r => {
    if (r.warna === '-') return;
    const g = groups.get(r.warna) || { count: 0, operators: new Set() };
    g.count++; g.operators.add(r.operator); groups.set(r.warna, g);
  });
  document.getElementById('livery-guide').innerHTML = [...groups.entries()]
    .sort((a, b) => b[1].count - a[1].count)
    .map(([warna, g]) => `<li>${platHtml({ nomor: g.count, warna }, 'lg')}<div><b>${escapeHtml(getLiveryColor(warna).label)}</b><small>${g.count} trayek. ${escapeHtml([...g.operators].join(', '))}</small></div></li>`)
    .join('');
});

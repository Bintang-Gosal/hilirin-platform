async function initLayout(activePage) {
  const session = await requireAuth();
  if (!session) return null;

  const { data: profile } = await supabaseClient
    .from('profiles')
    .select('username, company_name')
    .eq('id', session.user.id)
    .single();

  const navItems = [
    { id: 'dashboard', href: 'dashboard.html', label: 'Dasbor Kepatuhan' },
    { id: 'kalkulator', href: 'kalkulator.html', label: 'Kalkulator Nilai' },
    { id: 'marketplace', href: 'marketplace.html', label: 'Marketplace Hilir' },
    { id: 'laporan', href: 'laporan.html', label: 'Laporan & ESG' },
    { id: 'peluang', href: 'peluang.html', label: 'Data, Pasar & Asumsi' }
  ];

  const linksHtml = navItems.map(item => `
    <a href="${item.href}" class="${activePage === item.id ? 'active' : ''}">
      ${item.label}
    </a>
  `).join('');

  document.getElementById('sidebar-container').innerHTML = `
    <div style="padding:4px 10px 18px">
      <div style="font-size:20px;font-weight:800;color:#FFFFFF;">Hilirin</div>
      <div style="font-size:12px;color:#A7C4BE;">Air limbah jadi aset</div>
    </div>
    ${linksHtml}
    <div style="margin-top:auto;padding:14px;border:1px solid #1F4A45;border-radius:12px;">
      <div style="font-size:11px;font-weight:700;text-transform:uppercase;color:#A7C4BE;">Operator Aktif</div>
      <div style="font-size:14px;font-weight:700;color:#FFFFFF;margin-top:2px;">@${profile?.username || 'user'}</div>
      <div style="font-size:12px;color:#C4D8D3;">${profile?.company_name || session.user.email}</div>
      <button onclick="logoutUser()" class="btn-logout">Keluar</button>
    </div>
  `;

  return session;
}
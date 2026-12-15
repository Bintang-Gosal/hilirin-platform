// js/dashboard.js
(async () => {
  const session = await initLayout('dashboard');
  if (!session) return;

  // Data simulasi pemantauan real-time per lokasi IPAL
  const sitesData = [
    {
      name: 'KI Cikarang — IPAL Komunal 01',
      debit: '4.250 m³/hari',
      cod: '48,5 mg/L',
      doLevel: '2,4 mg/L',
      risk: 'Rendah (12%)',
      riskColor: '#0F766E',
      aiAction: 'Autopilot aktif: Blower aerasi diturunkan 11% mengikuti beban influen malam.'
    },
    {
      name: 'KI Karawang — IPAL Timur',
      debit: '3.100 m³/hari',
      cod: '84,2 mg/L',
      doLevel: '1,6 mg/L',
      risk: 'Waspada (68%)',
      riskColor: '#B45309',
      aiAction: 'Prediksi 4 jam ke depan: Lonjakan COD dari tenant tekstil. Disarankan naikkan DO ke 2,5 mg/L.'
    },
    {
      name: 'Pabrik Sawit Riau — Kolam Anaerobik',
      debit: '1.850 m³/hari',
      cod: '91,0 mg/L',
      doLevel: '0,4 mg/L',
      risk: 'Tinggi (82%)',
      riskColor: '#B42318',
      aiAction: 'Peringatan dini: Suhu digester naik. Buka katup bypass biogas & tambah dosis nutrien.'
    }
  ];

  // Render kartu monitoring lokasi jika elemen tersedia
  const siteContainer = document.getElementById('site-monitoring-list');
  if (siteContainer) {
    siteContainer.innerHTML = sitesData.map((site, idx) => `
      <div style="border:1px solid #DCE3E0;border-radius:10px;padding:14px;margin-bottom:10px;background:#F8FAFC;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <strong style="font-size:15px;">${site.name}</strong>
          <span style="font-size:12px;font-weight:700;color:${site.riskColor};background:#FFFFFF;padding:4px 10px;border-radius:99px;border:1px solid #DCE3E0;">
            Risiko Pelanggaran: ${site.risk}
          </span>
        </div>
        <div class="mono" style="font-size:13px;color:#4A5A56;margin:8px 0;">
          Debit: <strong>${site.debit}</strong> · COD: <strong>${site.cod}</strong> · DO: <strong>${site.doLevel}</strong>
        </div>
        <div style="font-size:13px;color:#10201D;background:#E6F4F1;padding:8px 12px;border-radius:8px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <span><strong>Rekomendasi AI:</strong> ${site.aiAction}</span>
          <button onclick="approveSetpoint(${idx})" style="background:#0F766E;color:#fff;border:0;padding:6px 12px;border-radius:6px;font-size:12px;font-weight:700;cursor:pointer;">
            Terapkan Setpoint
          </button>
        </div>
      </div>
    `).join('');
  }

  // Fungsi memuat Jejak Audit dari Supabase
  async function loadLogs() {
    const list = document.getElementById('audit-list');
    if (!list) return;

    const { data, error } = await supabaseClient
      .from('audit_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(10);

    if (error) {
      list.innerHTML = `<li style="color:#B42318;">Gagal memuat log: ${error.message}</li>`;
      return;
    }

    list.innerHTML = (data || []).map(row => {
      const waktu = new Date(row.created_at).toLocaleString('id-ID', {
        day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
      });
      return `
        <li style="margin-bottom:6px;">
          <span class="mono" style="font-size:12px;color:#5F6E6A;">[${waktu}]</span>
          <strong>[${row.tag}] ${row.site_name}</strong>: ${row.message}
          <span class="mono" style="color:#0F766E;font-size:12px;">#${row.hash_code}</span>
        </li>
      `;
    }).join('') || '<li>Belum ada log tersimpan di database.</li>';
  }

  // Fungsi global untuk tombol "Terapkan Setpoint" per lokasi
  window.approveSetpoint = async (index) => {
    const site = sitesData[index];
    const hash = Math.random().toString(16).substring(2, 10);

    const { error } = await supabaseClient.from('audit_logs').insert([{
      user_id: session.user.id,
      site_name: site.name,
      tag: 'AI-AUTOPILOT',
      message: `Operator menyetujui rekomendasi: ${site.aiAction}`,
      hash_code: hash
    }]);

    if (error) {
      alert('Gagal menyimpan log ke Supabase: ' + error.message);
    } else {
      loadLogs();
    }
  };

  // Tombol simulasi log cepat
  const btnSimpan = document.getElementById('btn-simpan-log');
  if (btnSimpan) {
    btnSimpan.onclick = () => window.approveSetpoint(0);
  }

  loadLogs();
})();
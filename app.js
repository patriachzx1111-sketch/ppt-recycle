// app.js — ส่วนที่หน้า LIFF ทั้งสองหน้าใช้ร่วมกัน
(function () {
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const baht = n => Number(n).toLocaleString('th-TH', { maximumFractionDigits: 2 });
  const TH_DAYS = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'];
  const TH_MONTHS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  function thDate(ymd, withDay) {
    const [y, m, d] = String(ymd).split('-').map(Number);
    if (!y) return ymd || '';
    const dt = new Date(Date.UTC(y, m - 1, d));
    return (withDay ? TH_DAYS[dt.getUTCDay()] + ' ' : '') + d + ' ' + TH_MONTHS[m - 1] + ' ' + (y + 543);
  }

  async function init(liffId) {
    await liff.init({ liffId });
    if (!liff.isLoggedIn()) { liff.login({ redirectUri: location.href }); return new Promise(() => {}); }
  }

  async function api(name, data) {
    let res;
    try {
      res = await fetch(APP.apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },  // text/plain เลี่ยง CORS preflight ของ Apps Script
        body: JSON.stringify({ api: name, token: liff.getAccessToken(), data: data || {} }),
      });
    } catch (e) { throw new Error('เชื่อมต่อไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองใหม่'); }
    const out = await res.json().catch(() => ({ ok: false, error: 'ระบบตอบกลับผิดพลาด' }));
    if (!out.ok) throw new Error(out.error || 'เกิดข้อผิดพลาด');
    return out;
  }

  // ส่งข้อความในนามลูกค้า เพื่อให้บอท reply กลับ (ฟรี) แล้วปิดหน้า
  async function sendAndClose(text) {
    if (liff.isInClient()) {
      try { await liff.sendMessages([{ type: 'text', text }]); liff.closeWindow(); return true; }
      catch (e) { console.warn(e); }
    }
    return false;
  }

  function openLiff(liffId) { location.href = 'https://liff.line.me/' + liffId; }

  function fatal(msg) {
    $('app').innerHTML = `<div class="card center"><div class="big">⚠️</div><p>${esc(msg)}</p>
      <button class="btn ghost" onclick="location.reload()">ลองใหม่</button></div>`;
  }

  window.UI = { $, esc, baht, thDate, init, api, sendAndClose, openLiff, fatal };
})();

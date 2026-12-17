const $ = (id) => document.getElementById(id);
const vnd = (n) => n.toLocaleString('vi-VN') + ' đ';

$('cu').value = localStorage.getItem('chiSoCu') || '';
$('vat').value = localStorage.getItem('vat') || 8;

// Thu nhỏ ảnh và tăng tương phản cho dễ đọc số; ảnh điện thoại thường rất to, OCR sẽ chậm.
function chuanBi(file) {
  return new Promise((ok, loi) => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, 1600 / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = img.width * k; c.height = img.height * k;
      const ctx = c.getContext('2d');
      ctx.filter = 'grayscale(1) contrast(1.6)';
      ctx.drawImage(img, 0, 0, c.width, c.height);
      ok(c);
    };
    img.onerror = loi;
    img.src = URL.createObjectURL(file);
  });
}

let worker;
async function docSo(file) {
  $('anh').src = URL.createObjectURL(file);
  $('anh').hidden = false;
  $('trangThai').textContent = 'Đang đọc số trên ảnh…';
  try {
    if (!worker) {
      worker = await Tesseract.createWorker('eng');
      await worker.setParameters({ tessedit_char_whitelist: '0123456789' });
    }
    const { data } = await worker.recognize(await chuanBi(file));
    // Mặt đồng hồ còn số seri, số hiệu… nên lấy dãy số có chữ to nhất, thường là chỉ số kWh.
    const so = data.words
      .filter((w) => /^\d{3,}$/.test(w.text))
      .sort((a, b) => (b.bbox.y1 - b.bbox.y0) - (a.bbox.y1 - a.bbox.y0))[0];
    if (so) {
      $('moi').value = parseInt(so.text, 10);
      $('trangThai').textContent = `Đọc được: ${so.text}. Hãy so lại với ảnh và sửa nếu sai.`;
      tinh();
    } else {
      $('trangThai').textContent = 'Không đọc được số. Hãy chụp gần, thẳng, đủ sáng, hoặc nhập tay.';
    }
  } catch (e) {
    $('trangThai').textContent = 'Lỗi đọc ảnh (lần đầu cần có mạng để tải bộ nhận dạng). Hãy nhập tay.';
    console.error(e);
  }
}

function tinh() {
  const cu = Number($('cu').value), moi = Number($('moi').value), vat = Number($('vat').value) || 0;
  localStorage.setItem('vat', vat);
  $('luu').hidden = !$('moi').value;
  if ($('cu').value === '' || $('moi').value === '') return ($('ketQua').innerHTML = '');
  const kwh = moi - cu;
  if (kwh < 0) return ($('ketQua').innerHTML = '<p>Chỉ số hiện tại nhỏ hơn kỳ trước, hãy kiểm tra lại.</p>');
  const r = tinhTien(kwh, vat);
  $('ketQua').innerHTML = `
    <p>Điện đã dùng: <b>${kwh} kWh</b></p>
    <table>${r.dong.map((d) => `<tr><td>Bậc ${d.tu}–${d.den === Infinity ? '…' : d.den}: ${d.so} × ${vnd(d.gia)}</td><td>${vnd(d.tien)}</td></tr>`).join('')}
    <tr><td>Thuế VAT ${vat}%</td><td>${vnd(r.thue)}</td></tr></table>
    <p class="tong">Tổng: ${vnd(r.tong)}</p>`;
}

$('chup').onchange = $('tai').onchange = (e) => e.target.files[0] && docSo(e.target.files[0]);
['cu', 'moi', 'vat'].forEach((id) => ($(id).oninput = tinh));
$('luu').onclick = () => {
  localStorage.setItem('chiSoCu', $('moi').value);
  $('cu').value = $('moi').value;
  $('moi').value = '';
  tinh();
  $('trangThai').textContent = 'Đã lưu. Tháng sau chỉ cần chụp chỉ số mới.';
};
tinh();

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');

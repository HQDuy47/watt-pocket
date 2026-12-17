// Biểu giá điện sinh hoạt 5 bậc, áp dụng từ 01/11/2026 (QĐ 2892/QĐ-BCT), đồng/kWh, chưa VAT.
// Giá thay đổi thì chỉ cần sửa bảng này.
const BAC = [
  { den: 100, gia: 1901 },
  { den: 200, gia: 2289 },
  { den: 400, gia: 2894 },
  { den: 700, gia: 3456 },
  { den: Infinity, gia: 3844 },
];

function tinhTien(kwh, vat) {
  const dong = [];
  let tu = 0, conLai = kwh, truocThue = 0;
  for (const b of BAC) {
    if (conLai <= 0) break;
    const so = Math.min(conLai, b.den - tu);
    dong.push({ tu: tu + 1, den: b.den, so, gia: b.gia, tien: so * b.gia });
    truocThue += so * b.gia;
    conLai -= so;
    tu = b.den;
  }
  const thue = Math.round(truocThue * vat / 100);
  return { dong, truocThue, thue, tong: truocThue + thue };
}

if (typeof module !== 'undefined') module.exports = { tinhTien };

// MENU VÀ GIÁ: sửa ở đây, cả trang web lẫn tin nhắn Zalo đều đổi theo.
// Giá tính bằng đồng. Hết món nào thì thêm  het: true  vào món đó.

const ML = { M: 10000, L: 15000 };
const CHAI = { Chai: 10000 };
const CHEN = { "Chén": 5000 };

export const MENU = [
  {
    ten: "Chè đá", mau: "do",
    mon: [
      { id: "dau-ngu", ten: "Chè đậu ngự", gia: { M: 15000 } },
      { id: "bap", ten: "Chè bắp", gia: ML },
      { id: "chuoi", ten: "Chè chuối", gia: ML },
      { id: "thap-cam", ten: "Chè thập cẩm", gia: ML },
      { id: "dau-xanh", ten: "Chè đậu xanh", gia: ML },
      { id: "dau-xanh-hat", ten: "Chè đậu xanh hạt", gia: ML },
      { id: "xu-xoa", ten: "Chè xu xoa mix hạt chia", gia: ML },
      { id: "dau-den-dua", ten: "Chè đậu đen mix dừa non", gia: ML },
    ],
  },
  {
    ten: "Chè nóng", mau: "xanh",
    mon: [
      { id: "dau-van", ten: "Chè đậu ván", gia: ML },
      { id: "troi-nuoc", ten: "Chè trôi nước", gia: ML },
      { id: "banh-canh", ten: "Chè bánh canh", gia: ML },
      { id: "bong-cau", ten: "Chè bông cau", gia: ML },
      { id: "bot-bang", ten: "Chè đậu xanh bột báng", gia: ML },
    ],
  },
  {
    ten: "Chè mùa hè", mau: "do",
    mon: [
      { id: "ss-dau-nanh", ten: "Sương sáo đậu nành cốt dừa", gia: ML },
      { id: "ss-dau-xanh", ten: "Sương sáo đậu xanh cốt dừa", gia: ML },
      { id: "ss-sua", ten: "Sương sáo sữa", gia: ML },
    ],
  },
  {
    ten: "Nước giải khát", mau: "xanh",
    mon: [
      { id: "nuoc-dau-nanh", ten: "Đậu nành", gia: CHAI },
      { id: "rau-ma", ten: "Rau má", gia: CHAI },
      { id: "dau-nanh-rau-ma", ten: "Đậu nành mix rau má", gia: CHAI },
      { id: "dau-nanh-sua-dx", ten: "Đậu nành mix sữa đậu xanh", gia: CHAI },
      { id: "rau-ma-sua-dx", ten: "Rau má mix sữa đậu xanh", gia: CHAI },
    ],
  },
  {
    ten: "Xôi & chè nếp", mau: "do",
    mon: [
      { id: "xoi-trang", ten: "Xôi nếp trắng", gia: CHEN },
      { id: "xoi-dau-xanh", ten: "Xôi nếp trắng mix đậu xanh", gia: CHEN },
      { id: "nep-dau-den", ten: "Chè nếp mix đậu đen", gia: CHEN },
      { id: "nep-dau-xanh", ten: "Chè nếp mix đậu xanh", gia: CHEN },
      { id: "nep-dau-ngu", ten: "Chè nếp mix đậu ngự", gia: CHEN },
      { id: "nep-thap-cam", ten: "Chè nếp mix thập cẩm", gia: CHEN },
    ],
  },
];

export const CACH_NHAN = [
  { id: "vsip", ten: "Giao khu VSIP", moTa: "Miễn phí, đơn từ 100k", giao: true, toiThieu: 100000 },
  { id: "tqt", ten: "Giao phường Trương Quang Trọng", moTa: "Miễn phí, giao quanh phường", giao: true },
  { id: "cn1", ten: "Đến lấy ở chi nhánh 1", moTa: "Buổi sáng, Chợ Hàng Rượu, quán Cô Đàm" },
  { id: "cn2", ten: "Đến lấy ở chi nhánh 2", moTa: "14h – 19h mỗi ngày, 394 Nguyễn Văn Linh, sát Điện Máy Xanh" },
];

export const SO_LUONG_TOI_DA = 50;
export const tien = (n) => n.toLocaleString("vi-VN") + "đ";
export const chuanHoaSdt = (s) => String(s ?? "").replace(/[\s.\-()]/g, "").replace(/^\+?84/, "0");

const gon = (s, max) => String(s ?? "").replace(/\s+/g, " ").trim().slice(0, max);

const BANG_MON = new Map(MENU.flatMap((n) => n.mon.map((m) => [m.id, m])));

// gio: { "bap|M": 2, ... } -> các dòng món kèm giá lấy từ menu
export function tinhGio(gio) {
  const dong = [];
  for (const [khoa, sl] of Object.entries(gio ?? {})) {
    const [id, size] = khoa.split("|");
    const mon = BANG_MON.get(id);
    if (!mon || mon.het || !Object.hasOwn(mon.gia, size)) continue;
    if (!Number.isInteger(sl) || sl < 1 || sl > SO_LUONG_TOI_DA) continue;
    dong.push({ khoa, ten: mon.ten, size, sl, tien: mon.gia[size] * sl });
  }
  return { dong, tong: dong.reduce((t, d) => t + d.tien, 0) };
}

// Kiểm tra đơn. Trả về { loi, o } nếu sai, hoặc { don } nếu đúng.
export function kiemTraDon(d) {
  const { dong, tong } = tinhGio(d?.gio);
  if (!dong.length) return { loi: "Bạn chưa chọn món nào." };
  if (dong.length !== Object.keys(d.gio).length)
    return { loi: "Có món vừa hết hoặc đổi giá. Bạn tải lại trang rồi chọn lại nhé." };
  const nhan = CACH_NHAN.find((c) => c.id === d.nhan);
  if (!nhan) return { loi: "Bạn chọn cách nhận chè nhé.", o: "nhan" };
  if (nhan.toiThieu && tong < nhan.toiThieu)
    return { loi: `${nhan.ten} cần đơn từ ${tien(nhan.toiThieu)}. Bạn thêm ${tien(nhan.toiThieu - tong)} nữa nhé.`, o: "nhan" };
  const ten = gon(d.ten, 60);
  if (!ten) return { loi: "Bạn cho tiệm xin tên nhé.", o: "ten" };
  const sdt = chuanHoaSdt(d.sdt);
  if (!/^0\d{9}$/.test(sdt)) return { loi: "Số điện thoại cần đủ 10 số, bắt đầu bằng 0.", o: "sdt" };
  const diaChi = nhan.giao ? gon(d.diaChi, 200) : "";
  if (nhan.giao && !diaChi) return { loi: "Bạn ghi địa chỉ giao giúp tiệm nhé.", o: "diaChi" };
  return { don: { dong, tong, nhan, ten, sdt, diaChi, gio: gon(d.gioNhan, 60), ghiChu: gon(d.ghiChu, 300) } };
}

export function noiDungTin(don, ma) {
  return [
    ma ? `🍧 ĐƠN MỚI #${ma}` : "🍧 ĐẶT CHÈ CÔ ĐÀM",
    "",
    ...don.dong.map((d) => `• ${d.sl} × ${d.ten} (${d.size}): ${tien(d.tien)}`),
    `TỔNG: ${tien(don.tong)}`,
    "",
    `Khách: ${don.ten}`,
    `SĐT: ${don.sdt}`,
    `Nhận: ${don.nhan.ten}`,
    don.diaChi && `Địa chỉ: ${don.diaChi}`,
    `Giờ nhận: ${don.gio || "Sớm nhất có thể"}`,
    don.ghiChu && `Ghi chú: ${don.ghiChu}`,
  ].filter((x) => typeof x === "string").join("\n");
}

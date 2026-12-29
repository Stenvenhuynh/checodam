import { MENU, CACH_NHAN, SO_LUONG_TOI_DA, tien, tinhGio, kiemTraDon, noiDungTin } from "./menu.js";
import { coAnh, anhMon } from "./hinh.js";
import { SUPABASE_URL, SUPABASE_KEY } from "./config.js";

const $ = (s) => document.querySelector(s);
const el = (tag, props = {}, ...con) => {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...con);
  return e;
};
const k = (n) => n / 1000 + "k";
const form = $("#don");

// Nhớ giỏ và thông tin khách trên máy của khách, để lần sau đỡ gõ lại.
const doc = (khoa) => { try { return JSON.parse(localStorage.getItem(khoa)) ?? {}; } catch { return {}; } };
const luu = (khoa, v) => { try { localStorage.setItem(khoa, JSON.stringify(v)); } catch {} };

let gio = Object.fromEntries(tinhGio(doc("gio")).dong.map((d) => [d.khoa, d.sl]));

function doi(khoa, them) {
  const sl = Math.min(SO_LUONG_TOI_DA, (gio[khoa] ?? 0) + them);
  if (sl > 0) gio[khoa] = sl; else delete gio[khoa];
  luu("gio", gio);
  veGio();
}

const nutSize = new Map();
const nutChon = (m) => el("div", { className: "size" }, ...(m.het ? [el("span", { className: "het", textContent: "Hết món" })] :
  Object.entries(m.gia).map(([size, gia]) => {
    const khoa = `${m.id}|${size}`;
    const nut = el("button", { type: "button", onclick: () => doi(khoa, 1) });
    nutSize.set(khoa, { nut, ten: m.ten, size, gia });
    return nut;
  })));
const hinh = (m) => document.createRange().createContextualFragment(anhMon(m.id));
const ten = (m) => el("span", { className: "ten", textContent: m.ten });

// Món có ảnh thành thẻ lớn, món chưa có ảnh thành dòng gọn bên dưới.
const mucNhom = new Map();
MENU.forEach((nhom, i) => {
  const lon = nhom.mon.filter((m) => coAnh(m.id)), gon = nhom.mon.filter((m) => !coAnh(m.id));
  const muc = el("a", { href: `#nhom-${i}`, textContent: nhom.ten });
  const phan = el("section", { id: `nhom-${i}`, className: `nhom ${nhom.mau}` }, el("h2", { textContent: nhom.ten }));
  if (lon.length) phan.append(el("ul", { className: "the" }, ...lon.map((m) =>
    el("li", {}, hinh(m), el("div", { className: "chu-mon" }, ten(m), nutChon(m))))));
  if (gon.length) phan.append(el("ul", { className: "dong" }, ...gon.map((m) => el("li", {}, hinh(m), ten(m), nutChon(m)))));
  mucNhom.set(phan, muc);
  $("#muc").append(muc);
  $("#menu").append(phan);
});

// Tô đậm nhóm món đang xem trên thanh chọn nhóm.
const theoDoi = new IntersectionObserver((ds) => {
  const dang = ds.find((e) => e.isIntersecting);
  if (!dang) return;
  for (const [phan, muc] of mucNhom) muc.toggleAttribute("aria-current", phan === dang.target);
  const muc = mucNhom.get(dang.target);
  $("#muc").scrollTo({ left: muc.offsetLeft - 60, behavior: "smooth" });
}, { rootMargin: "-90px 0px -80% 0px" });
for (const phan of mucNhom.keys()) theoDoi.observe(phan);
$("#nhan").append(...CACH_NHAN.map((c) => el("label", { className: "lua" },
  el("input", { type: "radio", name: "nhan", value: c.id }),
  el("span", {}, c.ten, el("small", { textContent: c.moTa })))));

function veGio() {
  const { dong, tong } = tinhGio(gio);
  for (const [khoa, { nut, ten, size, gia }] of nutSize) {
    const sl = gio[khoa];
    nut.textContent = sl ? `${size} × ${sl}` : `${size} ${k(gia)}`;
    nut.className = sl ? "co" : "";
    nut.setAttribute("aria-label", `Thêm ${ten}, ${size}, ${tien(gia)}${sl ? `, đã chọn ${sl}` : ""}`);
  }
  const dangBam = document.activeElement?.dataset?.nut;
  $("#gio").replaceChildren(...dong.map((d) => {
    const nut = (dau, them, nhan) => {
      const b = el("button", { type: "button", textContent: dau, ariaLabel: `${nhan} ${d.ten} ${d.size}`, onclick: () => doi(d.khoa, them) });
      b.dataset.nut = d.khoa + dau;
      return b;
    };
    return el("li", {},
      el("span", {}, d.ten, el("small", { textContent: `${d.size}, ${tien(d.tien)}` })),
      el("span", { className: "dem" }, nut("−", -1, "Bớt"), el("span", { textContent: d.sl }), nut("+", 1, "Thêm")));
  }));
  if (dangBam) document.querySelector(`[data-nut="${CSS.escape(dangBam)}"]`)?.focus();
  $("#trong").hidden = dong.length > 0;
  $("#tong").hidden = !dong.length;
  $("#tong strong").textContent = tien(tong);
  const soMon = dong.reduce((t, d) => t + d.sl, 0);
  $("#thanh span").textContent = `${soMon} món, ${tien(tong)}`;
  capNhatThanh();
}

// Thanh "Xem đơn" ẩn đi khi khách đã thấy đơn hoặc đã gửi xong.
let thayDon = false;
const capNhatThanh = () => { $("#thanh").hidden = thayDon || form.hidden || !Object.keys(gio).length; };
new IntersectionObserver(([e]) => { thayDon = e.isIntersecting; capNhatThanh(); }).observe(form);

function capNhatNhan() {
  $("#o-dia-chi").hidden = !CACH_NHAN.find((c) => c.id === form.elements.nhan.value)?.giao;
}

const cu = doc("khach");
for (const o of ["ten", "sdt", "diaChi", "nhan"]) if (typeof cu[o] === "string") form.elements[o].value = cu[o];

form.addEventListener("change", capNhatNhan);
form.addEventListener("input", () => baoLoi());

function baoLoi(loi = "", o) {
  form.querySelectorAll("[aria-invalid]").forEach((e) => e.removeAttribute("aria-invalid"));
  $("#loi").textContent = loi;
  $("#loi").hidden = !loi;
  if (!o) return;
  const cho = o === "nhan" ? form.querySelector("[name=nhan]:checked, [name=nhan]") : form.elements[o];
  if (o !== "nhan") cho.setAttribute("aria-invalid", "true");
  cho.focus();
}

function hienKetQua(...con) {
  const kq = $("#ket-qua");
  kq.replaceChildren(...con);
  kq.hidden = false;
  capNhatThanh();
  kq.scrollIntoView({ block: "center" });
  kq.focus({ preventScroll: true });
}

const goi = () => el("a", { href: "tel:0935322408", textContent: "Gọi tiệm" });

form.addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const { ten, sdt, diaChi, gioNhan, ghiChu, website, nhan } = Object.fromEntries(new FormData(form));
  const d = { ten, sdt, diaChi, gioNhan, ghiChu, website, nhan, gio };
  const { loi, o, don } = kiemTraDon(d);
  if (loi) return baoLoi(loi, o);
  baoLoi();
  $("#ket-qua").hidden = true;
  luu("khach", { ten, sdt, diaChi, nhan });

  const nut = $("#gui");
  nut.disabled = true;
  nut.textContent = "Đang gửi...";
  try {
    const r = await fetch(SUPABASE_URL ? `${SUPABASE_URL}/functions/v1/dat-hang` : "/api/dat-hang", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(SUPABASE_KEY && { apikey: SUPABASE_KEY }) },
      body: JSON.stringify({ ...d, tong: don.tong }),
      signal: AbortSignal.timeout(25_000),
    });
    const kq = await r.json();
    if (r.status === 422) return baoLoi(kq.loi, kq.o);
    if (!r.ok) throw new Error(kq.loi);

    gio = {};
    luu("gio", gio);
    form.elements.gioNhan.value = form.elements.ghiChu.value = "";
    form.hidden = true;
    veGio();
    hienKetQua(
      el("h2", { textContent: kq.chayThu ? "Chạy thử thành công" : "Tiệm đã nhận đơn" }),
      el("p", { textContent: kq.chayThu
        ? "Đơn chỉ in ra màn hình máy chủ, chưa gửi Zalo vì chưa điền token."
        : `Cảm ơn ${don.ten}. Tiệm sẽ liên hệ số ${don.sdt} để xác nhận.` }),
      el("pre", { textContent: noiDungTin(don, kq.ma) }),
      el("div", { className: "lien-he" }, goi(),
        el("button", { type: "button", textContent: "Đặt đơn khác", onclick: () => {
          $("#ket-qua").hidden = true;
          form.hidden = false;
          scrollTo(0, 0);
        } })));
  } catch {
    // Không chắc tiệm đã nhận: giữ nguyên giỏ và cho khách tự nhắn.
    const tin = noiDungTin(don);
    const chep = el("button", { type: "button", textContent: "Chép đơn", onclick: async () => {
      try { await navigator.clipboard.writeText(tin); chep.textContent = "Đã chép"; }
      catch { chep.textContent = "Bấm giữ phần trên để chép"; }
    } });
    hienKetQua(
      el("h2", { textContent: "Chưa gửi được đơn" }),
      el("p", { textContent: "Bạn chép đơn dưới đây rồi nhắn Zalo cho tiệm, hoặc gọi điện để đặt nhé." }),
      el("pre", { textContent: tin }),
      el("div", { className: "lien-he" }, chep,
        el("a", { href: "https://zalo.me/0964225309", target: "_blank", rel: "noopener", textContent: "Mở Zalo" }), goi()));
  } finally {
    nut.disabled = false;
    nut.textContent = "Gửi đơn";
  }
});

capNhatNhan();
veGio();

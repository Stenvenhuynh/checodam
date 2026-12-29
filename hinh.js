// Hình minh hoạ từng món, vẽ bằng SVG từ màu nguyên liệu.
// kieu: ly (chè đá), nong (chè nóng, ly nhựa bốc khói), nuoc (chai nhựa), xoi (xôi, chén nhựa), nep (chè nếp, chén nhựa)
// lop: các lớp màu từ dưới lên. hat: màu hạt/topping rải bên trong.
const HINH = {
  "dau-ngu": { kieu: "ly", lop: ["#e9cf9c", "#f3e2bd", "#fffaf0"], hat: ["#f7ecd0", "#d9b679"], to: 1.5 },
  "bap": { kieu: "ly", lop: ["#f2c744", "#f8dd86", "#fffaf0"], hat: ["#ffd84a", "#eeb21f"] },
  "chuoi": { kieu: "ly", lop: ["#eccb86", "#f6e6bf", "#fffaf0"], hat: ["#f9e27d", "#e6b450"], to: 1.8 },
  "thap-cam": { kieu: "ly", lop: ["#7a2e22", "#e8bf4a", "#5f9b57", "#fffaf0"], hat: ["#c8452f", "#f7e08a", "#3f7f4a"] },
  "dau-xanh": { kieu: "ly", lop: ["#dcb63f", "#ecd06f", "#fffaf0"], hat: [] },
  "dau-xanh-hat": { kieu: "ly", lop: ["#a9a84a", "#cfc877", "#fffaf0"], hat: ["#7f8f35", "#c2bf5c"] },
  "xu-xoa": { kieu: "ly", lop: ["#d99a4a", "#efc988", "#f8ead0"], hat: ["#3a2a22", "#3a2a22", "#fbe6bd"], to: 0.6, nhieu: 34 },
  "dau-den-dua": { kieu: "ly", lop: ["#3b1f22", "#5d3435", "#fffaf0"], hat: ["#1f1012", "#fff6e6"] },
  "dau-van": { kieu: "nong", lop: ["#e6c789"], hat: ["#fbf1d6", "#f2dfb0"], to: 1.4 },
  "troi-nuoc": { kieu: "nong", lop: ["#c98a3c"], hat: ["#fffdf6"], to: 3, nhieu: 5 },
  "banh-canh": { kieu: "nong", lop: ["#efdcb4"], soi: "#fffdf6" },
  "bong-cau": { kieu: "nong", lop: ["#ecd9a2"], hat: ["#e0ae2e", "#f0c85a"] },
  "bot-bang": { kieu: "nong", lop: ["#dfc05a"], hat: ["#fffbe9", "#f8efc6"], to: 0.7, nhieu: 30 },
  "ss-dau-nanh": { kieu: "ly", lop: ["#2a211f", "#f3e6c8", "#fffaf0"], khoi: "#2a211f" },
  "ss-dau-xanh": { kieu: "ly", lop: ["#2a211f", "#e3c558", "#fffaf0"], khoi: "#2a211f" },
  "ss-sua": { kieu: "ly", lop: ["#2a211f", "#fffaf0"], khoi: "#2a211f" },
  "nuoc-dau-nanh": { kieu: "nuoc", lop: ["#f3e6c6"] },
  "rau-ma": { kieu: "nuoc", lop: ["#5e9b41"] },
  "dau-nanh-rau-ma": { kieu: "nuoc", lop: ["#6da64c", "#f3e6c6"] },
  "dau-nanh-sua-dx": { kieu: "nuoc", lop: ["#e2c65e", "#f3e6c6"] },
  "rau-ma-sua-dx": { kieu: "nuoc", lop: ["#e2c65e", "#6da64c"] },
  "xoi-trang": { kieu: "xoi", lop: ["#fffdf4"], hat: ["#efe6cc"], nhieu: 26 },
  "xoi-dau-xanh": { kieu: "xoi", lop: ["#fffdf4"], hat: ["#efc840", "#e3b52c"], nhieu: 26 },
  "nep-dau-den": { kieu: "nep", lop: ["#6a4244"], hat: ["#23110f", "#f5ead6"] },
  "nep-dau-xanh": { kieu: "nep", lop: ["#e8d28a"], hat: ["#dcae2b", "#fffbea"] },
  "nep-dau-ngu": { kieu: "nep", lop: ["#efe0bb"], hat: ["#fffaf0", "#d8b476"], to: 1.4 },
  "nep-thap-cam": { kieu: "nep", lop: ["#ead9b0"], hat: ["#c8452f", "#23110f", "#dcae2b", "#5f9b57"] },
};

// Món đã có ảnh trong web/anh/<mã món>.webp. Món không có tên ở đây thì dùng hình vẽ.
const CO_ANH = new Set([
  "dau-ngu", "bap", "chuoi", "thap-cam", "dau-xanh", "dau-xanh-hat", "xu-xoa", "dau-den-dua",
  "dau-van", "troi-nuoc", "banh-canh", "bong-cau", "bot-bang",
  "ss-dau-nanh", "ss-dau-xanh", "ss-sua",
  "nuoc-dau-nanh", "rau-ma", "dau-nanh-rau-ma", "dau-nanh-sua-dx", "rau-ma-sua-dx",
]);
export const coAnh = (id) => CO_ANH.has(id);
export const anhMon = (id) => coAnh(id)
  ? `<img src="anh/${id}.webp" alt="" width="956" height="693" loading="lazy">`
  : veHinh(id);
let dem = 0;
const LY = "M22 16H78L70.5 97Q70 104 63 104H37Q30 104 29.500 97Z";

const CHAI = "M41 20V27Q28 35 28 48V96Q28 104 36 104H64Q72 104 72 96V48Q72 35 59 27V20Z";

function veHinh(id) {
  const h = HINH[id] ?? { kieu: "ly", lop: ["#e9cf9c", "#fffaf0"], hat: [] };
  const clip = `ly${dem++}`;
  // Số "ngẫu nhiên" cố định theo tên món, để hình không đổi mỗi lần tải.
  let s = [...id].reduce((t, c) => (t * 31 + c.charCodeAt(0)) >>> 0, 7);
  const r = (a, b) => { s = (s * 1664525 + 1013904223) >>> 0; return a + (s / 2 ** 32) * (b - a); };
  const hat = (n, x, y) => !h.hat?.length ? "" : Array.from({ length: n }, (_, i) => {
    const [cx, cy] = [x(), y()];
    const k = h.to ?? 1;
    return `<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${3.6 * k}" ry="${2.6 * k}" fill="${h.hat[i % h.hat.length]}" transform="rotate(${r(0, 180) | 0} ${cx.toFixed(1)} ${cy.toFixed(1)})"/>`;
  }).join("");
  let trong = "";

  if (["ly", "nong", "nuoc"].includes(h.kieu)) {
    const nong = h.kieu === "nong", laLy = h.kieu !== "nuoc", than = laLy ? LY : CHAI, day = 104, dinh = laLy ? 26 : 36, cao = (day - dinh) / h.lop.length;
    h.lop.forEach((mau, i) => {
      const y = day - cao * (i + 1);
      trong += `<path fill="${mau}" d="M15 ${y}Q32 ${y - 5} 50 ${y}T85 ${y}V${day - cao * i + 6}H15Z"/>`;
    });
    trong += hat(h.nhieu ?? 20, () => r(29, 71), () => r(nong ? 36 : 48, 98));
    if (h.soi) for (let i = 0; i < 8; i++)
      trong += `<path d="M${r(24, 32).toFixed(1)} ${40 + i * 7.5}q10 -7 20 0t24 -1" fill="none" stroke="${h.soi}" stroke-width="3.600" stroke-linecap="round"/>`;
    if (h.khoi) for (let i = 0; i < 9; i++) {
      const x = r(30, 60), y = r(44, 88);
      trong += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="10" height="10" rx="2" fill="${h.khoi}" transform="rotate(${r(0, 90) | 0} ${x + 5} ${y + 5})"/>`;
    }
    if (h.kieu === "ly") for (const [x, y, g] of [[31, 22, 12], [46, 26, -14], [59, 21, 20]])
      trong += `<rect x="${x}" y="${y}" width="14" height="13" rx="3" fill="#fff" fill-opacity=".72" stroke="#cfe0de" stroke-width="1" transform="rotate(${g} ${x + 7} ${y + 6})"/>`;
    // Chai có nắp, ly có vành nhựa và muỗng; ly chè nóng thêm khói.
    const vanh = laLy ? `<rect x="18" y="13" width="64" height="5.500" rx="2.700" fill="#fff" stroke="#9fb3ab" stroke-width="1.500"/>` : "";
    const khoi = nong ? [36, 50, 64].map((x, j) => `<path d="M${x} ${8 - (j % 2) * 4}q-5 -5 0 -10t0 -10" fill="none" stroke="#a8957a" stroke-width="2.500" stroke-linecap="round" opacity=".6"/>`).join("") : "";
    const que = nong ? khoi : !laLy
      ? `<rect x="38" y="8" width="24" height="13" rx="3" fill="#fffdf8" stroke="#9fb3ab" stroke-width="1.8"/>`
      : `<path d="M60 50L76 5" stroke="#b9a68a" stroke-width="3.500" stroke-linecap="round"/>`;
    return `<svg viewBox="0 ${nong ? -20 : 0} 100 ${nong ? 132 : 112}" aria-hidden="true"><ellipse cx="50" cy="105" rx="30" ry="5" fill="#3b2418" opacity=".13"/>${que}
<clipPath id="${clip}"><path d="${than}"/></clipPath><path d="${than}" fill="#fff" fill-opacity=".55"/><g clip-path="url(#${clip})">${trong}</g>
<path d="${laLy ? "M29 24L35 92" : "M35 50V92"}" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5"/><path d="${than}" fill="none" stroke="#9fb3ab" stroke-width="1.800"/>${vanh}</svg>`;
  }

  const xoi = h.kieu === "xoi";
  const bong = `<ellipse cx="50" cy="104" rx="30" ry="5" fill="#3b2418" opacity=".13"/>`;
  // Chén nhựa trong, thấy màu bên trong.
  const than = `${bong}<path d="M10 54L25 98Q26 103 32 103H68Q74 103 75 98L90 54Z" fill="#fff" fill-opacity=".7"/>
<path d="M14 56L28 96Q29 99 33 99H67Q71 99 72 96L86 56Z" fill="${h.lop[0]}" opacity=".8"/>
<path d="M26 72L33 97M39 74L42 98M50 75V99M61 74L58 98M74 72L67 97" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".55"/>
<path d="M10 54L25 98Q26 103 32 103H68Q74 103 75 98L90 54" fill="none" stroke="#9fb3ab" stroke-width="1.800"/>
<ellipse cx="50" cy="54" rx="43" ry="15" fill="#fff" fill-opacity=".85" stroke="#9fb3ab" stroke-width="1.800"/><ellipse cx="50" cy="54.500" rx="39" ry="12.800" fill="none" stroke="#9fb3ab" stroke-width=".9"/>`;
  if (xoi) {
    const go = "M13 55Q16 20 50 19T87 55Q70 66 50 66T13 55Z";
    trong = `<clipPath id="${clip}"><path d="${go}"/></clipPath><path d="${go}" fill="${h.lop[0]}" stroke="#e0d3b2" stroke-width="1.500"/><g clip-path="url(#${clip})">${hat(h.nhieu, () => r(20, 80), () => r(24, 60))}</g>`;
    return `<svg viewBox="0 0 100 112" aria-hidden="true">${than}${trong}</svg>`;
  }
  // Rải topping trong mặt chén hình bầu dục
  let i = 0;
  const n = h.nhieu ?? 20, goc = () => i * 2.4, ban = () => Math.sqrt((i + 0.5) / n);
  trong = `<ellipse cx="50" cy="55" rx="37" ry="11.500" fill="${h.lop[0]}"/><clipPath id="${clip}"><ellipse cx="50" cy="55" rx="37" ry="11.500"/></clipPath><g clip-path="url(#${clip})">`;
  trong += hat(n, () => 50 + 33 * ban() * Math.cos(goc()), () => 55 + 9 * ban() * Math.sin(goc() + 0 * i++));
  trong += `<path d="M22 53Q34 46 52 48" fill="none" stroke="#fffdf6" stroke-width="3" stroke-linecap="round" opacity=".75"/></g>`;
  return `<svg viewBox="0 0 100 112" aria-hidden="true">${than}${trong}</svg>`;
}

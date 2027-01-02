# Báo cáo 6 — Local SEO: 4 trang tỉnh (P1)

Đối tượng: `khu-vuc/nam-dinh/`, `khu-vuc/ninh-binh/`, `khu-vuc/thai-binh/`, `khu-vuc/ha-nam/` (đọc toàn bộ source, đối chiếu production qua compare-dist).

## Nội dung khác biệt thật (không copy-paste)

Pairwise similarity văn bản **chỉ phần nội dung** (đã loại nav/footer dùng chung):

| Cặp | Similarity |
|---|:---:|
| Nam Định ↔ Ninh Bình | 0.564 |
| Nam Định ↔ Thái Bình | 0.563 |
| Nam Định ↔ Hà Nam | 0.560 |
| Ninh Bình ↔ Thái Bình | 0.476 |
| Ninh Bình ↔ Hà Nam | 0.551 |
| Thái Bình ↔ Hà Nam | 0.631 |

(Toàn trang incl. nav/footer/pricing chung: 0.675–0.734.) → mỗi trang có nội dung riêng biệt rõ rệt.

## Mật độ từ khóa (không stuffing)

| Trang | Words | "photobooth"/100w | own-province ×N | other-provinces ×N |
|---|:---:|:---:|:---:|:---:|
| Nam Định | 441 | 0.45 | 7 | 4 |
| Ninh Bình | 417 | 0.48 | 7 | 3 |
| Thái Bình | 422 | 0.71 | 7 | 4 |
| Hà Nam | 434 | 0.46 | 8 | 6 |

- Tên tỉnh của mình xuất hiện 7–8 lần/trang (tự nhiên trong bối cảnh "phủ toàn tỉnh"); các tỉnh khác 3–6 lần (cross-reference khu vực phục vụ — hợp lý).
- Density ≤ 0.71/100w — **không keyword stuffing**.

## Địa lý & chính xác thông tin

- **NQ 202/2025/QH15 note**: có mặt trên **cả 4 trang** (1–2 lần/trang) — đúng yêu cầu "tên cũ + ghi chú Nghị quyết 202/2025/QH15".
- **"xã Vũ Dương" (Ninh Bình)**: đã kiểm chứng độc lập — Vũ Dương là xã **có thật** của tỉnh Ninh Bình mới, hình thành vào 1/7/2025 bằng sắp xếp các xã Yên Mỹ (Ý Yên), Yên Bình, Yên Dương, Yên Ninh (nguồn: Wikipedia, ninhbinh.gov.vn, thư viện pháp luật). Khớp với bối cảnh NQ 202/2025 ⇒ **không bịa đặt**.
- Service area nhất quán với mô hình kinh doanh: "setup tận nơi mọi địa điểm trong tỉnh", "miễn phí di chuyển trong 10 km, xa hơn báo phí trước" — khớp bảng giá/điều khoản chung.
- Giá cả trên 4 trang: đủ và đúng 4 mốc **2.500.000 / 2.900.000 / 3.700.000 / 4.500.000** ✅.
- Canonical tự trỏ đúng từng trang ✅; không noindex ✅.

## Không bịa đặt feedback/chi nhánh

- Không có marker "đánh giá/feedback/review/khách hàng đã…" trong 4 file.
- `<!-- OWNER: ... -->` comments: 0 (thông tin owner đã có sẵn trong nội dung, không có gap phải placeholder).

## Verdict: ✅ PASS — 4 trang khác biệt thật, địa lý đúng, không stuffing, không bịa đặt.

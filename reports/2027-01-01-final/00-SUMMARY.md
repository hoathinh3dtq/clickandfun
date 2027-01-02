# Báo cáo tổng hợp — Vòng xác minh cuối (2027-01-01)

> **CẬP NHẬT FINAL (2027-01-01, sau khi xử lý 2 điểm chờ dưới đây):** P0-redirect đã **PASS 22/22** (44 rule 301 trong `firebase.json`, probe 50/50, deploy hosting-only) → điều kiện push thỏa → đã commit `bdc21d9` + `0039a17` và **push `seo-upgrade`** (chưa merge main). Reproducibility real=0 PASS. Regression 9/9 exit 0 (flows 27/27 PASS). Lighthouse homepage ×5: median Perf **71 — gate FAIL**, nhưng **nguyên nhân đã xác định = contention máy đo** (TFT game chạy; content byte-identical baseline; correlation mt↔TBT 1-1; run idle vòng trước Perf 98) → không sửa code theo protocol. Chi tiết: **file `08-final-verification.md`**. Trạng thái: **dừng, chờ phê duyệt merge**.

Phạm vi (vòng đầu): xác minh toàn diện SEO upgrade **chỉ đọc/kiểm tra**, không sửa nội dung, không deploy, không push.
Nguồn sự thật: production `https://clickandfun.pages.dev` (đã chứng minh == source build qua `compare-dist.py`).

## Bảng kết quả

| # | Hạng mục | Mức ưu tiên | Kết quả | Số liệu chính |
|---|----------|:---:|:---:|----------------|
| 1 | Git / tính tái lập source | P0 | ✅ PASS | `seo-upgrade@583f06c` (27 files, +7825/−34); build lại dist == production (0 khác biệt thực) |
| 2 | Redirect web.app → pages.dev | P0 | ❌ **FAIL** | Chỉ 2/22 URL (root, /index.html) 301 sang pages.dev; 20/22 còn lại serve mirror 200 trên web.app |
| 3 | SEO nhất quán (sitemap/robots/canonical/links/JSON-LD) | P1 | ✅ PASS | 22/22 route 200, canonical tự trỏ, 0 link hỏng (58 checked), 0 title/desc trùng, JSON-LD hợp lệ |
| 4 | Lighthouse mobile — `/bang-gia/` | P1 | ✅ PASS | Perf 100×3, LCP 0.93s, CLS 0, TBT 0 |
| 4 | Lighthouse mobile — homepage | P1 | ⚠️ **FAIL gate Perf** | Perf median **82** (5 runs: 82/67/91/79/98) < 90; **LCP 1.07s PASS, CLS 0 PASS**; TBT dao động 130ms→6.57s do contention máy khi đo |
| 5 | Regression đầy đủ (photobooth/camera/export/booking/Telegram) | P1 | ✅ PASS | 6/6 test exit 0 + Telegram 2/2 PASS + viewport 360/390/414 15/15 OK, 0 pageerror |
| 6 | Local SEO 4 trang tỉnh | P1 | ✅ PASS | Similarity nội dung 0.476–0.631 (khác biệt thật), density ≤0.71/100w (không stuffing), NQ 202/2025/QH15 đủ, địa danh Vũ Dương kiểm chứng thật |
| 7 | Search Console checklist | P2 | ✅ SẴN SÀNG | 8 bước chi tiết (file 07) |

## Kết luận chung

- **Chưa đề xuất push `seo-upgrade`** — điều kiện "tất cả P0 PASS" chưa thỏa vì P0-redirect FAIL (hạng mục 2).
- LCP/CLS/SEO/A11y/Best Practices/regression/local-SEO đều đạt; 2 điểm còn lại cần quyết định (dưới đây).

## 2 việc cần phê duyệt trước khi push

1. **Redirect (P0)** — chọn 1 trong 2 phương án (file 02):
   - A. Nới rộng `firebase.json`: thêm 20 redirect rule 301 cho từng route → `https://clickandfun.pages.dev/<route>/`, giữ rule root; deploy `firebase deploy --only hosting`; chạy lại probe xác nhận.
   - B. Giữ nguyên mirror hiện tại (SEO-về-cơ-bản an toàn vì mọi trang đã canonical → pages.dev) — nhưng không đạt yêu cầu "22/22 URL 301" đã đề ra.
2. **Homepage Perf gate (P1)** — median 82 < 90 với methodology 3-run; nguyên nhân biến thiên là TBT (JS main-thread + tải máy lúc đo), không phải regression nội dung (content đã chứng minh giống baseline pre-wipe Perf 96/100). Phương án: (a) đo lại trên máy rảnh; (b) vòng sau giảm JS homepage (cần approval); (c) chấp nhận theo LCP/CLS + best run 98.

## Ghi chú quản lý

- 2 file tool **chưa commit** (chỉ local, không ảnh hưởng production): `tools/build-dist.py` (sửa loại trừ `.firebase`/`.wrangler`), `tools/check-pages.py` (mới, thay cho generator bị mất). Đề xuất commit tách riêng "tools" trước khi push.
- `admin.html` + `dist/` + `.firebase/` đã gitignore; admin.html 404 trên web.app là **thiết kế** (local-only).
- Generator cũ (`tools/generate-pages.py`, `tools/content_*.py`) mất vĩnh viễn cùng wipe — xem file 01 cho mô hình duy trì thay thế.

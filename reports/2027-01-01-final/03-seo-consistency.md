# Báo cáo 3 — SEO nhất quán trên production (P1)

Công cụ: `seo-check.py` (read-only, chạy trên `https://clickandfun.pages.dev`). **Kết quả cuối: PROBLEMS 0, WARNINGS 0.**

## Sitemap & robots

- `sitemap.xml`: **22/22 URL**, status 200, toàn bộ trên domain chính, **0 URL off-domain**.
- Trang draft `/thu-vien/su-kien-thuc-te/`: **không có** trong sitemap ✅ (đúng yêu cầu loại trừ).
- `robots.txt`: có directive `Sitemap: https://clickandfun.pages.dev/sitemap.xml` đúng ✅.

## 22 route (kiểm tra từng trang)

| Tiêu chí | Kết quả |
|---|---|
| Status 200 trực tiếp (không redirect) | 22/22 ✅ |
| Canonical == chính nó (không trỏ về homepage) | 22/22 ✅ |
| Có title + description ≥ 50 ký tự | 22/22 ✅ |
| Không noindex | 22/22 ✅ |
| JSON-LD parse được, `@context` = `https://schema.org` | toàn bộ ✅ |

## Trùng lặp & link

- **0 title trùng** giữa các trang; **0 description trùng**.
- Internal links: **58 URL duy nhất kiểm tra, 0 hỏng**. Mọi href nội bộ đều có trailing slash (`bang-gia/`, `../../dich-vu/`…), khớp cấu trúc directory của Pages.

## Các false-positive đã loại trừ (minh bạch công cụ)

--run-1 báo "659 broken links": bug `lstrip('./')` làm hỏng href dạng `../../`.
- run-2 báo "21 broken": bug `posixpath.normpath` **cắt trailing slash** → tool test URL không có slash; Pages.dev trả 403 với đường dẫn directory không-slash (không có redirect). Đã sửa (giữ trailing slash) → **0 broken**.
- Ghi chú phụ: Pages.dev trả **403** cho path không trailing-slash (vd `/bang-gia`). Không link nội bộ và không sitemap entry nào trỏ tới dạng này; người dùng nhập tay được web.app cleanUrls 301 chặn trước. Không cần hành động; nếu muốn an toàn thêm có thể bổ sung redirect cùng phương án 02-A.

## Verdict: ✅ PASS — không phát hiện vấn đề SEO on-page nào.

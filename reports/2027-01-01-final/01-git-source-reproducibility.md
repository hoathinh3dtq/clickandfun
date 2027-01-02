# Báo cáo 1 — Git & tính tái lập source (P0)

## Trạng thái repo

- Remote: `https://github.com/hoathinh3dtq/clickandfun.git`
- `main` = `85cff8b` = `origin/main` (không lệch).
- `seo-upgrade` = `583f06c` "Restore SEO upgrade after local folder wipe" — 27 files, **+7825/−34**, **chưa có upstream, chưa từng push** (`branch -vv` xác nhận).
- Tree tại HEAD: 64 files.
- Working tree hiện chỉ còn đúng 2 thay đổi tool, chưa commit:
  - `M tools/build-dist.py` — thêm loại trừ `.firebase/`, `.wrangler/` khỏi dist; CSS chỉ minify ở dist, source giữ nguyên.
  - `?? tools/check-pages.py` — checker cấu trúc mới (21/21 subpage OK, 0 lỗi).
- Đã gitignore đúng: `admin.html` (local-only, không deploy), `dist/`, `.firebase/`.

## Tính tái lập (source → dist → production)

```
python tools/build-dist.py   →  dist built: 23 html, 5 css (minified), 53 assets
compare-dist.py (dist vs production crawl)
  → identical=53  whitespace-only=5  real=0  (common=58)
  → only in live: none | only in dist: none
```

- 5 file "whitespace-only" chính là CSS đã minify trong dist (by design); **0 khác biệt thực chất** ⇒ dist tái tạo được đúng những gì đang chạy trên production.

## Checker cấu trúc (thay thế generator bị mất)

- `tools/check-pages.py`: **21/21 subpage OK, 0 bad** (title/desc/canonical/JSON-LD/links cơ bản).

## Generator bị mất — phương án xử lý (P0-6)

- `tools/generate-pages.py` và `tools/content_*.py` **mất vĩnh viễn** (chỉ tồn tại trên branch local bị wipe, không có trong lịch sử git nào còn sót).
- Thay thế bằng mô hình "static HTML là source of truth" + 2 công cụ tái lập:
  1. `build-dist.py` — build + minify + đối chiếu (đảm bảo dist == production);
  2. `check-pages.py` — xác minh cấu trúc toàn bộ 21 subpage.
- Kết luận: yêu cầu "khôi phục generator **hoặc** thay bằng hệ thống build có cấu trúc, duy trì được" đã đạt ở mức công cụ hiện có. Nếu muốn generator sinh HTML lại từ dữ liệu có cấu trúc (JSON/YAML content), đó là task riêng của vòng sau (cần approval).

## Đề xuất

1. Commit 2 file tool trên (tách commit "tools: dist builder + page checker") — chỉ commit local, không push, cho đến khi redirect được xử lý.
2. Sau khi P0-redirect xong: push `seo-upgrade` → merge `main` theo quy trình của bạn.

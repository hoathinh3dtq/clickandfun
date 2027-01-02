# Báo cáo 7 — Search Console checklist (P2)

Checklist vận hành cho owner sau khi vòng xác minh kết thúc. (Không cần code change.)

## 1. Tạo property & xác minh quyền sở hữu

- [ ] Thêm property **URL prefix**: `https://clickandfun.pages.dev/` (property chính — sitemap/canonical đều ở đây).
- [ ] (Tùy chọn) Thêm property **Domain**: `clickandfun.pages.dev` nếu muốn gộp mọi protocol/subdomain.
- [ ] Xác minh bằng 1 trong 3 cách: meta HTML tag (Search Console sẽ cung cấp — chèn vào `<head>` trang chủ rồi bấm Verify), hoặc TXT DNS, hoặc Google Analytics đã gắn.
- [ ] Lưu ý: sau này nếu sửa redirect (phương án 02-A) thì **không cần property mới** cho web.app — nó chỉ là redirect target nguồn; nhưng nên theo dõi nó trong URL Inspection.

## 2. Submit sitemap

- [ ] Submit: `https://clickandfun.pages.dev/sitemap.xml` (Sitemaps → Add sitemap).
- [ ] Đã kiểm chứng vòng này: 22/22 URL status 200, robots.txt có Sitemap directive đúng → sitemap hợp lệ để submit.
- [ ] Chờ crawl; kiểm tra lại sau 3–7 ngày.

## 3. URL Inspection từng route

- [ ] Inspection 22 URL trong sitemap (bắt đầu: homepage, `/bang-gia/`, `/dich-vu/photobooth-dam-cuoi/`, 4 trang tỉnh).
- [ ] Với mỗi URL: kiểm tra "Page is indexed" / lý do chưa index (noindex? redirect? thin content? duplicate?).
- [ ] Inspection thêm vài URL **không có slash cuối** (vd `https://clickandfun.pages.dev/bang-gia`) để xem Google xử lý 403/cleanUrls của web.app thế nào (nếu có vấn đề → phương án 02-A).
- [ ] Nếu phát hiện stale: dùng "Request Indexing" cho từng URL quan trọng (giới hạn ~10-15/ngày).

## 4. Page Indexing report

- [ ] Sau 1–2 tuần: Indexing → Page Indexing → xem "Indexed" vs "Not indexed" trên tổng 22 URL.
- [ ] Mục tiêu: ≥ 20/22 indexed trong 4 tuần đầu (2 trang còn lại có thể là mới submit).
- [ ] Nếu nhiều trang "Discovered—currently not indexed": kiểm tra duplicate content (web.app mirror) → củng cố lý do làm phương án 02-A.

## 5. Search Performance report

- [ ] Sau 2–4 tuần: xem impressions/clicks/position theo query; lọc query chứa "photobooth", "ninh bình", "thái bình", "hà nam", "nam định" để theo dõi local SEO.
- [ ] Bật "Average position" theo từng trang tỉnh — kỳ vọng các trang tỉnh bắt đầu xuất hiện cho query "[dịch vụ] photobooth [tên tỉnh]".
- [ ] Ghi lại baseline tuần 0 để so sánh sau.

## 6. Rich Results & structured data

- [ ] Chạy 2–3 URL qua https://search.google.com/test/rich-results (homepage + `/bang-gia/` + 1 trang tỉnh) — JSON-LD đã validate vòng này (@context schema.org, parse OK), đây là bước xác nhận Google nhận diện loại (LocalBusiness/Service/Article…).
- [ ] Nếu warning về required property → báo lại vòng sau (không tự sửa blind).

## 7. After-fix re-test (nếu làm phương án 02-A redirect)

- [ ] Redeploy hosting xong: chạy lại redirect probe (kỳ vọng 22/22 301 → pages.dev).
- [ ] URL Inspection các URL web.app → xác nhận Google thấy 301 và deindex bản mirror.
- [ ] Re-submit sitemap nếu cần (không bắt buộc — URL không đổi).

## 8. Định kỳ (sau khi mọi thứ xanh)

- [ ] Mỗi tuần: mở Search Console xem Coverage + Performance anomalies.
- [ ] Mỗi tháng: re-run bộ kiểm tra SEO local (`seo-check.py`, `check-pages.py`) sau mọi thay đổi content.
- [ ] Bing Webmaster Tools (tùy chọn): cùng sitemap, ít công sức hơn.

**Phụ thuộc:** hạng mục 3/4/7 sẽ cho kết quả rõ nhất **sau khi** quyết định redirect (02-A hoặc 02-B) được thực thi.

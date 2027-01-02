# Báo cáo 2 — Redirect `clickandfun.web.app` → `clickandfun.pages.dev` (P0)

## Yêu cầu

Toàn bộ **22 URL** trên `clickandfun.web.app` phải trả **301** với `Location` = URL tương ứng trên `clickandfun.pages.dev`; giữ nguyên path/query; không vòng lặp; kiểm tra cả có và không có trailing slash.

## Bằng chứng (vòng này — `redirect-probe.js` + `query-probe.js`, manual redirect follow)

| URL web.app | Hành vi thực tế | Đạt yêu cầu? |
|---|---|:---:|
| `/` | 301 → `https://clickandfun.pages.dev/` → 200 | ✅ |
| `/?utm_source=final-check` | 301 → `https://clickandfun.pages.dev/?utm_source=final-check` (query giữ nguyên) | ✅ |
| `/index.html` | 301 → `https://clickandfun.pages.dev/` | ✅ |
| `/index.html?utm_source=final-check` | 301 → pages.dev (query giữ nguyên) | ✅ |
| 20 route còn lại (`/bang-gia`, `/dich-vu`, `/blog`, `/khu-vuc/*`, `/lien-he`, `/gioi-thieu`, `/thu-vien/*`, `/sitemap.xml`, `/robots.txt`…) | 301 **cùng host** chỉ thêm trailing slash (cleanUrls default của Hosting) → **200 mirror tự serve** | ❌ |
| variants có trailing slash (`/bang-gia/`, `/khu-vuc/ninh-binh/`…) | 200 mirror ngay | ❌ |
| `/admin.html` | 404 | ✅ (by design — local-only, không deploy) |

- Query preservation: **OK trên mọi hop** (6/6 case giữ nguyên query đến URL cuối).
- Redirect loop: **0** (65 probe × 3 variants, mọi chuỗi kết thúc 200 hoặc 404-designed).
- `firebase.json` hiện tại chỉ có 2 rule (`/`, `/index.html`); hành vi cleanUrls của Hosting là default, không phải rule chủ động.

## Verdict: ❌ P0 FAIL — 2/22 đạt, 20/22 chưa đạt

Toàn bộ deep path hiện được **web.app tự mirror serve (200)** thay vì 301 sang pages.dev.

**Tác động thực tế (không bỏ qua, nhưng không tử vong):** mọi trang đều có `canonical` → `https://clickandfun.pages.dev/...` nên Google sẽ gộp duplicate về pages.dev; tuy nhiên yêu cầu đã đề ra là 301 toàn bộ, và mirror khiến web.app vẫn tiêu thụ bandwidth + tồn tại như một bản sao công khai.

## Phương án sửa (đều cần approval + redeploy — KHÔNG được làm vòng này)

**Phương án A — đạt yêu cầu đầy đủ (đề xuất):**
1. Mở rộng `firebase.json`: thêm 20 redirect rule, mỗi route → `https://clickandfun.pages.dev/<route>/` (kèm variant trailing-slash), giữ 2 rule root hiện tại.
2. `firebase deploy --only hosting --project clickandfun --non-interactive`.
3. Chạy lại `redirect-probe.js` + `query-probe.js` → kỳ vọng 22/22: 301 → Location pages.dev, query giữ nguyên, 0 loop.

**Phương án B — chấp nhận mirror hiện tại:**
- Giữ nguyên config; chấp nhận yêu cầu "22/22 301" không đạt vì đã có canonical gộp duplicate. Cần bạn xác nhận rõ để đóng hạng mục này.

## Kết luận

Chặn push `seo-upgrade` cho đến khi chọn được phương án. Sau khi redeploy (nếu chọn A), chạy lại probe là bằng chứng P0 chuyển PASS.

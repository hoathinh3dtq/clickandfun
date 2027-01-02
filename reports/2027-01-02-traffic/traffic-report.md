# Báo cáo lưu lượng truy cập — Click & Fun

**Ngày:** 2027-01-02 · **Nguồn dữ liệu:** Cloudflare account analytics (GraphQL API) · **Phạm vi:** cả 2 domain gộp lại

## Vì sao số liệu là "cả 2 domain gộp"

- `clickandfun.web.app` (Firebase Hosting) được cấu hình 301 redirect toàn bộ sang `clickandfun.pages.dev` (xem `firebase.json`).
- Firebase không có API lưu lượng, nhưng mọi khách đi qua web.app đều bị chuyển hướng sang pages.dev và được tính ở đó → **số liệu pages.dev = tổng cộng cả 2 domain**.
- Zone `gophim.click` đã bị xóa khỏi Cloudflare ngày 2027-01-02 → dữ liệu account giờ **sạch 100% là clickandfun** (trước đó bị lẫn traffic rác của gophim).

## Số liệu theo ngày (UTC)

| Ngày | Requests | Khách uniq | Page views | Dữ liệu truyền |
|---|---|---|---|---|
| 2026-12-31 | 2.316 | 159 | 479 | ~32,5 MB |
| 2027-01-01 | 3.905 | 109 | 526 | ~44,1 MB |
| 2027-01-02 (đến 13:42 UTC) | 276 | 41 | 29 | ~2,9 MB |

**Tổng 3 ngày:** 6.497 requests · 1.034 page views · ~79,6 MB

*(Khách uniq không thể cộng đơn giản qua các ngày — cùng một khách ghé nhiều ngày sẽ bị đếm trùng, nên báo cáo theo từng ngày.)*

## Nhận xét

- Traffic đạt đỉnh ngày mùng 1 Tết Dương lịch (01/01/2027): 3.905 requests — ngày cao nhất trong dữ liệu.
- Tracking page views bắt đầu từ 31/12/2026 (trùng thời điểm bản SEO upgrade được deploy); trước đó chỉ có requests.
- Mỗi khách tạo nhiều requests (trung bình ~7–36 requests/kách/ngày) — gồm ảnh, script tải lại và truy cập lặp lại.

## Photobooth — lưu ý

- Ảnh chụp từ booth **tự động gửi về Telegram từng khung** ngay sau khi chụp xong (bot `@hh3dtq_storage_20_bot`, chat `5551685072`) — đã hoạt động, báo cáo này không thay đổi luồng đó.

## Dữ liệu thô

Xem `traffic-data.json` (phản hồi GraphQL gốc, account `c532dbdba6ad2b9b7e1107c49a0b4392`, dataset `httpRequests1dGroups`, `date_geq: 2026-11-28` — kết quả chỉ còn 3 ngày sau khi xóa zone gophim.click).

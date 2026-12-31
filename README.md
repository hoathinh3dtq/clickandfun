# Click & Fun — Website Photobooth Đám Cưới & Sự Kiện

Website giới thiệu dịch vụ photobooth cho **đám cưới & ăn hỏi** (kèm các loại sự kiện khác) của **Click & Fun** (“Lưu giữ kỷ niệm”) với tông hồng – trắng theo logo, bảng giá đầy đủ và **photobooth chụp thử ngay trên trình duyệt**.

> Slogan chủ đạo: **“Ở đâu chụp cũng Đắt — riêng Click & Fun là RẺ!”**

- Công nghệ: **HTML + CSS + JavaScript thuần**, không framework, không bước build.
- Toàn bộ ảnh, font, icon được lưu cục bộ trong `assets/` — chạy được offline, không phụ thuộc CDN.
- Ảnh chụp thử được xử lý **100% trên thiết bị người dùng** (không upload lên máy chủ).

---

## 1. Cách chạy thử

Mở bằng trình duyệt là xem được ngay, nhưng nên chạy qua **local server** để font và camera hoạt động đúng nhất:

```powershell
# Cách 1: Python (có sẵn trên nhiều máy)
cd "D:\click fun photobooth"
python -m http.server 5500

# Cách 2: Node.js
npx http-server "D:\click fun photobooth" -p 5500
```

Sau đó mở: **http://localhost:5500**

> **Lưu ý về camera:** trình duyệt chỉ cho phép mở camera trên `http://localhost` hoặc trang **HTTPS**.
> Khi mở trực tiếp bằng `file://`, mọi thứ vẫn chạy (kể cả chụp thử bằng ảnh mẫu / ảnh tải lên) trừ camera và font tự host (font sẽ fallback về font hệ thống).

Khi đưa lên hosting (Netlify, Vercel, GitHub Pages, Hostinger…), chỉ cần tải toàn bộ thư mục lên — website là tệp tĩnh, không cần backend.

---

## 2. Cập nhật thông tin liên hệ (quan trọng)

Các thông tin liên hệ **hiện đang là giá trị mẫu (placeholder)**. Mở `assets/js/config.js` và sửa:

```js
window.CLICKFUN_CONFIG = {
  brand: 'Click & Fun',
  tagline: 'Lưu giữ kỷ niệm',

  hotline: '0982 467 019',        // hiển thị trên web + link tel:
  zalo: '0982467019',             // chỉ gồm chữ số → https://zalo.me/<so>
  email: 'ngoctan110499@gmail.com',

  // Mạng xã hội — để trống nếu chưa dùng, icon tương ứng sẽ tự ẩn
  facebook: '',
  instagram: '',
  tiktok: ''
};
```

Sau khi sửa, **tất cả** vị trí sau tự cập nhật theo:

- Hotline / Zalo / email ở phần **Liên hệ**, nút **Gọi tư vấn** (header, hero, thanh CTA cố định trên mobile, footer), link Zalo trong **modal gửi yêu cầu đặt lịch**.
- Thông tin trong **JSON-LD** (SEO) cũng được đồng bộ theo cấu hình.

> Lưu ý: trong `index.html` vẫn còn chữ hiển thị mặc định (dùng khi JavaScript bị tắt). Khi đổi thông tin, nên tìm và thay thêm các chuỗi `0900 000 000`, `hello@clickandfun.vn` trong `index.html` (phần liên hệ, footer, JSON-LD) để đồng bộ cả khi không có JS.

---

## 3. Cập nhật bảng giá & nội dung

| Nội dung | Vị trí |
| --- | --- |
| Bảng giá 4 gói (Mini / Simple / Pro / Luxury) | `index.html` → mục `id="bang-gia"` (các thẻ `.price-card`). Giá, số ảnh, thời gian, quyền lợi nằm trong từng thẻ. |
| Ghi chú & dịch vụ cộng thêm (setup, takecare, phụ kiện, sổ dán ảnh, free 10 km, thêm giờ 900k, in lẻ 20k/ảnh, ưu đãi 5%) | `index.html` → khối `.extras` ngay dưới bảng giá. |
| Thứ tự / số gói trong form đặt lịch | `<select id="bk-package">` trong `index.html`. Giá trị `value` (`mini`, `simple`, `pro`, `luxury`, `consult`) phải khớp với `data-select-package="..."` trên nút “Chọn gói này” của từng thẻ giá. |
| Logo, favicon, ảnh chia sẻ mạng xã hội | `assets/images/logo.png`, `logo-white.png`, `favicon.*`, `apple-touch-icon.png`, `og-image.jpg` (1200×630). |
| Nội dung các mục (Vì sao chọn, Dịch vụ, Chụp thử, Hỏi đáp…) | `index.html` — chỉnh trực tiếp văn bản trong từng `<section>`. |
| Màu sắc, font, bo góc… | `assets/css/styles.css` → biến CSS trong `:root` (ví dụ `--pink-500: #F25FA9`, `--plum-900`, `--font-display`, `--font-body`). |

### Ảnh mẫu & logo trong photobooth

Khi vẽ dải ảnh lên `<canvas>`, trình duyệt không cho đọc ảnh từ đường dẫn tương đối nếu trang mở bằng `file://`. Vì vậy logo và 4 ảnh mẫu (`assets/images/samples/*.svg`) được nhúng sẵn dưới dạng data URI trong `assets/js/brand-assets.js`.

- Nếu **chỉ đổi ảnh minh hoạ** ngoài giao diện (ảnh trong mục “Chụp thử”): sửa trực tiếp file SVG trong `assets/images/samples/`.
- Nếu **đổi logo hoặc ảnh mẫu dùng trong photobooth**: cần tạo lại `brand-assets.js` từ `logo.png` + các file trong `assets/images/samples/` (file này được sinh tự động, không nên sửa tay).

---

## 4. Photobooth chụp thử — cách hoạt động

Bấm **“Chụp thử ngay”** (hero / mục Chụp thử / thanh CTA mobile) để mở cửa sổ photobooth toàn màn hình gồm 3 bước:

1. **Bắt đầu** — chọn tone frame, nhập tên hiển thị (không bắt buộc), chọn nguồn ảnh:
   - **Camera**: chụp 4 ảnh với đếm ngược 3‑2‑1, hiệu ứng đèn flash và âm thanh (có nút bật/tắt âm thanh). Camera trước được gương cả khi xem trước lẫn ảnh chụp; nếu thiết bị có từ 2 camera trở lên sẽ hiện nút đổi camera trước/sau. Có xử lý lỗi rõ ràng (từ chối quyền, không có camera, camera đang bận) kèm nút **Thử lại**.
   - **Ảnh của tôi**: chọn 1–4 ảnh JPG/PNG/WEBP từ máy. Nếu chưa đủ 4 ảnh, hệ thống dùng lại ảnh đầu tiên cho các ô còn trống và đi thẳng tới kết quả.
   - Nút **Dùng ảnh mẫu**: nạp 4 ảnh minh hoạ có sẵn (không tự chạy) để xem thử ngay mà không cần camera.
2. **Chụp** — khung xem trước trực tiếp, gợi ý dáng chụp cho từng ảnh (1/4 → 4/4), hàng ô ảnh đã chụp, nút quay lại.
3. **Kết quả** — dải ảnh dọc **720 × 2450 px** (4 ảnh 640 × 480, đầu dải có logo + tên + ngày, chân dải có thông tin thương hiệu):
   - **Tải ảnh về máy**: tệp PNG tên `click-fun-photobooth-<tone>-<YYYYMMDD-HHmm>.png` (tone: `hong-ngot`, `trang-tinh`, `tiec-dem`).
   - **Chia sẻ**: chỉ hiện khi trình duyệt hỗ trợ Web Share API với tệp (thường là trình duyệt trên điện thoại).
   - **Chụp lại** (giữ nguyên tone/tên/nguồn ảnh) và **Đặt lịch photobooth cho sự kiện** (đóng photobooth, cuộn tới form đặt lịch).

Ba tone frame: **Hồng Ngọt** (hồng), **Trắng Tinh** (trắng kem), **Tiệc Đêm** (tím berry). Ảnh xem trước của cả ba tone được vẽ thật bằng cùng bộ render với dải kết quả.

Các tệp liên quan:

| Tệp | Vai trò |
| --- | --- |
| `assets/js/booth-render.js` | Bộ vẽ dải ảnh lên canvas (bố cục, logo, tên, ngày, ảnh, chân dải), tải ảnh mẫu. |
| `assets/js/booth.js` | Máy trạng thái của photobooth: mở/đóng, chọn tone, camera, đếm ngược, xử lý tệp, xuất ảnh, chia sẻ, bẫy focus & phím Esc. |
| `assets/js/brand-assets.js` | Data URI của logo & ảnh mẫu (tệp sinh tự động). |
| `assets/js/config.js` | Thông tin thương hiệu & liên hệ. |
| `assets/js/main.js` | Menu, cuộn mượt, hiệu ứng xuất hiện, FAQ, chọn gói, kiểm tra & gửi form đặt lịch, toast. |

---

## 5. Form đặt lịch

Form **không gửi dữ liệu lên máy chủ** (website tĩnh). Khi bấm **“Gửi yêu cầu đặt lịch”**:

1. JavaScript kiểm tra dữ liệu ngay trên máy: họ tên (≥ 2 ký tự), số điện thoại/Zalo (định dạng VN: bắt đầu bằng `0` hoặc `+84`/`84` + 9 chữ số), loại sự kiện, ngày (không ở quá khứ), gói dịch vụ, địa điểm; ghi chú tối đa 500 ký tự.
2. Nếu hợp lệ, hiện bảng tóm tắt yêu cầu và 3 lựa chọn:
   - **Gửi qua Zalo**: tự sao chép nội dung vào bộ nhớ tạm rồi mở `https://zalo.me/<số Zalo trong config>` — bạn chỉ cần dán vào cuộc trò chuyện.
   - **Gọi hotline**: mở trình gọi điện với số trong config.
   - **Sao chép nội dung**: sao chép để dán vào email / tin nhắn bất kỳ.

Muốn tự động hoá gửi form (lưu vào Google Sheets, gửi email…), có thể nối thêm dịch vụ như Formspree / Google Apps Script vào sự kiện `submit` trong `assets/js/main.js`.

---

## 6. Cấu trúc thư mục

```
click fun photobooth/
├─ index.html                     # Toàn bộ nội dung trang (một trang, nhiều mục)
├─ README.md
└─ assets/
   ├─ css/
   │  ├─ styles.css               # Biến màu/font, nút, header/nav, hero, marquee
   │  ├─ sections.css             # Vì sao chọn, dịch vụ, bảng giá, extras, chụp thử, FAQ
   │  ├─ ui.css                   # Liên hệ/đặt lịch, footer, CTA mobile, modal, toast
   │  └─ booth.css                # Giao diện photobooth
   ├─ js/
   │  ├─ config.js                # 👈 Sửa thông tin liên hệ tại đây
   │  ├─ brand-assets.js          # Data URI logo + ảnh mẫu (tự sinh)
   │  ├─ booth-render.js          # Render dải ảnh canvas
   │  ├─ booth.js                 # Logic photobooth
   │  └─ main.js                  # Logic trang web
   ├─ fonts/                      # Font self-host: Baloo 2, Be Vietnam Pro, Pacifico (woff2)
   └─ images/
      ├─ logo.png, logo-white.png, favicon.*, apple-touch-icon.png, icon-256.png
      ├─ og-image.jpg             # Ảnh chia sẻ mạng xã hội 1200×630
      └─ samples/                 # 4 ảnh minh hoạ SVG cho photobooth
```

---

## 7. Ghi chú kỹ thuật & kiểm thử

- **Không có phụ thuộc ngoài**: không CDN, không Google Fonts, không thư viện JS. Font Baloo 2 / Be Vietnam Pro / Pacifico được self-host dạng `woff2` kèm subset tiếng Việt qua `unicode-range`.
- **Responsive**: đã kiểm tra không tràn ngang ở 360, 390, 768, 1024, 1280, 1920 px; menu hamburger dưới 980 px; thanh CTA cố định dưới 760 px (có chừa khoảng trống ở footer).
- **SEO & chia sẻ**: thẻ Open Graph/Twitter, JSON-LD `LocalBusiness`, favicon đầy đủ. Khi triển khai, nên bổ sung `<link rel="canonical">` và đường dẫn ảnh OG dạng URL tuyệt đối (hiện là đường dẫn tương đối `assets/images/og-image.jpg`).
- **Truy cập**: có skip-link, focus ring rõ ràng, bẫy focus trong photobooth & modal, đóng bằng `Esc`, nút đóng có `aria-label`, hỗ trợ `prefers-reduced-motion`.
- **Kiểm thử nhanh trước khi bàn giao**:
  - [ ] Thay hotline/Zalo/email trong `assets/js/config.js` → kiểm tra lại nút gọi, link Zalo, email.
  - [ ] Mở thử photobooth: ảnh mẫu, tải ảnh lên, camera (trên `localhost`/HTTPS), tải PNG về máy.
  - [ ] Gửi thử form đặt lịch: kiểm tra thông báo lỗi, tóm tắt, sao chép & mở Zalo.
  - [ ] Kiểm tra trên điện thoại thật (iOS Safari / Chrome Android) nếu có thể.

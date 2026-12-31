/* ==========================================================================
   Click & Fun — Thông tin thương hiệu & liên hệ
   Sửa các giá trị bên dưới để cập nhật toàn bộ website (header, nút gọi,
   Zalo, email, JSON-LD gợi ý...).
   ========================================================================== */
window.CLICKFUN_CONFIG = {
  brand: 'Click & Fun',
  tagline: 'Lưu giữ kỷ niệm',

  /* Hotline hiển thị trên web (có thể để dạng "0900 000 000") */
  hotline: '0982 467 019',
  /* Số Zalo (chỉ gồm chữ số, dùng để tạo link https://zalo.me/<so>) */
  zalo: '0982467019',
  email: 'ngoctan110499@gmail.com',

  /* Địa chỉ / khu vực — hiển thị ở mục "Địa điểm", footer và bản đồ Google Maps */
  address: 'Đường Nguyễn Minh Không, xã Vũ Dương, tỉnh Ninh Bình',
  /* Tên quán trên Google Maps — map nhúng & nút "Mở Google Maps" tìm theo tên này (hiện tên đỏ đúng vị trí) */
  mapsName: 'Click & Fun Photobooth',
  /* Tọa độ thập phân (vĩ độ, kinh độ) — dự phòng khi chưa có tên trên Maps */
  coords: '20.3285,106.0139',

  /* Mạng xã hội — để trống nếu chưa dùng, nút tương ứng sẽ tự ẩn */
  facebook: 'https://www.facebook.com/ClickandfunHi/',
  instagram: 'https://www.instagram.com/clickandfunhi',
  tiktok: 'https://www.tiktok.com/@clickandfunhi',

  /* Telegram nhận ảnh tự động: chụp xong, web gửi frame PNG về Telegram cho quản lý.
     Để trống 2 ô dưới nếu chưa dùng. Cách lấy:
     1) Nhắn tin cho @BotFather trên Telegram → gửi /newbot → nhận "bot token"
     2) Nhắn cho bot vừa tạo → mở https://api.telegram.org/bot<TOKEN>/getUpdates
        → đọc "chat":{"id":...} — đó là chatId */
  telegram: {
    botToken: '8223730284:AAE_-ZbHgQHI--1TFIZkIkjwFHluvMBxBw4',
    chatId: '5551685072'
  }
};

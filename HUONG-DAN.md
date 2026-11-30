# Thiệp cưới Thanh Thuý & Minh Vít

Mở `index.html` bằng trình duyệt để xem.

## 1. Thêm ảnh: chép vào thư mục `images/` với ĐÚNG tên file

| Tên file | Vị trí | Tỉ lệ gợi ý |
|---|---|---|
| `hero.jpg` | Ảnh chính toàn màn hình (ảnh vườn) | dọc 9:16 hoặc 3:4 |
| `co-dau.jpg` | Ảnh chân dung cô dâu | dọc 3:4 |
| `chu-re.jpg` | Ảnh chân dung chú rể | dọc 3:4 |
| `album-1.jpg` … `album-7.jpg` | Album ảnh (1 và 6 là ô cao, 4 là ô ngang) | tuỳ ý |
| `thank-you.jpg` | Ảnh nền mục lời cảm ơn | dọc |
| `qr-co-dau.jpg` | Mã QR ngân hàng cô dâu | vuông |
| `qr-chu-re.jpg` | Mã QR ngân hàng chú rể | vuông |
| `og.jpg` | Ảnh xem trước khi gửi link Zalo/Facebook | ngang 1200×630 |

Ảnh nào chưa có, thiệp sẽ hiện ô trống ghi tên ảnh đó. Nên nén ảnh (dưới 500KB/ảnh) để tải nhanh.

## 2. Nhạc nền
Chép file nhạc vào `music/nhac-nen.mp3`.

## 3. Gửi thiệp riêng cho từng khách
Thêm `?khach=Ten-Khach` vào cuối link, ví dụ:
`https://ten-mien-cua-ban/?khach=Anh-Nam-Chi-Lan` → phong bì sẽ hiện “Thân mời Anh Nam Chi Lan”.

## 4. Sửa thông tin
- Chữ, tên, địa chỉ: sửa trực tiếp trong `index.html`.
- Ngày giờ đếm ngược, lịch, Google Sheets: sửa khối `CONFIG` ở đầu `script.js`.
- STK chú rể: tìm "(đang cập nhật)" trong `index.html`, và điền số vào `data-copy=""` của nút "Sao chép STK" bên tab Chú Rể.

## 5. Lưu RSVP & lời chúc
Hiện tại dữ liệu chỉ lưu trên máy của từng khách. Muốn nhận về Google Sheets, tạo Google Apps Script
nhận POST rồi dán link vào `CONFIG.sheetEndpoint`.

## 6. Đưa lên mạng (miễn phí)
Kéo thả cả thư mục `thiep-cuoi` vào https://app.netlify.com/drop hoặc dùng GitHub Pages / Vercel.

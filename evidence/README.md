# Bằng chứng kiểm thử

Ảnh chụp từ Chrome headless ở chiều rộng 1200px, chạy trên `app/server/data.db` được tạo bởi code `starter-booking-app` cũ (3 lịch có sẵn) rồi nâng cấp bằng code mới.

| Tệp | Nội dung | Tiêu chí/phép thử |
|---|---|---|
| `01-man-bao-tri.png` | Màn "Bảo trì" lần đầu, chưa có đợt nào, có biểu mẫu thêm đợt | 2, 3 |
| `02-danh-sach-bao-tri.png` | Thêm thành công Phòng Sen 14/12–16/12, hiện "Đã thêm đợt bảo trì." | 3 |
| `03-canh-bao-tren-lich.png` | "Lịch của tôi": lịch cũ còn nguyên, lịch Phòng Sen hiện `Trùng lịch bảo trì: Thứ Hai, 14/12 – Thứ Tư, 16/12` | 7, phép thử "Lịch đã có vẫn còn trong dữ liệu" |
| `04-dat-moi-bi-chan.png` | Đặt mới Phòng Sen đúng ngày đầu 14/12 bị chặn với lời báo bảo trì | 4, phép thử "Đặt mới đúng ngày bảo trì đầu tiên" |
| `05-doi-gio-bi-chan.png` | Đổi giờ lịch Phòng Sen 14/12 bị chặn; lịch vẫn 09:00–10:00 | 6, phép thử "Đổi giờ một lịch trong ngày bảo trì" |
| `06-tai-lai-lich.png` | Sau khi tải lại trang, "Lịch của tôi" vẫn đủ lịch và cảnh báo trùng bảo trì | 8, phép thử "Tải lại trang" |
| `07-tai-lai-bao-tri.png` | Sau khi tải lại trang, màn "Bảo trì" vẫn hiện đợt Phòng Sen 14/12–16/12 | 8, phép thử "Tải lại trang" |
| `08-xac-nhan-huy-bao-tri.png` | Hộp xác nhận "Hủy đợt bảo trì này?" với "Chắc chắn hủy"/"Giữ lại" | 11 |
| `09-da-huy-bao-tri.png` | Sau khi hủy: "Đã hủy đợt bảo trì.", danh sách trống | 11 |
| `10-dat-lai-sau-khi-huy.png` | Sau khi hủy bảo trì, đặt lại Phòng Sen 14/12 10:00–11:00 thành công | 11 |
| `ui-e2e-output.txt` | Log E2E trình duyệt trên DB cũ: 10 ảnh, tất cả kiểm tra đạt | Tất cả phép thử UI |
| `api-test-output.txt` | Log 30+ ca API trên DB cũ: chặn đặt mới/đổi giờ, ngày đầu/cuối, ngoài khoảng, trùng đợt, dữ liệu sai, một ngày, hủy mềm, đặt lại | 4–11 |
| `legacy-db-before.txt` | Schema và dữ liệu DB **trước** khi chạy code mới: chỉ có `rooms`, `bookings`; 3 lịch gốc | 1 |
| `legacy-db-after.txt` | Schema và dữ liệu DB **sau** khi chạy code mới và kiểm thử: có thêm `maintenance_periods`, 3 lịch gốc vẫn nguyên | 1, 7 |
| `legacy-db-check.txt` | Bản gộp trước/kiểm thử/sau để đối chiếu không mất dữ liệu | 1, 7, phép thử 3 |
| `final-checks-output.txt` | `node --test server/maintenance.test.js` 7/7 và `npm run build` exit 0 | 12 |

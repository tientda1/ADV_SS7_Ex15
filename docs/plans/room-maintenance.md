# Plan: Bảo trì phòng khi đã có lịch đặt

## Nguyên tắc
- Làm lần lượt từng task, tự kiểm xong mới sang task sau.
- Spec và plan được commit trước code.
- Không xóa dòng nào; không thêm thư viện ngoài, không dùng dịch vụ trả phí hay khóa API.
- Chữ giao diện/lời báo tiếng Việt; tên biến, hàm, file tiếng Anh.
- Dùng lại `data.db` cũ của starter-booking-app để kiểm tương thích.

| Task | File sẽ sửa/tạo | Kết quả mong đợi | Cách kiểm |
|---|---|---|---|
| 1 | `app/server/maintenance.js`, `app/server/maintenance.test.js` | Hàm thuần `validateMaintenance`, `isValidIsoDate`, `formatDisplayDate`, `maintenanceMessage` kiểm dữ liệu vào và định dạng ngày/lời báo | `node --test server/maintenance.test.js` qua các ca hợp lệ, thiếu trường, ngày sai, ngày kết thúc trước ngày bắt đầu, một ngày, định dạng `Thứ Hai, 14/12` |
| 2 | `app/server/db.js`, `app/server/index.js` | Bảng `maintenance_periods` (tạo bằng `CREATE TABLE IF NOT EXISTS`, có `cancelled_at`); `GET /api/maintenance`, `POST /api/maintenance`, `PATCH /api/maintenance/:id/cancel`; không xóa dòng, không sửa `bookings` | Chạy server, kiểm thêm đợt hợp lệ, trùng đợt 409, ngày sai 400, hủy 200/404; kiểm `GET /api/maintenance`; kiểm dòng đã hủy vẫn còn trong DB |
| 3 | `app/server/index.js` | Chặn `POST /api/bookings` và `PATCH /api/bookings/:id/reschedule` khi phòng đang bảo trì trong ngày; trả 409 kèm lời báo bảo trì | Gọi API đặt mới đúng ngày đầu/cuối, ngoài khoảng, đổi giờ lịch trong ngày bảo trì; kiểm lịch cũ không đổi và không có dòng mới |
| 4 | `app/src/Maintenance.jsx`, `app/src/MyBookings.jsx`, `app/src/main.jsx`, `app/src/styles.css` | Màn "Bảo trì" thêm/hủy đợt có xác nhận; cảnh báo "Trùng lịch bảo trì" trên "Lịch của tôi"; lời báo lỗi khi đổi giờ bị chặn | `npm run build` sạch; E2E trình duyệt kiểm thêm đợt, cảnh báo, đặt mới bị chặn, đổi giờ bị chặn, hủy đợt, tải lại trang |
| 5 | `docs/acceptance.md`, `evidence/*`; chỉ sửa mã nếu phát hiện lệch | Chạy trên `data.db` cũ của starter; thực hiện 4 phép thử bắt buộc và các tiêu chí còn lại; lưu ảnh/log, ghi bảng Trước–Sau–Đạt | Đối chiếu từng tiêu chí trong `docs/specs/room-maintenance.md`; kiểm DB trước/sau bằng `show:bookings` và truy vấn SQLite; xem lại ảnh evidence |

## Rủi ro và cách xử lý
- Làm hỏng dữ liệu cũ: không `ALTER`/`DROP` bảng `bookings`; chỉ thêm bảng mới bằng `CREATE TABLE IF NOT EXISTS`, chạy thử trên `data.db` do starter tạo.
- Quên chặn ở máy chủ: kiểm API trực tiếp cho cả đặt mới và đổi giờ, không chỉ ẩn nút trên giao diện.
- Trùng đợt bảo trì: kiểm khoảng đóng cả hai đầu bằng `start_date <= ? AND end_date >= ?`.
- Hủy đợt bảo trì làm mất dấu vết: dùng `cancelled_at`, không `DELETE`; kiểm dòng vẫn tồn tại sau khi hủy.
- Giao diện hiển thị sai ngày: dùng chung quy ước `Thứ Hai, 14/12`, dữ liệu API giữ `YYYY-MM-DD`.

## Lịch sử sửa
- Bản 1: 3 task thô, gộp máy chủ và giao diện, thiếu cách kiểm từng phần.
- Bản 2: tách thành 5 task nhỏ có file, kết quả, cách kiểm; thêm task hàm thuần + test đơn vị, task chạy trên DB cũ và đối chiếu 4 phép thử bắt buộc kèm evidence; bổ sung nguyên tắc và rủi ro.

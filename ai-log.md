# Nhật ký giao việc

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào |
|---|---|---|---|
| 0 | "Trên starter-booking-app, phòng họp thỉnh thoảng phải bảo trì vài ngày. Trong những ngày đó có thể đã có người đặt. Hãy hỏi tôi các điểm còn mơ hồ trước khi viết spec." | 9 câu hỏi đáp trong `docs/qa.md`, chốt ngày đầu/cuối, lịch đã có, cách người đặt biết, hủy đợt bảo trì | Đọc lại từng câu trả lời, kiểm 4 điểm bắt buộc của đề đã được chốt rõ; dùng làm căn cứ viết spec/plan |
| 1 | "Làm Task 1 trong docs/plans/room-maintenance.md: tạo app/server/maintenance.js với validateMaintenance, isValidIsoDate, formatDisplayDate, maintenanceMessage và app/server/maintenance.test.js; chạy node --test server/maintenance.test.js. Tự kiểm rồi báo kết quả." | Tạo module thuần và 7 test; 7/7 pass; commit `0e28b3a` | Chạy lại lệnh test, đọc từng ca, đối chiếu bảng lỗi/định dạng ngày trong spec; 7 pass, 0 fail |
| 2 | "Làm Task 2 trong docs/plans/room-maintenance.md: thêm bảng maintenance_periods vào app/server/db.js (không đổi bookings) và các API GET/POST /api/maintenance, PATCH /api/maintenance/:id/cancel; không xóa dòng, không sửa bookings. Tự kiểm rồi báo kết quả." | Thêm bảng/API; commit `4fb2dd9` | Chạy server tạm, kiểm thêm đợt, trùng ngày 409, ngày sai 400, hủy 200/404; mở SQLite kiểm dòng đã hủy vẫn còn và bookings không đổi |
| 3 | "Làm Task 3 trong docs/plans/room-maintenance.md: chặn POST /api/bookings và PATCH /api/bookings/:id/reschedule khi phòng đang bảo trì trong ngày; trả 409 kèm lời báo bảo trì. Tự kiểm 200/409, ngày đầu/cuối, ngoài khoảng, đổi giờ lịch cũ." | Thêm kiểm tra bảo trì; commit `cff2346` | Chạy script API trên DB sạch; phát hiện đặt mới vẫn 201, kiểm lại câu SQL, sửa thiếu tham số ngày rồi chạy lại toàn bộ đạt |
| 4 | "Làm Task 4 trong docs/plans/room-maintenance.md: tạo app/src/Maintenance.jsx, thêm mục Bảo trì vào app/src/main.jsx, hiện cảnh báo trùng bảo trì trong app/src/MyBookings.jsx và CSS trong app/src/styles.css; chạy npm run build và kiểm giao diện." | Màn Bảo trì, cảnh báo trên lịch, xác nhận hủy; commit `695c610` | Chạy build; chạy E2E Chrome headless qua thêm đợt, cảnh báo, đặt mới/đổi giờ bị chặn, tải lại, hủy, đặt lại; xem lại 10 ảnh |
| 5 | "Làm Task 5 trong docs/plans/room-maintenance.md: chạy trên data.db cũ của starter, thực hiện 4 phép thử bắt buộc, lưu ảnh/log vào evidence và ghi docs/acceptance.md; sửa nếu phát hiện lệch." | Bảng 4 phép thử + 12 tiêu chí, 10 ảnh, log DB trước/sau; 4/4 và 12/12 đạt | Mở lần lượt ảnh evidence, đối chiếu bảng Trước–Sau, đọc log `legacy-db-check.txt`; kiểm lại lịch gốc còn nguyên và test/build đạt |

## 2. Quyết định đã chốt

| Tình huống | Bạn chọn | Lý do |
|---|---|---|
| Ngày đầu và ngày cuối của đợt bảo trì | Tính cả hai đầu; chặn khi `startDate <= ngày <= endDate` | Đúng câu trả lời hỏi đáp; ngày đầu/cuối đều phải được bảo vệ, đợt một ngày vẫn hợp lệ |
| Lịch đã đặt trước nằm trong ngày bảo trì | Giữ nguyên, không tự hủy/sửa/xóa; vẫn cho hủy thủ công | Tránh đụng dữ liệu đã có và mất lịch oan; người dùng tự quyết định hủy hoặc giữ |
| Người đặt biết lịch trùng bảo trì bằng cách nào | Cảnh báo trên thẻ ở "Lịch của tôi"; đặt mới/đổi giờ bị chặn thì hiện lời báo bảo trì; không gửi email/SMS | Web chưa có tài khoản/email; cảnh báo ngay trong nơi người dùng xem lịch |
| Hủy đợt bảo trì | Ghi `cancelled_at` trên dòng bảo trì, không xóa; phòng mở lại; lịch cũ không đổi | Giữ dấu vết, không mất dữ liệu; vì lịch cũ chưa từng bị hủy tự động nên không cần khôi phục |
| Tạo hai đợt bảo trì trùng ngày cùng phòng | Từ chối 409 `Phòng đã có đợt bảo trì trùng ngày`; phòng khác trùng ngày vẫn được | Tránh hai đợt chồng lấn khó xác định ngày mở lại; quy tắc đơn giản, dễ kiểm |
| Sửa đợt bảo trì | Không làm; muốn đổi thì hủy đợt cũ rồi tạo đợt mới | Giữ phạm vi gọn, vẫn có cách đổi và không xóa dòng |
| Đăng nhập/phân quyền | Không làm; màn Bảo trì mở như các màn hiện tại | Đúng quy định của đề bài |
| Tương thích DB cũ | Chỉ thêm bảng mới bằng `CREATE TABLE IF NOT EXISTS`, không `ALTER`/`DROP` bảng `bookings` | DB đang có phải dùng tiếp được; đã kiểm trên DB do starter cũ tạo |

## 3. Một chỗ agent làm lệch, làm thiếu hoặc tự đoán

- Lệch gì: Câu SQL tìm đợt bảo trì có 3 dấu `?` (`room_id`, `start_date <= ?`, `end_date >= ?`) nhưng agent chỉ truyền 2 tham số `roomId, date`; tham số ngày cuối bị NULL nên điều kiện không khớp. Hệ quả: đặt mới trong ngày bảo trì vẫn trả HTTP 201, tức chưa chặn được ở máy chủ.
- Phát hiện bằng cách nào: Chạy phép thử "Đặt mới đúng ngày bảo trì đầu tiên" và "Đổi giờ một lịch trong ngày bảo trì" ở Task 3; thấy đặt mới trả 201 thay vì 409. Kiểm lại log server, dữ liệu DB và đối chiếu câu SQL trong `findActiveMaintenance`.
- Đã xử lý và kiểm lại ra sao: Sửa thành `.get(roomId, date, date)`, chạy lại toàn bộ script Task 3 (13 ca) và bộ kiểm API cuối trên `data.db` cũ; đặt mới/đổi giờ đều trả 409 đúng lời báo, lịch id=1 vẫn 09:00–10:00 và chưa hủy. Kết quả lưu ở `evidence/api-test-output.txt`. Ngoài ra khi làm E2E, agent tự phát hiện script điền form trước khi danh sách phòng tải xong nên `roomId` rỗng; đã cho script chờ select có option trước khi điền, không sửa mã sản phẩm.

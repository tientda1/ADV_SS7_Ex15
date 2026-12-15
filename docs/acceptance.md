# Đối chiếu và chứng minh kết quả

## 1. Bốn phép thử bắt buộc

Dữ liệu dùng để kiểm là `data.db` được tạo bởi chính code `starter-booking-app` cũ (chưa có bảng bảo trì), sau đó chép sang phiên bản mới. DB có sẵn 3 phòng và 3 lịch: id=1 "Họp nhóm tuần" (Phòng Sen, 14/12, 09:00–10:00), id=2 "Demo cho khách" (Phòng Mai, 15/12, 14:00–15:30), id=3 "Phỏng vấn" (Phòng Trúc, 14/12, 13:30–14:30).

| Phép thử | Trước | Sau | Đạt? |
|---|---|---|---|
| Đặt mới đúng ngày bảo trì đầu tiên | Phòng Sen có đợt bảo trì 14/12–16/12; `GET /api/bookings` có 3 lịch; chưa có lịch tên "Đặt ngày đầu" | Bấm đặt mới Phòng Sen ngày 14/12, 10:00–11:00: HTTP 409, lời báo `Phòng đang bảo trì từ Thứ Hai, 14/12 đến Thứ Tư, 16/12`; vẫn đủ 3 lịch, không có dòng mới. Ảnh `04-dat-moi-bi-chan.png`; log `api-test-output.txt` | Có |
| Đổi giờ một lịch trong ngày bảo trì | Lịch id=1 "Họp nhóm tuần" ngày 14/12, 09:00–10:00, `cancelled_at` NULL | Bấm "Đổi giờ", nhập 10:00–11:00, bấm "Lưu giờ": HTTP 409 với cùng lời báo bảo trì; lịch vẫn 09:00–10:00, `cancelled_at` vẫn NULL. Ảnh `05-doi-gio-bi-chan.png`; log `api-test-output.txt` | Có |
| Lịch đã có vẫn còn trong dữ liệu | Trước khi tạo bảo trì, SQLite có đúng 3 dòng `bookings` với đủ 8 cột, không dòng nào bị hủy | Sau khi tạo bảo trì, thử đặt mới/đổi giờ bị chặn, hủy bảo trì và đặt lại: 3 dòng gốc vẫn y nguyên từng trường; bảng `bookings` không bị `ALTER`, không có lệnh `DELETE`; dòng bảo trì đã hủy vẫn còn với `cancelled_at`. Log `legacy-db-check.txt`, `api-test-output.txt` | Có |
| Tải lại trang | Sau khi thêm bảo trì: "Lịch của tôi" có 2 lịch của Nam, lịch Phòng Sen hiện cảnh báo `Trùng lịch bảo trì: Thứ Hai, 14/12 – Thứ Tư, 16/12`; màn "Bảo trì" có thẻ Phòng Sen 14/12–16/12 | Tải lại toàn bộ trang: vẫn thấy đợt bảo trì trên màn "Bảo trì"; "Lịch của tôi" vẫn đủ 2 lịch và cảnh báo trùng bảo trì; không mất dữ liệu. Ảnh `06-tai-lai-lich.png`, `07-tai-lai-bao-tri.png` | Có |

## 2. Đối chiếu toàn bộ tiêu chí trong spec

| Tiêu chí trong spec | Đã bấm gì | Kết quả | Chỗ lệch và cách xử lý |
|---|---|---|---|
| 1. Chạy trên `data.db` cũ của starter: server khởi động, tạo bảng `maintenance_periods`, giữ nguyên `rooms`/`bookings` | Chép `data.db` do code starter cũ tạo sang `app/server/data.db`, chạy server mới, gọi API và mở SQLite kiểm schema | Bảng mới `maintenance_periods` được tạo; `bookings` vẫn 8 cột cũ; 3 phòng và 3 lịch gốc nguyên vẹn. Log `legacy-db-check.txt` | Không lệch |
| 2. Ban đầu `GET /api/maintenance` trả `[]` | Gọi API trên DB cũ trước khi thêm gì | HTTP 200, `[]` | Không lệch |
| 3. Thêm đợt Phòng Sen 14/12–16/12 thành công, hiện trong màn "Bảo trì" | Mở "Bảo trì", chọn Phòng Sen, nhập 14/12 và 16/12, bấm "Thêm đợt bảo trì" | Hiện "Đã thêm đợt bảo trì." và thẻ `Phòng Sen` với `Thứ Hai, 14/12 – Thứ Tư, 16/12`; API trả 201. Ảnh `02-danh-sach-bao-tri.png` | Không lệch |
| 4. Đặt mới đúng ngày đầu 14/12 bị 409, không thêm dòng | Bấm "Đặt phòng", chọn Phòng Sen, nhập 14/12 10:00–11:00, bấm "Đặt phòng" | Hiện `Phòng đang bảo trì từ Thứ Hai, 14/12 đến Thứ Tư, 16/12`; API 409; vẫn 3 lịch. Ảnh `04-dat-moi-bi-chan.png` | Lần chạy đầu, hàm tìm bảo trì thiếu tham số ngày thứ hai nên đặt mới vẫn trả 201. Phát hiện khi chạy phép thử 1; đã sửa `.get(roomId, date, date)` và chạy lại thấy 409 đúng |
| 5. Đặt mới đúng ngày cuối 16/12 bị chặn; 13/12 và 17/12 không bị chặn | Gọi API đặt Phòng Sen lần lượt 16/12, 13/12, 17/12 | 16/12: 409; 13/12: 201; 17/12: 201. Log `api-test-output.txt` | Không lệch |
| 6. Đổi giờ lịch "Họp nhóm tuần" bị 409, giữ 09:00–10:00 | Mở "Lịch của tôi", bấm "Đổi giờ" lịch id=1, nhập 10:00–11:00, bấm "Lưu giờ" | Lời báo bảo trì hiện trong form; API 409; lịch vẫn 09:00–10:00, chưa hủy. Ảnh `05-doi-gio-bi-chan.png` | Không lệch |
| 7. Lịch đã có vẫn còn; "Lịch của tôi" có cảnh báo trùng bảo trì | Mở "Lịch của tôi" sau khi tạo bảo trì; so sánh dữ liệu SQLite trước/sau bằng script | Đủ 3 dòng gốc; lịch Phòng Sen hiện `Trùng lịch bảo trì: Thứ Hai, 14/12 – Thứ Tư, 16/12`; lịch Phòng Mai 15/12 không có cảnh báo. Ảnh `03-canh-bao-tren-lich.png` | Không lệch |
| 8. Tải lại trang vẫn thấy đợt bảo trì, cảnh báo và lịch | Tải lại trang, mở "Lịch của tôi" và "Bảo trì" | Vẫn đủ 2 lịch của Nam, cảnh báo còn; màn Bảo trì vẫn có Phòng Sen 14/12–16/12. Ảnh `06`, `07` | Không lệch |
| 9. Tạo đợt trùng ngày cùng phòng bị 409; phòng khác trùng ngày được phép | Gọi API tạo Phòng Sen 15/12–17/12; tạo Phòng Trúc 15/12–17/12 | Cùng phòng: 409 `Phòng đã có đợt bảo trì trùng ngày`; phòng khác: 201. Log `api-test-output.txt` | Không lệch |
| 10. Dữ liệu vào sai báo 400 đúng lời; đợt một ngày hợp lệ | Gọi API thiếu trường, ngày kết thúc trước ngày bắt đầu, ngày 30/02, phòng 999; tạo đợt Phòng Trúc 20/12–20/12 | Thiếu trường: `Vui lòng chọn đủ phòng, ngày bắt đầu và ngày kết thúc.`; ngày ngược: `Ngày kết thúc phải sau hoặc bằng ngày bắt đầu.`; ngày sai/phòng sai: `Thông tin chưa hợp lệ`; đợt một ngày: 201. Log `api-test-output.txt` | Không lệch |
| 11. Hủy bảo trì có xác nhận; phòng mở lại; dòng vẫn còn; hủy lại báo 404 | Bấm "Hủy bảo trì" → "Giữ lại"; mở lại → "Chắc chắn hủy"; sau đó đặt lại Phòng Sen 14/12 10:00–11:00 | "Giữ lại" không đổi gì; "Chắc chắn hủy" làm đợt biến mất, hiện "Đã hủy đợt bảo trì.", cảnh báo biến mất; đặt lại thành công; dòng bảo trì vẫn còn với `cancelled_at`; hủy lại/mã 999 trả 404. Ảnh `08`, `09`, `10`; log `api-test-output.txt` | Không lệch |
| 12. Test đơn vị + build đạt; giao diện đúng quy ước | Chạy `node --test server/maintenance.test.js`, `npm run build`; xem lại ảnh 01–10 | 7/7 test pass, build exit 0; chữ tiếng Việt, nút chính màu #b3121b bo góc 8px, danh sách bảo trì dạng thẻ, ngày `Thứ Hai, 14/12`. Log `final-checks-output.txt` | Không lệch |

## 3. Kết luận
- 4/4 phép thử bắt buộc đạt; 12/12 tiêu chí trong spec đạt.
- Không xóa dòng nào: chỉ thêm bảng `maintenance_periods`, cập nhật `cancelled_at` khi hủy đợt; bảng `bookings` không bị sửa cấu trúc và các dòng cũ giữ nguyên.
- Không dùng đăng nhập/phân quyền, không dùng dịch vụ trả phí, không có khóa API trong repo.

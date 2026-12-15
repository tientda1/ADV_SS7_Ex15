# Spec: Bảo trì phòng khi đã có lịch đặt

## Vấn đề
Phòng họp thỉnh thoảng phải bảo trì vài ngày, trong khi đã có người đặt lịch. Web chưa có vai trò quản trị nên cần một màn bảo trì đơn giản và quy tắc rõ ràng để không làm mất dữ liệu lịch đã có.

## Phạm vi
- Làm: màn "Bảo trì" để thêm và hủy đợt bảo trì theo phòng, khoảng ngày; cảnh báo lịch trùng bảo trì trên "Lịch của tôi"; máy chủ chặn đặt mới và đổi giờ vào ngày bảo trì.
- Không làm: đăng nhập, phân quyền; sửa đợt bảo trì; gửi email/SMS; tự hủy lịch đã có.
- Ngày bắt đầu và ngày kết thúc đều được tính; phòng đang bảo trì không nhận đặt mới, không nhận đổi giờ vào những ngày đó.
- Không xóa dòng nào trong cơ sở dữ liệu; cơ sở dữ liệu đang có phải dùng tiếp được (bảng mới tạo bằng `CREATE TABLE IF NOT EXISTS`, không đổi cấu trúc bảng `bookings`).

## Hành vi giao diện
1. Thanh điều hướng có mục "Bảo trì"; tiêu đề trang là "Bảo trì phòng".
2. Màn "Bảo trì" có biểu mẫu gồm Phòng, Từ ngày, Đến ngày và nút "Thêm đợt bảo trì".
3. Danh sách đợt bảo trì đang hiệu lực trình bày bằng thẻ: tên phòng, khoảng ngày dạng `Thứ Hai, 14/12 – Thứ Tư, 16/12`, nút "Hủy bảo trì". Chưa có đợt nào thì hiện "Chưa có đợt bảo trì nào.".
4. Chưa chọn đủ phòng/ngày mà bấm "Thêm đợt bảo trì" thì báo "Vui lòng chọn đủ phòng, ngày bắt đầu và ngày kết thúc."; ngày kết thúc trước ngày bắt đầu thì báo "Ngày kết thúc phải sau hoặc bằng ngày bắt đầu."; không gọi API.
5. Thêm thành công: hiện "Đã thêm đợt bảo trì.", đợt mới xuất hiện trong danh sách; lỗi từ máy chủ hiện nguyên lời báo.
6. Bấm "Hủy bảo trì" thì hỏi xác nhận "Hủy đợt bảo trì này?" với nút "Chắc chắn hủy" và "Giữ lại". "Giữ lại" đóng xác nhận, không đổi gì. "Chắc chắn hủy" gọi API hủy; thành công thì đợt biến mất khỏi danh sách và hiện "Đã hủy đợt bảo trì.".
7. "Lịch của tôi" vẫn hiển thị lịch đã có như bình thường. Nếu lịch có phòng và ngày nằm trong một đợt bảo trì đang hiệu lực, thẻ lịch hiện cảnh báo `Trùng lịch bảo trì: <từ ngày> – <đến ngày>` (cùng định dạng ngày ở trên).
8. Đổi giờ một lịch đang trùng bảo trì thì máy chủ từ chối, lời báo hiện trong biểu mẫu đổi giờ và giờ cũ giữ nguyên.
9. Tải lại trang: các đợt bảo trì, lịch đã có và cảnh báo trùng bảo trì vẫn còn.

## Quy tắc máy chủ

| API | Điều kiện | HTTP | Kết quả / lời báo |
|---|---|---|---|
| `GET /api/maintenance` | — | 200 | Danh sách đợt đang hiệu lực (`cancelled_at IS NULL`), gồm `id`, `roomId`, `roomName`, `startDate`, `endDate` |
| `POST /api/maintenance` | Thiếu phòng hoặc ngày | 400 | `Vui lòng chọn đủ phòng, ngày bắt đầu và ngày kết thúc.` |
| `POST /api/maintenance` | Ngày sai định dạng/không tồn tại hoặc phòng không tồn tại | 400 | `Thông tin chưa hợp lệ` |
| `POST /api/maintenance` | `endDate < startDate` | 400 | `Ngày kết thúc phải sau hoặc bằng ngày bắt đầu.` |
| `POST /api/maintenance` | Trùng ngày với đợt đang hiệu lực khác của cùng phòng | 409 | `Phòng đã có đợt bảo trì trùng ngày` |
| `POST /api/maintenance` | Hợp lệ | 201 | `{ok: true, maintenance}` |
| `PATCH /api/maintenance/:id/cancel` | Không có hoặc đã hủy | 404 | `Không tìm thấy` |
| `PATCH /api/maintenance/:id/cancel` | Hợp lệ | 200 | `{ok: true}`; ghi `cancelled_at`, không xóa dòng |
| `POST /api/bookings` | Phòng có đợt bảo trì đang hiệu lực chứa ngày đặt | 409 | `Phòng đang bảo trì từ <ngày bắt đầu> đến <ngày kết thúc>` |
| `PATCH /api/bookings/:id/reschedule` | Ngày của lịch nằm trong đợt bảo trì đang hiệu lực của phòng | 409 | `Phòng đang bảo trì từ <ngày bắt đầu> đến <ngày kết thúc>` |

Quy tắc thời gian:
- Khoảng bảo trì tính cả hai đầu: chặn khi `startDate <= ngày <= endDate`.
- Đợt một ngày (`startDate = endDate`) hợp lệ.
- Hai đợt cùng phòng trùng ngày khi `đợt cũ.startDate <= đợt mới.endDate` và `đợt cũ.endDate >= đợt mới.startDate`; máy chủ từ chối và giữ nguyên đợt cũ. Hai phòng khác nhau trùng ngày vẫn được.
- Đợt đã hủy (`cancelled_at` khác NULL) không chặn đặt mới, đổi giờ và không gây cảnh báo.
- Ngày hiển thị trong lời báo/cảnh báo dùng dạng `Thứ Hai, 14/12`; dữ liệu API và cơ sở dữ liệu giữ `YYYY-MM-DD`.

Quy tắc dữ liệu đã có:
- Tạo đợt bảo trì không sửa, không hủy và không xóa bất kỳ dòng `bookings` nào.
- Hủy đợt bảo trì chỉ cập nhật `cancelled_at` trên dòng `maintenance_periods`; không xóa dòng.
- Lịch đã có vẫn hủy thủ công được như bình thường; lịch đã hủy không giữ chỗ và không hiện trong "Lịch của tôi".
- Không có API xóa dòng nào.

## Trường hợp biên
- Đặt mới đúng ngày bảo trì đầu tiên; đúng ngày bảo trì cuối cùng; ngoài khoảng bảo trì thì bình thường.
- Đổi giờ một lịch đang nằm trong ngày bảo trì.
- Lịch đã có vẫn còn trong cơ sở dữ liệu với đủ trường và `cancelled_at` không đổi.
- Tạo đợt bảo trì trùng ngày cùng phòng; hai phòng khác nhau trùng ngày.
- Đợt một ngày; ngày kết thúc trước ngày bắt đầu; ngày không hợp lệ; phòng không tồn tại.
- Hủy đợt bảo trì rồi đặt lại; hủy lại hoặc hủy mã không tồn tại.
- Chạy trên tệp `data.db` cũ do starter-booking-app tạo ra (chưa có bảng bảo trì).

## Tiêu chí nghiệm thu
1. Chạy phiên bản mới trên `data.db` cũ của starter: server khởi động, bảng `maintenance_periods` được tạo, các dòng `rooms` và `bookings` cũ giữ nguyên.
2. Ban đầu `GET /api/maintenance` trả `[]`.
3. Thêm đợt bảo trì Phòng Sen từ 2026-12-14 đến 2026-12-16 thành công (201), hiện trong màn "Bảo trì".
4. Đặt mới Phòng Sen đúng ngày đầu 2026-12-14 bị từ chối 409 với lời báo `Phòng đang bảo trì từ Thứ Hai, 14/12 đến Thứ Tư, 16/12`; không có dòng đặt mới.
5. Đặt mới Phòng Sen đúng ngày cuối 2026-12-16 cũng bị từ chối; ngày 2026-12-13 và 2026-12-17 không bị chặn bởi đợt này.
6. Đổi giờ lịch "Họp nhóm tuần" (Phòng Sen, 14/12, 09:00–10:00) thành 10:00–11:00 bị từ chối 409 với lời báo bảo trì; lịch vẫn giữ 09:00–10:00.
7. Lịch đã có vẫn còn trong dữ liệu: số dòng và nội dung các dòng `bookings` trước/sau khi tạo bảo trì giống nhau, `cancelled_at` vẫn NULL; trên "Lịch của tôi" thẻ "Họp nhóm tuần" hiện `Trùng lịch bảo trì: Thứ Hai, 14/12 – Thứ Tư, 16/12`.
8. Tải lại trang vẫn thấy đợt bảo trì trên màn "Bảo trì" và cảnh báo trùng bảo trì trên "Lịch của tôi"; lịch vẫn đủ.
9. Tạo đợt bảo trì trùng ngày cùng phòng bị từ chối 409 `Phòng đã có đợt bảo trì trùng ngày`; hai phòng khác nhau trùng ngày được phép.
10. Dữ liệu vào sai: thiếu trường báo 400 `Vui lòng chọn đủ phòng, ngày bắt đầu và ngày kết thúc.`; ngày kết thúc trước ngày bắt đầu báo 400 `Ngày kết thúc phải sau hoặc bằng ngày bắt đầu.`; ngày sai/phòng không tồn tại báo 400 `Thông tin chưa hợp lệ`; đợt một ngày hợp lệ.
11. Hủy đợt bảo trì: có bước xác nhận; sau khi hủy đợt biến mất khỏi màn "Bảo trì", cảnh báo trên lịch biến mất, đặt mới Phòng Sen ngày 14/12 được phép, dòng bảo trì vẫn còn trong cơ sở dữ liệu với `cancelled_at` khác NULL; hủy lại hoặc mã không tồn tại trả 404 `Không tìm thấy`.
12. `node --test server/maintenance.test.js` và `npm run build` đều thành công; giao diện dùng chữ tiếng Việt, nút chính màu #b3121b bo góc 8px, danh sách dạng thẻ, ngày hiển thị đúng quy ước.

## Lịch sử sửa
- Bản 1: bản đầu sau buổi hỏi đáp.
- Bản 2: bổ sung bảng hợp đồng API và mã lỗi 400/404/409; chốt quy tắc trùng ngày giữa hai đợt bảo trì cùng phòng; làm rõ lời báo bảo trì, câu chữ cảnh báo trên "Lịch của tôi" và các trạng thái giao diện; thêm yêu cầu tương thích `data.db` cũ; bổ sung tiêu chí đặt mới đúng ngày cuối, đổi giờ không đổi dữ liệu, hủy đợt bảo trì không xóa dòng.

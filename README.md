# CNTT2_AIDD_Session07_Ex15 — Bảo trì phòng khi đã có lịch đặt

Bài tập Session 07: viết spec cho quy tắc đụng vào dữ liệu đã có, làm theo plan và chứng minh không mất dữ liệu trên `starter-booking-app`.

## Cấu trúc thư mục

- `app/`: sản phẩm (bản sao `starter-booking-app` đã thêm bảo trì phòng).
- `docs/qa.md`: 9 câu hỏi đáp đã chốt, gồm 4 điểm bắt buộc của đề.
- `docs/specs/room-maintenance.md`: spec bản 1, bản 2 và lịch sử sửa.
- `docs/plans/room-maintenance.md`: plan bản 1, bản 2 và lịch sử sửa.
- `docs/acceptance.md`: 4 phép thử bắt buộc và đối chiếu 12 tiêu chí.
- `evidence/`: 10 ảnh chụp và log kiểm thử trên DB cũ.
- `ai-log.md`: nhật ký giao việc theo mẫu.

## Chạy thử

```text
cd app
npm install
npm run server
npm run dev
```

Mở `http://localhost:5190`:

- "Bảo trì" để thêm/hủy đợt bảo trì theo phòng và khoảng ngày.
- "Lịch của tôi" để xem cảnh báo `Trùng lịch bảo trì` trên lịch đã có.
- "Đặt phòng" để thấy lời báo khi đặt mới vào ngày bảo trì.

Nếu môi trường đặt `NODE_ENV=production` làm npm bỏ devDependencies, dùng `npm install --include=dev`.

## Kiểm thử

```text
cd app
node --test server/maintenance.test.js
npm run build
```

Ghi chú: tên thư mục dùng `CNTT2` theo tên lớp hiện tại; đổi nếu lớp của bạn có tên khác trước khi nộp.

# Hỏi đáp: Bảo trì phòng khi đã có lịch đặt

Người hỏi: Agent. Người trả lời: chị Linh (phụ trách văn phòng).

1. **Hỏi: Ngày bắt đầu và ngày kết thúc của đợt bảo trì có được tính không?**
   Đáp: Có, tính cả hai đầu. Phòng bị chặn đặt mới và đổi giờ từ ngày bắt đầu đến hết ngày kết thúc, kể cả đúng ngày đầu tiên và ngày cuối cùng. Trước ngày bắt đầu hoặc sau ngày kết thúc thì bình thường. Đợt chỉ kéo dài một ngày (bắt đầu trùng kết thúc) vẫn hợp lệ.

2. **Hỏi: Lịch đã đặt trước nằm trong những ngày bảo trì thì sao?**
   Đáp: Giữ nguyên, không tự hủy, không đổi giờ, không sửa và không xóa dòng. Người đặt vẫn thấy lịch trong "Lịch của tôi". Lịch đó không thể đổi giờ vì ngày đang bảo trì, nhưng vẫn có thể tự hủy nếu muốn.

3. **Hỏi: Người đặt biết lịch của mình trùng ngày bảo trì bằng cách nào?**
   Đáp: Web chưa có tài khoản nên không gửi email/SMS. Trên "Lịch của tôi", thẻ lịch trùng ngày bảo trì hiện cảnh báo "Trùng lịch bảo trì: <từ ngày> – <đến ngày>". Khi đặt mới hoặc đổi giờ vào ngày bảo trì, máy chủ từ chối và web hiện lời báo "Phòng đang bảo trì từ <ngày bắt đầu> đến <ngày kết thúc>". Màn "Bảo trì" liệt kê các đợt đang áp dụng.

4. **Hỏi: Hủy đợt bảo trì thì sao?**
   Đáp: Đợt bảo trì được ghi `cancelled_at` (không xóa dòng). Phòng nhận đặt mới và đổi giờ lại bình thường, cảnh báo "Trùng lịch bảo trì" trên lịch biến mất. Các lịch cũ không thay đổi vì khi tạo bảo trì không có lịch nào bị hủy tự động.

5. **Hỏi: Tạo đợt bảo trì trùng ngày với đợt khác của cùng phòng thì sao?**
   Đáp: Từ chối, giữ nguyên đợt cũ và báo "Phòng đã có đợt bảo trì trùng ngày". Hai phòng khác nhau trùng ngày vẫn được phép.

6. **Hỏi: Có làm sửa đợt bảo trì không?**
   Đáp: Không làm sửa trong bản này. Muốn đổi thì hủy đợt cũ rồi tạo đợt mới.

7. **Hỏi: Có chặn ngày trong quá khứ hoặc giới hạn độ dài đợt bảo trì không?**
   Đáp: Không giới hạn. Chỉ kiểm ngày hợp lệ dạng `YYYY-MM-DD`, ngày kết thúc không trước ngày bắt đầu và phòng phải tồn tại.

8. **Hỏi: Có cần đăng nhập hay phân quyền cho màn "Bảo trì" không?**
   Đáp: Không. Màn "Bảo trì" mở cho mọi người dùng web như hiện tại, không thêm đăng nhập hay phân quyền.

9. **Hỏi: Lịch ở phòng khác hoặc ngày khác có bị chặn không?**
   Đáp: Không. Chỉ chặn khi đúng phòng của phòng đang bảo trì và ngày của lịch nằm trong khoảng bảo trì.

# Rà soát sổ tay phỏng vấn ngày 14/12/2026

Đánh giá [index.html](../index.html) làm bản chính. Câu hỏi PHP có số cố định từ 001 đến 138. Mỗi bài System Design có mã từ `sd1-1` đến `sd6-6`. File PHP cũ giữ lại để đọc tiến độ trước khi chuyển. Không tính nội dung lặp giữa hai file là hai bộ đề.

## Các điểm đã chỉnh

| Vị trí | Vấn đề và cách kiểm chứng |
|---|---|
| [001](../index.html#q1), [004](../index.html#q4) | Bổ sung ngoại lệ int sang float trong strict typing. Phân biệt thuộc tính readonly từ PHP 8.1 với lớp readonly từ 8.2. Xem [PHP type declarations](https://www.php.net/manual/en/language.types.declarations.php). |
| [023](../index.html#q23), [024](../index.html#q24) | Tách số query đếm trang khỏi số query tải quan hệ. So sánh kết quả nạp quan hệ và lọc bản ghi cha theo [Eloquent relationships](https://laravel.com/docs/12.x/eloquent-relationships). |
| [028](../index.html#q28), [029](../index.html#q29) | Một lần thu tiền dùng cùng mã khi retry. Timeout ở lớp job được ưu tiên so với cấu hình dòng lệnh. Kiểm tra thêm [Laravel queues](https://laravel.com/docs/12.x/queues). |
| [037](../index.html#q37) | Minh họa phản hồi 422 khi entity có lỗi sau patch. Phân biệt với lỗi rule ở bước lưu theo [CakePHP validation](https://book.cakephp.org/5/en/orm/validation.html). |
| [049](../index.html#q49), [056](../index.html#q56), [127](../index.html#q127) | Xử lý save trả false, giới hạn khóa theo người gọi và làm rõ thứ tự khóa. Bài 127 lấy khóa người dùng để tuần tự hóa các lượt tạo đơn của cùng tài khoản. Phải đo ảnh hưởng đến thông lượng. Xem [InnoDB locking reads](https://dev.mysql.com/doc/refman/8.4/en/innodb-locking-reads.html). |
| [094](../index.html#q94), [095](../index.html#q95), [098](../index.html#q98) | Nếu cập nhật tổng không trúng dòng, rollback cả bản ghi inbox. Không phát lệnh hoàn khi lưu trạng thái lỗi. Phân biệt afterCommit với việc ghi outbox cùng transaction. |
| [System Design](../index.html#sd1) | Thêm 38 bài kèm câu hỏi tiếp nối và ví dụ liên quan. Làm rõ giả định về phân vùng Kafka, khóa hết hạn, ước lượng theo đơn vị thập phân và số chương theo ấn bản đầu DDIA. |
| [Claude Developer](../index.html#note-tool-use) | Bỏ phát biểu chưa có căn cứ về phiên bản model. Phân biệt ép chọn tool với ràng buộc schema. Xem [tài liệu extended thinking](https://platform.claude.com/docs/en/docs/build-with-claude/extended-thinking). Thông tin thi từ cộng đồng vẫn cần đối chiếu với đơn vị tổ chức. |

## Mức kiểm chứng

- Đã kiểm tra 138 ID, 138 lời giải có mã và điểm tự kiểm tra. Đã duyệt 38 liên kết bài tập System Design, 19 mục Claude Developer và 13 trang tóm tắt của hai lộ trình.
- Đã kiểm tra cú pháp 74 đoạn PHP bằng PHP CLI 8.6, bọc các phương thức trong lớp mẫu khi cần. Chạy 15 ví dụ PHP độc lập, gồm các bài 122, 123, 124 và 126. Kiểm tra cú pháp không bảo đảm tương thích mọi minor PHP 8.x.
- Đã kiểm tra cú pháp 16 đoạn JavaScript, 3 Vue SFC, 1 TypeScript, 13 Shell, 5 YAML và 2 JSON. Đã chạy thử composable ở câu 128 với phản hồi đảo thứ tự, xóa từ khóa và retry. Kiểm tra YAML không xác minh quyền hoặc dịch vụ cloud.
- Đã thử truy vấn 46, 54 và 125 bằng SQLite với dữ liệu mẫu cho trường hợp không có dòng con, nhân bản doanh thu khi join và đồng hạng. Chưa chạy các kiểm thử đồng thời trên MySQL, ứng dụng Laravel hoặc CakePHP thật, pipeline triển khai hay hạ tầng AWS.
- Đã kiểm tra Chrome ở 320, 390, 768, 820, 970, 1024 và 1440 px. Thử chuyển chủ đề, lọc, luyện lại, tải lại trang, chuyển tiến độ JSON, mở bài liên quan, chuyển giao diện và in toàn bộ câu hỏi. Chưa thử đồng bộ trực tiếp với tài khoản Claude.

## Gợi ý cho lần duyệt độc lập tiếp theo

> Hãy đọc index.html và đánh giá như người phỏng vấn Senior PHP. Với mỗi lỗi, nêu số câu hoặc mã bài, trích đoạn ngắn, lý do, phiên bản áp dụng, phản ví dụ có thể tái hiện và bản sửa tối thiểu. Ưu tiên lỗi gây sai dữ liệu, retry trùng, phân quyền và nhầm API theo phiên bản. Phân biệt lỗi thực sự với phần đã ghi rõ là giả định của ví dụ. Kiểm tra riêng các câu 28, 49, 56, 94, 95, 127, 129 bằng hai yêu cầu đồng thời, timeout và sự cố giữa commit với gửi sự kiện. Đối chiếu nguồn chính thức trước khi kết luận. Không thay đổi mã câu vì chúng gắn với tiến độ học.

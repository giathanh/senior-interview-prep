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
| [PHP & Web: gộp và bổ sung](muc-uu-tien.md#câu-đã-gộp) | Gộp 26 tình huống theo JD trùng với câu cũ. Câu giữ lại nhận thêm kiến thức, câu hỏi đào sâu và nguồn JD của câu bị bỏ. Thêm 19 câu từ 211 đến 229 về mật khẩu, SSRF, unserialize, HTTP cache, dữ liệu cá nhân, Laravel 11+, worker, transaction, kết nối DB, soft delete, queue, tìm kiếm, thời gian thực, WordPress và Doctrine. Tiến độ, liên kết và file xuất cũ chuyển sang câu được giữ. Đã chạy các đoạn PHP mới bằng PHP CLI 8.5. |
| [System Design](../index.html#sd1) | Thêm 38 bài kèm câu hỏi tiếp nối và ví dụ liên quan. Làm rõ giả định về phân vùng Kafka, khóa hết hạn, ước lượng theo đơn vị thập phân và số chương theo ấn bản đầu DDIA. |
| [Claude Developer](../index.html#note-tool-use) | Bỏ phát biểu chưa có căn cứ về phiên bản model. Phân biệt ép chọn tool với ràng buộc schema. Xem [tài liệu extended thinking](https://platform.claude.com/docs/en/docs/build-with-claude/extended-thinking). |
| [Claude Developer: thông tin thi](../index.html#cd0) | Cập nhật theo [hướng dẫn thi chính thức CCDV-F v1.1](https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf), hiệu lực từ 7/12/2026: 70 câu, 120 phút, 720/1000, $125, tỷ trọng mới (Claude Code 8%, Eval 10%). Số liệu cũ (53 câu, 33,1%…) là của bản hướng dẫn trước, không phải nguồn cộng đồng. Sửa câu `cd4-4` và các mẹo dựa trên tỷ trọng cũ. Điều kiện Claude Partner Network đối chiếu với [blog Claude](https://www.claude.com/blog/four-role-based-claude-certifications). |
| [Claude Developer: MCP](../index.html#cd3) | Ghi rõ nội dung khoá học đúng đến đặc tả 2025-11-25. Thêm thay đổi của bản 2026-07-28: bỏ bắt tay `initialize` và session, Sampling/Roots/Logging deprecated, HTTP+SSE deprecated. Viết lại `cd3-5` theo cách không phụ thuộc phiên bản, thay `cd3-2` bằng câu chọn transport. Sửa bài tập dùng MCP connector với server STDIO. Xem [changelog đặc tả](https://modelcontextprotocol.io/specification/2026-07-28/changelog). |
| [Claude Developer: câu hỏi và ghi chú khác](../index.html#claude-dev) | Viết lại `cd4-3` (hook là lớp chặn tất định, không phải nguồn rủi ro), làm mềm `cd4-1` (Plan Mode không chặn lệnh shell), đổi đề `cd3-4` để không lộ đáp án, bổ sung `cd1-4` và `cd2-3`. Sửa hệ số cache, giá Haiku 5.5 trên 100K token, danh sách `stop_reason`, sự kiện streaming, thứ tự `tool_result`, compaction và các chế độ quyền của Claude Code theo [tài liệu API](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) và [tài liệu Claude Code](https://code.claude.com/docs/en/permission-modes). |

## Mức kiểm chứng

- Phần Claude Developer: đã đối chiếu 19 câu trắc nghiệm, 12 ghi chú và 4 tài liệu tuần với nguồn chính thức, chạy `scripts/check-quiz.js` (275 câu). Chưa rà nội dung MCP cũ trong thư mục `bai-hoc/` tuần 3. Chưa chạy thử các đoạn code Python.
- Đã kiểm tra 138 ID, 138 lời giải có mã và điểm tự kiểm tra. Đã duyệt 38 liên kết bài tập System Design, 19 mục Claude Developer và 13 trang tóm tắt của hai lộ trình.
- Đã kiểm tra cú pháp 74 đoạn PHP bằng PHP CLI 8.6, bọc các phương thức trong lớp mẫu khi cần. Chạy 15 ví dụ PHP độc lập, gồm các bài 122, 123, 124 và 126. Kiểm tra cú pháp không bảo đảm tương thích mọi minor PHP 8.x.
- Đã kiểm tra cú pháp 16 đoạn JavaScript, 3 Vue SFC, 1 TypeScript, 13 Shell, 5 YAML và 2 JSON. Đã chạy thử composable ở câu 128 với phản hồi đảo thứ tự, xóa từ khóa và retry. Kiểm tra YAML không xác minh quyền hoặc dịch vụ cloud.
- Đã thử truy vấn 46, 54 và 125 bằng SQLite với dữ liệu mẫu cho trường hợp không có dòng con, nhân bản doanh thu khi join và đồng hạng. Chưa chạy các kiểm thử đồng thời trên MySQL, ứng dụng Laravel hoặc CakePHP thật, pipeline triển khai hay hạ tầng AWS.
- Đã kiểm tra Chrome ở 320, 390, 768, 820, 970, 1024 và 1440 px. Thử chuyển chủ đề, lọc, luyện lại, tải lại trang, chuyển tiến độ JSON, mở bài liên quan, chuyển giao diện và in toàn bộ câu hỏi. Chưa thử đồng bộ trực tiếp với tài khoản Claude.

## Rà soát lần hai ngày 22/12/2026

Đọc lại toàn bộ 203 câu PHP & Web, 38 bài System Design, 20 bài CI/CD và 32 câu Mobile cùng phần trắc nghiệm. Không rà phần Claude Developer. System Design, CI/CD và Mobile không phải sửa.

| Câu | Vấn đề | Cách kiểm chứng |
|---|---|---|
| [127](../index.html#q127) | `lockForUpdate()` trên đơn chưa tồn tại giữ gap lock, hai người dùng khác nhau có thể deadlock khi INSERT. Đổi sang SELECT thường sau khi đã khóa dòng người dùng. | Hai kết nối MySQL 8.0.46, REPEATABLE READ. Bản cũ báo deadlock, bản mới cả hai cùng tạo được đơn. |
| [091](../index.html#q91) | So revision với bản đang có trong cache không chặn được lần ghi muộn vì key vừa bị xóa. Đổi ví dụ sang số phiên bản đọc trước DB. | Mô phỏng trên Redis. Cách cũ vẫn trả giá cũ, cách mới trả giá mới. |
| [056](../index.html#q56) | Key và đơn chung transaction thì lần gửi trùng phải chờ, không nhận 409 ngay. Thêm mã 422 theo bản nháp IETF. | INSERT trùng trên MySQL chờ tới khi hết `innodb_lock_wait_timeout`. |
| [093](../index.html#q93) | Middleware throttle mặc định vượt trần nhiều hơn mức “vượt nhẹ”. Thêm `throttleWithRedis()`. | 40 tiến trình đồng thời, trần 5. Mặc định nhận 24, bản Lua nhận 5. |
| [083](../index.html#q83) | Lời khuyên về afterCommit trong test đã cũ. Queue::fake ghi nhận job cả khi transaction rollback. | Test trên Laravel 13.48 và mã nguồn các bản 9, 10, 12. |
| [102](../index.html#q102) | Image php:8.3-fpm thiếu unzip, git và ext-zip nên `composer install` thất bại. | Chạy Composer trong môi trường thiếu ba thành phần này. Chưa build image thật. |
| [099](../index.html#q99), [101](../index.html#q101), [108](../index.html#q108) | Các action `@v4` khai báo Node 20, runner đã bỏ Node 20. | `action.yml` của từng bản và [thông báo của GitHub](https://github.blog/changelog/2026-09-24-node-20-is-no-longer-available-in-github-actions/). |
| [215](../index.html#q215), [216](../index.html#q216) | unserialize dựng được cả lớp autoload. Hai cờ lọc IP cũ bỏ lọt 100.64.0.0/10. | Chạy trên PHP 8.3. |
| [225](../index.html#q225) | `utf8mb4_unicode_ci` coi đ khác d. | So `LIKE` và `MATCH` trên hai collation của MySQL 8.0. |
| [229](../index.html#q229) | DBAL 4 đã bỏ SQLLogger. Worker Messenger tự mở lại EntityManager bị đóng. | Mã nguồn DBAL 4.6, DoctrineBundle 3.4 và Symfony 7.4. |
| [092](../index.html#q92), [219](../index.html#q219) | Bổ sung `Cache::flexible`, `serializable_classes` và middleware CSRF của Laravel 13. | Mã nguồn Laravel và [hướng dẫn nâng cấp](https://laravel.com/docs/13.x/upgrade). |

Chưa kiểm chứng: ví dụ CakePHP, NestJS, Flutter và Terraform/AWS chỉ được đọc, chưa chạy.

## Gợi ý cho lần duyệt độc lập tiếp theo

> Hãy đọc index.html và đánh giá như người phỏng vấn Senior PHP. Với mỗi lỗi, nêu số câu hoặc mã bài, trích đoạn ngắn, lý do, phiên bản áp dụng, phản ví dụ có thể tái hiện và bản sửa tối thiểu. Ưu tiên lỗi gây sai dữ liệu, retry trùng, phân quyền và nhầm API theo phiên bản. Phân biệt lỗi thực sự với phần đã ghi rõ là giả định của ví dụ. Kiểm tra riêng các câu 28, 49, 56, 94, 95, 127, 129 bằng hai yêu cầu đồng thời, timeout và sự cố giữa commit với gửi sự kiện. Đối chiếu nguồn chính thức trước khi kết luận. Không thay đổi mã câu vì chúng gắn với tiến độ học.

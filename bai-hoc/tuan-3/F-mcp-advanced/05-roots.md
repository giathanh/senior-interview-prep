# W3-F05 · Roots: giới hạn thư mục server được làm việc (Roots)

> **Khoá:** Model Context Protocol: Advanced topics · **Bài gốc:** Roots ([link](https://academy.claude.com/courses/model-context-protocol-advanced-topics/roots)) · **Đọc:** ~5 phút

## Bạn sẽ học được gì

- Giải thích roots là gì và vấn đề chúng giải quyết khi tool làm việc với file.
- Mô tả luồng Claude dùng roots để tìm file người dùng nhắc tới chỉ bằng tên.
- Hiểu vì sao roots **không** phải cơ chế bảo mật nếu server không tự kiểm tra đường dẫn.
- Biết roots đã deprecated ở giao thức `2026-07-28` và cách thay thế.

## Nội dung chính

### Vấn đề: tool cần đường dẫn đầy đủ

Giả sử MCP server có tool `convert_video(input_path, format)` chuyển video sang định dạng khác. Người dùng nói: "Chuyển biking.mp4 sang mov giúp tôi."

Claude chỉ biết tên file, không biết nó nằm ở đâu. Bắt người dùng gõ đường dẫn đầy đủ thì phiền; cho server quét cả ổ đĩa thì chậm và nguy hiểm.

### Giải pháp: roots

Roots là danh sách thư mục mà client cho server biết là "vùng làm việc" của người dùng. Mỗi root là một URI `file://` kèm tên hiển thị tuỳ chọn, ví dụ `file:///Users/an/Movies` tên "Movies".

Server hỏi client bằng request `roots/list` (chiều **server → client**); client phải khai báo khả năng `roots`. Danh sách thường do người dùng chọn qua giao diện chọn thư mục dự án.

Với roots, luồng xử lý câu "chuyển biking.mp4" trở thành:

1. Claude gọi tool `list_roots` của server, biết các thư mục được phép.
2. Claude gọi `read_dir` trên từng thư mục để tìm `biking.mp4`.
3. Thấy file ở `/Users/an/Movies/biking.mp4`, Claude gọi `convert_video` với đường dẫn đầy đủ.

Để ý: bản thân `roots/list` là request giữa server và client, Claude không gọi được trực tiếp. Server phải bọc thông tin roots thành một tool (như `list_roots` ở trên) hoặc chèn vào prompt, Claude mới thấy.

### Roots không tự bảo vệ bạn

Đây là điểm bài giảng nhấn mạnh và đặc tả ghi rõ: roots là **hướng dẫn mang tính thông tin, không phải cơ chế kiểm soát truy cập**. Giao thức không ép server ở trong roots, SDK cũng không tự chặn. Nếu tool `read_dir` nhận `/etc` và server không kiểm tra, nó vẫn đọc.

Vì vậy server phải tự kiểm tra mọi đường dẫn trước khi thao tác file. Cách làm phổ biến là một hàm như `is_path_allowed(path)`:

- Chuẩn hoá đường dẫn (giải quyết `..` và symlink).
- Kiểm tra đường dẫn đã chuẩn hoá có nằm trong một root nào không.
- Từ chối bằng lỗi rõ ràng nếu không.

Mọi tool đụng tới file (`read_dir`, `convert_video`…) đều gọi hàm này trước. Phía client, đặc tả yêu cầu chỉ đưa ra những root có quyền phù hợp, kiểm tra URI để chống path traversal (dùng `../` để thoát khỏi thư mục), và nên hỏi ý người dùng trước khi chia sẻ.

### Trạng thái hiện tại: đã deprecated

Đặc tả `2026-07-28` đánh dấu roots là deprecated, cùng sampling và logging. Tính năng vẫn chạy ít nhất 12 tháng, nhưng thiết kế mới **không nên dùng**. Cách thay thế được khuyến nghị:

| Thay vì roots | Dùng |
|---|---|
| Server hỏi client danh sách thư mục | Truyền thư mục qua **tham số của tool** |
| | Dùng **URI của resource** để chỉ dữ liệu |
| | Cấu hình thư mục cho server khi khởi động (tham số dòng lệnh, file cấu hình) |

Dù dùng cách nào, nguyên tắc vẫn giữ: **server tự kiểm tra đường dẫn**.

## Lưu ý

- Câu bẫy: "khai báo roots là đủ để server không đọc được file ngoài thư mục". Sai: server phải tự kiểm tra; roots không phải ranh giới bảo mật.
- Bài giảng đã ghi chú roots bị deprecated ở `2026-07-28` và vẫn chạy với SDK Python bản 1 dùng trong khoá.

## Tự kiểm tra

1. Roots giúp giải quyết vấn đề nào?
   - A. Giảm số token của prompt.
   - B. Cho server biết những thư mục người dùng cho phép làm việc, để tìm file mà không cần đường dẫn đầy đủ.
   - C. Mã hoá file trước khi gửi cho Claude.
   - D. Thay thế tool đọc file.
2. Client chỉ chia sẻ root `/Users/an/Movies`. Tool `read_dir` của server nhận `/etc` và không có kiểm tra gì. Điều gì xảy ra?
   - A. SDK tự chặn vì nằm ngoài roots.
   - B. Client tự chặn.
   - C. Server vẫn đọc `/etc`, vì roots không được giao thức hay SDK cưỡng chế.
   - D. Claude từ chối gọi tool.
3. Theo đặc tả `2026-07-28`, thiết kế mới nên truyền thư mục làm việc cho server thế nào?
   - A. Qua `roots/list`.
   - B. Qua tham số tool, URI resource hoặc cấu hình server.
   - C. Qua `notifications/roots/list_changed`.
   - D. Qua system prompt của Claude.

<details>
<summary>Đáp án</summary>

1. B: roots cho server biết vùng làm việc hợp lệ của người dùng.
2. C: roots chỉ mang tính thông tin; server phải tự kiểm tra đường dẫn.
3. B: roots đã deprecated; đặc tả khuyên dùng tham số, URI hoặc cấu hình.

</details>

## Nguồn

- [Roots](https://academy.claude.com/courses/model-context-protocol-advanced-topics/roots)
- [Đặc tả MCP: Roots](https://modelcontextprotocol.io/specification/2026-07-28/client/roots)
- [Đặc tả MCP: Deprecated features](https://modelcontextprotocol.io/specification/2026-07-28/deprecated)

# W3-B7-05 · Kiểm tra server bằng MCP Inspector (The server inspector)

> **Khoá:** Building with the Claude API · **Bài gốc:** The server inspector ([link](https://academy.claude.com/courses/building-with-the-claude-api/the-server-inspector)) · **Đọc:** ~5 phút

## Bạn sẽ học được gì

- Mở MCP Inspector cho server của bạn bằng `mcp dev` hoặc `npx @modelcontextprotocol/inspector`.
- Dùng tab Tools để chạy thử từng tool mà không cần client hay Claude.
- Đọc tab Protocol và Console để gỡ lỗi khi tool không chạy như mong đợi.
- Biết khi nào dùng chế độ CLI của Inspector để kiểm tra tự động.

## Nội dung chính

### Vì sao cần Inspector

Server đã có hai tool nhưng client chưa viết xong. Kể cả khi có client, thử qua Claude vừa chậm vừa tốn token, và khi lỗi bạn không biết lỗi ở Claude, client hay server.

MCP Inspector là công cụ chính thức để kiểm thử MCP server. Nó là một MCP client có giao diện, kết nối thẳng tới server. Không có Claude, không có code client, nên lỗi nào hiện ra là lỗi của server.

### Cách khởi động

| Cách | Lệnh | Khi nào dùng |
|---|---|---|
| Qua CLI của SDK Python | `uv run mcp dev mcp_server.py` | Dự án dùng `uv` và đã cài `mcp[cli]` |
| Qua npx | `npx @modelcontextprotocol/inspector uv run mcp_server.py` | Server bất kỳ, chỉ cần lệnh khởi chạy nó |
| Server từ xa | `npx @modelcontextprotocol/inspector --server-url https://.../mcp --transport http` | Server chạy qua Streamable HTTP |

Cách nào cũng cần Node.js, vì Inspector là gói npm. Lệnh in ra một URL kèm token riêng cho lần chạy; mở đúng URL đó, đừng tự gõ `localhost`.

### Các khu vực chính trong giao diện web

Inspector chỉ hiện tab ứng với khả năng server khai báo. Các tab hay dùng:

- **Servers:** danh sách server, kết nối hoặc ngắt kết nối, cài đặt từng server.
- **Tools:** danh sách tool. Chọn một tool để xem mô tả, schema được hiển thị thành form. Điền form và bấm **Execute Tool**, kết quả hiện ngay bên dưới.
- **Resources** và **Prompts:** dùng ở các bài sau, khi server có resource và prompt.
- **Protocol:** toàn bộ thông điệp JSON-RPC qua lại, rất hữu ích để thấy `tools/list` và `tools/call` thật sự trông thế nào.
- **Console:** stderr của server STDIO, nơi log từ module `logging` hiện ra.

### Quy trình làm việc gợi ý

1. Sửa server (thêm hoặc đổi tool).
2. Kết nối lại trong Inspector để server nạp code mới.
3. Kiểm tra mô tả và schema trong tab Tools: tên tham số, mô tả, tham số bắt buộc có đúng ý không.
4. Chạy tool với dữ liệu hợp lệ, rồi với dữ liệu sai (ví dụ `doc_id` không tồn tại) để xem kết quả lỗi.
5. Với tool sửa dữ liệu như `edit_document`, gọi `read_doc_contents` sau đó để xác nhận thay đổi.

Ví dụ: `read_doc_contents` với `"abc.txt"` phải trả về kết quả lỗi kèm danh sách mã hợp lệ. Nếu thấy lỗi kết nối, mở Console: có thể server đang `print()` ra stdout.

### Chế độ CLI cho kiểm tra tự động

Ngoài giao diện web, Inspector có chế độ `--cli` để chạy một lệnh rồi in kết quả, hợp với script hoặc CI:

```bash
npx @modelcontextprotocol/inspector --cli uv run mcp_server.py --method tools/list
npx @modelcontextprotocol/inspector --cli uv run mcp_server.py \
  --method tools/call --tool-name read_doc_contents --tool-arg doc_id=report.pdf
```

## Lưu ý

- Inspector thay thế cho việc kiểm thử qua Claude ở giai đoạn phát triển server. Nó kiểm tra server có chạy đúng không, nhưng không cho biết Claude có chọn đúng tool không. Câu hỏi thứ hai cần thử với model hoặc viết eval (bộ đánh giá).
- Bài giảng ghi chú rằng `mcp dev` giờ mở Inspector bản mới: nút chạy tool đổi tên thành **Execute Tool** và danh sách tool tự hiện, không cần bấm "List Tools". Inspector bản mới cần Node.js đời mới; xem phiên bản tối thiểu trong tài liệu Inspector.
- Inspector lưu bí mật (OAuth token, biến `env:`) trong keychain; máy không có keychain thì ghi ra file không mã hoá.

## Tự kiểm tra

1. Lợi ích chính của MCP Inspector khi phát triển server là gì?
   - A. Tự sinh code client.
   - B. Gọi thử tool trực tiếp, không qua Claude hay client của bạn, để khoanh vùng lỗi ở server.
   - C. Đo chất lượng câu trả lời của Claude.
   - D. Triển khai server lên cloud.
2. Bạn muốn xem nguyên văn thông điệp `tools/call` gửi tới server. Mở tab nào?
   - A. Tools
   - B. Servers
   - C. Protocol
   - D. Prompts
3. Kiểm tra tool trong Inspector đều đúng, nhưng khi chat Claude lại không gọi tool. Nguyên nhân khả dĩ nhất?
   - A. Server bị lỗi kết nối.
   - B. Mô tả tool chưa đủ rõ, hoặc client chưa gửi danh sách tool cho Claude.
   - C. Inspector đã khoá tool.
   - D. Thiếu Node.js.

<details>
<summary>Đáp án</summary>

1. B: Inspector là client độc lập có giao diện, giúp tách lỗi server khỏi lỗi client và model.
2. C: tab Protocol hiện toàn bộ thông điệp JSON-RPC qua lại.
3. B: server đúng thì vấn đề nằm ở việc Claude có nhận được và hiểu được tool hay không.

</details>

## Nguồn

- [The server inspector](https://academy.claude.com/courses/building-with-the-claude-api/the-server-inspector)
- [MCP Inspector](https://modelcontextprotocol.io/docs/tools/inspector)
- [MCP Inspector: Web client](https://modelcontextprotocol.io/docs/2026-07-28/tools/inspector/web)

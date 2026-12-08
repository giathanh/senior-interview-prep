# W3-B7-01 · Giới thiệu MCP (Introducing MCP)

> **Khoá:** Building with the Claude API · **Bài gốc:** Introducing MCP ([link](https://academy.claude.com/courses/building-with-the-claude-api/introducing-mcp)) · **Đọc:** ~5 phút

## Bạn sẽ học được gì

- Giải thích được MCP (Model Context Protocol) giải quyết vấn đề gì so với việc tự viết tool cho từng dịch vụ.
- Phân biệt ba vai trò host, client và server, cùng ba loại khả năng server cung cấp: tool, resource, prompt.
- Phân biệt MCP với tool use, và hai lớp của giao thức: dữ liệu (JSON-RPC) và transport (kênh truyền).

## Nội dung chính

### Vấn đề: tự viết tool cho mọi dịch vụ

Với tool use (gọi công cụ) ở tuần 2, bạn tự viết JSON schema, tự viết hàm thực thi và tự chạy hàm khi Claude trả về `tool_use`.

Giả sử bạn làm chatbot làm việc với GitHub: repo, pull request, issue, CI, release… Mỗi thao tác là một tool bạn phải tự viết, tự gọi GitHub API, tự bảo trì khi API đổi. Thêm Jira hay Slack thì việc nhân lên, và đội khác cũng phải viết lại đúng những thứ đó.

### Giải pháp: chuyển tool sang MCP server

MCP là chuẩn mở để ứng dụng AI kết nối với dữ liệu và công cụ bên ngoài. Ý tưởng chính: **định nghĩa và thực thi tool chuyển ra một MCP server riêng**, thường do chính nhà cung cấp dịch vụ hoặc cộng đồng bảo trì. Ứng dụng của bạn chỉ cần kết nối và dùng. Một server GitHub viết một lần, dùng được trong Claude Code, VS Code hay chatbot bạn tự viết.

### Ba vai trò: host, client, server

| Vai trò | Là gì | Ví dụ |
|---|---|---|
| Host | Ứng dụng AI người dùng tương tác | Claude Code, Claude Desktop, chatbot của bạn |
| Client | Thành phần trong host, giữ **một** kết nối tới **một** server | Mỗi server GitHub, Jira… có một client riêng |
| Server | Chương trình cung cấp khả năng cho model | MCP server cho GitHub, cho hệ thống file |

Host dùng ba server thì có ba client. Client lo giao thức; host lo gọi Claude và giao diện.

### Ba loại khả năng server cung cấp

- **Tool:** hàm mà model có thể yêu cầu chạy, ví dụ `get_pull_requests`. Model quyết định khi nào gọi.
- **Resource:** dữ liệu chỉ đọc mà ứng dụng lấy để đưa vào context, ví dụ nội dung một file. Ứng dụng quyết định khi nào lấy.
- **Prompt:** mẫu prompt viết sẵn, thường do người dùng chủ động chọn, ví dụ lệnh "tóm tắt tài liệu".

### MCP không thay thế tool use

Đây là chỗ hay nhầm. Tool use là tính năng của Claude API: model đọc danh sách tool và trả về `tool_use`. MCP không đổi gì ở phía API, nó chỉ quyết định **ai viết và ai chạy tool**. Ứng dụng vẫn lấy danh sách tool từ server, gửi cho Claude theo định dạng tool thông thường, rồi nhờ server chạy khi Claude yêu cầu.

### Hai lớp của giao thức

- **Lớp dữ liệu:** các thông điệp theo JSON-RPC 2.0, ví dụ `tools/list` để liệt kê tool và `tools/call` để gọi tool.
- **Lớp transport:** cách chuyển thông điệp. STDIO khi server là tiến trình con trên cùng máy; Streamable HTTP cho server từ xa. Logic tool không phụ thuộc transport.

## Lưu ý

- Bẫy hay gặp: "MCP thay cho tool use". Sai: Claude vẫn nhận tool qua tham số `tools`.
- Một client chỉ nối với một server.
- Server bên thứ ba là code của người khác, và đầu ra tool có thể chứa prompt injection (chèn lệnh độc hại). Chỉ dùng server đáng tin.
- Phiên bản giao thức mới nhất là `2026-07-28`: không giữ trạng thái, và đánh dấu lỗi thời (deprecated) sampling, roots, logging qua giao thức. Bài giảng ghi hình trước thay đổi này; nhóm F sẽ nói rõ.

## Tự kiểm tra

1. Lợi ích chính của MCP so với tự viết tool cho từng dịch vụ là gì?
   - A. Claude chạy tool nhanh hơn trên server của Anthropic.
   - B. Định nghĩa và thực thi tool được chuyển sang server riêng, viết một lần và dùng lại ở nhiều ứng dụng.
   - C. Không cần gửi danh sách tool cho Claude nữa.
   - D. Không cần xử lý khối `tool_use`.
2. Một host kết nối tới ba MCP server cần bao nhiêu client?
   - A. 1
   - B. 2
   - C. 3
   - D. Tuỳ transport
3. Loại khả năng nào thường do **model** quyết định khi nào dùng?
   - A. Resource
   - B. Prompt
   - C. Tool
   - D. Roots

<details>
<summary>Đáp án</summary>

1. B: MCP gom định nghĩa và thực thi tool vào server có thể dùng chung.
2. C: mỗi client giữ đúng một kết nối tới một server.
3. C: tool do model chọn gọi; resource do ứng dụng lấy, prompt do người dùng chọn.

</details>

## Nguồn

- [Introducing MCP](https://academy.claude.com/courses/building-with-the-claude-api/introducing-mcp)
- [What is the Model Context Protocol (MCP)?](https://modelcontextprotocol.io/docs/getting-started/intro)
- [Architecture overview](https://modelcontextprotocol.io/docs/learn/architecture)

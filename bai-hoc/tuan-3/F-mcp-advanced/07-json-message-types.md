# W3-F07 · Các loại thông điệp JSON trong MCP (JSON message types)

> **Khoá:** Model Context Protocol: Advanced topics · **Bài gốc:** JSON message types ([link](https://academy.claude.com/courses/model-context-protocol-advanced-topics/json-message-types)) · **Đọc:** ~5 phút

## Bạn sẽ học được gì

- Phân biệt ba loại thông điệp JSON-RPC trong MCP: request, response (result hoặc error) và notification.
- Đọc được một cặp `tools/call` thật và biết từng trường dùng để làm gì.
- Biết tìm định nghĩa chính thức của mọi loại thông điệp ở đâu.
- Nắm những gì thay đổi trong thông điệp ở giao thức `2026-07-28`.

## Nội dung chính

### Mọi thứ đều là JSON-RPC

Từ đầu module, bạn gọi `list_tools()`, `call_tool()`, `read_resource()`… Bên dưới, mỗi lời gọi là một thông điệp JSON theo chuẩn JSON-RPC 2.0, đi qua transport (kênh truyền). Hiểu các thông điệp này giúp bạn gỡ lỗi bằng tab Protocol của Inspector, và hiểu vì sao một số tính năng hỏng khi đổi transport (hai bài sau).

### Ba loại thông điệp

| Loại | Có `id`? | Cần trả lời? | Ví dụ |
|---|---|---|---|
| Request | Có | Có | `tools/call`, `tools/list`, `resources/read`, `prompts/list` |
| Response | Có, trùng `id` của request | Không | `result` khi thành công, hoặc `error` khi thất bại |
| Notification | Không | Không, bên nhận **không được** trả lời | `notifications/progress`, `notifications/message`, `notifications/tools/list_changed`, `notifications/resources/updated` |

`id` là sợi dây nối request với response. Client có thể gửi nhiều request liền nhau; khi response về, nó đọc `id` để biết response thuộc request nào. Notification không có `id` vì không ai chờ nó.

### Một cặp `tools/call` thật

Client gọi tool `add` với `a=5`, `b=3`. Ở giao thức `2026-07-28`, mỗi request tự mang thông tin phiên bản và khả năng của client trong `_meta`:

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "add",
    "arguments": {"a": 5, "b": 3},
    "_meta": {
      "io.modelcontextprotocol/protocolVersion": "2026-07-28",
      "io.modelcontextprotocol/clientCapabilities": {}
    }
  }
}
```

Server trả kết quả với cùng `id`:

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "resultType": "complete",
    "content": [{"type": "text", "text": "8"}],
    "isError": false
  }
}
```

Để ý hai kiểu thất bại khác nhau, liên hệ với bài [W3-B7-04](../B7-mcp/04-defining-tools-with-mcp.md):

- Tool chạy nhưng lỗi (không tìm thấy tài liệu): vẫn là `result`, với `isError: true`. Model đọc được.
- Request sai ở tầng giao thức (tool không tồn tại, thiếu tham số bắt buộc): là `error` với mã số như `-32602`. Ứng dụng nhận, model không thấy.

### Thông điệp theo chiều gửi

MCP là giao thức hai chiều. Client gửi request (gọi tool, đọc resource) và có thể gửi notification. Server trả response và gửi notification (tiến độ, log, danh sách tool thay đổi). Ở các phiên bản trước, server còn có thể gửi **request** ngược về client, ví dụ `sampling/createMessage` hay `roots/list`.

Chiều gửi quyết định transport nào phù hợp. STDIO cho cả hai bên gửi bất cứ lúc nào. HTTP thì client gửi dễ, còn server muốn chủ động gửi tới client thì khó. Đây là chủ đề của W3-F08 đến W3-F10.

### Định nghĩa chính thức ở đâu

Mọi loại thông điệp được định nghĩa trong repo đặc tả MCP trên GitHub, file `schema.ts` của từng phiên bản (kèm bản `schema.json`). Schema viết bằng TypeScript chỉ để mô tả cấu trúc dữ liệu cho dễ đọc; bạn không cần dùng TypeScript để viết server.

### Thay đổi ở giao thức `2026-07-28`

Bài giảng mô tả giao thức trước bản này. Các điểm khác cần nhớ:

- Bỏ cặp `initialize` / `notifications/initialized`. Mỗi request tự khai báo phiên bản và khả năng trong `_meta`; thêm `server/discover` để client hỏi server hỗ trợ gì.
- Mọi `result` phải có `resultType`: `"complete"` hoặc `"input_required"`.
- Server không còn gửi request độc lập về client. Khi cần thêm thông tin, server trả `result` với `resultType: "input_required"` kèm `inputRequests`; client gửi lại request gốc kèm `inputResponses`.
- `ping` và `logging/setLevel` bị gỡ.

## Lưu ý

- Bẫy hay gặp: "notification cũng có `id` để theo dõi". Sai. Có `id` thì là request.
- `isError: true` trong `result` khác với `error`. Một bên là kết quả tool cho model đọc, một bên là lỗi giao thức.
- Bài giảng ghi chú rằng khoá dùng SDK Python bản 1, nơi server vẫn gửi request ngược về client như mô tả.

## Tự kiểm tra

1. Thông điệp nào **không** có trường `id`?
   - A. `tools/call`
   - B. Response thành công
   - C. `notifications/progress`
   - D. `resources/read`
2. Client gọi tool tên `sub` nhưng server không có tool đó. Server nên trả gì?
   - A. `result` với `isError: true`
   - B. `error` với mã lỗi JSON-RPC
   - C. Một notification
   - D. Không trả gì
3. Ở giao thức `2026-07-28`, phát biểu nào đúng?
   - A. Client phải gửi `initialize` trước mọi request.
   - B. Mọi `result` có `resultType`, và mỗi request tự mang phiên bản giao thức trong `_meta`.
   - C. Server gửi `sampling/createMessage` như một request độc lập.
   - D. `ping` là request bắt buộc định kỳ.

<details>
<summary>Đáp án</summary>

1. C: notification không có `id` và không được trả lời.
2. B: tool không tồn tại là lỗi tầng giao thức, trả `error`.
3. B: giao thức mới bỏ bắt tay, mỗi request tự đủ thông tin, và `result` bắt buộc có `resultType`.

</details>

## Nguồn

- [JSON message types](https://academy.claude.com/courses/model-context-protocol-advanced-topics/json-message-types)
- [Đặc tả MCP: Base protocol](https://modelcontextprotocol.io/specification/2026-07-28/basic)
- [Đặc tả MCP: Changelog 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/changelog)
- [MCP schema (GitHub)](https://github.com/modelcontextprotocol/modelcontextprotocol/tree/main/schema)

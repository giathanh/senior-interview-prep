# W3-F10 · Streamable HTTP chi tiết (StreamableHTTP in depth)

> **Khoá:** Model Context Protocol: Advanced topics · **Bài gốc:** StreamableHTTP in depth ([link](https://academy.claude.com/courses/model-context-protocol-advanced-topics/streamablehttp-in-depth)) · **Đọc:** ~5 phút

## Bạn sẽ học được gì

- Hiểu cách Streamable HTTP dùng SSE để server gửi được thông điệp về client.
- Mô tả mô hình cũ trong bài giảng: session ID và hai kết nối SSE.
- Mô tả mô hình mới của giao thức `2026-07-28`: mỗi request một POST, một luồng phản hồi.
- Biết thông báo nào đi trên luồng nào, để gỡ lỗi khi thông báo "biến mất".

## Nội dung chính

### SSE: cách vượt giới hạn của HTTP

Server không tự gọi tới client được ([W3-F09](09-the-streamablehttp-transport.md)). SSE (server-sent events) lách bằng cách: client mở một request HTTP, server trả `Content-Type: text/event-stream` và **không đóng** phản hồi, rồi ghi từng sự kiện `data:` chứa một thông điệp JSON-RPC bất cứ lúc nào.

### Mô hình cũ (bài giảng, giao thức trước `2026-07-28`)

1. Client POST request `initialize`. Server trả kết quả kèm header `mcp-session-id`.
2. Client POST notification `initialized`, kèm session ID. Từ đây **mọi request phải mang session ID**.
3. Client gửi **GET** tới endpoint MCP với session ID. Server mở một luồng SSE dài hạn, gọi là kết nối chính. Server dùng nó để gửi request ngược (sampling, roots) và một số thông báo, bất cứ lúc nào.
4. Mỗi lần gọi tool, client POST `tools/call`. Server trả phản hồi là một luồng SSE riêng cho lần gọi đó, chở thông báo liên quan rồi kết quả, xong thì đóng.

Theo bài giảng, tiến độ đi trên kết nối chính, còn log và kết quả tool đi trên kết nối riêng. Thiếu thông báo có thể do kết nối chính bị proxy cắt.

Session nằm trong bộ nhớ một instance server và kết nối GET phải sống suốt phiên; bài [W3-F11](11-state-and-the-streamablehttp-transport.md) sẽ thấy chúng gây khó khi scale.

### Mô hình mới (giao thức `2026-07-28`)

Đặc tả mới bỏ session và bỏ kết nối GET. Mỗi request đứng độc lập:

```text
POST /mcp
Accept: application/json, text/event-stream
Content-Type: application/json
MCP-Protocol-Version: 2026-07-28
Mcp-Method: tools/call
Mcp-Name: research

{"jsonrpc":"2.0","id":7,"method":"tools/call","params":{"name":"research", ...}}
```

Server chọn một trong hai cách trả lời:

- `Content-Type: application/json`: trả ngay một kết quả.
- `Content-Type: text/event-stream`: gửi các thông báo **của chính request này** (tiến độ, log) rồi gửi kết quả cuối và đóng luồng.

```text
HTTP/1.1 200 OK
Content-Type: text/event-stream

data: {"jsonrpc":"2.0","method":"notifications/progress","params":{"progressToken":"p7","progress":1,"total":3}}

data: {"jsonrpc":"2.0","method":"notifications/progress","params":{"progressToken":"p7","progress":2,"total":3}}

data: {"jsonrpc":"2.0","id":7,"result":{"resultType":"complete","content":[...]}}
```

Các quy tắc khác:

| Chủ đề | Mô hình cũ | `2026-07-28` |
|---|---|---|
| Bắt tay, session | `initialize`, header `mcp-session-id` | Không có |
| GET tới endpoint | Mở luồng SSE chính | Không mở luồng; server có thể trả `405` |
| Server cần client trả lời | Gửi request trên luồng chính | Trả `InputRequiredResult`, client gửi lại request |
| Thông báo thay đổi (tool, resource) | Trên luồng chính | Client mở luồng bằng POST `subscriptions/listen` |
| Huỷ request | `notifications/cancelled` | Đóng luồng phản hồi của request đó |
| Nối lại luồng bị đứt | `Last-Event-ID` | Không hỗ trợ; client gửi lại request với `id` mới |

Mọi thông báo gắn với một request đi cùng luồng phản hồi của request đó.

### Gỡ lỗi khi thông báo biến mất

- Proxy hay CDN gom bộ đệm làm SSE tới một cục ở cuối. Đặc tả khuyên server gửi header `X-Accel-Buffering: no`.
- Server bật `json_response=True` thì không còn luồng SSE để chở thông báo.
- Client phải gửi `Accept` liệt kê cả `application/json` lẫn `text/event-stream`; thiếu là sai đặc tả.

## Lưu ý

- Bài giảng mô tả mô hình session và hai kết nối SSE của giao thức cũ, chạy với SDK Python bản 1; bài gốc tự ghi chú rằng `2026-07-28` đã bỏ bắt tay và session ID.
- Câu bẫy: "session ID phải gửi kèm mọi request sau khi khởi tạo". Đúng với giao thức cũ; ở `2026-07-28`, server bỏ qua `Mcp-Session-Id` và không tạo session.
- Mất kết nối giữa chừng ở giao thức mới nghĩa là request đó mất; client phải gửi lại. Tool có tác dụng phụ (ghi dữ liệu) nên thiết kế an toàn khi chạy lại.

## Tự kiểm tra

1. SSE giúp server gửi thông điệp về client bằng cách nào?
   - A. Server mở kết nối mới tới địa chỉ IP của client.
   - B. Server giữ phản hồi HTTP mở và ghi từng sự kiện xuống.
   - C. Client hỏi server mỗi giây một lần.
   - D. Server gửi email.
2. Trong mô hình cũ của bài giảng, client mở luồng SSE chính bằng cách nào?
   - A. POST `tools/call`
   - B. GET tới endpoint MCP kèm `mcp-session-id`
   - C. Gửi `notifications/progress`
   - D. Mở WebSocket
3. Ở giao thức `2026-07-28`, thông báo tiến độ của một lần gọi tool đi đâu?
   - A. Trên luồng GET dài hạn
   - B. Trên luồng `subscriptions/listen`
   - C. Trên luồng phản hồi SSE của chính POST `tools/call` đó, trước kết quả cuối
   - D. Trong header HTTP

<details>
<summary>Đáp án</summary>

1. B: SSE là phản hồi HTTP không đóng, server đẩy sự kiện theo thời gian.
2. B: sau khi có session ID, GET mở kết nối chính cho thông điệp từ server.
3. C: thông báo gắn với request nào đi trên luồng phản hồi của request đó.

</details>

## Nguồn

- [StreamableHTTP in depth](https://academy.claude.com/courses/model-context-protocol-advanced-topics/streamablehttp-in-depth)
- [Đặc tả MCP: Streamable HTTP](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http)
- [Đặc tả MCP: Changelog 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/changelog)

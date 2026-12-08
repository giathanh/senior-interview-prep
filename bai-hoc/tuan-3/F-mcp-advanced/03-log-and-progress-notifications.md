# W3-F03 · Thông báo log và tiến độ (Log and progress notifications)

> **Khoá:** Model Context Protocol: Advanced topics · **Bài gốc:** Log and progress notifications ([link](https://academy.claude.com/courses/model-context-protocol-advanced-topics/log-and-progress-notifications)) · **Đọc:** ~5 phút

## Bạn sẽ học được gì

- Giải thích vì sao tool chạy lâu cần gửi thông báo trong lúc chạy.
- Phân biệt thông báo tiến độ (progress) và thông báo log, cùng cấu trúc thông điệp của chúng.
- Chọn cách hiển thị phù hợp với từng loại ứng dụng client.
- Biết thông báo nào còn được khuyến nghị và thông báo nào đã deprecated ở giao thức `2026-07-28`.

## Nội dung chính

### Vấn đề: tool chạy lâu trông như bị treo

Tool `research` có thể mất 30 giây. Nếu suốt thời gian đó client không nhận được gì, người dùng tưởng nó bị treo và bấm huỷ.

MCP giải quyết bằng **notification** (thông báo): thông điệp JSON-RPC một chiều, không có `id`, không cần phản hồi. Server gửi chúng **trong lúc** tool còn đang chạy, trước khi kết quả cuối cùng về.

### Hai loại thông báo

| | Progress (tiến độ) | Log |
|---|---|---|
| Phương thức | `notifications/progress` | `notifications/message` |
| Nội dung | `progress`, `total` (tuỳ chọn), `message` (tuỳ chọn) | `level` (debug, info, warning, error…), `logger`, `data` |
| Client yêu cầu bằng cách | Gửi `progressToken` trong `_meta` của request | Gửi mức log muốn nhận trong `_meta` của request |
| Trạng thái ở `2026-07-28` | Vẫn là tính năng hiện hành | Deprecated |

Một thông báo tiến độ trông như sau:

```json
{
  "jsonrpc": "2.0",
  "method": "notifications/progress",
  "params": {"progressToken": "abc123", "progress": 50, "total": 100, "message": "Đã đọc 5/10 nguồn"}
}
```

`progressToken` nối thông báo với đúng request đã yêu cầu nó. Quy tắc của đặc tả: `progress` phải **tăng dần** sau mỗi lần gửi, kể cả khi không biết `total`; và server ngừng gửi khi request đã xong.

### Thông báo là tuỳ chọn, cách hiển thị do client quyết định

Server chỉ gửi dữ liệu. Client tự chọn có hiện hay không và hiện thế nào:

- **Ứng dụng dòng lệnh:** in một dòng cho mỗi thông báo, hoặc vẽ thanh tiến độ bằng ký tự.
- **Ứng dụng web:** đẩy thông báo từ backend xuống trình duyệt qua WebSocket, SSE (server-sent events) hoặc polling, rồi cập nhật thanh tiến độ.
- **Ứng dụng desktop:** cập nhật thanh tiến độ và vùng trạng thái của giao diện.

Client không xử lý thông báo thì tool vẫn chạy và trả kết quả bình thường. Đó là lý do bài giảng gọi phần này là "tuỳ chọn nhưng nên có".

### Log qua giao thức đã deprecated

Đặc tả `2026-07-28` đánh dấu tính năng logging qua giao thức là deprecated (cùng sampling và roots). Request `logging/setLevel` bị gỡ hẳn; mức log giờ do từng request tự khai báo trong `_meta` (`io.modelcontextprotocol/logLevel`), và server không được gửi `notifications/message` cho request không khai báo.

Khuyến nghị thay thế:

- Server STDIO: ghi log ra **stderr** bằng module `logging` chuẩn.
- Cần quan sát có cấu trúc (thời gian, lỗi của từng request): dùng **OpenTelemetry**. SDK Python bản 2 đã tự phát trace cho mọi thông điệp.

Điểm quan trọng nhất: **log không bao giờ tới được model**. Log dành cho người vận hành server. Muốn Claude đọc được thông tin gì thì đưa vào kết quả tool.

Còn progress vẫn là tính năng hiện hành. Ở `2026-07-28`, thông báo tiến độ đi trên luồng phản hồi của chính request mà nó gắn với.

## Lưu ý

- Bài giảng dùng SDK Python bản 1 với `context.info(...)` để gửi log qua giao thức. Ở SDK bản 2, `ctx.info`, `ctx.debug`, `ctx.log`… đã deprecated; tài liệu khuyên dùng `logging.getLogger(__name__)`.
- Câu bẫy: "notification cần client phản hồi để server biết đã nhận". Sai: notification không có `id`, không có phản hồi.
- Đừng bịa `total` để thanh tiến độ đẹp hơn. Không biết tổng thì bỏ trống; client vẫn hiện được "đang chạy".
- Đặc tả khuyên cả hai bên giới hạn tần suất thông báo để tránh làm ngập kết nối.

## Tự kiểm tra

1. Đặc điểm nào đúng với notification trong MCP?
   - A. Có `id` và bắt buộc phản hồi.
   - B. Thông điệp một chiều, không có `id`, không cần phản hồi.
   - C. Chỉ client được gửi.
   - D. Chỉ gửi được sau khi tool trả kết quả.
2. Server gửi ba thông báo tiến độ với `progress` lần lượt là 10, 30, 20. Vi phạm quy tắc nào?
   - A. Thiếu `total`.
   - B. `progress` phải tăng dần sau mỗi lần gửi.
   - C. Không được gửi quá hai thông báo.
   - D. Không vi phạm gì.
3. Theo đặc tả `2026-07-28`, server STDIO nên ghi log vận hành thế nào?
   - A. Gửi `notifications/message` cho mọi request.
   - B. In ra stdout bằng `print()`.
   - C. Ghi ra stderr, hoặc dùng OpenTelemetry khi cần quan sát có cấu trúc.
   - D. Đưa log vào kết quả tool để Claude đọc.

<details>
<summary>Đáp án</summary>

1. B: notification là JSON-RPC không có `id`, bên nhận không phản hồi.
2. B: đặc tả yêu cầu `progress` tăng sau mỗi thông báo.
3. C: logging qua giao thức đã deprecated; stdout dành cho JSON-RPC.

</details>

## Nguồn

- [Log and progress notifications](https://academy.claude.com/courses/model-context-protocol-advanced-topics/log-and-progress-notifications)
- [Đặc tả MCP: Progress](https://modelcontextprotocol.io/specification/2026-07-28/basic/utilities/progress)
- [Đặc tả MCP: Logging](https://modelcontextprotocol.io/specification/2026-07-28/server/utilities/logging)

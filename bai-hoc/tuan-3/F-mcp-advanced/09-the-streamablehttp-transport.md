# W3-F09 · Transport Streamable HTTP (The StreamableHTTP transport)

> **Khoá:** Model Context Protocol: Advanced topics · **Bài gốc:** The StreamableHTTP transport ([link](https://academy.claude.com/courses/model-context-protocol-advanced-topics/the-streamablehttp-transport)) · **Đọc:** ~5 phút

## Bạn sẽ học được gì

- Giải thích vì sao cần Streamable HTTP và giới hạn cốt lõi của HTTP: server khó gọi ngược client.
- Biết hai thiết lập `stateless_http` và `json_response` làm mất những tính năng gì.
- Chạy một MCP server qua HTTP bằng SDK Python bản 2 và kết nối tới nó.

## Nội dung chính

### Vì sao cần HTTP

STDIO ([W3-F08](08-the-stdio-transport.md)) chỉ chạy khi client và server cùng máy. Server công khai cho nhiều người dùng phải nằm trên Internet, có một URL như `https://mcp.example.com/mcp`. Streamable HTTP là transport cho trường hợp đó.

### Giới hạn cốt lõi của HTTP

Client gửi request tới URL của server thì dễ. Chiều ngược lại thì khó: client (laptop sau router, trình duyệt) không có URL công khai, nên server không tự mở kết nối tới client được. Trong khi MCP có những thông điệp đi chiều server → client:

- **Request từ server** (giao thức cũ): `sampling/createMessage`, `roots/list`.
- **Notification từ server:** tiến độ (`notifications/progress`), log (`notifications/message`).

Streamable HTTP giải quyết bằng cách cho server **trả response dạng luồng** SSE (server-sent events): thay vì trả một khối JSON rồi đóng, server giữ kết nối mở và đẩy từng sự kiện xuống. Chi tiết ở bài [W3-F10](10-streamablehttp-in-depth.md).

### Hai thiết lập dễ làm hỏng tính năng

Bài giảng (SDK Python bản 1) nêu hai thiết lập, mặc định đều là `False`:

| Thiết lập | Khi bật `True` | Mất gì |
|---|---|---|
| `stateless_http` | Không tạo session, không có kênh server → client | Sampling, roots, thông báo tiến độ, đăng ký cập nhật resource |
| `json_response` | Phản hồi POST là JSON thuần, không phải luồng SSE | Mọi thông báo trung gian; client chỉ nhận kết quả cuối |

Server chạy tốt qua STDIO nhưng lên HTTP thì mất tiến độ, mất log, sampling lỗi: kiểm tra hai thiết lập này trước. Bài [W3-F11](11-state-and-the-streamablehttp-transport.md) bàn khi nào nên bật chúng.

### Streamable HTTP ở giao thức `2026-07-28`

Đặc tả mới làm transport này đơn giản hơn nhiều:

- **Một endpoint, mọi thông điệp là POST.** Mỗi request là một POST riêng. Client phải gửi `Accept: application/json, text/event-stream`.
- Server trả `application/json`, hoặc `text/event-stream` khi muốn gửi thông báo tiến độ, log của **chính request đó** trước kết quả cuối.
- **GET không còn mở luồng riêng**; server chỉ hỗ trợ bản mới nên trả `405`. Muốn nhận thông báo thay đổi (danh sách tool, resource), client mở luồng bằng request `subscriptions/listen`.
- **Không có session**, không có `Mcp-Session-Id`, không bắt tay.
- Mỗi POST mang header `MCP-Protocol-Version`, `Mcp-Method`, và với `tools/call`, `resources/read`, `prompts/get` thêm `Mcp-Name`. Nhờ đó load balancer, gateway định tuyến được mà không cần đọc body. Server kiểm tra header khớp với body, lệch thì trả lỗi.
- Bảo mật: server phải kiểm tra header `Origin` (sai thì trả `403`), nên bind vào `127.0.0.1` khi chạy cục bộ, và nên xác thực người gọi.

Theo tài liệu SDK Python bản 2, `stateless_http` giờ chỉ ảnh hưởng client dùng giao thức cũ: request theo `2026-07-28` vốn đã không có session.

### Triển khai thật cần thêm gì

Mặc định, ứng dụng HTTP của SDK bản 2 chỉ chấp nhận request gửi tới `localhost`, để chống tấn công DNS rebinding. Lên tên miền thật mà không cấu hình `transport_security` với `allowed_hosts`, mọi request sẽ bị trả `421`. Đây là lỗi hay gặp nhất khi deploy lần đầu.

## Ví dụ code

Chạy server tài liệu của module B7 qua HTTP, và kết nối bằng URL.

```python
# mcp_server.py
from mcp.server import MCPServer

mcp = MCPServer("DocumentMCP")


@mcp.tool()
def read_doc_contents(doc_id: str) -> str:
    """Đọc nội dung tài liệu."""
    return f"Nội dung của {doc_id}"


if __name__ == "__main__":
    # Mặc định: host 127.0.0.1, cổng 8000, endpoint /mcp
    mcp.run(transport="streamable-http")
```

```python
# client.py
import anyio
from mcp import Client


async def main() -> None:
    # Truyền URL thay cho StdioServerParameters; phần còn lại không đổi
    async with Client("http://127.0.0.1:8000/mcp") as client:
        result = await client.call_tool("read_doc_contents", {"doc_id": "report.pdf"})
        print(result.content)


if __name__ == "__main__":
    anyio.run(main)
```

## Lưu ý

- Bài giảng dạy theo giao thức trước `2026-07-28` và SDK Python bản 1 (`FastMCP(..., stateless_http=True, json_response=True)`); bài gốc cũng tự ghi chú điều này. Ở SDK bản 2, hai thiết lập là tham số của `mcp.run(transport="streamable-http", ...)`.
- Transport HTTP+SSE cũ (hai endpoint `/sse` và `/messages`) đã deprecated. Đừng nhầm với Streamable HTTP.

## Tự kiểm tra

1. Vì sao server khó gửi thông điệp tới client qua HTTP thông thường?
   - A. HTTP không hỗ trợ JSON.
   - B. Client thường không có URL công khai để server mở kết nối tới.
   - C. Server không biết `id` của client.
   - D. HTTP chỉ cho phép GET.
2. Server qua HTTP bật `json_response=True`. Người dùng sẽ thấy gì?
   - A. Tool không chạy.
   - B. Không còn thông báo tiến độ trung gian, chỉ nhận kết quả cuối.
   - C. Server từ chối mọi request.
   - D. Kết quả trả về dạng XML.
3. Ở giao thức `2026-07-28`, header nào giúp load balancer biết request gọi tool gì mà không cần đọc body?
   - A. `Mcp-Session-Id`
   - B. `Last-Event-ID`
   - C. `Mcp-Method` và `Mcp-Name`
   - D. `X-Tool-Call`

<details>
<summary>Đáp án</summary>

1. B: HTTP do client khởi tạo; server không có địa chỉ để gọi ngược.
2. B: phản hồi JSON thuần không chở được thông báo trung gian.
3. C: hai header này phản chiếu phương thức và tên tool từ body.

</details>

## Nguồn

- [The StreamableHTTP transport](https://academy.claude.com/courses/model-context-protocol-advanced-topics/the-streamablehttp-transport)
- [Đặc tả MCP: Streamable HTTP](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http)
- [MCP Python SDK: Deploy & scale](https://py.sdk.modelcontextprotocol.io/run/deploy/)

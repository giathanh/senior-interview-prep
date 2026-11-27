# W1-A09 · Giao thức kết nối MCP

> **Khoá:** Claude Platform 101 · **Bài gốc:** MCP ([link](https://academy.claude.com/courses/claude-platform-101)) · **Đọc:** ~4 phút

## Bạn sẽ học được gì

- Hiểu bài toán mà MCP giải quyết và vai trò của host, client, server.
- Phân biệt ba loại năng lực của MCP server và hai kênh truyền phổ biến.
- Biết cách kết nối remote MCP server trực tiếp từ Messages API qua MCP connector.

## Nội dung chính

**MCP (Model Context Protocol)** là chuẩn mở giúp kết nối ứng dụng AI với nguồn dữ liệu và công cụ bên ngoài. Trước khi có MCP, nếu bạn có M ứng dụng AI và N dịch vụ (GitHub, Jira, Slack, cơ sở dữ liệu), bạn phải viết tới M × N bộ tích hợp riêng. Với MCP, mỗi dịch vụ chỉ cần xây một **server** chuẩn, và mọi ứng dụng hỗ trợ MCP đều dùng được ngay.

### Kiến trúc Host – Client – Server và năng lực

Kiến trúc MCP gồm ba vai trò rõ ràng:
- **Host:** ứng dụng AI tương tác với người dùng (như Claude Code, Claude Desktop hoặc ứng dụng của bạn).
- **Client:** thành phần nằm trong host, duy trì kết nối 1-1 với một server.
- **Server:** dịch vụ cung cấp ngữ cảnh và công cụ cho model, giao tiếp qua **transport (kênh truyền)** dạng **STDIO** (tiến trình cục bộ) hoặc **HTTP** (Streamable HTTP / SSE cho server từ xa).

Một MCP server có thể cung cấp ba loại năng lực chính:

| Năng lực | Mục đích | Ví dụ |
|---|---|---|
| **Tools** | Hành động model gọi để truy vấn hoặc thay đổi dữ liệu | Tạo issue trên Jira, truy vấn SQL |
| **Resource** | Dữ liệu chỉ đọc mà server chia sẻ cho ngữ cảnh | Tài liệu nội bộ, log hệ thống, schema DB |
| **Prompts** | Mẫu prompt (nội dung gửi cho model) dựng sẵn | Quy trình review PR theo chuẩn nhóm |

### Dùng MCP connector trong Messages API

Thay vì tự triển khai MCP client trong ứng dụng, Messages API cung cấp **MCP connector** để nối thẳng tới các MCP server từ xa qua HTTP. Bạn khai báo hai phần:
1. Mảng `mcp_servers`: địa chỉ URL, tên định danh `name` và token xác thực OAuth (`authorization_token`) nếu cần.
2. Phần tử `{"type": "mcp_toolset", "mcp_server_name": "..."}` trong mảng `tools`: bật toàn bộ hoặc lọc danh sách tool cho phép/từ chối từ server đó.

Chi tiết tự xây dựng MCP server, client và sampling sẽ được học sâu ở tuần 3 (nhóm B7 và F).

## Ví dụ code

```python
import anthropic

client = anthropic.Anthropic()

# Kết nối trực tiếp tới remote MCP server qua MCP connector
response = client.beta.messages.create(
    model="claude-opus-5-5",
    max_tokens=1024,
    messages=[{"role": "user", "content": "Liệt kê các công cụ đang có sẵn."}],
    mcp_servers=[
        {
            "type": "url",
            "url": "https://example-server.modelcontextprotocol.io/sse",
            "name": "example-mcp",
            "authorization_token": "YOUR_OAUTH_TOKEN",
        }
    ],
    tools=[
        {
            "type": "mcp_toolset",
            "mcp_server_name": "example-mcp",
        }
    ],
    betas=["mcp-client-2025-11-20"],
)

for block in response.content:
    if block.type == "text":
        print(block.text)
```

## Lưu ý

- **Giới hạn của MCP connector:** hiện chỉ hỗ trợ **tool calls** (chưa hỗ trợ `resource` hay `prompts` của chuẩn MCP) và chỉ nối được tới server công khai qua HTTP (Streamable HTTP hoặc SSE), không nối trực tiếp được server chạy STDIO cục bộ.
- **Chi phí và bảo mật:** mọi tool mở từ MCP server đều chiếm token (đơn vị văn bản tính phí) và mở quyền hành động cho model; hãy dùng danh sách cho phép (allowlist) hoặc từ chối (denylist) trong `mcp_toolset` khi server có nhiều tool nhạy cảm.
- **API hiện hành:** bản beta cũ `mcp-client-2025-04-04` đã bị đánh dấu lỗi thời (deprecated). Hãy dùng cấu trúc `mcp_servers` đi kèm `mcp_toolset` trong `tools` và header beta `mcp-client-2025-11-20` (hoặc `mcp-client-2026-09-15`). Dữ liệu qua MCP connector không thuộc diện ZDR.

## Tự kiểm tra

1. Trong kiến trúc MCP, ứng dụng như Claude Code hay ứng dụng web của bạn đóng vai trò gì?
   - A. MCP server
   - B. Transport layer
   - C. Host (chứa MCP client)
   - D. Resource provider
2. Khi dùng MCP connector trực tiếp từ Messages API, giới hạn nào sau đây đúng?
   - A. Chỉ hỗ trợ server cục bộ chạy qua STDIO.
   - B. Chỉ hỗ trợ gọi tool từ remote server qua HTTP; chưa hỗ trợ resources, prompts hay STDIO cục bộ.
   - C. Không thể kết nối quá một MCP server trong mỗi request.
   - D. Không cần khai báo `mcp_toolset` trong mảng `tools`.
3. Cách khai báo MCP connector đúng theo API hiện hành là gì?
   - A. Truyền `mcp_servers` cùng `{"type": "mcp_toolset", "mcp_server_name": ...}` trong `tools` và beta `mcp-client-2025-11-20`.
   - B. Dùng beta `mcp-client-2025-04-04` và bỏ qua mảng `tools`.
   - C. Khai báo URL MCP server trong `system` prompt.
   - D. Đưa URL MCP server vào `container.skills`.

<details>
<summary>Đáp án</summary>

1. C: Host là ứng dụng AI chứa các MCP client để kết nối đến những MCP server bên ngoài.
2. B: MCP connector trên Messages API hiện chỉ hỗ trợ tool calls qua HTTP (Streamable HTTP/SSE) tới server từ xa.
3. A: Bản `mcp-client-2025-04-04` đã lỗi thời; chuẩn hiện hành dùng `mcp_servers` kết hợp `mcp_toolset` trong `tools` cùng beta `mcp-client-2025-11-20`.

</details>

## Nguồn

- [Claude Platform 101](https://academy.claude.com/courses/claude-platform-101)
- [MCP connector](https://platform.claude.com/docs/en/agents-and-tools/mcp-connector)
- [Model Context Protocol Introduction](https://modelcontextprotocol.io/docs/getting-started/intro)
- Viết dựa trên tài liệu chính thức, không xem được nội dung bài giảng.

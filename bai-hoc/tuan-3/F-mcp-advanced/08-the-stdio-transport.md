# W3-F08 · Transport STDIO (The STDIO transport)

> **Khoá:** Model Context Protocol: Advanced topics · **Bài gốc:** The STDIO transport ([link](https://academy.claude.com/courses/model-context-protocol-advanced-topics/the-stdio-transport)) · **Đọc:** ~5 phút

## Bạn sẽ học được gì

- Mô tả cách transport STDIO hoạt động: client chạy server như tiến trình con, trao đổi qua stdin/stdout.
- Nêu các quy tắc bắt buộc: một thông điệp mỗi dòng, stdout chỉ dành cho MCP, log ra stderr.
- So sánh trình tự kết nối cũ với giao thức `2026-07-28`, và biết khi nào dùng STDIO.

## Nội dung chính

### Transport là gì

Transport (kênh truyền) là cách chuyên chở các thông điệp JSON-RPC ở bài [W3-F07](07-json-message-types.md). MCP định nghĩa hai transport chuẩn: STDIO và Streamable HTTP.

### STDIO hoạt động thế nào

- **Client khởi chạy server** như một tiến trình con, ví dụ chạy lệnh `uv run mcp_server.py`. Đây là lý do client cần `StdioServerParameters(command=..., args=...)`.
- Client ghi thông điệp vào **stdin** của server. Server ghi thông điệp vào **stdout**.
- Mỗi thông điệp là một dòng JSON mã hoá UTF-8, kết thúc bằng ký tự xuống dòng, và **không được** chứa xuống dòng bên trong.
- Server **không được** ghi gì khác MCP ra stdout. Log ghi ra **stderr**; client không nên coi có chữ trên stderr là lỗi.

Đây là lý do của quy tắc "không `print()` trong server STDIO" từ bài [W3-B7-03](../B7-mcp/03-project-setup.md): một dòng chữ lạ trên stdout là một thông điệp JSON hỏng.

Mẹo: chạy thẳng `uv run mcp_server.py` trong terminal, dán một dòng JSON-RPC vào và đọc phản hồi.

### Trình tự kết nối: cũ và mới

Bài giảng (theo giao thức trước `2026-07-28`, SDK Python bản 1) mô tả bước bắt tay ba thông điệp trước khi làm bất cứ gì:

1. Client gửi request `initialize` (phiên bản, khả năng của client).
2. Server trả kết quả với khả năng của server.
3. Client gửi notification `notifications/initialized`.

Sau đó mới được gọi tool. Với STDIO kiểu cũ, cả hai bên gửi bất cứ lúc nào, kể cả **server gửi request** về client (ví dụ `sampling/createMessage`).

Ở giao thức `2026-07-28`:

- **Không còn bắt tay.** Mỗi request tự mang phiên bản và khả năng của client trong `_meta`. Client có thể gọi `server/discover` để hỏi server hỗ trợ gì.
- **Server không được gửi request JSON-RPC trên stdout.** Khi cần client cung cấp thêm (sampling, roots, elicitation), server trả `InputRequiredResult` và client gửi lại request.
- Một tiến trình STDIO **không phải là một phiên (session)**: server không được dựa vào các request trước đó trên cùng kết nối.
- Muốn huỷ request đang chạy, client gửi `notifications/cancelled` kèm `id` của request đó.

Với server cũ, client thử `server/discover` trước; nhận lỗi lạ hoặc hết thời gian chờ thì quay về bắt tay `initialize`.

### Tắt và khởi động lại

- Tắt: client đóng stdin của server, chờ một lúc, rồi mới gửi SIGTERM và cuối cùng SIGKILL. Server nên tự thoát khi đọc được EOF trên stdin.
- Server sập: client nên khởi động lại. Các request đang chạy bị mất và phải gửi lại.

### Khi nào dùng STDIO

| Hợp | Không hợp |
|---|---|
| Phát triển và thử nghiệm | Client và server ở hai máy khác nhau |
| Tool chạy cục bộ: đọc file, chạy lệnh trên máy người dùng | Server công khai cho nhiều người dùng |
| Claude Code, Claude Desktop chạy server cục bộ | Cần scale nhiều instance |

## Ví dụ code

Gửi một thông điệp JSON-RPC thô qua STDIO, không dùng SDK, để thấy transport chỉ là "ghi dòng vào stdin, đọc dòng từ stdout".

```python
import json
import subprocess

# Client khởi chạy server như tiến trình con
proc = subprocess.Popen(
    ["uv", "run", "mcp_server.py"],
    stdin=subprocess.PIPE,
    stdout=subprocess.PIPE,
    stderr=None,  # để log của server hiện ra terminal
    text=True,
)

request = {
    "jsonrpc": "2.0",
    "id": 1,
    "method": "tools/list",
    "params": {
        "_meta": {
            "io.modelcontextprotocol/protocolVersion": "2026-07-28",
            "io.modelcontextprotocol/clientCapabilities": {},
        }
    },
}

# Một thông điệp = một dòng JSON, không có xuống dòng bên trong
proc.stdin.write(json.dumps(request) + "\n")
proc.stdin.flush()

response = json.loads(proc.stdout.readline())
print([tool["name"] for tool in response["result"]["tools"]])

proc.stdin.close()  # đóng stdin: tín hiệu để server tự thoát
proc.wait(timeout=5)
```

## Lưu ý

- Bài giảng mô tả bắt tay `initialize` vì dùng SDK Python bản 1 và giao thức cũ; bài gốc cũng tự ghi chú điều này. Đặc tả `2026-07-28` đã bỏ bước bắt tay.
- Câu bẫy: "server STDIO được ghi debug ra stdout nếu có tiền tố đặc biệt". Sai: stdout chỉ chứa thông điệp MCP.
- Đừng dùng `json.dumps(..., indent=...)` khi ghi ra transport: nó chèn xuống dòng vào giữa thông điệp.

## Tự kiểm tra

1. Trong transport STDIO, ai khởi chạy tiến trình server?
   - A. Server tự chạy như dịch vụ nền
   - B. Client
   - C. Claude
   - D. Hệ điều hành theo lịch
2. Server cần ghi log gỡ lỗi. Ghi vào đâu?
   - A. stdout, cùng thông điệp JSON-RPC
   - B. stderr
   - C. stdin
   - D. Gửi trong kết quả tool
3. Ở giao thức `2026-07-28`, phát biểu nào đúng về STDIO?
   - A. Client phải gửi `initialize` rồi `notifications/initialized` trước mọi thứ.
   - B. Server được gửi `roots/list` trên stdout bất cứ lúc nào.
   - C. Không còn bắt tay; server không gửi request trên stdout mà dùng `InputRequiredResult`.
   - D. Mỗi tiến trình STDIO là một session giữ trạng thái.

<details>
<summary>Đáp án</summary>

1. B: client chạy server như tiến trình con và nắm stdin/stdout của nó.
2. B: stdout dành riêng cho MCP; log ra stderr.
3. C: giao thức mới không giữ trạng thái, bỏ bắt tay và bỏ request từ server.

</details>

## Nguồn

- [The STDIO transport](https://academy.claude.com/courses/model-context-protocol-advanced-topics/the-stdio-transport)
- [Đặc tả MCP: Transports](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports)
- [Đặc tả MCP: stdio](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/stdio)

# W3-B7-02 · MCP client và luồng xử lý một câu hỏi (MCP clients)

> **Khoá:** Building with the Claude API · **Bài gốc:** MCP clients ([link](https://academy.claude.com/courses/building-with-the-claude-api/mcp-clients)) · **Đọc:** ~5 phút

## Bạn sẽ học được gì

- Mô tả được vai trò của MCP client: cầu nối giữa ứng dụng và MCP server.
- Kể đúng thứ tự các bước từ lúc người dùng hỏi đến lúc Claude trả lời khi có MCP.
- Nhận ra hai cặp thông điệp cốt lõi: liệt kê tool và gọi tool.

## Nội dung chính

### Client làm gì

MCP client là phần code trong ứng dụng của bạn (host) chịu trách nhiệm nói chuyện với một MCP server. Nó lo các chi tiết giao thức: đóng gói yêu cầu theo JSON-RPC, gửi qua transport (kênh truyền), nhận và giải mã phản hồi. Phần còn lại của ứng dụng chỉ gọi các hàm như "liệt kê tool" hay "gọi tool".

Client không phụ thuộc transport. Cách phổ biến nhất khi học là chạy server như tiến trình con trên cùng máy và trao đổi qua STDIO (stdin/stdout). Server từ xa thì dùng Streamable HTTP. Code gọi `list_tools()` hay `call_tool()` giống nhau ở cả hai trường hợp.

### Hai cặp thông điệp cốt lõi

| Thông điệp | Phương thức JSON-RPC | Khi nào dùng |
|---|---|---|
| ListToolsRequest → ListToolsResult | `tools/list` | Hỏi server có những tool nào, kèm mô tả và input schema |
| CallToolRequest → CallToolResult | `tools/call` | Yêu cầu server chạy một tool với tham số cụ thể |

Resource và prompt có các cặp tương tự (`resources/read`, `prompts/get`…), gặp ở các bài sau.

### Luồng đầy đủ của một câu hỏi

Lấy ví dụ người dùng hỏi: "Repo của tôi có những pull request nào đang mở?"

1. Người dùng gửi câu hỏi tới ứng dụng.
2. Ứng dụng cần biết có tool nào để đưa cho Claude, nên nhờ client gửi `tools/list` tới server.
3. Server trả về danh sách tool, ví dụ `list_pull_requests`.
4. Ứng dụng gửi câu hỏi và danh sách tool (đã chuyển sang định dạng `tools` của Claude API) tới Claude.
5. Claude quyết định cần dùng tool, trả về khối `tool_use` với tham số.
6. Ứng dụng nhờ client gửi `tools/call` tới server.
7. Server thực thi: gọi GitHub API, nhận dữ liệu, trả `CallToolResult` về client.
8. Ứng dụng gửi kết quả cho Claude dưới dạng `tool_result`; Claude viết câu trả lời cuối cùng cho người dùng.

Để ý: Claude **không bao giờ nói chuyện trực tiếp với MCP server**. Mọi thứ đi qua ứng dụng của bạn. Claude chỉ thấy tool như mọi tool khác; ứng dụng mới là bên biết tool đó do MCP server nào cung cấp.

### Vì sao luồng này quan trọng

Hiểu luồng giúp bạn đặt lỗi đúng chỗ khi gỡ rối:

- Claude không gọi tool → xem bước 2–4: danh sách tool có tới Claude không, mô tả có rõ không.
- Claude gọi tool nhưng kết quả sai → xem bước 6–7: tham số và code phía server.
- Câu trả lời cuối bỏ qua dữ liệu → xem bước 8: `tool_result` có đúng `tool_use_id` không.

## Ví dụ code

Phần chuyển đổi ở bước 2–4, dùng MCP Python SDK bản 2 và SDK `anthropic`. Bài W3-B7-06 sẽ cài đặt client đầy đủ.

```python
import anyio
import anthropic
from mcp import Client, StdioServerParameters

# Chạy server như tiến trình con, giao tiếp qua STDIO
SERVER = StdioServerParameters(command="uv", args=["run", "mcp_server.py"])


async def ask(question: str) -> None:
    async with Client(SERVER) as mcp_client:
        # Bước 2–3: hỏi server có tool nào
        listed = await mcp_client.list_tools()

        # Bước 4: chuyển sang định dạng tool của Claude API
        tools = [
            {
                "name": t.name,
                "description": t.description or "",
                "input_schema": t.input_schema,
            }
            for t in listed.tools
        ]

        claude = anthropic.Anthropic()
        response = claude.messages.create(
            model="claude-opus-5-5",
            max_tokens=1024,
            tools=tools,
            messages=[{"role": "user", "content": question}],
        )

        # Bước 5–6: Claude yêu cầu tool, client nhờ server chạy
        for block in response.content:
            if block.type == "tool_use":
                result = await mcp_client.call_tool(block.name, block.input)
                print(block.name, "→", result.content)


if __name__ == "__main__":
    anyio.run(ask, "Tài liệu report.pdf nói gì?")
```

## Lưu ý

- Câu hỏi bẫy: "Claude gọi MCP server qua mạng". Sai với cách tích hợp trong bài này. Ứng dụng của bạn gọi server; Claude chỉ trả về `tool_use`. (Riêng tính năng MCP connector của Claude API thì Anthropic kết nối tới server từ xa hộ bạn, nhưng đó là cách tích hợp khác.)
- Trường schema trong MCP là `inputSchema` (JSON) hay `input_schema` (thuộc tính Python trong SDK bản 2). Claude API cần khoá `input_schema`. Quên đổi tên là lỗi hay gặp.
- Bài giảng dùng SDK bản 1 với `ClientSession` và bước `initialize()` thủ công. SDK bản 2 có lớp `Client` gọn hơn, `async with` lo việc kết nối và đóng.

## Tự kiểm tra

1. Trong luồng xử lý, bên nào gửi `tools/call` tới MCP server?
   - A. Claude
   - B. MCP client trong ứng dụng của bạn
   - C. Người dùng
   - D. Anthropic API
2. Vì sao ứng dụng gửi `tools/list` trước khi gọi Claude?
   - A. Để xác thực API key.
   - B. Để có danh sách tool đưa vào tham số `tools` của request.
   - C. Vì server từ chối mọi request khác nếu chưa liệt kê.
   - D. Để Claude tự kết nối tới server.
3. Claude gọi đúng tool nhưng dữ liệu trả về sai. Bạn nên kiểm tra phần nào trước?
   - A. Mô tả tool trong `tools/list`.
   - B. System prompt.
   - C. Tham số gửi đi và code thực thi phía server (bước 6–7).
   - D. Model ID.

<details>
<summary>Đáp án</summary>

1. B: Claude chỉ trả `tool_use`; client trong ứng dụng mới gửi yêu cầu tới server.
2. B: Claude chỉ dùng được tool có trong tham số `tools`, nên ứng dụng phải lấy danh sách trước.
3. C: chọn tool đúng tức là bước 2–5 ổn; lỗi nằm ở lúc gọi và thực thi tool.

</details>

## Nguồn

- [MCP clients](https://academy.claude.com/courses/building-with-the-claude-api/mcp-clients)
- [Architecture overview](https://modelcontextprotocol.io/docs/learn/architecture)
- [MCP Python SDK: Client](https://py.sdk.modelcontextprotocol.io/client/)

# W3-B7-06 · Cài đặt MCP client (Implementing a client)

> **Khoá:** Building with the Claude API · **Bài gốc:** Implementing a client ([link](https://academy.claude.com/courses/building-with-the-claude-api/implementing-a-client)) · **Đọc:** ~6 phút

## Bạn sẽ học được gì

- Viết lớp `MCPClient` bọc kết nối tới MCP server, giữ kết nối suốt phiên chat và dọn dẹp đúng cách.
- Cài đặt hai hàm cốt lõi `list_tools()` và `call_tool()`.
- Chuyển kết quả `CallToolResult` của MCP thành khối `tool_result` gửi lại Claude.
- Ghép client vào vòng lặp agent (agent loop) của ứng dụng chat.

## Nội dung chính

### Vì sao cần một lớp bọc

SDK đã có sẵn đối tượng client để nói chuyện với server. Nhưng ứng dụng chat của bạn cần nhiều hơn:

- **Giữ kết nối lâu dài.** Vòng lặp chat chạy nhiều lượt; mở lại tiến trình server cho từng câu hỏi vừa chậm vừa mất dữ liệu trong bộ nhớ (như dictionary tài liệu của dự án mẫu).
- **Dọn dẹp chắc chắn.** Khi người dùng thoát, tiến trình server con phải được đóng, kể cả khi có lỗi.
- **Giao diện gọn cho phần còn lại của ứng dụng.** `main.py` chỉ cần gọi `client.list_tools()`, không cần biết chi tiết transport.

Lớp `MCPClient` trong dự án mẫu làm đúng ba việc này. Bên trong, nó dùng `AsyncExitStack` của Python: mọi tài nguyên async mở ra (tiến trình con, phiên kết nối) được đăng ký vào stack, và một lệnh `aclose()` đóng tất cả theo thứ tự ngược.

### Hai hàm cốt lõi

| Hàm | Gửi thông điệp | Trả về |
|---|---|---|
| `list_tools()` | `tools/list` | Danh sách tool, mỗi tool có `name`, `description`, `input_schema` |
| `call_tool(name, args)` | `tools/call` | `CallToolResult` với `content`, `structured_content`, `is_error` |

Thêm hai hàm này là đủ để chatbot dùng được tool của server. Các bài sau thêm `read_resource()` và nhóm hàm cho prompt.

### Ghép vào vòng lặp agent

Luồng một lượt chat, giống bài W3-B7-02 nhưng giờ chạy thật:

1. Gọi `list_tools()`, chuyển sang định dạng `tools` của Claude API.
2. Gửi câu hỏi và tools cho Claude.
3. Nếu `stop_reason` là `tool_use`: với mỗi khối `tool_use`, gọi `call_tool()`, đóng gói kết quả thành `tool_result` cùng `tool_use_id`, gửi lại Claude.
4. Lặp đến khi Claude trả lời bằng văn bản (`stop_reason` là `end_turn`).

Bước 3 cần một hàm chuyển đổi nhỏ: lấy các khối văn bản trong `result.content` ghép lại, và giữ cờ `is_error`. Nếu tool lỗi, Claude nhận `tool_result` có `is_error: true` và đọc được lý do để thử lại.

### Kiểm tra nhanh

Trước khi nối vào chat, chạy thử client độc lập: kết nối tới `mcp_server.py`, gọi `list_tools()` và in tên. Bạn phải thấy `read_doc_contents` và `edit_document`. Sau đó hỏi chatbot "Tài liệu report.pdf nói gì?": Claude sẽ gọi `read_doc_contents` rồi tóm tắt nội dung.

## Ví dụ code

`mcp_client.py` theo MCP Python SDK bản 2.

```python
from contextlib import AsyncExitStack
from typing import Any

from mcp import Client, StdioServerParameters
from mcp.types import TextContent


class MCPClient:
    """Bọc một kết nối MCP, giữ mở suốt phiên chat."""

    def __init__(self, command: str, args: list[str]) -> None:
        self._params = StdioServerParameters(command=command, args=args)
        self._stack = AsyncExitStack()
        self._client: Client | None = None

    async def connect(self) -> None:
        # Đăng ký client vào stack để cleanup() đóng được tiến trình server
        self._client = await self._stack.enter_async_context(Client(self._params))

    def client(self) -> Client:
        if self._client is None:
            raise RuntimeError("Chưa kết nối. Hãy gọi connect() trước.")
        return self._client

    async def list_tools(self) -> list[dict[str, Any]]:
        result = await self.client().list_tools()
        # Đổi sang định dạng tool của Claude API
        return [
            {"name": t.name, "description": t.description or "", "input_schema": t.input_schema}
            for t in result.tools
        ]

    async def call_tool(self, tool_use_id: str, name: str, args: dict[str, Any]) -> dict[str, Any]:
        result = await self.client().call_tool(name, args)
        text = "\n".join(b.text for b in result.content if isinstance(b, TextContent))
        # Trả về khối tool_result sẵn sàng gửi lại Claude
        return {
            "type": "tool_result",
            "tool_use_id": tool_use_id,
            "content": text,
            "is_error": result.is_error,
        }

    async def cleanup(self) -> None:
        await self._stack.aclose()
```

Vòng lặp agent trong `main.py`:

```python
import anthropic

from mcp_client import MCPClient


async def chat_turn(mcp: MCPClient, messages: list[dict]) -> str:
    claude = anthropic.AsyncAnthropic()
    tools = await mcp.list_tools()
    while True:
        response = await claude.messages.create(
            model="claude-opus-5-5",
            max_tokens=2048,
            tools=tools,
            messages=messages,
        )
        messages.append({"role": "assistant", "content": response.content})
        if response.stop_reason != "tool_use":
            return "".join(b.text for b in response.content if b.type == "text")
        # Chạy mọi tool_use trong lượt này qua MCP server
        results = [
            await mcp.call_tool(b.id, b.name, b.input)
            for b in response.content
            if b.type == "tool_use"
        ]
        messages.append({"role": "user", "content": results})
```

## Lưu ý

- Bài giảng dùng SDK bản 1: tự tạo `stdio_client` rồi `ClientSession`, gọi `session.initialize()` và đọc `inputSchema`. SDK bản 2 gom lại trong `Client`; thuộc tính đổi sang snake_case (`input_schema`, `is_error`). Giao thức `2026-07-28` cũng không còn bước bắt tay `initialize`.
- Quên `cleanup()` có thể để lại tiến trình server mồ côi. Gọi nó trong khối `finally`.
- Mọi `tool_result` của một lượt nên nằm chung trong **một** tin nhắn `user` ngay sau tin nhắn assistant, đúng `tool_use_id`. Tách ra nhiều tin nhắn dễ gây lỗi và khiến Claude ngại gọi tool song song ở các lượt sau.
- `call_tool` không raise khi tool lỗi; luôn kiểm tra `is_error`.

## Tự kiểm tra

1. Vì sao lớp `MCPClient` dùng `AsyncExitStack`?
   - A. Để chạy tool song song.
   - B. Để đóng tất cả tài nguyên async (phiên, tiến trình server) bằng một lệnh, kể cả khi lỗi.
   - C. Để cache kết quả `list_tools()`.
   - D. Vì SDK bắt buộc.
2. Claude trả về hai khối `tool_use` trong một lượt. Bạn gửi kết quả thế nào?
   - A. Hai tin nhắn `user`, mỗi tin một `tool_result`.
   - B. Một tin nhắn `user` chứa hai khối `tool_result`, mỗi khối đúng `tool_use_id`.
   - C. Một tin nhắn `assistant` chứa hai kết quả.
   - D. Chỉ gửi kết quả tool đầu tiên.
3. `call_tool()` trả về `is_error=True`. Ứng dụng nên làm gì?
   - A. Dừng chương trình.
   - B. Bỏ qua và không gửi gì cho Claude.
   - C. Gửi `tool_result` có `is_error: true` kèm thông điệp để Claude tự xử lý.
   - D. Gọi lại tool vô hạn lần.

<details>
<summary>Đáp án</summary>

1. B: `AsyncExitStack` gom việc dọn dẹp để không sót tiến trình hay kết nối.
2. B: các `tool_result` của một lượt đi chung một tin nhắn `user`.
3. C: Claude đọc lỗi và quyết định thử lại hoặc báo người dùng.

</details>

## Nguồn

- [Implementing a client](https://academy.claude.com/courses/building-with-the-claude-api/implementing-a-client)
- [MCP Python SDK: Client](https://py.sdk.modelcontextprotocol.io/client/)
- [Tool use: handling tool calls](https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls)

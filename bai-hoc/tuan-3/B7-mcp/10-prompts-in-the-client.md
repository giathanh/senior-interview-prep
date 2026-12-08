# W3-B7-10 · Dùng prompt của server trong client (Prompts in the client)

> **Khoá:** Building with the Claude API · **Bài gốc:** Prompts in the client ([link](https://academy.claude.com/courses/building-with-the-claude-api/prompts-in-the-client)) · **Đọc:** ~5 phút

## Bạn sẽ học được gì

- Thêm `list_prompts()` và `get_prompt()` vào `MCPClient`.
- Biến danh sách prompt thành lệnh `/` trong chatbot, kèm gợi ý tham số.
- Chuyển tin nhắn MCP thành tin nhắn của Claude API và chạy tiếp vòng lặp agent.
- Tổng kết vai trò của ba loại khả năng: tool, resource, prompt.

## Nội dung chính

### Hai hàm phía client

| Hàm | Thông điệp | Trả về |
|---|---|---|
| `list_prompts()` | `prompts/list` | `.prompts`: mỗi prompt có `name`, `title`, `description`, `arguments` |
| `get_prompt(name, arguments)` | `prompts/get` | `.messages`: danh sách tin nhắn, mỗi tin có `role` và `content` |

`arguments` của `get_prompt` là dict từ tên tham số sang **chuỗi**. Mỗi phần tử trong `prompt.arguments` cho biết tên tham số và có bắt buộc (`required`) hay không, đủ để giao diện hỏi người dùng đúng những gì cần.

### Từ prompt thành lệnh `/`

Luồng trong chatbot dòng lệnh của dự án mẫu:

1. Khi khởi động, client gọi `list_prompts()`. Mỗi prompt thành một lệnh, ví dụ `/format`.
2. Người dùng gõ `/`, thấy danh sách lệnh kèm mô tả.
3. Chọn `/format`, giao diện hỏi tham số `doc_id`. Danh sách gợi ý lấy từ resource `docs://documents` của bài W3-B7-08.
4. Người dùng chọn `plan.md` và gửi: `/format plan.md`.
5. Client gọi `get_prompt("format", {"doc_id": "plan.md"})`, nhận về tin nhắn đã dựng sẵn.
6. Ứng dụng đưa các tin nhắn đó vào hội thoại và gửi cho Claude cùng danh sách tool.
7. Claude làm theo prompt: gọi `read_doc_contents`, rồi `edit_document`, rồi trả lời bằng tài liệu đã định dạng.

Bước 6–7 dùng lại nguyên vòng lặp agent ở bài W3-B7-06. Prompt chỉ thay đổi **nội dung tin nhắn đầu vào**, không đổi cách xử lý tool.

### Chuyển tin nhắn MCP sang Claude API

Tin nhắn MCP có `role` (`user` hoặc `assistant`) và `content`. Với prompt văn bản, `content` là một `TextContent` có `.text`. Chuyển sang định dạng của Claude API khá trực tiếp: `{"role": role, "content": text}`. Nếu prompt nhúng resource hay ảnh, bạn cần chuyển thêm các loại nội dung đó thành content block tương ứng.

Một điểm cần nhớ: Claude API yêu cầu hội thoại xen kẽ vai hợp lệ và tin nhắn cuối thường là `user`. Prompt có nhiều tin nhắn liên tiếp cùng vai thì nên gộp lại trước khi gửi.

### Tổng kết ba loại khả năng

| Khả năng | Ai điều khiển | Dùng để | Trong dự án mẫu |
|---|---|---|---|
| Tool | Model | Cho Claude thêm hành động | `read_doc_contents`, `edit_document` |
| Resource | Ứng dụng | Đưa dữ liệu vào ứng dụng, vào prompt | `docs://documents`, tính năng `@` |
| Prompt | Người dùng | Quy trình viết sẵn, chọn bằng lệnh | `/format` |

Khi thiết kế server của riêng bạn, hỏi: ai cần kích hoạt việc này? Model thì làm tool, code ứng dụng thì làm resource, người dùng thì làm prompt.

## Ví dụ code

Thêm vào `mcp_client.py` và `main.py` (MCP Python SDK bản 2).

```python
from typing import Any

from mcp import Client
from mcp.types import TextContent


async def list_commands(client: Client) -> dict[str, list[str]]:
    """Trả về {tên lệnh: [tham số bắt buộc]} để hiện menu lệnh /."""
    result = await client.list_prompts()
    return {
        p.name: [a.name for a in (p.arguments or []) if a.required]
        for p in result.prompts
    }


async def prompt_to_messages(
    client: Client, name: str, arguments: dict[str, str]
) -> list[dict[str, Any]]:
    """Lấy prompt từ server và chuyển sang tin nhắn của Claude API."""
    result = await client.get_prompt(name, arguments)
    messages: list[dict[str, Any]] = []
    for msg in result.messages:
        if not isinstance(msg.content, TextContent):
            continue  # bản đơn giản: chỉ xử lý văn bản
        # Gộp tin nhắn liên tiếp cùng vai
        if messages and messages[-1]["role"] == msg.role:
            messages[-1]["content"] += "\n\n" + msg.content.text
        else:
            messages.append({"role": msg.role, "content": msg.content.text})
    return messages


async def handle_command(client: Client, line: str) -> list[dict[str, Any]]:
    """Xử lý dòng '/format plan.md' thành tin nhắn cho vòng lặp agent."""
    name, *values = line.removeprefix("/").split()
    commands = await list_commands(client)
    if name not in commands:
        raise ValueError(f"Không có lệnh /{name}")
    required = commands[name]
    if len(values) < len(required):
        raise ValueError(f"/{name} cần tham số: {', '.join(required)}")
    return await prompt_to_messages(client, name, dict(zip(required, values)))
```

## Lưu ý

- Bài giảng dùng SDK bản 1 (`self.session().list_prompts()`, `get_prompt()` trả về `result.messages`). Tên hàm và cấu trúc kết quả ở SDK bản 2 giữ nguyên ý nghĩa, chỉ khác cách tạo kết nối qua `Client`.
- Tham số prompt luôn là chuỗi. Cần số hay danh sách thì server tự chuyển đổi.
- Thiếu tham số bắt buộc, server trả lỗi JSON-RPC và client raise `MCPError`. Kiểm tra đủ tham số ở giao diện trước khi gọi.

## Tự kiểm tra

1. Hàm nào cho biết prompt `format` cần những tham số gì?
   - A. `get_prompt()`
   - B. `list_prompts()`, qua trường `arguments`
   - C. `list_tools()`
   - D. `read_resource()`
2. Sau khi `get_prompt()` trả về tin nhắn, bước tiếp theo là gì?
   - A. Server gửi tin nhắn cho Claude.
   - B. Ứng dụng đưa tin nhắn vào hội thoại và gửi Claude cùng danh sách tool, rồi chạy vòng lặp agent như thường.
   - C. Ứng dụng in tin nhắn ra cho người dùng và dừng.
   - D. Gọi `call_tool("format")`.
3. Bạn muốn thêm tính năng "người dùng bấm nút để tạo báo cáo tuần theo mẫu chuẩn". Nên cung cấp dưới dạng gì?
   - A. Tool
   - B. Resource
   - C. Prompt
   - D. Transport mới

<details>
<summary>Đáp án</summary>

1. B: mỗi prompt trong `list_prompts()` có danh sách `arguments` kèm cờ `required`.
2. B: prompt chỉ dựng tin nhắn đầu vào; phần gọi Claude và chạy tool vẫn là vòng lặp agent cũ.
3. C: việc do người dùng chủ động kích hoạt theo quy trình viết sẵn là prompt.

</details>

## Nguồn

- [Prompts in the client](https://academy.claude.com/courses/building-with-the-claude-api/prompts-in-the-client)
- [MCP Python SDK: Client](https://py.sdk.modelcontextprotocol.io/client/)
- [Understanding MCP servers](https://modelcontextprotocol.io/docs/learn/server-concepts)

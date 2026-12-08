# W3-B7-09 · Khai báo prompt trong MCP server (Defining prompts)

> **Khoá:** Building with the Claude API · **Bài gốc:** Defining prompts ([link](https://academy.claude.com/courses/building-with-the-claude-api/defining-prompts)) · **Đọc:** ~5 phút

## Bạn sẽ học được gì

- Giải thích vì sao MCP server nên cung cấp prompt viết sẵn thay vì để người dùng tự viết.
- Khai báo prompt bằng `@mcp.prompt()`, có tham số và mô tả.
- Trả về một chuỗi hoặc một danh sách tin nhắn (`UserMessage`, `AssistantMessage`).
- Viết prompt `format` chuyển tài liệu sang Markdown cho dự án mẫu.

## Nội dung chính

### Vì sao server cần cung cấp prompt

Người dùng có thể tự gõ "Chuyển plan.md sang Markdown". Claude sẽ làm được, nhưng kết quả phụ thuộc cách mỗi người diễn đạt: có người quên dặn giữ nguyên nội dung, có người không nói phải lưu lại bằng tool.

Người viết MCP server hiểu rõ nhất tool và dữ liệu của mình. Họ có thể viết một prompt đã thử nghiệm kỹ, nêu đúng các bước, đúng tool cần dùng, đúng định dạng đầu ra. MCP cho phép đóng gói prompt đó vào server để mọi client dùng lại. Người dùng chỉ chọn lệnh, ví dụ `/format`, và điền tham số.

Prompt trong MCP là khả năng **do người dùng điều khiển**: chỉ chạy khi người dùng chủ động chọn, không tự kích hoạt.

### Khai báo bằng `@mcp.prompt()`

Cách khai báo giống tool:

- **Tên prompt** lấy từ tên hàm, hoặc ghi đè bằng `name=`. Tên này thường thành lệnh `/` trong giao diện.
- **Mô tả** lấy từ docstring hoặc `description=`; `title=` cho tên hiển thị thân thiện.
- **Tham số** là tham số hàm. Không có giá trị mặc định thì bắt buộc. Mô tả tham số bằng `Annotated[str, Field(description=...)]`.

Khi client gửi `prompts/get` với tên và tham số, SDK gọi hàm và trả về danh sách tin nhắn. **Server không gọi Claude.** Nó chỉ dựng tin nhắn; client mới là bên gửi cho Claude.

### Hai kiểu giá trị trả về

| Trả về | Kết quả |
|---|---|
| `str` | Một tin nhắn vai `user` chứa chuỗi đó |
| `list[Message]` | Nhiều tin nhắn, dùng `UserMessage` và `AssistantMessage` để dựng sẵn một đoạn hội thoại |

Kiểu danh sách hữu ích khi muốn có ví dụ mẫu (few-shot), hoặc kèm nội dung resource vào tin nhắn. Tham số của prompt luôn là chuỗi (`dict[str, str]` phía client).

### Prompt `format` cho dự án mẫu

Prompt nhận `doc_id` và yêu cầu Claude:

1. Đọc tài liệu bằng tool `read_doc_contents`.
2. Viết lại nội dung bằng Markdown (tiêu đề, danh sách, bảng khi phù hợp), không đổi ý nghĩa.
3. Lưu lại bằng tool `edit_document`.
4. Trả lời bằng phiên bản cuối, không giải thích từng thay đổi.

Để ý prompt nhắc tên tool cụ thể. Prompt, tool và resource của một server nên được thiết kế cùng nhau, xoay quanh mục đích chính của server.

### Kiểm tra bằng Inspector

Mở tab Prompts, chọn `format`, điền `doc_id = plan.md`. Inspector hiện danh sách tin nhắn đã dựng, cho phép bạn đọc lại prompt cuối cùng trước khi nối vào client.

## Ví dụ code

Thêm vào `mcp_server.py` (MCP Python SDK bản 2).

```python
from typing import Annotated

from pydantic import Field

from mcp.server import MCPServer
from mcp.server.mcpserver import Message, UserMessage

mcp = MCPServer("DocumentMCP")


@mcp.prompt(name="format", title="Định dạng Markdown")
def format_document(
    doc_id: Annotated[str, Field(description="Mã tài liệu cần định dạng lại")],
) -> list[Message]:
    """Viết lại nội dung tài liệu theo định dạng Markdown."""
    instructions = f"""Hãy định dạng lại tài liệu <doc_id>{doc_id}</doc_id> bằng Markdown.

Các bước:
1. Đọc nội dung bằng tool read_doc_contents.
2. Viết lại bằng Markdown: tiêu đề, danh sách, bảng khi phù hợp. Không thêm, bớt hay đổi ý nghĩa.
3. Lưu kết quả bằng tool edit_document.
4. Trả lời bằng phiên bản cuối cùng, không giải thích các thay đổi."""
    return [UserMessage(instructions)]
```

## Lưu ý

- Bài giảng dùng SDK bản 1: `from mcp.server.fastmcp.prompts import base` và `base.UserMessage`. SDK bản 2: `from mcp.server.mcpserver import Message, UserMessage`.
- Câu bẫy: "MCP server gọi Claude để chạy prompt". Sai. `prompts/get` chỉ trả về tin nhắn; client gửi cho model. (Tính năng để server nhờ client gọi model là sampling, nhóm F.)
- Thiếu tham số bắt buộc thì cả request `prompts/get` bị từ chối với lỗi JSON-RPC, không trả về prompt dở dang.
- Prompt chèn thẳng giá trị người dùng nhập. Bọc tham số trong thẻ XML như `<doc_id>` để Claude phân biệt dữ liệu với chỉ dẫn.

## Tự kiểm tra

1. Lợi ích chính của việc đặt prompt trong MCP server là gì?
   - A. Server tự gọi Claude nên client không cần API key.
   - B. Người viết server cung cấp prompt đã thử nghiệm, dùng đúng tool của server, mọi client đều dùng lại được.
   - C. Prompt chạy nhanh hơn vì nằm trên server.
   - D. Prompt được cache tự động.
2. Hàm prompt trả về một `str`. Client nhận được gì từ `prompts/get`?
   - A. Một tin nhắn vai `user` chứa chuỗi đó
   - B. Một tin nhắn vai `assistant`
   - C. Câu trả lời của Claude
   - D. Một khối `tool_use`
3. Theo mô hình MCP, prompt được kích hoạt bởi ai?
   - A. Model tự chọn
   - B. Server tự chạy theo lịch
   - C. Người dùng chủ động chọn
   - D. Ứng dụng tự động mỗi lượt chat

<details>
<summary>Đáp án</summary>

1. B: prompt đóng gói kinh nghiệm của người viết server để người dùng không phải tự viết.
2. A: chuỗi được chuyển thành một tin nhắn `user`; server không gọi model.
3. C: prompt do người dùng điều khiển, thường hiện dưới dạng lệnh `/`.

</details>

## Nguồn

- [Defining prompts](https://academy.claude.com/courses/building-with-the-claude-api/defining-prompts)
- [MCP Python SDK: Prompts](https://py.sdk.modelcontextprotocol.io/servers/prompts/)
- [Understanding MCP servers](https://modelcontextprotocol.io/docs/learn/server-concepts)

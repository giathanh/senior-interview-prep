# W3-F02 · Cài đặt sampling từng bước (Sampling walkthrough)

> **Khoá:** Model Context Protocol: Advanced topics · **Bài gốc:** Sampling walkthrough ([link](https://academy.claude.com/courses/model-context-protocol-advanced-topics/sampling-walkthrough)) · **Đọc:** ~6 phút

## Bạn sẽ học được gì

- Viết tool phía server yêu cầu sampling bằng `Sample` và `Resolve` của SDK Python bản 2.
- Viết `sampling_callback` phía client: chuyển yêu cầu sang Claude API và trả `CreateMessageResult`.
- Thêm bước xin phép người dùng và từ chối yêu cầu bằng `ErrorData`.

Lý thuyết sampling xem ở [W3-F01](01-sampling.md). Bài này chỉ tập trung vào code.

## Nội dung chính

### Phía server: tool `summarize`

SDK bản 2 dùng cơ chế phụ thuộc (dependency) để lấy kết quả sampling:

1. Viết một hàm **resolver** nhận tham số của tool và trả về `Sample(...)`. `Sample` nhận danh sách `SamplingMessage`, `max_tokens` và các tham số khác của `sampling/createMessage` như system prompt.
2. Trong tool, khai báo một tham số kiểu `Annotated[CreateMessageResult, Resolve(resolver)]`. Trước khi chạy tool, SDK gửi yêu cầu sampling, chờ client trả lời, rồi truyền `CreateMessageResult` vào tham số đó.
3. Tham số này không xuất hiện trong input schema; Claude không thấy nó.

Có một quy tắc quan trọng: với giao thức `2026-07-28`, sampling chạy theo cơ chế nhiều vòng (multi-round-trip). Request gốc có thể được gửi lại, nên resolver phải dựng **đúng cùng một yêu cầu** ở mỗi vòng. Chỉ dùng tham số của tool và dữ liệu ổn định, không dùng thời gian hiện tại hay số ngẫu nhiên.

### Phía client: `sampling_callback`

Callback là hàm async nhận `(context, params)`:

- `params.messages`: danh sách `SamplingMessage`, mỗi tin có `role` và `content`.
- `params.system_prompt`, `params.max_tokens`: chuyển thẳng sang tham số `system`, `max_tokens` của Claude API.

Callback gọi Claude, rồi trả `CreateMessageResult` gồm `role="assistant"`, `content` là `TextContent`, và `model` là tên model đã dùng. Muốn từ chối, trả `ErrorData(code=..., message=...)`; khi đó cả lần gọi tool thất bại.

Truyền callback vào `Client(..., sampling_callback=...)`. Việc đăng ký callback tự khai báo khả năng `sampling` với server. Nếu không đăng ký, server sẽ không gửi yêu cầu mà báo lỗi khả năng (mã `-32021`).

### Xin phép người dùng

Đặc tả khuyên luôn có người xác nhận. Ở chatbot dòng lệnh, cách đơn giản nhất là in prompt server muốn gửi và hỏi có đồng ý không. Ứng dụng thật nên hiện hộp thoại, cho sửa prompt, và giới hạn số yêu cầu mỗi phút.

## Ví dụ code

Server `research_server.py`:

```python
from typing import Annotated

from mcp.server import MCPServer
from mcp.server.mcpserver import Resolve, Sample
from mcp.types import CreateMessageResult, SamplingMessage, TextContent

mcp = MCPServer("ResearchMCP")


def summary_request(text_to_summarize: str) -> Sample:
    """Resolver: dựng yêu cầu sampling chỉ từ tham số của tool."""
    prompt = f"Tóm tắt văn bản sau trong 3 câu:\n<text>{text_to_summarize}</text>"
    return Sample(
        [SamplingMessage(role="user", content=TextContent(type="text", text=prompt))],
        max_tokens=1000,
        system_prompt="Bạn là trợ lý nghiên cứu, viết ngắn gọn và chính xác.",
    )


@mcp.tool()
async def summarize(
    text_to_summarize: str,
    summary: Annotated[CreateMessageResult, Resolve(summary_request)],
) -> str:
    """Tóm tắt một đoạn văn bản dài."""
    # SDK đã gửi sampling/createMessage và nhận kết quả trước khi chạy hàm này
    if summary.content.type != "text":
        return "Client không trả về văn bản."
    return summary.content.text


if __name__ == "__main__":
    mcp.run(transport="stdio")
```

Client `main.py`:

```python
import anthropic
import anyio
from mcp import Client, StdioServerParameters
from mcp.client import ClientRequestContext
from mcp.types import (
    INVALID_REQUEST,
    CreateMessageRequestParams,
    CreateMessageResult,
    ErrorData,
    TextContent,
)

claude = anthropic.AsyncAnthropic()
MODEL = "claude-opus-5-5"


async def sampling_callback(
    context: ClientRequestContext, params: CreateMessageRequestParams
) -> CreateMessageResult | ErrorData:
    # Chuyển tin nhắn MCP sang định dạng Claude API (chỉ xử lý văn bản)
    messages = [
        {"role": m.role, "content": m.content.text}
        for m in params.messages
        if isinstance(m.content, TextContent)
    ]

    # Con người trong vòng lặp: hỏi trước khi tiêu token của người dùng
    print("Server muốn gọi model với prompt:\n", messages[-1]["content"][:300])
    if input("Đồng ý? (y/n) ").strip().lower() != "y":
        return ErrorData(code=INVALID_REQUEST, message="Người dùng từ chối sampling")

    response = await claude.messages.create(
        model=MODEL,
        max_tokens=params.max_tokens,
        system=params.system_prompt or "",
        messages=messages,
    )
    text = "".join(b.text for b in response.content if b.type == "text")
    return CreateMessageResult(
        role="assistant",
        content=TextContent(type="text", text=text),
        model=MODEL,
    )


async def main() -> None:
    server = StdioServerParameters(command="uv", args=["run", "research_server.py"])
    async with Client(server, sampling_callback=sampling_callback) as client:
        result = await client.call_tool("summarize", {"text_to_summarize": "..."})
        print(result.content)


if __name__ == "__main__":
    anyio.run(main)
```

## Lưu ý

- Bài walkthrough gốc là video dùng SDK bản 1: server gọi `ctx.session.create_message(...)`, client tạo `ClientSession(read, write, sampling_callback=...)`. Ở SDK bản 2, `ctx.session.create_message` vẫn còn nhưng phát cảnh báo deprecated và chỉ chạy trên kết nối kiểu cũ; dạng `Sample` + `Resolve` là cách được hỗ trợ.
- Sampling đã deprecated từ đặc tả `2026-07-28`. Code trên vẫn chạy, nhưng thiết kế mới nên để server gọi thẳng API của nhà cung cấp model.
- `input()` chặn event loop; chỉ phù hợp cho demo dòng lệnh.
- `params.max_tokens` do server chọn. Client nên đặt trần riêng để server không đòi quá nhiều token.
- Yêu cầu sampling có thể kèm `temperature`. Đừng chuyển tiếp nó sang Claude: các model mới như `claude-opus-5-5` trả lỗi 400 khi nhận `temperature`.

## Tự kiểm tra

1. Trong SDK bản 2, tool nhận kết quả sampling bằng cách nào?
   - A. Gọi `print()` rồi đọc stdin.
   - B. Khai báo tham số `Annotated[CreateMessageResult, Resolve(resolver)]`, resolver trả về `Sample(...)`.
   - C. Gọi trực tiếp `anthropic.Anthropic()` trong tool.
   - D. Đọc resource `sampling://result`.
2. Vì sao resolver chỉ nên dựng yêu cầu từ tham số của tool?
   - A. Để giảm token.
   - B. Vì với cơ chế nhiều vòng, request có thể được gửi lại và yêu cầu sampling phải giống hệt ở mỗi vòng.
   - C. Vì resolver không được dùng f-string.
   - D. Vì Claude đọc được resolver.
3. Client không đăng ký `sampling_callback` nhưng server dùng sampling. Điều gì xảy ra?
   - A. SDK tự gọi Claude bằng API key mặc định.
   - B. Server nhận chuỗi rỗng và chạy tiếp.
   - C. Yêu cầu không được gửi; lần gọi thất bại với lỗi thiếu khả năng.
   - D. Server tự chuyển sang dùng tool khác.

<details>
<summary>Đáp án</summary>

1. B: SDK chạy resolver, gửi yêu cầu sampling và tiêm kết quả vào tham số.
2. B: mỗi vòng phải dựng lại đúng cùng một yêu cầu.
3. C: không có callback nghĩa là client không khai báo khả năng `sampling`.

</details>

## Nguồn

- [Sampling walkthrough](https://academy.claude.com/courses/model-context-protocol-advanced-topics/sampling-walkthrough)
- [MCP Python SDK: Sampling and roots](https://py.sdk.modelcontextprotocol.io/handlers/sampling-and-roots/)
- [MCP Python SDK: Client callbacks](https://py.sdk.modelcontextprotocol.io/client/callbacks/)
- Viết dựa trên tài liệu chính thức, không xem được nội dung bài giảng (bài walkthrough là video).

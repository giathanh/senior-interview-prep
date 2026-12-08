# W3-F04 · Cài đặt thông báo tiến độ và log từng bước (Notifications walkthrough)

> **Khoá:** Model Context Protocol: Advanced topics · **Bài gốc:** Notifications walkthrough ([link](https://academy.claude.com/courses/model-context-protocol-advanced-topics/notifications-walkthrough)) · **Đọc:** ~6 phút

## Bạn sẽ học được gì

- Gửi thông báo tiến độ từ tool bằng `ctx.report_progress()` trong SDK Python bản 2.
- Ghi log vận hành ra stderr theo cách tài liệu SDK khuyến nghị.
- Nhận tiến độ ở client bằng `progress_callback` truyền vào từng lần `call_tool()`.
- Nhận log giao thức từ server cũ bằng `logging_callback` và `log_level`.

Lý thuyết xem ở [W3-F03](03-log-and-progress-notifications.md). Bài này chỉ tập trung vào code.

## Nội dung chính

### Phía server

**Tiến độ.** Thêm tham số có kiểu `Context` vào tool. SDK nhận ra tham số qua kiểu (tên đặt tuỳ ý), tự truyền vào khi chạy, và không đưa nó vào input schema. Gọi `await ctx.report_progress(progress, total=..., message=...)` sau mỗi bước:

- `progress` phải tăng sau mỗi lần gọi.
- `total` bỏ trống nếu không biết trước tổng.
- Nếu client không yêu cầu tiến độ cho request này, lời gọi không làm gì cả. Vì vậy bạn cứ gọi, không cần kiểm tra ai đang nghe.

**Log.** Dùng `logging.getLogger(__name__)` như mọi chương trình Python. `MCPServer` tự cấu hình handler ghi ra stderr, mức log chỉnh bằng `MCPServer("Tên", log_level="DEBUG")`. Log không đi vào kết quả tool, nên model không thấy.

### Phía client

**Tiến độ.** Truyền `progress_callback=` vào **từng lần** `call_tool()`, không phải vào `Client`. Mỗi lần gọi có thể dùng callback khác nhau: lần này vẽ thanh tiến độ, lần khác ghi một dòng log. Callback là hàm async nhận `(progress, total, message)`, với `total` và `message` có thể là `None`. Khi truyền callback, SDK tự gắn `progressToken` vào request.

Lưu ý về thời điểm: qua transport thật, thông báo được giao riêng, song song với phản hồi. Một callback chậm có thể vẫn đang chạy sau khi `call_tool()` đã trả về.

**Log giao thức.** Với server còn gửi `notifications/message` (tính năng deprecated), đăng ký `logging_callback` trên `Client`. Callback nhận `LoggingMessageNotificationParams` với `level`, `logger`, `data`. Trên kết nối `2026-07-28`, chỉ đăng ký callback là chưa đủ: phải truyền thêm `log_level="info"` (hoặc mức khác) để mọi request mang yêu cầu nhận log, nếu không server sẽ không gửi gì.

### Hiển thị trong ứng dụng

Chatbot dòng lệnh chỉ cần in. Ứng dụng web thì callback đẩy dữ liệu sang hàng đợi, rồi backend chuyển xuống trình duyệt qua WebSocket hoặc SSE. Giữ callback thật nhẹ; việc nặng để luồng khác làm.

## Ví dụ code

Server `research_server.py`:

```python
import logging

import anyio

from mcp.server import MCPServer
from mcp.server.mcpserver import Context

logger = logging.getLogger(__name__)
mcp = MCPServer("ResearchMCP", log_level="INFO")  # log ra stderr


async def fetch_source(topic: str, i: int) -> str:
    await anyio.sleep(1)  # giả lập gọi mạng
    return f"Nguồn {i} về {topic}"


@mcp.tool()
async def research(topic: str, ctx: Context) -> str:
    """Tìm 5 nguồn về một chủ đề và gộp thành báo cáo."""
    sources: list[str] = []
    total = 5
    for i in range(1, total + 1):
        sources.append(await fetch_source(topic, i))
        # Gửi tiến độ; không làm gì nếu client không yêu cầu
        await ctx.report_progress(i, total=total, message=f"Đã đọc {i}/{total} nguồn")
        logger.info("Đã lấy nguồn %d cho chủ đề %r", i, topic)  # chỉ người vận hành thấy
    return "\n".join(sources)


if __name__ == "__main__":
    mcp.run(transport="stdio")
```

Client `main.py`:

```python
import anyio
from mcp import Client, StdioServerParameters
from mcp.types import LoggingMessageNotificationParams


async def show_progress(progress: float, total: float | None, message: str | None) -> None:
    # Vẽ thanh tiến độ đơn giản trong terminal
    if total:
        filled = int(20 * progress / total)
        print(f"[{'#' * filled}{'.' * (20 - filled)}] {message or ''}")
    else:
        print(f"Đang chạy... {message or progress}")


async def show_log(params: LoggingMessageNotificationParams) -> None:
    # Chỉ có tác dụng với server còn gửi log qua giao thức (deprecated)
    print(f"[{params.level}] {params.data}")


async def main() -> None:
    server = StdioServerParameters(command="uv", args=["run", "research_server.py"])
    async with Client(server, logging_callback=show_log, log_level="info") as client:
        result = await client.call_tool(
            "research",
            {"topic": "MCP"},
            progress_callback=show_progress,  # gắn theo từng lần gọi
        )
        print(result.content)


if __name__ == "__main__":
    anyio.run(main)
```

## Lưu ý

- Bài walkthrough gốc là video dùng SDK bản 1: server gọi `context.info(...)` và `context.report_progress(...)`, client tạo `ClientSession(read, write, logging_callback=...)` và `session.call_tool(..., progress_callback=...)`. Ở SDK bản 2, `report_progress` giữ nguyên; `ctx.info`/`ctx.log` đã deprecated, thay bằng module `logging`.
- `progress_callback` không có trên constructor của `Client`. Truyền vào `Client(...)` sẽ lỗi.
- Đừng `print()` trong server STDIO. Dùng logger.
- Server chỉ được gửi log giao thức nếu khai báo khả năng `logging`; bản thân tính năng này đã deprecated.

## Tự kiểm tra

1. Client muốn hiện thanh tiến độ cho tool `research`. Truyền callback ở đâu?
   - A. `Client(..., progress_callback=...)`
   - B. `call_tool("research", args, progress_callback=...)`
   - C. `MCPServer(..., progress_callback=...)`
   - D. Trong system prompt
2. Tool gọi `ctx.report_progress(...)` nhưng client không truyền `progress_callback`. Điều gì xảy ra?
   - A. Tool báo lỗi.
   - B. Lời gọi không làm gì, tool chạy và trả kết quả bình thường.
   - C. Server dừng.
   - D. Tiến độ được nối vào kết quả tool.
3. Trên kết nối `2026-07-28`, client đã đăng ký `logging_callback` nhưng không nhận log nào. Nguyên nhân khả dĩ nhất?
   - A. Thiếu `log_level`, nên request không mang yêu cầu nhận log.
   - B. Server phải dùng HTTP.
   - C. `logging_callback` phải là hàm đồng bộ.
   - D. Log chỉ gửi khi tool lỗi.

<details>
<summary>Đáp án</summary>

1. B: `progress_callback` thuộc về từng lần gọi, không thuộc `Client`.
2. B: `report_progress` là no-op khi không ai yêu cầu tiến độ.
3. A: ở `2026-07-28`, server chỉ gửi log cho request khai báo mức log trong `_meta`.

</details>

## Nguồn

- [Notifications walkthrough](https://academy.claude.com/courses/model-context-protocol-advanced-topics/notifications-walkthrough)
- [MCP Python SDK: Progress](https://py.sdk.modelcontextprotocol.io/handlers/progress/)
- [MCP Python SDK: Logging](https://py.sdk.modelcontextprotocol.io/handlers/logging/)
- [MCP Python SDK: Client callbacks](https://py.sdk.modelcontextprotocol.io/client/callbacks/)
- Viết dựa trên tài liệu chính thức, không xem được nội dung bài giảng (bài walkthrough là video).

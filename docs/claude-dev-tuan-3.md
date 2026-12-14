# Tuần 3: Agents và MCP

Tuần này học bốn khoá **Introduction to MCP**, **MCP: Advanced topics**, **Introduction to subagents**, **Introduction to agent skills**, và đọc bài **Building effective agents**. Nội dung thuộc hai phần thi Agents & Workflows (17%) và Tools & MCP (10%), theo đề cương hiệu lực từ 7/12/2026.

## 1. Workflow hay agent (bài Building effective agents)

- **Workflow:** LLM và tool đi theo luồng do code định sẵn. Dễ đoán, dễ kiểm soát, rẻ hơn.
- **Agent:** LLM tự quyết định các bước và chọn tool. Linh hoạt hơn nhưng tốn hơn và khó đoán hơn.
- **Bắt đầu bằng giải pháp đơn giản nhất.** Nhiều khi một lời gọi LLM có retrieval và ví dụ là đủ. Chỉ thêm độ phức tạp khi đo được lợi ích.

**Năm mẫu workflow cần thuộc:**

| Mẫu | Cách chạy | Ví dụ |
|---|---|---|
| Prompt chaining | Chia thành các bước nối tiếp, có bước kiểm tra giữa chừng | Viết dàn ý, kiểm tra dàn ý, rồi viết bài |
| Routing | Phân loại đầu vào, chuyển tới prompt hoặc model phù hợp | Câu hỏi dễ chuyển cho Haiku, câu khó chuyển cho Opus |
| Parallelization | Chia việc chạy song song, hoặc chạy một việc nhiều lần rồi bỏ phiếu | Nhiều prompt cùng review bảo mật một đoạn code |
| Orchestrator-workers | Một LLM chia việc động cho các worker rồi tổng hợp | Sửa code trên nhiều file chưa biết trước |
| Evaluator-optimizer | Một LLM tạo kết quả, một LLM khác đánh giá và góp ý, lặp đến khi đạt | Dịch thuật có vòng chỉnh sửa |

**Khi dùng agent:**

- Chỉ dùng cho bài toán mở, không đoán trước được số bước.
- Sau mỗi bước, agent cần thông tin thật từ môi trường như kết quả tool hay kết quả test.
- Luôn có điểm dừng (số vòng tối đa) và chạy trong sandbox.
- **Ba nguyên tắc:**
  - Giữ thiết kế đơn giản.
  - Minh bạch: cho người dùng thấy agent đang lập kế hoạch gì.
  - Đầu tư vào giao diện tool: viết tài liệu tool kỹ, thiết kế tham số sao cho khó dùng sai.

## 2. MCP cơ bản

**MCP là gì:** chuẩn mở để ứng dụng AI kết nối với dữ liệu và công cụ. Viết server một lần, mọi ứng dụng hỗ trợ MCP đều dùng được. Nó giải quyết bài toán N ứng dụng × M hệ thống, mỗi cặp lại phải tích hợp riêng.

**Kiến trúc:**

- **Host** là ứng dụng, ví dụ Claude Code.
- **Client** nằm trong host, mỗi client giữ một kết nối tới một server.
- **Server** cung cấp các năng lực cho client.
- Các bên trao đổi bằng JSON-RPC.

**Ba loại năng lực của server:**

| Loại | Ai quyết định dùng | Dùng khi |
|---|---|---|
| **Tools** | Model | Cần hành động hoặc tính toán, có thể thay đổi dữ liệu |
| **Resources** | Ứng dụng | Cung cấp dữ liệu chỉ để đọc, định danh bằng URI |
| **Prompts** | Người dùng | Mẫu prompt dựng sẵn, ví dụ một lệnh slash |

**Công cụ làm việc:**

- **Python SDK:** decorator `@mcp.tool()`, `@mcp.resource()`, `@mcp.prompt()`. Docstring và type hint tự thành mô tả và schema.
- **MCP Inspector:** thử từng tool, resource, prompt mà không cần ứng dụng thật.

## 3. MCP nâng cao

**Tính năng nâng cao** (theo khoá học, đúng đến đặc tả 2025-11-25):

- **Sampling:** server nhờ client gọi LLM hộ. Server không cần API key riêng, client giữ quyền kiểm soát và chi phí.
- **Notifications:** server gửi log và tiến độ cho tác vụ chạy lâu.
- **Roots:** client cho server biết thư mục hoặc URI nào được phép truy cập.
- **Từ đặc tả 2026-07-28:** Sampling, Roots và Logging bị deprecated, vẫn chạy thêm ít nhất 12 tháng. Server mới nên tự gọi API LLM, nhận đường dẫn qua tham số tool hoặc cấu hình, và ghi log ra stderr. Server không còn tự gửi request về client; elicitation đi qua kết quả `InputRequiredResult`.

**Các loại thông điệp:**

- **Request:** có `id`, bên kia phải trả lời.
- **Result hoặc error:** câu trả lời cho một request.
- **Notification:** không có `id`, không cần trả lời.

**Transport:**

- **STDIO:**
  - Client chạy server như tiến trình con, giao tiếp qua stdin/stdout.
  - Chỉ dùng trên cùng máy.
- **Streamable HTTP:**
  - Server là một endpoint HTTP. Phản hồi là JSON hoặc stream SSE.
  - Đến đặc tả 2025-11-25, phiên được theo dõi bằng header `Mcp-Session-Id`.
  - Dùng cho server từ xa hoặc dùng chung.
- **Stateless HTTP** (với đặc tả cũ):
  - Tắt trạng thái phiên để chạy nhiều bản server sau load balancer.
  - Đổi lại mất các tính năng cần server chủ động gửi về client, như sampling hay notification theo phiên.

**Thay đổi ở đặc tả 2026-07-28:**

- Bỏ bước bắt tay `initialize`/`initialized` (trước đây áp dụng cho mọi transport). Client gửi phiên bản và capabilities trong `_meta` của từng request, và gọi `server/discover` để biết server hỗ trợ gì.
- Streamable HTTP bỏ session và header `Mcp-Session-Id`, nên giao thức không còn trạng thái phiên.
- Transport HTTP+SSE cũ bị deprecated.
- Đề cương thi chỉ nêu resources, tools, prompts, chọn transport (stdio hay HTTP) và xác thực, nên không cần học sâu lifecycle hay sampling.

**Gọi MCP từ Claude API có hai cách:**

- **MCP connector** (`mcp_servers` + tool `mcp_toolset`, beta): Anthropic kết nối thẳng tới server **từ xa** qua URL.
- **Helper của SDK** (`anthropic[mcp]`): bạn tự kết nối, dùng được cả server **chạy local**.

## 4. Subagents

- **Cách hoạt động:** subagent chạy trong context riêng và chỉ trả về bản tóm tắt, nên context chính gọn và tập trung.
- **Tạo subagent:** file Markdown trong `.claude/agents/`, frontmatter khai báo tên, mô tả (khi nào dùng), tool được phép và model.
- **Thiết kế tốt:** mô tả rõ phạm vi, chỉ cấp tool cần thiết, yêu cầu đầu ra có cấu trúc.
- **Nên dùng cho:** tìm kiếm rộng, đọc nhiều file, review code.
- **Tránh:** chia nhỏ việc cần trao đổi qua lại liên tục, hoặc tạo subagent cho việc vài bước là xong.

```markdown
---
name: exam-quizzer
description: Dùng khi người dùng muốn tự kiểm tra kiến thức Claude API. Ra câu hỏi trắc nghiệm và chấm điểm.
tools: Read, Grep
model: sonnet
---
Bạn là người ra đề ôn thi Claude Certified Developer. Đọc tài liệu trong docs/,
ra 5 câu trắc nghiệm theo từng chủ đề, chấm điểm và chỉ ra phần cần ôn lại.
```

## 5. Agent Skills

- **Cấu trúc:** skill là thư mục có file `SKILL.md` (frontmatter `name`, `description`) cùng tài liệu và script đi kèm.
- **Progressive disclosure:** lúc đầu Claude chỉ thấy phần mô tả. Khi yêu cầu khớp mới nạp nội dung đầy đủ, nên **mô tả quyết định skill có được dùng hay không**.
- **Tuỳ chọn:** khai báo trước các tool được phép, tách skill lớn thành nhiều file.
- **Chia sẻ và gỡ lỗi:** chia sẻ qua repo hoặc plugin, gỡ lỗi bằng `claude --debug`.

**Chọn cơ chế nào (câu hỏi rất hay gặp):**

| Cơ chế | Dùng khi |
|---|---|
| CLAUDE.md | Quy ước chung, luôn được nạp |
| Skills | Quy trình chuyên biệt, chỉ nạp khi cần |
| Subagents | Việc cần context riêng |
| Hooks | Lệnh **chắc chắn** chạy theo sự kiện, không phụ thuộc model có nhớ hay không |
| MCP | Kết nối hệ thống bên ngoài |

## Bài tự làm: MCP server và agent dùng server đó

Các đoạn code dưới đây chưa được chạy thử.

**`server.py`** có 2 tool, 1 resource và 1 prompt:

```python
import json
from mcp.server.fastmcp import FastMCP

mcp = FastMCP("study-tasks")
TASKS: list[dict] = []

@mcp.tool()
def add_task(title: str, week: int) -> str:
    """Thêm một việc vào danh sách ôn tập.

    Args:
        title: Tên việc, ngắn gọn.
        week: Tuần trong lộ trình, từ 1 đến 4.
    """
    if not 1 <= week <= 4:
        raise ValueError("week phải từ 1 đến 4")
    TASKS.append({"title": title, "week": week})
    return f"Đã thêm: {title} (tuần {week})"

@mcp.tool()
def list_tasks() -> str:
    """Liệt kê tất cả việc đã lưu."""
    return json.dumps(TASKS, ensure_ascii=False)

@mcp.resource("roadmap://week/{week}")
def week_plan(week: int) -> str:
    """Kế hoạch học của một tuần."""
    plans = {1: "Claude API cơ bản", 2: "Tool use và prompt", 3: "Agents và MCP", 4: "Claude Code, evals, thi thử"}
    return plans.get(int(week), "Không có tuần này")

@mcp.prompt()
def review_week(week: int) -> str:
    """Mẫu prompt để ôn lại một tuần."""
    return f"Hỏi tôi 5 câu trắc nghiệm về nội dung tuần {week}, từng câu một."

if __name__ == "__main__":
    mcp.run()  # mặc định chạy qua STDIO
```

Thử server bằng Inspector:

```bash
npx @modelcontextprotocol/inspector python server.py
```

Thêm server vào Claude Code:

```bash
claude mcp add study-tasks -- python /duong-dan/toi/server.py
```

**`agent.py`** kết nối tới server qua STDIO và để Tool Runner chạy vòng lặp. Cần cài `pip install "anthropic[mcp]"`.

```python
import asyncio
from anthropic import AsyncAnthropic
from anthropic.lib.tools.mcp import async_mcp_tool
from mcp import ClientSession
from mcp.client.stdio import stdio_client, StdioServerParameters

async def main():
    client = AsyncAnthropic()
    params = StdioServerParameters(command="python", args=["server.py"])
    async with stdio_client(params) as (read, write):
        async with ClientSession(read, write) as mcp_client:
            await mcp_client.initialize()
            tools = (await mcp_client.list_tools()).tools
            runner = client.beta.messages.tool_runner(
                model="claude-opus-5-5",
                max_tokens=16000,
                messages=[{"role": "user", "content": "Thêm 'Đọc Building effective agents' vào tuần 3, rồi liệt kê lại."}],
                tools=[async_mcp_tool(t, mcp_client) for t in tools],
            )
            async for message in runner:
                for block in message.content:
                    if block.type == "text":
                        print(block.text)

asyncio.run(main())
```

**Bài tập thêm:**

1. Gọi `add_task` với `week=7`, xem lỗi từ server được trả về Claude thế nào.
2. Đọc resource `roadmap://week/3` bằng `mcp_client.read_resource(...)` và đưa vào prompt.
3. Viết một skill `study-notes` có mô tả rõ ràng để Claude Code tóm tắt bài học theo đúng mẫu của repo này.
4. Thêm số vòng lặp tối đa cho agent, rồi thử một yêu cầu khiến agent chạy lòng vòng.

## Mẹo ôn thi tuần 3

- **"Các bước đã biết trước, cần ổn định"** → đáp án thường là workflow, không phải agent.
- **"Dữ liệu chỉ để đọc, ứng dụng quyết định đưa vào context"** → đáp án là resource, không phải tool.
- **"Server HTTP chạy nhiều bản sau load balancer bị lỗi phiên"** → với SDK theo đặc tả cũ, cần chế độ stateless. Từ đặc tả 2026-07-28, giao thức không còn session.
- **"Nhiều nhóm dùng chung một MCP server"** → Streamable HTTP kèm xác thực; stdio chỉ hợp với công cụ cục bộ.
- **"Luôn chạy formatter sau khi sửa file"** → dùng hook, không dùng CLAUDE.md hay skill.
- **"Skill không bao giờ được kích hoạt"** → thường do phần description quá chung chung.

---

*Tổng hợp ngày 27/11/2026 từ dàn bài khoá học trên Claude Academy, bài viết Building effective agents và tài liệu API hiện hành.*

# W4-K06 · Tác vụ theo lịch và chạy không tương tác (Scheduled tasks and headless)

> **Khoá:** Claude Code in Action · **Bài gốc:** Scheduled tasks and headless ([link](https://academy.claude.com/courses/claude-code-in-action/routines-and-headless)) · **Đọc:** ~7 phút

## Bạn sẽ học được gì

- Tạo tác vụ chạy theo lịch trên cloud và biết các giới hạn của nó.
- Dùng `claude -p` trong script: lấy output có cấu trúc, nối nhiều bước bằng `--resume`, dùng `--bare` cho CI.
- Chọn giữa tác vụ trên cloud, `claude -p`, `--bare` và Agent SDK.

## Nội dung chính

Các bài trước đều có người ngồi trước terminal. Bài này nói về việc lặp lại mà **không ai trông**: kiểm tra dependency mỗi sáng, phân loại issue mỗi tối, review PR mới.

### Tác vụ theo lịch trên cloud

**Cloud scheduled task** (trước đây gọi là routine) gói ba thứ: một prompt, một repo, và các connector cần dùng. Tác vụ chạy trên hạ tầng của Anthropic, nên bạn không phải dựng máy chủ.

Một tác vụ có thể có một hoặc nhiều trigger:

| Trigger | Ví dụ |
|---|---|
| Lịch (cron) | Mỗi sáng 9 giờ kiểm tra dependency có lỗ hổng |
| API (HTTP POST tới endpoint riêng của tác vụ) | Hệ thống giám sát gọi khi lỗi vượt ngưỡng |
| Sự kiện GitHub | Có pull request mới thì review |

Tạo ở `claude.ai/code/routines`, hoặc gõ `/schedule` trong Claude Code bằng lời thường:

```text
/schedule kiểm tra dependency lỗi thời mỗi ngày lúc 9 giờ sáng
```

Những điều cần biết:

- Tính năng đang ở dạng **research preview**: hành vi và giới hạn có thể đổi.
- Lịch lặp lại chạy **tối đa mỗi giờ một lần**.
- Mỗi lần chạy bắt đầu từ một bản clone mới của nhánh mặc định, và push lên nhánh có tiền tố `claude/` nếu prompt không chỉ định nhánh khác.
- Muốn giới hạn nhánh được push, dùng branch protection hoặc ruleset của GitHub. Luật mà quyền truy cập đã kết nối có thể vượt qua thì không chặn được.

### claude -p: chạy một lần trong script

Cờ `-p` (`--print`) chạy **không tương tác** (headless): không có giao diện, đọc stdin, ghi stdout. Vì vậy nó ghép được vào pipeline shell:

```bash
git diff main | claude -p "Review diff này, chỉ liệt kê lỗi nghiêm trọng"
```

Mặc định, `-p` nạp hook, skill, plugin, MCP server và `CLAUDE.md` giống phiên tương tác.

**Output có cấu trúc.** Ghép `--output-format json` với `--json-schema`. Kết quả khớp schema nằm ở trường `structured_output`:

```bash
claude -p "Liệt kê tên các hàm export trong src/utils.js" \
  --output-format json \
  --json-schema '{"type":"object","properties":{"functions":{"type":"array","items":{"type":"string"}}},"required":["functions"]}' \
  | jq '.structured_output.functions'
```

**Nhiều bước.** Lưu output JSON của lần chạy đầu, lấy `session_id`, rồi chạy tiếp bằng `--resume`:

```bash
claude -p "Tìm các hàm thiếu docstring trong src/" --output-format json > step1.json
claude -p "Viết docstring cho các hàm vừa tìm được" \
  --resume "$(jq -r '.session_id' step1.json)" \
  --permission-mode acceptEdits
```

### --bare: chạy gọn cho CI

`--bare` bỏ qua việc tự tìm hook, skill, plugin, MCP server và `CLAUDE.md`. Tool cơ bản (Bash, đọc, sửa file) vẫn còn, cộng những gì bạn truyền rõ bằng `--settings` hoặc `--mcp-config`. Lợi ích: kết quả ít phụ thuộc vào cấu hình riêng trên từng máy, và khởi động nhanh hơn.

Ba điều cần nhớ:

- Hook **không chạy** ở chế độ bare, kể cả hook truyền qua `--settings`.
- File settings như `~/.claude/settings.json` vẫn được đọc cho các thứ như luật quyền.
- Bare không dùng đăng nhập gói thuê bao. Phải đặt biến `ANTHROPIC_API_KEY`.

### Agent SDK: đưa vào sản phẩm

Khi việc tự động hoá là một phần trong sản phẩm của bạn, dùng **Claude Agent SDK** (thư viện Python hoặc TypeScript chạy cùng bộ máy với Claude Code). Hàm `query` nhận prompt và tuỳ chọn, trả về luồng message. Xem phần Ví dụ code.

### Chọn cách nào

| Nhu cầu | Chọn |
|---|---|
| Việc lặp lại, không muốn tự vận hành | Tác vụ theo lịch trên cloud (mặc định) |
| Cần chạy trong pipeline của riêng bạn | `claude -p` |
| CI cần ít phụ thuộc vào cấu hình máy | `claude --bare -p` |
| Đưa agent vào sản phẩm | Agent SDK |

## Ví dụ code

```python
import asyncio

from claude_agent_sdk import ClaudeAgentOptions, query


async def main() -> None:
    options = ClaudeAgentOptions(
        system_prompt="Bạn là người review dependency của dự án Python.",
        allowed_tools=["Read", "Bash(pip list --outdated)"],  # chỉ cho phép đúng các tool này
        permission_mode="dontAsk",  # tool khác bị từ chối, không treo chờ duyệt
    )
    async for message in query(prompt="Liệt kê dependency lỗi thời", options=options):
        print(message)  # mỗi message là một bước trong vòng lặp agent


asyncio.run(main())
```

## Lưu ý

- Câu bẫy: "`--bare` giữ lại Stop hook chạy test". Sai. Bare bỏ qua mọi hook. Nếu bạn cần hook làm cổng kiểm tra, đừng dùng `--bare` (xem [W4-K08](08-trust-it-verifying-unsupervised-runs.md)).
- Không có `--bare`, `claude -p` chạy hook trong `.claude/settings.json` và kết nối MCP server trong `.mcp.json` của repo, **kể cả repo bạn chưa từng tin**, mà không hỏi. Cẩn thận khi chạy `-p` trên repo lạ.
- Kiểm tra trường `structured_output` có tồn tại trước khi dùng. Nếu Claude từ chối hoặc không ra output hợp lệ, trường này không có.
- Chạy không người trông thì chọn chế độ quyền kỹ: xem `dontAsk` ở [W4-K04](04-permission-modes.md). Tài liệu cho biết `--bare` sẽ trở thành mặc định của `-p` trong bản phát hành sau.

## Tự kiểm tra

1. Lấy kết quả theo JSON schema từ `claude -p` ở trường nào?
   - A. `result`
   - B. `structured_output`
   - C. `session_id`
   - D. `content`
2. Pipeline CI chạy `claude --bare -p` nhưng Stop hook chạy test không hoạt động. Vì sao?
   - A. Stop hook chỉ chạy trên Windows.
   - B. `--bare` bỏ qua mọi hook.
   - C. Thiếu `--resume`.
   - D. Cần `--output-format json`.
3. Bạn muốn mỗi tối tự phân loại issue mới mà không phải vận hành máy chủ nào. Chọn gì?
   - A. Cron job trên laptop chạy `claude -p`.
   - B. Tác vụ theo lịch trên cloud.
   - C. Agent SDK trong sản phẩm.
   - D. Mở phiên tương tác mỗi tối.

<details>
<summary>Đáp án</summary>

1. B: `structured_output` chứa object khớp schema; `result` là văn bản.
2. B: bare bỏ qua hook, kể cả hook truyền qua `--settings`.
3. B: chạy trên hạ tầng Anthropic, không cần tự host.

</details>

## Nguồn

- [Scheduled tasks and headless](https://academy.claude.com/courses/claude-code-in-action/routines-and-headless)
- [Run Claude Code programmatically](https://code.claude.com/docs/en/headless)
- [Cloud scheduled tasks](https://code.claude.com/docs/en/routines)
- [Agent SDK reference: Python](https://code.claude.com/docs/en/agent-sdk/python)

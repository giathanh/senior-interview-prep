# W3-H02 · Tạo một subagent (Creating a subagent)

> **Khoá:** Introduction to subagents · **Bài gốc:** Creating a subagent ([link](https://academy.claude.com/courses/introduction-to-subagents/creating-a-subagent)) · **Đọc:** ~6 phút

## Bạn sẽ học được gì

- Tạo subagent tuỳ chỉnh bằng file markdown có YAML frontmatter.
- Hiểu ý nghĩa từng trường: `name`, `description`, `tools`, `model`, `color`, và phần system prompt.
- Biết cách khiến Claude tự động giao việc cho subagent và cách kiểm tra nó.

## Nội dung chính

### Subagent là một file markdown

Subagent tuỳ chỉnh được định nghĩa bằng **file markdown có YAML frontmatter**. Phần frontmatter cho Claude biết khi nào dùng subagent; phần thân cho subagent biết phải làm việc thế nào.

Cách dễ nhất là **nhờ Claude viết file**: mô tả subagent bạn muốn và nơi lưu, kèm các lựa chọn về phạm vi, tool, model, màu. Video và vài ảnh chụp trong bài gốc dùng wizard `/agents`; wizard này đã bị gỡ từ Claude Code v2.1.198, nhưng cấu trúc file và các trường không đổi.

### Chọn phạm vi

| Thư mục | Phạm vi |
|---|---|
| `.claude/agents/` | Cấp dự án: chỉ dùng trong dự án hiện tại, nên commit để cả nhóm dùng chung |
| `~/.claude/agents/` | Cấp người dùng: dùng cho mọi dự án trên máy bạn |

### Chọn tool

Trường `tools` liệt kê tên tool, ví dụ `Read, Grep, Bash`. Có thể nghĩ theo nhóm: chỉ đọc, sửa file, thực thi lệnh, tool MCP, tool khác.

Hãy nghĩ subagent **thật sự cần gì**. Người review code không cần tool sửa file, vì việc của nó là đọc và phân tích. Nhưng có thể giữ quyền chạy lệnh để nó dùng `git diff` tìm thay đổi đang chờ.

### Chọn model và màu

| Model | Khi nào dùng |
|---|---|
| Haiku | Việc nhanh, nhẹ |
| Sonnet | Cân bằng giữa tốc độ và độ sâu |
| Opus | Phân tích phức tạp |
| `inherit` | Dùng model của hội thoại chính |

Màu (`color`) hiện trên giao diện để bạn biết subagent nào đang chạy, hữu ích khi có nhiều subagent cùng lúc.

### Các trường trong file

- **`name`**: định danh duy nhất. Bạn gọi subagent bằng cách nhờ Claude, hoặc gõ `@agent-code-quality-reviewer` trong tin nhắn.
- **`description`**: quyết định **khi nào** Claude giao việc cho subagent. Muốn xuống dòng, dùng `\n` hoặc `description: |` rồi viết các dòng thụt lề bằng dấu cách (không dùng tab); dòng không thụt lề có thể bị mất hoặc làm subagent không tải được. Có thể đưa vào ví dụ hội thoại để Claude hiểu lúc nào nên giao việc.
- **`tools`**: danh sách tool được dùng; bỏ trống thì subagent thừa hưởng mọi tool khả dụng.
- **`model`**: alias (`sonnet`, `opus`, `haiku`, `fable`), ID đầy đủ như `claude-opus-5-5`, hoặc `inherit`.
- **`color`**: màu hiển thị.

### System prompt

**Toàn bộ phần thân** dưới frontmatter là system prompt của subagent: cần tập trung vào gì, phân tích thế nào, báo cáo kết quả cho agent chính ra sao. Prompt viết tốt là khác biệt giữa subagent hữu ích và subagent lạc đề. Hãy cụ thể về thứ cần tìm và cấu trúc đầu ra.

### Để Claude tự giao việc

Muốn Claude tự giao việc mà bạn không cần yêu cầu, thêm cụm **"proactively"** vào `description`, kèm ví dụ tình huống cụ thể. Ví dụ càng cụ thể, Claude càng biết đúng lúc giao việc.

### Kiểm tra subagent

Sau khi tạo, sửa vài dòng code rồi nhờ Claude review. Nếu subagent không được dùng như mong đợi, quay lại `description`: thêm ví dụ và tình huống kích hoạt cụ thể hơn.

## Ví dụ code

File `.claude/agents/code-quality-reviewer.md`:

```markdown
---
name: code-quality-reviewer
description: Use proactively after code changes to review recently written or modified code for quality, security, and best practice compliance.
tools: Bash, Glob, Grep, Read
model: sonnet
color: purple
---
You are an expert code reviewer specializing in quality assurance, security
best practices, and adherence to project standards. Examine recently written
or modified code (start with `git diff`) and identify issues that could impact
reliability, security, maintainability, or performance.

Report findings grouped by severity, with file path and line for each issue.
```

## Lưu ý

- Bài gốc nói phải khởi động lại Claude Code nếu thư mục `agents` chưa có khi mở phiên. Theo tài liệu hiện tại, Claude Code **theo dõi** `.claude/agents/` và `~/.claude/agents/`, nhận file mới hoặc file sửa trong vài giây mà không cần khởi động lại. Ngoại lệ: thư mục thêm bằng `--add-dir`.
- Chỉ `name` và `description` là bắt buộc. Tên trường viết camelCase (`maxTurns`, `disallowedTools`); Claude Code **bỏ qua trường gõ sai mà không báo lỗi**.
- Ngoài các trường trong bài, tài liệu còn có `disallowedTools`, `permissionMode`, `maxTurns`, `skills`, `isolation: worktree`... Đọc thêm khi cần.

## Tự kiểm tra

1. Subagent đặt trong `.claude/agents/` có phạm vi nào?
   - A. Mọi dự án trên máy.
   - B. Chỉ dự án hiện tại.
   - C. Mọi người trong tổ chức.
   - D. Chỉ phiên hiện tại.
2. Trường nào quyết định **khi nào** Claude giao việc cho subagent?
   - A. `name`.
   - B. `color`.
   - C. `description`.
   - D. `model`.
3. Phần thân file (dưới frontmatter) dùng để làm gì?
   - A. Ghi chú cho người đọc, Claude bỏ qua.
   - B. Là system prompt của subagent.
   - C. Danh sách tool.
   - D. Lịch sử hội thoại mẫu bắt buộc.

<details>
<summary>Đáp án</summary>

1. B: `~/.claude/agents/` mới là cấp người dùng.
2. C: `description` được đưa vào system prompt của agent chính để chọn subagent.
3. B: phần thân là system prompt.

</details>

## Nguồn

- [Creating a subagent](https://academy.claude.com/courses/introduction-to-subagents/creating-a-subagent)
- [Claude Code: Create custom subagents](https://code.claude.com/docs/en/sub-agents)

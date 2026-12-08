# W3-I01 · Skill là gì (What are skills?)

> **Khoá:** Introduction to agent skills · **Bài gốc:** What are skills? ([link](https://academy.claude.com/courses/introduction-to-agent-skills/what-are-skills)) · **Đọc:** ~5 phút

## Bạn sẽ học được gì

- Hiểu skill trong Claude Code là gì và Claude chọn skill thế nào.
- Phân biệt skill cá nhân và skill dự án.
- So sánh skill với CLAUDE.md và slash command, biết khi nào nên viết skill.

## Nội dung chính

### Vấn đề: lặp lại chỉ dẫn

Mỗi lần nhờ Claude review PR, bạn lại mô tả cách muốn nhận góp ý. Mỗi lần viết commit message, bạn lại nhắc định dạng ưa thích. Mỗi lần giải thích chuẩn code của nhóm, bạn đang lặp lại chính mình.

**Skill** giải quyết việc này: một file markdown dạy Claude cách làm một việc **một lần**, rồi Claude tự áp dụng mỗi khi việc đó xuất hiện.

### Skill là gì

Skill là **thư mục chứa chỉ dẫn và tài nguyên** mà Claude Code tìm thấy và dùng để làm việc chính xác hơn. Mỗi skill có một file `SKILL.md`, với `name` và `description` trong frontmatter, bên dưới là chỉ dẫn thật sự: checklist review, quy ước định dạng, bất cứ điều gì Claude cần cho việc đó.

`description` là cách Claude **quyết định có dùng skill hay không**. Khi bạn nhờ review PR, Claude so yêu cầu với description của mọi skill hiện có và kích hoạt skill khớp.

Claude Code tuân theo chuẩn mở Agent Skills, nên cùng một skill có thể dùng ở các công cụ khác hỗ trợ chuẩn này.

### Skill nằm ở đâu

| Loại | Thư mục | Dùng khi |
|---|---|---|
| **Cá nhân** | `~/.claude/skills/` | Theo bạn qua mọi dự án: phong cách commit, định dạng tài liệu, cách bạn thích được giải thích code |
| **Dự án** | `.claude/skills/` ở gốc repo | Commit cùng code; ai clone repo cũng có. Nơi đặt chuẩn của nhóm, như hướng dẫn thương hiệu, font, màu |

Trên Windows, skill cá nhân nằm ở `C:/Users/<user>/.claude/skills`.

### So sánh skill, CLAUDE.md và slash command

- **CLAUDE.md** nạp vào **mọi** cuộc hội thoại. Muốn Claude luôn bật strict mode của TypeScript thì ghi vào CLAUDE.md.
- **Skill** nạp **theo nhu cầu**. Lúc đầu Claude chỉ nạp `name` và `description`, nên không lấp đầy ngữ cảnh. Checklist review PR không cần có mặt khi bạn đang debug; nó chỉ nạp khi bạn nhờ review.
- **Slash command**: video gốc nói command chỉ chạy khi bạn gõ. Nhưng custom command nay đã **gộp vào skill**: bạn gõ `/ten-skill` để chạy, và Claude cũng có thể tự chạy khi nhận ra tình huống. Muốn chặn Claude tự chạy, thêm `disable-model-invocation: true` vào frontmatter.

Khi Claude chọn được skill, terminal hiện dòng báo skill đang được nạp.

### Khi nào dùng skill

Skill hợp với kiến thức chuyên biệt cho từng loại việc:

- Chuẩn review code của nhóm.
- Định dạng commit message bạn thích.
- Hướng dẫn thương hiệu của tổ chức.
- Mẫu tài liệu cho từng loại tài liệu.
- Checklist debug cho một framework cụ thể.

Quy tắc dễ nhớ: **nếu bạn thấy mình giải thích cùng một điều cho Claude nhiều lần, đó là một skill đang chờ được viết.**

### Liên hệ với nhóm H

Skill và subagent ([W3-H01](../H-subagents/01-what-are-subagents.md)) đều giúp quản lý ngữ cảnh, nhưng theo cách khác nhau: subagent **tách việc ra ngữ cảnh riêng**, còn skill **thêm kiến thức vào ngữ cảnh hiện tại** đúng lúc cần. Bài [W3-I04](04-skills-vs-other-claude-code-features.md) so sánh kỹ.

## Ví dụ code

File `.claude/skills/pr-review/SKILL.md`:

```markdown
---
name: pr-review
description: Reviews pull requests for code quality. Use when reviewing PRs or checking code changes.
---
When reviewing a pull request:

1. Run `git diff main...HEAD` to see the changes.
2. Check naming, error handling, and test coverage.
3. Group feedback as: Must fix, Should fix, Nice to have.
4. Quote the file path and line for every comment.
```

## Lưu ý

- Câu bẫy phỏng vấn: "skill nạp toàn bộ nội dung vào mọi hội thoại như CLAUDE.md". Sai: ban đầu chỉ nạp `name` và `description`; nội dung đầy đủ chỉ nạp khi skill được chọn. Đây là cơ chế **tiết lộ dần** (progressive disclosure), xem [W3-I03](03-configuration-and-multi-file-skills.md).
- Description mơ hồ thì Claude không biết khi nào dùng skill. Viết rõ skill làm gì **và** khi nào dùng.
- Tài liệu Claude Code ghi file trong `.claude/commands/` là định dạng cũ, vẫn chạy; việc mới nên dùng skill vì skill hỗ trợ thêm file đi kèm.

## Tự kiểm tra

1. Claude dựa vào trường nào để quyết định dùng skill?
   - A. `name`.
   - B. `description`.
   - C. Tên file.
   - D. Độ dài nội dung.
2. Khác biệt chính giữa CLAUDE.md và skill là gì?
   - A. CLAUDE.md nạp mọi hội thoại; skill nạp theo nhu cầu khi khớp yêu cầu.
   - B. Skill nạp mọi hội thoại; CLAUDE.md nạp theo nhu cầu.
   - C. Hai thứ giống hệt nhau.
   - D. CLAUDE.md chỉ dùng cho skill cá nhân.
3. Muốn cả nhóm có chung skill khi clone repo, đặt skill ở đâu?
   - A. `~/.claude/skills/`.
   - B. `.claude/skills/` trong repo.
   - C. Trong CLAUDE.md.
   - D. Trong thư mục tạm.

<details>
<summary>Đáp án</summary>

1. B: description là tiêu chí khớp yêu cầu.
2. A: skill tiết kiệm ngữ cảnh vì chỉ nạp khi cần.
3. B: skill dự án được commit cùng code.

</details>

## Nguồn

- [What are skills?](https://academy.claude.com/courses/introduction-to-agent-skills/what-are-skills)
- [Claude Code: Extend Claude with skills](https://code.claude.com/docs/en/skills)

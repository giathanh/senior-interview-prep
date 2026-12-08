# W4-B8-03 · Claude Code khi làm việc thật (Claude Code in action)

> **Khoá:** Building with the Claude API · **Bài gốc:** Claude Code in action ([link](https://academy.claude.com/courses/building-with-the-claude-api/claude-code-in-action)) · **Bài chính:** [W4-J04](../J-claude-code-101/04-your-first-prompt.md), [W4-J05](../J-claude-code-101/05-the-explore-plan-code-commit-workflow.md)

## Phần bổ sung

Quy trình khám phá → lập kế hoạch → viết code và cách dùng plan mode đã có ở hai bài chính. Bài này thêm:

**1. Biến thể TDD của quy trình.** Ngoài ba bước nạp ngữ cảnh → lập kế hoạch → viết code, bài giảng gợi ý một cách làm theo kiểu **TDD** (test-driven development, viết test trước rồi mới viết code):

1. Cho Claude đọc các file liên quan.
2. Nhờ Claude đề xuất các test case cho tính năng.
3. Viết các test đó trước.
4. Viết code cho đến khi test pass.

Cách này cho Claude sẵn một tiêu chí "xong" rõ ràng, khớp với lời khuyên ở W4-J05: cho Claude một cách tự kiểm tra.

**2. Ba lệnh được dùng trong bài:**

| Lệnh | Tác dụng |
|---|---|
| `/init` | Quét codebase, sinh `CLAUDE.md`. Có thể kèm hướng dẫn cần tập trung vào đâu |
| `/memory` | Mở file `CLAUDE.md` để tự sửa |
| `/clear` | Xoá hội thoại và context, bắt đầu lại |

**3. Ba phạm vi của `CLAUDE.md`** được gọi là Project (dùng chung), Local (cá nhân, không commit) và User (mọi dự án). Chi tiết vị trí file ở [W4-J08](../J-claude-code-101/08-the-claude-md-file.md).

Bài giảng cũng nhắc Claude Code còn làm được việc git (stage, commit), chạy test và quản lý dependency. Trang bài ghi rõ các file mẫu trong video không có sẵn để tải.

## Nguồn

- [Claude Code in action](https://academy.claude.com/courses/building-with-the-claude-api/claude-code-in-action)
- [Common workflows](https://code.claude.com/docs/en/common-workflows)

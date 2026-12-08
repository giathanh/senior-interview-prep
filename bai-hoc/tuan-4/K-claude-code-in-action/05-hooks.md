# W4-K05 · Hook nâng cao (Hooks)

> **Khoá:** Claude Code in Action · **Bài gốc:** Hooks ([link](https://academy.claude.com/courses/claude-code-in-action/hooks)) · **Bài chính:** [W4-J12](../J-claude-code-101/12-hooks.md)

## Phần bổ sung

Khái niệm hook, các sự kiện, matcher và exit code 2 đã có ở bài chính. Bài này thêm bốn kỹ thuật nâng cao.

**1. Stop hook trả JSON để giữ Claude làm tiếp.** Thay vì exit 2, hook in JSON rồi exit 0. Cách này chắc chắn hơn: với `Stop`, nếu stdout trống và stderr có chữ "No such file", Claude Code coi đó là script bị thiếu và vẫn cho Claude dừng.

```bash
pytest -q > test.log 2>&1 || tail -n 50 test.log | jq -Rs '{decision: "block", reason: .}'
```

Test fail thì Claude nhận 50 dòng lỗi làm "việc cần làm tiếp" và không được dừng lượt.

**2. PreToolUse sửa lệnh trước khi chạy.** Hook trả về `hookSpecificOutput` gồm `permissionDecision` (`allow`, `deny` hoặc `ask`) và `updatedInput`. Ví dụ của bài: tìm chuỗi `sk_live_` trong lệnh, thay bằng `REDACTED`, rồi trả về `ask` để bạn duyệt lệnh đã được che. Lưu ý `updatedInput` **thay cả** object input, nên phải giữ lại các trường không đổi.

**3. Lọc hẹp bằng `if` và nhớ Monitor.** Trường `if` dùng cú pháp luật quyền, như `"Bash(curl *)"`, để hook chỉ chạy với lệnh khớp. Tool Monitor (chạy lệnh nền) cần ghi rõ trong matcher, ví dụ `Bash|Monitor`; matcher chỉ có `Bash` không sửa được lệnh của Monitor.

**4. Khôi phục context sau khi nén.** Hook `SessionStart` với matcher `compact` chạy sau mỗi lần nén. Stdout của nó (ví dụ `git status --short`) được đưa vào context của Claude.

Nhắc lại: **exit 1 không chặn**, hành động vẫn chạy.

## Nguồn

- [Hooks](https://academy.claude.com/courses/claude-code-in-action/hooks)
- [Hooks reference](https://code.claude.com/docs/en/hooks)

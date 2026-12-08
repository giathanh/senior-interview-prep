# W4-J09 · Subagent (Subagents)

> **Khoá:** Claude Code 101 · **Bài gốc:** Subagents ([link](https://academy.claude.com/courses/claude-code-101/subagents)) · **Bài chính:** [W3-H01 → W3-H04](../../tuan-3/H-subagents/01-what-are-subagents.md)

## Phần bổ sung

Khái niệm, cách tạo và cách thiết kế subagent đã có đủ ở nhóm W3-H. Bài này của Claude Code 101 nhắc lại ngắn gọn, và thêm hai trường cấu hình mà nhóm H chưa nói kỹ:

- **`memory`**: cho subagent một bộ nhớ lâu dài riêng, giữ được giữa các cuộc hội thoại. Giá trị là phạm vi lưu: `user`, `project` hoặc `local`. Ví dụ, subagent review code có thể ghi lại những lỗi hay gặp của dự án để lần sau review nhanh hơn. Subagent **không** đọc bộ nhớ tự động (auto memory) của hội thoại chính, nên muốn nó nhớ thì phải bật trường này.
- **`skills`**: nạp sẵn skill vào subagent khi khởi động. Khác với hội thoại chính (chỉ thấy tên và mô tả skill cho tới khi cần), ở đây **toàn bộ nội dung skill** được đưa vào context của subagent ngay từ đầu.

```markdown
---
name: api-implementer
description: Viết endpoint API mới theo quy ước của dự án
skills: api-conventions, error-handling
memory: project
---
Viết endpoint theo đúng các skill đã nạp sẵn.
```

Hai điểm cần nhớ cho đề thi:

- Trường `skills` chọn skill nào **nạp sẵn**, không giới hạn skill nào subagent được dùng. Không khai báo thì subagent vẫn có thể tự gọi skill qua tool Skill.
- Skill đặt `disable-model-invocation: true` không nạp sẵn được.

Bài giảng nói phải khởi động lại Claude Code nếu thư mục `agents` chưa có khi mở phiên. Bài [W3-H02](../../tuan-3/H-subagents/02-creating-a-subagent.md) đã ghi theo tài liệu hiện hành: Claude Code theo dõi thư mục này và thường nhận file mới trong vài giây. Nếu Claude vẫn không thấy subagent mới, khi đó mới khởi động lại.

## Nguồn

- [Subagents](https://academy.claude.com/courses/claude-code-101/subagents)
- [Create custom subagents](https://code.claude.com/docs/en/sub-agents)

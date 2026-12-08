# W3-I02 · Tạo skill đầu tiên (Creating your first skill)

> **Khoá:** Introduction to agent skills · **Bài gốc:** Creating your first skill ([link](https://academy.claude.com/courses/introduction-to-agent-skills/creating-your-first-skill)) · **Đọc:** ~6 phút

## Bạn sẽ học được gì

- Tạo một skill cá nhân viết mô tả pull request, từ thư mục đến file `SKILL.md`.
- Hiểu cách Claude Code tìm, khớp và nạp skill phía sau.
- Nắm thứ tự ưu tiên khi hai skill trùng tên, và cách cập nhật, xoá skill.

## Nội dung chính

### Tạo skill

Ví dụ: một skill cá nhân dạy Claude viết mô tả PR theo định dạng thống nhất. Vì là skill cá nhân, nó nằm trong thư mục home và dùng được ở mọi dự án.

**Bước 1:** tạo thư mục cho skill. Tên thư mục nên trùng tên skill:

```bash
mkdir -p ~/.claude/skills/pr-description
```

**Bước 2:** tạo file `SKILL.md` trong thư mục đó (nội dung ở phần Ví dụ code). File gồm hai phần ngăn bởi dấu `---`:

- **`name`**: định danh skill.
- **`description`**: cho Claude biết khi nào dùng skill. Đây là **tiêu chí khớp**.
- Mọi thứ sau cặp `---` thứ hai là **chỉ dẫn** Claude làm theo khi skill được kích hoạt.

### Kiểm tra skill

Claude Code **theo dõi** các thư mục skill, nên skill mới dùng được ngay trong phiên hiện tại, không cần khởi động lại. Nếu skill không xuất hiện, chạy `/reload-skills`. Bạn có thể xem danh sách skill hiện có để chắc chắn.

Để thử: commit vài thay đổi trên một nhánh (vì `git diff main...HEAD` chỉ thấy phần đã commit; nếu nhánh mặc định không phải `main`, sửa lệnh trong skill). Rồi nói "viết mô tả PR cho thay đổi của tôi". Claude báo đang dùng skill, xem diff, và viết mô tả theo đúng mẫu, lần nào cũng như nhau.

### Cách khớp skill hoạt động

Khi khởi động, Claude Code quét nhiều vị trí nhưng **chỉ nạp `name` và `description`**, không nạp toàn bộ nội dung. Đây là chi tiết quan trọng.

Khi bạn gửi yêu cầu, Claude so tin nhắn với description của mọi skill theo **ý nghĩa** (semantic matching), không cần trùng từ. Ví dụ "giải thích hàm này làm gì" khớp với skill mô tả "explain code with visual diagrams" vì ý định trùng nhau.

Khi khớp, Claude đọc toàn bộ `SKILL.md` và làm theo. Skill chỉ có `name`, `description` và chỉ dẫn sẽ **nạp ngay mà không hỏi** bạn. Nếu skill cấp quyền dùng tool trước hoặc thêm hook, Claude Code có thể hỏi bạn duyệt trước, tuỳ chế độ quyền. (Video gốc còn cho thấy bước duyệt mà Claude Code v2.1.19 đã bỏ với skill đơn giản như `pr-description`.)

### Thứ tự ưu tiên khi trùng tên

Bạn clone một repo có skill trùng tên với skill cá nhân của bạn. Skill nào thắng?

1. **Enterprise**: managed settings, ưu tiên cao nhất.
2. **Personal**: `~/.claude/skills`.
3. **Project**: `.claude/skills` trong repo.

Cách này cho phép tổ chức áp chuẩn qua skill enterprise mà vẫn để cá nhân tuỳ biến. Skill từ **plugin** nằm ngoài thứ tự này: chúng có namespace dạng `/plugin-name:skill-name`, nên tồn tại song song với skill cùng tên.

Để tránh xung đột, đặt tên mô tả rõ: thay vì `review`, dùng `frontend-review` hoặc `backend-review`.

### Cập nhật và xoá

- **Cập nhật**: sửa `SKILL.md`.
- **Xoá**: xoá thư mục skill.

Claude Code nhận thay đổi ngay trong phiên hiện tại. Bài gốc lưu ý: nếu `~/.claude/skills` mới được tạo trong phiên này và bạn đã phải chạy `/reload-skills`, hãy chạy lại sau mỗi thay đổi.

## Ví dụ code

File `~/.claude/skills/pr-description/SKILL.md`:

```markdown
---
name: pr-description
description: Writes pull request descriptions. Use when creating a PR, writing a PR, or when the user asks to summarize changes for a pull request.
---
When writing a PR description:

1. Run `git diff main...HEAD` to see all changes on this branch
2. Write a description following this format:

## What
One sentence explaining what this PR does.

## Why
Brief context on why this change is needed

## Changes
- Bullet points of specific changes made
- Group related changes together
- Mention any files deleted or renamed
```

## Lưu ý

- Câu bẫy: "skill project luôn thắng vì gần code nhất". Sai: thứ tự là Enterprise → Personal → Project. Skill cá nhân cùng tên sẽ che skill dự án.
- Description nên liệt kê nhiều cách người dùng hay nói ("creating a PR", "writing a PR", "summarize changes"), vì đó là thứ Claude dùng để khớp.
- Tài liệu Claude Code còn có trường `when_to_use` để thêm câu kích hoạt; `description` cộng `when_to_use` bị cắt ở 1.536 ký tự trong danh sách skill, nên đặt ý chính lên đầu.

## Tự kiểm tra

1. Khi khởi động, Claude Code nạp gì từ mỗi skill?
   - A. Toàn bộ `SKILL.md` và file đi kèm.
   - B. Chỉ `name` và `description`.
   - C. Chỉ phần chỉ dẫn.
   - D. Không nạp gì cho tới khi bạn gõ `/skills`.
2. Skill `code-review` có ở cả enterprise, personal và project. Bản nào được dùng?
   - A. Project.
   - B. Personal.
   - C. Enterprise.
   - D. Bản sửa gần nhất.
3. Bạn vừa thêm skill mới nhưng nó chưa xuất hiện. Nên làm gì trước?
   - A. Cài lại Claude Code.
   - B. Chạy `/reload-skills`.
   - C. Xoá CLAUDE.md.
   - D. Đổi tên file thành `skill.md`.

<details>
<summary>Đáp án</summary>

1. B: nội dung đầy đủ chỉ nạp khi khớp.
2. C: enterprise có ưu tiên cao nhất.
3. B: tên file phải đúng `SKILL.md`, nên D làm hỏng thêm.

</details>

## Nguồn

- [Creating your first skill](https://academy.claude.com/courses/introduction-to-agent-skills/creating-your-first-skill)
- [Claude Code: Extend Claude with skills](https://code.claude.com/docs/en/skills)

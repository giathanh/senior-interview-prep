# W3-I03 · Cấu hình và skill nhiều file (Configuration and multi-file skills)

> **Khoá:** Introduction to agent skills · **Bài gốc:** Configuration and multi-file skills ([link](https://academy.claude.com/courses/introduction-to-agent-skills/configuration-and-multi-file-skills)) · **Đọc:** ~6 phút

## Bạn sẽ học được gì

- Nắm các trường frontmatter chính: `name`, `description`, `allowed-tools`, `model`.
- Viết description kích hoạt đáng tin cậy, và cấp quyền tool trước một cách an toàn.
- Tổ chức skill lớn bằng progressive disclosure (tiết lộ dần) và script.

## Nội dung chính

### Các trường metadata

Chuẩn mở Agent Skills định nghĩa các trường lõi; Claude Code thêm nhiều trường riêng như `model`. Trong Claude Code, **mọi trường đều tuỳ chọn**, chỉ `description` được khuyến nghị.

| Trường | Ý nghĩa |
|---|---|
| `name` | Định danh; mặc định là tên thư mục. Khi tải lên Claude.ai hoặc Claude API thì bắt buộc: chữ thường, số, gạch nối, tối đa 64 ký tự |
| `description` | Cho Claude biết khi nào dùng skill; trường quan trọng nhất. Khi tải lên Claude.ai hoặc API thì bắt buộc, tối đa 1.024 ký tự |
| `allowed-tools` | Cấp quyền trước cho các tool, Claude dùng không cần hỏi khi skill đang hoạt động |
| `model` | Model cho **một lượt** khi bạn mở đầu tin nhắn bằng `/ten-skill` |

Khi Claude tự chạy skill, phiên giữ nguyên model của nó.

### Viết description hiệu quả

"Giúp về tài liệu" là quá mơ hồ. Description tốt trả lời **hai câu hỏi**:

1. Skill **làm gì**?
2. Khi nào Claude **nên dùng** nó?

Nếu skill không kích hoạt như mong đợi, thêm từ khoá khớp với cách bạn thật sự diễn đạt yêu cầu.

### Cấp quyền trước với `allowed-tools`

`allowed-tools` cấp quyền trước cho các tool liệt kê, **trong phần còn lại của lượt đã gọi skill**; quyền bị xoá khi bạn gửi tin nhắn tiếp theo.

Hai điểm dễ hiểu nhầm:

- `allowed-tools` **không giới hạn** Claude trong danh sách đó. Tool khác vẫn dùng được, chỉ là đi qua cơ chế xin quyền bình thường.
- Ghi `Bash` trần là cấp quyền chạy **mọi** lệnh shell. Chỉ dùng cho skill bạn tin, hoặc thu hẹp bằng mẫu như `Bash(git status *)`.

Bỏ `allowed-tools` thì không tool nào được cấp trước. Muốn làm ngược lại, tức **lấy bớt** tool khi skill hoạt động, dùng trường riêng của Claude Code là `disallowed-tools`.

### Progressive disclosure

Skill dùng chung ngữ cảnh với hội thoại; nhồi mọi thứ vào một `SKILL.md` 2.000 dòng vừa tốn ngữ cảnh vừa khó bảo trì.

Giải pháp: giữ chỉ dẫn cốt lõi trong `SKILL.md`, đưa tài liệu chi tiết ra file riêng mà Claude **chỉ đọc khi cần**. Chuẩn mở gợi ý:

- `scripts/`: code chạy được.
- `references/`: tài liệu bổ sung.
- `assets/`: ảnh, mẫu, file dữ liệu.

Trong `SKILL.md`, link tới file phụ kèm chỉ dẫn rõ **khi nào** đọc. Ví dụ Claude chỉ đọc `architecture-guide.md` khi có người hỏi về thiết kế hệ thống; nếu họ hỏi nên thêm component ở đâu, file đó không bao giờ được nạp.

Quy tắc: **giữ `SKILL.md` dưới 500 dòng**.

### Dùng script hiệu quả

Script có thể **chạy mà không nạp nội dung vào ngữ cảnh**: chỉ output tốn token. Hãy bảo Claude **chạy** script, không **đọc** nó. Hợp cho kiểm tra môi trường, biến đổi dữ liệu cần nhất quán, và thao tác mà code đã test đáng tin hơn code sinh mới.

## Ví dụ code

Cấu trúc thư mục:

```text
codebase-onboarding/
├── SKILL.md
├── references/
│   └── architecture-guide.md
└── scripts/
    └── check-env.sh
```

File `SKILL.md`:

```markdown
---
name: codebase-onboarding
description: Helps new developers understand how the system works. Use when someone asks where code lives, how modules connect, or how to set up the project.
allowed-tools: Read, Grep, Glob, Bash(./scripts/check-env.sh)
model: sonnet
---
Answer questions about this codebase for new developers.

- Before setup questions, run `scripts/check-env.sh` and report its output.
  Do not read the script.
- Only for questions about system design or module boundaries, read
  [references/architecture-guide.md](references/architecture-guide.md).
- For "where should I add X" questions, search with Grep and Glob instead.
```

## Lưu ý

- Câu bẫy phỏng vấn: "`allowed-tools` giới hạn skill chỉ dùng các tool liệt kê". Sai: nó **cấp quyền trước**, không giới hạn. Muốn lấy bớt tool, dùng `disallowed-tools`.
- Tài liệu Claude Code cảnh báo: `allowed-tools` của skill dự án được áp dụng kể cả khi chạy `-p` trong thư mục chưa tin cậy. Hãy đọc `allowed-tools` của skill trong repo lạ trước khi chạy Claude Code ở đó.
- Ngoài Claude Code (tải lên claude.ai, Skills API), chỉ các trường của chuẩn Agent Skills được chấp nhận, như `name`, `description`, `license`, `compatibility`, `metadata`, `allowed-tools`. Trường riêng như `model` sẽ gây lỗi.

## Tự kiểm tra

1. Description tốt cần trả lời hai câu hỏi nào?
   - A. Ai viết skill và viết khi nào?
   - B. Skill làm gì và khi nào nên dùng?
   - C. Skill dài bao nhiêu và dùng model nào?
   - D. Skill thuộc dự án nào và version nào?
2. Skill có `allowed-tools: Read, Grep`. Claude cần sửa một file trong lúc skill hoạt động. Điều gì xảy ra?
   - A. Claude không thể sửa file.
   - B. Claude sửa được, nhưng việc sửa đi qua cơ chế xin quyền bình thường.
   - C. Skill bị tắt.
   - D. Claude tự thêm `Edit` vào `allowed-tools`.
3. Vì sao bảo Claude **chạy** script thay vì **đọc** script?
   - A. Script đọc được thì chạy chậm hơn.
   - B. Chỉ output tốn token, nội dung script không vào ngữ cảnh.
   - C. Claude không đọc được file `.sh`.
   - D. Để tránh lỗi quyền.

<details>
<summary>Đáp án</summary>

1. B: làm gì và khi nào dùng.
2. B: `allowed-tools` không giới hạn tool.
3. B: tiết kiệm ngữ cảnh.

</details>

## Nguồn

- [Configuration and multi-file skills](https://academy.claude.com/courses/introduction-to-agent-skills/configuration-and-multi-file-skills)
- [Claude Code: Extend Claude with skills](https://code.claude.com/docs/en/skills)

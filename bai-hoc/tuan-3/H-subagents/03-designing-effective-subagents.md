# W3-H03 · Thiết kế subagent hiệu quả (Designing effective subagents)

> **Khoá:** Introduction to subagents · **Bài gốc:** Designing effective subagents ([link](https://academy.claude.com/courses/introduction-to-subagents/designing-effective-subagents)) · **Đọc:** ~6 phút

## Bạn sẽ học được gì

- Hiểu `name` và `description` được agent chính dùng thế nào, và vì sao `description` định hình cả lời giao việc.
- Định nghĩa định dạng đầu ra để subagent biết khi nào dừng.
- Yêu cầu subagent báo cáo trở ngại và giới hạn tool cho đúng vai trò.

## Nội dung chính

Subagent cấu hình kém sẽ đi lan man, chạy quá lâu, hoặc trả về thứ agent chính không dùng được. Cách khắc phục gói gọn trong bốn điểm: mô tả tốt, định dạng đầu ra, báo cáo trở ngại, giới hạn tool.

### Dữ liệu cấu hình được dùng thế nào

Khi bạn gửi tin nhắn, **`name` và `description` của mọi subagent** được đưa vào system prompt của agent chính. Agent chính dựa vào đó để quyết định gọi subagent nào và lúc nào. Muốn kiểm soát việc tự kích hoạt, hãy chỉnh hai trường này.

`description` còn có vai trò thứ hai: khi gọi subagent, agent chính **viết một prompt giao việc**, và nó dựa vào `description` để viết prompt đó. Vậy `description` không chỉ quyết định *khi nào* subagent chạy, mà còn định hình *subagent được dặn làm gì*.

### Viết description để định hình lời giao việc

Với subagent review code có description chung chung, agent chính có thể giao việc kiểu "dùng git diff để tìm thay đổi hiện tại". Mơ hồ: subagent phải tự đoán file nào quan trọng.

Thêm vào description câu như *"You must tell the agent precisely which files you want it to review"*, agent chính sẽ viết prompt giao việc liệt kê **đúng các file cần review**.

Tương tự, thêm *"return sources that can be cited"* vào description của subagent tìm kiếm web, agent chính sẽ đưa yêu cầu đó vào lời giao việc.

### Định nghĩa định dạng đầu ra

Đây là **cải tiến quan trọng nhất**. Định dạng đầu ra trong system prompt giúp:

- **Tạo điểm dừng tự nhiên**: subagent biết đã xong khi điền đủ các mục.
- **Tránh chạy quá lâu**: không có định dạng, subagent khó quyết định đã nghiên cứu đủ chưa và thường chạy lâu hơn cần thiết.

Định dạng gợi ý cho subagent review code: Summary, Critical Issues, Major Issues, Minor Issues, Recommendations, Approval Status (xem ví dụ code bên dưới).

### Báo cáo trở ngại

Khi subagent tìm ra cách vượt khó, như sửa được lỗi phụ thuộc hay phát hiện lệnh cần cờ đặc biệt, chi tiết đó **phải có trong bản tóm tắt**. Nếu không, luồng chính phải tự khám phá lại, tốn thời gian và token. Những thứ cần nêu:

- Lỗi cài đặt hoặc đặc thù môi trường.
- Cách vượt khó tìm được trong lúc làm.
- Lệnh cần cờ hoặc cấu hình đặc biệt.
- Thư viện hoặc import gây lỗi.

Cách chắc chắn nhất: thêm mục **"Obstacles Encountered"** vào định dạng đầu ra.

### Giới hạn quyền dùng tool

Chỉ cấp tool subagent thật sự cần. Việc này tránh tác dụng phụ ngoài ý muốn, và làm vai trò mỗi subagent rõ hơn khi có nhiều subagent.

| Loại subagent | Tool | Lý do |
|---|---|---|
| Nghiên cứu, chỉ đọc | `Glob`, `Grep`, `Read` | Không thể vô tình sửa file |
| Review code | Thêm `Bash` | Cần chạy `git diff`, vẫn không cần `Edit`/`Write` |
| Sửa style, sửa code | Thêm `Edit`, `Write` | Việc của nó là thay đổi code |

## Ví dụ code

```markdown
---
name: code-reviewer
description: Use proactively after code changes. You must tell the agent precisely which files you want it to review.
tools: Bash, Glob, Grep, Read
model: sonnet
---
You are a code reviewer. Review only the files named in your task.

Provide your review in this format:
- Summary: what you reviewed and overall assessment
- Critical Issues: security vulnerabilities, data integrity risks, logic errors
- Major Issues: quality problems, architecture misalignment, performance
- Minor Issues: style, documentation gaps, small optimizations
- Recommendations: refactoring or best practices to apply
- Approval Status: ready to merge, or requires changes
- Obstacles Encountered: setup issues, workarounds, environment quirks,
  commands that needed special flags, dependencies or imports that caused problems
```

## Lưu ý

- Câu bẫy: "description chỉ là mô tả cho người đọc". Sai: description vừa quyết định khi nào subagent được gọi, vừa định hướng prompt giao việc.
- Ngoài `tools`, tài liệu Claude Code còn có `disallowedTools` để loại tool khỏi danh sách thừa hưởng, và `maxTurns` để chặn số vòng; khi chạm giới hạn, kết quả được đánh dấu là chưa hoàn chỉnh.
- Liên hệ bài [W3-B9-05](../B9-agents-workflows/05-agents-and-tools.md): ở đó khuyên tool tổng quát để agent linh hoạt; ở đây giới hạn tool vì mỗi subagent có vai trò hẹp. Hai lời khuyên không mâu thuẫn.

## Tự kiểm tra

1. Theo bài, cải tiến quan trọng nhất cho một subagent là gì?
   - A. Chọn model mạnh nhất.
   - B. Định nghĩa định dạng đầu ra trong system prompt.
   - C. Cấp mọi tool.
   - D. Đặt tên thật dài.
2. Vì sao thêm "You must tell the agent precisely which files to review" vào description lại hiệu quả?
   - A. Vì subagent đọc description trong system prompt của nó.
   - B. Vì agent chính dùng description để viết prompt giao việc, nên sẽ liệt kê file cụ thể.
   - C. Vì Claude Code tự chạy `git diff`.
   - D. Vì description bị bỏ qua.
3. Subagent nghiên cứu chỉ đọc nên có tool nào?
   - A. `Edit`, `Write`.
   - B. `Glob`, `Grep`, `Read`.
   - C. Mọi tool.
   - D. Chỉ `Bash`.

<details>
<summary>Đáp án</summary>

1. B: tạo điểm dừng và tránh chạy quá lâu.
2. B: description định hình lời giao việc.
3. B: không thể vô tình sửa file.

</details>

## Nguồn

- [Designing effective subagents](https://academy.claude.com/courses/introduction-to-subagents/designing-effective-subagents)
- [Claude Code: Create custom subagents](https://code.claude.com/docs/en/sub-agents)

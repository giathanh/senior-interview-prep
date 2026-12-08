# W4-J01 · Claude Code là gì (What is Claude Code?)

> **Khoá:** Claude Code 101 · **Bài gốc:** What is Claude Code? ([link](https://academy.claude.com/courses/claude-code-101/what-is-claude-code)) · **Đọc:** ~5 phút

## Bạn sẽ học được gì

- Định nghĩa Claude Code và giải thích vì sao nó là một agent chứ không phải công cụ gợi ý code.
- Kể tên các nơi bạn dùng được Claude Code và những việc nó làm tốt.
- Nắm ba khái niệm cần nhớ khi làm việc với Claude Code: context window, quyền và lỗi sai.

## Nội dung chính

Đây là bài chính về Claude Code trong tuần 4. Bài [W1-A13](../../tuan-1/A-claude-platform-101/13-building-with-claude-code.md) đã giới thiệu sơ lược. Bài này đi lại từ đầu, chậm hơn, làm nền cho cả khoá.

### Agent là gì, và Claude Code là agent như thế nào

**Agent** là phần mềm tự hành động để đạt một mục tiêu. Thường đó là một model ngôn ngữ chạy trong vòng lặp và được cấp **tool** (công cụ mà model có thể yêu cầu chạy). Model không chỉ trả lời bằng chữ. Nó quyết định bước tiếp theo: đọc file nào, chạy lệnh gì, sửa chỗ nào.

**Claude Code** là một agent lập trình. Nó làm được những việc sau:

- **Đọc codebase:** tìm file, đọc code, lần theo lời gọi hàm.
- **Sửa file:** sửa một chỗ, hoặc refactor đồng loạt nhiều file.
- **Chạy lệnh:** build, chạy test, đọc kết quả rồi tự sửa tiếp.
- **Kết nối công cụ khác:** tra tài liệu trên web, dùng MCP server, git.

Khác biệt với công cụ tự hoàn thành code (autocomplete) nằm ở phạm vi. Autocomplete chỉ thấy file đang mở và đoán dòng tiếp theo. Claude Code nhận một mục tiêu ("sửa test đăng nhập đang lỗi") rồi tự đi tìm, sửa và kiểm tra.

### Dùng Claude Code ở đâu

| Giao diện | Phù hợp khi |
|---|---|
| Terminal (CLI) | Bạn muốn có tính năng mới sớm nhất, làm việc trực tiếp trên máy |
| VS Code, JetBrains | Bạn muốn xem diff và làm việc ngay trong IDE |
| Claude Desktop | Bạn muốn giao việc chạy nền, theo dõi nhiều phiên |
| Web (`claude.ai/code`) | Bạn làm với repo GitHub từ xa, không cần máy local |

Mọi giao diện dùng chung một vòng lặp agent. Chỉ khác nơi chạy và cách bạn tương tác. Bài [W4-J03](03-installing-claude-code.md) hướng dẫn cài từng loại.

### Ví dụ việc giao cho Claude Code

- "Giải thích luồng xử lý thanh toán trong thư mục `billing/`." Claude đọc file, tóm tắt, chỉ ra hàm quan trọng.
- "Test `test_refund` đang fail, tìm nguyên nhân và sửa." Claude chạy test, đọc stack trace, sửa code, chạy lại.
- "Đổi tên hàm `get_user` thành `fetch_user` ở mọi nơi." Claude tìm mọi chỗ dùng và sửa đồng loạt.
- "Thư viện X vừa ra bản mới, cập nhật cách gọi theo tài liệu mới." Claude tra web rồi sửa.

### Ba khái niệm cần nhớ

**1. Context window (cửa sổ ngữ cảnh) có giới hạn.** Đây là "bộ nhớ làm việc" của Claude. Mọi file đã đọc, lệnh đã chạy, tin nhắn đã gửi đều chiếm chỗ. Khi gần đầy, Claude Code tự nén hội thoại và có thể mất chi tiết. Bài [W4-J06](06-context-management.md) nói cách quản lý.

**2. Bạn quyết định mức quyền.** Claude Code có nhiều **chế độ quyền** (permission mode): từ hỏi trước mỗi lần sửa file, đến tự động hoàn toàn. Chế độ auto có thêm một lớp kiểm tra an toàn chạy nền để chặn hành động nguy hiểm. Bạn chọn mức tự chủ hợp với việc đang làm. Chi tiết ở bài [W4-J02](02-how-claude-code-works.md).

**3. Claude có thể sai.** Nó có thể hiểu sai ý bạn, thêm bug, hoặc làm phức tạp hơn mức cần (over-engineer). Vì vậy bạn luôn cần đọc diff và kiểm tra kết quả. Bài [W4-J07](07-code-review.md) bàn cách review.

## Lưu ý

- Câu bẫy: "Claude Code chỉ là autocomplete trong terminal". Sai. Nó là agent: tự đọc, tự hành động, tự kiểm tra trong vòng lặp.
- Câu bẫy: "Claude Code nhớ mọi thứ từ phiên trước". Sai. Mỗi phiên mới bắt đầu với context trống. Kiến thức cần giữ lâu dài đặt trong `CLAUDE.md` (xem [W4-J08](08-the-claude-md-file.md)).
- Chế độ tự động không có nghĩa là không cần kiểm tra. Bạn vẫn chịu trách nhiệm với code được merge.
- Đề thi chỉ có khoảng 3% về Claude Code, nhưng các khái niệm agent, tool và context ở đây xuất hiện ở nhiều phần thi khác.

## Tự kiểm tra

1. Điều gì làm Claude Code là một agent?
   - A. Nó gợi ý dòng code tiếp theo trong file đang mở.
   - B. Nó là model chạy trong vòng lặp, có tool để đọc file, sửa file và chạy lệnh nhằm đạt mục tiêu.
   - C. Nó chỉ chạy được trên web.
   - D. Nó có bộ nhớ vĩnh viễn giữa các phiên.
2. Context window trong Claude Code đóng vai trò gì?
   - A. Thư mục chứa file cấu hình.
   - B. Bộ nhớ làm việc có giới hạn, chứa file đã đọc, lệnh đã chạy và tin nhắn.
   - C. Danh sách các quyền được cấp.
   - D. Lịch sử commit git.
3. Bạn cần làm việc với một repo GitHub khi không có máy tính cá nhân. Giao diện nào phù hợp?
   - A. Plugin JetBrains.
   - B. Terminal trên máy local.
   - C. Claude Code trên web (`claude.ai/code`).
   - D. Không dùng được Claude Code.

<details>
<summary>Đáp án</summary>

1. B: agent là model chạy vòng lặp với tool để tự hành động hướng tới mục tiêu.
2. B: context window là bộ nhớ làm việc hữu hạn; đầy thì hội thoại bị nén.
3. C: bản web làm việc với repo GitHub từ xa.

</details>

## Nguồn

- [What is Claude Code?](https://academy.claude.com/courses/claude-code-101/what-is-claude-code)
- [Claude Code overview](https://code.claude.com/docs/en/overview)
- [How Claude Code works](https://code.claude.com/docs/en/how-claude-code-works)

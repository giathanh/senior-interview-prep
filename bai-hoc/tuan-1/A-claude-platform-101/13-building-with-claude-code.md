# W1-A13 · Xây dựng phần mềm với Claude Code

> **Khoá:** Claude Platform 101 · **Bài gốc:** Building with Claude Code ([link](https://academy.claude.com/courses/claude-platform-101)) · **Đọc:** ~4 phút

## Bạn sẽ học được gì

- Hiểu Claude Code là gì và cách vòng lặp agent ba pha hoạt động trên codebase.
- Nắm nhóm công cụ tích hợp, các cơ chế mở rộng và ba môi trường thực thi.
- Biết vai trò của `CLAUDE.md`, cách quản lý phiên và chạy không tương tác trong CI/CD.

## Nội dung chính

**Claude Code** là công cụ lập trình dạng agent (hệ thống để model tự quyết định các bước và tool) chạy trên terminal, IDE (VS Code, JetBrains), ứng dụng desktop, trình duyệt và CI/CD. Khác với công cụ tự hoàn thành mã chỉ thấy tệp đang mở, Claude Code đọc cả dự án, sửa nhiều tệp đồng bộ, chạy test và thao tác git.

### Vòng lặp agent và bộ công cụ

Khi nhận tác vụ (ví dụ "sửa lỗi bài test đăng nhập"), Claude Code chạy **vòng lặp agent** qua ba pha linh hoạt: **thu thập ngữ cảnh** (tìm và đọc tệp liên quan), **thực thi hành động** (sửa mã, chạy lệnh) và **xác minh kết quả** (chạy lại test, đọc lỗi để tự điều chỉnh). Bạn có thể ngắt bất cứ lúc nào để đổi hướng.

| Nhóm năng lực | Ví dụ hành động |
|---|---|
| **Tệp & tìm kiếm** | Đọc, tạo, sửa tệp; tìm theo tên hoặc regex khắp dự án |
| **Thực thi shell** | Chạy lệnh build, test, quản lý gói và git |
| **Web** | Tra tài liệu mới, tìm thông báo lỗi |
| **Mở rộng** | Nạp **skill** (gói hướng dẫn và script), nối **MCP** (Model Context Protocol), chạy **hook** (lệnh tự động theo sự kiện), gọi **subagent (agent phụ)** |

### Môi trường chạy và chế độ headless

Mọi giao diện dùng chung một vòng lặp agent, chỉ khác nơi thực thi:
- **Local:** chạy trên máy bạn (mặc định), truy cập trực tiếp tệp và công cụ cục bộ.
- **Cloud:** chạy trên máy ảo Anthropic hoặc hạ tầng tự vận hành cho tác vụ dài.
- **Remote Control:** thực thi cục bộ nhưng điều khiển từ trình duyệt.

Ngoài phiên tương tác (`claude`), bạn có thể dùng **chạy không tương tác (headless)** với `claude -p "<yêu cầu>"` để tích hợp vào script shell hoặc CI/CD. Chi tiết về hooks, subagents, headless và bảo mật sẽ học sâu ở tuần 4 (nhóm J, K).

## Lưu ý

- **Lưu quy tắc bền vững trong `CLAUDE.md`:** mỗi phiên mới mở một context window (cửa sổ ngữ cảnh) trống, còn phiên dài tự nén ngữ cảnh khi đầy. Đặt chuẩn dự án trong `CLAUDE.md` giúp Claude đọc lại ở mọi phiên.
- **Quản lý phiên:** mỗi phiên gắn với thư mục làm việc; dùng `claude --continue` hoặc `--resume` để nối tiếp, `--fork-session` để rẽ nhánh, và dùng `git worktree` khi chạy nhiều phiên song song trên nhiều nhánh.
- **Chế độ quyền (permission mode):** mặc định Claude Code xin phép trước khi ghi tệp hoặc chạy lệnh nhạy cảm; khi chạy trong CI/CD cần giới hạn quyền rõ ràng.

## Tự kiểm tra

1. Ba pha cốt lõi trong vòng lặp agent của Claude Code là gì?
   - A. Biên dịch, đóng gói và phát hành.
   - B. Thu thập ngữ cảnh, thực thi hành động và xác minh kết quả.
   - C. Tạo prompt, chia đoạn và tạo embedding.
   - D. Chỉ đọc một tệp rồi gợi ý dòng tiếp theo.
2. Vì sao nên đặt quy ước dự án vào `CLAUDE.md` thay vì chỉ nhắc ở đầu cuộc trò chuyện?
   - A. Vì Claude Code bỏ qua tin nhắn đầu tiên.
   - B. Vì `CLAUDE.md` được nạp ở mọi phiên mới và không bị trôi khi phiên dài nén ngữ cảnh.
   - C. Vì `CLAUDE.md` giảm một nửa giá token.
   - D. Vì không có `CLAUDE.md` thì không sửa được tệp.
3. Cách chuẩn để chạy Claude Code trong script hoặc CI/CD không cần nhập liệu tương tác là gì?
   - A. Mở web và sao chép tay kết quả.
   - B. Dùng chế độ headless với lệnh `claude -p "<yêu cầu>"`.
   - C. Tắt toàn bộ công cụ tích hợp.
   - D. Sửa trực tiếp tệp JSONL trong `~/.claude/`.

<details>
<summary>Đáp án</summary>

1. B: Claude Code lặp qua thu thập ngữ cảnh, thực thi hành động và xác minh kết quả cho đến khi hoàn tất tác vụ.
2. B: `CLAUDE.md` cung cấp chỉ dẫn bền vững qua mọi phiên và tránh thất lạc khi ngữ cảnh bị nén.
3. B: Cờ `claude -p` chạy chế độ không tương tác (headless), phù hợp cho script và đường ống CI/CD.

</details>

## Nguồn

- [Claude Platform 101](https://academy.claude.com/courses/claude-platform-101)
- [Claude Code overview](https://code.claude.com/docs/en/overview)
- [How Claude Code works](https://code.claude.com/docs/en/how-claude-code-works)
- [Run Claude Code programmatically (headless)](https://code.claude.com/docs/en/headless)
- Viết dựa trên tài liệu chính thức, không xem được nội dung bài giảng.

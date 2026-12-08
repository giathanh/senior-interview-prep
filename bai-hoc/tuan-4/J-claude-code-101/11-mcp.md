# W4-J11 · MCP trong Claude Code (MCP)

> **Khoá:** Claude Code 101 · **Bài gốc:** MCP ([link](https://academy.claude.com/courses/claude-code-101/mcp)) · **Đọc:** ~7 phút

## Bạn sẽ học được gì

- Thêm MCP server vào Claude Code bằng `claude mcp add`, phân biệt server HTTP và stdio.
- Chọn đúng phạm vi cài đặt: local, user, project.
- Quản lý server bằng `/mcp` và giảm chi phí context mà MCP server gây ra.

## Nội dung chính

Đây là bài chính về việc **dùng** MCP server trong Claude Code. Khái niệm MCP (Model Context Protocol, chuẩn kết nối ứng dụng AI với dữ liệu và công cụ) và cách **viết** server đã có ở tuần 3, bắt đầu từ [W3-B7-01](../../tuan-3/B7-mcp/01-introducing-mcp.md). Ở đây Claude Code đóng vai **client**: nó kết nối tới server và dùng tool mà server cung cấp.

### Vì sao cần MCP trong Claude Code

Claude Code có sẵn tool đọc file, chạy shell, tra web. MCP mở rộng nó tới hệ thống bên ngoài:

- Server **Linear** hoặc **Jira**: Claude đọc nội dung ticket rồi sửa code theo yêu cầu trong đó.
- Server **Context7**: lấy tài liệu thư viện bản mới nhất, tránh dùng API đã cũ.
- Server **Playwright**: Claude mở trình duyệt để kiểm tra giao diện.
- Server **Sentry**: Claude đọc stack trace của lỗi trên production.

### Thêm server: HTTP và stdio

| Loại | Chạy ở đâu | Lệnh |
|---|---|---|
| HTTP | Dịch vụ từ xa, có URL | `claude mcp add --transport http <tên> <url>` |
| stdio | Tiến trình trên máy bạn | `claude mcp add <tên> -- <lệnh khởi động server>` |

```bash
# Server từ xa qua HTTP
claude mcp add --transport http notion https://mcp.notion.com/mcp

# Server local qua stdio, truyền biến môi trường bằng --env
claude mcp add --transport stdio --env GITHUB_TOKEN=xxx github -- npx -y <tên-gói-server>

# Kiểm tra
claude mcp list
claude mcp get notion
claude mcp remove notion
```

Với server stdio, dấu `--` rất quan trọng. Mọi thứ **trước** `--` là tuỳ chọn của Claude Code (`--transport`, `--env`, `--scope`). Mọi thứ **sau** `--` là lệnh chạy server, được truyền nguyên vẹn. Thiếu `--`, cờ `-y` của `npx` sẽ bị Claude Code hiểu nhầm là tuỳ chọn của chính nó.

Server HTTP từ xa thường cần đăng nhập OAuth. Bạn xác thực trong `/mcp` khi server báo cần xác thực.

### Ba phạm vi cài đặt

| Phạm vi | Cờ | Lưu ở | Ai dùng |
|---|---|---|---|
| Local (mặc định) | `--scope local` | `~/.claude.json`, theo đường dẫn dự án | Chỉ bạn, chỉ dự án này |
| User | `--scope user` | `~/.claude.json` | Chỉ bạn, mọi dự án |
| Project | `--scope project` | `.mcp.json` ở gốc repo, commit vào git | Cả nhóm |

Cách chọn:

- Server thử nghiệm, hoặc có credential riêng của bạn → **local**.
- Công cụ bạn dùng ở mọi nơi, như Context7 → **user**.
- Server cả nhóm cần, như tracker của dự án → **project**, để ai clone repo cũng có cùng cấu hình.

Server trong `.mcp.json` cần mỗi người **duyệt** lần đầu khi mở Claude Code trong thư mục đó. Đây là lớp bảo vệ: một repo clone về không thể tự bật server mà bạn chưa đồng ý. Đừng ghi API key thẳng vào `.mcp.json`; dùng biến môi trường dạng `${GITHUB_TOKEN}`.

### Quản lý bằng /mcp

Trong phiên làm việc, `/mcp` liệt kê các server đã kết nối và trạng thái của chúng. Mở chi tiết một server để xem tool nó cung cấp, kết nối lại, hoặc tắt server.

### MCP tốn context

Mỗi server đã kết nối đưa tên tool và hướng dẫn của nó vào context, **kể cả khi không dùng**. Theo tài liệu, tool search bật mặc định: định nghĩa đầy đủ của tool chỉ được nạp khi Claude thật sự cần. Dù vậy, nhiều server vẫn tốn chỗ. Ba cách giảm:

1. **Tắt server không liên quan** tới dự án hiện tại bằng `/mcp`.
2. **Ưu tiên CLI nếu có.** Với GitHub hay AWS, Claude gọi thẳng `gh` hoặc `aws` qua shell, không tốn chỗ cho danh sách tool.
3. **Kèm một skill** hướng dẫn cách dùng server, để Claude dùng đúng ngay từ đầu thay vì thử sai.

## Lưu ý

- Câu bẫy: "MCP server chỉ tốn context khi được gọi". Sai. Tên tool và hướng dẫn của server luôn có mặt trong context.
- Câu bẫy: "local scope lưu trong thư mục dự án". Sai. Local scope của MCP lưu trong `~/.claude.json` ở thư mục home, khác với `.claude/settings.local.json`.
- Quên `--` trước lệnh stdio là lỗi hay gặp nhất khi thêm server.
- MCP server có thể đọc dữ liệu và chạy hành động thật. Chỉ cài server từ nguồn tin cậy, vì nội dung server trả về có thể chứa prompt injection (xem [W4-M01](../M-bao-mat/01-prompt-injection-va-cach-phong.md)).

## Tự kiểm tra

1. Bạn muốn cả nhóm có cùng MCP server cho tracker của dự án. Dùng phạm vi nào?
   - A. `--scope local`
   - B. `--scope user`
   - C. `--scope project`, tạo `.mcp.json` và commit.
   - D. Mỗi người tự thêm bằng tay.
2. Lệnh `claude mcp add myserver npx -y some-package` bị lỗi. Nguyên nhân có thể nhất?
   - A. Thiếu `--transport http`.
   - B. Thiếu `--` để tách tuỳ chọn của Claude Code khỏi lệnh khởi động server.
   - C. Tên server không được có chữ "server".
   - D. `npx` không được hỗ trợ.
3. Cách nào giảm chi phí context do MCP gây ra?
   - A. Thêm càng nhiều server càng tốt.
   - B. Tắt server không dùng, và dùng CLI như `gh` khi có thể.
   - C. Chuyển tất cả server sang user scope.
   - D. Chạy `/compact` trước khi thêm server.

<details>
<summary>Đáp án</summary>

1. C: `.mcp.json` commit vào repo để cả nhóm dùng chung.
2. B: không có `--`, cờ `-y` bị Claude Code đọc như tuỳ chọn của nó.
3. B: server không dùng vẫn chiếm context, CLI không thêm danh sách tool.

</details>

## Nguồn

- [MCP](https://academy.claude.com/courses/claude-code-101/mcp)
- [Connect Claude Code to tools via MCP](https://code.claude.com/docs/en/mcp)

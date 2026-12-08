# W4-B8-04 · Thêm MCP server vào Claude Code (Adding MCP servers to Claude Code)

> **Khoá:** Building with the Claude API · **Bài gốc:** Adding MCP servers to Claude Code ([link](https://academy.claude.com/courses/building-with-the-claude-api/enhancements-with-mcp-servers)) · **Bài chính:** [W4-J11](../J-claude-code-101/11-mcp.md)

## Phần bổ sung

Lệnh `claude mcp add`, các phạm vi và chi phí context đã có ở bài chính. Bài này nối với phần MCP ở tuần 3: bạn **tự viết** một MCP server rồi gắn nó vào Claude Code.

**Ví dụ của bài:** một server tên `documents`, viết bằng Python, chạy bằng `uv`, có tool `document_path_to_markdown` chuyển file PDF và Word sang Markdown. Đăng ký:

```bash
claude mcp add documents -- uv run main.py
```

Lần khởi động sau, Claude Code tự kết nối tới server. Khi bạn nhờ "tóm tắt file `report.pdf`", Claude gọi tool này để đọc nội dung. Đây là cách mở rộng Claude Code bằng khả năng mà nó không có sẵn.

**Nhắc lại ba thành phần của server** (xem [W3-B7-01](../../tuan-3/B7-mcp/01-introducing-mcp.md)): tool (hành động), prompt (mẫu prompt dựng sẵn) và resource (dữ liệu chỉ đọc).

**Dấu `--` là bắt buộc** với server chạy bằng lệnh. Nó tách tuỳ chọn của Claude Code khỏi lệnh chạy server. Thiếu nó, các cờ như `-y` trong `npx -y` bị Claude Code đọc nhầm thành tuỳ chọn của chính nó.

**Một số server phổ biến** bài giảng gợi ý: Sentry (lỗi production), Playwright (điều khiển trình duyệt), Figma (đọc thiết kế), Atlassian (Jira, Confluence), Firecrawl (thu thập web), Slack.

## Nguồn

- [Adding MCP servers to Claude Code](https://academy.claude.com/courses/building-with-the-claude-api/enhancements-with-mcp-servers)
- [Connect Claude Code to tools via MCP](https://code.claude.com/docs/en/mcp)

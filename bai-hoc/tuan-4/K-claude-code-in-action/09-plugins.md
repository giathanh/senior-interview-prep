# W4-K09 · Plugin (Plugins)

> **Khoá:** Claude Code in Action · **Bài gốc:** Plugins ([link](https://academy.claude.com/courses/claude-code-in-action/plugins)) · **Đọc:** ~7 phút

## Bạn sẽ học được gì

- Giải thích plugin là gì và nó gói những thành phần nào.
- Cài plugin từ marketplace, và kiểm tra plugin trước khi cài vì lý do bảo mật.
- Đóng gói cấu hình `.claude` của bạn thành một plugin để chia sẻ cho nhóm.

## Nội dung chính

### Plugin là gì

**Plugin** là một gói cài đặt được, gom nhiều thành phần mở rộng của Claude Code lại với nhau:

- Skill, subagent, hook.
- Cấu hình MCP server.
- Ngoài ra còn có thể có LSP server (máy chủ ngôn ngữ cho tính năng hiểu code), monitor chạy nền, và theme.

Bài [W3-I05](../../tuan-3/I-agent-skills/05-sharing-skills.md) đã nhắc plugin như một cách chia sẻ skill. Bài này nhìn plugin ở góc rộng hơn: cài như thế nào, rủi ro gì, và đóng gói ra sao.

Vấn đề plugin giải quyết: sau các bài trước, thư mục `.claude` của bạn có thể có skill kiểm chứng, vài subagent, hook chặn file nhạy cảm, cấu hình MCP. Muốn đồng nghiệp ở repo khác dùng y hệt, chép tay từng file là dễ sai. Plugin gói tất cả thành **một manifest, một lệnh cài**.

### Cài plugin

```text
/plugin install github@claude-plugins-official
```

Cú pháp là `<plugin>@<marketplace>`. Claude Code hiện chi tiết plugin và cho bạn chọn phạm vi cài trước khi cài. Cài xong, Claude Code báo plugin đã hoạt động, hoặc tự chạy `/reload-plugins`. Nếu được cảnh báo rằng tin nhắn kế tiếp sẽ phải đọc lại cả hội thoại (tốn token), dùng `/reload-plugins --force`.

**Marketplace** là nơi liệt kê plugin. Nhóm của bạn có thể có marketplace riêng là một repo GitHub:

```text
/plugin marketplace add your-org/claude-plugins
/plugin install verify-kit@your-org-plugins
```

Tên marketplace có thể khác tên repo. Tab Discover trong `/plugin` liệt kê plugin có sẵn; tab Installed cho xem thành phần, tắt, cập nhật hoặc gỡ plugin.

### Đọc trước khi cài

Đây là phần quan trọng nhất của bài. Plugin **chạy code với quyền của bạn**. Hook trong plugin (`PreToolUse`, `Stop`...) tự chạy khi tool khớp, dù bạn có đọc chúng hay không.

- Claude Code cảnh báo rằng Anthropic không kiểm soát nội dung plugin.
- Danh sách lúc cài **không** cho thấy hook nào sẽ chạy.
- Plugin được liệt kê trên marketplace cộng đồng chỉ có nghĩa là tác giả đã gửi lên. Marketplace chính thức được tuyển chọn riêng.

Trước khi cài plugin lạ, đọc mã nguồn theo thứ tự: `hooks/hooks.json`, `.mcp.json`, thư mục `bin/`, rồi `plugin.json` để xem hook được khai báo. Chỉ cài từ nguồn bạn tin.

### Plugin chạy cùng cấu hình của bạn

- **Hook cộng dồn:** hook của bạn và hook của plugin đều chạy.
- **Skill, agent, command có namespace** theo tên plugin, ví dụ `/verify-kit:verify`, nên không trùng tên với của bạn.

### Đóng gói plugin của riêng bạn

```text
verify-kit/
├── .claude-plugin/plugin.json
├── skills/verify-work/SKILL.md
├── agents/reviewer.md
├── hooks/
│   ├── hooks.json
│   └── protect_files.py
└── .mcp.json
```

Manifest `.claude-plugin/plugin.json` là tuỳ chọn. Chỉ `name` là bắt buộc, và nó tạo namespace cho skill. Không có manifest, các thành phần được tìm theo quy ước thư mục. Nên ghi `version` để cả nhóm theo dõi được bản cập nhật.

```json
{
  "name": "verify-kit",
  "version": "1.0.0",
  "description": "Skill kiểm chứng, reviewer và hook bảo vệ file nhạy cảm",
  "author": { "name": "Nhóm Platform" }
}
```

Các bước chuyển từ `.claude` sang plugin:

1. Chuyển object `hooks` từ `settings.json` sang `hooks/hooks.json`.
2. Chép script của hook vào `hooks/`, và đổi đường dẫn từ `${CLAUDE_PROJECT_DIR}/.claude/hooks/` thành `${CLAUDE_PLUGIN_ROOT}/hooks/`. Quên bước này thì hook không tìm thấy script, báo lỗi không chặn, và tool call vẫn chạy: hook bảo vệ của bạn mất tác dụng mà không ai biết.
3. Thử trong một phiên: `claude --plugin-dir ./verify-kit`.
4. Đưa lên marketplace của nhóm. Sau đó **xoá bản gốc** trong `.claude` và object `hooks` trong `settings.json`; nếu không, mỗi hook chạy hai lần.

## Lưu ý

- Câu bẫy: "plugin trên marketplace cộng đồng đã được Anthropic kiểm duyệt". Sai. Chỉ marketplace chính thức được tuyển chọn.
- Câu bẫy: "hook của plugin thay thế hook của tôi". Sai. Chúng cộng dồn.
- Phiên chạy trên cloud không nạp plugin bạn tự cài. Hook bảo mật quan trọng nên giữ trong repo (`.claude/settings.json` và script) để chạy ở mọi nơi.
- Plugin là một rủi ro chuỗi cung ứng (supply chain): cài plugin là tin tưởng tác giả của nó. Xem thêm ở [W4-M02](../M-bao-mat/02-guardrails-quan-ly-api-key-va-quyen.md).

## Tự kiểm tra

1. Trước khi cài một plugin lạ, nên đọc file nào trước tiên?
   - A. `README.md`
   - B. `hooks/hooks.json`, vì hook tự chạy với quyền của bạn.
   - C. `LICENSE`
   - D. Không cần đọc, marketplace đã kiểm tra.
2. Bạn chuyển hook sang plugin nhưng giữ đường dẫn `${CLAUDE_PROJECT_DIR}/.claude/hooks/check.sh`, rồi xoá thư mục `.claude/hooks`. Điều gì xảy ra?
   - A. Hook vẫn chạy bình thường.
   - B. Hook không tìm thấy script, báo lỗi không chặn, tool call vẫn chạy.
   - C. Claude Code từ chối cài plugin.
   - D. Mọi tool call bị chặn.
3. Trong `plugin.json`, trường nào bắt buộc?
   - A. `version`
   - B. `author`
   - C. `name`
   - D. `description`

<details>
<summary>Đáp án</summary>

1. B: hook chạy tự động, đây là nơi rủi ro cao nhất.
2. B: phải đổi sang `${CLAUDE_PLUGIN_ROOT}/hooks/`.
3. C: `name` là trường bắt buộc duy nhất, dùng làm namespace.

</details>

## Nguồn

- [Plugins](https://academy.claude.com/courses/claude-code-in-action/plugins)
- [Plugins overview](https://code.claude.com/docs/en/plugins/overview)
- [Install and manage plugins](https://code.claude.com/docs/en/plugins/install)

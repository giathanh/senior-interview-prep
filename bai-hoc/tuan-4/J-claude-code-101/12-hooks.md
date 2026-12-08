# W4-J12 · Hook (Hooks)

> **Khoá:** Claude Code 101 · **Bài gốc:** Hooks ([link](https://academy.claude.com/courses/claude-code-101/hooks)) · **Đọc:** ~8 phút

## Bạn sẽ học được gì

- Giải thích hook là gì và vì sao nó chắc chắn hơn một chỉ dẫn trong prompt hay `CLAUDE.md`.
- Cấu hình hook trong `settings.json` với sự kiện, matcher và lệnh.
- Viết hook `PreToolUse` chặn hành động nguy hiểm bằng exit code 2.

## Nội dung chính

Đây là bài chính về hook. Bài [W4-K05](../K-claude-code-in-action/05-hooks.md) bổ sung ví dụ nâng cao.

### Hook là gì

**Hook** là lệnh do bạn định nghĩa, Claude Code tự chạy tại một thời điểm cố định trong vòng đời phiên làm việc: trước khi gọi tool, sau khi gọi tool, khi Claude trả lời xong...

Điểm khác biệt quan trọng: hook mang tính **tất định** (deterministic). Viết "luôn chạy Prettier sau khi sửa file" vào `CLAUDE.md` là một lời nhắc; Claude thường làm theo, nhưng có thể quên. Hook thì **luôn** chạy khi sự kiện xảy ra, do Claude Code (phần khung bao quanh model) đảm bảo, không phụ thuộc model có nhớ hay không.

Quy tắc chọn: việc **phải** xảy ra mọi lần thì dùng hook. Việc cần Claude cân nhắc theo ngữ cảnh thì dùng `CLAUDE.md` hoặc skill.

### Các sự kiện chính

| Sự kiện | Chạy khi | Ví dụ dùng |
|---|---|---|
| `PreToolUse` | Trước khi một tool chạy; **chặn được** | Chặn `rm -rf`, chặn sửa file `.env` |
| `PostToolUse` | Sau khi tool chạy xong | Format code, chạy lint sau khi sửa file |
| `UserPromptSubmit` | Khi bạn gửi prompt, trước khi Claude xử lý | Thêm ngữ cảnh, chặn prompt chứa bí mật |
| `Stop` | Khi Claude trả lời xong | Chạy test, gửi thông báo |
| `Notification` | Khi Claude Code gửi thông báo | Hiện thông báo trên desktop khi Claude chờ duyệt |

Tài liệu còn nhiều sự kiện khác như `SessionStart`, `SubagentStop`, `PreCompact`.

### Cấu hình

Hook đặt trong file settings. Mỗi hook gồm: **sự kiện**, **matcher** (tuỳ chọn, lọc theo tên tool, dạng regex) và **lệnh**. Ví dụ format code bằng Prettier mỗi khi Claude sửa hoặc tạo file:

```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          {
            "type": "command",
            "command": "jq -r '.tool_input.file_path' | xargs npx prettier --write --ignore-unknown"
          }
        ]
      }
    ]
  }
}
```

Claude Code gửi thông tin sự kiện dưới dạng **JSON qua stdin** cho lệnh. Ở đây `jq` lấy đường dẫn file vừa sửa từ `tool_input.file_path`, rồi chuyển cho Prettier.

Đặt file này ở `.claude/settings.json` để commit và chia sẻ với cả nhóm. Gõ `/hooks` để xem danh sách hook đang cấu hình (chỉ xem, không sửa).

### Exit code quyết định kết quả

Với `PreToolUse`, exit code của lệnh quyết định tool có được chạy không:

| Exit code | Ý nghĩa |
|---|---|
| `0` | Không phản đối; tool đi tiếp qua luồng xin quyền bình thường |
| `2` | **Chặn**. Nội dung stderr được gửi cho Claude để nó biết lý do và đổi cách làm |
| Khác | Lỗi không chặn; hiện cho người dùng, tool vẫn chạy |

Exit 0 không có nghĩa là "cho phép". Nó chỉ là hook không phản đối; tool vẫn phải qua luật quyền và chế độ quyền như thường.

## Ví dụ code

Hook chặn Claude sửa file `.env` và file cấu hình production. Lưu ở `.claude/hooks/protect_files.py`:

```python
#!/usr/bin/env python3
"""PreToolUse hook: chặn sửa file nhạy cảm."""
import json
import sys

PROTECTED = (".env", "config/production.yaml")

# Claude Code gửi thông tin lời gọi tool qua stdin dạng JSON
event = json.load(sys.stdin)
file_path = event.get("tool_input", {}).get("file_path", "")

if any(file_path.endswith(p) for p in PROTECTED):
    # stderr được gửi cho Claude để nó hiểu vì sao bị chặn
    print(f"Không được sửa {file_path}. Hãy hỏi người dùng trước.", file=sys.stderr)
    sys.exit(2)  # 2 = chặn tool

sys.exit(0)  # không phản đối
```

Đăng ký trong `.claude/settings.json`:

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          {
            "type": "command",
            "command": "python3 \"$CLAUDE_PROJECT_DIR\"/.claude/hooks/protect_files.py"
          }
        ]
      }
    ]
  }
}
```

Biến `CLAUDE_PROJECT_DIR` trỏ tới gốc dự án, nên lệnh chạy đúng dù thư mục hiện tại là đâu.

## Lưu ý

- Hook có matcher `Edit|Write` **không** bắt được thay đổi qua lệnh shell như `sed -i` hay `echo > file`. Muốn chặn cả những cách đó, thêm hook cho tool `Bash`.
- Câu bẫy: "exit code 1 chặn tool". Sai. Chỉ exit code **2** chặn; mã khác là lỗi không chặn.
- Câu bẫy: "ghi quy tắc vào CLAUDE.md là đủ để đảm bảo". Không. Chỉ hook mới đảm bảo tất định.
- Hook chạy lệnh shell với quyền của bạn. Hook từ repo người khác cần được đọc kỹ trước khi tin. Claude Code chỉ chạy hook của dự án sau khi bạn chấp nhận hộp thoại tin cậy thư mục (workspace trust).

## Tự kiểm tra

1. Vì sao nên dùng hook thay vì ghi "luôn chạy lint sau khi sửa" vào `CLAUDE.md`?
   - A. Hook rẻ hơn về token.
   - B. Hook chạy tất định mỗi khi sự kiện xảy ra, còn chỉ dẫn trong `CLAUDE.md` có thể bị quên.
   - C. `CLAUDE.md` không đọc được chỉ dẫn về lint.
   - D. Hook làm Claude thông minh hơn.
2. Hook `PreToolUse` muốn chặn một lệnh và báo lý do cho Claude. Nó cần làm gì?
   - A. Exit 0 và in lý do ra stdout.
   - B. Exit 1.
   - C. Exit 2 và in lý do ra stderr.
   - D. Xoá file settings.
3. Hook có matcher `Edit|Write` sẽ **không** chạy khi nào?
   - A. Claude sửa file bằng tool Edit.
   - B. Claude tạo file mới bằng tool Write.
   - C. Claude sửa file bằng lệnh `sed -i` qua tool Bash.
   - D. Claude sửa nhiều file liên tiếp bằng Edit.

<details>
<summary>Đáp án</summary>

1. B: hook do Claude Code đảm bảo, không phụ thuộc model.
2. C: exit 2 chặn tool, stderr được gửi cho Claude.
3. C: lệnh shell đi qua tool Bash, không khớp matcher `Edit|Write`.

</details>

## Nguồn

- [Hooks](https://academy.claude.com/courses/claude-code-101/hooks)
- [Hooks reference](https://code.claude.com/docs/en/hooks)
- [Get started with hooks](https://code.claude.com/docs/en/hooks-guide)

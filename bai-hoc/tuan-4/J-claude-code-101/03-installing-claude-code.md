# W4-J03 · Cài đặt Claude Code (Installing Claude Code)

> **Khoá:** Claude Code 101 · **Bài gốc:** Installing Claude Code ([link](https://academy.claude.com/courses/claude-code-101/installing-claude-code)) · **Đọc:** ~6 phút

## Bạn sẽ học được gì

- Biết cần tài khoản loại nào để dùng Claude Code.
- Cài Claude Code trên macOS, Linux, Windows và kiểm tra bản cài.
- Chọn đúng giao diện (terminal, IDE, desktop, web) cho từng tình huống.

## Nội dung chính

### Điều kiện tài khoản

Claude Code không có trong gói Claude miễn phí. Bạn cần một trong các lựa chọn sau:

- Gói trả phí của Claude: Pro, Max, Ultra, Team hoặc Enterprise.
- Tài khoản Claude Console (trả theo token dùng qua API).
- Một nhà cung cấp cloud được hỗ trợ, ví dụ Amazon Bedrock.

Máy cần tối thiểu 4 GB RAM, CPU x64 hoặc ARM64. Trên macOS cần bản 13.0 trở lên.

### Cài bằng terminal

| Hệ điều hành | Lệnh | Tự cập nhật |
|---|---|---|
| macOS, Linux, WSL | `curl -fsSL https://claude.ai/install.sh \| bash` | Có |
| Windows PowerShell | `irm https://claude.ai/install.ps1 \| iex` | Có |
| Windows CMD | `curl -fsSL https://claude.ai/install.cmd -o install.cmd && install.cmd && del install.cmd` | Có |
| macOS (Homebrew) | `brew install --cask claude-code` | Không, chạy `brew upgrade claude-code` |
| Windows (WinGet) | `winget install Anthropic.ClaudeCode` | Không, chạy `winget upgrade Anthropic.ClaudeCode` |

Ba dòng đầu là **bản cài native** (cài trực tiếp từ Anthropic). Bản này tự cập nhật trong nền. Bản qua trình quản lý gói (Homebrew, WinGet) mặc định không tự cập nhật, nên bạn phải tự nâng cấp định kỳ để có bản vá bảo mật.

Trên Windows native, nên cài thêm Git for Windows để Claude Code dùng được Git Bash. Không có Git Bash, Claude Code chạy lệnh shell qua PowerShell.

### Lần chạy đầu tiên

Di chuyển vào thư mục dự án rồi chạy:

```bash
cd ~/projects/my-app
claude
```

Lần đầu, Claude Code hỏi bạn chọn giao diện màu và đăng nhập (bằng tài khoản Claude hoặc API key). Từ đây, Claude truy cập được **thư mục bạn mở và mọi thư mục con**. Vì vậy hãy mở đúng thư mục dự án, đừng mở cả thư mục home.

Khi gặp lỗi cài đặt, chạy `claude doctor`. Lệnh này kiểm tra bản cài và file settings mà không mở phiên làm việc, rồi gợi ý cách sửa.

### Các giao diện khác

**VS Code:** cài extension "Claude Code" của Anthropic. Mở bằng `Ctrl/Cmd+Shift+P`, gõ "Claude Code: Open in New Tab". Extension có tuỳ chọn dùng giao diện terminal nếu bạn quen kiểu đó.

**JetBrains:** cài bản terminal `claude` trước, sau đó cài plugin trên JetBrains Marketplace và khởi động lại IDE. Thứ tự này quan trọng vì plugin dùng lại bản CLI.

**Claude Desktop:** tab Code cần gói trả phí. Bạn chọn thư mục làm việc, đổi chế độ quyền, và có thể cho phiên chạy trên cloud.

**Web (`claude.ai/code`):** chỉ làm việc với repo GitHub. Claude chạy trên máy ảo của Anthropic, không chạm tới máy bạn.

### Chọn giao diện nào

| Nhu cầu | Giao diện |
|---|---|
| Muốn có tính năng mới sớm nhất | Terminal |
| Muốn xem diff ngay trong editor | VS Code, JetBrains |
| Giao việc chạy nền, theo dõi nhiều phiên | Desktop |
| Làm việc với repo GitHub từ xa | Web |

## Lưu ý

- Câu bẫy: "gói Claude miễn phí dùng được Claude Code". Sai. Cần gói trả phí, tài khoản Console, hoặc nhà cung cấp cloud.
- Câu bẫy: "bản cài qua Homebrew tự cập nhật". Sai. Mặc định chỉ bản native tự cập nhật.
- Với JetBrains, cài plugin trước khi có CLI sẽ không chạy được. Cài CLI trước.
- Bản web chỉ làm việc với repo GitHub. Repo trên GitLab hay chỉ có ở máy local thì dùng terminal hoặc desktop.
- Phạm vi truy cập bắt đầu từ thư mục bạn chạy `claude`. Đây cũng là một quyết định về bảo mật.

## Tự kiểm tra

1. Lựa chọn nào **không** dùng được Claude Code?
   - A. Gói Pro.
   - B. Tài khoản Claude Console.
   - C. Gói Claude miễn phí.
   - D. Amazon Bedrock.
2. Bạn cài Claude Code bằng `brew install --cask claude-code`. Làm sao để có bản mới?
   - A. Không cần làm gì, nó tự cập nhật.
   - B. Chạy `brew upgrade claude-code` định kỳ.
   - C. Cài lại bằng npm.
   - D. Xoá thư mục `~/.claude`.
3. Khi bạn chạy `claude` trong `~/projects/my-app`, Claude truy cập được những đâu?
   - A. Toàn bộ ổ đĩa.
   - B. Chỉ file đang mở trong editor.
   - C. Thư mục `my-app` và các thư mục con.
   - D. Chỉ thư mục `~/.claude`.

<details>
<summary>Đáp án</summary>

1. C: gói miễn phí không có Claude Code.
2. B: bản Homebrew mặc định không tự cập nhật.
3. C: phạm vi làm việc là thư mục khởi chạy và thư mục con.

</details>

## Nguồn

- [Installing Claude Code](https://academy.claude.com/courses/claude-code-101/installing-claude-code)
- [Set up Claude Code](https://code.claude.com/docs/en/setup)
- [Claude Code in VS Code](https://code.claude.com/docs/en/vs-code)

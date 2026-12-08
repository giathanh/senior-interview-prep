# W4-K07 · GitHub Actions và Code Review (GitHub Actions and Code Review)

> **Khoá:** Claude Code in Action · **Bài gốc:** GitHub Actions and Code Review ([link](https://academy.claude.com/courses/claude-code-in-action/github-actions-and-code-review)) · **Đọc:** ~7 phút

## Bạn sẽ học được gì

- Phân biệt Claude Code Review (dịch vụ review PR có sẵn) và Claude Code GitHub Action (chạy Claude trong CI).
- Cài GitHub Action, viết workflow trả lời `@claude` và workflow chạy theo lịch.
- Giới hạn những gì Claude được làm trong CI bằng `claude_args`.

## Nội dung chính

### Hai sản phẩm, hai mục đích

| | Claude Code Review | Claude Code GitHub Action |
|---|---|---|
| Làm gì | Tự review PR, đăng nhận xét inline | Chạy bất kỳ việc nào kiểu workflow trong CI |
| Gói cần có | Team hoặc Enterprise | Cần cách đăng nhập, ví dụ API key |
| Ai bật | Owner của tổ chức Claude | Admin của repo |
| Bạn phải bảo trì | Không | File workflow |

Đừng nhầm cả hai với lệnh `/code-review` chạy cục bộ trong terminal ([W4-J07](../J-claude-code-101/07-code-review.md)).

### Claude Code Review

Owner bật Code Review trong phần cài đặt của tổ chức và cài Claude GitHub app lên các repo được chọn. Mỗi repo chọn thời điểm review:

- **Mỗi lần push:** nhiều review nhất, cũng tốn nhất.
- **Một lần khi mở PR.**
- **Chỉ khi có người comment `@claude review`.**

Các agent review đối chiếu diff với toàn bộ codebase, gộp trùng và xếp hạng phát hiện. Mỗi phát hiện là một comment inline có mức nghiêm trọng, giải thích và gợi ý sửa. Một check run tóm tắt tất cả trong một bảng.

Điểm hay bị hỏi: Code Review **chỉ comment**. Nó không approve, không chặn merge, không push bản sửa. Việc có được merge hay không do luật nhánh của bạn quyết định.

### Claude Code GitHub Action

Action là `anthropics/claude-code-action@v1`. Cách cài nhanh nhất: trong Claude Code, chạy `/install-github-app`. Lệnh này cần quyền admin repo. Nó cài GitHub app, lưu API key vào secret của repo, và có thể mở một nhánh chứa file workflow; workflow có hiệu lực sau khi bạn merge nhánh đó.

Input `prompt` quyết định khi nào Claude chạy:

- **Không có `prompt`:** action chờ ai đó nhắc `@claude` trong comment.
- **Có `prompt`:** Claude chạy ngay khi sự kiện kích hoạt workflow xảy ra.

**Workflow 1: trả lời `@claude`** (file mặc định `.github/workflows/claude.yml`):

```yaml
name: Claude Code
on:
  issue_comment:
    types: [created]
  pull_request_review_comment:
    types: [created]
jobs:
  claude:
    if: contains(github.event.comment.body, '@claude')
    runs-on: ubuntu-latest
    permissions:
      contents: write
      pull-requests: write
      issues: write
      id-token: write   # để đăng nhập bằng Claude GitHub app
      actions: read     # để Claude đọc kết quả CI trên PR
    steps:
      - uses: actions/checkout@v6
        with:
          fetch-depth: 1
      - uses: anthropics/claude-code-action@v1
        with:
          anthropic_api_key: ${{ secrets.ANTHROPIC_API_KEY }}
          claude_args: --model claude-sonnet-5-5
```

Dòng `if` giúp runner không khởi động cho những comment không nhắc tới `@claude`.

**Workflow 2: báo cáo hằng ngày** (có `prompt`, chỉ đọc):

```yaml
name: Daily report
on:
  schedule:
    - cron: "0 9 * * *"   # 09:00 UTC mỗi ngày
  workflow_dispatch:       # cho phép chạy tay từ tab Actions
jobs:
  report:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      issues: read
      id-token: write
    steps:
      - uses: anthropics/claude-code-action@v1
        with:
          anthropic_api_key: ${{ secrets.ANTHROPIC_API_KEY }}
          prompt: "Tóm tắt commit và issue mới trong 24 giờ qua của repo ${{ github.repository }}."
          claude_args: |
            --permission-mode dontAsk
            --allowedTools "mcp__github__list_commits,mcp__github__list_issues"
            --max-turns 10
```

Workflow này không có bước checkout, nên prompt phải nêu tên repo qua `${{ github.repository }}`. Lần chạy theo lịch không đăng comment ở đâu cả; đọc kết quả trong log của run.

### Giới hạn Claude trong CI

| Cờ trong `claude_args` | Tác dụng |
|---|---|
| `--max-turns` | Giới hạn số vòng lặp agent. Vượt quá thì run **thất bại**, nên để dư; một yêu cầu sửa nhỏ cũng có thể cần hơn 5 lượt |
| `--allowedTools` | Tool được dùng không cần hỏi. Với báo cáo, chỉ liệt kê tool chỉ đọc |
| `--permission-mode dontAsk` | Từ chối mọi thứ khác cần duyệt (xem [W4-K04](04-permission-modes.md)) |

Không có `dontAsk`, action mặc định chạy ở auto mode, nơi classifier có thể cho qua những tool không có trong danh sách.

### Điều chỉnh theo môi trường

| Nhu cầu | Input |
|---|---|
| Dùng gói thuê bao Claude thay API key | `claude_code_oauth_token` |
| Amazon Bedrock / Google Cloud / Microsoft Foundry | `use_bedrock` / `use_vertex` / `use_foundry` đặt `"true"` |
| Hành động dưới danh tính khác | `github_token` |
| Đổi cụm từ kích hoạt | `trigger_phrase` (nhớ sửa cả dòng `if`) |

## Lưu ý

- Câu bẫy: "Code Review chặn merge khi tìm thấy lỗi nghiêm trọng". Sai. Nó chỉ comment; chặn merge là việc của luật nhánh.
- Câu bẫy: "đặt `--max-turns 3` cho an toàn". Quá thấp thì run thất bại giữa chừng.
- Nếu `/install-github-app` đã tạo `claude.yml`, hãy gộp thay đổi vào file đó thay vì tạo file workflow thứ hai.
- `/install-github-app` chỉ dùng được với repo trên github.com.
- Không bao giờ ghi API key thẳng vào file workflow; luôn dùng `secrets`.

## Tự kiểm tra

1. Nhóm bạn muốn mọi PR được review tự động mà không phải bảo trì file workflow nào. Chọn gì?
   - A. Claude Code GitHub Action.
   - B. Claude Code Review.
   - C. `/code-review` cục bộ.
   - D. `claude -p` trong cron.
2. Workflow dùng `anthropics/claude-code-action@v1` mà không có input `prompt`. Claude chạy khi nào?
   - A. Ngay khi workflow được kích hoạt.
   - B. Khi có comment nhắc `@claude`.
   - C. Mỗi giờ.
   - D. Không bao giờ.
3. Workflow báo cáo cần chắc chắn Claude không dùng tool nào ngoài hai tool chỉ đọc đã liệt kê. Thêm gì vào `claude_args`?
   - A. `--max-turns 1`
   - B. `--permission-mode dontAsk`
   - C. `--bare`
   - D. `--model claude-haiku-5-5`

<details>
<summary>Đáp án</summary>

1. B: Code Review là dịch vụ có sẵn, không cần file workflow.
2. B: không có `prompt` thì action chờ trigger phrase `@claude`.
3. B: `dontAsk` từ chối mọi tool chưa được cho phép; mặc định auto mode có thể cho qua.

</details>

## Nguồn

- [GitHub Actions and Code Review](https://academy.claude.com/courses/claude-code-in-action/github-actions-and-code-review)
- [Claude Code GitHub Actions](https://code.claude.com/docs/en/github-actions)
- [Code Review](https://code.claude.com/docs/en/code-review)

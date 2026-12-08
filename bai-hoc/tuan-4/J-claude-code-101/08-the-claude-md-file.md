# W4-J08 · File CLAUDE.md (The CLAUDE.md file)

> **Khoá:** Claude Code 101 · **Bài gốc:** The CLAUDE.md file ([link](https://academy.claude.com/courses/claude-code-101/the-claude-md-file)) · **Đọc:** ~6 phút

## Bạn sẽ học được gì

- Giải thích `CLAUDE.md` là gì, được nạp khi nào và vì sao nó giúp Claude "nhớ" giữa các phiên.
- Chọn đúng vị trí đặt file: cấp tổ chức, cấp người dùng, cấp dự án, cấp cá nhân trong dự án.
- Tạo `CLAUDE.md` bằng `/init`, nhập thêm file bằng `@path`, và biết khi nào nên thêm một quy tắc.

## Nội dung chính

### CLAUDE.md là gì

`CLAUDE.md` là một file Markdown mà Claude Code **tự đọc khi bắt đầu mỗi phiên**. Nội dung của nó được đưa vào prompt. Hãy coi nó như tài liệu hướng dẫn nhân viên mới (onboarding) cho codebase: những gì một người mới cần biết ngay ngày đầu.

Vì mỗi phiên mới bắt đầu với context trống, `CLAUDE.md` là cách đơn giản nhất để Claude không phải tự tìm lại lệnh build hay quy ước đặt tên ở mỗi phiên. Nó cũng không bị mất khi phiên dài bị nén context, vì được nạp lại từ file.

Một `CLAUDE.md` điển hình có ba phần:

```markdown
# Tổng quan
API đặt hàng viết bằng FastAPI, PostgreSQL, SQLAlchemy 2.0.

# Lệnh
- Chạy dev: `make dev`
- Test: `pytest -q` (cần chạy `make db-up` trước)
- Lint: `ruff check . && mypy src`

# Quy ước code
- Hàm xử lý request đặt trong `src/api/`, logic nghiệp vụ trong `src/services/`.
- Không gọi DB trực tiếp từ router, luôn đi qua service.
- Tên biến tiếng Anh, snake_case.
```

### Đặt CLAUDE.md ở đâu

| Cấp | Vị trí | Ai dùng |
|---|---|---|
| Tổ chức (managed policy) | Thư mục hệ thống do IT quản lý, ví dụ `/etc/claude-code/CLAUDE.md` trên Linux | Mọi người trong tổ chức |
| Người dùng | `~/.claude/CLAUDE.md` | Chỉ bạn, mọi dự án |
| Dự án | `./CLAUDE.md` hoặc `./.claude/CLAUDE.md` | Cả nhóm, commit vào git |
| Cá nhân trong dự án | `./CLAUDE.local.md` | Chỉ bạn, dự án hiện tại; thêm vào `.gitignore` |

Quy tắc chung cho cả nhóm (lệnh build, kiến trúc) đặt ở cấp dự án và commit. Sở thích riêng (bạn thích câu trả lời ngắn, bạn dùng URL sandbox riêng) đặt ở cấp người dùng hoặc `CLAUDE.local.md`.

Các file `CLAUDE.md` ở thư mục cha của thư mục làm việc được nạp ngay khi khởi động. File trong thư mục con chỉ được nạp khi Claude làm việc tới thư mục đó.

Nếu dự án đã dùng `AGENTS.md` (file hướng dẫn chung cho nhiều công cụ AI) và không có `CLAUDE.md`, Claude Code đọc `AGENTS.md`.

### Tạo và bổ sung

**Bắt đầu bằng `/init`.** Lệnh này quét codebase rồi sinh `CLAUDE.md` gồm lệnh build, test và quy ước nó phát hiện được. Nếu file đã có, `/init` gợi ý cải thiện thay vì ghi đè.

Bài giảng gợi ý một cách làm thực tế: ban đầu cứ làm việc mà chưa cần `CLAUDE.md`. Khi thấy mình phải sửa Claude ở cùng một chỗ nhiều lần, đó là lúc chạy `/init` và bổ sung.

**Khi phải nhắc lại một điều**, bảo Claude ghi nó vào `CLAUDE.md`. Ví dụ: "Ghi vào CLAUDE.md: luôn chạy `make db-up` trước khi chạy test." Bạn cũng có thể tự sửa file bằng lệnh `/memory`.

**Nhập file khác bằng `@path`.** Thay vì chép lại nội dung README, viết `@README.md` trong `CLAUDE.md`. Đường dẫn tương đối tính từ file chứa lệnh nhập. File được nhập cũng có thể nhập file khác, tối đa bốn tầng.

```markdown
Xem tổng quan dự án ở @README.md và quy trình git ở @docs/git-workflow.md.
```

### Giữ CLAUDE.md gọn

Mọi thứ trong `CLAUDE.md` (kể cả file được nhập bằng `@`) đều nạp vào context ở **mọi phiên**. File càng dài càng tốn token và Claude càng dễ bỏ sót quy tắc. Tài liệu khuyên mỗi file dưới khoảng 200 dòng.

- Chỉ ghi sự thật cần trong mọi phiên: lệnh, quy ước, cấu trúc thư mục, quy tắc "luôn làm X".
- Quy trình nhiều bước chỉ dùng cho một loại việc (deploy, review PR) thì chuyển thành **skill** (xem [W4-J10](10-skills.md)), vì skill chỉ nạp khi cần.
- Quy tắc chỉ áp dụng cho một phần codebase thì đặt vào `.claude/rules/` với phạm vi theo đường dẫn.

Cách viết để Claude thực sự làm theo được bàn kỹ ở bài [W4-K02](../K-claude-code-in-action/02-writing-a-claude-md-that-claude-actually-follows.md).

## Lưu ý

- Câu bẫy: "`@README.md` giúp tiết kiệm context". Sai. File được nhập vẫn nạp đầy đủ ở mọi phiên. `@` chỉ giúp tổ chức file, không giảm chi phí.
- Câu bẫy: "CLAUDE.md chỉ nạp khi gọi `/memory`". Sai. Nó tự nạp đầu mỗi phiên.
- `CLAUDE.local.md` chỉ tồn tại ở worktree nơi bạn tạo nó. Làm nhiều worktree thì nhập một file từ thư mục home thay vì dùng `CLAUDE.local.md`.
- Hai quy tắc mâu thuẫn nhau thì Claude có thể chọn tuỳ ý một cái. Thỉnh thoảng rà lại để xoá quy tắc cũ.
- Để kiểm tra file nào đã nạp, chạy `/context all` và xem mục Memory files.

## Tự kiểm tra

1. Bạn muốn cả nhóm dùng chung lệnh test và quy ước code. Đặt ở đâu?
   - A. `~/.claude/CLAUDE.md`
   - B. `./CLAUDE.local.md`
   - C. `./CLAUDE.md`, commit vào git.
   - D. Gửi trong tin nhắn đầu tiên mỗi phiên.
2. Viết `@docs/api.md` trong `CLAUDE.md` có tác dụng gì?
   - A. Claude chỉ đọc file đó khi bạn yêu cầu.
   - B. Nội dung `docs/api.md` được nạp cùng `CLAUDE.md` ở mọi phiên.
   - C. Tạo link mà Claude bỏ qua.
   - D. Giảm số token so với chép nội dung vào.
3. Một hướng dẫn deploy 15 bước chỉ cần khi deploy. Nên làm gì?
   - A. Đặt hết vào `CLAUDE.md` cấp dự án.
   - B. Chuyển thành skill để chỉ nạp khi cần.
   - C. Đặt vào `CLAUDE.md` cấp người dùng.
   - D. Nhập bằng `@` vào `CLAUDE.md`.

<details>
<summary>Đáp án</summary>

1. C: `CLAUDE.md` cấp dự án được commit và chia sẻ với cả nhóm.
2. B: file được nhập nạp cùng `CLAUDE.md`, không tiết kiệm context.
3. B: skill chỉ nạp khi liên quan, giữ `CLAUDE.md` gọn.

</details>

## Nguồn

- [The CLAUDE.md file](https://academy.claude.com/courses/claude-code-101/the-claude-md-file)
- [How Claude remembers your project](https://code.claude.com/docs/en/memory)

# W3-I06 · Xử lý sự cố skill (Troubleshooting skills)

> **Khoá:** Introduction to agent skills · **Bài gốc:** Troubleshooting skills ([link](https://academy.claude.com/courses/introduction-to-agent-skills/troubleshooting-skills)) · **Đọc:** ~6 phút

## Bạn sẽ học được gì

- Phân loại sự cố skill: không kích hoạt, không nạp, chọn nhầm, bị che, lỗi khi chạy.
- Dùng `claude plugin validate` và `claude --debug` để chẩn đoán.
- Áp dụng một checklist xử lý sự cố có hệ thống.

## Nội dung chính

### Bước đầu: chạy validator

Thử trước tiên lệnh `claude plugin validate` trong shell (cần Claude Code v2.1.233 trở lên):

- `claude plugin validate ~/.claude/skills` cho skill cá nhân.
- `claude plugin validate .claude/skills` cho skill dự án.

Validator tìm các `SKILL.md` có frontmatter **không parse được**, để bạn bắt lỗi cấu trúc trước khi tốn thời gian debug chỗ khác. (Video gốc giới thiệu một công cụ kiểm tra khác cài bằng `uv`.)

### Skill không kích hoạt

Skill qua validator nhưng Claude không dùng: nguyên nhân **gần như luôn là description**, vì Claude khớp theo ý nghĩa. Cách sửa:

- So description với cách bạn **thật sự** diễn đạt yêu cầu.
- Thêm cụm từ kích hoạt người dùng hay nói.
- Thử nhiều biến thể, như "giúp tôi profile đoạn này", "sao chậm thế?", "làm nhanh hơn đi".
- Biến thể nào không kích hoạt thì thêm từ khoá đó vào description.

### Skill không nạp

Nếu skill không xuất hiện khi bạn hỏi "có những skill nào?", kiểm tra:

- `SKILL.md` phải nằm **trong một thư mục có tên**, không đặt ở gốc thư mục skills.
- Tên file phải đúng **`SKILL.md`**: "SKILL" viết hoa, "md" viết thường.

Chạy `claude --debug`, mở log mới nhất trong `~/.claude/debug/`, tìm theo tên thư mục skill để xem lỗi nạp. Lưu ý: log **không** liệt kê file sai hai yêu cầu trên, nên phải tự kiểm tra.

### Chọn nhầm skill

Claude dùng nhầm hoặc lúng túng giữa các skill: description **quá giống nhau**. Viết cụ thể và khác biệt rõ.

### Bị skill ưu tiên cao hơn che

Skill cá nhân bị bỏ qua? Có thể một skill enterprise trùng tên. Skill enterprise `code-review` luôn thắng skill cá nhân `code-review`. Lựa chọn:

- **Đổi tên thư mục** skill cho khác biệt (skill trùng tên thư mục sẽ xung đột), rồi sửa `name` cho khớp. Thường đây là cách dễ nhất.
- Trao đổi với quản trị viên về skill enterprise.

### Skill từ plugin không xuất hiện

Chạy `/plugin`, kiểm tra plugin có trong mục **Installed** và đang bật, rồi đọc tab **Errors**. Nếu vừa cài trong phiên này, chạy `/reload-plugins`.

Vẫn không thấy thì có thể sai cấu trúc plugin: skill nạp từ thư mục `skills/` ở **gốc plugin**, không phải trong `.claude-plugin/`. Chạy `claude plugin validate` trên thư mục plugin để kiểm tra manifest và frontmatter của từng skill.

### Lỗi khi chạy

Skill nạp được nhưng hỏng khi thực thi:

- **Thiếu thư viện**: package ngoài phải được cài. Ghi thông tin phụ thuộc vào description để Claude biết cần gì.
- **Thiếu quyền**: script cần quyền thực thi, chạy `chmod +x`.
- **Dấu phân cách đường dẫn**: dùng dấu `/` ở mọi nơi, kể cả trên Windows.

### Checklist nhanh

| Triệu chứng | Kiểm tra |
|---|---|
| Không kích hoạt | Cải thiện description, thêm cụm từ kích hoạt |
| Không nạp | Đường dẫn, tên file `SKILL.md`, cú pháp YAML |
| Chọn nhầm skill | Viết description khác biệt hơn |
| Bị che | Thứ tự ưu tiên, đổi tên nếu cần |
| Skill plugin thiếu | `/plugin` xem lỗi, rồi `/reload-plugins` |
| Lỗi khi chạy | Phụ thuộc, quyền, đường dẫn |

## Ví dụ code

Quy trình chẩn đoán trong shell:

```bash
# 1. Kiểm tra frontmatter của mọi skill dự án
claude plugin validate .claude/skills

# 2. Kiểm tra cấu trúc: mỗi SKILL.md phải nằm trong thư mục riêng
find .claude/skills -maxdepth 2 -iname 'skill.md'

# 3. Cấp quyền thực thi cho script của skill
chmod +x .claude/skills/codebase-onboarding/scripts/*.sh

# 4. Chạy chế độ debug, rồi tìm tên skill trong log mới nhất
claude --debug
grep -n "codebase-onboarding" "$(ls -t ~/.claude/debug/* | head -1)"
```

Lệnh `find` với `-iname` hiện cả file viết sai hoa thường như `skill.md`, giúp phát hiện lỗi tên file.

## Lưu ý

- Câu bẫy phỏng vấn: "skill không chạy thì sửa phần chỉ dẫn". Thường sai chỗ: nếu skill **không kích hoạt**, vấn đề nằm ở description, vì chỉ description được nạp lúc đầu để khớp.
- Thứ tự hợp lý: validator → cấu trúc thư mục và tên file → description → thứ tự ưu tiên → lỗi khi chạy. Đi từ lỗi rẻ nhất tới đắt nhất.

## Tự kiểm tra

1. Skill qua validator nhưng Claude không dùng khi bạn hỏi "sao chậm thế?". Nguyên nhân khả dĩ nhất?
   - A. Tên file sai.
   - B. Description không chứa ý hoặc cụm từ khớp với cách bạn hỏi.
   - C. Thiếu `chmod +x`.
   - D. Plugin chưa bật.
2. Đường dẫn nào khiến skill **không nạp**?
   - A. `.claude/skills/perf/SKILL.md`.
   - B. `.claude/skills/SKILL.md`.
   - C. `~/.claude/skills/perf/SKILL.md`.
   - D. `<plugin>/skills/perf/SKILL.md`.
3. Skill cá nhân `code-review` bị bỏ qua dù đúng cấu trúc. Cách dễ nhất?
   - A. Xoá skill enterprise.
   - B. Đổi tên thư mục skill và cập nhật `name`.
   - C. Chuyển skill vào CLAUDE.md.
   - D. Đổi tên file thành `Skill.md`.

<details>
<summary>Đáp án</summary>

1. B: không kích hoạt gần như luôn do description.
2. B: `SKILL.md` phải nằm trong một thư mục có tên.
3. B: thường không có quyền xoá skill enterprise.

</details>

## Nguồn

- [Troubleshooting skills](https://academy.claude.com/courses/introduction-to-agent-skills/troubleshooting-skills)
- [Claude Code: Extend Claude with skills](https://code.claude.com/docs/en/skills)

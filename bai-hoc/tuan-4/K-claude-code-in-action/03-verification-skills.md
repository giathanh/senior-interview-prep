# W4-K03 · Skill kiểm chứng (Verification skills)

> **Khoá:** Claude Code in Action · **Bài gốc:** Verification skills ([link](https://academy.claude.com/courses/claude-code-in-action/verification-skills)) · **Đọc:** ~5 phút

## Bạn sẽ học được gì

- Giải thích vì sao nên có skill kiểm chứng trước mọi tự động hoá khác.
- Dựng một skill kiểm chứng gồm `SKILL.md`, file tham khảo và script.
- Phân biệt việc nào thuộc `CLAUDE.md`, việc nào thuộc skill, việc nào thuộc hook.

## Nội dung chính

### Vấn đề: kiểm chứng phụ thuộc trí nhớ

Ở [W4-J05](../J-claude-code-101/05-the-explore-plan-code-commit-workflow.md), bạn học cách nhắc Claude chạy test và đưa bằng chứng. Nhưng việc đó phụ thuộc vào việc **có ai nhớ để nhắc**. Quên một lần là Claude báo "xong" chỉ vì diff trông ổn.

**Skill kiểm chứng** (verification skill) giải quyết bằng cách đóng gói quy trình kiểm tra thành một skill. Vì Claude tự nạp skill khi `description` khớp với tình huống, skill này tự kích hoạt mỗi khi một việc vừa xong, không cần ai nhắc. Bài giảng khuyên xây skill này **đầu tiên**, vì mọi tự động hoá về sau (chạy nền, chạy theo lịch) đều cần một định nghĩa "xong" đáng tin.

### Skill kiểm chứng làm gì

Một skill kiểm chứng tốt làm bốn việc:

1. Chạy bộ test (và lint, type check nếu có).
2. Đọc diff.
3. Kiểm tra không có test nào bị **làm yếu** để pass: bị skip, bị xoá, hoặc assert bị nới lỏng.
4. Báo đạt hay không đạt, **kèm bằng chứng**: lệnh đã chạy và output.

Định nghĩa "xong" đổi từ "diff trông đúng" thành "các bước kiểm tra đã chạy và kết quả đã được nêu rõ".

### Cấu trúc thư mục

```text
.claude/skills/verify-work/
├── SKILL.md        # tên, mô tả kích hoạt, các bước. Giữ ngắn.
├── reference.md    # chi tiết: lệnh test từng package, ngưỡng coverage...
└── check.py        # script Claude chạy, không cần đọc nội dung
```

- `SKILL.md` chứa phần cốt lõi. Nó link tới `reference.md` và nói rõ khi nào cần đọc; Claude chỉ mở file đó khi cần. Đây là **progressive disclosure** (nạp dần thông tin) đã học ở [W3-I03](../../tuan-3/I-agent-skills/03-configuration-and-multi-file-skills.md).
- Script như `check.py` được Claude **chạy**, không nạp nội dung vào context. Chỉ output của script chiếm chỗ.

Nội dung `SKILL.md`:

```markdown
---
name: verify-work
description: Kiểm chứng một thay đổi code trước khi báo xong. Dùng khi vừa
  sửa xong code, trước khi commit, hoặc khi người dùng hỏi "xong chưa".
---
1. Chạy `pytest -q` và `ruff check .`.
2. Chạy `python .claude/skills/verify-work/check.py` để tìm test bị làm yếu.
3. Đọc `git diff` và đối chiếu với yêu cầu ban đầu.
4. Báo cáo: ĐẠT hoặc KHÔNG ĐẠT, kèm lệnh đã chạy và output thật.
Nếu cần lệnh test riêng cho từng package, đọc reference.md.
```

Đặt skill trong `.claude/skills/` của dự án và commit để cả nhóm dùng chung. Vì chỉ `description` được nạp sẵn, có thêm nhiều skill như vậy cũng gần như không tốn context.

### Đặt quy tắc ở đâu

| Loại | Nơi đặt | Lý do |
|---|---|---|
| Quy ước luôn áp dụng (đặt tên, vị trí file) | `CLAUDE.md` | Cần trong mọi phiên |
| Quy trình cho một loại việc, tài liệu tham khảo | Skill | Chỉ nạp khi cần |
| Quy tắc không được bỏ qua | Hook | Là code chạy thật, không phải lời nhắc |

Điểm mấu chốt: `CLAUDE.md` và skill đều là **chỉ dẫn** mà Claude chọn làm theo. Hook là **code** do Claude Code chạy. Muốn chắc chắn kiểm chứng luôn chạy trước khi Claude dừng, kết hợp skill với một Stop hook (xem [W4-K05](05-hooks.md)).

Quy tắc nhanh: nếu bạn đã gõ cùng một chỉ dẫn nhiều bước hai lần, hãy biến nó thành skill.

## Ví dụ code

`check.py`: tìm dấu hiệu test bị làm yếu trong diff so với `main`.

```python
"""Tìm test bị làm yếu trong diff: thêm skip, xoá assert."""
import subprocess
import sys

diff = subprocess.run(
    ["git", "diff", "main", "--", "tests/"],
    capture_output=True, text=True, check=True,
).stdout

problems = []
for line in diff.splitlines():
    # Dòng thêm vào có đánh dấu skip
    if line.startswith("+") and ("pytest.mark.skip" in line or "@unittest.skip" in line):
        problems.append(f"Thêm skip: {line[1:].strip()}")
    # Dòng assert bị xoá
    if line.startswith("-") and line[1:].lstrip().startswith("assert"):
        problems.append(f"Xoá assert: {line[1:].strip()}")

if problems:
    print("KHÔNG ĐẠT: có test bị làm yếu")
    print("\n".join(problems))
    sys.exit(1)

print("ĐẠT: không thấy test bị làm yếu")
```

## Lưu ý

- Câu bẫy: "đã có skill kiểm chứng thì chắc chắn kiểm chứng luôn chạy". Không. Skill vẫn là chỉ dẫn; Claude có thể không kích hoạt nó. Cần đảm bảo tuyệt đối thì thêm hook.
- Theo tài liệu hiện hành (từ v2.1.286), nếu dự án có skill tên đúng là `verify` hoặc `simplify`, Claude Code dặn Claude chạy nó ngay trước mỗi commit (trừ thay đổi chỉ ở docs hoặc test). Đặt tên `verify` ở gốc repo sẽ thay thế skill `/verify` có sẵn, vốn dùng để build và chạy thử app.
- Script trong skill không chiếm context theo nội dung, chỉ output của nó. Giữ output ngắn và rõ.

## Tự kiểm tra

1. Vì sao skill kiểm chứng tốt hơn việc tự nhắc Claude chạy test?
   - A. Skill chạy nhanh hơn.
   - B. Skill tự kích hoạt khi mô tả khớp với việc vừa xong, không phụ thuộc trí nhớ của ai.
   - C. Skill bỏ qua chế độ quyền.
   - D. Skill thay thế hoàn toàn hook.
2. Trong thư mục skill, file `check.py` chiếm context thế nào?
   - A. Toàn bộ nội dung file được nạp khi khởi động.
   - B. Chỉ output khi Claude chạy script mới vào context.
   - C. Nạp cùng `CLAUDE.md`.
   - D. Không bao giờ được dùng.
3. "Tên component viết PascalCase" nên đặt ở đâu?
   - A. Hook `PreToolUse`.
   - B. `CLAUDE.md`, vì là quy ước luôn áp dụng.
   - C. Một skill riêng.
   - D. `reference.md` của skill kiểm chứng.

<details>
<summary>Đáp án</summary>

1. B: kích hoạt tự động theo `description`, không cần ai nhớ.
2. B: script được chạy, không được đọc vào context.
3. B: quy ước ngắn, luôn áp dụng thuộc về `CLAUDE.md`.

</details>

## Nguồn

- [Verification skills](https://academy.claude.com/courses/claude-code-in-action/verification-skills)
- [Extend Claude with skills](https://code.claude.com/docs/en/skills)
- [Best practices for Claude Code](https://code.claude.com/docs/en/best-practices)

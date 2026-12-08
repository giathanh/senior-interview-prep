# W4-K08 · Tin được không: kiểm chứng các lần chạy không người trông (Trust it: Verifying unsupervised runs)

> **Khoá:** Claude Code in Action · **Bài gốc:** Trust it: Verifying unsupervised runs ([link](https://academy.claude.com/courses/claude-code-in-action/trust-it-verifying-unsupervised-runs)) · **Đọc:** ~5 phút

## Bạn sẽ học được gì

- Áp dụng nguyên tắc: kiểm chứng tương xứng với mức độ không có người giám sát.
- Đọc đúng diff của một lần chạy nền, kể cả file mới và thay đổi đã commit.
- Dựng bốn lớp kiểm chứng: chế độ quyền, hook làm cổng test, kết quả JSON và exit code, ý kiến thứ hai từ context sạch.

## Nội dung chính

### Càng ít người trông, càng phải kiểm kỹ

Khi bạn ngồi xem Claude làm, bạn phát hiện lỗi ngay. Khi Claude chạy qua đêm, trong CI, hay theo lịch, **không ai thấy gì cho đến khi xong**. Nguyên tắc của bài: mức kiểm chứng sau khi chạy phải tương xứng với mức độ thiếu giám sát. Một lần chạy không người trông cần một bước kiểm tra thật sự, không phải đọc lướt bản tóm tắt.

Bài này gom các công cụ từ những bài trước thành một quy trình.

### Lớp 1: chế độ quyền

Với lần chạy không người trông, bài giảng khuyên dùng **auto mode**, không dùng `bypassPermissions`. Classifier xét phần lớn hành động và chặn những thứ nguy hiểm (xem [W4-K04](04-permission-modes.md)). Với pipeline cần danh sách tool chính xác, dùng `dontAsk`.

Nhưng nhớ giới hạn: classifier chỉ đánh dấu hành động **nguy hiểm**. Nó không biết code **đúng** hay sai. Vì vậy cần các lớp sau.

### Lớp 2: đọc diff, không đọc bản tóm tắt

1. Chạy `/code-review` để có ý kiến đầu tiên.
2. Tự đọc diff. Cẩn thận: `git diff` trơn **bỏ sót** file mới chưa track và thay đổi đã stage hoặc đã commit. Lần chạy nền thường tự commit, nên hãy so với commit nơi Claude bắt đầu:

```bash
git diff <commit-bắt-đầu>      # mọi thay đổi kể từ lúc Claude bắt đầu
git status                     # file mới chưa track
```

Đọc các file nằm trong kế hoạch trước, sau đó tìm những thay đổi **ngoài kế hoạch**. Đó là chỗ hay có vấn đề.

### Lớp 3: test làm cổng chặn

Đừng dựa vào việc Claude "nhớ" chạy test. Biến test thành hook:

- **Stop hook** chạy bộ test và không cho Claude kết thúc lượt nếu test fail.
- **PostToolUse hook** chạy lint và type check sau mỗi lần sửa file.

Hai cảnh báo:

- `--bare` **bỏ qua mọi hook**. Đừng dùng `--bare` cho những lần chạy cần hook làm cổng (xem [W4-K06](06-scheduled-tasks-and-headless.md)).
- Với Stop hook, exit 2 có một kẽ hở: nếu stderr chứa thông báo kiểu "No such file", Claude Code coi đó là script bị thiếu và vẫn cho Claude dừng. Chắc chắn hơn là in JSON `{"decision": "block", "reason": "..."}`, không in gì khác, rồi exit 0 (ví dụ ở [W4-K05](05-hooks.md)).

### Lớp 4: kết quả JSON, exit code và ý kiến thứ hai

Với lần chạy `claude -p`, kiểm chứng bằng máy chứ không bằng mắt:

- **Exit code:** 0 là thành công, khác 0 là lỗi.
- **Kết quả JSON** (`--output-format json`): kiểm tra trường `is_error` và `subtype`. Ví dụ subtype báo lỗi khi chạm giới hạn số lượt.

Cuối cùng, với thay đổi quan trọng, lấy một **ý kiến thứ hai lạnh**: mở phiên mới hoặc subagent không có ký ức gì về quá trình làm, và nhờ nó review code đã đổi. Reviewer không thấy lập luận ban đầu nên không bị cuốn theo.

### Checklist

| Bước | Công cụ |
|---|---|
| Chạy với chế độ quyền an toàn | auto mode hoặc `dontAsk`, không dùng bypass |
| Tự đọc diff | `git diff <commit-bắt-đầu>`, `git status` |
| Test làm cổng chặn | Stop hook trả JSON, PostToolUse hook chạy lint |
| Kiểm tra kết quả headless | Exit code và trường `is_error` |
| Ý kiến thứ hai cho việc quan trọng | Phiên mới, subagent, hoặc `/code-review` |

## Ví dụ code

Script bọc một lần chạy headless và chỉ coi là thành công khi cả exit code lẫn JSON đều sạch. Script gọi CLI `claude`, không gọi trực tiếp Claude API.

```python
"""Chạy claude -p và kiểm chứng kết quả bằng exit code + JSON."""
import json
import subprocess
import sys

proc = subprocess.run(
    [
        "claude", "-p", "Sửa các test đang fail trong tests/billing",
        "--output-format", "json",
        "--permission-mode", "auto",
    ],
    capture_output=True,
    text=True,
)

# Lớp 1: exit code khác 0 nghĩa là lần chạy thất bại
if proc.returncode != 0:
    sys.exit(f"Claude thất bại, exit code {proc.returncode}: {proc.stderr.strip()}")

# Lớp 2: JSON có thể báo lỗi dù exit code là 0
result = json.loads(proc.stdout)
if result.get("is_error") or result.get("subtype") != "success":
    sys.exit(f"Lần chạy kết thúc ở trạng thái lỗi: {result.get('subtype')}")

print("Claude báo xong. Bước tiếp: đọc git diff và chạy lại test độc lập.")
print(result.get("result", ""))
```

## Lưu ý

- Câu bẫy: "auto mode đã chặn hành động nguy hiểm nên không cần review". Sai. Auto mode không kiểm tra tính đúng.
- Câu bẫy: "`git diff` cho thấy mọi thay đổi". Sai. Nó bỏ sót file mới và thay đổi đã commit.
- Câu bẫy: "dùng `--bare` cho CI để giữ hook chạy test". Ngược lại: bare bỏ qua hook.
- Bản tóm tắt của Claude là lời kể. Bằng chứng là diff, output test, exit code.

## Tự kiểm tra

1. Lần chạy qua đêm đã tự commit 3 lần. Lệnh nào cho thấy đủ thay đổi?
   - A. `git diff`
   - B. `git diff <commit-bắt-đầu>` kèm `git status`.
   - C. `git log -1`
   - D. Đọc bản tóm tắt của Claude.
2. Vì sao Stop hook làm cổng test nên trả JSON thay vì chỉ exit 2?
   - A. JSON nhanh hơn.
   - B. Với Stop, exit 2 kèm stderr kiểu "No such file" có thể bị coi là script thiếu và vẫn cho Claude dừng.
   - C. Exit 2 không được hỗ trợ.
   - D. JSON tự sửa test.
3. Lớp kiểm chứng nào phát hiện được bug logic mà classifier của auto mode bỏ qua?
   - A. Không lớp nào.
   - B. Test làm cổng chặn và review với context sạch.
   - C. Chuyển sang `bypassPermissions`.
   - D. `--bare`.

<details>
<summary>Đáp án</summary>

1. B: so với commit bắt đầu để thấy cả thay đổi đã commit, `git status` để thấy file mới.
2. B: JSON `decision: "block"` tránh kẽ hở của exit 2 trên Stop.
3. B: classifier xét rủi ro, test và reviewer mới xét tính đúng.

</details>

## Nguồn

- [Trust it: Verifying unsupervised runs](https://academy.claude.com/courses/claude-code-in-action/trust-it-verifying-unsupervised-runs)
- [Run Claude Code programmatically](https://code.claude.com/docs/en/headless)
- [Hooks reference](https://code.claude.com/docs/en/hooks)

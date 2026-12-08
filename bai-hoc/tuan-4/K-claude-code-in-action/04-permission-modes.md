# W4-K04 · Chế độ quyền (Permission modes)

> **Khoá:** Claude Code in Action · **Bài gốc:** Permission modes ([link](https://academy.claude.com/courses/claude-code-in-action/permission-modes)) · **Đọc:** ~6 phút

## Bạn sẽ học được gì

- Phân biệt đủ sáu chế độ quyền và chọn chế độ hợp với từng tình huống, kể cả chạy không người trông.
- Biết classifier của auto mode chặn gì, cho qua gì, và giới hạn của nó.
- Kết hợp chế độ quyền với luật allow, ask, deny.

## Nội dung chính

Bài [W4-J02](../J-claude-code-101/02-how-claude-code-works.md) đã giới thiệu bốn chế độ dùng hằng ngày. Bài này đi đủ sáu chế độ và tập trung vào hai câu hỏi: auto mode an toàn đến đâu, và chạy tự động (CI, chạy theo lịch) thì chọn gì.

### Sáu chế độ

| Chế độ | Tên cấu hình | Tự làm không hỏi | Hợp với |
|---|---|---|---|
| Manual | `default` | Chỉ đọc | Code lạ, việc nhạy cảm |
| Accept edits | `acceptEdits` | Đọc, sửa file, lệnh file phổ biến | Lặp nhanh trên code đang review |
| Plan | `plan` | Đọc và khám phá, không sửa file | Tìm hiểu trước khi thay đổi |
| Auto | `auto` | Mọi thứ, có classifier xét trước | Việc dài, có người thỉnh thoảng xem |
| Don't ask | `dontAsk` | Đọc và tool đã cho phép trước; còn lại **tự từ chối** | CI, chạy theo lịch, chạy qua đêm |
| Bypass permissions | `bypassPermissions` | Mọi thứ, trừ vài hành động không chế độ nào tự duyệt | Chỉ trong container hoặc VM cô lập |

`Shift+Tab` xoay vòng qua manual, accept edits, plan và auto. Hai chế độ `dontAsk` và `bypassPermissions` không nằm trong vòng xoay; bật bằng cờ khi khởi động, ví dụ `claude --permission-mode dontAsk`. `bypassPermissions` tương đương cờ `--dangerously-skip-permissions`.

### Auto mode: classifier chặn gì

Trong auto mode, một model riêng gọi là **classifier** (model phân loại) xem xét phần lớn hành động trước khi chạy. Theo tài liệu, nó chặn mặc định những loại như:

- Tải code về rồi chạy ngay, ví dụ `curl ... | bash`.
- Deploy hoặc migration lên production.
- Force push, `git reset --hard` và các lệnh xoá thay đổi chưa commit.
- Gửi dữ liệu nhạy cảm ra endpoint bên ngoài.
- Xoá không thể khôi phục các file đã có từ trước phiên.
- Cấp quyền IAM hay quyền repo, sửa hạ tầng dùng chung.

Và cho qua những việc như:

- Sửa file trong dự án.
- Cài dependency theo lock file.
- Lệnh chỉ đọc.
- Push lên nhánh của repo đang làm. Nhánh có tên kiểu nơi deploy như `production` hay `gh-pages` được xét riêng.

**Giới hạn quan trọng:** classifier xét **ý định**, không xét **tính đúng**. Nó chặn "xoá database production", nhưng không biết code vừa sửa có bug hay không. Bài giảng khuyên ghép auto mode với một Stop hook chạy test (xem [W4-K05](05-hooks.md)): auto mode lo phần an toàn, hook lo phần đúng.

### Chạy không người trông: dontAsk

Trong CI hay job chạy theo lịch, không có ai để bấm duyệt. Nếu chế độ còn hỏi, pipeline sẽ **treo** chờ mãi. `dontAsk` giải quyết bằng cách từ chối mọi thứ chưa được cho phép trước, thay vì hỏi. Kết hợp với danh sách tool cho phép chính xác:

```bash
claude -p "chạy bộ test và tóm tắt lỗi" \
  --permission-mode dontAsk \
  --allowedTools "Bash(npm test)" "Read"
```

Claude chỉ chạy được `npm test` và đọc file. Mọi việc khác bị từ chối ngay, không treo.

### Luật allow, ask, deny

Chế độ quyền đặt **mức nền**. Bạn thêm **luật** (permission rules) lên trên trong file settings:

```json
{
  "permissions": {
    "allow": ["Bash(npm run *)", "Read"],
    "ask": ["Bash(git push *)"],
    "deny": ["Bash(rm -rf *)", "Read(./.env)"]
  }
}
```

Luật được xét theo thứ tự **deny → ask → allow**; luật khớp đầu tiên theo thứ tự đó quyết định. Vì vậy một luật allow cụ thể **không** mở ngoại lệ được cho một luật deny rộng hơn. Luật deny có hiệu lực ở **mọi** chế độ, kể cả `bypassPermissions`.

### Chọn chế độ nào

| Tình huống | Chế độ |
|---|---|
| Lần đầu xem một codebase lạ | `plan` |
| Sửa code bạn đang ngồi review | `acceptEdits` |
| Việc dài, bạn tin hướng đi chung | `auto` + Stop hook chạy test |
| Pipeline CI, job ban đêm | `dontAsk` + `--allowedTools` |
| Container dùng một lần, không có dữ liệu thật | `bypassPermissions` |

## Lưu ý

- Câu bẫy: "dùng `bypassPermissions` cho CI để không bị treo". Sai lựa chọn. `dontAsk` mới là chế độ cho CI: không treo mà vẫn giới hạn đúng những gì được phép.
- Câu bẫy: "auto mode đảm bảo code đúng". Sai. Classifier chỉ xét hành động có rủi ro hay không.
- Câu bẫy: "allow `Bash(aws s3 ls)` thắng deny `Bash(aws *)` vì cụ thể hơn". Sai. Deny luôn được xét trước.
- Auto mode cần model được hỗ trợ, và tổ chức có thể tắt nó bằng managed settings.

## Tự kiểm tra

1. Job chạy theo lịch lúc 2 giờ sáng bị treo vì chờ duyệt quyền. Nên đổi sang chế độ nào?
   - A. `acceptEdits`
   - B. `dontAsk`, kèm danh sách tool cho phép.
   - C. `plan`
   - D. `default`
2. Classifier của auto mode **không** làm được điều gì?
   - A. Chặn `curl ... | bash`.
   - B. Chặn force push.
   - C. Phát hiện code vừa sửa có bug logic.
   - D. Chặn deploy lên production.
3. Settings có `deny: ["Bash(aws *)"]` và `allow: ["Bash(aws s3 ls)"]`. Lệnh `aws s3 ls` sẽ thế nào?
   - A. Chạy, vì allow cụ thể hơn.
   - B. Bị chặn, vì deny được xét trước.
   - C. Hỏi người dùng.
   - D. Tuỳ chế độ quyền.

<details>
<summary>Đáp án</summary>

1. B: `dontAsk` từ chối thay vì hỏi, nên pipeline không treo.
2. C: classifier xét ý định và rủi ro, không xét tính đúng của code.
3. B: thứ tự deny → ask → allow, độ cụ thể không đổi thứ tự.

</details>

## Nguồn

- [Permission modes](https://academy.claude.com/courses/claude-code-in-action/permission-modes)
- [Choose a permission mode](https://code.claude.com/docs/en/permission-modes)
- [Configure permissions](https://code.claude.com/docs/en/permissions)

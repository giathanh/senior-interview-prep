# W4-J04 · Prompt đầu tiên (Your first prompt)

> **Khoá:** Claude Code 101 · **Bài gốc:** Your first prompt ([link](https://academy.claude.com/courses/claude-code-101/your-first-prompt)) · **Đọc:** ~6 phút

## Bạn sẽ học được gì

- Chuyển giữa các chế độ quyền bằng `Shift+Tab` và nhận biết plan mode đang bật.
- Gửi một yêu cầu thay đổi đầu tiên trong plan mode, đọc kế hoạch và quyết định duyệt hay sửa.
- Viết prompt đủ cụ thể để Claude không phải đoán.

## Nội dung chính

### Đổi chế độ bằng Shift+Tab

Trong phiên terminal, nhấn `Shift+Tab` để xoay vòng qua các **chế độ quyền**: manual, accept edits, auto và plan mode. Thanh trạng thái phía dưới cho biết chế độ hiện tại. Khi plan mode bật, bạn thấy dòng `plan mode on`.

Có hai cách khác để vào plan mode:

- Gõ `/plan` trước một prompt để chỉ prompt đó chạy ở plan mode.
- Khởi động phiên bằng `claude --permission-mode plan`.

### Plan mode: nghĩ trước, làm sau

Trong **plan mode**, Claude đọc file và có thể chạy lệnh để tìm hiểu, nhưng **không sửa code**. Nó có thể hỏi lại bạn những chỗ chưa rõ, rồi trình bày một kế hoạch. Plan mode hợp với hai loại việc:

- **Thay đổi phức tạp**, chạm nhiều file, nơi một bước đi sai sẽ tốn thời gian sửa.
- **Xem xét an toàn**, khi bạn chỉ muốn hiểu code hoặc muốn biết Claude định làm gì trước khi cho phép.

Với người mới dùng Claude Code, plan mode là cách bắt đầu an toàn: bạn thấy Claude hiểu yêu cầu thế nào trước khi có dòng code nào thay đổi.

### Ví dụ: thêm nút chuyển dark mode

Giả sử bạn có một web app nhỏ và muốn thêm nút bật tắt dark mode.

1. Nhấn `Shift+Tab` đến khi thấy `plan mode on`.
2. Gửi prompt:

```text
Thêm nút chuyển dark mode vào header. Lưu lựa chọn của người dùng
vào localStorage để lần sau mở lại vẫn giữ. Dùng biến CSS có sẵn
trong styles/theme.css, không thêm thư viện mới.
```

3. Claude đọc các file liên quan (header, CSS, có thể cả file cấu hình), có thể hỏi bạn muốn đặt nút ở đâu, rồi đưa ra kế hoạch: sửa file nào, thêm gì, theo thứ tự nào.
4. Bạn đọc kế hoạch. Nếu chưa ổn, chọn tiếp tục lập kế hoạch và nói rõ cần đổi gì.
5. Khi ổn, duyệt kế hoạch. Theo tài liệu, khi duyệt bạn chọn luôn chế độ cho bước làm: dùng auto mode (hoặc tự động nhận sửa file), hay duyệt thủ công từng lần sửa.
6. Sau khi Claude làm xong, kiểm tra kết quả: chạy app, bật tắt thử, đọc diff.

Mẹo: nhấn `Ctrl+G` để mở kế hoạch trong editor và sửa trực tiếp trước khi Claude bắt đầu làm.

### Prompt càng cụ thể càng tốt

So sánh hai prompt:

| Prompt mơ hồ | Prompt cụ thể |
|---|---|
| "Thêm dark mode." | "Thêm nút chuyển dark mode vào header, lưu vào localStorage, dùng biến CSS trong `theme.css`, không thêm thư viện." |

Prompt mơ hồ buộc Claude phải đoán: đặt nút ở đâu, lưu thế nào, có dùng thư viện không. Mỗi lần đoán là một lần có thể sai, và Claude phải đọc thêm nhiều file để tự tìm câu trả lời, tốn context. Prompt cụ thể nói rõ phạm vi, ràng buộc và cách làm mong muốn. Đây cũng là nguyên tắc "rõ ràng và trực tiếp" bạn đã học ở bài [W1-B3-02](../../tuan-1/B3-prompt-engineering/02-being-clear-and-direct.md).

### Bài tập

Chọn một dự án bạn hiểu rõ. Vào plan mode, yêu cầu một thay đổi nhỏ. Trước khi đọc kế hoạch, tự ghi ra những file bạn nghĩ cần sửa. Sau đó so với kế hoạch của Claude. Nếu khác, hỏi Claude vì sao, hoặc bổ sung thông tin vào prompt.

## Lưu ý

- Plan mode **không** có nghĩa là Claude không làm gì. Nó vẫn đọc file và có thể chạy lệnh để khám phá. Chỉ việc sửa code bị chặn cho đến khi bạn duyệt.
- Ở màn hình duyệt kế hoạch, nhấn `Shift+Tab` sẽ **duyệt** luôn kế hoạch. Muốn thoát plan mode mà không duyệt, nhấn `Esc` trước.
- Duyệt kế hoạch là bạn đang chọn chế độ quyền cho bước tiếp theo. Đọc kỹ lựa chọn trước khi bấm.
- Kế hoạch tốt không thay được việc kiểm tra kết quả. Bài [W4-J07](07-code-review.md) nói cách review.

## Tự kiểm tra

1. Trong plan mode, Claude **không** được làm gì?
   - A. Đọc file.
   - B. Hỏi lại người dùng.
   - C. Sửa file mã nguồn trước khi kế hoạch được duyệt.
   - D. Chạy lệnh để tìm hiểu dự án.
2. Bạn muốn chỉ một prompt chạy ở plan mode, còn phiên vẫn giữ chế độ cũ. Cách nào?
   - A. Thêm `/plan` trước prompt.
   - B. Chạy lại `claude --permission-mode plan`.
   - C. Sửa `defaultMode` trong settings.
   - D. Nhấn `Esc` hai lần.
3. Vì sao prompt cụ thể giúp tiết kiệm context?
   - A. Prompt ngắn tốn ít token hơn.
   - B. Claude không phải đọc thêm nhiều file để đoán ý bạn.
   - C. Claude Code giảm giá cho prompt cụ thể.
   - D. Prompt cụ thể tắt việc nén context.

<details>
<summary>Đáp án</summary>

1. C: plan mode chặn việc sửa code cho đến khi bạn duyệt kế hoạch.
2. A: `/plan` áp dụng plan mode cho một prompt.
3. B: prompt mơ hồ khiến Claude khám phá nhiều hơn, tốn context hơn.

</details>

## Nguồn

- [Your first prompt](https://academy.claude.com/courses/claude-code-101/your-first-prompt)
- [Quickstart](https://code.claude.com/docs/en/quickstart)
- [Choose a permission mode: plan mode](https://code.claude.com/docs/en/permission-modes)

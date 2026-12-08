# W4-J02 · Claude Code hoạt động thế nào (How Claude Code works)

> **Khoá:** Claude Code 101 · **Bài gốc:** How Claude Code works ([link](https://academy.claude.com/courses/claude-code-101/how-claude-code-works)) · **Đọc:** ~5 phút

## Bạn sẽ học được gì

- Mô tả năm bước của vòng lặp agent trong Claude Code và chỗ bạn có thể can thiệp.
- Giải thích vai trò của tool và điều gì xảy ra khi context window đầy.
- Phân biệt các chế độ quyền chính và chọn chế độ hợp với từng việc.

## Nội dung chính

### Vòng lặp agent năm bước

Mỗi yêu cầu bạn gửi đều chạy qua một **vòng lặp agent** (gọi model → chạy tool → gửi kết quả → lặp):

1. **Bạn gửi prompt**, ví dụ "thêm validate email cho form đăng ký".
2. **Claude thu thập ngữ cảnh:** tìm file liên quan, đọc code, xem cấu trúc dự án.
3. **Claude hành động:** sửa file hoặc chạy lệnh.
4. **Claude kiểm tra kết quả:** chạy test, đọc lỗi, xem output.
5. **Kết thúc hoặc lặp lại:** nếu chưa đạt, quay về bước 2 hoặc 3 với thông tin mới.

Vòng lặp này không cứng nhắc. Một câu hỏi đơn giản có thể chỉ cần bước 2. Một bug khó có thể lặp hàng chục lần. Điểm quan trọng: **bạn can thiệp được ở mọi bước**. Bạn có thể thêm thông tin giữa chừng, ngắt (nhấn `Esc`) khi Claude đi sai hướng, hoặc nhắn thêm để lái lại.

### Tool: thứ biến model thành agent

Một model chỉ trả về văn bản. **Tool** cho phép model quyết định khi nào cần đọc file, sửa file hay chạy lệnh. Claude Code gửi danh sách tool cho model. Model chọn tool, Claude Code chạy nó trên máy bạn, rồi gửi kết quả lại. Đây chính là cơ chế tool use bạn đã học ở tuần 2, chỉ là Claude Code đã đóng gói sẵn các tool cho việc lập trình: đọc, sửa, tìm kiếm file, chạy shell, tra web.

### Context window và nén tự động

Mọi thứ trong vòng lặp đều được ghi vào **context window**: prompt của bạn, nội dung file đã đọc, output của lệnh. Khi gần đầy, Claude Code tự **nén** (compaction) hội thoại: tóm tắt phần cũ và bỏ bớt output tool. Nén giúp phiên chạy tiếp, nhưng chi tiết có thể mất. Bài [W4-J06](06-context-management.md) bàn cách chủ động quản lý.

### Các chế độ quyền

**Chế độ quyền** (permission mode) quyết định Claude được tự làm gì mà không cần hỏi bạn. Bảng dưới gồm bốn chế độ bài giảng giới thiệu:

| Chế độ | Tự làm không cần hỏi | Hợp với |
|---|---|---|
| Manual (`default`) | Đọc file, lệnh chỉ đọc có sẵn như `ls`, `git status` | Code lạ, việc nhạy cảm |
| Accept edits (`acceptEdits`) | Sửa file và lệnh file phổ biến (`mkdir`, `mv`, `cp`…); lệnh khác vẫn hỏi | Lặp nhanh trên code bạn đang review |
| Plan (`plan`) | Đọc và khám phá; **không sửa file**, trả về kế hoạch | Tìm hiểu trước khi thay đổi |
| Auto (`auto`) | Gần như mọi thứ; một model phân loại (classifier) chạy nền xét từng hành động | Việc dài, giảm số lần phải bấm duyệt |

Trong chế độ auto, classifier cố chặn các hành động khó đảo ngược, phá huỷ dữ liệu, hoặc vươn ra ngoài môi trường làm việc. Đây là lưới an toàn, không phải bảo đảm tuyệt đối.

Tài liệu còn liệt kê hai chế độ nữa: `dontAsk` (chỉ chạy tool đã cho phép trước, còn lại từ chối, hợp với CI) và `bypassPermissions` (bỏ qua mọi kiểm tra, chỉ dùng trong container hoặc VM cô lập). Bài [W4-K04](../K-claude-code-in-action/04-permission-modes.md) đi sâu hơn.

Bạn đổi chế độ bằng `Shift+Tab` trong terminal, bằng cờ `--permission-mode` khi khởi động, hoặc đặt mặc định trong file settings:

```json
{
  "permissions": {
    "defaultMode": "acceptEdits"
  }
}
```

### Ví dụ: cùng một việc, các chế độ khác nhau

Bạn yêu cầu "đổi tên biến `cfg` thành `config` trong 12 file".

- **Manual:** Claude hỏi bạn 12 lần trước khi sửa. An toàn nhưng chậm.
- **Accept edits:** Claude sửa thẳng 12 file. Nếu muốn chạy test sau đó, nó vẫn hỏi.
- **Plan:** Claude liệt kê 12 file và cách đổi, chờ bạn duyệt rồi mới làm.
- **Auto:** Claude sửa và chạy test mà không hỏi; classifier vẫn xét từng bước.

## Lưu ý

- Bỏ qua quyền (`bypassPermissions`) làm lỗi khó bị phát hiện hơn. Bài giảng cảnh báo rõ điều này. Chỉ dùng trong môi trường cô lập.
- Bài giảng mô tả Manual là chế độ đầu tiên trong vòng xoay. Theo tài liệu hiện hành, từ Claude Code v2.1.283, **auto là chế độ khởi đầu mặc định** cho phiên tương tác trong terminal và VS Code. Đề thi có thể hỏi về các chế độ, nên nhớ cả tên cấu hình (`default`, `acceptEdits`, `plan`, `auto`).
- Luật deny trong settings chặn được tool ở **mọi** chế độ, kể cả `bypassPermissions`.
- Plan mode vẫn đọc file và có thể chạy lệnh để khám phá. "Không sửa file" khác với "không làm gì cả".

## Tự kiểm tra

1. Trong vòng lặp agent, bước nào giúp Claude biết thay đổi của mình có đúng không?
   - A. Thu thập ngữ cảnh.
   - B. Kiểm tra kết quả, ví dụ chạy test và đọc output.
   - C. Nhận prompt.
   - D. Nén context.
2. Điều gì xảy ra khi context window gần đầy?
   - A. Claude Code dừng phiên và báo lỗi.
   - B. Claude Code tự nén hội thoại: tóm tắt phần cũ, bỏ bớt output tool, có thể mất chi tiết.
   - C. Claude Code tự mở phiên mới và quên hết.
   - D. Không có gì, context window không giới hạn.
3. Bạn muốn Claude tự sửa file nhưng vẫn hỏi trước khi chạy lệnh shell bất kỳ khác. Chọn chế độ nào?
   - A. `plan`
   - B. `bypassPermissions`
   - C. `acceptEdits`
   - D. `auto`

<details>
<summary>Đáp án</summary>

1. B: bước kiểm tra cho Claude phản hồi để quyết định dừng hay lặp tiếp.
2. B: compaction giữ phiên chạy tiếp nhưng đánh đổi chi tiết.
3. C: `acceptEdits` tự duyệt sửa file và lệnh file phổ biến, lệnh khác vẫn hỏi.

</details>

## Nguồn

- [How Claude Code works (bài giảng)](https://academy.claude.com/courses/claude-code-101/how-claude-code-works)
- [How Claude Code works (tài liệu)](https://code.claude.com/docs/en/how-claude-code-works)
- [Choose a permission mode](https://code.claude.com/docs/en/permission-modes)

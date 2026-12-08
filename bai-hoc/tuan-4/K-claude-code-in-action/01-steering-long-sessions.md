# W4-K01 · Lái các phiên làm việc dài (Steering long sessions)

> **Khoá:** Claude Code in Action · **Bài gốc:** Steering long sessions ([link](https://academy.claude.com/courses/claude-code-in-action/steering-long-sessions)) · **Đọc:** ~6 phút

## Bạn sẽ học được gì

- Giữ phiên dài đi đúng hướng bằng plan mode, `/compact` có chỉ dẫn và menu rewind.
- Dùng `/goal` và `/loop` để Claude tự làm tiếp qua nhiều lượt.
- Chạy nhiều phiên song song an toàn bằng git worktree.

## Nội dung chính

Khoá *Claude Code 101* đã dạy các thao tác cơ bản: plan mode ([W4-J04](../J-claude-code-101/04-your-first-prompt.md)), `/compact` và `/clear` ([W4-J06](../J-claude-code-101/06-context-management.md)), `/rewind` ([W4-J07](../J-claude-code-101/07-code-review.md)). Bài này dùng lại chúng cho một vấn đề khó hơn: phiên làm việc kéo dài hàng giờ, nhiều lượt, có khi chạy song song.

### Chốt phạm vi trước, lái sau

Phiên dài thường hỏng vì bắt đầu sai hướng, rồi càng làm càng lệch. Hãy bắt đầu bằng plan mode: Claude tìm hiểu và đề xuất kế hoạch mà không sửa code. Đọc kỹ kế hoạch, sửa nhiều lần nếu cần, rồi mới cho chạy. Sau đó bạn chỉ cần **lái** (nhắn thêm, ngắt bằng `Esc`) thay vì làm lại từ đầu.

### Nén có chỉ dẫn

`/compact` không kèm chỉ dẫn để Claude tự chọn giữ gì, và có thể bỏ mất đúng thứ bạn cần. Hãy nói rõ:

```text
/compact Giữ lại: schema bảng orders đã chốt, danh sách file đã sửa, lỗi test còn mở
```

### Rewind: mỗi prompt là một checkpoint

Nhấn `Esc` hai lần khi ô nhập trống để mở menu rewind. Mỗi prompt bạn gửi là một **checkpoint** (điểm khôi phục). Chọn một checkpoint, rồi chọn hành động:

| Hành động | Tác dụng |
|---|---|
| Restore code and conversation | Đưa cả code và hội thoại về thời điểm đó |
| Restore conversation | Chỉ lùi hội thoại, giữ code hiện tại |
| Restore code | Chỉ lùi code, giữ hội thoại |
| Summarize from here | Nén phần hội thoại **từ** điểm này trở về sau |
| Summarize up to here | Nén phần hội thoại **trước** điểm này, giữ nguyên phần sau |

Hai lựa chọn "Summarize" là cách nén có chọn lọc. Ví dụ: bạn mất 20 lượt dò lỗi rồi mới tìm ra nguyên nhân. Chọn "Summarize up to here" ở lượt tìm ra nguyên nhân để gộp 20 lượt dò thành một bản tóm tắt, còn phần sửa lỗi phía sau giữ nguyên chi tiết.

### /goal: làm đến khi đạt điều kiện

`/goal` đặt một **điều kiện hoàn thành**. Sau mỗi lượt, một model khác kiểm tra điều kiện. Chưa đạt thì Claude tự bắt đầu lượt mới, không trả quyền điều khiển về cho bạn.

```text
/goal mọi test trong tests/billing pass và ruff check sạch
/goal clear
```

Điểm quan trọng: model đánh giá **chỉ đọc transcript** (bản ghi hội thoại). Vì vậy điều kiện phải kiểm tra được từ output, như kết quả test, chứ không phải "code đẹp hơn". Dùng `/goal` khi mô tả "xong là thế nào" dễ hơn mô tả từng bước.

### /loop: chạy lại theo chu kỳ

`/loop` chạy một prompt lặp lại giữa các lượt, theo khoảng thời gian cố định hoặc để Claude tự chọn nhịp. Dùng để theo dõi thứ thay đổi theo thời gian, như CI hay một lần deploy. Nhấn `Esc` để dừng vòng lặp tự chọn nhịp khi nó đang chờ. Vòng lặp chu kỳ cố định chạy đến khi bạn huỷ hoặc hết bảy ngày.

| Cách | Lượt tiếp theo bắt đầu khi | Dừng khi |
|---|---|---|
| `/goal` | Lượt trước xong | Model đánh giá xác nhận điều kiện đạt |
| `/loop` | Hết khoảng thời gian | Bạn dừng, hoặc vòng lặp tự hết hạn |
| Stop hook | Lượt trước xong | Script của bạn quyết định (xem [W4-K05](05-hooks.md)) |

### Worktree cho việc song song

Hai phiên Claude cùng sửa một thư mục sẽ giẫm chân nhau. **Git worktree** cho mỗi phiên một bản checkout riêng, trên nhánh riêng:

```bash
claude --worktree feature-auth
```

Worktree được tạo trong `.claude/worktrees/feature-auth/`, trên nhánh `worktree-feature-auth`. Khi thoát, nếu worktree sạch (không thay đổi, không commit mới) thì Claude Code tự xoá. Nếu phiên đã được đặt tên, nó hỏi bạn trước.

Worktree là checkout mới nên không có các file bị git bỏ qua như `.env`. Liệt kê chúng trong file `.worktreeinclude` ở gốc repo để tự chép vào mỗi worktree mới.

## Lưu ý

- Câu bẫy: "`/goal` kiểm tra code bằng cách chạy test". Sai. Model đánh giá chỉ đọc transcript; Claude phải tự chạy test để kết quả xuất hiện trong output.
- `/goal` và auto mode bổ sung cho nhau: auto mode bỏ việc duyệt từng tool trong một lượt, `/goal` bỏ việc bạn phải nhắn để bắt đầu lượt mới.
- Nhớ thêm `.claude/worktrees/` vào `.gitignore` để nội dung worktree không hiện thành file chưa track.
- Mỗi phiên chỉ có một goal đang hoạt động.

## Tự kiểm tra

1. Bạn muốn gộp 20 lượt dò lỗi đầu phiên nhưng giữ nguyên chi tiết phần sửa lỗi sau đó. Chọn gì trong menu rewind?
   - A. Restore code and conversation.
   - B. Summarize up to here, tại lượt tìm ra nguyên nhân.
   - C. Summarize from here, tại lượt đầu tiên.
   - D. `/clear`.
2. Điều kiện nào phù hợp nhất cho `/goal`?
   - A. "Code dễ đọc hơn."
   - B. "Mọi test trong `tests/api` pass."
   - C. "Làm cho tốt."
   - D. "Suy nghĩ kỹ."
3. Bạn muốn chạy hai phiên Claude sửa hai tính năng cùng lúc trên một repo. Cách an toàn nhất?
   - A. Mở hai terminal trong cùng thư mục.
   - B. Dùng `claude --worktree <tên>` cho mỗi phiên.
   - C. Dùng `/loop`.
   - D. Dùng `/compact` thường xuyên.

<details>
<summary>Đáp án</summary>

1. B: "Summarize up to here" nén phần trước checkpoint, giữ phần sau.
2. B: điều kiện phải kiểm tra được từ output trong transcript.
3. B: mỗi worktree là một checkout và nhánh riêng, không giẫm chân nhau.

</details>

## Nguồn

- [Steering long sessions](https://academy.claude.com/courses/claude-code-in-action/steering-long-sessions)
- [Keep Claude working toward a goal](https://code.claude.com/docs/en/goal)
- [Checkpointing](https://code.claude.com/docs/en/checkpointing)
- [Run parallel sessions with worktrees](https://code.claude.com/docs/en/worktrees)

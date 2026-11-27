# Hướng dẫn giao việc soạn bài học tiếng Việt cho model khác

Tài liệu cho người điều phối (bạn). Model thực hiện đọc [PLAN.md](PLAN.md).

## Các file trong `bai-hoc/`

| File | Dùng để |
|---|---|
| [PLAN.md](PLAN.md) | Quy tắc cho model: quy trình mỗi tuần, mỗi phiên, mỗi bài, cách commit và push, lưu ý API hiện hành |
| [MAU-BAI-HOC.md](MAU-BAI-HOC.md) | Mẫu bắt buộc cho từng bài, kèm mẫu ngắn cho bài trùng |
| [THUAT-NGU.md](THUAT-NGU.md) | Khoảng 40 thuật ngữ Anh–Việt để các bài dùng thống nhất |
| `tuan-1/` … `tuan-4/TIEN-DO.md` | Danh sách từng bài: mã, tên bài gốc, đường dẫn file, nhóm phiên, ghi chú, trạng thái |
| [PROMPT-PHIEN.md](PROMPT-PHIEN.md) | Prompt dán vào model khi mở mỗi phiên, và prompt review cuối tuần |

## Khối lượng

| Tuần | Số bài | Số phiên |
|---|---|---|
| 1 | 48 | 8 |
| 2 | 27 | 5 |
| 3 | 41 | 8 |
| 4 | 33 | 6 |
| **Tổng** | **149** | **27** |

Khoá *Building with the Claude API* (67 bài) được chia module theo tuần có chủ đề tương ứng. Các bài trùng giữa khoá được đánh dấu ↪ và chỉ viết phần bổ sung.

## Bắt đầu

1. Commit và push thư mục `bai-hoc/` lên `main`.
2. Tạo worktree cho tuần cần làm:

```bash
cd /Users/giathanh/Documents/projects/senior-interview-prep
git worktree add ../senior-interview-prep-tuan-1 -b bai-hoc/tuan-1
```

3. Mở model trong thư mục worktree, dán prompt trong [PROMPT-PHIEN.md](PROMPT-PHIEN.md) với nhóm đầu tiên còn bài ⬜.
4. Hết phiên, mở phiên mới cho nhóm tiếp theo.
5. Hết tuần: review, mở PR vào `main`, merge, gộp thuật ngữ mới, xoá worktree.

## Góp ý để model làm đủ 4 tuần mà không quá tải

1. **Một phiên chỉ một nhóm, tối đa khoảng 8 bài.** Hết nhóm thì mở phiên mới. Phiên dài là nguyên nhân chính khiến model quên quy tắc và chất lượng giảm dần.
2. **Trạng thái nằm trong file.** `TIEN-DO.md` và mục Ghi chú bàn giao là bộ nhớ giữa các phiên. Model mới chỉ cần đọc file là biết làm tiếp từ đâu.
3. **Commit và push sau từng bài.** Phiên bị ngắt thì tối đa mất một bài.
4. **Đọc ít, đúng chỗ.** Mỗi bài chỉ đọc trang bài gốc và 2–3 trang tài liệu. Bài ôn tập chỉ đọc các mục tóm tắt và câu hỏi của bài, không đọc toàn bộ.
5. **Mẫu và độ dài cố định:** 400–900 từ, bài trùng 100–250 từ. Giới hạn rõ giúp model không viết lan man.
6. **Gặp khó thì đánh dấu ⚠️ rồi đi tiếp.** Không để model mắc kẹt hay bịa nội dung.
7. **Không gọi API thật.** Code chỉ kiểm tra cú pháp bằng `py_compile`, tránh tốn tiền và tránh vòng lặp sửa lỗi.
8. **Mỗi tuần chỉ ghi vào thư mục riêng.** Nhờ vậy các worktree không xung đột, có thể chạy song song khi cần.
9. **Chọn model hợp việc.** Model tầm trung đủ để soạn bài. Dùng model mạnh hơn, hoặc tự đọc, cho bước review cuối tuần.
10. **Kiểm tra sớm.** Sau phiên đầu tiên của tuần 1, đọc 2–3 bài để chỉnh mẫu hoặc quy tắc trước khi chạy tiếp 26 phiên còn lại.

## Lưu ý

- **Nguồn:** nhiều bài trên Claude Academy là video. Khi không đọc được nội dung, model viết dựa trên tài liệu chính thức và ghi rõ điều đó trong mục Nguồn.
- **Bản quyền:** quy tắc yêu cầu viết lại bằng lời của mình, không dịch nguyên văn bài giảng. Repo đang để riêng tư. Nếu muốn công khai, hãy xem lại điều khoản của Anthropic.
- **API thay đổi:** một số bài giảng được ghi hình trước thay đổi API (temperature, prefill, `budget_tokens`…). PLAN.md đã liệt kê các thay đổi để model viết theo API hiện hành.

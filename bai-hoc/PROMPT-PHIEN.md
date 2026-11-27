# Prompt mở phiên

Mỗi phiên làm một nhóm bài. Mở model trong **thư mục worktree của tuần**, rồi dán prompt dưới đây, thay `<N>` và `<NHÓM>`.

Xem nhóm tiếp theo ở mục "Thứ tự phiên" trong `bai-hoc/tuan-<N>/TIEN-DO.md`: đó là nhóm đầu tiên còn bài ⬜.

---

```text
Bạn đang soạn bài học tiếng Việt từ các khoá học Claude.
Thư mục hiện tại là worktree tuần <N>, nhánh bai-hoc/tuan-<N>.

Nhiệm vụ của phiên này: làm nhóm <NHÓM> trong bai-hoc/tuan-<N>/TIEN-DO.md, và chỉ nhóm đó.

Trước khi viết:
1. Đọc bai-hoc/PLAN.md, bai-hoc/MAU-BAI-HOC.md, bai-hoc/THUAT-NGU.md.
2. Đọc bai-hoc/tuan-<N>/TIEN-DO.md, gồm cả mục "Ghi chú bàn giao".
3. Kiểm tra git: đang ở nhánh bai-hoc/tuan-<N> và không có thay đổi chưa commit.

Với từng bài ⬜ trong nhóm <NHÓM>, theo đúng thứ tự:
- Làm theo "Quy trình mỗi bài" trong PLAN.md.
- Viết xong một bài thì commit và push ngay, rồi mới sang bài tiếp.

Khi hết nhóm, hoặc khi context sắp đầy:
- Thêm mục vào "Ghi chú bàn giao", commit, push.
- Dừng lại và báo cáo ngắn: bài đã xong, bài ⚠️ kèm lý do, việc phiên sau cần biết.

Không làm sang nhóm khác. Không sửa file ngoài bai-hoc/tuan-<N>/. Không gọi Claude API thật.
```

---

## Prompt review cuối tuần (tuỳ chọn)

Dùng một model mạnh hơn, mở trong worktree của tuần đã xong:

```text
Review các bài trong bai-hoc/tuan-<N>/ theo bai-hoc/PLAN.md và bai-hoc/MAU-BAI-HOC.md.
Ưu tiên các bài ⚠️, sau đó chọn ngẫu nhiên 5 bài khác.
Với mỗi bài, kiểm tra:
- Đúng kiến thức so với tài liệu chính thức.
- Đúng mẫu, đúng thuật ngữ.
- Code dùng API hiện hành.
- Không chép nguyên văn bài giảng.
Sửa lỗi nhỏ trực tiếp, mỗi bài một commit "bai-hoc(W<N>-<mã>): review".
Lỗi lớn thì liệt kê lại cho tôi, không tự viết lại cả bài.
```

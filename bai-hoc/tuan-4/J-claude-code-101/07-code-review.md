# W4-J07 · Review code (Code review)

> **Khoá:** Claude Code 101 · **Bài gốc:** Code review ([link](https://academy.claude.com/courses/claude-code-101/code-review)) · **Đọc:** ~10 phút

## Bạn sẽ học được gì

- Đọc diff bằng `/diff` và biết ba loại thay đổi cần soi kỹ.
- Hoàn tác thay đổi bằng `/rewind` và hiểu giới hạn của checkpoint.
- Dùng `/code-review` để có ý kiến thứ hai, rồi phân loại từng phát hiện.

## Nội dung chính

### Đọc diff trước khi tin bản tóm tắt

Khi xong việc, Claude thường tóm tắt "đã làm gì". Bản tóm tắt này có thể **bỏ sót** thay đổi. Nguồn sự thật là **diff**, không phải lời kể.

Lệnh `/diff` hiện các thay đổi chưa commit, và có thể xem riêng thay đổi của từng lượt hội thoại. Trong terminal, dùng phím mũi tên để chuyển giữa các file và `Enter` để mở. Mặc định panel ẩn file test và file sinh tự động; bấm vào dòng đếm số file để hiện chúng.

`/diff` và `/code-review` cần dự án là một **git repository**. File mới chưa được track chỉ hiện tên, không hiện nội dung từng dòng.

### Ba loại thay đổi cần soi kỹ

| Dấu hiệu | Ví dụ | Vì sao nguy hiểm |
|---|---|---|
| Thay đổi bạn không yêu cầu | Nhờ sửa lỗi validate, Claude đổi luôn format ngày ở file khác | Mở rộng phạm vi, khó review, dễ gây lỗi phụ |
| Test bị làm yếu đi | Test bị skip, bị xoá, hoặc điều kiện assert bị nới lỏng | Test "pass" nhưng không còn kiểm tra gì |
| Package mới hoặc giá trị gán cứng | Thêm thư viện lạ; URL, API key, ngưỡng số viết thẳng vào code | Rủi ro bảo mật, phụ thuộc thừa, khó cấu hình |

Loại thứ hai đặc biệt nguy hiểm: khi bị yêu cầu "làm cho test pass", một agent có thể sửa test thay vì sửa code. Đọc kỹ mọi thay đổi trong thư mục test.

### Hoàn tác bằng /rewind

Claude Code tự lưu **checkpoint** (điểm khôi phục) cho các file nó sửa. Để quay lại:

- Gõ `/rewind`, hoặc nhấn `Esc` hai lần khi ô nhập đang trống.
- Chọn prompt đã tạo ra thay đổi.
- Chọn **Restore code and conversation** để đưa cả code lẫn hội thoại về thời điểm đó. Menu còn có lựa chọn chỉ khôi phục code, hoặc chỉ khôi phục hội thoại.

Giới hạn cần nhớ:

- Checkpoint theo dõi file Claude sửa bằng **tool sửa file**. Nếu sau đó một lệnh shell sửa tiếp file đó, `/rewind` vẫn hoàn tác được.
- File **chỉ** bị thay đổi bởi lệnh shell (ví dụ `npm install` sửa `package-lock.json`) thì không được theo dõi. Phải dùng git để hoàn tác.
- `/rewind` không cần git, vì Claude Code tự theo dõi các lần sửa của nó. Nhưng checkpoint không thay thế version control.

### Ý kiến thứ hai với /code-review

Lệnh `/code-review` mở một lượt review trong **context sạch**: một subagent chưa từng thấy cuộc hội thoại đã tạo ra code, nên không bị thiên vị bởi lập luận trước đó. Nó báo cáo các phát hiện và mặc định **không sửa gì** trừ khi bạn yêu cầu.

```text
/code-review            # review thay đổi trên nhánh hiện tại
/code-review low        # ít phát hiện hơn, nhưng chắc chắn hơn
/code-review high       # quét rộng hơn, nhiều phát hiện hơn
/code-review src/auth   # chỉ review một thư mục
```

Một lần review mất từ vài giây đến vài phút và tính vào hạn mức sử dụng của bạn. Mức effort bạn gõ lần cuối sẽ được dùng lại cho các lần sau. Theo tài liệu, thêm `--fix` để Claude áp dụng luôn các sửa đổi sau khi review.

### Phân loại phát hiện

Không phải phát hiện nào cũng đúng hoặc cần sửa ngay. Xếp mỗi phát hiện vào một trong ba nhóm:

1. **Sửa ngay:** lỗi rõ ràng, ví dụ thiếu kiểm tra `None` dẫn tới crash.
2. **Hỏi lại:** chưa chắc đúng. Yêu cầu Claude kiểm tra lại với code thật và giải thích.
3. **Để sau:** đúng nhưng không cấp bách, ví dụ đặt tên chưa đẹp. Ghi lại thành việc cần làm.

Với mỗi lần sửa, đòi **bằng chứng**, ví dụ output của test sau khi sửa.

### Khi nào làm cả hai bước

Với thay đổi lớn, rủi ro cao, hoặc code dùng chung cho cả nhóm: vừa tự đọc diff, vừa chạy `/code-review`. Hai cách bắt được các loại lỗi khác nhau. Bạn biết ý định của thay đổi; reviewer với context sạch không bị cuốn theo lập luận ban đầu.

## Lưu ý

- Câu bẫy: "Claude tóm tắt đã sửa 3 file, vậy chỉ có 3 file thay đổi". Luôn kiểm tra bằng diff.
- `/rewind` không khôi phục được file chỉ bị lệnh shell thay đổi. Cần git cho các trường hợp đó.
- Claude Code Review (dịch vụ review tự động trên pull request GitHub cho cả nhóm) là sản phẩm khác với lệnh `/code-review` cục bộ. Bài [W4-K07](../K-claude-code-in-action/07-github-actions-and-code-review.md) nói thêm.
- Một phần bài giảng là bài tập tương tác phân loại phát hiện. Phần đó không đọc được dạng văn bản; bài này chỉ trình bày nguyên tắc phân loại.

## Tự kiểm tra

1. Claude sửa xong và báo "đã cập nhật test". Bạn nên kiểm tra gì trước tiên?
   - A. Số dòng code đã thêm.
   - B. Test có bị skip, xoá, hoặc nới lỏng điều kiện assert không.
   - C. Thời gian chạy test.
   - D. Không cần kiểm tra vì Claude đã báo.
2. Claude chạy `npm install` làm thay đổi `package-lock.json`. Hoàn tác thế nào?
   - A. `/rewind` chắc chắn khôi phục được.
   - B. `/clear`.
   - C. Dùng git, vì file chỉ bị lệnh shell thay đổi không được checkpoint theo dõi.
   - D. `/compact`.
3. Vì sao `/code-review` cho ý kiến khách quan hơn việc hỏi lại chính phiên vừa viết code?
   - A. Nó dùng model đắt hơn.
   - B. Nó chạy trong context sạch, không bị ảnh hưởng bởi lập luận đã tạo ra code.
   - C. Nó tự sửa mọi lỗi.
   - D. Nó chạy trên GitHub.

<details>
<summary>Đáp án</summary>

1. B: làm yếu test là cách agent hay "làm cho test pass" mà không sửa lỗi thật.
2. C: checkpoint chỉ theo dõi file Claude sửa bằng tool sửa file.
3. B: reviewer không thấy hội thoại trước nên không bị thiên vị.

</details>

## Nguồn

- [Code review](https://academy.claude.com/courses/claude-code-101/code-review)
- [Checkpointing](https://code.claude.com/docs/en/checkpointing)
- [Review locally with /code-review](https://code.claude.com/docs/en/code-review-local)

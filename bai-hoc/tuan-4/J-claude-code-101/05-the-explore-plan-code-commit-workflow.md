# W4-J05 · Quy trình khám phá → lập kế hoạch → viết code → commit (The explore → plan → code → commit workflow)

> **Khoá:** Claude Code 101 · **Bài gốc:** The explore → plan → code → commit workflow ([link](https://academy.claude.com/courses/claude-code-101/the-explore-plan-code-commit-workflow)) · **Đọc:** ~8 phút

## Bạn sẽ học được gì

- Áp dụng quy trình bốn bước: khám phá, lập kế hoạch, viết code, commit.
- Cho Claude một cách tự kiểm tra kết quả để nó làm tiếp mà không cần bạn trông.
- Dùng subagent review code và để Claude viết commit message theo phong cách của bạn.

## Nội dung chính

Đưa thẳng một yêu cầu lớn cho Claude rồi chờ kết quả thường cho ra code chạy được nhưng sai hướng. Quy trình bốn bước dưới đây tách việc **hiểu** khỏi việc **làm**, và đặt điểm kiểm tra giữa các bước.

### Bước 1–2: Khám phá và lập kế hoạch

Bật plan mode (`Shift+Tab` đến khi thấy `plan mode on`). Ở chế độ này Claude không sửa được file, nên bạn yên tâm để nó đọc code thoải mái.

- **Khám phá:** hỏi Claude về phần code liên quan. Ví dụ: "Luồng xác thực hiện tại đi qua những file nào? Session lưu ở đâu?"
- **Lập kế hoạch:** sau khi Claude đã hiểu, yêu cầu kế hoạch cho thay đổi. Đọc kỹ, hỏi lại, yêu cầu sửa kế hoạch **trước khi** có dòng code nào được viết.

Sửa kế hoạch rẻ hơn rất nhiều so với sửa code đã viết sai hướng.

Nếu không cần plan mode, bạn có thể nhờ subagent **Explore** tóm tắt codebase. Subagent chạy trong context riêng và chỉ trả về bản tóm tắt, nên context chính không bị lấp đầy bởi các file nó đọc (xem [W3-H01](../../tuan-3/H-subagents/01-what-are-subagents.md)).

### Bước 3: Viết code

Khi duyệt kế hoạch, bạn chọn luôn chế độ quyền cho bước viết code: duyệt từng lần sửa, tự nhận sửa file, hay auto mode. Việc càng quen, rủi ro càng thấp, bạn càng có thể cho Claude tự chủ hơn.

Để bước này chạy tốt:

- **Nói rõ tiêu chí thành công.** "Xong" nghĩa là gì? Ví dụ: "mọi test trong `tests/auth` pass và lint sạch".
- **Cho Claude một cách tự kiểm tra.** Đó là thứ Claude chạy được và trả về đạt hay không: bộ test, exit code của build, linter, script so output với file mẫu. Với giao diện web, có thể dùng extension Claude in Chrome để Claude tự mở trang và chụp màn hình. Có công cụ kiểm tra, Claude tự lặp đến khi đạt mà bạn không phải ngồi xem.
- **Đảm bảo test đáng tin.** Test chập chờn (flaky) khiến Claude sửa những thứ không hỏng.
- **Ghi lại bài học.** Nếu Claude cứ vấp cùng một lỗi (ví dụ quên chạy migration trước khi test), bảo nó ghi cách xử lý vào `CLAUDE.md` để các phiên sau không lặp lại (xem [W4-J08](08-the-claude-md-file.md)).

Ví dụ prompt cho bước code:

```text
Làm theo kế hoạch đã duyệt. Sau khi sửa, chạy `pytest tests/auth -q`
và `ruff check .`. Lặp đến khi cả hai đều sạch. Cuối cùng cho tôi xem
lệnh đã chạy và output thật.
```

Câu cuối quan trọng: hãy đòi **bằng chứng** (lệnh và output), đừng chỉ nhận câu "tất cả test đã pass".

### Bước 4: Commit

Trước khi commit, làm ba việc:

1. **Tự kiểm tra:** chạy thử tính năng, đọc diff.
2. **Nhờ một subagent review code.** Subagent mở context mới, không thấy quá trình suy luận đã tạo ra code, nên không bị thiên vị bởi nó. Trong terminal, lệnh `/code-review` làm đúng việc này (chi tiết ở [W4-J07](07-code-review.md)).
3. **Để Claude viết commit message.** Claude đọc diff và lịch sử git, nên có thể viết message theo đúng phong cách repo của bạn, ví dụ "viết commit message theo kiểu các commit gần đây".

### Tóm tắt quy trình

| Bước | Chế độ | Bạn làm gì |
|---|---|---|
| Khám phá | Plan mode hoặc subagent Explore | Hỏi về code hiện tại |
| Lập kế hoạch | Plan mode | Đọc, hỏi lại, sửa kế hoạch |
| Viết code | Chế độ chọn khi duyệt | Đặt tiêu chí thành công, cung cấp cách kiểm tra |
| Commit | Bất kỳ | Tự test, review bằng subagent, để Claude viết message |

## Lưu ý

- Không phải việc nào cũng cần đủ bốn bước. Sửa lỗi chính tả hay đổi một dòng thì làm luôn. Quy trình này đáng dùng khi thay đổi chạm nhiều file hoặc bạn chưa rõ codebase.
- Câu bẫy: "Claude nói test pass là đủ". Không đủ. Hãy đòi lệnh và output thật, nhất là với phiên bạn không theo dõi.
- Review bằng chính phiên vừa viết code dễ bị thiên vị. Dùng subagent hoặc `/code-review` vì chúng chạy trong context sạch.
- Tài liệu hiện hành có thêm lệnh `/verify`: Claude build, chạy app và xem kết quả thật, bắt được lỗi mà test bỏ sót.

## Tự kiểm tra

1. Vì sao nên lập kế hoạch trong plan mode trước khi viết code?
   - A. Plan mode chạy nhanh hơn.
   - B. Sửa kế hoạch rẻ hơn sửa code đã viết sai hướng, và plan mode chặn sửa file trong lúc tìm hiểu.
   - C. Plan mode tự viết test.
   - D. Không có plan mode thì Claude không đọc được file.
2. Điều nào giúp Claude tự làm tiếp mà không cần bạn trông?
   - A. Prompt thật dài.
   - B. Một cách kiểm tra trả về đạt hoặc không, như bộ test hoặc linter.
   - C. Tắt toàn bộ quyền.
   - D. Dùng `/clear` sau mỗi bước.
3. Vì sao nên dùng subagent để review trước khi commit?
   - A. Subagent rẻ hơn.
   - B. Subagent có context mới, không bị thiên vị bởi quá trình đã tạo ra code.
   - C. Subagent tự push code.
   - D. Subagent có quyền cao hơn.

<details>
<summary>Đáp án</summary>

1. B: tách hiểu khỏi làm, và sửa hướng sớm thì rẻ hơn.
2. B: có tín hiệu đạt hoặc không, Claude tự lặp đến khi xong.
3. B: context sạch giúp review khách quan hơn.

</details>

## Nguồn

- [The explore → plan → code → commit workflow](https://academy.claude.com/courses/claude-code-101/the-explore-plan-code-commit-workflow)
- [Best practices for Claude Code](https://code.claude.com/docs/en/best-practices)
- [Common workflows](https://code.claude.com/docs/en/common-workflows)

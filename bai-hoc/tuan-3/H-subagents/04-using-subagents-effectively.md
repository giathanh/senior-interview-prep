# W3-H04 · Dùng subagent đúng lúc (Using subagents effectively)

> **Khoá:** Introduction to subagents · **Bài gốc:** Using subagents effectively ([link](https://academy.claude.com/courses/introduction-to-subagents/using-subagents-effectively)) · **Đọc:** ~6 phút

## Bạn sẽ học được gì

- Nhận ra các tình huống subagent phát huy tác dụng: nghiên cứu, review code, cần system prompt riêng.
- Tránh ba phản mẫu (anti-pattern): subagent "chuyên gia", pipeline tuần tự, subagent chạy test.
- Áp dụng một câu hỏi quyết định: **việc trung gian có quan trọng không?**

## Nội dung chính

### Khi nào subagent toả sáng

Subagent hợp nhất khi **phần khám phá tách được khỏi phần thực thi**: bạn cần kết quả chứ không cần tường thuật từng bước, việc khám phá sẽ làm rối ngữ cảnh chính, hoặc nhiệm vụ cần **góc nhìn mới** hay **system prompt riêng**. Nếu mỗi bước phụ thuộc điều bước trước tìm ra, hãy giữ ở luồng chính.

### Nghiên cứu

Đây là trường hợp kinh điển. Ví dụ tìm hiểu cơ chế xác thực trong một codebase lạ: luồng chính cần biết JWT được kiểm tra **ở đâu**, không cần thấy mọi file đã lục qua. Subagent nghiên cứu đọc hàng chục file, lần theo lời gọi hàm, rồi trả về một câu gọn như: *"JWT được kiểm tra ở `middleware/auth.js` dòng 42, gọi từ router Express trong `route/api.js`"*.

### Review code

Claude review tốt hơn khi code được trình bày như **do người khác viết**. Nhờ chính luồng đã viết tính năng review thì phản hồi thường yếu, vì Claude khó nhìn bằng con mắt mới.

Subagent review thấy thay đổi trong ngữ cảnh riêng: chạy `git diff`, đọc file đã sửa, áp tiêu chí review mà không mang lịch sử viết code. Tiêu chuẩn review của dự án được ghi vào system prompt, giúp cả nhóm nhất quán. Giống mẫu evaluator-optimizer ở [W3-B9-01](../B9-agents-workflows/01-agents-and-workflows.md): người chấm tách khỏi người viết.

### System prompt riêng

System prompt mặc định của Claude Code thiên về câu trả lời ngắn gọn, tập trung code. Tốt cho lập trình, nhưng không phải cho mọi việc:

- **Subagent copywriting**: dặn giọng văn, đối tượng, phong cách cho landing page hay email, khác hẳn văn kỹ thuật.
- **Subagent styling**: dặn đọc file design system trước khi viết CSS.

### Khi nào subagent gây hại

Che công việc khỏi luồng chính và nén thành tóm tắt chỉ đáng khi subagent làm được điều luồng chính **không làm được**. Ba phản mẫu thường gặp:

**1. Subagent "chuyên gia".** Prompt kiểu "bạn là chuyên gia Python" hay "bạn là chuyên gia Kubernetes" không thêm giá trị, vì Claude vốn đã có kiến thức đó.

**2. Pipeline tuần tự.** Ví dụ ba subagent tái hiện lỗi, debug, sửa. Sửa lỗi gần như luôn cần phát hiện của bước trước, nên **thông tin bị mất khi bàn giao**. Pipeline chỉ ổn khi các bước thật sự độc lập.

**3. Subagent chạy test.** Khi test hỏng, bạn cần toàn bộ output; subagent chỉ trả "test failed" buộc bạn viết thêm script debug. Theo bài giảng, trong các thử nghiệm, mẫu này cho kết quả **tệ nhất** trong mọi cấu hình.

### Quy tắc quyết định

Tự hỏi: **việc trung gian có quan trọng không?**

- **Không**, chỉ cần kết quả cuối → giao cho subagent.
- **Có**, cần thấy và phản ứng với diễn biến → giữ ở luồng chính.

| Nên dùng subagent | Tránh dùng subagent |
|---|---|
| Nghiên cứu, khám phá | Persona "chuyên gia" không thêm năng lực thật |
| Review code | Pipeline nhiều bước, bước sau phụ thuộc bước trước |
| Việc cần system prompt riêng | Chạy test khi cần toàn bộ output để debug |

## Lưu ý

- Câu bẫy phỏng vấn: "chia việc sửa lỗi cho ba subagent reproduce/debug/fix sẽ chuyên môn hoá và tốt hơn". Sai: các bước phụ thuộc nhau, thông tin mất qua mỗi lần bàn giao.
- Theo tài liệu Claude Code, subagent tuỳ chỉnh nhận system prompt của nó cộng thông tin môi trường cơ bản, **không** nhận system prompt của Claude Code. Vì vậy system prompt riêng thật sự thay đổi hành vi.

## Tự kiểm tra

1. Câu hỏi quyết định có nên dùng subagent là gì?
   - A. Nhiệm vụ có dài không?
   - B. Việc trung gian có quan trọng với luồng chính không?
   - C. Có model rẻ hơn không?
   - D. Có bao nhiêu file trong repo?
2. Vì sao review code bằng subagent thường tốt hơn nhờ chính luồng chính review?
   - A. Subagent dùng model mạnh hơn.
   - B. Subagent nhìn code trong ngữ cảnh riêng, không mang lịch sử đã viết code.
   - C. Luồng chính không chạy được `git diff`.
   - D. Subagent không có giới hạn token.
3. Điều nào là phản mẫu?
   - A. Subagent nghiên cứu codebase lạ.
   - B. Subagent viết copywriting với system prompt riêng.
   - C. Subagent "bạn là chuyên gia Python" không có tool hay hướng dẫn gì khác.
   - D. Subagent review code theo tiêu chuẩn dự án.

<details>
<summary>Đáp án</summary>

1. B: không quan trọng thì giao đi, quan trọng thì giữ lại.
2. B: góc nhìn mới giúp phát hiện vấn đề.
3. C: Claude đã có kiến thức đó, subagent không thêm năng lực.

</details>

## Nguồn

- [Using subagents effectively](https://academy.claude.com/courses/introduction-to-subagents/using-subagents-effectively)
- [Claude Code: Create custom subagents](https://code.claude.com/docs/en/sub-agents)

# W3-H01 · Subagent là gì (What are subagents?)

> **Khoá:** Introduction to subagents · **Bài gốc:** What are subagents? ([link](https://academy.claude.com/courses/introduction-to-subagents/what-are-subagents)) · **Đọc:** ~5 phút

## Bạn sẽ học được gì

- Hiểu subagent trong Claude Code là gì và nó chạy trong ngữ cảnh nào.
- Giải thích vì sao subagent giúp ngữ cảnh chính gọn gàng, và cái giá phải trả.
- Kể tên các subagent có sẵn và biết khi nào cần tự tạo subagent riêng.

## Nội dung chính

### Subagent là trợ lý được giao việc

Subagent là trợ lý chuyên biệt mà Claude Code **giao việc** cho. Mỗi subagent chạy trong **cửa sổ ngữ cảnh riêng** (context window), tự làm việc, rồi chỉ gửi **bản tóm tắt** về luồng hội thoại chính. Mọi bước trung gian, như đọc file, tìm kiếm, gọi tool, đều nằm lại trong ngữ cảnh của subagent.

Nếu bạn đã học mẫu orchestrator-workers ở bài [W3-G01](../G-building-effective-agents/01-building-effective-agents.md), subagent chính là "thợ" trong mẫu đó: Claude ở luồng chính là bộ điều phối, tự quyết khi nào giao việc và giao việc gì.

### Vì sao cần subagent

Mọi lời gọi tool, file đọc, kết quả tìm kiếm đều được ghi vào ngữ cảnh chính. Không gian này **có hạn**; khi đầy, Claude bắt đầu mất dấu phần trước của cuộc trò chuyện.

Subagent giải quyết bằng cách mở một ngữ cảnh mới. Ngữ cảnh ban đầu của subagent gồm:

- **System prompt tuỳ chỉnh** lấy từ file cấu hình, định nghĩa vai trò và cách làm việc của subagent.
- **Mô tả nhiệm vụ** do agent cha (luồng chính) viết dựa trên yêu cầu của bạn.

Sau đó subagent tự làm: đọc file, tìm kiếm, sửa code, tuỳ việc. Khi xong, chỉ phần tóm tắt quay về luồng chính. Phần còn lại được Claude Code lưu vào một **file transcript riêng**.

Lợi ích: ngữ cảnh chính sạch, bạn nhận câu trả lời mà không phải mang theo cả "hành trình" đi tìm nó. Cái giá: luồng chính **không thấy** subagent đã suy luận thế nào để ra kết luận.

### Ví dụ thực tế

Bạn đang khám phá một codebase lạ và muốn biết service nào xử lý hoàn tiền.

- **Không có subagent**: Claude có thể đọc 15 file, chạy vài lệnh tìm kiếm, lần theo nhiều lời gọi hàm. Tất cả lấp đầy ngữ cảnh, dù bạn chỉ cần một sự thật.
- **Có subagent**: subagent Explore khởi động, đào bới trong ngữ cảnh riêng, trả về một câu trả lời gọn. Ngữ cảnh chính chỉ ghi câu hỏi và bản tóm tắt.

### Subagent có sẵn

Claude Code đi kèm vài subagent dùng ngay được:

| Subagent | Dùng cho |
|---|---|
| **General-purpose** | Việc nhiều bước cần cả khám phá lẫn hành động (sửa code) |
| **Explore** | Tìm kiếm và điều hướng codebase nhanh, không sửa file |
| **Plan** | Dùng trong plan mode, nghiên cứu codebase trước khi trình bày kế hoạch |

Explore và Plan không có tool sửa file (Edit, Write), nên dùng an toàn cho việc tìm hiểu.

### Subagent tuỳ chỉnh

Ngoài các subagent có sẵn, bạn tạo được subagent riêng với system prompt và quyền dùng tool của riêng nó: người review code, người viết test, người viết tài liệu... Bài [W3-H02](02-creating-a-subagent.md) hướng dẫn cách tạo.

### Ba lợi ích chính

Chia việc thành phần tập trung, giữ ngữ cảnh chính sạch, và chỉ mang về thông tin cần thiết. Ngữ cảnh càng ít nhiễu, phiên làm việc càng dài và hiệu quả.

## Lưu ý

- Câu bẫy phỏng vấn: "subagent giúp Claude thông minh hơn". Không hẳn. Lợi ích chính là **quản lý ngữ cảnh**: cô lập việc trung gian và chỉ trả về kết quả. Bài [W3-H04](04-using-subagents-effectively.md) bàn khi nào subagent thật sự có ích.
- Đánh đổi quan trọng: luồng chính mất khả năng quan sát chi tiết. Nếu bạn cần thấy từng bước để phản ứng, đừng giao cho subagent.
- Theo tài liệu hiện tại, subagent tuỳ chỉnh mà Claude khởi chạy từ luồng chính mặc định **chạy nền** (background); transcript lưu riêng và không bị ảnh hưởng khi luồng chính nén ngữ cảnh (compaction).

## Tự kiểm tra

1. Khi subagent làm xong, thứ gì quay về ngữ cảnh chính?
   - A. Toàn bộ các file subagent đã đọc.
   - B. Chỉ bản tóm tắt kết quả.
   - C. Mọi lời gọi tool kèm kết quả.
   - D. Không có gì cả.
2. Ngữ cảnh ban đầu của subagent gồm những gì?
   - A. Toàn bộ lịch sử hội thoại chính.
   - B. System prompt từ file cấu hình và mô tả nhiệm vụ do agent cha viết.
   - C. Chỉ câu hỏi gốc của người dùng.
   - D. Transcript của các subagent trước.
3. Subagent có sẵn nào phù hợp nhất để tìm nhanh trong codebase mà không sửa file?
   - A. General-purpose.
   - B. Explore.
   - C. Plan.
   - D. Một subagent tuỳ chỉnh có quyền Write.

<details>
<summary>Đáp án</summary>

1. B: các bước trung gian nằm lại trong ngữ cảnh và transcript của subagent.
2. B: subagent không thừa hưởng lịch sử hội thoại chính.
3. B: Explore tối ưu cho tìm kiếm, không có tool sửa file.

</details>

## Nguồn

- [What are subagents?](https://academy.claude.com/courses/introduction-to-subagents/what-are-subagents)
- [Claude Code: Create custom subagents](https://code.claude.com/docs/en/sub-agents)

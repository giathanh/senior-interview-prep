# W1-A03 · Chọn model phù hợp

> **Khoá:** Claude Platform 101 · **Bài gốc:** Choosing the right model ([link](https://academy.claude.com/courses/claude-platform-101)) · **Đọc:** ~4 phút

## Bạn sẽ học được gì

- Đánh giá bốn tiêu chí cốt lõi khi chọn model: năng lực, tốc độ, chi phí và mức effort.
- So sánh bốn dòng model Claude hiện hành và chọn điểm khởi đầu phù hợp.
- Áp dụng cách tinh chỉnh effort và kết hợp nhiều model dựa trên eval thực tế.

## Nội dung chính

### Bốn tiêu chí cốt lõi

Chọn model là bài toán cân bằng bốn yếu tố theo yêu cầu thực tế:

- **Năng lực:** độ phức tạp của suy luận, lập trình hay tác vụ **agent** (hệ thống để model tự quyết định các bước và tool).
- **Tốc độ:** độ trễ tối đa mà người dùng chấp nhận được.
- **Chi phí:** ngân sách cho phát triển và vận hành tính theo **token** (đơn vị văn bản model xử lý và tính phí).
- **effort** (mức nỗ lực): tham số đánh đổi độ kỹ với độ trễ và chi phí trên cùng một model, thường hiệu quả hơn đổi model vội vàng.

### So sánh các dòng model hiện hành

Cả bốn model hiện hành đều có **context window** (cửa sổ ngữ cảnh) 1M token, đầu ra tối đa 128K token, hỗ trợ hình ảnh và **tool use** (gọi công cụ):

| Model (API ID) | Phù hợp nhất | Giá Input / Output (MTok) | Thinking & effort mặc định |
|---|---|---|---|
| Claude Fable 5.2 (`claude-fable-5-2`) | Suy luận rất khó, nghiên cứu sâu, agent chạy nhiều giờ | $8 / $40 | Luôn bật · `high` |
| Claude Opus 5.5 (`claude-opus-5-5`) | Điểm khởi đầu mặc định; coding agentic, dự án phức tạp | $4 / $20 | Luôn bật · `medium` |
| Claude Sonnet 5.5 (`claude-sonnet-5-5`) | Cân bằng tốc độ và trí thông minh cho tác vụ hằng ngày | $2 / $10 | Adaptive · `high` |
| Claude Haiku 5.5 (`claude-haiku-5-5`) | Khối lượng lớn, độ trễ thấp: phân loại, trích xuất, định tuyến | Từ $0.10 / $0.50 | Adaptive · `medium` |

### Hai chiến lược chọn điểm khởi đầu

- **Ưu tiên hiệu quả (efficiency-first):** bắt đầu với `claude-haiku-5-5`, đo trên dữ liệu thật và chỉ nâng cấp khi thiếu năng lực. Phù hợp nguyên mẫu nhanh hoặc hệ thống nhạy chi phí và độ trễ.
- **Ưu tiên năng lực (capability-first):** bắt đầu với `claude-opus-5-5`, tối ưu **prompt** (nội dung gửi cho model), sau đó hạ `effort` hoặc hạ model khi đã ổn định. Chỉ lên `claude-fable-5-2` khi **eval** (bộ đánh giá) trên Opus 5.5 ở mức `xhigh`/`max` vẫn chưa đạt.

Bạn cũng có thể kết hợp hai model: giao phần lớn khối lượng cho Haiku và chỉ gọi Opus/Fable ở bước điều phối hoặc quyết định khó. Mọi quyết định nên dựa trên eval đo bằng dữ liệu thật.

## Lưu ý

- Dùng đúng model ID chuẩn (`claude-opus-5-5`, `claude-sonnet-5-5`, `claude-haiku-5-5`, `claude-fable-5-2`), không thêm hậu tố ngày.
- Trên Opus 5.5 và Fable 5.2, **thinking** (suy nghĩ trước khi trả lời) luôn bật, không tắt được bằng `thinking: {type: "disabled"}`.
- Trước khi nâng hạng model, hãy tối ưu prompt và thử điều chỉnh `effort` trước.

## Tự kiểm tra

1. Hệ thống cần phân loại hàng trăm nghìn phản hồi mỗi ngày với độ trễ và chi phí thấp nhất. Điểm khởi đầu phù hợp nhất là gì?
   - A. `claude-fable-5-2` với effort `max`
   - B. `claude-haiku-5-5` theo hướng ưu tiên hiệu quả
   - C. `claude-opus-5-5` cho mọi request không cần eval
   - D. `claude-sonnet-5-5` vì Haiku không hỗ trợ tool use
2. Đang dùng `claude-opus-5-5` cho coding agent và muốn giảm chi phí trước khi đổi model, bạn nên thử gì trước?
   - A. Thêm hậu tố ngày vào model ID
   - B. Đặt `temperature=0`
   - C. Giảm `effort` và kiểm chứng bằng eval trên dữ liệu thật
   - D. Tắt thinking bằng `thinking: {type: "disabled"}`
3. Khi nào nên cân nhắc nâng từ `claude-opus-5-5` lên `claude-fable-5-2`?
   - A. Cho mọi chatbot đơn giản ngay từ đầu
   - B. Khi muốn giá mỗi MTok thấp nhất
   - C. Khi eval trên Opus 5.5 ở mức `xhigh`/`max` vẫn chưa đạt với bài toán suy luận dài, rất khó
   - D. Khi cần context window lớn hơn 1M token

<details>
<summary>Đáp án</summary>

1. B: Haiku 5.5 nhanh nhất, rẻ nhất và vẫn hỗ trợ đầy đủ tool use cho phân loại khối lượng lớn.
2. C: Tinh chỉnh `effort` là đòn bẩy chính để cân bằng chi phí và độ kỹ; Opus 5.5 không nhận `temperature` và không cho tắt thinking.
3. C: Fable 5.2 dành cho bài toán suy luận dài vượt ngưỡng Opus 5.5; cả bốn model hiện hành đều có context window 1M token.

</details>

## Nguồn

- [Claude Platform 101 · Choosing the right model](https://academy.claude.com/courses/claude-platform-101)
- [Models overview](https://platform.claude.com/docs/en/models/overview)
- [Choosing the right model](https://platform.claude.com/docs/en/about-claude/models/choosing-a-model)
- Viết dựa trên tài liệu chính thức, không xem được nội dung bài giảng.

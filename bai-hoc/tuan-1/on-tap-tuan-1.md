# W1-OT · Ôn tập tuần 1: nền tảng Claude API

> **Khoá:** Ôn tập tuần 1 · **Bài gốc:** Tổng hợp 47 bài của tuần 1 ([tiến độ](TIEN-DO.md)) · **Đọc:** ~20 phút

## Bạn sẽ học được gì

- Hệ thống lại nền tảng gọi Claude API: model, `messages`, `system`, streaming, structured outputs, thinking và `effort`.
- Nhớ các thay đổi API dễ bị hỏi: lỗi 400 với `temperature`, prefill, `budget_tokens`, tắt thinking trên Opus 5.5.
- Ôn quy trình eval, kỹ thuật viết prompt, RAG, và các tính năng ảnh, PDF, citations, prompt caching, code execution.

## Nội dung chính

| Chủ đề | Bài | Điểm cần nhớ |
|---|---|---|
| Nền tảng Claude | [A01](A-claude-platform-101/01-what-is-the-claude-platform.md) → [A13](A-claude-platform-101/13-building-with-claude-code.md) | Messages API cho kiểm soát từng lượt, Managed Agents cho tác vụ dài có sandbox; model ID không có hậu tố ngày; API key chỉ ở backend |
| Gọi API | [B1-01](B1-accessing-the-api/01-accessing-the-api.md) → [B1-08](B1-accessing-the-api/08-structured-data.md) | API không giữ trạng thái: gửi lại `system` và lịch sử mỗi lượt; `usage` khi stream là số tích luỹ; JSON dùng structured outputs, không prefill |
| Thinking | [A06](A-claude-platform-101/06-what-is-thinking.md), [B6-01](B6-features-of-claude/01-extended-thinking.md) | `thinking: {"type": "adaptive"}` + `output_config.effort`; giữ nguyên mọi block `thinking` và `redacted_thinking` |
| Eval | [B2-01](B2-prompt-evaluation/01-prompt-evaluation.md) → [B2-06](B2-prompt-evaluation/06-code-based-grading.md) | Có eval trước khi tối ưu; đổi từng biến một; code chấm phần cố định, LLM judge chấm phần chủ quan và phải hiệu chuẩn |
| Prompt engineering | [B3-01](B3-prompt-engineering/01-prompt-engineering.md) → [B3-05](B3-prompt-engineering/05-providing-examples.md) | Rõ ràng, cụ thể; thẻ XML tách dữ liệu; ví dụ mẫu đúng và có ca biên |
| RAG | [B5-01](B5-rag-agentic-search/01-introducing-retrieval-augmented-generation.md) → [B5-07](B5-rag-agentic-search/07-a-multi-index-rag-pipeline.md) | Anthropic không có API embedding; tìm kiếm lai BM25 + embedding gộp bằng RRF; kho nhỏ thì cân nhắc caching thay RAG |
| Ảnh, PDF, citations | [B6-02](B6-features-of-claude/02-image-support.md) → [B6-04](B6-features-of-claude/04-citations.md) | Block `image`/`document`; token ảnh ≈ ⌈w/28⌉×⌈h/28⌉; PDF gửi cả chữ lẫn ảnh mỗi trang; citations không dùng chung với structured outputs |
| Prompt caching | [B6-05](B6-features-of-claude/05-prompt-caching.md) → [B6-07](B6-features-of-claude/07-prompt-caching-in-action.md) | Tiền tố `tools` → `system` → `messages`; TTL 5 phút; tối đa 4 breakpoint; dưới ngưỡng thì âm thầm không cache |
| Code execution, Files API | [B6-08](B6-features-of-claude/08-code-execution-and-the-files-api.md) | Tool phía server, sandbox không mạng; `container_upload`; `client.files.*` không cần beta header |

## Lưu ý

- **Lỗi 400 trên `claude-opus-5-5`:** `temperature`/`top_p`/`top_k`, prefill lượt `assistant`, `budget_tokens`, `thinking: {"type": "disabled"}`, `tool_choice` kiểu `any` hoặc `tool`, citations cùng `output_config.format`.
- **Lỗi không báo lỗi:** cache dưới ngưỡng token (kiểm tra `usage`), lỗi quá tải giữa lúc stream (sự kiện `error` sau HTTP 200), từ chối (`stop_reason: "refusal"`).
- **Đếm token đúng:** tổng input = `input_tokens` + `cache_read_input_tokens` + `cache_creation_input_tokens`; `usage` trong `message_delta` là số tích luỹ.
- **Bài gốc khác tài liệu:** nhiều bài giảng của khoá *Building with the Claude API* dùng Haiku 4.5, `temperature`, prefill và `budget_tokens`. Các bài tuần 1 đã ghi lại cách làm hiện hành trong mục Lưu ý.

## Tự kiểm tra

1. Ứng dụng gửi `thinking: {"type": "disabled"}` tới `claude-opus-5-5` để giảm độ trễ. Kết quả và cách sửa?
   - A. Chạy bình thường, thinking bị tắt
   - B. Lỗi 400; giữ adaptive thinking và hạ `output_config.effort` xuống `low`
   - C. Lỗi 400; dùng `budget_tokens: 0`
   - D. Thinking bị bỏ qua, phải đổi sang `temperature: 0`
2. Tác vụ chạy hàng giờ, cần sandbox để chạy code và lưu file giữa các bước, và bạn không muốn tự dựng vòng lặp agent. Chọn gì?
   - A. Messages API với `while True`
   - B. Managed Agents
   - C. Batch API
   - D. Gọi Claude Code từ trình duyệt
3. Mỗi tác vụ người dùng, backend của bạn tạo mới Agent, Environment và Session trên Managed Agents. Nên sửa thế nào?
   - A. Không cần sửa
   - B. Tạo Agent và Environment một lần, lưu id, mỗi tác vụ chỉ tạo Session mới
   - C. Gộp mọi người dùng vào một Session
   - D. Tạo Agent mới mỗi lượt để tránh lẫn ngữ cảnh
4. Lượt thứ năm của chatbot, Claude không còn theo giọng văn đã đặt. Code chỉ gửi `system` ở request đầu tiên. Nguyên nhân?
   - A. Model giới hạn 4 lượt
   - B. Messages API không giữ trạng thái; mỗi request phải gửi lại `system` cùng toàn bộ lịch sử
   - C. Cần prefill lượt `assistant` bằng giọng văn mong muốn
   - D. System prompt hết hạn sau 5 phút
5. Đang stream thì kết nối nhận sự kiện `error` loại `overloaded_error`, dù HTTP đã trả 200. Hiểu thế nào?
   - A. Không thể xảy ra vì HTTP đã 200
   - B. Lỗi có thể đến giữa stream dưới dạng sự kiện; code phải xử lý và thử lại
   - C. Phải tăng `max_tokens`
   - D. Đây là cảnh báo, có thể bỏ qua
6. Bạn so sánh prompt A và B. Prompt B chạy với `effort: "high"`, prompt A với mặc định. Vấn đề?
   - A. Không vấn đề gì
   - B. Đổi hai biến cùng lúc, không biết điểm thay đổi do prompt hay do `effort`
   - C. `effort` không ảnh hưởng chất lượng
   - D. Phải dùng hai bộ dữ liệu khác nhau
7. LLM judge so sánh cặp câu trả lời và hay chọn phương án đứng trước. Cách giảm thiên lệch này?
   - A. Dùng model judge lớn hơn
   - B. Chấm hai lần, đảo thứ tự A/B, và hiệu chuẩn với nhãn người chấm trên một tập mẫu
   - C. Tăng `temperature` của judge
   - D. Bỏ LLM judge, chấm hoàn toàn bằng regex
8. Bạn đưa 3 ví dụ mẫu, trong đó một ví dụ gán nhãn sai. Điều gì dễ xảy ra?
   - A. Claude tự nhận ra và bỏ qua ví dụ sai
   - B. Claude bắt chước sát ví dụ, nên lỗi có thể lặp lại ở kết quả thật
   - C. API trả lỗi 400
   - D. Không ảnh hưởng vì chỉ có 3 ví dụ
9. Bạn muốn câu trả lời ít markdown. Cách nào hiệu quả theo bài học?
   - A. Viết hoa "KHÔNG ĐƯỢC DÙNG MARKDOWN" nhiều lần
   - B. Nói rõ yêu cầu, và chính prompt cũng viết gọn, ít markdown
   - C. Prefill lượt `assistant` bằng văn bản thuần
   - D. Đặt `temperature` thấp
10. Kho tài liệu nội bộ chỉ khoảng 150.000 token, ít thay đổi. Hướng nào nên cân nhắc trước?
    - A. Dựng ngay pipeline RAG với vector store
    - B. Đưa thẳng tài liệu vào prompt và dùng prompt caching
    - C. Fine-tune model
    - D. Gọi `client.embeddings.create`
11. Bạn đổi sang model embedding mới cho câu hỏi, giữ nguyên vector cũ của tài liệu. Hậu quả?
    - A. Không sao, vector tương thích
    - B. Kết quả tìm kiếm sai lệch; phải nhúng lại toàn bộ kho bằng cùng model
    - C. Chỉ chậm hơn
    - D. Claude tự chuyển đổi vector
12. Prompt có 5 block system cố định, block 6 chứa giờ hiện tại và câu hỏi. Bạn đặt `cache_control` ở block 6. Kết quả?
    - A. Cache hoạt động tốt
    - B. Mỗi request ghi cache mới nhưng không bao giờ đọc trúng; nên đặt breakpoint ở block 5
    - C. API trả lỗi 400
    - D. API tự tìm và cache block 1–5
13. Code lưu lịch sử bằng cách chỉ giữ block có `type` là `thinking`, `text`, `tool_use`. Lỗi tiềm ẩn?
    - A. Không có
    - B. Bỏ mất block `redacted_thinking`, làm hỏng hội thoại có tool
    - C. Tốn thêm token
    - D. Mất cache của `tools`
14. Bạn cần JSON đúng schema và đồng thời trích dẫn nguồn cho từng giá trị. Cách nào chạy được?
    - A. Bật citations và gửi `output_config.format`
    - B. Bật citations, yêu cầu mỗi trường một dòng `ten: giá trị` kèm trích dẫn, rồi tự tách thành JSON trong code
    - C. Prefill `{` và bật citations
    - D. Dặn "chỉ trả JSON" trong system prompt
15. Claude cần phân tích `sales.csv` bằng code execution và trả về biểu đồ. Cách đúng?
    - A. Đưa đường dẫn file trên máy vào prompt
    - B. Tải file lên bằng `client.files.upload`, gửi block `container_upload`; biểu đồ trả về dạng `file_id`, tải về bằng `client.files.download`
    - C. Dặn Claude tải file từ URL nội bộ trong sandbox
    - D. Gửi CSV dạng block `image`

<details>
<summary>Đáp án</summary>

1. B: Trên Opus 5.5, thinking luôn bật; nút điều khiển là `effort`. Xem [A03](A-claude-platform-101/03-choosing-the-right-model.md), [A06](A-claude-platform-101/06-what-is-thinking.md).
2. B: Managed Agents lo vòng lặp, session và sandbox phía server. Xem [A01](A-claude-platform-101/01-what-is-the-claude-platform.md), [A11](A-claude-platform-101/11-what-are-managed-agents.md).
3. B: Agent và Environment là cấu hình dùng lại. Xem [A12](A-claude-platform-101/12-building-your-first-managed-agent.md).
4. B: Xem [B1-04](B1-accessing-the-api/04-multi-turn-conversations.md), [B1-05](B1-accessing-the-api/05-system-prompts.md).
5. B: Khi stream bắt đầu thì mã HTTP đã là 200; lỗi đến dưới dạng sự kiện. Xem [B1-07](B1-accessing-the-api/07-response-streaming.md).
6. B: Giữ cố định dữ liệu, model, `max_tokens`, `effort` khi so sánh. Xem [B2-02](B2-prompt-evaluation/02-a-typical-eval-workflow.md), [B2-04](B2-prompt-evaluation/04-running-the-eval.md).
7. B: Đây là position bias. Xem [B2-05](B2-prompt-evaluation/05-model-based-grading.md).
8. B: Ví dụ phải đúng và nên có ca biên. Xem [B3-05](B3-prompt-engineering/05-providing-examples.md).
9. B: Phong cách prompt ảnh hưởng phong cách đầu ra. Xem [B3-02](B3-prompt-engineering/02-being-clear-and-direct.md).
10. B: Kho dưới khoảng 200.000 token thường hợp với caching hơn RAG. Xem [B5-01](B5-rag-agentic-search/01-introducing-retrieval-augmented-generation.md), [B6-05](B6-features-of-claude/05-prompt-caching.md).
11. B: Tài liệu và câu hỏi phải dùng cùng model embedding. Xem [B5-03](B5-rag-agentic-search/03-text-embeddings.md).
12. B: Cache chỉ ghi ở breakpoint; đặt ở block cuối cùng không đổi. Xem [B6-06](B6-features-of-claude/06-rules-of-prompt-caching.md).
13. B: Nối nguyên `response.content` là cách an toàn. Xem [B6-01](B6-features-of-claude/01-extended-thinking.md).
14. B: Citations cùng `output_config.format` trả lỗi 400; "chỉ trả JSON" có thể làm mất trích dẫn. Xem [B6-04](B6-features-of-claude/04-citations.md), [B1-08](B1-accessing-the-api/08-structured-data.md).
15. B: Sandbox không có mạng và không đọc được máy của bạn. Xem [B6-08](B6-features-of-claude/08-code-execution-and-the-files-api.md).

</details>

## Nguồn

- Mục "Bạn sẽ học được gì", "Lưu ý" và "Tự kiểm tra" của 47 bài tuần 1 (link trong bảng và lời giải).
- [Building with the Claude API](https://academy.claude.com/courses/building-with-the-claude-api), [Claude Platform 101](https://academy.claude.com/courses/claude-platform-101)

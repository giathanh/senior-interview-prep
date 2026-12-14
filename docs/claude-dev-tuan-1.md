# Tuần 1: Nền tảng Claude API

Tuần này học hai khoá **Claude Platform 101** và **Building with the Claude API**. Bản tóm tắt dựa trên tài liệu API hiện hành, không phải nội dung từng bài giảng. Nội dung thuộc hai phần thi Applications & Integration (20%, nặng điểm nhất) và Model Selection & Optimization (12%), theo đề cương hiệu lực từ 7/12/2026.

## 1. Messages API: mọi thứ đi qua một endpoint

- Mọi request đều gửi tới `POST /v1/messages`. Tool use, structured output hay thinking đều là tham số của endpoint này, không phải API riêng.
- **API không lưu trạng thái hội thoại.** Mỗi request phải gửi lại toàn bộ lịch sử `messages`, xen kẽ lượt `user` và `assistant`.
- **`system`** là chỉ dẫn chung cho cả cuộc hội thoại. Nó nằm ngoài mảng `messages`.
- **Phản hồi là một danh sách content block** (`text`, `thinking`, `tool_use`…). Phải kiểm tra `type` của từng block trước khi đọc nội dung.
- **`max_tokens`** là giới hạn token đầu ra. Đặt thấp quá sẽ bị cắt giữa chừng.
- **`stop_reason`** cho biết vì sao model dừng:

| Giá trị | Ý nghĩa |
|---|---|
| `end_turn` | Model trả lời xong |
| `max_tokens` | Chạm giới hạn đầu ra |
| `stop_sequence` | Gặp một chuỗi dừng bạn khai báo trong `stop_sequences` |
| `tool_use` | Model muốn gọi tool |
| `pause_turn` | Vòng lặp server tool (như web search) tạm dừng; gửi lại phản hồi để model làm tiếp |
| `refusal` | Model từ chối trả lời |
| `model_context_window_exceeded` | Chạm giới hạn cửa sổ context của model |

## 2. Chọn model

| Dòng model | Khi nào dùng | Giá input/output mỗi 1 triệu token |
|---|---|---|
| **Opus 5.5** | Mặc định cho phần lớn tác vụ, nhất là việc phức tạp | $4 / $20 |
| **Sonnet 5.5** | Khối lượng lớn, cần cân bằng giữa tốc độ và chất lượng | $2 / $10 |
| **Haiku 5.5** | Tác vụ đơn giản, cần nhanh và rẻ (phân loại, trích xuất) | $0,10 / $0,50 (prompt tới 100K token; dài hơn là $0,50 / $2,50) |
| **Fable 5.2** | Suy luận khó nhất, tác vụ agent dài | $8 / $40 |

*Giá tại thời điểm 11/2026.*

- **Effort** (`output_config.effort`: low → max) điều chỉnh mức độ suy nghĩ kỹ và lượng token tiêu tốn. Trước khi đổi sang model rẻ hơn, hãy thử hạ effort trên cùng model.
- **Thinking**: các model mới dùng `thinking: {type: "adaptive"}`, model tự quyết định nghĩ bao nhiêu. Kiểu cũ `budget_tokens` đã bị loại bỏ trên các model này.
- **Bẫy hay gặp khi ôn thi:** chọn model rẻ nhất chưa chắc rẻ nhất. Hãy tính chi phí trên mỗi tác vụ hoàn thành, không phải trên mỗi request.

## 3. Token và chi phí

- **Token đầu ra đắt gấp khoảng 5 lần token đầu vào**, nên giới hạn độ dài câu trả lời giúp tiết kiệm đáng kể.
- **Đếm token trước khi gửi** bằng `messages.count_tokens`, không dùng tokenizer của bên khác.
- **Context window của các model hiện tại là 1 triệu token.** Hội thoại rất dài có thể dùng compaction (tính năng beta) để tóm tắt phần cũ khi chạm ngưỡng token bạn đặt (mặc định 150K) hoặc khi bạn chủ động gọi.

## 4. Streaming

- Nên dùng khi đầu ra dài, hoặc khi cần hiện chữ dần cho người dùng như trong chatbot. Streaming cũng giúp tránh timeout khi `max_tokens` lớn.
- Python SDK có helper `client.messages.stream(...)`: dùng `text_stream` để in từng phần chữ và `get_final_message()` để lấy phản hồi đầy đủ.
- **Nếu tự xử lý sự kiện:** thứ tự là `message_start` → các block (`content_block_start`, `content_block_delta`, `content_block_stop`) → `message_delta` (chứa `stop_reason`) → `message_stop`. `content_block_stop` chỉ đóng một block; sự kiện kết thúc là `message_stop`. Luôn đọc `stop_reason` để phát hiện câu trả lời bị cắt vì `max_tokens`.

## 5. Prompt caching (rất hay được hỏi)

- **Cache khớp theo phần đầu (prefix) của request.** Thứ tự là `tools`, rồi `system`, rồi `messages`. Chỉ cần đổi một byte trong phần đầu là mọi thứ phía sau mất cache.
- **Bật cache:** thêm `cache_control: {type: "ephemeral"}` vào một block (đặt breakpoint thủ công, tối đa 4) hoặc ở cấp request (tự động cache, breakpoint dời dần theo hội thoại). Cache mặc định sống 5 phút, có thể đặt 1 giờ.
- **Chi phí:** ghi cache 5 phút tốn 1,25 lần giá input, cache 1 giờ tốn 2 lần. Đọc cache tốn 0,05 lần trên Opus 5.5 và Sonnet 5.5, 0,025 lần trên Fable 5.1/5.2, và 0,1 lần trên các model khác.
- **Đặt breakpoint theo nhịp thay đổi:** ví dụ một breakpoint sau system prompt và tool (gần như không đổi), một breakpoint sau tài liệu đổi vài lần mỗi ngày. Đặt breakpoint sau câu hỏi của người dùng thì prefix lần nào cũng khác, gần như không bao giờ đọc được cache.
- **Kiểm tra cache có hoạt động:** xem `usage.cache_read_input_tokens`. Nếu luôn bằng 0, thường là do:
  - Đưa thời gian hiện tại hoặc ID ngẫu nhiên vào system prompt.
  - JSON không sắp xếp key, nên mỗi lần một thứ tự khác.
  - Danh sách tool thay đổi giữa các request.
  - Phần đầu request quá ngắn so với mức tối thiểu để được cache (512–4096 token tuỳ model).
- **Nguyên tắc:** đặt phần cố định lên đầu, phần thay đổi ra sau cùng.

## 6. Batch API

- **Rẻ hơn 50%** so với gọi thông thường. Kết quả có trong tối đa 24 giờ, thường dưới 1 giờ.
- Dùng cho việc không cần trả lời ngay: chấm điểm hàng loạt, xử lý tài liệu, chạy eval.
- **Kết quả trả về không theo thứ tự**, nên phải ghép lại theo `custom_id` của từng request.

## 7. Xử lý lỗi

- **Có thể thử lại:** 429 (bị giới hạn tốc độ, đọc header `retry-after`), lỗi 5xx, lỗi mạng. SDK mặc định tự thử lại 2 lần.
- **Không nên thử lại:** 400 (request sai), 401 và 403 (sai key hoặc thiếu quyền), 404 (sai tên model).
- **Bắt lỗi theo từng loại cụ thể** (`RateLimitError`, `APIStatusError`…), đừng gom chung vào một except.

## Bài tự làm: chatbot có streaming

Đoạn code Python dưới đây gộp streaming, hội thoại nhiều lượt, cache và theo dõi token (chưa chạy thử). Breakpoint trên `SYSTEM` cache phần system; `cache_control` ở cấp request cache thêm lịch sử hội thoại:

```python
import anthropic

client = anthropic.Anthropic()
SYSTEM = [{
    "type": "text",
    "text": "Bạn là trợ lý ôn phỏng vấn system design...",  # hãy viết dài hơn để đủ mức cache tối thiểu
    "cache_control": {"type": "ephemeral"},
}]
history = []

while True:
    history.append({"role": "user", "content": input("Bạn: ")})
    with client.messages.stream(
        model="claude-opus-5-5",
        max_tokens=64000,
        system=SYSTEM,
        messages=history,
        cache_control={"type": "ephemeral"},  # tự động cache cả lịch sử hội thoại
    ) as stream:
        for text in stream.text_stream:
            print(text, end="", flush=True)
        msg = stream.get_final_message()
    print()
    history.append({"role": "assistant", "content": msg.content})
    u = msg.usage
    print(f"[input {u.input_tokens} · cache đọc {u.cache_read_input_tokens} · output {u.output_tokens}]")
```

Sau khi chạy được, hãy làm thêm:

1. Đổi `model` sang Sonnet 5.5 và Haiku 5.5, rồi so sánh chất lượng, tốc độ và số token.
2. Hỏi tiếp vài lượt và xem `cache đọc` tăng dần theo độ dài lịch sử. Thử bỏ `cache_control` ở cấp request để thấy chỉ phần system được cache.
3. Thêm `output_config={"effort": "low"}`, sau đó thử `"high"`, và so sánh số token đầu ra.
4. Viết một script nhỏ gửi khoảng 10 câu hỏi qua Batch API, rồi ghép kết quả lại theo `custom_id`.

**Lưu ý:** đề thi có thể được viết trước khi các model mới nhất ra mắt. Hãy nắm chắc khái niệm (đánh đổi giữa các model, cách cache hoạt động, khi nào dùng Batch) hơn là học thuộc tên model hay giá cụ thể.

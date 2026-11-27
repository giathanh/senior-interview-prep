# W1-B1-07 · Streaming phản hồi (Response streaming)

> **Khoá:** Building with the Claude API · **Bài gốc:** Response streaming ([link](https://academy.claude.com/courses/building-with-the-claude-api)) · **Đọc:** ~5 phút

## Bạn sẽ học được gì

- Hiểu cơ chế **streaming** (nhận phản hồi dần từng phần) qua Server-Sent Events (SSE) và khi nào nên bật.
- Nắm thứ tự các sự kiện trong một luồng SSE từ `message_start` đến `message_stop`.
- Dùng `client.messages.stream()` và `get_final_message()` trong Python SDK để vừa hiển thị tức thì vừa thu lại `Message` đầy đủ.

## Nội dung chính

### Vì sao cần streaming

Mặc định, `client.messages.create()` đợi model sinh xong toàn bộ câu trả lời rồi mới trả về một cục JSON. Với phản hồi dài hoặc khi **thinking** (suy nghĩ trước khi trả lời) chạy lâu, người dùng phải chờ nhiều giây trước màn hình trắng, đồng thời kết nối HTTP dễ bị ngắt vì timeout.

Khi bật **streaming** (`"stream": true`), server đẩy từng mảnh kết quả ngay khi sinh xong thông qua **Server-Sent Events (SSE)**. Cách này giảm mạnh thời gian thấy chữ đầu tiên (TTFT) và giữ kết nối HTTP sống suốt quá trình xử lý tác vụ dài.

### Vòng đời sự kiện SSE

Mỗi luồng streaming tuân theo bốn chặng sự kiện cố định:

1. **`message_start`**: mở đầu luồng, chứa đối tượng `Message` có `content` rỗng và `stop_reason` là `null`.
2. **Các content block** (mỗi block có `index` khớp vị trí trong mảng `content` cuối): bắt đầu bằng `content_block_start`, nối tiếp bởi nhiều `content_block_delta`, kết thúc bằng `content_block_stop`.
3. **`message_delta`**: cập nhật thông tin cấp tin nhắn như `stop_reason` (lý do dừng) và thống kê `usage`.
4. **`message_stop`**: báo hiệu luồng đã kết thúc hoàn toàn.

| Loại `delta` | Mục đích | Trường dữ liệu chính |
|---|---|---|
| `text_delta` | Mảnh văn bản trả lời cho người dùng | `text` |
| `input_json_delta` | Mảnh JSON tham số khi **tool use** (gọi công cụ) | `partial_json` |
| `thinking_delta` | Mảnh nội dung suy luận của model | `thinking` |
| `signature_delta` | Chữ ký xác thực block thinking (gửi ngay trước `content_block_stop`) | `signature` |

Ngoài ra, luồng có thể xen kẽ sự kiện `ping` (giữ kết nối) hoặc `error` (như `overloaded_error` khi hệ thống quá tải).

### Streaming trong Python SDK

Thay vì truyền `stream=True` vào `create()` rồi tự lắp ghép sự kiện, tài liệu khuyến nghị dùng context manager `client.messages.stream()`. Helper này tự bật `stream=True`, cung cấp `stream.text_stream` để in chữ tức thì, và cung cấp `stream.get_final_message()` để lấy đối tượng `Message` hoàn chỉnh sau khi luồng kết thúc.

## Ví dụ code

```python
import anthropic

client = anthropic.Anthropic()

# Dùng messages.stream() để vừa in từng mảnh văn bản vừa gom đủ Message cuối
with client.messages.stream(
    model="claude-opus-5-5",
    max_tokens=1024,
    messages=[
        {
            "role": "user",
            "content": "Giải thích ngắn gọn cơ chế Server-Sent Events trong 3 ý.",
        }
    ],
) as stream:
    for text in stream.text_stream:
        print(text, end="", flush=True)

    # Thu lại đối tượng Message đầy đủ (content, stop_reason, usage) để lưu lịch sử
    final_message = stream.get_final_message()

print("\n---")
print("Stop reason:", final_message.stop_reason)
print("Output tokens:", final_message.usage.output_tokens)
```

## Lưu ý

- **Số `usage` trong `message_delta` là giá trị tích luỹ (cumulative):** Đừng cộng dồn `output_tokens` qua từng sự kiện `message_delta`; hãy lấy giá trị ở sự kiện cuối hoặc đọc từ `stream.get_final_message().usage`.
- **Lỗi xảy ra sau khi HTTP đã trả 200:** Khi streaming bắt đầu, mã HTTP đã là `200 OK`, nên lỗi quá tải giữa chừng sẽ đến dưới dạng sự kiện `error` (`overloaded_error`, tương đương HTTP 529). Python SDK tự đóng stream và ném exception để bạn bắt và xử lý.
- **Một số block không chia nhỏ delta:** Các block như `redacted_thinking` hay kết quả **tool phía server** (`web_search_tool_result`) được gửi nguyên khối thay vì qua nhiều `content_block_delta`.

## Tự kiểm tra

1. Trong Python SDK, phương thức nào được khuyến nghị để vừa hiển thị văn bản theo thời gian thực vừa thu lại đối tượng `Message` đầy đủ?
   - A. `client.messages.create()` không truyền `stream`.
   - B. `client.messages.stream()` kết hợp `stream.text_stream` và `stream.get_final_message()`.
   - C. `client.messages.count_tokens()`.
   - D. `client.messages.batches.create()`.
2. Số token trong trường `usage` của sự kiện `message_delta` mang ý nghĩa gì?
   - A. Chỉ là số token của mảnh chữ vừa nhận, phải tự cộng dồn.
   - B. Là tổng số token tích luỹ (cumulative) tính đến thời điểm đó.
   - C. Luôn bằng 0 cho tới khi gọi lại API lần hai.
   - D. Chỉ đếm token của `system prompt`.
3. Khi streaming gặp lỗi quá tải giữa chừng (tương đương HTTP 529 ở chế độ thường), API báo lỗi qua cơ chế nào?
   - A. Đổi mã HTTP status của kết nối đã mở từ 200 sang 529.
   - B. Gửi một sự kiện SSE `event: error` (như `overloaded_error`) trong luồng; SDK sẽ kết thúc stream và ném lỗi.
   - C. In thông báo lỗi lẫn vào `text_delta`.
   - D. Đóng âm thầm mà không gửi sự kiện nào.

<details>
<summary>Đáp án</summary>

1. B: `messages.stream()` tự xử lý giao thức SSE, cho phép lặp qua `text_stream` và gọi `get_final_message()` để gom đủ `Message`.
2. B: Theo tài liệu chính thức, `usage` trong `message_delta` là giá trị tích luỹ, không cộng dồn thủ công.
3. B: Do header HTTP 200 đã gửi khi mở SSE, lỗi giữa luồng được truyền qua sự kiện `error` và được SDK chuyển thành exception.

</details>

## Nguồn

- [Building with the Claude API · Response streaming](https://academy.claude.com/courses/building-with-the-claude-api)
- [Streaming messages](https://platform.claude.com/docs/en/build-with-claude/streaming)
- Viết dựa trên tài liệu chính thức, không xem được nội dung bài giảng.

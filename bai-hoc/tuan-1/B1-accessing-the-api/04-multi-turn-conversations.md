# W1-B1-04 · Hội thoại nhiều lượt (Multi-turn conversations)

> **Khoá:** Building with the Claude API · **Bài gốc:** Multi-turn conversations ([link](https://academy.claude.com/courses/building-with-the-claude-api)) · **Đọc:** ~4 phút

## Bạn sẽ học được gì

- Giải thích vì sao Messages API không lưu trạng thái (stateless) và ứng dụng phải tự giữ lịch sử.
- Xây dựng vòng lặp hội thoại nhiều lượt bằng cách tích luỹ đúng mảng `messages`.
- Tránh lỗi thường gặp về thứ tự vai trò, giới hạn ngữ cảnh và chi phí token khi hội thoại kéo dài.

## Nội dung chính

### Vì sao Messages API không lưu trạng thái

Messages API mặc định là **stateless** (không lưu trạng thái): mỗi request `POST /v1/messages` độc lập, server không tự nhớ các lượt trước đó. Nếu bạn gửi *"Rút gọn câu trả lời trên còn 3 dòng"* mà không kèm lượt hỏi đáp trước, model không biết bạn đang nói tới nội dung nào.

Vì vậy, để tạo **hội thoại nhiều lượt** (multi-turn conversation — cuộc hội thoại có nhiều lượt hỏi đáp), ứng dụng phải tự lưu danh sách tin nhắn và gửi lại lịch sử đó trong tham số `messages` ở mỗi request mới.

### Cấu trúc mảng `messages` và quy tắc luân phiên

Mảng `messages` gồm các đối tượng có `role` và `content`, xếp theo thứ tự thời gian:

- **Luân phiên vai trò:** Các lượt xen kẽ `"user"` và `"assistant"`, bắt đầu và kết thúc bằng `"user"`. Nếu hai tin nhắn liên tiếp có cùng `role`, API tự gộp thành một lượt.
- **Lưu phản hồi của model:** Sau mỗi request, bạn nối thêm `{"role": "assistant", "content": response.content}` (hoặc trích phần `text` với hội thoại văn bản thuần) vào lịch sử trước lượt hỏi tiếp theo.
- **Giới hạn và chi phí:** Một request nhận tối đa 100.000 phần tử `messages`, nhưng tổng token (đơn vị văn bản model xử lý và tính phí) phải nằm trong **context window** (cửa sổ ngữ cảnh). Do gửi lại toàn bộ lịch sử mỗi lượt, `input_tokens` tăng cộng dồn theo độ dài hội thoại.

### Quản lý hội thoại dài

Khi hội thoại kéo dài nhiều lượt, bạn cần kiểm soát chi phí và độ chính xác:

- Bật **prompt caching** (cache prompt — lưu phần đầu request để dùng lại) nhằm giảm phí và độ trễ cho phần lịch sử lặp lại.
- Tóm tắt hoặc dùng **compaction** (nén ngữ cảnh phía server) khi gần chạm giới hạn ngữ cảnh.
- Nếu muốn server giữ lịch sử tạm thời để các lượt sau chỉ gửi tin nhắn mới, API có tính năng **Message Threads** (beta; hết hạn sau 5 phút không hoạt động, xoá tối đa sau 1 giờ).

## Ví dụ code

```python
import anthropic

client = anthropic.Anthropic()


def chat_turn(history, user_text):
    """Gửi một lượt hỏi mới và cập nhật lịch sử hội thoại."""
    history.append({"role": "user", "content": user_text})

    response = client.messages.create(
        model="claude-opus-5-5",
        max_tokens=1024,
        messages=history,
    )

    # Lọc các content block kiểu text để hiển thị cho người dùng
    reply_parts = [
        block.text for block in response.content if block.type == "text"
    ]
    reply_text = "\n".join(reply_parts)

    # Lưu toàn bộ content block của assistant để giữ nguyên cấu trúc cho lượt sau
    history.append({"role": "assistant", "content": response.content})
    return reply_text


# Minh hoạ cách dùng (không chạy gọi API thật)
conversation = []
# print(chat_turn(conversation, "Giải thích ngắn gọn REST API là gì."))
# print(chat_turn(conversation, "Cho ví dụ một endpoint đặt hàng."))
```

## Lưu ý

- **Không kết thúc bằng lượt `assistant` trên model mới:** Bài giảng cũ thường kết thúc `messages` bằng lượt `assistant` để prefill (điền sẵn đầu câu trả lời). Các model mới đã bỏ prefill, nên mảng `messages` phải kết thúc bằng `"user"`.
- **Giữ nguyên block `thinking` khi dùng tool:** Trong vòng lặp **tool use** (gọi công cụ) có **thinking** (suy nghĩ trước khi trả lời), hãy giữ nguyên `response.content` trong lượt `assistant` để bảo toàn chuỗi suy luận.
- **Chi phí tăng theo cấp số cộng:** Gửi lại toàn bộ lịch sử sau nhiều lượt tiêu tốn nhiều `input_tokens` nếu không dùng prompt caching hay nén ngữ cảnh.

## Tự kiểm tra

1. Vì sao ứng dụng chat dùng Messages API phải tự lưu và gửi lại mảng `messages` mỗi lượt?
   - A. Vì SDK Python không hỗ trợ biến cục bộ.
   - B. Vì Messages API mặc định là stateless, server không lưu lịch sử giữa các request.
   - C. Vì mỗi request chỉ chứa tối đa 2 tin nhắn.
   - D. Vì model chỉ đọc được 1 lượt `user`.
2. Điều gì xảy ra khi bạn gửi hai tin nhắn `role: "user"` liên tiếp trong `messages`?
   - A. API trả lỗi 500.
   - B. Tin nhắn đầu tiên bị bỏ qua.
   - C. API tự gộp các lượt liên tiếp cùng vai trò thành một lượt.
   - D. API tự đổi tin nhắn thứ hai thành `"assistant"`.
3. Vấn đề lớn nhất cần lưu ý khi hội thoại trên Messages API kéo dài hàng chục lượt là gì?
   - A. `input_tokens` tăng cộng dồn ở mỗi lượt do gửi lại lịch sử; cần tối ưu bằng prompt caching hoặc nén ngữ cảnh.
   - B. Các lượt sau tự động miễn phí `input_tokens`.
   - C. Model tự xoá lịch sử cũ mà không cần cấu hình.
   - D. API chặn mọi cuộc hội thoại vượt quá 10 lượt.

<details>
<summary>Đáp án</summary>

1. B: Messages API mặc định không lưu trạng thái nên client phải gửi kèm lịch sử trong mảng `messages`.
2. C: Các tin nhắn liên tiếp cùng vai trò `user` hoặc `assistant` được API tự gộp thành một lượt.
3. A: Gửi lại toàn bộ lịch sử làm `input_tokens` tăng mạnh, nên cần prompt caching hoặc compaction.

</details>

## Nguồn

- [Building with the Claude API · Multi-turn conversations](https://academy.claude.com/courses/building-with-the-claude-api)
- [Using the Messages API](https://platform.claude.com/docs/en/build-with-claude/working-with-messages)
- [Create a Message (API reference)](https://platform.claude.com/docs/en/api/messages/create)
- Viết dựa trên tài liệu chính thức, không xem được nội dung bài giảng.

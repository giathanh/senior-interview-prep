# W2-B4-07 · Hội thoại nhiều lượt với công cụ

> **Khoá:** Building with the Claude API · **Bài gốc:** Multi-turn conversations with tools ([link](https://academy.claude.com/courses/building-with-the-claude-api/multi-turn-conversations-with-tools)) · **Đọc:** ~4 phút

## Bạn sẽ học được gì

- Hiểu mô hình hội thoại nhiều lượt khi Claude phải gọi nối tiếp nhiều công cụ cho một yêu cầu duy nhất.
- Thiết kế khung vòng lặp `run_conversation` duy trì luồng gọi model và trả kết quả tự động.
- Tái cấu trúc các hàm hỗ trợ (`chat`, `add_user_message`, `add_assistant_message`, `text_from_message`) để làm việc an toàn với đối tượng `Message`.

## Nội dung chính

### Khi một câu hỏi cần nhiều bước công cụ

Trong thực tế, một câu hỏi của người dùng thường không giải quyết xong chỉ bằng một lần gọi công cụ. Ví dụ, với câu *"103 ngày nữa là ngày bao nhiêu?"*, Claude phải trải qua hai lượt công cụ liên tiếp:

1. Lượt 1: Claude gọi `get_current_datetime` để lấy mốc thời gian hôm nay và nhận kết quả từ ứng dụng.
2. Lượt 2: Dựa trên ngày vừa có, Claude gọi tiếp `add_duration_to_datetime` để cộng thêm 103 ngày.
3. Lượt cuối: Khi đã đủ dữ liệu, model ngừng gọi công cụ và tổng hợp câu trả lời cho người dùng.

Chuỗi bước **gọi model → chạy công cụ → gửi `tool_result` (kết quả công cụ) → lặp** chính là vòng lặp agent (agent loop) cơ bản trong ứng dụng tool use (gọi công cụ).

### Khung vòng lặp hội thoại

Thay vì viết cứng 2 hay 3 lệnh gọi API nối tiếp, bạn đặt lời gọi vào một vòng lặp tự động chạy cho tới khi `stop_reason` (lý do dừng) không còn là `"tool_use"`. Ở mỗi vòng, ứng dụng lưu nguyên phản hồi của `assistant`, chạy toàn bộ công cụ được yêu cầu, nối các khối `tool_result` vào tin nhắn `user` rồi gửi lại lên Claude.

### Tái cấu trúc các hàm hỗ trợ

Trước khi triển khai chi tiết vòng lặp, bạn cần nâng cấp các hàm tiện ích cũ (vốn chỉ xử lý văn bản đơn):

| Hàm tiện ích | Thay đổi cần làm | Lý do |
|---|---|---|
| `add_user_message` / `add_assistant_message` | Nhận `str`, `list` hoặc `Message` (lấy `message.content`) | Bảo toàn toàn bộ `content block` gồm `thinking`, `text`, `tool_use` |
| `chat` | Thêm tham số `tools` và trả về trọn đối tượng `Message` | Cần đọc `stop_reason` và danh sách khối thay vì chỉ văn bản |
| `text_from_message` | Lọc và nối các khối có `block.type == "text"` | Tách riêng việc hiển thị cho người dùng khỏi việc lưu lịch sử |

## Ví dụ code

```python
from typing import Optional, Union
import anthropic
from anthropic.types import Message

client = anthropic.Anthropic()
MODEL = "claude-opus-5-5"


def add_user_message(messages: list, message: Union[Message, list, str]) -> None:
    content = message.content if isinstance(message, Message) else message
    messages.append({"role": "user", "content": content})


def add_assistant_message(messages: list, message: Union[Message, list, str]) -> None:
    content = message.content if isinstance(message, Message) else message
    messages.append({"role": "assistant", "content": content})


def chat(
    messages: list,
    system: Optional[str] = None,
    stop_sequences: Optional[list] = None,
    tools: Optional[list] = None,
) -> Message:
    """Gửi request tới Messages API và trả về nguyên đối tượng Message."""
    params: dict = {
        "model": MODEL,
        "max_tokens": 1024,
        "messages": messages,
    }
    if system:
        params["system"] = system
    if stop_sequences:
        params["stop_sequences"] = stop_sequences
    if tools:
        params["tools"] = tools
    return client.messages.create(**params)


def text_from_message(message: Message) -> str:
    """Trích toàn bộ văn bản hiển thị từ các khối text trong Message."""
    return "\n".join(
        block.text for block in message.content if block.type == "text"
    )
```

## Lưu ý

- **Khác biệt so với bài giảng gốc:** Bài giảng có truyền tham số `temperature` trong hàm `chat()`, nhưng các model hiện hành như `claude-opus-5-5` không còn nhận `temperature`, `top_p`, `top_k` (API trả lỗi 400). Hãy bỏ các tham số sampling này khỏi hàm `chat()`.
- Chỉ dùng `text_from_message()` để in hoặc hiển thị cho người dùng; tuyệt đối không lấy chuỗi trả về từ hàm này để đưa lại vào lịch sử `messages` của `assistant`.
- Khi viết vòng lặp `while` cho hội thoại công cụ, luôn đặt giới hạn số lượt tối đa (`max_turns`) để tránh vòng lặp vô hạn làm tốn token (đơn vị văn bản model xử lý).

## Tự kiểm tra

1. Vì sao hàm `chat()` cần trả về nguyên đối tượng `Message` thay vì chỉ trả về chuỗi văn bản khi dùng công cụ?
   - A. Vì SDK không hỗ trợ đọc chuỗi từ `response.content`.
   - B. Vì vòng lặp cần đọc `stop_reason` và giữ nguyên mọi khối `tool_use`, `thinking` để lưu lịch sử.
   - C. Vì trả về `Message` giúp bỏ qua tham số `max_tokens`.
   - D. Vì Messages API chỉ cho phép gọi tối đa một lần nếu trả về chuỗi.
2. Vai trò đúng của hàm `text_from_message(message)` trong ứng dụng có công cụ là gì?
   - A. Chuyển đổi phản hồi của `assistant` thành chuỗi trước khi lưu vào `messages`.
   - B. Tách phần văn bản từ các khối `text` để hiển thị cho người dùng cuối.
   - C. Tìm và thực thi các khối `tool_use`.
   - D. Nén lịch sử hội thoại để giảm token.
3. Khi xây dựng hàm `chat()` với `claude-opus-5-5` theo API hiện hành, điều nào sau đây đúng?
   - A. Bắt buộc truyền `temperature=1.0` ở mọi request.
   - B. Không truyền `temperature`, `top_p`, `top_k` vì model mới sẽ trả lỗi 400.
   - C. Chỉ truyền `tools` ở lượt đầu tiên, bỏ đi từ lượt thứ hai.
   - D. Không cần truyền `messages` vì API tự nhớ hội thoại.

<details>
<summary>Đáp án</summary>

1. B: Vòng lặp cần `stop_reason` để quyết định dừng hay tiếp tục và cần toàn bộ `message.content` để lưu lịch sử hợp lệ.
2. B: `text_from_message` phục vụ hiển thị; lịch sử hội thoại vẫn phải giữ nguyên `message.content`.
3. B: Các model hiện hành từ chối tham số sampling (`temperature`, `top_p`, `top_k`) với mã lỗi 400.

</details>

## Nguồn

- [Multi-turn conversations with tools](https://academy.claude.com/courses/building-with-the-claude-api/multi-turn-conversations-with-tools)
- [Tutorial: Build a tool-using agent](https://platform.claude.com/docs/en/agents-and-tools/tool-use/build-a-tool-using-agent)

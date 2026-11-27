# W2-B4-05 · Xử lý các khối nội dung (handling message blocks)

> **Khoá:** Building with the Claude API · **Bài gốc:** Handling message blocks ([link](https://academy.claude.com/courses/building-with-the-claude-api/handling-message-blocks)) · **Đọc:** ~4 phút

## Bạn sẽ học được gì

- Nhận diện các loại `content block` xuất hiện trong phản hồi khi bật tool use (gọi công cụ).
- Trích xuất khối `tool_use` an toàn theo thuộc tính `type` thay vì chỉ số mảng cố định.
- Lưu trữ lịch sử hội thoại và nâng cấp hàm hỗ trợ để giữ nguyên toàn bộ cấu trúc multi-block (nhiều khối).

## Nội dung chính

### Phản hồi multi-block khi bật công cụ

Khi chưa dùng công cụ, phản hồi từ Messages API thường chỉ chứa một khối văn bản duy nhất. Ngay khi bạn truyền tham số `tools`, danh sách `response.content` có thể chứa nhiều `content block` (khối nội dung) khác nhau trong cùng một lượt trả lời của `assistant`:

| Loại `block.type` | Ý nghĩa | Trường chính cần đọc |
|---|---|---|
| `thinking` | Suy luận nội bộ (trên `claude-opus-5-5`, thinking (suy nghĩ trước khi trả lời) luôn bật) | `thinking`, `signature` |
| `text` | Văn bản giải thích gửi người dùng (có thể không xuất hiện) | `text` |
| `tool_use` | Yêu cầu ứng dụng thực thi một công cụ | `id`, `name`, `input` |

Vì thứ tự và số lượng khối có thể thay đổi theo từng lượt, bạn **không được truy cập theo chỉ số cứng** như `response.content[0]` hay `response.content[1]`. Cách đúng là duyệt `response.content` và lọc theo `block.type == "tool_use"`.

### Giữ nguyên lịch sử hội thoại

Messages API không lưu trạng thái hội thoại phía server; ứng dụng của bạn phải tự duy trì mảng `messages`. Khi thêm phản hồi của Claude vào lịch sử, bạn bắt buộc truyền **nguyên vẹn `response.content`** vào tin nhắn có `role: "assistant"`.

Nếu bạn chỉ lấy phần `text` để lưu thành chuỗi và bỏ qua khối `tool_use` (hoặc khối `thinking`), request gửi `tool_result` (kết quả công cụ) ở lượt sau sẽ bị API từ chối vì không tìm thấy khối `tool_use` khớp mã `id` ngay trước đó.

### Cập nhật các hàm hỗ trợ

Nếu trước đó bạn có các hàm tiện ích như `add_user_message` và `add_assistant_message` chỉ nhận chuỗi văn bản, hãy mở rộng để chúng chấp nhận linh hoạt: một chuỗi `str`, một danh sách khối `list`, hoặc chính đối tượng `Message` trả về từ SDK (tự trích `message.content`). Nhờ đó, code gọi hội thoại nhiều lượt gọn gàng hơn và tránh làm mất khối `tool_use` khi lưu lịch sử.

## Ví dụ code

```python
from typing import Union
import anthropic
from anthropic.types import Message

client = anthropic.Anthropic()


def add_user_message(messages: list, content: Union[Message, list, str]) -> None:
    """Thêm tin nhắn user: hỗ trợ cả chuỗi text lẫn danh sách content block."""
    payload = content.content if isinstance(content, Message) else content
    messages.append({"role": "user", "content": payload})


def add_assistant_message(messages: list, message: Union[Message, list, str]) -> None:
    """Giữ nguyên toàn bộ response.content (gồm thinking, text, tool_use)."""
    payload = message.content if isinstance(message, Message) else message
    messages.append({"role": "assistant", "content": payload})


def extract_tool_uses(response: Message) -> list:
    """Lọc khối tool_use theo thuộc tính type, không dùng chỉ số mảng cố định."""
    return [block for block in response.content if block.type == "tool_use"]


def demo_parse_blocks(tools: list) -> None:
    messages: list = []
    add_user_message(messages, "Mấy giờ rồi theo định dạng HH:MM:SS?")

    response = client.messages.create(
        model="claude-opus-5-5",
        max_tokens=1024,
        messages=messages,
        tools=tools,
    )

    # Luôn lưu nguyên vẹn các khối assistant trước khi gửi tool_result ở bước sau
    add_assistant_message(messages, response)

    if response.stop_reason == "tool_use":
        for block in extract_tool_uses(response):
            print(block.id, block.name, block.input)
```

## Lưu ý

- Truy cập `response.content[1]` là lỗi phổ biến vì Claude không phải lúc nào cũng sinh khối `text` trước `tool_use`, dễ gây `IndexError`.
- Trên `claude-opus-5-5`, thinking luôn bật nên `response.content` thường có thêm khối `thinking`; việc truyền nguyên `response.content` khi lưu tin nhắn `assistant` giúp bảo toàn chữ ký (`signature`) mà API yêu cầu trong vòng lặp công cụ.
- Luôn kiểm tra `response.stop_reason == "tool_use"` trước khi chạy nhánh xử lý công cụ thay vì mặc định mọi phản hồi đều gọi tool.

## Tự kiểm tra

1. Cách nào an toàn nhất để lấy các yêu cầu gọi công cụ từ `response.content`?
   - A. Luôn lấy `response.content[1]` vì vị trí 0 là văn bản.
   - B. Lọc các phần tử có `block.type == "tool_use"`.
   - C. Ép `response.content` thành chuỗi rồi dùng regex tìm `toolu_`.
   - D. Lấy phần tử cuối cùng `response.content[-1]`.
2. Khi lưu phản hồi có gọi công cụ vào lịch sử `messages`, bạn cần lưu gì vào trường `content` của tin nhắn `assistant`?
   - A. Chỉ lưu văn bản từ các khối `text`.
   - B. Chỉ lưu tên hàm dưới dạng chuỗi.
   - C. Lưu nguyên vẹn toàn bộ `response.content` với mọi khối đi kèm.
   - D. Không cần lưu tin nhắn `assistant`, gửi thẳng `tool_result`.
3. Vì sao cần nâng cấp các hàm tiện ích như `add_assistant_message` khi bắt đầu dùng công cụ?
   - A. Vì phiên bản hàm cũ chỉ xử lý chuỗi đơn, sẽ làm mất khối `tool_use` và `thinking`.
   - B. Vì Messages API không còn chấp nhận tin nhắn dạng chuỗi cho người dùng.
   - C. Vì Python không cho phép `append` đối tượng vào `list`.
   - D. Vì mỗi lần gọi tool phải tạo một `client` mới.

<details>
<summary>Đáp án</summary>

1. B: Thứ tự và sự có mặt của khối `text` hay `thinking` không cố định, nên phải lọc theo `block.type`.
2. C: Giữ nguyên toàn bộ `response.content` giúp API đối chiếu đúng `tool_use` và bảo toàn khối `thinking`.
3. A: Hàm hỗ trợ cần nhận `Message` hoặc danh sách `content block` để không làm rơi cấu trúc multi-block.

</details>

## Nguồn

- [Handling message blocks](https://academy.claude.com/courses/building-with-the-claude-api/handling-message-blocks)
- [Handle tool calls](https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls)

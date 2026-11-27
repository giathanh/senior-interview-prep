# W2-B4-06 · Gửi kết quả công cụ (sending tool results)

> **Khoá:** Building with the Claude API · **Bài gốc:** Sending tool results ([link](https://academy.claude.com/courses/building-with-the-claude-api/sending-tool-results)) · **Đọc:** ~4 phút

## Bạn sẽ học được gì

- Chạy hàm Python từ `tool_use.input` và đóng gói kết quả đúng cấu trúc khối `tool_result`.
- Ghép đúng `tool_use_id` cho một hoặc nhiều lệnh gọi công cụ trong cùng một lượt.
- Báo lỗi có kiểm soát bằng cờ `is_error` và tuân thủ các quy tắc thứ tự của Messages API.

## Nội dung chính

### Thực thi hàm và đóng gói `tool_result`

Sau khi lọc được các khối `tool_use` từ phản hồi của Claude, bạn trích `block.input` (kiểu từ điển `dict`) rồi giải nén bằng toán tử `**` khi gọi hàm Python, chẳng hạn `get_current_datetime(**tool_use.input)`. Kết quả thu được phải gửi lại trong một tin nhắn mới có `role: "user"` chứa mảng các khối loại `tool_result` (kết quả công cụ):

| Trường | Bắt buộc | Vai trò |
|---|---|---|
| `tool_use_id` | Có | Khớp chính xác với `id` của khối `tool_use` tương ứng (`toolu_...`) |
| `content` | Tuỳ chọn | Đầu ra của công cụ dạng chuỗi, hoặc danh sách khối `text`, `image`, `document`, `search_result` |
| `is_error` | Tuỳ chọn | Đặt `True` khi công cụ chạy lỗi hoặc đầu vào không hợp lệ |

### Vai trò then chốt của `tool_use_id`

Trong một lượt, Claude có thể yêu cầu gọi tool song song (nhiều khối `tool_use` cùng lúc), mỗi khối mang một `id` riêng. Trường `tool_use_id` giúp Claude ánh xạ chính xác kết quả nào thuộc yêu cầu nào, kể cả khi thứ tự hoàn tất khác nhau. Mọi `tool_use` trong tin nhắn `assistant` trước đó đều phải có một khối `tool_result` khớp `tool_use_id` ngay trong tin nhắn `user` liền sau; nếu thiếu, API trả lỗi 400.

### Xử lý lỗi bằng `is_error`

Khi hàm công cụ gặp lỗi (API ngoài quá tải, sai tham số, không tìm thấy dữ liệu), đừng để ngoại lệ làm dừng chương trình. Hãy bắt lỗi, đặt `"is_error": True` và trả về thông điệp mô tả rõ nguyên nhân cùng hướng xử lý trong `content`. Claude sẽ đọc thông báo này để tự điều chỉnh tham số và gọi lại, hoặc giải thích rõ cho người dùng.

### Gửi request tiếp theo đúng quy tắc

Lịch sử `messages` trước khi gọi lại API phải gồm đủ: tin nhắn `user` gốc → tin nhắn `assistant` giữ nguyên `response.content` → tin nhắn `user` chứa `tool_result`. Ngoài ra, request tiếp theo **vẫn bắt buộc truyền lại tham số `tools`** dù bạn không kỳ vọng model gọi thêm công cụ, vì Claude cần schema để hiểu các khối công cụ trong lịch sử.

## Ví dụ code

```python
from datetime import datetime
import anthropic

client = anthropic.Anthropic()


def get_current_datetime(date_format: str = "%Y-%m-%d %H:%M:%S") -> str:
    if not date_format:
        raise ValueError("date_format không được để trống")
    return datetime.now().strftime(date_format)


def build_tool_result_block(tool_block) -> dict:
    """Chạy hàm theo tool_use block và luôn trả về khối tool_result hợp lệ."""
    try:
        if tool_block.name == "get_current_datetime":
            output = get_current_datetime(**tool_block.input)
        else:
            raise ValueError(f"Không hỗ trợ công cụ: {tool_block.name}")
        return {
            "type": "tool_result",
            "tool_use_id": tool_block.id,  # Phải khớp chính xác id của khối tool_use
            "content": str(output),
            "is_error": False,
        }
    except Exception as err:
        # Đặt is_error=True cùng thông báo rõ ràng để Claude tự phục hồi hoặc báo người dùng
        return {
            "type": "tool_result",
            "tool_use_id": tool_block.id,
            "content": f"Lỗi khi chạy {tool_block.name}: {err}",
            "is_error": True,
        }


def send_tool_results(messages: list, response, tools: list):
    """Đưa kết quả mọi tool_use vào tin nhắn user kế tiếp và gọi lại Claude."""
    messages.append({"role": "assistant", "content": response.content})

    tool_results = [
        build_tool_result_block(block)
        for block in response.content
        if block.type == "tool_use"
    ]
    messages.append({"role": "user", "content": tool_results})

    # Vẫn truyền lại tools để API hiểu ngữ cảnh tool_use/tool_result trong lịch sử
    return client.messages.create(
        model="claude-opus-5-5",
        max_tokens=1024,
        messages=messages,
        tools=tools,
    )
```

## Lưu ý

- **Vị trí bắt buộc:** Tin nhắn chứa `tool_result` phải nối ngay sau tin nhắn `assistant` có `tool_use`, không chèn tin nhắn khác ở giữa. Nếu tin nhắn `user` có thêm khối `text`, mọi khối `tool_result` phải đứng đầu mảng `content`.
- **Giới hạn retry:** Khi nhận `is_error: true`, Claude có thể thử gọi lại công cụ; luôn đặt giới hạn số lần thử lại trong vòng lặp.
- **Chống prompt injection (chèn lệnh độc hại):** Dữ liệu từ API ngoài hay trang web trong `tool_result` là không đáng tin; luôn giữ nó trong khối `tool_result`, không đưa vào system prompt (chỉ dẫn chung cho cả cuộc hội thoại).

## Tự kiểm tra

1. Điều gì xảy ra nếu tin nhắn `assistant` có 2 khối `tool_use`, nhưng tin nhắn `user` liền sau chỉ trả về 1 khối `tool_result`?
   - A. Claude tự bỏ qua khối còn lại và trả lời bình thường.
   - B. API trả lỗi vì tồn tại `tool_use` chưa có `tool_result` khớp `tool_use_id` ngay phía sau.
   - C. SDK tự chạy lại công cụ còn thiếu.
   - D. Model tự bịa kết quả cho công cụ bị thiếu.
2. Khi tin nhắn `user` chứa cả khối `tool_result` lẫn khối `text` bổ sung, thứ tự nào đúng theo yêu cầu của Messages API?
   - A. Đặt khối `text` trước, `tool_result` sau.
   - B. Đặt toàn bộ các khối `tool_result` lên đầu mảng `content`, khối `text` đặt sau.
   - C. Thứ tự nào cũng hợp lệ miễn có `tool_use_id`.
   - D. Phải tách thành hai tin nhắn `user` liên tiếp.
3. Khi công cụ client chạy gặp lỗi (ví dụ API thời tiết trả HTTP 500), cách xử lý đúng nhất là gì?
   - A. Không gửi `tool_result`, bắt đầu hội thoại mới.
   - B. Gửi `tool_result` với `is_error: True` và `content` nêu rõ lỗi để Claude xử lý tiếp.
   - C. Gửi chuỗi rỗng với `is_error: False`.
   - D. Đổi `role` từ `"user"` sang `"assistant"`.

<details>
<summary>Đáp án</summary>

1. B: Mọi khối `tool_use` đều phải có `tool_result` khớp `tool_use_id` ngay trong tin nhắn `user` tiếp theo.
2. B: Tài liệu quy định các khối `tool_result` luôn đứng đầu mảng `content` của tin nhắn `user`, trước mọi khối `text`.
3. B: Đánh dấu `is_error: True` kèm thông báo cụ thể giúp Claude quyết định thử lại hoặc thông báo cho người dùng.

</details>

## Nguồn

- [Sending tool results](https://academy.claude.com/courses/building-with-the-claude-api/sending-tool-results)
- [Handle tool calls](https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls)

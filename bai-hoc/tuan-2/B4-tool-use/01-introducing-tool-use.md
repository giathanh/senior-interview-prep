# W2-B4-01 · Giới thiệu về tool use

> **Khoá:** Building with the Claude API · **Bài gốc:** Introducing tool use ([link](https://academy.claude.com/courses/building-with-the-claude-api/introducing-tool-use)) · **Đọc:** ~3 phút

## Bạn sẽ học được gì

- Giải thích vì sao cần tool use (gọi công cụ) để kết nối Claude với dữ liệu thời gian thực và hệ thống ngoài.
- Mô tả 4 bước trong một vòng trao đổi client tool với Messages API.
- Phân biệt client tool tự định nghĩa, client tool theo schema của Anthropic và tool phía server.

## Nội dung chính

### Giới hạn khi không có công cụ

Mặc định, Claude chỉ biết thông tin từ dữ liệu huấn luyện. Model không tự xem được thời tiết hiện tại, dữ liệu trong database nội bộ hay gọi dịch vụ bên ngoài. Khi người dùng hỏi thông tin thời gian thực, Claude buộc phải từ chối vì thiếu dữ liệu mới.

**Tool use** (gọi công cụ, còn gọi là function calling) giải quyết giới hạn này bằng một giao thức có cấu trúc để Claude yêu cầu dữ liệu ngoài và dùng kết quả đó trả lời người dùng.

### Luồng hoạt động của tool use

Nguyên tắc quan trọng nhất: **Claude không tự chạy code của bạn**. Với client tool (công cụ phía client), model chỉ quyết định khi nào gọi công cụ và truyền tham số gì; ứng dụng của bạn mới thực thi. Một vòng trao đổi gồm 4 bước:

1. **Gửi yêu cầu kèm `tools`:** Bạn gửi prompt (nội dung gửi cho model) cùng danh sách mô tả công cụ.
2. **Claude yêu cầu gọi công cụ:** Model dừng với `stop_reason` (lý do dừng) là `"tool_use"` và trả về `content block` loại `tool_use` gồm `id`, `name` và `input`.
3. **Ứng dụng thực thi:** Code phía bạn chạy hàm thực tế (gọi API, truy vấn database) rồi đóng gói đầu ra thành khối `tool_result` (kết quả công cụ).
4. **Trả kết quả về cho Claude:** Bạn gửi request tiếp theo chứa lịch sử hội thoại và `tool_result`. Claude tổng hợp dữ liệu mới để tạo câu trả lời cuối.

### Phân loại công cụ trong Claude API

Các công cụ khác nhau ở nơi chạy mã và bên định nghĩa schema:

| Loại công cụ | Nơi thực thi | Định nghĩa schema | Ví dụ |
|---|---|---|---|
| Client tool tự định nghĩa | Ứng dụng của bạn | Bạn khai báo `input_schema` | Tra cứu đơn hàng, API thời tiết |
| Client tool theo schema Anthropic | Ứng dụng của bạn | Anthropic định nghĩa sẵn | `bash`, `text_editor` |
| Tool phía server (server tools) | Hạ tầng Anthropic | Anthropic định nghĩa sẵn | `web_search`, `web_fetch`, `code_execution` |

Với tool phía server, Anthropic tự chạy và trả kết quả ngay trong cùng phản hồi.

## Ví dụ code

```python
import anthropic

client = anthropic.Anthropic()

# Khai báo công cụ để Claude biết tên, mục đích và tham số đầu vào
tools = [
    {
        "name": "get_weather",
        "description": "Lấy thời tiết hiện tại của một thành phố.",
        "input_schema": {
            "type": "object",
            "properties": {
                "location": {
                    "type": "string",
                    "description": "Tên thành phố, ví dụ: Hanoi",
                }
            },
            "required": ["location"],
        },
    }
]

messages = [{"role": "user", "content": "Thời tiết ở Hà Nội hiện giờ thế nào?"}]

# Bước 1 & 2: Gửi request kèm tools và kiểm tra stop_reason
response = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=1024,
    tools=tools,
    messages=messages,
)

if response.stop_reason == "tool_use":
    tool_block = next(b for b in response.content if b.type == "tool_use")

    # Bước 3: Ứng dụng tự thực thi logic và thu kết quả
    weather_data = f"26°C, nhiều mây tại {tool_block.input['location']}"

    # Bước 4: Gửi lại toàn bộ response.content và khối tool_result
    messages.append({"role": "assistant", "content": response.content})
    messages.append(
        {
            "role": "user",
            "content": [
                {
                    "type": "tool_result",
                    "tool_use_id": tool_block.id,
                    "content": weather_data,
                }
            ],
        }
    )

    final_response = client.messages.create(
        model="claude-opus-5-5",
        max_tokens=1024,
        tools=tools,
        messages=messages,
    )
    final_text = next(b for b in final_response.content if b.type == "text")
    print(final_text.text)
```

## Lưu ý

- Ứng dụng của bạn chạy mọi client tool, nên bạn kiểm soát hoàn toàn quyền truy cập và khóa bí mật.
- Ở request gửi `tool_result`, luôn giữ lại tham số `tools` và nối nguyên vẹn `response.content` vào tin nhắn `assistant`.
- Trên `claude-opus-5-5` và `claude-sonnet-5-5`, `tool_choice` kiểu `any` hoặc ép một tool cụ thể trả lỗi 400; hãy dùng mặc định `auto`.

## Tự kiểm tra

1. Với client tool, bên nào trực tiếp gọi API ngoài hoặc truy vấn database?
   - A. Chính model Claude khi sinh token.
   - B. Máy chủ của Anthropic.
   - C. Mã ứng dụng của bạn sau khi nhận khối `tool_use`.
   - D. Trình duyệt người dùng.
2. Giá trị `stop_reason` nào báo hiệu Claude đang chờ kết quả từ client tool?
   - A. `"end_turn"`
   - B. `"tool_use"`
   - C. `"max_tokens"`
   - D. `"tool_result"`
3. Khác biệt chính giữa client tool và tool phía server (như `web_search`) là gì?
   - A. Tool phía server chạy trên hạ tầng Anthropic và trả kết quả trực tiếp.
   - B. Tool phía server không cần khai báo trong `tools`.
   - C. Client tool không gửi được dữ liệu động.
   - D. Tool phía server không dùng được trong Messages API.

<details>
<summary>Đáp án</summary>

1. C: Claude chỉ trả về yêu cầu có cấu trúc; ứng dụng của bạn mới thực thi code.
2. B: `stop_reason` bằng `"tool_use"` cho biết model đang chờ `tool_result`.
3. A: Anthropic trực tiếp chạy server tools và đưa kết quả vào phản hồi.

</details>

## Nguồn

- [Introducing tool use](https://academy.claude.com/courses/building-with-the-claude-api/introducing-tool-use)
- [Tool use with Claude](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview)

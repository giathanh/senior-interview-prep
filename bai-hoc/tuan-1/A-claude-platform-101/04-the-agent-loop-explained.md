# W1-A04 · Giải thích vòng lặp agent

> **Khoá:** Claude Platform 101 · **Bài gốc:** The agent loop explained ([link](https://academy.claude.com/courses/claude-platform-101)) · **Đọc:** ~5 phút

## Bạn sẽ học được gì

- Phân biệt được một lượt gọi API đơn lẻ, workflow định sẵn và vòng lặp agent.
- Triển khai đúng chu trình gửi request, chạy công cụ và trả về `tool_result` theo `stop_reason`.
- Xử lý đúng các lý do dừng phổ biến và tránh lỗi lặp vô hạn khi vận hành agent.

## Nội dung chính

### Từ một request đơn đến vòng lặp agent

Trong một lượt gọi API đơn, bạn gửi **prompt** (nội dung gửi cho model) và nhận một câu trả lời rồi kết thúc. Với **workflow** (quy trình định sẵn), code của bạn điều khiển cố định thứ tự từng bước. Ngược lại, **agent** (hệ thống để model tự quyết định các bước và tool) đặt Claude vào một **vòng lặp agent** (gọi model → chạy tool → gửi kết quả → lặp): sau mỗi hành động, model tự đọc kết quả từ thế giới bên ngoài rồi quyết định nên gọi thêm công cụ hay dừng để trả lời người dùng.

### Bốn bước của vòng lặp phía client

Khi dùng các công cụ chạy ở ứng dụng của bạn, vòng lặp diễn ra qua bốn bước lặp lại cho đến khi hoàn tất:

1. **Gửi ngữ cảnh:** truyền mảng `messages` và danh sách `tools` vào Messages API.
2. **Kiểm tra lý do dừng:** đọc `response.stop_reason` (**stop_reason** — lý do dừng). Nếu khác `"tool_use"`, thoát vòng lặp.
3. **Thực thi công cụ:** nối nguyên `response.content` vào `messages` với vai trò `"assistant"`, sau đó duyệt mọi **content block** (một phần của tin nhắn: text, tool_use, thinking…) có `type == "tool_use"` và chạy hàm tương ứng.
4. **Trả kết quả:** đóng gói từng đầu ra thành block **tool_result** (kết quả công cụ) gắn đúng `tool_use_id`, đưa vào một tin nhắn `"user"` mới rồi quay lại bước 1.

### Các lý do dừng cần xử lý

| `stop_reason` | Ý nghĩa | Cách ứng dụng xử lý |
|---|---|---|
| `"tool_use"` | Model yêu cầu chạy một hoặc nhiều công cụ phía client | Thực thi tất cả tool được gọi, gửi lại `tool_result` rồi tiếp tục vòng lặp |
| `"end_turn"` | Model đã hoàn tất câu trả lời cuối cùng | Thoát vòng lặp và hiển thị block `text` cho người dùng |
| `"max_tokens"` | Chạm trần **token** (đơn vị văn bản model xử lý và tính phí) đầu ra | Thoát vòng lặp; tăng `max_tokens` hoặc xử lý phản hồi bị cắt |
| `"pause_turn"` | Vòng lặp **tool phía server** (do Anthropic chạy) chạm ngưỡng lượt | Gửi lại hội thoại kèm phản hồi vừa nhận để model chạy tiếp |

## Ví dụ code

```python
import anthropic

client = anthropic.Anthropic()

TOOLS = [
    {
        "name": "lookup_order",
        "description": "Tra cứu trạng thái đơn hàng theo mã đơn.",
        "input_schema": {
            "type": "object",
            "properties": {"order_id": {"type": "string"}},
            "required": ["order_id"],
            "additionalProperties": False,
        },
        "strict": True,
    }
]


def run_tool(name: str, tool_input: dict) -> str:
    if name == "lookup_order":
        return f"Đơn {tool_input['order_id']}: Đang giao hàng"
    return f"Không tìm thấy công cụ {name}"


def run_agent(user_prompt: str, max_iterations: int = 5) -> str:
    messages = [{"role": "user", "content": user_prompt}]

    for _ in range(max_iterations):
        response = client.messages.create(
            model="claude-opus-5-5",
            max_tokens=1024,
            tools=TOOLS,
            messages=messages,
        )

        # Kết thúc khi model không còn yêu cầu gọi tool
        if response.stop_reason != "tool_use":
            return "".join(
                block.text for block in response.content if block.type == "text"
            )

        # Giữ nguyên response.content để bảo toàn cả block thinking và tool_use
        messages.append({"role": "assistant", "content": response.content})

        # Xử lý toàn bộ lời gọi tool trong lượt (hỗ trợ gọi tool song song)
        tool_results = []
        for block in response.content:
            if block.type == "tool_use":
                output = run_tool(block.name, block.input)
                tool_results.append(
                    {
                        "type": "tool_result",
                        "tool_use_id": block.id,
                        "content": output,
                    }
                )

        messages.append({"role": "user", "content": tool_results})

    raise RuntimeError("Vượt quá số vòng lặp tối đa của agent")
```

## Lưu ý

- Luôn đặt giới hạn số vòng lặp tối đa (`max_iterations`) để tránh lỗi lặp vô hạn làm tăng chi phí token đột biến.
- Khi có nhiều block `tool_use` trong cùng một phản hồi (**gọi tool song song** — nhiều lời gọi tool trong một lượt), bạn phải trả đủ mọi `tool_result` khớp `tool_use_id` trong cùng một tin nhắn `"user"`.
- Giữ nguyên toàn bộ `response.content` khi ghi lại lượt `"assistant"` để không làm mất block `thinking` hay chữ ký đi kèm.

## Tự kiểm tra

1. Điều kiện chuẩn để vòng lặp agent phía client tiếp tục chạy thêm một lượt gọi API là gì?
   - A. `response.stop_reason == "end_turn"`
   - B. `response.stop_reason == "tool_use"`
   - C. `response.usage.output_tokens > 0`
   - D. Tin nhắn cuối cùng có block `text`
2. Trong vòng lặp agent, `tool_result` cần được gửi lại cho Messages API dưới vai trò (`role`) nào?
   - A. `"system"`
   - B. `"assistant"`
   - C. `"tool"`
   - D. `"user"`
3. Nếu một lượt trả về `stop_reason == "pause_turn"` khi dùng tool phía server, ứng dụng nên làm gì?
   - A. Gửi lại hội thoại bao gồm phản hồi bị tạm dừng để model tiếp tục xử lý
   - B. Coi như lỗi cú pháp JSON và huỷ bỏ toàn bộ phiên
   - C. Tạo một block `tool_result` giả cho server tool
   - D. Chuyển ngay sang model nhỏ hơn

<details>
<summary>Đáp án</summary>

1. B: Vòng lặp tiếp tục chừng nào `stop_reason` là `"tool_use"` và thoát khi gặp các lý do dừng khác như `"end_turn"` hoặc `"max_tokens"`.
2. D: Trong Messages API, kết quả thực thi công cụ luôn được gửi trong mảng `content` của một tin nhắn có `role: "user"`.
3. A: `"pause_turn"` báo hiệu vòng lặp phía server chạm giới hạn lượt lặp; chỉ cần gửi lại lịch sử kèm phản hồi đó để chạy tiếp.

</details>

## Nguồn

- [Claude Platform 101 · The agent loop explained](https://academy.claude.com/courses/claude-platform-101)
- [How tool use works](https://platform.claude.com/docs/en/agents-and-tools/tool-use/how-tool-use-works)
- [Tool use with Claude](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview)
- Viết dựa trên tài liệu chính thức, không xem được nội dung bài giảng.

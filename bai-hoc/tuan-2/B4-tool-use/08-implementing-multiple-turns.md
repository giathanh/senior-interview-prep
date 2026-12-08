# W2-B4-08 · Triển khai vòng lặp nhiều lượt

> **Khoá:** Building with the Claude API · **Bài gốc:** Implementing multiple turns ([link](https://academy.claude.com/courses/building-with-the-claude-api/implementing-multiple-turns)) · **Đọc:** ~4 phút

## Bạn sẽ học được gì

- Dùng `response.stop_reason` để quyết định chính xác khi nào tiếp tục hay dừng vòng lặp hội thoại.
- Tách kiến trúc thực thi tool use (gọi công cụ) thành 3 hàm rõ trách nhiệm: `run_conversation`, `run_tools` và `run_tool`.
- Xử lý nhiều lời gọi công cụ trong một lượt và bắt lỗi tập trung để không làm gãy vòng lặp.

## Nội dung chính

### Dựa vào `stop_reason` để điều khiển vòng lặp

Trong hội thoại có công cụ, bạn không biết trước Claude sẽ cần gọi bao nhiêu lượt tool trước khi trả lời xong. Tín hiệu chuẩn để điều khiển vòng lặp là `response.stop_reason` (lý do dừng):

- Khi `stop_reason == "tool_use"`, Claude đang tạm dừng để chờ ứng dụng chạy công cụ và trả về `tool_result` (kết quả công cụ).
- Khi `stop_reason != "tool_use"` (thường là `"end_turn"`), model đã hoàn tất câu trả lời cuối và vòng lặp cần thoát.

### Kiến trúc 3 tầng dễ mở rộng

Để mã nguồn gọn gàng và dễ bổ sung công cụ mới về sau, nên chia thành 3 hàm tách biệt thay vì gộp tất cả trong một vòng `while`:

| Hàm | Trách nhiệm chính | Lợi ích |
|---|---|---|
| `run_conversation` | Gọi Messages API, lưu lịch sử, kiểm tra `stop_reason` và lặp | Luồng điều khiển trung tâm gọn, không phụ thuộc từng tool |
| `run_tools` | Lọc mọi khối `tool_use`, gọi `run_tool` trong `try/except`, tạo mảng `tool_result` | Hỗ trợ nhiều tool trong một lượt, xử lý lỗi đồng nhất |
| `run_tool` | Định tuyến (routing) tên công cụ sang hàm Python tương ứng | Thêm công cụ mới chỉ cần đăng ký thêm một nhánh hoặc mục từ điển |

### Tuần tự hoá kết quả và bắt lỗi tập trung

Các hàm Python có thể trả về chuỗi, số, `dict` hoặc `list`, trong khi trường `content` của `tool_result` yêu cầu chuỗi (hoặc danh sách `content block` hợp lệ). Việc dùng `json.dumps(output, ensure_ascii=False)` trong `run_tools` đảm bảo mọi kiểu dữ liệu JSON đều được chuyển thành chuỗi an toàn.

Nếu công cụ ném ngoại lệ hoặc tên công cụ không hợp lệ, khối `except` vẫn tạo ra một khối `tool_result` khớp đúng `tool_use_id` với `"is_error": True` và thông báo lỗi rõ ràng. Nhờ đó vòng lặp không bị sập giữa chừng và Claude có cơ hội tự xử lý ở lượt kế tiếp.

## Ví dụ code

```python
import json
from datetime import datetime
import anthropic

client = anthropic.Anthropic()
MODEL = "claude-opus-5-5"


def get_current_datetime(date_format: str = "%Y-%m-%d %H:%M:%S") -> str:
    if not date_format:
        raise ValueError("date_format không được để trống")
    return datetime.now().strftime(date_format)


def run_tool(tool_name: str, tool_input: dict):
    """Định tuyến tên công cụ sang hàm Python tương ứng."""
    if tool_name == "get_current_datetime":
        return get_current_datetime(**tool_input)
    raise ValueError(f"Công cụ không tồn tại: {tool_name}")


def run_tools(message) -> list:
    """Chạy toàn bộ khối tool_use trong một phản hồi và gom về danh sách tool_result."""
    tool_requests = [b for b in message.content if b.type == "tool_use"]
    results = []

    for req in tool_requests:
        try:
            output = run_tool(req.name, req.input)
            results.append(
                {
                    "type": "tool_result",
                    "tool_use_id": req.id,
                    "content": json.dumps(output, ensure_ascii=False),
                    "is_error": False,
                }
            )
        except Exception as err:
            # Luôn trả khối tool_result kèm is_error=True để giữ lịch sử hội thoại hợp lệ
            results.append(
                {
                    "type": "tool_result",
                    "tool_use_id": req.id,
                    "content": f"Lỗi khi chạy {req.name}: {err}",
                    "is_error": True,
                }
            )
    return results


def run_conversation(messages: list, tools: list, max_turns: int = 10) -> list:
    """Vòng lặp agent cơ bản: gọi model → chạy tool → trả kết quả cho đến khi xong."""
    for _ in range(max_turns):
        response = client.messages.create(
            model=MODEL,
            max_tokens=1024,
            messages=messages,
            tools=tools,
        )
        messages.append({"role": "assistant", "content": response.content})

        if response.stop_reason != "tool_use":
            break

        tool_results = run_tools(response)
        messages.append({"role": "user", "content": tool_results})

    return messages
```

## Lưu ý

- Luôn dùng giới hạn vòng lặp (như `for _ in range(max_turns)`) thay vì `while True` không chặn, tránh rủi ro model gọi công cụ lặp vô hạn khi gặp lỗi kéo dài.
- Nếu `response.stop_reason` là `"max_tokens"`, đầu ra bị cắt dở (kể cả khối `tool_use` chưa hoàn chỉnh); nên ghi log hoặc xử lý riêng thay vì coi như hoàn tất bình thường.
- Trên các dự án thực tế, Anthropic SDK còn có sẵn `tool runner` tự quản lý vòng lặp; tuy nhiên tự triển khai 3 hàm trên giúp bạn kiểm soát chặt xác thực, timeout và ghi nhật ký.

## Tự kiểm tra

1. Trong vòng lặp `run_conversation`, điều kiện nào chuẩn nhất để dừng việc gọi tiếp công cụ?
   - A. `len(response.content) == 1`
   - B. `response.stop_reason != "tool_use"`
   - C. `response.usage.output_tokens > 0`
   - D. Khi trong `response.content` xuất hiện khối `text`.
2. Lợi ích chính của việc tách bộ định tuyến `run_tool(tool_name, tool_input)` khỏi `run_conversation` là gì?
   - A. Giảm số token (đơn vị văn bản model xử lý) trong mỗi request.
   - B. Thêm công cụ mới mà không phải sửa logic vòng lặp hội thoại cốt lõi.
   - C. Cho phép bỏ qua việc khai báo `tools` khi gọi API.
   - D. Tự động chạy các công cụ trên máy chủ của Anthropic.
3. Vì sao nên bọc lệnh gọi `run_tool` bên trong `try/except` ngay trong `run_tools`?
   - A. Để bỏ qua hoàn toàn khối `tool_use` bị lỗi mà không cần trả gì về cho Claude.
   - B. Để vẫn trả đủ khối `tool_result` khớp `tool_use_id` với `is_error: True`, giữ lịch sử hợp lệ và cho model cơ hội xử lý lỗi.
   - C. Vì Python không cho phép gọi `json.dumps` ngoài khối `try`.
   - D. Để biến mọi lỗi thành `stop_reason: "end_turn"`.

<details>
<summary>Đáp án</summary>

1. B: `stop_reason` cho biết rõ model có đang chờ kết quả công cụ hay đã dừng sinh.
2. B: Tách routing giúp mở rộng số lượng tool độc lập với vòng lặp gọi API và quản lý lịch sử.
3. B: Bỏ thiếu `tool_result` sẽ khiến API báo lỗi 400; trả về `is_error: True` giúp lịch sử đúng chuẩn và model xử lý tiếp được.

</details>

## Nguồn

- [Implementing multiple turns](https://academy.claude.com/courses/building-with-the-claude-api/implementing-multiple-turns)
- [Tutorial: Build a tool-using agent](https://platform.claude.com/docs/en/agents-and-tools/tool-use/build-a-tool-using-agent)

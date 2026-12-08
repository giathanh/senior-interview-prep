# W2-C07 · Computer use: tự động hoá phần mềm desktop không có API

> **Khoá:** Tool use with the Messages API · **Bài gốc:** Computer use: Automate desktop software with no API ([link](https://academy.claude.com/courses/tool-use-with-the-messages-api/computer-use)) · **Đọc:** ~5 phút

## Bạn sẽ học được gì

- Nắm kiến trúc client toolset `computer_toolset_20260801` trên các mô hình mới.
- Cô lập môi trường desktop và thiết lập cơ chế phê duyệt thủ công (`confirm`) cho thao tác nhấp/gõ.
- Chọn đúng giữa API/MCP, browser use tool và computer use tool.

## Nội dung chính

### Kiến trúc `computer_toolset_20260801`

Qua Messages API, Claude không kết nối trực tiếp tới màn hình desktop mà chỉ trả về khối `tool_use` (chụp màn hình, nhấp chuột, gõ chữ). Chương trình của bạn thực thi trên desktop (qua VNC, `xdotool`…) rồi gửi lại `tool_result` chứa ảnh chụp màn hình hoặc chuỗi `"OK"`.

Trên các mô hình hiện hành (`claude-opus-5-5`, `claude-sonnet-5-5`, `claude-haiku-5-5`), bạn khai báo đúng một mục trong `tools` là `{"type": "computer_toolset_20260801"}` — **không có trường `name` và không cần beta header**. Một mục này cung cấp 17 công cụ thành viên (`screenshot`, `left_click`, `type`, `zoom`…). Mỗi khối `tool_use` mang `name` là tên hành động kèm `"toolset_name": "computer"`; khi xử lý, hãy định tuyến theo cặp `(toolset_name, name)` và **luôn lặp lại `"toolset_name": "computer"` trong mỗi `tool_result`**. Với Python SDK (`>= 1.12.0`), bạn có thể kế thừa lớp computer toolset cùng Tool Runner để chỉ cài các hành động cần dùng (phần bỏ trống tự bị vô hiệu hoá).

### Cô lập môi trường và phê duyệt thao tác

Vì văn bản độc hại trên màn hình có thể gây prompt injection (tiêm lệnh giả), cần hai lớp bảo vệ:

- **Container/VM riêng cho mỗi phiên:** Không chứa thông tin đăng nhập, không gắn thư mục máy chủ, giới hạn mạng tới đúng host cần thiết; đặt mã điều phối và API key **ngoài** container.
- **Phê duyệt thủ công (human-in-the-loop):** Chấp thuận tự động `screenshot`, nhưng yêu cầu người vận hành xác nhận mọi thao tác như `left_click` hay `type` (nếu từ chối, trả `tool_result` với `is_error: True`).

### Khi nào nên dùng computer use

Mỗi ảnh chụp màn hình đều ở lại trong lịch sử hội thoại khiến chi phí tăng dần theo từng bước. Hãy ưu tiên theo thứ tự:

| Tình huống | Lựa chọn ưu tiên | Lý do |
|---|---|---|
| Có MCP server, API hoặc CLI | Client tool / MCP | Nhanh, rẻ, ít lỗi hơn thao tác giao diện |
| Tác vụ chỉ trong trình duyệt web | Browser use tool | Tác động trực tiếp trang web, không cần desktop |
| Phần mềm desktop cũ không có API | `computer_toolset_20260801` | Giải pháp phù hợp khi chỉ có cửa sổ và nút bấm |

## Ví dụ code

```python
import anthropic

client = anthropic.Anthropic()

# Khai báo client toolset hiện hành: không có trường "name", không cần beta header
TOOLS = [{"type": "computer_toolset_20260801"}]


def execute_desktop_action(action_name: str, action_input: dict, approved: bool) -> dict:
    """Mô phỏng điều phối một hành động thành viên của computer toolset."""
    if action_name != "screenshot" and not approved:
        return {"content": "Người vận hành đã từ chối thao tác này.", "is_error": True}
    if action_name == "screenshot":
        # Thực tế trả về khối image base64 đã thu nhỏ vừa giới hạn kích thước của mô hình
        return {"content": "OK: đã chụp màn hình", "is_error": False}
    return {"content": f"OK: đã chạy {action_name} với {action_input}", "is_error": False}


def run_computer_step(messages: list) -> list:
    response = client.messages.create(
        model="claude-opus-5-5",
        max_tokens=1024,
        tools=TOOLS,
        messages=messages,
    )
    messages.append({"role": "assistant", "content": response.content})

    if response.stop_reason != "tool_use":
        return messages

    results = []
    for block in response.content:
        if block.type == "tool_use" and getattr(block, "toolset_name", None) == "computer":
            # Thực tế hỏi người vận hành xác nhận cho left_click / type
            outcome = execute_desktop_action(block.name, block.input, approved=True)
            results.append(
                {
                    "type": "tool_result",
                    "tool_use_id": block.id,
                    # Bắt buộc lặp lại toolset_name cho mọi kết quả thuộc toolset
                    "toolset_name": "computer",
                    "content": outcome["content"],
                    "is_error": outcome["is_error"],
                }
            )
    messages.append({"role": "user", "content": results})
    return messages
```

## Lưu ý

- **API 11/2026:** Trên `claude-opus-5-5`, `claude-sonnet-5-5`, `claude-haiku-5-5`, bản cũ như `computer_20251124` trả lỗi **HTTP 400**; phải dùng `computer_toolset_20260801`. Các mô hình cũ hơn (như Opus 4.7) mới dùng bản cũ kèm beta header.
- `computer_toolset_20260801` không tự thu nhỏ ảnh; phải thu nhỏ ảnh về dưới giới hạn (tối đa cạnh dài 2.576 px trên Opus 4.7+/5.5) và lưu tỷ lệ quy đổi toạ độ về màn hình thật.
- Với lô nhiều hành động (batch action), nếu một bước lỗi hãy dừng các bước sau và trả thông báo dừng cho các `tool_use_id` còn lại.

## Tự kiểm tra

1. Cách khai báo computer use nào đúng khi gọi `claude-opus-5-5`?
   - A. `{"type": "computer_20251124", "name": "computer"}` kèm beta header
   - B. `{"type": "computer_toolset_20260801"}` trong `tools`, không cần `name` và không cần beta header
   - C. `{"type": "computer_toolset_20260801", "name": "desktop"}`
   - D. Chỉ bật `code_execution_20260120` là có sẵn computer use
2. Khi trả lời một `tool_use` từ `computer_toolset_20260801`, trường nào bắt buộc có trong `tool_result`?
   - A. `"display_width_px": 1920`
   - B. `"toolset_name": "computer"`
   - C. `"strict": True`
   - D. `"allowed_callers": ["direct"]`
3. Cần tự động hoá tác vụ trên ứng dụng web nội bộ không có API. Công cụ nào hợp hơn computer use?
   - A. Browser use tool, vì tác động trực tiếp trang web mà không cần cả môi trường desktop
   - B. Web search tool
   - C. Text editor tool
   - D. Computer use luôn tối ưu hơn

<details>
<summary>Đáp án</summary>

1. B: Các mô hình 5.5 yêu cầu client toolset `{"type": "computer_toolset_20260801"}` không có `name` và không cần beta header; bản cũ gây lỗi 400.
2. B: Mọi khối `tool_use` và `tool_result` của computer toolset bắt buộc mang `"toolset_name": "computer"`.
3. A: Với tác vụ gói gọn trong trình duyệt web, browser use tool nhẹ và chính xác hơn.

</details>

## Nguồn

- [Computer use: Automate desktop software with no API](https://academy.claude.com/courses/tool-use-with-the-messages-api/computer-use)
- [Computer use tool — Anthropic Docs](https://platform.claude.com/docs/en/agents-and-tools/tool-use/computer-use-tool)

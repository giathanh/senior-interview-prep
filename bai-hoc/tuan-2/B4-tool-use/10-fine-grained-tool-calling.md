# W2-B4-10 · Streaming tham số công cụ chi tiết (fine-grained tool calling)

> **Khoá:** Building with the Claude API · **Bài gốc:** Fine grained tool calling ([link](https://academy.claude.com/courses/building-with-the-claude-api/fine-grained-tool-calling)) · **Đọc:** ~4 phút

## Bạn sẽ học được gì

- Giải thích cơ chế đệm và kiểm tra JSON mặc định khi kết hợp streaming với tool use (gọi công cụ).
- Bật fine-grained tool streaming cho từng công cụ bằng trường `eager_input_streaming: True`.
- Xử lý an toàn trường hợp JSON đầu vào bị lỗi cú pháp hoặc cắt dở khi chạm `max_tokens`.

## Nội dung chính

### Streaming mặc định và nguyên nhân gây khựng

Khi bạn bật streaming (nhận phản hồi dần từng phần) với `client.messages.stream(...)`, SDK phát sự kiện `input_json` cho tham số công cụ. Mỗi sự kiện có hai thuộc tính chính: `partial_json` (mảnh chuỗi mới sinh) và `snapshot` (trạng thái JSON tích lũy tới hiện tại). Ở mức sự kiện gốc, các mảnh đến qua `content_block_delta` với loại `input_json_delta`.

Mặc định, máy chủ Anthropic **không đẩy từng mảnh ngay lập tức**. API đệm lại cho đến khi hoàn thành một cặp khoá–giá trị cấp cao nhất (top-level key-value) trong JSON, kiểm tra tính hợp lệ rồi mới gửi cả cụm về client. Nếu tham số là một tài liệu hay tệp mã nguồn dài, người dùng sẽ thấy giao diện đứng yên khá lâu rồi mới hiện một đoạn lớn.

### Bật `eager_input_streaming` theo từng công cụ

**Fine-grained tool streaming** tắt lớp đệm và kiểm tra JSON phía server, đẩy các mảnh `partial_json` về ngay khi Claude sinh ra. Bạn bật tính năng này trên từng định nghĩa công cụ bằng cách thêm `"eager_input_streaming": True`:

| Chế độ | Đệm & kiểm tra JSON phía server | Độ trễ mảnh đầu tiên | Yêu cầu xử lý phía ứng dụng |
|---|---|---|---|
| Mặc định (`False` hoặc bỏ qua) | Có, theo từng khoá cấp cao nhất | Cao hơn với tham số dài | Ít rủi ro lỗi cú pháp JSON |
| `eager_input_streaming: True` | Tắt hoàn toàn | Thấp nhất, cập nhật gần tức thì | Bắt buộc tự bắt lỗi `JSONDecodeError` |

### Xử lý JSON không hợp lệ phía ứng dụng

Vì phía server không còn kiểm tra cú pháp, chuỗi ghép từ các mảnh có thể chứa JSON lỗi hoặc bị cắt ngang khi phản hồi dừng với `stop_reason` (lý do dừng) là `"max_tokens"`. Khi `json.loads()` ném `JSONDecodeError`, bạn không chạy công cụ mà trả một khối `tool_result` (kết quả công cụ) với `"is_error": True` và `content` bọc chuỗi gốc bằng `json.dumps({"INVALID_JSON": raw_input})` để Claude biết đầu vào bị hỏng và tự sửa hoặc báo người dùng.

## Ví dụ code

```python
import json
import anthropic

client = anthropic.Anthropic()

write_article_tool = {
    "name": "save_article",
    "description": "Lưu tiêu đề và nội dung bài viết vào hệ thống.",
    # Bật streaming chi tiết trực tiếp trên tool, không cần beta header cũ
    "eager_input_streaming": True,
    "input_schema": {
        "type": "object",
        "properties": {
            "title": {"type": "string", "description": "Tiêu đề bài viết"},
            "body": {"type": "string", "description": "Nội dung đầy đủ"},
        },
        "required": ["title", "body"],
    },
}


def stream_tool_call(messages: list) -> list:
    """Nhận mảnh JSON theo thời gian thực và kiểm tra cú pháp khi kết thúc khối."""
    raw_inputs: dict = {}
    tool_ids: dict = {}
    tool_results: list = []

    with client.messages.stream(
        model="claude-opus-5-5",
        max_tokens=2048,
        tools=[write_article_tool],
        messages=messages,
    ) as stream:
        for event in stream:
            if event.type == "content_block_start" and event.content_block.type == "tool_use":
                raw_inputs[event.index] = ""
                tool_ids[event.index] = event.content_block.id
            elif event.type == "content_block_delta" and event.delta.type == "input_json_delta":
                # Hiển thị tiến trình ngay khi từng mảnh đến
                print(event.delta.partial_json, end="", flush=True)
                raw_inputs[event.index] += event.delta.partial_json
            elif event.type == "content_block_stop" and event.index in raw_inputs:
                raw = raw_inputs[event.index]
                try:
                    parsed = json.loads(raw)
                    tool_results.append(
                        {
                            "type": "tool_result",
                            "tool_use_id": tool_ids[event.index],
                            "content": f"Đã lưu bài: {parsed.get('title', '')}",
                            "is_error": False,
                        }
                    )
                except json.JSONDecodeError:
                    # Báo lỗi có cấu trúc bằng json.dumps để thoát ký tự đặc biệt an toàn
                    tool_results.append(
                        {
                            "type": "tool_result",
                            "tool_use_id": tool_ids[event.index],
                            "content": json.dumps({"INVALID_JSON": raw}, ensure_ascii=False),
                            "is_error": True,
                        }
                    )
    return tool_results
```

## Lưu ý

- Trường `eager_input_streaming: True` theo từng tool đã thay thế beta header cũ `fine-grained-tool-streaming-2025-05-14`; không dùng beta header cũ cùng các toolset như computer use hay browser use vì API sẽ từ chối request.
- Luôn tạo chuỗi báo lỗi `INVALID_JSON` bằng thư viện `json.dumps` thay vì nối chuỗi thủ công để tránh lỗi thoát dấu ngoặc kép.
- Chỉ bật `eager_input_streaming` cho công cụ có tham số lớn cần hiển thị mượt; với công cụ tham số ngắn, chế độ mặc định an toàn và đủ nhanh.

## Tự kiểm tra

1. Vì sao khi bật streaming mặc định cho tool use, các tham số JSON dài vẫn bị trễ rồi hiện từng đợt?
   - A. SDK Python chỉ đọc dữ liệu sau khi toàn bộ phản hồi kết thúc.
   - B. API đệm và kiểm tra tính hợp lệ từng cặp khoá–giá trị cấp cao nhất trước khi đẩy về client.
   - C. Claude không thể sinh token (đơn vị văn bản model xử lý) JSON liên tục.
   - D. Mạng HTTP không hỗ trợ truyền mảnh JSON nhỏ.
2. Cách khuyến nghị hiện hành để bật fine-grained tool streaming là gì?
   - A. Gửi `temperature=0` cùng `stream=True`.
   - B. Đặt `"eager_input_streaming": True` trên từng định nghĩa tool cần bật.
   - C. Bỏ tham số `input_schema` khỏi định nghĩa tool.
   - D. Đổi `tool_choice` thành `"any"`.
3. Đánh đổi bắt buộc phải xử lý khi bật `eager_input_streaming: True` là gì?
   - A. Không nhận được khối `text` trong phản hồi.
   - B. JSON tích lũy có thể không hợp lệ hoặc bị cắt dở; ứng dụng phải tự bắt `JSONDecodeError` và trả `tool_result` có `is_error: True`.
   - C. Không dùng được với `claude-opus-5-5`.
   - D. Chi phí mỗi token tăng gấp đôi.

<details>
<summary>Đáp án</summary>

1. B: Mặc định API giữ lại các mảnh để xác thực từng cặp khoá–giá trị cấp cao nhất trước khi gửi đi.
2. B: Đặt `eager_input_streaming: True` trên từng công cụ thay thế cho beta header cũ.
3. B: Vì kiểm tra JSON phía server bị tắt, ứng dụng phải tự bắt lỗi giải mã và phản hồi bằng `is_error: True`.

</details>

## Nguồn

- [Fine grained tool calling](https://academy.claude.com/courses/building-with-the-claude-api/fine-grained-tool-calling)
- [Fine-grained tool streaming](https://platform.claude.com/docs/en/agents-and-tools/tool-use/fine-grained-tool-streaming)

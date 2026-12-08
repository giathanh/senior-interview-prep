# W2-C05 · Thực thi mã (code execution) trong container của Anthropic

> **Khoá:** Tool use with the Messages API · **Bài gốc:** Code execution: Claude runs the code it writes ([link](https://academy.claude.com/courses/tool-use-with-the-messages-api/code-execution)) · **Đọc:** ~5 phút

## Bạn sẽ học được gì

- Khai báo server tool `code_execution` để Claude tự viết và chạy Python/Bash trong container cô lập.
- Đưa tệp dữ liệu cục bộ vào container qua Files API và khối `container_upload`.
- Phân biệt ba phiên bản `code_execution` hiện hành và xử lý `stop_reason == "pause_turn"`.

## Nội dung chính

### Server tool chạy mã trong môi trường cô lập

Với các bài toán cần tính toán chính xác trên nhiều tệp dữ liệu (ví dụ 12 tệp CSV chứa dữ liệu đo lưu lượng cả năm), để mô hình ước lượng bằng văn bản rất dễ sai sót. **Code execution** là một server tool (công cụ phía server) cấp cho Claude một container cô lập trên hạ tầng Anthropic để viết mã Python/Bash, chạy thử và trả lời dựa trên kết quả thực tế. Vì chạy phía server, bạn không cần viết hàm xử lý hay gửi `tool_result`.

Cả ba phiên bản hiện hành đều đã ổn định (không cần `anthropic-beta` header):

| Phiên bản (`type`) | Khả năng chính | Khi nào chọn |
|---|---|---|
| `code_execution_20250825` | Chạy lệnh Bash và thao tác tệp trong container | Phân tích tệp, tính toán cơ bản trên mọi mô hình hỗ trợ |
| `code_execution_20260120` | Thêm lưu trạng thái REPL và gọi công cụ theo kịch bản (programmatic tool calling) | Quy trình phân tích nhiều bước hoặc kết hợp programmatic tool calling |
| `code_execution_20260521` | Cùng runtime với `20260120`, bổ sung nhận biết giới hạn 90 giây mỗi ô Python | Tác vụ chạy lâu trong programmatic tool calling cần chia nhỏ ô chạy |

### Đưa tệp vào container bằng Files API

Container chạy trên hạ tầng Anthropic nên không truy cập trực tiếp ổ đĩa máy bạn. Quy trình nạp tệp (CSV, Excel, JSON, ảnh, văn bản…) gồm hai bước:

1. Tải từng tệp lên qua **Files API** (`client.files.upload(file=Path(...))`) để nhận `file_id`.
2. Đưa mỗi `file_id` vào mảng `content` của tin nhắn `user` dưới dạng khối `{"type": "container_upload", "file_id": ...}` cùng với câu hỏi.

### Đọc phản hồi và xử lý `pause_turn`

Thông thường một request sẽ trả về câu trả lời hoàn chỉnh sau các khối thực thi mã. Tuy nhiên, nếu tác vụ kéo dài, API có thể tạm dừng và trả `stop_reason == "pause_turn"`. Khi đó, bạn nối nguyên `response.content` vào lịch sử dưới vai trò `assistant` rồi gửi lại request với cùng `tools` để Claude chạy tiếp cho tới khi hoàn tất.

## Ví dụ code

```python
from pathlib import Path
import anthropic

client = anthropic.Anthropic()

TOOLS = [{"type": "code_execution_20260120", "name": "code_execution"}]


def analyze_csv_files(paths: list, question: str) -> str:
    """Tải các tệp CSV lên Files API và để Claude phân tích bằng code execution."""
    # Bước 1: tải từng tệp cục bộ lên Files API (không cần beta header)
    upload_blocks = []
    for path in paths:
        uploaded = client.files.upload(file=Path(path))
        upload_blocks.append({"type": "container_upload", "file_id": uploaded.id})

    # Bước 2: đính kèm khối container_upload cùng câu hỏi trong tin nhắn user
    messages = [
        {
            "role": "user",
            "content": upload_blocks + [{"type": "text", "text": question}],
        }
    ]

    response = client.messages.create(
        model="claude-opus-5-5",
        max_tokens=4096,
        tools=TOOLS,
        messages=messages,
    )

    # Tiếp tục nếu vòng lặp phía server tạm dừng ở pause_turn
    while response.stop_reason == "pause_turn":
        messages.append({"role": "assistant", "content": response.content})
        response = client.messages.create(
            model="claude-opus-5-5",
            max_tokens=4096,
            tools=TOOLS,
            messages=messages,
        )

    return "\n".join(b.text for b in response.content if b.type == "text")
```

## Lưu ý

- Cả Files API (`client.files.*`) lẫn ba phiên bản `code_execution` hiện hành đều đã ổn định, không cần gửi `anthropic-beta` header.
- Khi dùng `code_execution` độc lập, thời gian chạy container tính phí riêng ngoài phí token; riêng khi đi kèm `web_search_20260209` hoặc `web_fetch_20260209` trở lên trong cùng request thì phần chạy mã được miễn phí.
- Dữ liệu trong container có thể được lưu tối đa 30 ngày nên tính năng này không thuộc diện Zero Data Retention (ZDR). Trên `claude-haiku-4-5`, hai bản `20260120`/`20260521` không hỗ trợ lưu trạng thái REPL hay programmatic tool calling.
- Demo trong khoá học chạy trên `claude-sonnet-5`; ví dụ trên cập nhật sang `claude-opus-5-5`.

## Tự kiểm tra

1. Bạn muốn Claude đọc và phân tích 5 tệp CSV trên máy cục bộ bằng `code_execution`. Cách đưa tệp vào container nào đúng?
   - A. Truyền trực tiếp đường dẫn cục bộ `/Users/.../data.csv` trong câu hỏi
   - B. Tải tệp bằng Files API để lấy `file_id`, rồi thêm các khối `container_upload` vào tin nhắn `user`
   - C. Dán đường dẫn tệp vào trường `allowed_domains` của công cụ
   - D. Gửi nội dung tệp qua khối `tool_result` trước khi gọi API
2. Vì sao bạn không cần viết hàm xử lý `tool_result` khi thêm `code_execution_20260120` vào `tools`?
   - A. Vì `code_execution` là server tool chạy trực tiếp trên hạ tầng Anthropic
   - B. Vì SDK Python tự chạy mã Python trên máy của người dùng
   - C. Vì công cụ này chỉ tạo mã mẫu chứ không thực thi
   - D. Vì API tự động chuyển mã sang định dạng JSON
3. Khi nhận được `response.stop_reason == "pause_turn"` lúc chạy tác vụ phân tích dài, ứng dụng nên làm gì?
   - A. Tạo một khối `tool_result` rỗng với `is_error: True`
   - B. Nối nguyên `response.content` vào tin nhắn `assistant` và gửi lại request với cùng `tools`
   - C. Xoá toàn bộ tệp đã tải lên Files API và bắt đầu lại từ đầu
   - D. Giảm `max_tokens` rồi gọi lại

<details>
<summary>Đáp án</summary>

1. B: Container chạy trên máy chủ Anthropic không đọc được ổ đĩa cục bộ, nên bạn phải tải tệp qua Files API và tham chiếu bằng khối `container_upload`.
2. A: Code execution là server tool; vòng chạy mã và thu kết quả diễn ra trong container phía Anthropic.
3. B: `pause_turn` báo vòng lặp phía server tạm dừng; bạn chỉ cần nối nguyên `response.content` làm tin nhắn `assistant` và gọi lại để tiếp tục.

</details>

## Nguồn

- [Code execution: Claude runs the code it writes](https://academy.claude.com/courses/tool-use-with-the-messages-api/code-execution)
- [Code execution tool — Anthropic Docs](https://platform.claude.com/docs/en/agents-and-tools/tool-use/code-execution-tool)
- [Files API — Anthropic Docs](https://platform.claude.com/docs/en/build-with-claude/files)

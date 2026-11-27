# W1-A05 · Tool use là gì?

> **Khoá:** Claude Platform 101 · **Bài gốc:** What is tool use? ([link](https://academy.claude.com/courses/claude-platform-101)) · **Đọc:** ~4 phút

## Bạn sẽ học được gì

- Hiểu bản chất của tool use như một hợp đồng có cấu trúc giữa ứng dụng và Claude.
- Phân biệt ba nhóm công cụ theo nơi thực thi: client tự định nghĩa, schema của Anthropic và tool phía server.
- Xác định khi nào nên dùng tool use và khai báo một định nghĩa tool đạt chuẩn.

## Nội dung chính

### Tool use như một hợp đồng giữa ứng dụng và model

**tool use** (gọi công cụ) cho phép Claude tương tác với hệ thống bên ngoài thay vì chỉ sinh văn bản. Bạn cung cấp danh sách công cụ gồm tên (`name`), mô tả (`description`) và lược đồ tham số (`input_schema` theo JSON Schema). Khi cần, Claude trả về một **content block** (một phần của tin nhắn) kiểu `tool_use` kèm đối số JSON; ứng dụng của bạn thực thi hàm tương ứng rồi gửi lại **tool_result** (kết quả công cụ). Với công cụ phía client, Claude không bao giờ trực tiếp chạy code của bạn.

### Ba nhóm công cụ theo nơi thực thi

| Nhóm công cụ | Ai định nghĩa schema | Nơi chạy code | Ví dụ điển hình |
|---|---|---|---|
| Client tool tự định nghĩa | Bạn tự viết | Ứng dụng của bạn | Truy vấn DB, gọi API nội bộ, gửi email |
| Client tool theo schema Anthropic | Anthropic cung cấp sẵn | Ứng dụng của bạn | `bash`, `text_editor`, `memory`, `computer` |
| **tool phía server** (Server tools) | Anthropic cung cấp sẵn | Hạ tầng của Anthropic | `web_search` (`web_search_20260209`), `web_fetch`, `code_execution` |

Với tool phía server, Anthropic tự chạy và trả kết quả trong phản hồi nên bạn không cần tự tạo block `tool_result`. Với client tool theo schema Anthropic, model đã được huấn luyện sâu trên đúng cấu trúc đó nên gọi ổn định hơn so với bạn tự viết schema tương tự.

### Khi nào nên dùng và nguyên tắc khai báo

Hãy dùng tool use khi tác vụ cần hành động tạo thay đổi (ghi dữ liệu, gửi thông báo), cần thông tin thời gian thực hoặc dữ liệu nội bộ ngoài tri thức của model. Ngược lại, không nên gắn tool cho các tác vụ thuần văn bản như dịch thuật hay tóm tắt để tránh tốn thêm độ trễ và **token** (đơn vị văn bản model xử lý và tính phí).

Khi viết định nghĩa công cụ, `description` chi tiết (nêu rõ chức năng, khi nào nên và không nên gọi, ý nghĩa từng tham số) là yếu tố quan trọng nhất quyết định độ chính xác.

## Ví dụ code

```python
import anthropic

client = anthropic.Anthropic()

# Khai báo client tool với strict=True để đảm bảo tham số đúng schema
tools = [
    {
        "name": "get_exchange_rate",
        "description": (
            "Lấy tỷ giá hiện tại giữa hai loại tiền tệ theo mã ISO 4217 "
            "(ví dụ USD, VND). Dùng khi người dùng hỏi tỷ giá thực tế; "
            "không dùng cho câu hỏi lịch sử tỷ giá."
        ),
        "input_schema": {
            "type": "object",
            "properties": {
                "base": {"type": "string", "description": "Mã tiền tệ gốc, ví dụ USD"},
                "target": {"type": "string", "description": "Mã tiền tệ đích, ví dụ VND"},
            },
            "required": ["base", "target"],
            "additionalProperties": False,
        },
        "strict": True,
    }
]

response = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=1024,
    tools=tools,
    tool_choice={"type": "auto"},  # Để model tự quyết định có gọi tool hay không
    messages=[{"role": "user", "content": "1 USD hiện đổi được bao nhiêu VND?"}],
)
print(response.stop_reason)
```

## Lưu ý

- Trên `claude-opus-5-5` và `claude-sonnet-5-5`, đặt `tool_choice` kiểu `"any"` hoặc ép một tool cụ thể sẽ trả lỗi `400`. Hãy dùng `tool_choice: {"type": "auto"}` kết hợp `strict: true` trên định nghĩa tool.
- Khi bật `strict: true`, `input_schema` bắt buộc phải khai báo `"additionalProperties": false`.
- Bài này chỉ giới thiệu khái niệm nền tảng; kỹ thuật chuyên sâu (gọi tool song song, xử lý lỗi, thiết kế tool nâng cao) sẽ được học kỹ ở tuần 2.

## Tự kiểm tra

1. Điểm khác biệt cốt lõi giữa client tool và tool phía server là gì?
   - A. Client tool không cần `input_schema`.
   - B. Client tool do ứng dụng của bạn thực thi và trả về `tool_result`; tool phía server do hạ tầng Anthropic thực thi.
   - C. Tool phía server chỉ hoạt động trên Claude Haiku 5.5.
   - D. Client tool không thể trả dữ liệu từ cơ sở dữ liệu nội bộ.
2. Yếu tố nào ảnh hưởng mạnh nhất đến việc Claude chọn đúng công cụ và truyền đúng tham số?
   - A. Đặt tên hàm càng ngắn càng tốt.
   - B. Viết `description` rõ ràng, chi tiết về mục đích, điều kiện dùng và ý nghĩa từng tham số.
   - C. Luôn bật `max_tokens` ở mức 128K.
   - D. Ép `tool_choice` thành kiểu `"any"` trên `claude-opus-5-5`.
3. Khi bật `strict: true` trên một định nghĩa tool dùng với `claude-opus-5-5`, bạn cần đảm bảo điều gì?
   - A. Bỏ trường `required` khỏi `input_schema`.
   - B. Dùng `tool_choice` kiểu `"tool"` để ép model gọi hàm.
   - C. Khai báo `"additionalProperties": false` trong `input_schema` và dùng `tool_choice` kiểu `"auto"`.
   - D. Chỉ dùng với tool phía server.

<details>
<summary>Đáp án</summary>

1. B: Với client tool, ứng dụng của bạn chạy hàm rồi gửi `tool_result`; với tool phía server như `web_search_20260209`, Anthropic tự chạy trên server của họ.
2. B: Mô tả (`description`) rõ ràng giúp model hiểu đúng bối cảnh sử dụng và ràng buộc của từng công cụ.
3. C: Strict tool use yêu cầu `additionalProperties: false` trong schema, và Opus 5.5 không chấp nhận `tool_choice` kiểu `"any"` hay `"tool"`.

</details>

## Nguồn

- [Claude Platform 101 · What is tool use?](https://academy.claude.com/courses/claude-platform-101)
- [Tool use with Claude](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview)
- [How tool use works](https://platform.claude.com/docs/en/agents-and-tools/tool-use/how-tool-use-works)
- Viết dựa trên tài liệu chính thức, không xem được nội dung bài giảng.

# W1-B1-08 · Đầu ra có cấu trúc (Structured data)

> **Khoá:** Building with the Claude API · **Bài gốc:** Structured data ([link](https://academy.claude.com/courses/building-with-the-claude-api)) · **Đọc:** ~5 phút

## Bạn sẽ học được gì

- Hiểu cách **structured outputs** (đầu ra có cấu trúc) đảm bảo JSON hợp lệ bằng giải mã ràng buộc.
- Dùng `client.messages.parse()` với Pydantic hoặc `output_config.format` với JSON Schema thuần.
- Tránh các kỹ thuật cũ (assistant prefill) và nắm các giới hạn quan trọng khi dùng structured outputs.

## Nội dung chính

### Vì sao cần structured outputs

Khi chỉ nhắc Claude bằng **prompt** (nội dung gửi cho model) rằng *"hãy trả về JSON"*, đầu ra vẫn có thể bọc trong khối markdown, thiếu trường bắt buộc hoặc sai kiểu dữ liệu, khiến bước `json.loads()` ở ứng dụng bị lỗi.

**Structured outputs** giải quyết triệt để vấn đề này bằng **constrained decoding** (giải mã ràng buộc theo ngữ pháp): API biên dịch JSON Schema của bạn thành bộ quy tắc để Claude chỉ có thể sinh các **token** (đơn vị văn bản model xử lý và tính phí) hợp lệ với schema đó. Tính năng gồm hai phần:

- **JSON outputs** (`output_config.format`): ép trực tiếp câu trả lời văn bản của Claude tuân thủ một JSON Schema.
- **Strict tool use** (`strict: true`): ép tham số khi **tool use** (gọi công cụ) tuân thủ đúng schema.

Cả hai có thể bật độc lập hoặc dùng chung trong cùng một request, đồng thời hoạt động cùng **streaming**, **Batch API** và **thinking** (ngữ pháp chỉ áp lên phần trả lời cuối, không cản trở bước suy luận trong block `thinking`).

### Cách cấu hình trong API và Python SDK

Ở mức HTTP/JSON thuần, bạn đặt schema trong `output_config.format` với `"type": "json_schema"` và bắt buộc đặt `"additionalProperties": false` trên mọi đối tượng. Tính năng đã ổn định, không cần beta header.

Trong Python SDK, cách khuyến nghị là khai báo một lớp Pydantic rồi truyền vào `client.messages.parse(..., output_format=MyModel)`. SDK sẽ tự chuyển đổi schema (thêm `additionalProperties: false`), gửi qua `output_config.format`, kiểm tra dữ liệu trả về và gán sẵn đối tượng đã parse vào `response.parsed_output`.

## Ví dụ code

```python
import anthropic
from pydantic import BaseModel


class ContactInfo(BaseModel):
    name: str
    email: str
    plan_interest: str
    demo_requested: bool


client = anthropic.Anthropic()

# Dùng messages.parse() với Pydantic; SDK tự chuyển schema sang output_config.format
response = client.messages.parse(
    model="claude-opus-5-5",
    max_tokens=1024,
    messages=[
        {
            "role": "user",
            "content": (
                "Trích xuất thông tin từ email sau: "
                "Minh Anh (minhanh@example.com) quan tâm gói Enterprise "
                "và muốn đặt lịch demo chiều thứ Ba tuần sau."
            ),
        }
    ],
    output_format=ContactInfo,
)

# Luôn kiểm tra stop_reason trước khi dùng dữ liệu đã parse
if response.stop_reason == "end_turn":
    contact = response.parsed_output
    print(contact.name, contact.email, contact.demo_requested)
```

## Lưu ý

- **Không còn dùng assistant prefill:** Bài giảng gốc dùng mẹo điền sẵn lượt `{"role": "assistant", "content": "{"}` và `stop_sequences` để ép JSON. Các model mới đã bỏ prefill và prefill không tương thích với structured outputs; hãy luôn dùng `output_config.format` hoặc `client.messages.parse()`.
- **Không tương thích với Citations:** Bật Citations cùng `output_config.format` sẽ trả lỗi **HTTP 400** vì khối trích dẫn xung đột với ràng buộc JSON Schema.
- **Kiểm tra `stop_reason`:** Nếu phản hồi dừng vì `"max_tokens"` (bị cắt ngang) hoặc `"refusal"` (từ chối), JSON có thể chưa hoàn chỉnh hoặc không khớp schema; hãy tăng `max_tokens` hoặc xử lý nhánh từ chối.
- **Tránh trường kiểu `dict` chung chung và tránh đặt dữ liệu nhạy cảm trong schema:** Trong Pydantic, hãy dùng model lồng nhau thay cho `dict` (vì `dict` tạo `properties` rỗng khiến Claude chỉ trả `{}`). Ngoài ra, schema được cache tới 24 giờ và có giới hạn độ phức tạp (tối đa 24 tham số tuỳ chọn, 16 kiểu union cộng gộp mỗi request), nên đừng đưa thông tin cá nhân/PHI vào tên trường hay `enum`.

## Tự kiểm tra

1. Cơ chế hiện hành được khuyến nghị để ép `claude-opus-5-5` trả về JSON khớp chặt cấu trúc cho trước là gì?
   - A. Điền sẵn lượt `assistant` bắt đầu bằng dấu `{` (prefill).
   - B. Đặt `temperature = 0` và dùng regex cắt markdown.
   - C. Dùng structured outputs (`output_config.format` hoặc `client.messages.parse()`).
   - D. Chỉ thêm dòng `"ONLY OUTPUT JSON"` vào `system prompt`.
2. Tính năng nào sau đây trả về lỗi HTTP 400 nếu bật chung với `output_config.format`?
   - A. Streaming.
   - B. Batch API.
   - C. Thinking.
   - D. Citations.
3. Vì sao bạn vẫn cần kiểm tra `response.stop_reason` ngay cả khi đã bật structured outputs?
   - A. Vì structured outputs chỉ chạy trên một nửa số request.
   - B. Vì nếu dừng do `"max_tokens"` hoặc `"refusal"`, đầu ra có thể bị cắt dở hoặc không khớp schema.
   - C. Vì SDK không tự động đọc `content`.
   - D. Vì `stop_reason` quyết định API version.

<details>
<summary>Đáp án</summary>

1. C: Prefill đã bị loại bỏ trên model mới; structured outputs dùng constrained decoding đảm bảo JSON hợp lệ theo schema.
2. D: Citations cần chèn block trích dẫn xen kẽ văn bản nên xung đột với JSON outputs và trả lỗi 400.
3. B: Khi chạm trần `max_tokens` hoặc gặp `refusal`, quá trình sinh dừng sớm nên không thể đảm bảo JSON hoàn chỉnh.

</details>

## Nguồn

- [Building with the Claude API · Structured data](https://academy.claude.com/courses/building-with-the-claude-api)
- [Structured outputs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs)
- Viết dựa trên tài liệu chính thức, không xem được nội dung bài giảng.

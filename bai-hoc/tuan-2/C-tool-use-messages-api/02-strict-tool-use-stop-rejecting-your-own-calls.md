# W2-C02 · Strict tool use: đảm bảo tham số đúng lược đồ

> **Khoá:** Tool use with the Messages API · **Bài gốc:** Strict tool use: Stop rejecting your own calls ([link](https://academy.claude.com/courses/tool-use-with-the-messages-api/strict-tool-use)) · **Đọc:** ~6 phút

## Bạn sẽ học được gì

- Bật `strict: true` đúng cách để ép đầu vào của tool call khớp tuyệt đối với `input_schema`.
- Sinh `input_schema` trực tiếp từ trình kiểm tra dữ liệu (như Pydantic hoặc Zod) để tránh lệch quy tắc.
- Nắm vững giới hạn của strict tool use và quy tắc `tool_choice` trên `claude-opus-5-5`, `claude-sonnet-5-5`.

## Nội dung chính

### Cách hoạt động của strict tool use

Mặc định, Claude cố gắng tuân theo `input_schema` nhưng API không cưỡng chế, nên backend vẫn có thể nhận chuỗi `"2"` thay vì số nguyên `2` hoặc thiếu trường bắt buộc. Khi bạn bật `strict: true`, API biên dịch JSON Schema thành một grammar (văn phạm) và áp dụng grammar-constrained sampling (lấy mẫu ràng buộc theo văn phạm): ở mỗi bước sinh token, mô hình chỉ được chọn token hợp lệ theo schema.

Để kích hoạt, cần đúng hai thiết lập:

- Đặt `"strict": true` ở cấp ngoài cùng của tool definition (cùng hàng với `name`, `description`, `input_schema`).
- Đặt `"additionalProperties": false` trên mọi đối tượng (`type: "object"`) trong `input_schema` để chặn các trường lạ.

### Sinh schema từ trình kiểm tra để tránh lệch quy tắc

Nếu bạn viết tay JSON Schema tách rời khỏi code kiểm tra ở backend, hai nơi rất dễ lệch nhau — ví dụ schema chỉ ghi `type: "string"` trong khi backend yêu cầu mã có mẫu `^PE-\d{5}$`. Cách làm chuẩn là viết quy tắc một lần trong validator (trình kiểm tra như Pydantic ở Python hoặc Zod ở TypeScript), sinh `input_schema` từ lớp đó và dùng chính lớp đó gọi `model_validate(call.input)` khi nhận kết quả. Trong bài học, cách này giảm tỷ lệ bị backend từ chối từ 79/100 xuống 0/100 yêu cầu; các trường hợp người dùng không cung cấp dữ liệu vẫn trả về `null` an toàn khi trường được khai báo cho phép rỗng.

### Giới hạn quan trọng và quy tắc API hiện hành

Khi triển khai `strict: true`, cần tránh các giới hạn sau:

| Hạng mục | Giới hạn / Hành vi | Cách xử lý |
|---|---|---|
| Ép gọi tool (`tool_choice`) | `any` hoặc chỉ định `tool` trả lỗi **HTTP 400** trên `claude-opus-5-5`, `claude-sonnet-5-5`, `claude-fable-5-2` | Giữ `tool_choice` mặc định (`auto`) kết hợp `strict: true` |
| Giới hạn số/độ dài | `minimum`, `maximum`, `minLength`, `maxLength` gây lỗi 400 | Ghi ràng buộc trong `description` và kiểm tra bằng validator ở backend |
| Ngưỡng cộng dồn mỗi request | Tối đa 20 strict tool, 24 tham số tuỳ chọn, 16 tham số `anyOf`/nullable | Giữ schema gọn, gộp công cụ trùng lặp |
| Dữ liệu nhạy cảm & ngoại lệ | Không đưa PHI vào tên trường/`enum`/`pattern`; vẫn có thể sai nếu bị từ chối, chạm `max_tokens` hoặc sai chữ hoa/thường | Luôn gọi `model_validate` ở backend |

## Ví dụ code

```python
from typing import Optional
import anthropic
from pydantic import BaseModel, Field


class StampRequest(BaseModel):
    # Sinh ra "additionalProperties": false bắt buộc cho strict mode
    model_config = {"extra": "forbid"}

    drawing_set_id: str = Field(description="Mã bộ bản vẽ cần đóng dấu.")
    revision: int = Field(description="Số phiên bản nguyên dương, kiểm tra >= 1 ở backend.")
    pe_license_number: Optional[str] = Field(
        default=None,
        pattern=r"^PE-\d{5}$",
        description="Số chứng chỉ hành nghề dạng PE-12345, hoặc null nếu chưa có.",
    )


client = anthropic.Anthropic()

tools = [
    {
        "name": "queue_stamp_request",
        "description": "Đưa bộ bản vẽ vào hàng đợi xin dấu xác nhận kỹ sư.",
        "strict": True,
        "input_schema": StampRequest.model_json_schema(),
    }
]

# Trên claude-opus-5-5 không dùng tool_choice kiểu "any" hoặc "tool" (sẽ lỗi 400)
response = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=1024,
    tools=tools,
    messages=[
        {"role": "user", "content": "Xếp hàng bộ bản vẽ DS-2026-09 bản 3, chứng chỉ PE-46196."}
    ],
)

for block in response.content:
    if block.type == "tool_use" and block.name == "queue_stamp_request":
        validated = StampRequest.model_validate(block.input)
        print(validated)
```

## Lưu ý

- Trên `claude-opus-5-5` và `claude-sonnet-5-5`, truyền `tool_choice` dạng `{"type": "any"}` hoặc `{"type": "tool", "name": "..."}` sẽ bị API từ chối bằng lỗi HTTP 400; hãy để `tool_choice` mặc định (`auto`) cùng `strict: true`.
- Programmatic tool calling (đề cập ở bài `W2-C08`) không hỗ trợ các công cụ bật `strict: true`.
- Demo trong bài giảng dùng `claude-haiku-4-5` và cú pháp Python 3.10+ (`str | None`); ví dụ trên dùng `claude-opus-5-5` và `Optional[str]` để tương thích rộng hơn.

## Tự kiểm tra

1. Ngoài `"strict": true` ở cấp ngoài cùng của tool definition, thiết lập nào bắt buộc phải có trên mọi đối tượng trong `input_schema`?
   - A. `"strict": true` lặp lại bên trong từng property
   - B. `"additionalProperties": false`
   - C. `"minLength": 1`
   - D. `"tool_choice": {"type": "any"}`
2. Điều gì xảy ra nếu bạn gửi `tool_choice={"type": "any"}` tới `claude-opus-5-5`?
   - A. Claude bắt buộc gọi đúng một công cụ hợp lệ theo schema
   - B. API tự chuyển về `auto` kèm cảnh báo
   - C. API trả về lỗi HTTP 400
   - D. `strict: true` tự động bị tắt
3. Tại sao nên sinh `input_schema` từ Pydantic hoặc Zod thay vì viết tay JSON Schema?
   - A. Để tránh lệch quy tắc giữa schema gửi cho Claude và validator kiểm tra ở backend
   - B. Vì Messages API chỉ chấp nhận đối tượng Pydantic
   - C. Để API hỗ trợ thêm `minimum` và `maxLength` trong strict mode
   - D. Để bỏ qua hoàn toàn bước kiểm tra dữ liệu phía backend

<details>
<summary>Đáp án</summary>

1. B: Strict tool use yêu cầu đặt `"additionalProperties": false` trên mọi object trong `input_schema` để chặn trường ngoài khai báo.
2. C: Theo tài liệu API hiện hành, `claude-opus-5-5` và `claude-sonnet-5-5` không hỗ trợ ép gọi tool (`any`/`tool`) và sẽ trả lỗi HTTP 400.
3. A: Sinh schema từ một nguồn duy nhất giúp quy tắc định dạng đồng bộ giữa mô hình và backend, đồng thời vẫn nên chạy `model_validate` cho các ràng buộc biên.

</details>

## Nguồn

- [Strict tool use: Stop rejecting your own calls](https://academy.claude.com/courses/tool-use-with-the-messages-api/strict-tool-use)
- [Strict tool use — Anthropic Docs](https://platform.claude.com/docs/en/agents-and-tools/tool-use/strict-tool-use)
- [Define tools — Anthropic Docs](https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools)

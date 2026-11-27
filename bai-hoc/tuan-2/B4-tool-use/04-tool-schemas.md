# W2-B4-04 · Khai báo schema cho công cụ (tool schemas)

> **Khoá:** Building with the Claude API · **Bài gốc:** Tool schemas ([link](https://academy.claude.com/courses/building-with-the-claude-api/tool-schemas)) · **Đọc:** ~4 phút

## Bạn sẽ học được gì

- Viết đầy đủ 3 trường cốt lõi (`name`, `description`, `input_schema`) cho một client tool trong Messages API.
- Soạn `description` đủ rõ ràng để Claude chọn đúng công cụ và truyền đúng tham số.
- Dùng `ToolParam` của Anthropic SDK để tăng độ an toàn kiểu dữ liệu khi khai báo schema trong Python.

## Nội dung chính

### Cấu trúc một định nghĩa công cụ

Claude không đọc trực tiếp mã nguồn Python của bạn. Để model biết công cụ nào đang có và nhận tham số gì, bạn mô tả nó bằng một đối tượng theo chuẩn JSON Schema rồi truyền qua tham số `tools`. Một định nghĩa client tool cơ bản gồm 3 trường chính:

| Trường | Vai trò | Lưu ý kỹ thuật |
|---|---|---|
| `name` | Định danh công cụ | Phải khớp biểu thức `^[a-zA-Z0-9_-]{1,128}$` |
| `description` | Giải thích mục đích, ngữ cảnh dùng và dữ liệu trả về | Yếu tố quyết định độ chính xác khi chọn tool |
| `input_schema` | JSON Schema mô tả tham số đầu vào | Gồm `type: "object"`, `properties` và danh sách `required` |

Ngoài 3 trường bắt buộc trên, API hiện hành còn hỗ trợ các thuộc tính tuỳ chọn như `strict`, `input_examples` hay `cache_control`.

### Viết description hiệu quả

Trong tool use (gọi công cụ), `description` chính là tài liệu hướng dẫn mà Claude đọc trước khi quyết định gọi hàm. Một mô tả tốt nên dài khoảng 3–4 câu và trả lời đủ:

- Công cụ thực hiện việc gì và trả về định dạng dữ liệu nào.
- Khi nào Claude nên gọi công cụ này (và phân biệt nếu có công cụ gần giống).
- Ý nghĩa, định dạng mong đợi cùng ví dụ cho từng tham số bên trong `properties`.

Thay vì tự gõ JSON Schema thủ công dễ sót ngoặc, bạn có thể đưa mã hàm Python kèm tài liệu công cụ của Anthropic cho Claude tạo sẵn khung schema, sau đó kiểm tra lại `required` và kiểu dữ liệu.

### Quy ước tổ chức và an toàn kiểu trong Python

Khi dự án có nhiều công cụ, nên đặt tên biến theo cặp `ten_ham` và `ten_ham_schema` để dễ đối chiếu và bảo trì. Với Python, bạn có thể bọc từ điển schema bằng kiểu `ToolParam` nhập từ `anthropic.types` để công cụ kiểm tra kiểu tĩnh (như mypy, pyright) phát hiện sớm lỗi sai tên trường trước khi chạy.

## Ví dụ code

```python
from datetime import datetime
from anthropic.types import ToolParam


def get_current_datetime(date_format: str = "%Y-%m-%d %H:%M:%S") -> str:
    if not date_format:
        raise ValueError("date_format không được để trống")
    return datetime.now().strftime(date_format)


# Dùng ToolParam để kiểm tra kiểu tĩnh; đặt tên theo cặp <hàm>_schema
get_current_datetime_schema: ToolParam = {
    "name": "get_current_datetime",
    "description": (
        "Trả về ngày giờ hiện tại của hệ thống dưới dạng chuỗi theo định dạng strftime. "
        "Dùng công cụ này bất cứ khi nào người dùng hỏi thời gian hiện tại hoặc cần "
        "mốc thời gian gốc để tính lịch hẹn, lời nhắc."
    ),
    "input_schema": {
        "type": "object",
        "properties": {
            "date_format": {
                "type": "string",
                "description": (
                    "Chuỗi định dạng strftime của Python, ví dụ '%Y-%m-%d %H:%M:%S' "
                    "hoặc '%H:%M'. Bỏ trống để dùng định dạng mặc định."
                ),
            }
        },
        "required": [],
        "additionalProperties": False,
    },
    # Bật strict để API đảm bảo tham số Claude sinh ra tuân thủ tuyệt đối schema
    "strict": True,
}
```

## Lưu ý

- Tên tham số trong `input_schema.properties` phải khớp chính xác với tên tham số hàm Python nếu bạn giải nén bằng `**tool_use.input`.
- Nếu bật `strict: true` trên định nghĩa tool (tính năng strict tool use hiện hành), `input_schema` bắt buộc đặt `"additionalProperties": false`.
- Tham số có giá trị mặc định trong Python như `date_format` không nên đưa vào danh sách `required`, để Claude có thể bỏ qua khi không cần tuỳ chỉnh.
- Schema càng dài thì càng tiêu tốn token (đơn vị văn bản model xử lý) đầu vào ở mỗi request; viết súc tích nhưng không bỏ sót định dạng quan trọng.

## Tự kiểm tra

1. Trong 3 thành phần của định nghĩa công cụ, trường nào ảnh hưởng mạnh nhất đến việc Claude chọn đúng thời điểm gọi tool?
   - A. `required`
   - B. `description`
   - C. `additionalProperties`
   - D. `type`
2. Quy tắc đặt tên trường `name` của client tool trong Claude API là gì?
   - A. Bất kỳ chuỗi tiếng Việt có dấu nào dưới 256 ký tự.
   - B. Chỉ gồm chữ cái Latin, chữ số, gạch dưới hoặc gạch ngang (`^[a-zA-Z0-9_-]{1,128}$`).
   - C. Bắt buộc có tiền tố `tool_`.
   - D. Phải trùng tuyệt đối với tên file Python chứa hàm.
3. Khi bật `"strict": true` trên một định nghĩa công cụ, bạn cần cấu hình thêm gì trong `input_schema`?
   - A. Bỏ trường `properties`.
   - B. Đặt `"additionalProperties": false`.
   - C. Đổi `type` từ `"object"` sang `"string"`.
   - D. Đưa mọi tham số vào `required` dù có giá trị mặc định.

<details>
<summary>Đáp án</summary>

1. B: Claude dựa chủ yếu vào `description` để hiểu công cụ làm gì và khi nào nên dùng.
2. B: Tài liệu chính thức yêu cầu `name` khớp regex `^[a-zA-Z0-9_-]{1,128}$`.
3. B: Strict tool use yêu cầu khai báo `"additionalProperties": false` trong `input_schema`.

</details>

## Nguồn

- [Tool schemas](https://academy.claude.com/courses/building-with-the-claude-api/tool-schemas)
- [Define tools](https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools)

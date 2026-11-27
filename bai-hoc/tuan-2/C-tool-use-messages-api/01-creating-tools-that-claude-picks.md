# W2-C01 · Thiết kế công cụ để Claude chọn đúng

> **Khoá:** Tool use with the Messages API · **Bài gốc:** Creating tools that Claude picks ([link](https://academy.claude.com/courses/tool-use-with-the-messages-api/creating-tools-that-claude-picks)) · **Đọc:** ~5 phút

## Bạn sẽ học được gì

- Viết đầy đủ bốn thành phần của một tool definition (định nghĩa công cụ), đặc biệt là `description` và `input_examples`.
- Gộp các công cụ chồng chéo thành một công cụ gọn gàng có tham số rõ ràng.
- Đo hiệu quả bằng eval (bộ câu hỏi kiểm thử có đáp án chuẩn) và sửa đúng phần gây lỗi.

## Nội dung chính

### Claude nhìn thấy gì từ công cụ

Claude không thấy mã nguồn hàm chạy ở backend mà chỉ thấy danh sách `tools` bạn gửi và `tool_result` trả về. Vì vậy, khi Claude chọn nhầm công cụ, gọi dư lượt hoặc truyền sai định dạng mã, hãy kiểm tra tool definition trước tiên. Một định nghĩa đầy đủ gồm bốn phần:

- **`name`**: tên định danh công cụ.
- **`description`**: mô tả bằng văn bản thường; đây là phần quyết định lớn nhất việc chọn công cụ.
- **`input_schema`**: JSON Schema khai báo `properties`, kiểu dữ liệu, mô tả từng tham số, `enum` và `required`.
- **`input_examples`** *(tuỳ chọn)*: mảng ví dụ đầu vào mẫu minh hoạ định dạng chuẩn; mọi mẫu phải hợp lệ theo `input_schema`.

### Mô tả chi tiết và gộp công cụ chồng chéo

Hãy viết `description` tối thiểu 3–4 câu, nêu rõ bốn ý: công cụ làm gì, khi nào nên và không nên dùng (chỉ rõ tên công cụ thay thế), ý nghĩa từng tham số cùng quy tắc chuẩn hoá, và dữ liệu nào công cụ không trả về.

Mô tả rõ vẫn khó hiệu quả nếu nhiều công cụ làm gần giống nhau. Trong ví dụ của khoá học, việc gộp bốn công cụ rời rạc lấy từng trường dự án thành một công cụ `lookup_project_status` có tham số `fields` dạng mảng `enum` (giảm từ 6 xuống 3 công cụ) đã giúp giảm nhầm lẫn rõ rệt.

### Đo bằng eval và sửa đúng chỗ

Dùng bộ eval cố định (tập câu hỏi kèm lời gọi công cụ chuẩn) để so sánh trước và sau khi sửa trên cùng mô hình — trong ví dụ của khoá học, điểm tăng từ 14/30 (47%) lên 26/30 (87%). Khi gặp lỗi, chỉ sửa đúng phần gây lỗi rồi chạy lại eval:

| Triệu chứng | Phần cần sửa | Cách xử lý |
|---|---|---|
| Chọn nhầm hoặc gọi thừa công cụ | `description` và tập `tools` | Nêu rõ phạm vi dùng/không dùng; gộp công cụ chồng chéo |
| Sai kiểu hoặc sai định dạng mã | `input_schema` và `input_examples` | Ghi quy tắc định dạng ở mô tả tham số; thêm `enum` và `input_examples` |
| Thiếu hoặc nhầm tên tham số | `input_schema` (`required`) | Rà lại tên trường gợi nhớ và mảng `required` |

## Ví dụ code

```python
import anthropic

client = anthropic.Anthropic()

# Công cụ đã gộp các thuộc tính dự án, kèm mô tả 4 ý và input_examples
tools = [
    {
        "name": "lookup_project_status",
        "description": (
            "Tra cứu thông tin hiện tại của một dự án gồm giai đoạn, trạng thái, "
            "người phụ trách và số giờ thực hiện. Chỉ dùng khi hỏi về một dự án cụ thể; "
            "nếu người dùng chỉ nêu 4 số cuối, chuẩn hoá sang MEG-YYYY-NNNN trước khi gọi. "
            "Truyền fields để chỉ lấy trường cần thiết. Không dùng cho giấy phép hay hoá đơn; "
            "hãy dùng get_permit_status hoặc get_billing_summary."
        ),
        "input_schema": {
            "type": "object",
            "properties": {
                "project_id": {
                    "type": "string",
                    "description": "Mã dự án dạng MEG-YYYY-NNNN, ví dụ MEG-2026-0142.",
                },
                "fields": {
                    "type": "array",
                    "items": {
                        "type": "string",
                        "enum": ["phase", "status", "lead", "hours", "deadline"],
                    },
                    "description": "Các trường cần lấy; bỏ trống để lấy toàn bộ.",
                },
            },
            "required": ["project_id"],
        },
        # Mọi mẫu phải khớp input_schema, nếu không API trả lỗi 400
        "input_examples": [
            {"project_id": "MEG-2026-0142", "fields": ["phase", "status"]},
            {"project_id": "MEG-2025-0417"},
        ],
    }
]

response = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=1024,
    tools=tools,
    messages=[{"role": "user", "content": "Xem tiến độ dự án MEG-2026-0142."}],
)
```

## Lưu ý

- Mỗi mục trong `input_examples` phải khớp hoàn toàn với `input_schema`, nếu không API trả lỗi HTTP 400.
- `input_examples` chỉ hỗ trợ định dạng phức tạp, không thay thế cho `description` rõ ràng.
- Demo khoá học quay trên `claude-sonnet-5`; theo API hiện hành hãy dùng `claude-opus-5-5` hoặc `claude-sonnet-5-5` và tự chạy lại eval vì kết quả có thể khác theo đời mô hình.

## Tự kiểm tra

1. Khi Claude gọi sai công cụ dù hàm backend đúng, bạn cần kiểm tra gì trước?
   - A. Tăng `max_tokens`
   - B. Kiểm tra `description` và mức độ chồng chéo giữa các công cụ
   - C. Đổi tên hàm Python trùng tên công cụ
   - D. Dán mã nguồn backend vào system prompt
2. Điều gì xảy ra nếu một mục trong `input_examples` vi phạm `input_schema`?
   - A. Claude tự bỏ qua mục sai
   - B. SDK tự ép kiểu dữ liệu
   - C. API trả về lỗi HTTP 400
   - D. Request vẫn chạy nhưng tắt mọi ví dụ
3. Có 4 công cụ rời rạc lấy từng trường của cùng một dự án khiến Claude hay gọi nhầm. Nên sửa thế nào?
   - A. Gộp thành một công cụ có tham số `fields` (`enum`) để chọn trường
   - B. Tách thêm nhiều công cụ nhỏ hơn
   - C. Xoá hết `description` để giảm token
   - D. Gộp tất cả nghiệp vụ toàn hệ thống vào đúng một công cụ

<details>
<summary>Đáp án</summary>

1. B: Claude chỉ thấy tool definition, nên lỗi chọn công cụ xuất phát từ mô tả mơ hồ hoặc công cụ chồng chéo.
2. C: Mọi mẫu trong `input_examples` bắt buộc hợp lệ theo `input_schema`, nếu không API trả lỗi 400.
3. A: Gộp các công cụ chồng chéo bằng tham số `fields` giúp giảm nhầm lẫn mà vẫn giữ ranh giới giữa các miền khác nhau.

</details>

## Nguồn

- [Creating tools that Claude picks](https://academy.claude.com/courses/tool-use-with-the-messages-api/creating-tools-that-claude-picks)
- [Define tools — Anthropic Docs](https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools)

# W2-B4-03 · Viết hàm công cụ (tool functions)

> **Khoá:** Building with the Claude API · **Bài gốc:** Tool functions ([link](https://academy.claude.com/courses/building-with-the-claude-api/tool-functions)) · **Đọc:** ~3 phút

## Bạn sẽ học được gì

- Hiểu bản chất tool function (hàm công cụ) là hàm Python thuần tách biệt khỏi lớp gọi API.
- Áp dụng 3 nguyên tắc viết tool function dễ dùng và dễ tự phục hồi cho Claude.
- Xây dựng hàm `get_current_datetime` có kiểm tra đầu vào và thông báo lỗi rõ ràng.

## Nội dung chính

### Tool function là gì

Tool function (hàm công cụ) là một hàm thông thường trong mã ứng dụng của bạn, dùng để thực hiện logic nghiệp vụ như lấy thời gian, tra cứu dữ liệu hay gọi dịch vụ ngoài. Bên trong hàm **không cần chứa mã đặc thù của Anthropic SDK**. Khi dùng tool use (gọi công cụ), Claude chỉ gửi về tên hàm và tham số; phần điều phối trong ứng dụng của bạn sẽ gọi hàm Python này rồi trả kết quả lại qua `tool_result` (kết quả công cụ).

Nhờ tách biệt như vậy, bạn dễ viết unit test cho từng hàm độc lập trước khi gắn vào Messages API.

### Ba nguyên tắc viết tool function

Thiết kế hàm tốt giúp Claude gọi đúng hơn và tự sửa sai khi gặp đầu vào chưa chuẩn:

- **Đặt tên hàm và tham số rõ nghĩa:** Tên như `get_current_datetime` và tham số `date_format` thể hiện ngay mục đích, đồng bộ với schema khai báo ở bước sau.
- **Kiểm tra đầu vào chặt chẽ (validate inputs):** Kiểm tra giá trị rỗng, ngoài phạm vi hoặc sai kiểu ngay đầu hàm và ném lỗi sớm, thay vì để hàm trả kết quả sai âm thầm.
- **Thông báo lỗi có ích cho model:** Khi lỗi được gửi ngược về trong `tool_result`, Claude sẽ đọc nội dung lỗi. Một thông báo cụ thể như *"date_format không được để trống"* giúp model hiểu sai ở đâu và có thể tự gọi lại hàm với tham số đúng.

### Xây dựng công cụ đầu tiên

Trong dự án đặt lời nhắc, công cụ đầu tiên là lấy ngày giờ hiện tại theo định dạng `strftime` của Python. Hàm nhận tham số `date_format` có giá trị mặc định để linh hoạt: Claude có thể yêu cầu đầy đủ ngày giờ hoặc chỉ lấy giờ và phút. Nếu `date_format` rỗng, hàm ném `ValueError` với thông điệp rõ ràng.

## Ví dụ code

```python
from datetime import datetime


def get_current_datetime(date_format: str = "%Y-%m-%d %H:%M:%S") -> str:
    """Trả về ngày giờ hiện tại theo định dạng strftime của Python."""
    # Kiểm tra đầu vào sớm để trả thông báo lỗi rõ ràng nếu Claude truyền chuỗi rỗng
    if not date_format or not date_format.strip():
        raise ValueError("date_format không được để trống, ví dụ: '%Y-%m-%d %H:%M:%S'")

    return datetime.now().strftime(date_format)


def run_datetime_tool(params: dict) -> tuple[str, bool]:
    """Chạy tool an toàn, trả về (nội dung, is_error) để đóng gói tool_result."""
    try:
        result = get_current_datetime(**params)
        return result, False
    except (ValueError, TypeError) as err:
        # Thông báo lỗi chi tiết giúp Claude tự chỉnh tham số và thử lại
        return f"Lỗi tham số: {err}", True
```

## Lưu ý

- Đừng để tool function nuốt lỗi và trả về chuỗi rỗng; hãy ném ngoại lệ hoặc trả thông báo lỗi cụ thể để lớp gọi API đánh dấu `is_error: true`.
- Tránh trả về stack trace dài chứa đường dẫn nội bộ hay thông tin nhạy cảm; chỉ gửi thông điệp ngắn gọn giúp Claude biết cách khắc phục.
- Sau khi viết hàm xong, Claude vẫn chưa thấy hàm này cho đến khi bạn khai báo JSON schema tương ứng trong tham số `tools`.

## Tự kiểm tra

1. Vì sao tool function nên có thông báo lỗi chi tiết thay vì chỉ trả `"Error"`?
   - A. Messages API từ chối mọi chuỗi lỗi ngắn hơn 20 ký tự.
   - B. Claude đọc được nội dung lỗi trong `tool_result` và có thể tự điều chỉnh tham số để thử gọi lại.
   - C. Python không cho phép ném `ValueError` với chuỗi ngắn.
   - D. Thông báo dài giúp giảm số token (đơn vị văn bản model xử lý) đầu vào.
2. Đặc điểm nào đúng về cấu trúc của một tool function?
   - A. Bắt buộc phải khởi tạo `anthropic.Anthropic()` bên trong hàm.
   - B. Là hàm nghiệp vụ thông thường, có thể kiểm thử độc lập với Claude API.
   - C. Chỉ được nhận đúng một tham số kiểu chuỗi.
   - D. Chạy trực tiếp trên máy chủ của Anthropic.
3. Điều gì xảy ra nếu bạn đã viết xong hàm `get_current_datetime` nhưng chưa khai báo trong `tools`?
   - A. SDK tự quét toàn bộ file Python và đăng ký hàm.
   - B. Claude không biết công cụ này tồn tại và không thể gọi nó.
   - C. Claude vẫn gọi được nhờ đọc tên hàm từ lịch sử git.
   - D. API trả lỗi 500 ngay khi khởi tạo client.

<details>
<summary>Đáp án</summary>

1. B: Thông điệp lỗi rõ nguyên nhân giúp Claude hiểu vấn đề và tự sửa tham số ở lượt gọi tiếp theo.
2. B: Tool function chỉ chứa logic thuần của ứng dụng, tách khỏi lớp gọi API để dễ bảo trì và test.
3. B: Claude chỉ nhìn thấy các công cụ được mô tả trong tham số `tools` của request.

</details>

## Nguồn

- [Tool functions](https://academy.claude.com/courses/building-with-the-claude-api/tool-functions)
- [Define tools](https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools)

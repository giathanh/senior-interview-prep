# W2-B4-09 · Kết hợp nhiều công cụ trong cùng một trợ lý

> **Khoá:** Building with the Claude API · **Bài gốc:** Using multiple tools ([link](https://academy.claude.com/courses/building-with-the-claude-api/using-multiple-tools)) · **Đọc:** ~3 phút

## Bạn sẽ học được gì

- Áp dụng quy trình 4 bước dạng mô-đun để tích hợp thêm công cụ mới vào vòng lặp có sẵn.
- Tổ chức danh sách `tools` và bộ định tuyến `run_tool` cho dự án 3 công cụ đặt lời nhắc.
- Theo dõi cách Claude tự quyết định chọn đúng tập con công cụ và thứ tự gọi theo ngữ cảnh yêu cầu.

## Nội dung chính

### Quy trình 4 bước mở rộng công cụ

Khi hạ tầng vòng lặp (`run_conversation`, `run_tools`, `run_tool`) đã hoàn chỉnh ở bài trước, việc bổ sung công cụ mới không cần sửa luồng điều khiển cốt lõi. Bạn chỉ lặp lại 4 bước chuẩn:

1. **Viết tool function (hàm công cụ):** Cài đặt logic Python kèm kiểm tra đầu vào.
2. **Viết JSON schema:** Khai báo `name`, `description` rõ ràng và `input_schema` tương ứng.
3. **Đăng ký vào danh sách `tools`:** Truyền toàn bộ schema khả dụng vào mỗi request gửi Messages API.
4. **Cập nhật bộ định tuyến `run_tool`:** Ánh xạ tên công cụ sang hàm thực thi (dùng nhánh `elif` hoặc bảng ánh xạ `dict` để gọn hơn khi có nhiều công cụ).

### Phối hợp 3 công cụ trong dự án đặt lời nhắc

Dự án hoàn chỉnh cung cấp đồng thời 3 client tool (công cụ phía client) cho Claude:

| Tên công cụ | Chức năng | Khi nào Claude chọn |
|---|---|---|
| `get_current_datetime` | Trả về ngày giờ hiện tại | Khi yêu cầu phụ thuộc mốc *"hôm nay"* hoặc *"bây giờ"* |
| `add_duration_to_datetime` | Cộng khoảng thời gian vào một mốc cụ thể | Khi cần tính ngày đích sau N ngày/giờ |
| `set_reminder` | Lưu nội dung và thời điểm nhắc nhở | Khi đã xác định xong mốc thời gian chính xác |

Điểm đáng chú ý là Claude **tự chọn đúng công cụ cần thiết** tùy câu hỏi. Với yêu cầu *"Đặt lời nhắc lịch khám bác sĩ sau 177 ngày kể từ 01/01/2050"*, mốc gốc đã cho sẵn nên Claude bỏ qua `get_current_datetime`, gọi `add_duration_to_datetime` để tính ra ngày `27/06/2050`, nhận `tool_result` (kết quả công cụ) rồi mới gọi `set_reminder`. Ngược lại, nếu người dùng nói *"nhắc tôi sau 10 ngày nữa"*, model sẽ tự động nối chuỗi cả 3 công cụ.

### Luồng tin nhắn trong lịch sử hội thoại

Sau một yêu cầu nhiều công cụ, mảng `messages` lưu đủ chuỗi: `user` ban đầu → `assistant` (`text` và `tool_use` 1) → `user` (`tool_result` 1) → `assistant` (`tool_use` 2) → `user` (`tool_result` 2) → `assistant` (câu trả lời cuối). Giữ nguyên mọi `content block` giúp Claude bám sát ngữ cảnh qua các lượt.

## Ví dụ code

```python
from datetime import datetime, timedelta
import anthropic

client = anthropic.Anthropic()


def get_current_datetime(date_format: str = "%Y-%m-%d %H:%M:%S") -> str:
    return datetime.now().strftime(date_format)


def add_duration_to_datetime(datetime_str: str, duration: int, unit: str = "days") -> str:
    """Cộng khoảng thời gian vào chuỗi ngày giờ chuẩn YYYY-MM-DD HH:MM:SS."""
    base = datetime.strptime(datetime_str, "%Y-%m-%d %H:%M:%S")
    delta_map = {
        "days": timedelta(days=duration),
        "hours": timedelta(hours=duration),
        "minutes": timedelta(minutes=duration),
    }
    if unit not in delta_map:
        raise ValueError("unit phải là 'days', 'hours' hoặc 'minutes'")
    return (base + delta_map[unit]).strftime("%Y-%m-%d %H:%M:%S")


def set_reminder(content: str, timestamp: str) -> dict:
    """Giả lập lưu lời nhắc vào hệ thống."""
    return {"status": "saved", "content": content, "timestamp": timestamp}


# Dùng dict ánh xạ thay cho chuỗi if/elif dài khi số lượng công cụ tăng lên
TOOL_HANDLERS = {
    "get_current_datetime": get_current_datetime,
    "add_duration_to_datetime": add_duration_to_datetime,
    "set_reminder": set_reminder,
}


def run_tool(tool_name: str, tool_input: dict):
    handler = TOOL_HANDLERS.get(tool_name)
    if handler is None:
        raise ValueError(f"Không tìm thấy công cụ: {tool_name}")
    return handler(**tool_input)
```

## Lưu ý

- Khi cung cấp nhiều công cụ cùng lúc, `description` của từng công cụ phải phân biệt rạch ròi phạm vi trách nhiệm để Claude không gọi nhầm công cụ gần nghĩa.
- Đừng nhồi hàng chục công cụ không liên quan vào danh sách `tools` vì mỗi định nghĩa đều tiêu tốn token (đơn vị văn bản model xử lý) đầu vào và làm giảm độ chính xác khi chọn tool.
- Nếu hai yêu cầu công cụ không phụ thuộc dữ liệu của nhau, Claude có thể sinh gọi tool song song trong cùng một lượt `assistant`; hàm `run_tools` duyệt toàn bộ khối `tool_use` sẽ xử lý trường hợp này tự động.

## Tự kiểm tra

1. Với yêu cầu *"Đặt lời nhắc họp sau 30 ngày kể từ ngày 01/03/2050"*, Claude thường cần gọi những công cụ nào?
   - A. Chỉ `get_current_datetime`.
   - B. `add_duration_to_datetime` rồi đến `set_reminder`.
   - C. Bắt buộc gọi `get_current_datetime` trước dù mốc gốc đã cho rõ.
   - D. Chỉ `set_reminder` vì model tự cộng nhẩm 30 ngày.
2. Khi đã có vòng lặp hội thoại chuẩn, cần làm gì để thêm công cụ thứ tư vào ứng dụng?
   - A. Viết lại vòng lặp `run_conversation` riêng cho công cụ thứ tư.
   - B. Viết hàm và schema, thêm schema vào danh sách `tools`, đăng ký vào `run_tool`.
   - C. Tạo một đối tượng `anthropic.Anthropic()` mới cho mỗi công cụ.
   - D. Tắt chức năng đa lượt vì API chỉ cho tối đa 3 công cụ.
3. Rủi ro chính khi truyền quá nhiều công cụ có mô tả chồng chéo vào tham số `tools` là gì?
   - A. API luôn từ chối nếu có hơn 3 công cụ.
   - B. Tốn thêm token đầu vào và làm Claude dễ chọn sai công cụ.
   - C. Không thể dùng `tool_result` trong hội thoại nhiều lượt.
   - D. Model sẽ bỏ qua toàn bộ danh sách `tools`.

<details>
<summary>Đáp án</summary>

1. B: Mốc gốc đã có sẵn nên model chỉ cần cộng 30 ngày bằng `add_duration_to_datetime` rồi lưu qua `set_reminder`.
2. B: Kiến trúc mô-đun cho phép gắn thêm công cụ mới qua 4 bước mà không sửa vòng lặp chính.
3. B: Định nghĩa tool chiếm token trong context window (cửa sổ ngữ cảnh), và mô tả trùng lặp gây nhầm lẫn khi lựa chọn.

</details>

## Nguồn

- [Using multiple tools](https://academy.claude.com/courses/building-with-the-claude-api/using-multiple-tools)
- [Parallel tool use](https://platform.claude.com/docs/en/agents-and-tools/tool-use/parallel-tool-use)

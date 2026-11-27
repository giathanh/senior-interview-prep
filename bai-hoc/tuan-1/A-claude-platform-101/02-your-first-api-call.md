# W1-A02 · Gọi API lần đầu tiên

> **Khoá:** Claude Platform 101 · **Bài gốc:** Your first API call ([link](https://academy.claude.com/courses/claude-platform-101)) · **Đọc:** ~5 phút

## Bạn sẽ học được gì

- Thiết lập xác thực an toàn bằng Anthropic CLI hoặc biến môi trường `ANTHROPIC_API_KEY`.
- Gửi request đầu tiên tới Messages API bằng Python SDK `anthropic`.
- Đọc đúng các trường quan trọng trong phản hồi: `content`, `stop_reason` và `usage`.

## Nội dung chính

### Chuẩn bị môi trường và xác thực

Trước khi gọi **Messages API** (`POST https://api.anthropic.com/v1/messages`), bạn cần cài đặt SDK chính thức (`pip install anthropic`) và cấp quyền truy cập cho client theo một trong hai cách:

- **Anthropic CLI (phù hợp môi trường dev cục bộ):** cài công cụ `ant` và chạy `ant auth login`. SDK tự nhận thông tin đăng nhập mà không cần lưu khoá tĩnh trên máy.
- **API key (phù hợp server và CI/CD):** tạo khoá trên Claude Console rồi đặt vào biến môi trường `ANTHROPIC_API_KEY`. Khi khởi tạo `anthropic.Anthropic()`, SDK mặc định tự đọc biến này.

Nếu gọi trực tiếp qua HTTP (ví dụ cURL), bạn cần tự đính kèm header `anthropic-version` (phiên bản hiện hành `2026-10-21`) và header xác thực (`x-api-key` hoặc `Authorization: Bearer ...`). Dùng SDK giúp bạn bỏ qua thao tác thủ công này.

### Cấu trúc request tối thiểu

Một request hợp lệ gửi đến Messages API bắt buộc phải có ba tham số:

- `model`: định danh model muốn gọi, ví dụ `claude-opus-5-5`.
- `max_tokens`: số **token** (đơn vị văn bản model xử lý và tính phí) tối đa cho phần đầu ra. Đây là tham số bắt buộc, không có giá trị mặc định.
- `messages`: danh sách lượt hội thoại theo thứ tự, mỗi phần tử gồm `role` (`"user"` hoặc `"assistant"`) và `content` chứa **prompt** (nội dung gửi cho model).

### Đọc cấu trúc phản hồi

Phản hồi trả về là đối tượng `Message` với ba trường bạn cần kiểm tra thường xuyên:

- `content`: mảng các **content block** (một phần của tin nhắn: `text`, `thinking`, `tool_use`…). Bạn nên duyệt vòng lặp và lọc theo `block.type == "text"` thay vì giả định `content[0]` luôn là văn bản.
- `stop_reason` (lý do dừng): cho biết vì sao model dừng sinh. Giá trị `"end_turn"` nghĩa là model đã trả lời xong; `"max_tokens"` nghĩa là phản hồi bị cắt ngang do chạm giới hạn bạn đặt.
- `usage`: chứa `input_tokens` và `output_tokens`, giúp bạn đo lường lượng token tiêu thụ và ước tính chi phí của từng lượt gọi.

## Ví dụ code

```python
import anthropic

# Khởi tạo client; SDK tự đọc ANTHROPIC_API_KEY hoặc thông tin từ `ant auth login`
client = anthropic.Anthropic()

message = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=1024,  # Tham số bắt buộc, giới hạn độ dài đầu ra
    messages=[
        {
            "role": "user",
            "content": "Tóm tắt lợi ích của việc dùng REST API trong 3 ý ngắn.",
        }
    ],
)

# Duyệt từng content block vì model có thể trả về block thinking trước block text
for block in message.content:
    if block.type == "text":
        print(block.text)

# Kiểm tra lý do dừng và lượng token đã dùng
print("Stop reason:", message.stop_reason)
print(
    f"Tokens: in={message.usage.input_tokens}, out={message.usage.output_tokens}"
)
```

## Lưu ý

- Trên `claude-opus-5-5`, **thinking** (suy nghĩ trước khi trả lời) luôn bật theo mặc định, nên mảng `message.content` có thể chứa block `thinking` đứng trước block `text`. Đừng viết `message.content[0].text` mà không kiểm tra `block.type`.
- Các model thế hệ mới không còn nhận tham số sampling như `temperature`, `top_p`, `top_k`; truyền các tham số này sẽ gây lỗi `400`.
- Nếu `stop_reason` là `"max_tokens"`, câu trả lời có thể chưa hoàn chỉnh; hãy tăng `max_tokens` hoặc điều chỉnh prompt cho ngắn gọn hơn.

## Tự kiểm tra

1. Ba tham số nào là bắt buộc trong mỗi request gửi tới Messages API?
   - A. `model`, `prompt`, `temperature`
   - B. `model`, `max_tokens`, `messages`
   - C. `model`, `system`, `messages`
   - D. `api_key`, `max_tokens`, `input`
2. Vì sao bạn không nên truy cập trực tiếp `message.content[0].text` khi dùng `claude-opus-5-5`?
   - A. Vì `message.content` là chuỗi ký tự chứ không phải mảng.
   - B. Vì SDK Python không hỗ trợ truy cập theo chỉ số mảng.
   - C. Vì mảng `content` có thể chứa nhiều loại content block khác (như `thinking` hoặc `tool_use`) trước block `text`.
   - D. Vì câu trả lời luôn nằm ở phần tử cuối cùng sau `usage`.
3. Khi phản hồi trả về `stop_reason == "max_tokens"`, điều đó có nghĩa là gì?
   - A. Model đã trả lời đầy đủ và tự kết thúc lượt.
   - B. Request bị từ chối do vượt quá giới hạn tốc độ.
   - C. Model ngừng sinh vì chạm ngưỡng `max_tokens` bạn cấu hình, nội dung có thể bị cắt dở.
   - D. Model yêu cầu ứng dụng thực thi một công cụ.

<details>
<summary>Đáp án</summary>

1. B: Messages API luôn yêu cầu tối thiểu `model`, `max_tokens` và mảng `messages`.
2. C: `content` là danh sách content block đa kiểu, nên cần lọc `block.type == "text"` để đọc văn bản an toàn.
3. C: `"max_tokens"` báo hiệu phần sinh văn bản dừng do chạm trần token đầu ra thay vì kết thúc tự nhiên.

</details>

## Nguồn

- [Claude Platform 101 · Your first API call](https://academy.claude.com/courses/claude-platform-101)
- [Get started with Claude](https://platform.claude.com/docs/en/get-started)
- Viết dựa trên tài liệu chính thức, không xem được nội dung bài giảng.

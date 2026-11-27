# W1-B1-03 · Gửi một request tới Messages API

> **Khoá:** Building with the Claude API · **Bài gốc:** Making a request ([link](https://academy.claude.com/courses/building-with-the-claude-api)) · **Bài chính:** [W1-A02](../A-claude-platform-101/02-your-first-api-call.md)

## Phần bổ sung

Cấu trúc request tối thiểu (`model`, `max_tokens`, `messages`) và cách đọc `content`, `stop_reason`, `usage` đã được trình bày ở bài [W1-A02](../A-claude-platform-101/02-your-first-api-call.md). Dưới đây là vài chi tiết thực hành bổ sung khi dùng Messages API:

- **Hai dạng của `content` đầu vào:** Trong mỗi phần tử của `messages`, trường `content` có thể là chuỗi văn bản ngắn gọn (shorthand) hoặc mảng các content block (một phần của tin nhắn) khi bạn cần gửi kèm ảnh, PDF hay `tool_result` (kết quả công cụ).
- **Trường `id` và `stop_details` trong phản hồi:** Mỗi đối tượng `Message` trả về đều có `id` duy nhất (dạng `msg_...`) dùng để tra cứu log. Khi `stop_reason` (lý do dừng) là `"refusal"`, phản hồi kèm thêm đối tượng `stop_details` cho biết nhóm chính sách nào đã kích hoạt việc từ chối.
- **Đồng bộ và bất đồng bộ:** Python SDK hỗ trợ cả `anthropic.Anthropic()` (đồng bộ) lẫn `anthropic.AsyncAnthropic()` (bất đồng bộ với `asyncio`) với cùng bộ tham số request.

## Nguồn

- [Building with the Claude API · Making a request](https://academy.claude.com/courses/building-with-the-claude-api)
- [Using the Messages API](https://platform.claude.com/docs/en/build-with-claude/working-with-messages)
- Viết dựa trên tài liệu chính thức, không xem được nội dung bài giảng.

# W2-C04 · Streaming lời gọi công cụ để giao diện không bị đơ

> **Khoá:** Tool use with the Messages API · **Bài gốc:** Streaming tool calls: No more frozen spinners ([link](https://academy.claude.com/courses/tool-use-with-the-messages-api/streaming-tool-calls)) · **Bài chính:** [W2-B4-10](../B4-tool-use/10-fine-grained-tool-calling.md)

## Phần bổ sung

Khác với bài chính tập trung vào `eager_input_streaming`, bài này đi vào góc độ trải nghiệm giao diện khi tích hợp streaming vào vòng lặp công cụ chuẩn:

- **Cập nhật trạng thái ngay khi mở khối:** Khi đổi `client.messages.create(...)` sang `client.messages.stream(...)`, sự kiện `content_block_start` gửi tên công cụ (`name`) ngay đầu tiên với `input: {}`, trước khi các mảnh `input_json_delta` đến. Ứng dụng chỉ cần ánh xạ tên công cụ sang thông báo thân thiện (như *"Đang tra cứu dự án..."*) để thay thế vòng xoay chờ tĩnh.
- **Giữ nguyên phần còn lại của vòng lặp:** Kết thúc stream, gọi `stream.get_final_message()` để nhận đối tượng `Message` hoàn chỉnh giống `create(...)`, không phải viết lại logic xử lý `tool_use` hay `messages`.
- **Tự kiểm tra đầu vào:** Dù dùng streaming chuẩn hay bật `eager_input_streaming`, vẫn cần kiểm tra hợp lệ `input` trước khi chạy công cụ (đặc biệt khi ghép mảnh `partial_json` thủ công hoặc phản hồi bị cắt bởi `max_tokens`), đồng thời giữ nguyên các khối `thinking` khi nối lịch sử hội thoại.

## Nguồn

- [Streaming tool calls: No more frozen spinners](https://academy.claude.com/courses/tool-use-with-the-messages-api/streaming-tool-calls)
- [Streaming Messages — Anthropic Docs](https://platform.claude.com/docs/en/build-with-claude/streaming)

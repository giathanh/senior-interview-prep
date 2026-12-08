# W2-C06 · Tìm kiếm web giới hạn theo tên miền tin cậy

> **Khoá:** Tool use with the Messages API · **Bài gốc:** Web search: Answers from the sites you trust ([link](https://academy.claude.com/courses/tool-use-with-the-messages-api/web-search)) · **Bài chính:** [W2-B4-12](../B4-tool-use/12-the-web-search-tool.md)

## Phần bổ sung

Bài này sử dụng đúng phiên bản `web_search_20260209` có dynamic filtering như bài chính, đồng thời nhấn mạnh ba điểm thực hành khi đối chiếu thông tin đòi hỏi độ tin cậy cao (như tiêu chuẩn kỹ thuật hoặc quy định pháp lý):

- **Quy tắc khai báo `allowed_domains`:** Để loại bỏ diễn đàn và trang bán lại không chính thống, liệt kê các tên miền tin cậy ở dạng tên miền trần **không kèm `https://`** (ví dụ `["csagroup.org", "canada.ca"]`). Mọi tên miền con (subdomain) của các tên miền này đều được tự động bao gồm.
- **Ghép toàn bộ câu trả lời và trích nguồn:** Câu trả lời có thể bị ngắt thành nhiều khối `text` xen kẽ các bước tìm kiếm, nên bạn cần nối tất cả khối `text` lại; đồng thời đọc các khối `web_search_tool_result` để lấy danh sách `title` và `url` làm bằng chứng kiểm chứng.
- **Chi phí và nền tảng:** Mỗi lượt tìm kiếm web được tính phí riêng ngoài phí token (phần chạy mã của dynamic filtering không tính thêm phí), và không phải nền tảng đám mây nào cũng hỗ trợ bản có dynamic filtering.

## Nguồn

- [Web search: Answers from the sites you trust](https://academy.claude.com/courses/tool-use-with-the-messages-api/web-search)
- [Web search tool — Anthropic Docs](https://platform.claude.com/docs/en/agents-and-tools/tool-use/web-search-tool)

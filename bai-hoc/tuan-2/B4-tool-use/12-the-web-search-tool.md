# W2-B4-12 · Công cụ tìm kiếm web (web search tool)

> **Khoá:** Building with the Claude API · **Bài gốc:** The web search tool ([link](https://academy.claude.com/courses/building-with-the-claude-api/the-web-search-tool)) · **Đọc:** ~4 phút

## Bạn sẽ học được gì

- Hiểu cách web search tool hoạt động như một tool phía server (server tool) không cần bạn tự triển khai hàm thực thi.
- Cấu hình đúng phiên bản hiện hành `web_search_20260209` cùng các tuỳ chọn `max_uses`, `allowed_domains`, `blocked_domains` và `user_location`.
- Đọc được các khối phản hồi (`server_tool_use`, `web_search_tool_result`, `text` kèm `citations`) và xử lý `stop_reason: "pause_turn"`.

## Nội dung chính

### Tool phía server với dynamic filtering

Khác với client tool (công cụ phía client), **web search tool** chạy hoàn toàn trên hạ tầng của Anthropic. Bạn chỉ cần khai báo công cụ trong mảng `tools`; khi cần thông tin mới ngoài dữ liệu huấn luyện, Claude tự đặt truy vấn, tìm kiếm và trả kết quả kèm nguồn trích dẫn trong cùng một lượt API mà bạn không phải tự gửi `tool_result` (kết quả công cụ).

Trên các model hiện hành như `claude-opus-5-5`, phiên bản khuyến nghị là `web_search_20260209`. So với bản cơ bản `web_search_20250305`, bản mới bổ sung **dynamic filtering** (lọc động): Claude tự chạy mã lọc kết quả trước khi nạp vào context window (cửa sổ ngữ cảnh), giúp giảm mạnh lượng token (đơn vị văn bản model xử lý) không liên quan.

### Cấu hình và kiểm soát phạm vi tìm kiếm

Ngoài hai trường bắt buộc `type` và `name`, bạn có thể kiểm soát chi phí và chất lượng nguồn bằng các tuỳ chọn sau:

| Tuỳ chọn | Chức năng | Ghi chú |
|---|---|---|
| `max_uses` | Giới hạn số lần tìm kiếm tối đa trong một lượt | Tránh tìm nối tiếp quá nhiều làm tăng chi phí |
| `allowed_domains` | Chỉ cho phép kết quả từ các tên miền tin cậy | Phù hợp nguồn chuyên môn (ví dụ `["nih.gov"]`) |
| `blocked_domains` | Loại trừ các tên miền không mong muốn | Không dùng đồng thời với `allowed_domains` |
| `user_location` | Gợi ý khu vực địa lý (`city`, `country`, `timezone`) | Hữu ích cho tin tức, dịch vụ địa phương |

### Đọc cấu trúc phản hồi và trích dẫn

Khi Claude tìm kiếm web, `response.content` chứa các `content block` đặc thù giúp bạn hiển thị giao diện minh bạch:

- `server_tool_use`: ghi lại truy vấn tìm kiếm mà Claude đã tạo.
- `web_search_tool_result`: chứa danh sách nguồn tìm được (tiêu đề, URL) hoặc đối tượng lỗi `web_search_tool_result_error` nếu gặp lỗi (như `max_uses_exceeded` hay `too_many_requests`).
- `text`: nội dung trả lời gắn kèm danh sách `citations` gồm `url`, `title`, `cited_text` và `encrypted_index` để liên kết trực tiếp từng nhận định tới nguồn gốc.

## Ví dụ code

```python
import anthropic

client = anthropic.Anthropic()

web_search_tool = {
    "type": "web_search_20260209",
    "name": "web_search",
    "max_uses": 5,
    # Chỉ giới hạn nguồn tin cậy khi cần; không dùng chung với blocked_domains
    "allowed_domains": ["nih.gov"],
}


def search_with_citations(question: str) -> None:
    """Gọi web search tool phía server và trích xuất văn bản cùng nguồn trích dẫn."""
    messages = [{"role": "user", "content": question}]
    response = client.messages.create(
        model="claude-opus-5-5",
        max_tokens=2048,
        tools=[web_search_tool],
        messages=messages,
    )

    # Nếu phiên tìm kiếm dài bị tạm dừng, gửi lại nguyên tin nhắn assistant để chạy tiếp
    while response.stop_reason == "pause_turn":
        messages.append({"role": "assistant", "content": response.content})
        response = client.messages.create(
            model="claude-opus-5-5",
            max_tokens=2048,
            tools=[web_search_tool],
            messages=messages,
        )

    for block in response.content:
        if block.type == "text":
            print(block.text)
            for cite in getattr(block, "citations", None) or []:
                print(f"  Nguồn: {cite.title} ({cite.url})")
```

## Lưu ý

- **Khác biệt so với bài giảng gốc:** Bài giảng minh hoạ `"type": "web_search_20250305"`, nhưng trên các model hiện hành cần dùng `"type": "web_search_20260209"` để tận dụng dynamic filtering. Nếu muốn tắt lọc động, đặt `"allowed_callers": ["direct"]`.
- Lỗi của web search tool (ví dụ chạm giới hạn `max_uses_exceeded`) vẫn trả HTTP 200 kèm khối `web_search_tool_result_error` bên trong phản hồi; đừng chỉ kiểm tra mã trạng thái HTTP.
- Trong hội thoại nhiều lượt, luôn giữ nguyên `response.content` (gồm `encrypted_index` trong `citations`) khi nối tin nhắn `assistant`. Khi hiển thị trực tiếp đầu ra cho người dùng cuối, cần giữ lại trích dẫn nguồn.

## Tự kiểm tra

1. Điểm khác biệt cốt lõi giữa `web_search_20260209` và bản cũ `web_search_20250305` là gì?
   - A. Bản mới yêu cầu ứng dụng tự chạy trình duyệt để lấy dữ liệu web.
   - B. Bản mới hỗ trợ dynamic filtering, tự lọc kết quả trước khi nạp vào context window.
   - C. Bản mới bỏ hoàn toàn tính năng trích dẫn (`citations`).
   - D. Bản mới không hỗ trợ tham số `allowed_domains`.
2. Tổ hợp cấu hình nào dưới đây sẽ bị API từ chối khi khai báo web search tool?
   - A. Dùng `max_uses` cùng `allowed_domains`.
   - B. Dùng đồng thời cả `allowed_domains` và `blocked_domains`.
   - C. Dùng `max_uses` cùng `user_location`.
   - D. Chỉ truyền `type` và `name`.
3. Khi gọi web search tool và nhận `stop_reason == "pause_turn"`, ứng dụng cần xử lý thế nào?
   - A. Tự tạo một khối `tool_result` rỗng rồi gửi lên API.
   - B. Nối nguyên vẹn `response.content` vào tin nhắn `assistant` và gửi lại request để tiếp tục lượt tìm kiếm.
   - C. Báo lỗi và bắt buộc người dùng hỏi lại từ đầu.
   - D. Tắt `max_uses` rồi gọi lại.

<details>
<summary>Đáp án</summary>

1. B: `web_search_20260209` bổ sung dynamic filtering giúp lọc nội dung thừa trước khi đưa vào ngữ cảnh.
2. B: Tài liệu quy định chỉ dùng `allowed_domains` hoặc `blocked_domains`, không truyền cả hai cùng lúc.
3. B: Với `pause_turn`, bạn gửi lại nguyên tin nhắn `assistant` đã tạm dừng để server hoàn tất vòng tìm kiếm.

</details>

## Nguồn

- [The web search tool](https://academy.claude.com/courses/building-with-the-claude-api/the-web-search-tool)
- [Web search tool](https://platform.claude.com/docs/en/agents-and-tools/tool-use/web-search-tool)

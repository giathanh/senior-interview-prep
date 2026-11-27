# W1-A07 · Công cụ tích hợp sẵn (Built-in tools)

> **Khoá:** Claude Platform 101 · **Bài gốc:** Built-in tools ([link](https://academy.claude.com/courses/claude-platform-101)) · **Đọc:** ~4 phút

## Bạn sẽ học được gì

- Phân biệt tool phía server và tool phía client do Anthropic định nghĩa sẵn schema.
- Nắm danh sách công cụ tích hợp sẵn phổ biến và mã `type` hiện hành.
- Biết cách khai báo built-in tools trong mảng `tools` của Messages API.

## Nội dung chính

Ngoài các tool (công cụ) bạn tự viết `input_schema` (xem [W1-A05](./05-what-is-tool-use.md)), Anthropic cung cấp sẵn **built-in tools** (công cụ tích hợp sẵn) cho các tác vụ phổ biến như tìm kiếm web, chạy mã nguồn hay sửa tệp. Bạn không cần tự viết mô tả hay schema vì model đã được huấn luyện tối ưu cho đúng định dạng đó.

Mọi built-in tool đều khai báo trong mảng `tools` cùng các tool tuỳ chỉnh, và chia làm hai nhóm theo nơi thực thi.

### Tool phía server (Server tools)

**Tool phía server** chạy trên hạ tầng Anthropic. Bạn chỉ cần khai báo `type` và `name` trong request. Khi cần, phía Anthropic tự thực thi và trả kết quả kèm câu trả lời cuối cùng ngay trong một lượt phản hồi, không cần vòng lặp thực thi cho riêng tool đó (trừ khi model gọi song song với client tool của bạn).

Các tool phía server chính:
- **Web search** (`web_search_20260209`, mới nhất `web_search_20260318`): tìm web kèm trích dẫn và lọc động trước khi đưa vào context window (cửa sổ ngữ cảnh).
- **Web fetch** (`web_fetch_20260209`, mới nhất `web_fetch_20260318`): đọc nội dung URL.
- **Code execution** (`code_execution_20250825` / `20260120` / `20260521`): chạy Bash, Python trong sandbox (môi trường cô lập) trên máy chủ Anthropic.
- **Tool search** (`tool_search_tool_regex_20251119` hoặc `bm25`): tìm và nạp tool theo nhu cầu khi có hàng trăm đến hàng nghìn tool.

### Tool phía client định nghĩa sẵn schema

Anthropic định nghĩa sẵn `type` và schema chuẩn, nhưng **ứng dụng của bạn phải tự thực thi** khi nhận `stop_reason: "tool_use"` rồi trả `tool_result` (kết quả công cụ), nhờ đó bạn kiểm soát hoàn toàn dữ liệu và quyền hệ thống.

| Công cụ | Mục đích | Nơi chạy | `type` hiện hành |
|---|---|---|---|
| Web search | Tìm kiếm web thời gian thực | Server | `web_search_20260209` / `20260318` |
| Web fetch | Tải và đọc nội dung URL | Server | `web_fetch_20260209` / `20260318` |
| Code execution | Chạy Python/Bash trong sandbox | Server | `code_execution_20250825` / `20260521` |
| Bash | Chạy lệnh shell cục bộ | Client | `bash_20250124` |
| Text editor | Đọc và sửa tệp văn bản | Client | `text_editor_20250728` |
| Memory | Lưu và truy xuất bộ nhớ dài hạn | Client | `memory_20250818` |
| Computer use | Điều khiển giao diện máy tính | Client | `computer_toolset_20260801` |

### Phiên bản hoá theo ngày

Đa số built-in tool có hậu tố `_YYYYMMDD` trong `type`. Bản mới thêm tính năng hoặc đổi schema, còn bản cũ vẫn chạy ổn định để không phá vỡ tích hợp hiện có. Chi tiết từng công cụ sẽ học sâu ở tuần 2 (C05–C07).

## Ví dụ code

```python
import anthropic

client = anthropic.Anthropic()

# Kết hợp hai server tool trong cùng một request
response = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=4096,
    tools=[
        {"type": "web_search_20260209", "name": "web_search"},
        {"type": "code_execution_20250825", "name": "code_execution"},
    ],
    messages=[
        {
            "role": "user",
            "content": "Tra tỷ giá USD/VND hôm nay rồi tính 250 USD ra VND.",
        }
    ],
)

for block in response.content:
    if block.type == "text":
        print(block.text)
```

## Lưu ý

- Đừng nhầm client tool định nghĩa sẵn (`bash`, `text_editor`, `computer_toolset`) với server tool: code của bạn tự chạy và tự cách ly bảo mật.
- Về chi phí: mọi tool đều tính token (đơn vị văn bản tính phí) cho phần định nghĩa. Server tool có thể tính phụ phí theo lượt (như web search); riêng code execution miễn phụ phí khi đi cùng `web_search_20260209` hoặc `web_fetch_20260209` trở lên.
- **API hiện hành:** bài giảng cũ có thể dùng `web_search_20250305`, `computer_20250124` hoặc beta header cho code execution. Hiện `web_search_20260209`, `computer_toolset_20260801` và `code_execution_*` đều không cần `anthropic-beta` header.

## Tự kiểm tra

1. Điểm khác biệt chính giữa `web_search` và `text_editor` là gì?
   - A. `web_search` chạy trên hạ tầng Anthropic; `text_editor` chỉ có schema sẵn và chạy trong ứng dụng của bạn.
   - B. `web_search` không cần khai báo trong `tools`.
   - C. `text_editor` tự chạy trên máy chủ Anthropic.
   - D. `web_search` bắt buộc gửi lại `tool_result` thủ công.
2. Khai báo `code_execution_20250825` hiện nay cần `anthropic-beta` header nào?
   - A. `code-execution-2025-08-25`
   - B. `files-api-2025-04-14`
   - C. Không cần beta header.
   - D. `mcp-client-2025-11-20`
3. Hậu tố `_YYYYMMDD` trong `type` của built-in tool dùng để làm gì?
   - A. Giới hạn ngày hết hạn của API key.
   - B. Cố định phiên bản hành vi và schema, tránh làm hỏng ứng dụng cũ.
   - C. Thay thế tham số `model`.
   - D. Bắt buộc nâng cấp mỗi tháng.

<details>
<summary>Đáp án</summary>

1. A: `web_search` là server tool; `text_editor` là client tool có schema sẵn nhưng code của bạn tự thực thi.
2. C: Các phiên bản code execution hiện hành đã ổn định, không cần `anthropic-beta` header.
3. B: Phiên bản hoá theo ngày giúp tích hợp cũ tiếp tục chạy khi Anthropic phát hành bản mới.

</details>

## Nguồn

- [Claude Platform 101](https://academy.claude.com/courses/claude-platform-101)
- [Tool use with Claude](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview)
- [Tool reference](https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-reference)
- [Web search tool](https://platform.claude.com/docs/en/agents-and-tools/tool-use/web-search-tool)
- [Code execution tool](https://platform.claude.com/docs/en/agents-and-tools/tool-use/code-execution-tool)
- Viết dựa trên tài liệu chính thức, không xem được nội dung bài giảng.

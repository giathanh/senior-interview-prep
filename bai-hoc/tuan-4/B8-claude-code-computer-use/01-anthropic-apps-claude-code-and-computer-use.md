# W4-B8-01 · Ứng dụng của Anthropic: Claude Code và computer use (Anthropic apps: Claude Code and computer use)

> **Khoá:** Building with the Claude API · **Bài gốc:** Anthropic apps: Claude Code and computer use ([link](https://academy.claude.com/courses/building-with-the-claude-api/anthropic-apps)) · **Đọc:** ~6 phút

## Bạn sẽ học được gì

- Biết module này giới thiệu gì và vì sao Claude Code và computer use được chọn làm ví dụ về agent.
- Phân biệt Claude Code (agent lập trình hoàn chỉnh) và computer use (tool để bạn tự xây agent điều khiển máy tính).
- Nhận ra bốn nguyên tắc agent chung mà cả hai đều thể hiện.

## Nội dung chính

### Module này nói về gì

Module 8 của khoá *Building with the Claude API* là phần chuyển tiếp. Các module trước dạy từng viên gạch: gọi API, tool use, RAG, MCP. Module này giới thiệu hai sản phẩm của Anthropic dựng từ chính những viên gạch đó, trước khi khoá đi vào phần agent và workflow:

- **Claude Code:** trợ lý lập trình chạy trên terminal. Nó sửa file, sửa lỗi, trả lời câu hỏi về codebase và hỗ trợ các quy trình làm việc của lập trình viên.
- **Computer use:** bộ tool cho phép Claude dùng máy tính như người: xem màn hình, di chuột, gõ phím, mở trình duyệt và ứng dụng desktop.

Bài giảng dùng hai sản phẩm này như **ví dụ thực tế** (case study) về các nguyên tắc agent. Ba bài sau của module đi vào Claude Code: cài đặt, sử dụng, và thêm MCP server.

### Bốn nguyên tắc agent

| Nguyên tắc | Trong Claude Code | Trong computer use |
|---|---|---|
| Dùng tool | Đọc file, sửa file, chạy shell | Chụp màn hình, click, gõ phím |
| Làm việc nhiều bước | Đọc code → sửa → chạy test → sửa tiếp | Mở trình duyệt → tìm kiếm → tải file → lưu |
| Tương tác với môi trường | Hệ thống file và terminal của dự án | Màn hình của một máy (thường là máy ảo) |
| Tự giải quyết vấn đề | Đọc lỗi test rồi tự đổi cách sửa | Thấy nút không bấm được thì thử cách khác |

Cả hai đều chạy cùng một **vòng lặp agent** bạn đã học: gọi model → model yêu cầu chạy tool → chạy tool → gửi kết quả → lặp.

### Khác biệt: sản phẩm hoàn chỉnh và tool để tự xây

Đây là điểm dễ nhầm.

**Claude Code là ứng dụng hoàn chỉnh.** Bạn cài và dùng ngay. Vòng lặp agent, tool, quản lý context, xin quyền đều đã được Anthropic xây sẵn. Nếu muốn nhúng chính "bộ máy" này vào ứng dụng của mình, bạn dùng Claude Agent SDK.

**Computer use là một tool trên Claude API.** Anthropic định nghĩa tool, nhưng **ứng dụng của bạn** chạy từng hành động. Model chỉ trả về yêu cầu như "click vào toạ độ (512, 742)". Code của bạn thực hiện click trong môi trường bạn kiểm soát, chụp màn hình mới, rồi gửi lại cho model. Bạn tự viết vòng lặp agent.

Theo tài liệu hiện hành, các model mới dùng computer use qua **toolset** `computer_toolset_20260801`. Một mục trong `tools` cung cấp cho Claude cả nhóm tool con như `screenshot`, `left_click`, `type`, `zoom`. Không cần beta header.

### Vì sao cần cẩn thận với computer use

Computer use cho model quyền thao tác thật trên máy. Rủi ro lớn nhất là **prompt injection** (chèn lệnh độc hại): một trang web hay một ảnh có thể chứa chỉ dẫn khiến Claude làm điều bạn không muốn. Tài liệu khuyên:

- Chạy trong máy ảo hoặc container riêng, quyền tối thiểu.
- Không cho truy cập dữ liệu nhạy cảm như thông tin đăng nhập.
- Giới hạn trang web được truy cập.
- Để con người xác nhận các hành động có hậu quả thật, như thanh toán hay đồng ý điều khoản.

## Ví dụ code

Gửi request đầu tiên với computer use. Đây chỉ là lượt đầu; ứng dụng thật cần vòng lặp chạy từng hành động và gửi lại `tool_result`.

```python
import anthropic

client = anthropic.Anthropic()

response = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=1024,
    tools=[
        # Một mục duy nhất cung cấp cả nhóm tool: screenshot, left_click, type...
        {"type": "computer_toolset_20260801"},
    ],
    messages=[{"role": "user", "content": "Mở trình duyệt và tìm thời tiết Hà Nội hôm nay."}],
)

# stop_reason == "tool_use": Claude muốn bạn thực hiện hành động trên máy
for block in response.content:
    if block.type == "tool_use":
        # Mỗi block là một hành động, ví dụ name="screenshot" hoặc "left_click"
        print(block.name, block.input)
```

## Lưu ý

- Câu bẫy: "computer use do Anthropic chạy trên máy chủ của họ". Sai. Đây là tool phía client: ứng dụng của bạn thực hiện mọi hành động trong môi trường của bạn.
- Bài giảng ghi hình trước khi có toolset mới. Các model hiện tại trả lỗi 400 với phiên bản tool cũ như `computer_20251124`; dùng `computer_toolset_20260801`.
- Đừng nhầm Claude Code (ứng dụng) với Claude Agent SDK (thư viện để xây agent của riêng bạn trên cùng bộ máy).

## Tự kiểm tra

1. Với computer use, ai thực hiện cú click chuột?
   - A. Máy chủ của Anthropic.
   - B. Ứng dụng của bạn, trong môi trường bạn kiểm soát.
   - C. Claude Code.
   - D. Trình duyệt của người dùng tự động làm.
2. Nguyên tắc agent nào thể hiện khi Claude Code đọc lỗi test rồi tự đổi cách sửa?
   - A. Prompt caching.
   - B. Tự giải quyết vấn đề qua nhiều bước, dựa trên phản hồi từ môi trường.
   - C. Structured outputs.
   - D. Batch API.
3. Biện pháp nào **không** phải khuyến nghị an toàn cho computer use?
   - A. Chạy trong máy ảo với quyền tối thiểu.
   - B. Để con người xác nhận hành động quan trọng.
   - C. Cho Claude dùng tài khoản quản trị chính để làm nhanh hơn.
   - D. Giới hạn trang web được truy cập.

<details>
<summary>Đáp án</summary>

1. B: computer use là tool phía client, ứng dụng của bạn chạy hành động.
2. B: đó là vòng lặp hành động → quan sát → điều chỉnh của agent.
3. C: cấp quyền cao làm tăng thiệt hại khi bị prompt injection.

</details>

## Nguồn

- [Anthropic apps: Claude Code and computer use](https://academy.claude.com/courses/building-with-the-claude-api/anthropic-apps)
- [Computer use tool](https://platform.claude.com/docs/en/agents-and-tools/tool-use/computer-use-tool)
- [Claude Code overview](https://code.claude.com/docs/en/overview)

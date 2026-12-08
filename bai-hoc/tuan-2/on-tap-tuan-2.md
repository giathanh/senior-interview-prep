# W2-OT · Ôn tập tuần 2: tool use và prompt engineering

> **Khoá:** Ôn tập tuần 2 · **Bài gốc:** Tổng hợp 26 bài của tuần 2 ([tiến độ](TIEN-DO.md)) · **Đọc:** ~20 phút

## Bạn sẽ học được gì

- Hệ thống lại vòng lặp tool use, từ khối `tool_use` đến `tool_result`, kể cả khi có lỗi hoặc gọi song song.
- Phân biệt client tool, client tool có schema của Anthropic và tool phía server, cùng phiên bản API hiện hành của từng loại.
- Nhớ các thay đổi API dễ bị hỏi: lỗi 400 với `tool_choice` ép buộc, `budget_tokens`, `temperature`, prefill.
- Vận dụng các kỹ thuật prompt engineering: eval đa chiều, system message, chaining, context dài, chống bịa thông tin, `effort`.

## Nội dung chính

| Chủ đề | Bài | Điểm cần nhớ |
|---|---|---|
| Vòng lặp tool use | [B4-01](B4-tool-use/01-introducing-tool-use.md) → [B4-09](B4-tool-use/09-using-multiple-tools.md) | Dựa vào `stop_reason`, lọc khối theo `type`, giữ nguyên `response.content`, mỗi `tool_use_id` có đúng một `tool_result` |
| Thiết kế tool | [B4-04](B4-tool-use/04-tool-schemas.md), [C01](C-tool-use-messages-api/01-creating-tools-that-claude-picks.md), [C02](C-tool-use-messages-api/02-strict-tool-use-stop-rejecting-your-own-calls.md) | `description` rõ ràng, gộp tool chồng chéo, `strict: true` đi cùng `additionalProperties: false` |
| Song song và streaming | [C03](C-tool-use-messages-api/03-parallel-tool-calling-cut-the-latency.md), [B4-10](B4-tool-use/10-fine-grained-tool-calling.md), [C04](C-tool-use-messages-api/04-streaming-tool-calls-no-more-frozen-spinners.md) | Gom mọi `tool_result` vào một lượt `user`; `eager_input_streaming` bỏ bước kiểm tra JSON phía server |
| Tool dựng sẵn | [B4-11](B4-tool-use/11-the-text-edit-tool.md), [B4-12](B4-tool-use/12-the-web-search-tool.md), [C05](C-tool-use-messages-api/05-code-execution-claude-runs-the-code-it-writes.md)–[C07](C-tool-use-messages-api/07-computer-use-automate-desktop-software-with-no-api.md) | Text editor và computer use chạy phía client; web search và code execution chạy phía server, có thể dừng bằng `pause_turn` |
| Chi phí | [C08](C-tool-use-messages-api/08-cut-the-cost-of-tool-heavy-workflows.md) | Cache danh sách `tools`, programmatic tool calling giữ kết quả trung gian ngoài context |
| Prompt engineering | [D01](D-prompt-engineering-docs/01-quy-trinh-tieu-chi-thanh-cong-eval-va-lap.md) → [D06](D-prompt-engineering-docs/06-viet-prompt-cho-model-moi.md) | Eval trước, tiêu chí đa chiều; system message giữa hội thoại; tài liệu dài đặt trước câu hỏi; `effort` là cần gạt chính |

## Lưu ý

- **Lỗi 400 trên `claude-opus-5-5`:** `tool_choice` kiểu `any` hoặc `tool`, `thinking: {"type": "disabled"}`, `budget_tokens`, `temperature`/`top_p`/`top_k`, prefill lượt `assistant`.
- **Phiên bản hiện hành:** `web_search_20260209`, `text_editor_20250728` (tên `str_replace_based_edit_tool`), `computer_toolset_20260801`.
- **Vị trí bắt buộc:** `disable_parallel_tool_use` nằm trong `tool_choice`. Khối `tool_result` đứng đầu `content` của lượt `user`. System message giữa hội thoại không được là phần tử đầu tiên của `messages`.
- **Không tương thích:** programmatic tool calling không dùng với `strict: true`; citations không dùng với structured outputs; không truyền `allowed_domains` và `blocked_domains` cùng lúc.
- **Dữ liệu không tin cậy** (kết quả tool, trang web) luôn nằm trong `tool_result`, không đưa vào `system`.

## Tự kiểm tra

1. Phản hồi có `stop_reason: "tool_use"` và `content` gồm `[thinking, text, tool_use]`. Cách xử lý nào đúng?
   - A. Lấy `content[1]` làm khối `tool_use`
   - B. Lọc khối có `type == "tool_use"`, nối nguyên `response.content` làm lượt `assistant`
   - C. Chỉ lưu phần `text` vào lịch sử cho gọn
   - D. Gửi request tiếp theo mà không cần `tools`
2. Lượt `user` gửi lại vừa có `tool_result` vừa có câu hỏi thêm của người dùng. Thứ tự hợp lệ là gì?
   - A. Khối `text` trước, `tool_result` sau
   - B. Các khối `tool_result` trước, khối `text` sau
   - C. Đặt `tool_result` trong lượt `assistant`
   - D. Đặt `tool_result` trong system message
3. Claude hay nhầm giữa hai tool `get_order_status` và `get_order_details`. Hướng sửa nên thử trước là gì?
   - A. Thêm tool thứ ba để phân xử
   - B. Gộp thành một tool có tham số chọn trường dữ liệu, viết `description` rõ, rồi đo lại bằng eval
   - C. Ép bằng `tool_choice: {"type": "tool"}`
   - D. Tăng `max_tokens`
4. Trên `claude-opus-5-5`, bạn cần tham số của tool `create_invoice` luôn khớp schema. Cấu hình nào đúng?
   - A. `tool_choice: {"type": "any"}` cùng `strict: true`
   - B. `tool_choice` mặc định `auto`, `strict: true`, `additionalProperties: false`
   - C. Prefill lượt `assistant` bằng `{`
   - D. `temperature: 0`
5. Claude trả về 3 khối `tool_use` trong một lượt, một tool bị timeout. Bạn gửi lại thế nào?
   - A. Chỉ gửi 2 kết quả thành công
   - B. Một lượt `user` chứa đủ 3 `tool_result`, khối lỗi có `is_error: true` và thông báo ngắn
   - C. Ba lượt `user` riêng, mỗi lượt một kết quả
   - D. Ném ngoại lệ và dừng vòng lặp
6. Bạn bật `eager_input_streaming: true` cho tool `write_file`. Điều gì đúng?
   - A. API vẫn kiểm tra JSON đầy đủ trước khi gửi mảnh đầu tiên
   - B. Mảnh tham số đến sớm hơn, nhưng ứng dụng phải tự kiểm tra JSON, kể cả khi bị cắt do `max_tokens`
   - C. Phải gửi kèm beta header `fine-grained-tool-streaming-2025-05-14`
   - D. Chỉ dùng được với tool phía server
7. Khai báo text editor tool cho `claude-opus-5-5` thế nào, và ai thực thi thao tác trên file?
   - A. `text_editor_20250728`, tên `str_replace_based_edit_tool`; code của bạn thực thi
   - B. `text_editor_20250124`, tên `str_replace_editor`; Anthropic thực thi
   - C. `text_editor_20250728`; Anthropic thực thi trong container
   - D. Dùng `computer_toolset_20260801` vì text editor đã bị bỏ
8. Request dùng `web_search_20260209` trả về `stop_reason: "pause_turn"`. Bạn làm gì?
   - A. Coi là lỗi và gửi lại request từ đầu
   - B. Nối nguyên `response.content` làm lượt `assistant` rồi gọi lại API
   - C. Gửi một `tool_result` rỗng
   - D. Tăng `max_uses` rồi bỏ phản hồi cũ
9. Claude cần phân tích file `sales.csv` trên máy bạn bằng code execution. Cách đúng là gì?
   - A. Đưa đường dẫn file cục bộ vào prompt
   - B. Tải file qua `client.files`, tham chiếu bằng khối `container_upload`, không cần beta header
   - C. Dán nội dung file vào system prompt
   - D. Bắt buộc gửi beta header của Files API
10. Bạn cần tự động hoá một phần mềm kế toán desktop không có API, chạy trên `claude-opus-5-5`. Lựa chọn nào đúng?
    - A. `computer_20251124` kèm beta header
    - B. `computer_toolset_20260801` trong môi trường cô lập, có bước xác nhận cho thao tác rủi ro
    - C. `web_search_20260209`
    - D. Text editor tool
11. Một workflow gọi tool tra cứu 40 lần, mỗi kết quả là JSON lớn làm phình context. Kỹ thuật nào giảm input token hiệu quả nhất?
    - A. Programmatic tool calling: Claude viết kịch bản gọi tool trong container, chỉ đưa kết quả cuối vào context
    - B. Bật `strict: true` cho mọi tool
    - C. Đặt `disable_parallel_tool_use: true`
    - D. Tăng `effort` lên `max`
12. Bạn chuyển ứng dụng từ `claude-opus-5` sang `claude-opus-5-5` và không đặt `effort`. Điều gì xảy ra, nên làm gì?
    - A. Không đổi gì vì `effort` mặc định giống nhau
    - B. Request chạy ở `medium` thay vì `high`; nên đặt `effort` tường minh và chạy lại eval
    - C. API trả lỗi 400 vì thiếu `effort`
    - D. Nên thêm `budget_tokens` để giữ nguyên chi phí
13. Agent đã chạy 30 lượt có prompt cache. Bạn cần thêm quy tắc mới cho các lượt sau. Cách nào đúng?
    - A. Sửa tham số `system` cấp ngoài cùng
    - B. Thêm tin nhắn `role: "system"` vào cuối `messages`
    - C. Đặt tin nhắn `role: "system"` ở đầu `messages`
    - D. Gộp quy tắc và nội dung web vừa tải về vào một system message
14. Trên model mới, khi nào nên dùng prompt chaining?
    - A. Với mọi bài toán cần suy luận nhiều bước
    - B. Khi cần xem, ghi log hoặc kiểm tra kết quả trung gian bằng code giữa các bước
    - C. Để thay thinking trên `claude-opus-5-5`
    - D. Để giảm độ trễ
15. Bạn hỏi đáp trên 3 hợp đồng (tổng 200k token) và cần giảm bịa thông tin. Cách bố trí nào tốt nhất?
    - A. Câu hỏi trước, hợp đồng sau, đặt `temperature: 0`
    - B. Hợp đồng trước, mỗi bản trong `<document>` có `<source>`; câu hỏi ở cuối; yêu cầu trích dẫn trước và cho phép trả lời "không đủ thông tin"
    - C. Prefill lượt `assistant` bằng `<answer>`
    - D. Gửi mỗi hợp đồng một request rồi ghép kết quả mà không kiểm tra

<details>
<summary>Đáp án</summary>

1. B: Thứ tự khối không cố định, và lịch sử phải giữ cả khối `thinking`. Xem [B4-05](B4-tool-use/05-handling-message-blocks.md), [B4-07](B4-tool-use/07-multi-turn-conversations-with-tools.md).
2. B: Các khối `tool_result` phải đứng đầu `content`. Xem [B4-06](B4-tool-use/06-sending-tool-results.md).
3. B: Lỗi chọn tool thường do tool chồng chéo hoặc mô tả mơ hồ. A làm rối thêm, C lỗi 400 trên Opus 5.5. Xem [C01](C-tool-use-messages-api/01-creating-tools-that-claude-picks.md), [B4-09](B4-tool-use/09-using-multiple-tools.md).
4. B: `any`/`tool` lỗi 400 trên Opus 5.5; prefill và `temperature` cũng vậy. Xem [C02](C-tool-use-messages-api/02-strict-tool-use-stop-rejecting-your-own-calls.md).
5. B: Mỗi `tool_use_id` cần một `tool_result`, gom trong một lượt `user` để giữ hành vi song song. Xem [C03](C-tool-use-messages-api/03-parallel-tool-calling-cut-the-latency.md).
6. B: Kiểm tra JSON phía server bị tắt, beta header cũ đã được thay. Xem [B4-10](B4-tool-use/10-fine-grained-tool-calling.md), [C04](C-tool-use-messages-api/04-streaming-tool-calls-no-more-frozen-spinners.md).
7. A: Anthropic cung cấp schema, còn ứng dụng chạy thao tác file. Xem [B4-11](B4-tool-use/11-the-text-edit-tool.md).
8. B: `pause_turn` nghĩa là vòng lặp phía server tạm dừng, gửi lại để chạy tiếp. Xem [B4-12](B4-tool-use/12-the-web-search-tool.md), [C05](C-tool-use-messages-api/05-code-execution-claude-runs-the-code-it-writes.md).
9. B: Container của Anthropic không đọc được ổ đĩa của bạn; Files API đã ra khỏi beta. Xem [C05](C-tool-use-messages-api/05-code-execution-claude-runs-the-code-it-writes.md).
10. B: Bản `computer_20251124` lỗi 400 trên các model 5.5. Xem [C07](C-tool-use-messages-api/07-computer-use-automate-desktop-software-with-no-api.md).
11. A: Kết quả trung gian nằm trong container, không vào context. Lưu ý kỹ thuật này không dùng với `strict: true`. Xem [C08](C-tool-use-messages-api/08-cut-the-cost-of-tool-heavy-workflows.md).
12. B: Opus 5.5 mặc định `medium`, Opus 5 mặc định `high`. Xem [D01](D-prompt-engineering-docs/01-quy-trinh-tieu-chi-thanh-cong-eval-va-lap.md), [D06](D-prompt-engineering-docs/06-viet-prompt-cho-model-moi.md).
13. B: Thêm vào cuối giữ được cache. C lỗi 400; D trao thẩm quyền operator cho nội dung không tin cậy. Xem [D02](D-prompt-engineering-docs/02-system-prompt-va-vai-tro.md).
14. B: Thinking và `effort` đã lo suy luận nhiều bước; chaining đổi độ trễ lấy khả năng kiểm soát. Xem [D03](D-prompt-engineering-docs/03-chia-nho-tac-vu-prompt-chaining.md).
15. B: Tài liệu đặt trước câu hỏi, trích dẫn làm nền, cho phép nói "không biết". A và C lỗi 400. Xem [D04](D-prompt-engineering-docs/04-lam-viec-voi-context-dai.md), [D05](D-prompt-engineering-docs/05-giam-bia-thong-tin-va-tang-tinh-nhat-quan.md).

</details>

## Nguồn

- Các bài `W2-B4-01` → `W2-D06` trong thư mục `bai-hoc/tuan-2/` (chỉ dùng mục "Bạn sẽ học được gì", "Lưu ý", "Tự kiểm tra" và "Phần bổ sung" của bài trùng).
- [Building with the Claude API](https://academy.claude.com/courses/building-with-the-claude-api)
- [Tool use with the Messages API](https://academy.claude.com/courses/tool-use-with-the-messages-api)
- [Prompting best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)

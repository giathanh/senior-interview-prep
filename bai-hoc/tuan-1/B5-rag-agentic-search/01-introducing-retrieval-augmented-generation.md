# W1-B5-01 · Giới thiệu Retrieval Augmented Generation (RAG)

> **Khoá:** Building with the Claude API · **Bài gốc:** Introducing Retrieval Augmented Generation ([link](https://academy.claude.com/courses/building-with-the-claude-api)) · **Đọc:** ~4 phút

## Bạn sẽ học được gì

- Giải thích được RAG (truy xuất rồi sinh) là gì và khắc phục hạn chế nào của model ngôn ngữ.
- Chọn đúng giữa đưa thẳng tài liệu vào prompt, dùng RAG và dùng agentic search (tìm kiếm qua tool).
- Nắm được hai giai đoạn chính của hệ thống RAG.

## Nội dung chính

### Vì sao cần RAG

Claude có nền tảng kiến thức rộng nhưng không tự biết tài liệu nội bộ, chính sách mới hay mã nguồn riêng của bạn. Khi hỏi ngoài phạm vi huấn luyện, model dễ từ chối hoặc bịa thông tin (hallucination).

**RAG (truy xuất rồi sinh)** tìm các đoạn tài liệu liên quan từ kho tri thức (knowledge base) rồi ghép vào prompt (nội dung gửi cho model). Claude đọc dữ kiện thật này để trả lời chính xác và có căn cứ.

### Hai giai đoạn của hệ thống RAG

1. **Chuẩn bị dữ liệu (indexing — lập chỉ mục):** Cắt tài liệu bằng chia đoạn (chunking), tạo embedding (vector ngữ nghĩa) hoặc chỉ mục từ khoá, rồi lưu vào kho tìm kiếm.
2. **Truy vấn (retrieval & generation — truy xuất và sinh):** Với mỗi câu hỏi, hệ thống tìm top-K đoạn liên quan nhất, đưa vào prompt cùng câu hỏi rồi gửi Claude trả lời.

### Khi nào nên dùng RAG

Với kho tài liệu nhỏ nằm gọn trong context window (cửa sổ ngữ cảnh), gửi thẳng toàn bộ tài liệu kèm prompt caching (cache prompt) thường đơn giản hơn và giữ trọn ngữ cảnh.

| Cách tiếp cận | Phù hợp khi | Ưu điểm | Hạn chế |
|---|---|---|---|
| Đưa thẳng vào prompt + prompt caching | Kho nhỏ, ít đổi, vừa context window | Đơn giản, đủ ngữ cảnh, rẻ khi trúng cache | Không mở rộng khi vượt giới hạn token |
| RAG truyền thống | Kho lớn (nghìn đến triệu tài liệu) | Mở rộng tốt, tiết kiệm token mỗi request | Dễ đứt ngữ cảnh khi cắt, lệ thuộc bước tìm |
| Agentic search (tìm kiếm qua tool) | Codebase hoặc dữ liệu đổi liên tục | Model tự tinh chỉnh truy vấn nhiều bước | Độ trễ cao hơn do chạy nhiều lượt tool |

Trên Claude API, bạn có thể trả đoạn tìm được bằng khối `search_result` trong `tool_result` (kết quả công cụ) hoặc tin nhắn `user` để Claude tự gắn trích dẫn nguồn.

## Lưu ý

- **Không cần RAG cho kho nhỏ:** Theo tài liệu Anthropic, kho dưới khoảng 200.000 token thường hiệu quả hơn khi dùng thẳng prompt caching thay vì dựng pipeline RAG.
- **Đầu ra lệ thuộc truy xuất:** Nếu bước tìm kiếm bỏ sót đoạn chứa sự thật, Claude khó trả lời đúng dù model rất mạnh.
- **Chặn bịa thông tin:** Chỉ dẫn rõ model chỉ dựa trên tài liệu được cung cấp và báo không có thông tin khi thiếu dữ kiện.

## Tự kiểm tra

1. Mục đích chính của RAG khi dùng Claude là gì?
   - A. Huấn luyện lại trọng số model bằng dữ liệu nội bộ.
   - B. Tìm đoạn tài liệu liên quan rồi đưa vào prompt để model trả lời có căn cứ.
   - C. Thay context window bằng cơ sở dữ liệu quan hệ.
   - D. Nén lịch sử hội thoại để tăng tốc streaming.

2. Kho tài liệu nội bộ khoảng 40.000 token, ít đổi. Bạn nên thử cách nào trước?
   - A. Dựng hệ thống RAG nhiều chỉ mục ngay lập tức.
   - B. Gửi thẳng tài liệu vào prompt kết hợp prompt caching.
   - C. Cắt tài liệu thành đoạn 10 ký tự.
   - D. Chỉ dùng system prompt không kèm tài liệu.

3. Vì sao câu trả lời RAG hay sai dù dùng model mạnh?
   - A. Model không đọc được văn bản quá 500 token.
   - B. Bước truy xuất tìm nhầm hoặc bỏ sót đoạn chứa thông tin cần thiết.
   - C. RAG tắt hoàn toàn khả năng suy luận của model.
   - D. Prompt caching chặn câu hỏi người dùng.

<details>
<summary>Đáp án</summary>

1. B: RAG truy xuất dữ kiện liên quan từ ngoài và ghép vào prompt để Claude trả lời dựa trên nguồn thật.
2. B: Kho nhỏ vừa context window nên ưu tiên prompt caching vì đơn giản và giữ trọn ngữ cảnh.
3. B: Chất lượng RAG bị giới hạn bởi các đoạn được đưa vào prompt ở bước truy xuất.

</details>

## Nguồn

- [Building with the Claude API](https://academy.claude.com/courses/building-with-the-claude-api)
- [Contextual Retrieval — Anthropic Research](https://www.anthropic.com/research/contextual-retrieval)
- [Search results — Claude Docs](https://platform.claude.com/docs/en/build-with-claude/search-results)
- Viết dựa trên tài liệu chính thức, không xem được nội dung bài giảng.

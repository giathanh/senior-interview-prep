# Bảng thuật ngữ

**Quy tắc chung:**

- Giữ tiếng Anh cho tên API, tham số, tên sản phẩm và các khái niệm kỹ thuật đã quen dùng.
- Lần đầu xuất hiện trong mỗi bài, kèm giải thích tiếng Việt trong ngoặc.

Trong các phiên soạn bài, file này **chỉ đọc**. Thuật ngữ mới ghi vào mục Ghi chú bàn giao của `TIEN-DO.md`, sẽ được gộp vào đây sau khi merge tuần.

| Tiếng Anh | Cách dùng trong bài | Giải thích ngắn |
|---|---|---|
| prompt | prompt | Nội dung gửi cho model |
| system prompt | system prompt | Chỉ dẫn chung cho cả cuộc hội thoại |
| token | token | Đơn vị văn bản model xử lý và tính phí |
| context window | context window (cửa sổ ngữ cảnh) | Lượng token tối đa model xem được trong một request |
| content block | content block | Một phần của tin nhắn: text, tool_use, thinking… |
| stop reason | stop_reason (lý do dừng) | Vì sao model ngừng sinh |
| streaming | streaming | Nhận phản hồi dần từng phần |
| multi-turn conversation | hội thoại nhiều lượt | Cuộc hội thoại có nhiều lượt hỏi đáp |
| structured outputs | structured outputs (đầu ra có cấu trúc) | Ép đầu ra theo JSON schema |
| tool use | tool use (gọi công cụ) | Model yêu cầu ứng dụng chạy một hàm |
| tool result | tool_result (kết quả công cụ) | Kết quả ứng dụng gửi lại sau khi chạy tool |
| parallel tool calls | gọi tool song song | Nhiều lời gọi tool trong một lượt |
| server tools | tool phía server | Tool do Anthropic chạy, ví dụ web search |
| agent | agent | Hệ thống để model tự quyết định các bước và tool |
| workflow | workflow (quy trình định sẵn) | Luồng các bước do code quyết định |
| agent loop | vòng lặp agent | Gọi model → chạy tool → gửi kết quả → lặp |
| extended / adaptive thinking | thinking (suy nghĩ trước khi trả lời) | Model suy luận trước khi trả lời |
| effort | effort (mức nỗ lực) | Tham số điều chỉnh độ kỹ và lượng token |
| prompt caching | prompt caching (cache prompt) | Lưu phần đầu request để dùng lại, rẻ và nhanh hơn |
| cache hit / miss | trúng cache / trượt cache | Request dùng được hoặc không dùng được cache |
| batch | Batch API (xử lý theo lô) | Gửi nhiều request bất đồng bộ, rẻ hơn 50% |
| eval | eval (bộ đánh giá) | Bộ test đo chất lượng đầu ra của model |
| grader | grader (bộ chấm điểm) | Code hoặc model dùng để chấm kết quả |
| LLM-as-judge | LLM judge (model chấm điểm) | Dùng một model để chấm câu trả lời mở |
| hallucination | bịa thông tin | Model đưa ra thông tin sai như thể đúng |
| RAG | RAG (truy xuất rồi sinh) | Tìm tài liệu liên quan rồi đưa vào prompt |
| chunking | chia đoạn (chunking) | Cắt tài liệu thành các đoạn nhỏ để tìm kiếm |
| embedding | embedding (vector ngữ nghĩa) | Biểu diễn văn bản thành vector để so nghĩa |
| MCP | MCP (Model Context Protocol) | Chuẩn kết nối ứng dụng AI với dữ liệu và công cụ |
| MCP server / client / host | server / client / host | Bên cung cấp, bên kết nối, ứng dụng chứa client |
| resource | resource | Dữ liệu chỉ đọc mà MCP server cung cấp |
| sampling | sampling | MCP server nhờ client gọi model hộ |
| transport | transport (kênh truyền) | Cách client và server trao đổi: STDIO, HTTP |
| subagent | subagent (agent phụ) | Agent chạy trong context riêng, trả về tóm tắt |
| skill | skill | Gói hướng dẫn và script, nạp khi cần |
| hook | hook | Lệnh chạy tự động theo sự kiện trong Claude Code |
| permission mode | chế độ quyền | Mức Claude Code được tự hành động |
| headless mode | chạy không tương tác (headless) | Chạy Claude Code bằng `claude -p` trong script |
| prompt injection | prompt injection (chèn lệnh độc hại) | Chỉ dẫn độc hại giấu trong dữ liệu đầu vào |
| guardrail | guardrail (lớp bảo vệ) | Cơ chế chặn đầu vào hoặc đầu ra không an toàn |
| rate limit | giới hạn tốc độ | Số request hoặc token tối đa trong một khoảng thời gian |

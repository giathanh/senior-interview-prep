# W1-A11 · Managed Agents là gì?

> **Khoá:** Claude Platform 101 · **Bài gốc:** What are managed agents? ([link](https://academy.claude.com/courses/claude-platform-101)) · **Đọc:** ~4 phút

## Bạn sẽ học được gì

- Phân biệt Claude Managed Agents với việc tự dựng vòng lặp trên Messages API.
- Nắm bốn khái niệm cốt lõi: Agent, Environment, Session và Events.
- Biết khi nào nên chọn Managed Agents, trạng thái beta và giới hạn lưu giữ dữ liệu.

## Nội dung chính

Khi xây agent (hệ thống để model tự quyết định các bước và tool) trên Messages API, bạn phải tự viết vòng lặp agent, dựng sandbox (môi trường cô lập), chạy tool (công cụ), bật prompt caching (cache prompt) và compaction (nén ngữ cảnh). **Claude Managed Agents** (hạ tầng agent dựng sẵn do Anthropic quản lý) cung cấp sẵn bộ khung thực thi (harness) và hạ tầng đó để bạn tập trung vào bài toán nghiệp vụ.

### So sánh Messages API và Managed Agents

| Tiêu chí | Messages API | Claude Managed Agents |
|---|---|---|
| **Bản chất** | Gọi model trực tiếp theo từng lượt | Bộ khung agent dựng sẵn trên hạ tầng quản lý |
| **Vòng lặp & sandbox** | Bạn tự viết và vận hành | Anthropic quản lý (hoặc sandbox tự vận hành) |
| **Trạng thái** | Stateless — client giữ lịch sử `messages` | Stateful — lưu lịch sử và tệp trên server |
| **Phù hợp nhất** | Vòng lặp tuỳ biến sâu, kiểm soát chặt | Tác vụ chạy dài nhiều phút/giờ, bất đồng bộ |

### Bốn khái niệm cốt lõi

1. **Agent:** định nghĩa model, system prompt (chỉ dẫn chung), bộ công cụ, MCP server và skill (gói hướng dẫn và script). Tạo một lần và tham chiếu lại qua ID.
2. **Environment (môi trường chạy):** nơi phiên thực thi — cloud sandbox do Anthropic quản lý (có gói phần mềm và quyền mạng cấu hình sẵn) hoặc self-hosted sandbox trên hạ tầng của bạn.
3. **Session (phiên làm việc):** một thực thể agent đang chạy trong một environment cho một tác vụ cụ thể, giữ hệ thống tệp và lịch sử bền vững.
4. **Events (sự kiện):** thông điệp hai chiều giữa ứng dụng và agent (tin nhắn người dùng, lệnh tool, trạng thái), phát về theo SSE (Server-Sent Events). Bạn có thể gửi thêm sự kiện để điều hướng hoặc ngắt agent giữa chừng.

### Công cụ tích hợp và kịch bản phù hợp

Managed Agents cung cấp sẵn Bash, thao tác tệp (đọc, ghi, sửa, glob, grep), tìm kiếm/tải web và kết nối MCP server, đồng thời tự bật prompt caching và compaction. Hãy chọn Managed Agents khi cần tác vụ chạy dài, hệ thống tệp giữ trạng thái qua nhiều lượt, chạy theo lịch cron, hoặc muốn giảm công vận hành sandbox.

## Lưu ý

- **Trạng thái beta:** mọi endpoint Managed Agents đều yêu cầu header `anthropic-beta: managed-agents-2026-04-01` (SDK tự gắn); hành vi có thể còn được tinh chỉnh giữa các bản phát hành.
- **Lưu giữ dữ liệu và ZDR:** vì session lưu lịch sử và sandbox phía server, bản cloud **không thuộc diện Zero Data Retention (ZDR)** hay HIPAA BAA (ngoại lệ là bản *self-hosted Managed Agents*). Bạn có thể xoá session và tệp tải lên qua API bất cứ lúc nào.
- Nếu ứng dụng chỉ cần vài lượt hỏi đáp đơn giản, độ trễ thấp hoặc vòng lặp tuỳ biến hoàn toàn, Messages API vẫn gọn và dễ kiểm soát hơn.

## Tự kiểm tra

1. Trong Claude Managed Agents, thành phần nào lưu cấu hình model, system prompt, tools và skills để tái sử dụng?
   - A. Session
   - B. Agent
   - C. Event
   - D. Transport
2. Khi nào nên ưu tiên Claude Managed Agents thay vì tự xây vòng lặp trên Messages API?
   - A. Khi cần tác vụ chạy dài, bất đồng bộ, có sẵn sandbox và quản lý ngữ cảnh.
   - B. Khi bắt buộc Zero Data Retention trên cloud Anthropic.
   - C. Khi chỉ phân loại một câu văn bản trong một lượt đơn.
   - D. Khi không cần dùng tool nào.
3. Phát biểu nào đúng về bản cloud của Claude Managed Agents?
   - A. Đã ra khỏi beta và không cần beta header.
   - B. Không lưu lịch sử hội thoại trên server.
   - C. Đang beta (`managed-agents-2026-04-01`) và không thuộc diện ZDR vì session có trạng thái phía server.
   - D. Chỉ hỗ trợ model Haiku.

<details>
<summary>Đáp án</summary>

1. B: Agent định nghĩa cấu hình tái sử dụng và được tham chiếu qua ID khi tạo từng Session.
2. A: Managed Agents phù hợp cho tác vụ chạy dài, bất đồng bộ mà không cần tự dựng vòng lặp hay sandbox.
3. C: Managed Agents đang ở beta với header `managed-agents-2026-04-01` và bản cloud không thuộc diện ZDR do lưu trạng thái session phía server.

</details>

## Nguồn

- [Claude Platform 101](https://academy.claude.com/courses/claude-platform-101)
- [Claude Managed Agents overview](https://platform.claude.com/docs/en/managed-agents/overview)
- Viết dựa trên tài liệu chính thức, không xem được nội dung bài giảng.

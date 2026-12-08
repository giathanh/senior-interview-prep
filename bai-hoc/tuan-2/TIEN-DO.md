# Tuần 2: Tool use và prompt engineering: tiến độ

Worktree: `../senior-interview-prep-tuan-2` · Nhánh: `bai-hoc/tuan-2` · Mọi đường dẫn bên dưới tính từ `bai-hoc/tuan-2/`

## Nguồn

- **B**: Building with the Claude API · <https://academy.claude.com/courses/building-with-the-claude-api>
- **C**: Tool use with the Messages API · <https://academy.claude.com/courses/tool-use-with-the-messages-api>
- **D**: Prompt engineering (tài liệu chính thức) · <https://docs.anthropic.com>

**Trạng thái:** ⬜ chưa làm · ✅ xong · ⚠️ xong nhưng thiếu nguồn hoặc có chỗ chưa chắc (ghi lý do vào Ghi chú bàn giao)

**↪** trong cột Ghi chú: bài trùng, chỉ viết phần bổ sung 100–250 từ và link tới bài chính.

## Thứ tự phiên

Mỗi phiên làm đúng một nhóm, theo thứ tự dưới đây.

1. Nhóm **B4-1** (6 bài)
2. Nhóm **B4-2** (6 bài)
3. Nhóm **C** (8 bài)
4. Nhóm **D** (6 bài)
5. Nhóm **OT** (1 bài)

## Nhóm B4-1

| Mã | Bài gốc | File | Ghi chú | Trạng thái |
|---|---|---|---|---|
| W2-B4-01 | Introducing tool use | `B4-tool-use/01-introducing-tool-use.md` | Bài chính về tool use | ✅ |
| W2-B4-02 | Project overview | `B4-tool-use/02-project-overview.md` |  | ✅ |
| W2-B4-03 | Tool functions | `B4-tool-use/03-tool-functions.md` |  | ✅ |
| W2-B4-04 | Tool schemas | `B4-tool-use/04-tool-schemas.md` |  | ✅ |
| W2-B4-05 | Handling message blocks | `B4-tool-use/05-handling-message-blocks.md` |  | ✅ |
| W2-B4-06 | Sending tool results | `B4-tool-use/06-sending-tool-results.md` | Nhấn mạnh tool_use_id và is_error | ✅ |

## Nhóm B4-2

| Mã | Bài gốc | File | Ghi chú | Trạng thái |
|---|---|---|---|---|
| W2-B4-07 | Multi-turn conversations with tools | `B4-tool-use/07-multi-turn-conversations-with-tools.md` |  | ✅ |
| W2-B4-08 | Implementing multiple turns | `B4-tool-use/08-implementing-multiple-turns.md` |  | ✅ |
| W2-B4-09 | Using multiple tools | `B4-tool-use/09-using-multiple-tools.md` |  | ✅ |
| W2-B4-10 | Fine grained tool calling | `B4-tool-use/10-fine-grained-tool-calling.md` | eager_input_streaming | ✅ |
| W2-B4-11 | The text edit tool | `B4-tool-use/11-the-text-edit-tool.md` |  | ✅ |
| W2-B4-12 | The web search tool | `B4-tool-use/12-the-web-search-tool.md` | API mới: web_search_20260209 | ✅ |

## Nhóm C

| Mã | Bài gốc | File | Ghi chú | Trạng thái |
|---|---|---|---|---|
| W2-C01 | Creating tools that Claude picks | `C-tool-use-messages-api/01-creating-tools-that-claude-picks.md` |  | ✅ |
| W2-C02 | Strict tool use: Stop rejecting your own calls | `C-tool-use-messages-api/02-strict-tool-use-stop-rejecting-your-own-calls.md` | API mới: tool_choice any/tool lỗi 400 trên Opus 5.5, Sonnet 5.5 | ✅ |
| W2-C03 | Parallel tool calling: Cut the latency | `C-tool-use-messages-api/03-parallel-tool-calling-cut-the-latency.md` |  | ✅ |
| W2-C04 | Streaming tool calls: No more frozen spinners | `C-tool-use-messages-api/04-streaming-tool-calls-no-more-frozen-spinners.md` | ↪ W2-B4-10, bổ sung phần tự kiểm tra input | ✅ |
| W2-C05 | Code execution: Claude runs the code it writes | `C-tool-use-messages-api/05-code-execution-claude-runs-the-code-it-writes.md` |  | ✅ |
| W2-C06 | Web search: Answers from the sites you trust | `C-tool-use-messages-api/06-web-search-answers-from-the-sites-you-trust.md` | ↪ W2-B4-12, bổ sung allowed_domains | ✅ |
| W2-C07 | Computer use: Automate desktop software with no API | `C-tool-use-messages-api/07-computer-use-automate-desktop-software-with-no-api.md` | API mới: computer_toolset_20260801 | ✅ |
| W2-C08 | Cut the cost of tool-heavy workflows | `C-tool-use-messages-api/08-cut-the-cost-of-tool-heavy-workflows.md` |  | ✅ |

## Nhóm D

| Mã | Bài gốc | File | Ghi chú | Trạng thái |
|---|---|---|---|---|
| W2-D01 | Quy trình: tiêu chí thành công, eval và lặp | `D-prompt-engineering-docs/01-quy-trinh-tieu-chi-thanh-cong-eval-va-lap.md` | Không lặp W1-B3 | ✅ |
| W2-D02 | System prompt và vai trò | `D-prompt-engineering-docs/02-system-prompt-va-vai-tro.md` |  | ✅ |
| W2-D03 | Chia nhỏ tác vụ (prompt chaining) | `D-prompt-engineering-docs/03-chia-nho-tac-vu-prompt-chaining.md` |  | ✅ |
| W2-D04 | Làm việc với context dài | `D-prompt-engineering-docs/04-lam-viec-voi-context-dai.md` |  | ✅ |
| W2-D05 | Giảm bịa thông tin và tăng tính nhất quán | `D-prompt-engineering-docs/05-giam-bia-thong-tin-va-tang-tinh-nhat-quan.md` |  | ✅ |
| W2-D06 | Viết prompt cho model mới (thinking, effort, chỉ dẫn tích cực) | `D-prompt-engineering-docs/06-viet-prompt-cho-model-moi.md` |  | ✅ |

## Nhóm OT

| Mã | Bài gốc | File | Ghi chú | Trạng thái |
|---|---|---|---|---|
| W2-OT | Ôn tập tuần 2 (15 câu) | `on-tap-tuan-2.md` | Chỉ đọc mục 'Bạn sẽ học được gì', 'Lưu ý' và 'Tự kiểm tra' của các bài trong tuần | ✅ |

## Ghi chú bàn giao

Mỗi phiên thêm một mục khi kết thúc: ngày, nhóm, bài đã xong, bài ⚠️ và lý do, thuật ngữ mới đề xuất, việc phiên sau cần biết.

<!-- Thêm mục mới bên dưới dòng này -->

### 2026-11-27 · Nhóm B4-1

- **Đã xong (6/6):** `W2-B4-01`, `W2-B4-02`, `W2-B4-03`, `W2-B4-04`, `W2-B4-05`, `W2-B4-06`.
- **Bài ⚠️:** Không có. Cả 6 bài đều đọc được trực tiếp trang bài giảng gốc trên `academy.claude.com` và đối chiếu tài liệu chính thức trên `platform.claude.com`.
- **Thuật ngữ mới đề xuất:**
  - `client tool` → `client tool (công cụ phía client)`: Công cụ do ứng dụng của bạn thực thi sau khi Claude trả về khối `tool_use`.
  - `tool function` → `tool function (hàm công cụ)`: Hàm nghiệp vụ thuần trong ứng dụng chạy khi xử lý yêu cầu gọi công cụ.
  - `strict tool use` → `strict tool use`: Chế độ `strict: true` trên định nghĩa tool, bắt buộc `additionalProperties: false` để đầu vào khớp tuyệt đối JSON schema.
- **Việc phiên sau cần biết:**
  - Tiếp tục **Nhóm B4-2** (`W2-B4-07` → `W2-B4-12`), không làm sang nhóm C.
  - Các đường dẫn `docs.anthropic.com` hiện chuyển hướng sang `platform.claude.com/docs/en/agents-and-tools/tool-use/...` (có sẵn bản `.md`).
  - Lưu ý API 11/2026 cho B4-2: `W2-B4-10` nhấn mạnh `eager_input_streaming`; `W2-B4-12` dùng `web_search_20260209`; mọi code dùng `claude-opus-5-5` và giữ nguyên `response.content` (bao gồm khối `thinking`).

### 2026-11-27 · Nhóm B4-2

- **Đã xong (6/6):** `W2-B4-07`, `W2-B4-08`, `W2-B4-09`, `W2-B4-10`, `W2-B4-11`, `W2-B4-12`.
- **Bài ⚠️:** Không có. Cả 6 bài đều đọc được trực tiếp bài giảng trên `academy.claude.com` và đối chiếu tài liệu 11/2026 trên `platform.claude.com`.
- **Thuật ngữ mới đề xuất:**
  - `fine-grained tool streaming` → `fine-grained tool streaming`: Truyền mảnh JSON tham số công cụ ngay khi sinh bằng `eager_input_streaming: true`, bỏ đệm và kiểm tra cú pháp phía server.
  - `dynamic filtering` → `dynamic filtering (lọc động)`: Cơ chế trong `web_search_20260209` tự lọc kết quả tìm kiếm bằng mã trước khi đưa vào context window.
  - `pause_turn` → `pause_turn`: Giá trị `stop_reason` khi vòng lặp tool phía server tạm dừng và cần gửi lại nguyên tin nhắn `assistant` để chạy tiếp.
- **Việc phiên sau cần biết:**
  - Tiếp tục **Nhóm C** (`W2-C01` → `W2-C08`, khoá `tool-use-with-the-messages-api`), không làm sang nhóm D.
  - Có 2 bài trùng (**↪**, viết ngắn 100–250 từ theo mẫu bài trùng): `W2-C04` (↪ `../B4-tool-use/10-fine-grained-tool-calling.md`, bổ sung phần tự kiểm tra input) và `W2-C06` (↪ `../B4-tool-use/12-the-web-search-tool.md`, bổ sung `allowed_domains`).
  - Lưu ý API 11/2026 cho Nhóm C: `W2-C02` nhấn mạnh `tool_choice` kiểu `any`/ép một tool cụ thể trả lỗi 400 trên `claude-opus-5-5` và `claude-sonnet-5-5` (dùng `auto` kết hợp `strict: true`); `W2-C07` dùng `computer_toolset_20260801`.

### 2026-11-27 · Nhóm C

- **Đã xong (8/8):** `W2-C01`, `W2-C02`, `W2-C03`, `W2-C04` (↪ `W2-B4-10`), `W2-C05`, `W2-C06` (↪ `W2-B4-12`), `W2-C07`, `W2-C08`.
- **Bài ⚠️:** Không có. Cả 8 bài đều đọc được trực tiếp trang bài giảng trên `academy.claude.com/courses/tool-use-with-the-messages-api` và đối chiếu tài liệu chính thức 11/2026 trên `platform.claude.com`.
- **Thuật ngữ mới đề xuất:**
  - `grammar-constrained sampling` → `grammar-constrained sampling (lấy mẫu ràng buộc theo văn phạm)`: Cơ chế API biên dịch JSON Schema thành văn phạm để chỉ cho phép mô hình chọn token khớp lược đồ khi bật `strict: true`.
  - `client toolset` → `client toolset`: Một mục khai báo gộp nhiều công cụ thành viên chạy phía client (như `computer_toolset_20260801`, không có `name`, nhận diện qua `toolset_name`).
  - `programmatic tool calling` → `programmatic tool calling (gọi công cụ qua kịch bản)`: Chế độ Claude viết kịch bản chạy trong container `code_execution` để gọi các công cụ có `allowed_callers`, giữ kết quả trung gian ngoài ngữ cảnh Claude.
  - `automatic caching` → `automatic caching`: Đặt một `cache_control` ở cấp ngoài cùng của request để API tự di chuyển điểm lưu đệm theo lịch sử hội thoại.
- **Việc phiên sau cần biết:**
  - Tiếp tục **Nhóm D** (`W2-D01` → `W2-D06`, thư mục `D-prompt-engineering-docs/`, nguồn từ tài liệu chính thức `platform.claude.com/docs/en/...` — lưu ý `docs.anthropic.com` chuyển hướng sang `platform.claude.com` có sẵn bản `.md`). Không làm sang Nhóm OT trong cùng phiên.
  - Lưu ý nội dung cho Nhóm D: `W2-D01` tránh lặp lại nội dung `W1-B3`; `W2-D06` cần bám sát API 11/2026 cho model mới (`thinking: {type: "adaptive"}`, không dùng `budget_tokens` hay `temperature`/`top_p`/`top_k`, điều khiển độ sâu suy luận bằng `output_config.effort`, không dùng prefill mà dùng structured outputs).

### 2026-12-08 · Nhóm D

- **Đã xong (6/6):** `W2-D01`, `W2-D02`, `W2-D03`, `W2-D04`, `W2-D05`, `W2-D06`.
- **Bài ⚠️:** Không có. Nhóm D không có bài giảng trên Claude Academy. Cả 6 bài viết từ tài liệu chính thức `platform.claude.com` (bản `.md`) và ghi rõ trong mục Nguồn.
- **Lưu ý về nguồn:** Tài liệu prompt engineering đã được gộp. Các trang cũ `system-prompts`, `chain-prompts`, `long-context-tips` chuyển hướng về các mục trong `claude-prompting-best-practices`, và `define-success` chuyển hướng về `develop-tests`. Bài dùng link anchor tới các mục đó.
- **Link chưa chạy trên nhánh này:** `W2-D01` link tới `../../tuan-1/B2-prompt-evaluation/01-prompt-evaluation.md` và `../../tuan-1/B3-prompt-engineering/01-prompt-engineering.md`. Hai file này có trên `main` nhưng nhánh `bai-hoc/tuan-2` tách ra trước khi tuần 1 được merge, nên link chỉ chạy sau khi merge tuần 2 vào `main`.
- **Thuật ngữ mới đề xuất:**
  - `mid-conversation system message` → `mid-conversation system message (system message giữa hội thoại)`: Tin nhắn `role: "system"` thêm vào `messages` để bổ sung chỉ dẫn mang thẩm quyền operator mà không phá prompt cache.
  - `prompt chaining` → `prompt chaining (nối chuỗi prompt)`: Chia tác vụ thành nhiều lời gọi API nối tiếp, đầu ra bước trước là đầu vào bước sau.
  - `self-correction chain` → `chuỗi tự sửa lỗi (self-correction)`: Viết nháp → review theo tiêu chí → sửa, mỗi bước một request.
  - `best-of-N` → `best-of-N`: Chạy một prompt nhiều lần và so sánh, kết quả mâu thuẫn là dấu hiệu bịa thông tin.
  - `operator` → `operator (bên vận hành ứng dụng)`: Bên viết system prompt, có thẩm quyền cao hơn người dùng cuối.
- **Việc phiên sau cần biết:**
  - Tiếp tục **Nhóm OT** (`W2-OT`, file `on-tap-tuan-2.md`, 15 câu). Chỉ đọc các mục "Bạn sẽ học được gì", "Lưu ý", "Tự kiểm tra" của 26 bài trong tuần.
  - Các điểm API nên có trong đề ôn: `thinking: {"type": "disabled"}` và `budget_tokens` trả lỗi 400 trên `claude-opus-5-5`; `effort` mặc định `medium` trên Opus 5.5 (`high` trên đa số model khác); system message giữa hội thoại không được là phần tử đầu tiên của `messages`; tài liệu dài đặt trước, câu hỏi đặt sau; citations không dùng chung với structured outputs.

### 2026-12-08 · Nhóm OT

- **Đã xong (1/1):** `W2-OT` (`on-tap-tuan-2.md`, 15 câu). Tuần 2 đã xong toàn bộ 27/27 bài.
- **Bài ⚠️:** Không có.
- **Cách làm:** Chỉ đọc mục "Bạn sẽ học được gì", "Lưu ý", phần đáp án của "Tự kiểm tra" và "Phần bổ sung" (bài trùng) của 26 bài. Câu hỏi được viết mới theo dạng tình huống, mỗi câu gộp kiến thức của 1–3 bài: 6 câu nhóm B4, 5 câu nhóm C, 4 câu nhóm D. Đáp án có link về bài gốc.
- **Độ dài:** Phần ngoài câu hỏi khoảng 455 từ. Tính cả 15 câu và đáp án là khoảng 1.650 từ, vượt mức 900 của bài thường vì yêu cầu 15 câu. Chưa có quy định độ dài riêng cho bài ôn tập (tuần 1 chưa làm bài OT để đối chiếu).
- **Thuật ngữ mới đề xuất:** Không có.
- **Việc sau khi xong tuần (người dùng):**
  - Review cuối tuần theo `PROMPT-PHIEN.md`, rồi mở PR `bai-hoc/tuan-2` → `main`.
  - Sau khi merge: gộp thuật ngữ mới từ các mục bàn giao vào `THUAT-NGU.md`. Hai link sang tuần 1 trong `W2-D01` sẽ mở được sau khi merge.
  - Nên chốt một quy định độ dài cho bài ôn tập trong `PLAN.md` hoặc `MAU-BAI-HOC.md` trước khi làm OT của các tuần khác.

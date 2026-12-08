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

## Thuật ngữ bổ sung từ tuần 1–4

Gộp từ mục "Ghi chú bàn giao" trong `TIEN-DO.md` của 4 tuần, đã bỏ trùng và chia theo chủ đề.

### API, model và context

| Tiếng Anh | Cách dùng trong bài | Giải thích ngắn |
|---|---|---|
| Managed Agents | Managed Agents | Hạ tầng agent dựng sẵn do Anthropic quản lý; session và sandbox chạy phía server |
| interleaved thinking | interleaved thinking (suy luận xen kẽ) | Model suy luận giữa các lượt gọi tool |
| thinking signature | signature của thinking | Chuỗi mã hoá đi kèm block `thinking`, phải gửi lại nguyên vẹn ở lượt sau |
| redacted thinking | `redacted_thinking` | Block suy luận bị hệ thống an toàn che, nội dung mã hoá trong `data`; phải gửi lại nguyên vẹn |
| visual token | token ảnh | Ô 28×28 px; một ảnh tốn khoảng ⌈rộng/28⌉ × ⌈cao/28⌉ token |
| prefill | prefill (điền sẵn lượt assistant) | Kỹ thuật cũ để ép định dạng; trả lỗi 400 trên model mới |
| constrained decoding / grammar-constrained sampling | constrained decoding (giải mã ràng buộc) | Biên dịch JSON Schema thành văn phạm để chỉ sinh token khớp schema |
| Server-Sent Events (SSE) | SSE | Phản hồi HTTP `text/event-stream` giữ mở để server đẩy từng sự kiện; dùng cho streaming và MCP |
| pause_turn | `pause_turn` | `stop_reason` khi vòng lặp tool phía server tạm dừng; gửi lại tin nhắn `assistant` để chạy tiếp |
| context rot | context rot | Độ chính xác giảm khi context quá dài và nhiều nhiễu |
| compaction | compaction (nén context) | Thay các lượt cũ bằng bản tóm tắt khi context gần đầy (phía server trên API, `/compact` trong Claude Code) |
| context editing | context editing | Xoá phía server `tool_result` hoặc `thinking` cũ mà không sửa lịch sử ở client |
| automatic caching | automatic caching | Đặt một `cache_control` ở cấp ngoài cùng; API tự dời điểm cache theo hội thoại |
| cache breakpoint | cache breakpoint (điểm cache) | Block gắn `cache_control`; cache gồm mọi thứ từ đầu request đến hết block này, tối đa 4 điểm mỗi request |
| TTL (time to live) | TTL (thời gian sống của cache) | Mặc định 5 phút, làm mới miễn phí mỗi lần đọc trúng; tuỳ chọn 1 giờ với giá ghi cao hơn |
| lookback window | cửa sổ đọc lùi | Khi tiền tố tại breakpoint không khớp, API lùi tối đa 20 block để tìm mục cache đã ghi trước đó |
| mid-conversation system message | system message giữa hội thoại | Tin nhắn `role: "system"` trong `messages` để thêm chỉ dẫn của operator mà không phá cache; chỉ một số model hỗ trợ, mặc định vẫn dùng tham số `system` |
| operator | operator (bên vận hành) | Bên viết system prompt, có thẩm quyền cao hơn người dùng cuối |
| Zero Data Retention (ZDR) | ZDR | Chế độ không lưu dữ liệu sau khi xử lý request |
| accuracy floor | ngưỡng độ chính xác | Mức tối thiểu model phải đạt trên eval mới được đưa vào so sánh |
| cost per completed task | chi phí cho mỗi tác vụ hoàn thành | Tiêu chí so model, tính cả chi phí các lần thử lại |
| deprecated | deprecated (lỗi thời) | Vẫn chạy nhưng không nên dùng cho thiết kế mới |

### Tool use

| Tiếng Anh | Cách dùng trong bài | Giải thích ngắn |
|---|---|---|
| client tool | client tool (công cụ phía client) | Tool do ứng dụng của bạn chạy sau khi nhận block `tool_use` |
| tool function | tool function (hàm công cụ) | Hàm nghiệp vụ chạy khi xử lý một lời gọi tool |
| strict tool use | strict tool use | `strict: true` trên định nghĩa tool; schema bắt buộc có `additionalProperties: false` |
| fine-grained tool streaming | fine-grained tool streaming | Stream từng mảnh JSON input của tool nhờ `eager_input_streaming: true` |
| toolset / client toolset | toolset | Một mục trong `tools` cung cấp nhiều tool con, ví dụ `computer_toolset_20260801` |
| programmatic tool calling | programmatic tool calling (gọi tool qua script) | Claude viết script chạy trong `code_execution` để gọi tool, giữ kết quả trung gian ngoài context |
| dynamic filtering | dynamic filtering (lọc động) | Web search và web fetch bản mới tự lọc kết quả bằng code trước khi đưa vào context |
| container | container (sandbox chạy code) | Môi trường cách ly, không có mạng, nơi code execution chạy; dùng lại được qua `container.id`, hết hạn sau 30 ngày |
| `$OUTPUT_DIR` | `$OUTPUT_DIR` | Thư mục trong container; file đặt ở đây được trả về dạng `file_id` để tải bằng Files API |

### Prompt engineering

| Tiếng Anh | Cách dùng trong bài | Giải thích ngắn |
|---|---|---|
| prompt engineering | prompt engineering | Thiết kế và tinh chỉnh prompt để đầu ra ổn định theo tiêu chí |
| zero-shot / one-shot / few-shot (multishot) | zero-shot / one-shot / few-shot | Prompt không có ví dụ / có 1 ví dụ / có vài ví dụ (thường 3–5) |
| prompt chaining | prompt chaining (nối chuỗi prompt) | Chia tác vụ thành nhiều lời gọi nối tiếp; đầu ra bước trước là đầu vào bước sau |
| gate | gate (cổng kiểm tra) | Bước kiểm tra bằng code giữa hai bước trong chuỗi |
| self-correction chain | chuỗi tự sửa lỗi | Viết nháp → review theo tiêu chí → sửa, mỗi bước một request |
| best-of-N | best-of-N | Chạy một prompt nhiều lần rồi so sánh; kết quả mâu thuẫn là dấu hiệu bịa thông tin |

### RAG

| Tiếng Anh | Cách dùng trong bài | Giải thích ngắn |
|---|---|---|
| chunk overlap | chunk overlap (độ chồng lấp) | Phần trùng giữa hai đoạn liên tiếp để không đứt ý ở điểm cắt |
| vector store | vector store (kho vector) | Kho lưu embedding và metadata để tìm lân cận gần nhất |
| cosine similarity | cosine similarity (độ tương đồng cosin) | Đo góc giữa hai vector; bằng tích vô hướng khi vector đã chuẩn hoá |
| lexical search / BM25 | tìm kiếm từ khoá (BM25) | Xếp hạng theo từ khoá, cải tiến từ TF-IDF bằng bão hoà tần suất và chuẩn hoá độ dài |
| hybrid search | hybrid search (tìm kiếm lai) | Chạy song song chỉ mục embedding và chỉ mục BM25 |
| Reciprocal Rank Fusion (RRF) | RRF | Gộp nhiều danh sách theo thứ hạng (`1 / (k + rank)`), không phụ thuộc thang điểm |
| reranking | reranking (xếp hạng lại) | Chấm lại tập ứng viên rộng để lấy top-K trước khi đưa vào prompt |
| Contextual Retrieval | Contextual Retrieval | Gắn một đoạn ngữ cảnh ngắn vào đầu mỗi chunk trước khi tạo embedding và chỉ mục BM25 |

### Eval

| Tiếng Anh | Cách dùng trong bài | Giải thích ngắn |
|---|---|---|
| rubric | rubric (thang tiêu chí) | Tiêu chí chấm rõ ràng cho LLM judge hoặc người chấm |
| held-out test set | tập giữ lại | Tập test không dùng khi sửa prompt, chỉ dùng để xác nhận lần cuối |
| synthetic data | dữ liệu tổng hợp | Dữ liệu test do model sinh từ vài ví dụ mẫu |
| hybrid grading | chấm hai tầng | Code lọc ràng buộc cứng, LLM judge chấm chất lượng nội dung |
| golden set | bộ đáp án mong đợi | Tập đầu vào kèm kết quả đúng, ví dụ `golden.json` |
| smoke eval | smoke eval | Bộ eval rút gọn chạy ở mỗi PR |
| drift | drift (trôi chất lượng) | Chất lượng giảm dần theo thời gian dù code không đổi |
| regression | hồi quy | Case từng đúng nay sai sau một thay đổi |

### MCP

| Tiếng Anh | Cách dùng trong bài | Giải thích ngắn |
|---|---|---|
| JSON-RPC (request / response / notification) | JSON-RPC | Định dạng thông điệp của MCP; request có `id` và cần trả lời, response mang cùng `id`, notification không có `id` và không được trả lời |
| notification | notification (thông báo) | Thông điệp một chiều, không có `id`, bên nhận không phản hồi |
| progress token | progress token | Mã client gắn vào request để nối `notifications/progress` với đúng request |
| MCP Inspector | MCP Inspector | Công cụ chính thức để gọi thử tool, resource, prompt của một server |
| STDIO | STDIO | Transport chạy server như tiến trình con; stdout chỉ dành cho JSON-RPC, log ghi ra stderr |
| ToolError / MCPError | ToolError / MCPError | Lỗi trong tool mà model đọc được / lỗi ở tầng giao thức |
| resource template | resource template | Resource có URI chứa tham số, ví dụ `docs://documents/{doc_id}` |
| MIME type | MIME type | Nhãn kiểu nội dung (`text/plain`, `application/json`) để client biết cách đọc |
| model- / application- / user-controlled | do model / ứng dụng / người dùng điều khiển | Bên quyết định dùng tool (model), resource (ứng dụng), prompt (người dùng) |
| roots | roots | Danh sách thư mục `file://` client báo cho server; chỉ để thông tin, không phải ranh giới bảo mật |
| path traversal | path traversal | Dùng `../` hoặc symlink để thoát khỏi thư mục được phép |
| human in the loop | human in the loop (người duyệt) | Con người xác nhận trước khi hệ thống hành động |
| multi-round-trip request / InputRequiredResult | request nhiều vòng | Cơ chế của giao thức `2026-07-28`: server trả yêu cầu đầu vào trong kết quả, client gửi lại request gốc kèm câu trả lời |
| requestState | `requestState` | Chuỗi mờ server niêm phong, client gửi lại nguyên văn trong request nhiều vòng |
| session ID | `Mcp-Session-Id` | Mã phiên của giao thức cũ; đã bỏ ở `2026-07-28` |
| stateless | stateless (không giữ trạng thái) | Server không giữ trạng thái giữa các request; mỗi request tự đủ thông tin |
| horizontal scaling | scale ngang | Chạy nhiều instance giống nhau sau load balancer |
| load balancer / sticky session | load balancer / sticky session | Bộ chia request / ép request của cùng phiên về cùng instance |

### Agent và workflow

| Tiếng Anh | Cách dùng trong bài | Giải thích ngắn |
|---|---|---|
| agentic system | hệ thống agentic | Tên chung cho cả workflow lẫn agent |
| augmented LLM | augmented LLM | LLM có thêm retrieval, tool và bộ nhớ; khối nền của hệ thống agentic |
| routing | routing (định tuyến) | Phân loại đầu vào rồi chuyển tới **một** nhánh chuyên biệt |
| parallelization (sectioning / voting) | parallelization (song song hoá) | Chia việc độc lập chạy song song / chạy cùng việc nhiều lần rồi gộp ý kiến |
| orchestrator-workers | orchestrator-workers | LLM điều phối tự chia việc con lúc chạy, giao cho các LLM thợ rồi tổng hợp |
| evaluator-optimizer | evaluator-optimizer | Một lời gọi tạo kết quả, lời gọi khác chấm và góp ý, lặp đến khi đạt |
| ACI (agent-computer interface) | ACI | Giao diện giữa agent và tool; thiết kế kỹ như giao diện người dùng |
| environment inspection | quan sát môi trường | Agent kiểm tra hệ quả sau mỗi hành động (đọc file, ảnh màn hình, kết quả tool) |
| poka-yoke | poka-yoke (chống dùng sai) | Thiết kế tham số tool sao cho khó dùng sai |

### Claude Code: subagent, skill, hook, plugin

| Tiếng Anh | Cách dùng trong bài | Giải thích ngắn |
|---|---|---|
| main thread | luồng chính | Hội thoại chính với người dùng, nơi quyết định giao việc cho subagent |
| input prompt | lời giao việc | Prompt luồng chính viết để khởi động subagent, định hướng bởi `description` |
| transcript | transcript | File lưu toàn bộ hội thoại của subagent, tách khỏi context chính |
| frontmatter | frontmatter | Khối YAML giữa hai dòng `---` ở đầu file markdown, chứa cấu hình |
| anti-pattern | anti-pattern (phản mẫu) | Cách làm phổ biến nhưng gây hại |
| SKILL.md | `SKILL.md` | File chính bắt buộc của một skill |
| Agent Skills open standard | chuẩn mở Agent Skills | Chuẩn định dạng skill, dùng được ngoài Claude Code |
| semantic matching | khớp theo ý nghĩa | So yêu cầu với `description` theo ý, không cần trùng từ |
| progressive disclosure | progressive disclosure (nạp dần thông tin) | Ban đầu chỉ nạp `name` và `description`, nạp `SKILL.md` khi khớp, đọc file phụ khi cần |
| allowed-tools / disallowed-tools | `allowed-tools` / `disallowed-tools` | Cấp quyền trước cho tool khi skill chạy (không giới hạn) / lấy bớt tool |
| preload skill | preload skill | Nạp sẵn skill vào subagent qua trường `skills` |
| verification skill | skill kiểm chứng | Skill hướng dẫn Claude tự kiểm tra kết quả; vẫn là chỉ dẫn, không bảo đảm chạy |
| custom command | custom command (lệnh tuỳ chỉnh) | Lệnh `/` do người dùng định nghĩa, nay gộp vào skill |
| deterministic | tất định | Luôn xảy ra khi điều kiện xảy ra; hook tất định, chỉ dẫn thì không |
| matcher | matcher | Bộ lọc tên tool quyết định hook nào chạy |
| managed settings | managed settings | Cấu hình do quản trị viên triển khai, ưu tiên cao nhất |
| permission rules | luật quyền (allow, ask, deny) | Luật cho phép, hỏi hoặc chặn tool; deny luôn được xét trước |
| plan mode | plan mode (chế độ lập kế hoạch) | Claude đọc và lập kế hoạch, không sửa file |
| classifier | classifier | Model phân loại xét rủi ro của hành động trong auto mode |
| checkpoint | checkpoint (điểm khôi phục) | Trạng thái lưu lại để quay về bằng `/rewind` |
| workspace trust | hộp thoại tin cậy thư mục | Bước xác nhận trước khi Claude Code chạy trong thư mục lạ |
| `/goal` | `/goal` | Điều kiện hoàn thành; một model khác đọc transcript để kiểm tra sau mỗi lượt |
| worktree | worktree | Bản checkout git riêng để chạy nhiều phiên song song |
| cloud scheduled task | tác vụ theo lịch trên cloud | Phiên Claude Code chạy theo lịch trên hạ tầng cloud (trước gọi là routine) |
| bare mode | `--bare` | Chạy không tương tác mà không nạp hook, skill, plugin, MCP, CLAUDE.md |
| plugin | plugin | Gói phân phối skill, subagent, hook, MCP server |
| marketplace | marketplace | Nơi liệt kê và phân phối plugin |
| TDD | TDD | Viết test trước rồi mới viết code |

### Bảo mật

| Tiếng Anh | Cách dùng trong bài | Giải thích ngắn |
|---|---|---|
| threat model | mô hình mối đe doạ | Mô tả ai tấn công, qua đâu, nhắm vào gì |
| indirect prompt injection | prompt injection gián tiếp | Chỉ dẫn độc hại nằm trong nội dung bên thứ ba (web, file, email) mà agent đọc |
| defense in depth | phòng thủ nhiều lớp | Kết hợp nhiều lớp bảo vệ, không dựa vào một lớp duy nhất |
| least privilege | đặc quyền tối thiểu | Chỉ cấp quyền vừa đủ cho việc cần làm |
| service account | service account | Danh tính không phải người, dùng cho tích hợp và CI |
| Workload Identity Federation (WIF) | WIF | Đổi danh tính của môi trường cloud/CI lấy token ngắn hạn thay cho API key tĩnh |
| workspace | workspace | Đơn vị chia tách key, hạn mức và quyền trong một tổ chức trên Claude Console |
| supply chain | chuỗi cung ứng | Rủi ro đến từ thành phần bên thứ ba như plugin hay MCP server |

### Ôn thi

| Tiếng Anh | Cách dùng trong bài | Giải thích ngắn |
|---|---|---|
| elimination | loại trừ đáp án | Gạch dần đáp án sai dựa trên các mẫu bẫy |
| flag / mark for review | đánh dấu để xem lại | Chọn tạm đáp án, đánh dấu và quay lại ở lượt sau |

# Tuần 3: Agents và MCP: tiến độ

Worktree: `../senior-interview-prep-tuan-3` · Nhánh: `bai-hoc/tuan-3` · Mọi đường dẫn bên dưới tính từ `bai-hoc/tuan-3/`

## Nguồn

- **B**: Building with the Claude API · <https://academy.claude.com/courses/building-with-the-claude-api>
- **E**: Introduction to Model Context Protocol · <https://academy.claude.com/courses/introduction-to-model-context-protocol>
- **F**: Model Context Protocol: Advanced topics · <https://academy.claude.com/courses/model-context-protocol-advanced-topics>
- **G**: Building effective agents (bài viết) · <https://www.anthropic.com/research/building-effective-agents>
- **H**: Introduction to subagents · <https://academy.claude.com/courses/introduction-to-subagents>
- **I**: Introduction to agent skills · <https://academy.claude.com/courses/introduction-to-agent-skills>

**Trạng thái:** ⬜ chưa làm · ✅ xong · ⚠️ xong nhưng thiếu nguồn hoặc có chỗ chưa chắc (ghi lý do vào Ghi chú bàn giao)

**↪** trong cột Ghi chú: bài trùng, chỉ viết phần bổ sung 100–250 từ và link tới bài chính.

## Thứ tự phiên

Mỗi phiên làm đúng một nhóm, theo thứ tự dưới đây.

1. Nhóm **B7-1** (5 bài)
2. Nhóm **B7-2** (6 bài)
3. Nhóm **F-1** (6 bài)
4. Nhóm **F-2** (5 bài)
5. Nhóm **B9-G** (8 bài)
6. Nhóm **H** (4 bài)
7. Nhóm **I** (6 bài)
8. Nhóm **OT** (1 bài)

## Nhóm B7-1

| Mã | Bài gốc | File | Ghi chú | Trạng thái |
|---|---|---|---|---|
| W3-B7-01 | Introducing MCP | `B7-mcp/01-introducing-mcp.md` | Bài chính về MCP cơ bản | ✅ |
| W3-B7-02 | MCP clients | `B7-mcp/02-mcp-clients.md` |  | ✅ |
| W3-B7-03 | Project setup | `B7-mcp/03-project-setup.md` |  | ✅ |
| W3-B7-04 | Defining tools with MCP | `B7-mcp/04-defining-tools-with-mcp.md` |  | ✅ |
| W3-B7-05 | The server inspector | `B7-mcp/05-the-server-inspector.md` |  | ✅ |

## Nhóm B7-2

| Mã | Bài gốc | File | Ghi chú | Trạng thái |
|---|---|---|---|---|
| W3-B7-06 | Implementing a client | `B7-mcp/06-implementing-a-client.md` |  | ✅ |
| W3-B7-07 | Defining resources | `B7-mcp/07-defining-resources.md` |  | ✅ |
| W3-B7-08 | Accessing resources | `B7-mcp/08-accessing-resources.md` |  | ✅ |
| W3-B7-09 | Defining prompts | `B7-mcp/09-defining-prompts.md` |  | ✅ |
| W3-B7-10 | Prompts in the client | `B7-mcp/10-prompts-in-the-client.md` |  | ✅ |
| W3-E01 | Bảng đối chiếu Introduction to MCP với module B7 | `E-intro-mcp/01-bang-doi-chieu-introduction-to-mcp-voi-module-b7.md` | ↪ W3-B7 (cả module). Một file duy nhất: bảng bài nào của khoá E ứng với bài nào của B7, cộng phần khác biệt | ✅ |

## Nhóm F-1

| Mã | Bài gốc | File | Ghi chú | Trạng thái |
|---|---|---|---|---|
| W3-F01 | Sampling | `F-mcp-advanced/01-sampling.md` |  | ✅ |
| W3-F02 | Sampling walkthrough | `F-mcp-advanced/02-sampling-walkthrough.md` | Tập trung vào code, không lặp lý thuyết của F01 | ✅ |
| W3-F03 | Log and progress notifications | `F-mcp-advanced/03-log-and-progress-notifications.md` |  | ✅ |
| W3-F04 | Notifications walkthrough | `F-mcp-advanced/04-notifications-walkthrough.md` | Tập trung vào code | ✅ |
| W3-F05 | Roots | `F-mcp-advanced/05-roots.md` |  | ✅ |
| W3-F06 | Roots walkthrough | `F-mcp-advanced/06-roots-walkthrough.md` | Tập trung vào code | ✅ |

## Nhóm F-2

| Mã | Bài gốc | File | Ghi chú | Trạng thái |
|---|---|---|---|---|
| W3-F07 | JSON message types | `F-mcp-advanced/07-json-message-types.md` |  | ✅ |
| W3-F08 | The STDIO transport | `F-mcp-advanced/08-the-stdio-transport.md` |  | ✅ |
| W3-F09 | The StreamableHTTP transport | `F-mcp-advanced/09-the-streamablehttp-transport.md` |  | ✅ |
| W3-F10 | StreamableHTTP in depth | `F-mcp-advanced/10-streamablehttp-in-depth.md` |  | ✅ |
| W3-F11 | State and the StreamableHTTP transport | `F-mcp-advanced/11-state-and-the-streamablehttp-transport.md` | Chế độ stateless và scale ngang | ✅ |

## Nhóm B9-G

| Mã | Bài gốc | File | Ghi chú | Trạng thái |
|---|---|---|---|---|
| W3-B9-01 | Agents and workflows | `B9-agents-workflows/01-agents-and-workflows.md` |  | ✅ |
| W3-B9-02 | Parallelization workflows | `B9-agents-workflows/02-parallelization-workflows.md` |  | ✅ |
| W3-B9-03 | Chaining workflows | `B9-agents-workflows/03-chaining-workflows.md` |  | ✅ |
| W3-B9-04 | Routing workflows | `B9-agents-workflows/04-routing-workflows.md` |  | ✅ |
| W3-B9-05 | Agents and tools | `B9-agents-workflows/05-agents-and-tools.md` |  | ✅ |
| W3-B9-06 | Environment inspection | `B9-agents-workflows/06-environment-inspection.md` |  | ✅ |
| W3-B9-07 | Workflows vs agents | `B9-agents-workflows/07-workflows-vs-agents.md` |  | ✅ |
| W3-G01 | Building effective agents | `G-building-effective-agents/01-building-effective-agents.md` | Bài viết, không phải khoá học. Tổng hợp 5 mẫu workflow và nguyên tắc agent | ✅ |

## Nhóm H

| Mã | Bài gốc | File | Ghi chú | Trạng thái |
|---|---|---|---|---|
| W3-H01 | What are subagents? | `H-subagents/01-what-are-subagents.md` |  | ✅ |
| W3-H02 | Creating a subagent | `H-subagents/02-creating-a-subagent.md` |  | ✅ |
| W3-H03 | Designing effective subagents | `H-subagents/03-designing-effective-subagents.md` |  | ✅ |
| W3-H04 | Using subagents effectively | `H-subagents/04-using-subagents-effectively.md` |  | ✅ |

## Nhóm I

| Mã | Bài gốc | File | Ghi chú | Trạng thái |
|---|---|---|---|---|
| W3-I01 | What are skills? | `I-agent-skills/01-what-are-skills.md` |  | ✅ |
| W3-I02 | Creating your first skill | `I-agent-skills/02-creating-your-first-skill.md` |  | ✅ |
| W3-I03 | Configuration and multi-file skills | `I-agent-skills/03-configuration-and-multi-file-skills.md` |  | ✅ |
| W3-I04 | Skills vs. other Claude Code features | `I-agent-skills/04-skills-vs-other-claude-code-features.md` |  | ✅ |
| W3-I05 | Sharing skills | `I-agent-skills/05-sharing-skills.md` |  | ✅ |
| W3-I06 | Troubleshooting skills | `I-agent-skills/06-troubleshooting-skills.md` |  | ✅ |

## Nhóm OT

| Mã | Bài gốc | File | Ghi chú | Trạng thái |
|---|---|---|---|---|
| W3-OT | Ôn tập tuần 3 (15 câu) | `on-tap-tuan-3.md` | Chỉ đọc mục 'Bạn sẽ học được gì', 'Lưu ý' và 'Tự kiểm tra' của các bài trong tuần | ✅ |

## Ghi chú bàn giao

Mỗi phiên thêm một mục khi kết thúc: ngày, nhóm, bài đã xong, bài ⚠️ và lý do, thuật ngữ mới đề xuất, việc phiên sau cần biết.

<!-- Thêm mục mới bên dưới dòng này -->

### 2026-12-08 · Nhóm B7-1

- **Bài đã xong:** W3-B7-01, W3-B7-02, W3-B7-03, W3-B7-04, W3-B7-05 (5/5 ✅).
- **Bài ⚠️:** Không có.
- **Thuật ngữ mới đề xuất:**
  - `JSON-RPC`: định dạng thông điệp yêu cầu/phản hồi mà MCP dùng ở lớp dữ liệu (`tools/list`, `tools/call`…).
  - `MCP Inspector`: công cụ chính thức có giao diện web/CLI để gọi thử tool, resource, prompt của một MCP server.
  - `STDIO`: transport chạy server như tiến trình con, trao đổi qua stdin/stdout (stdout dành riêng cho JSON-RPC, log phải ra stderr).
  - `ToolError`: lỗi trong tool mà model đọc được thông điệp (SDK Python bản 2), khác `MCPError` (lỗi giao thức).
- **Việc phiên sau cần biết:**
  - Nhóm tiếp theo là **B7-2** (`W3-B7-06` → `W3-B7-10` và `W3-E01`).
  - Trang bài của khoá B **đọc được không cần đăng nhập**, URL dạng `https://academy.claude.com/courses/building-with-the-claude-api/<slug>` (ví dụ `implementing-a-client`, `defining-resources`, `accessing-resources`, `defining-prompts`, `prompts-in-the-client`).
  - **SDK Python của MCP đã lên bản 2.** Bài giảng cài `"mcp[cli]<2"` và dùng `FastMCP`. Các bài đã viết theo bản 2 và ghi khác biệt vào mục Lưu ý. Tóm tắt API bản 2 (đã đối chiếu mã nguồn nhánh `main`):
    - Server: `from mcp.server import MCPServer`; `mcp = MCPServer("DocumentMCP")`; `@mcp.tool()`, `@mcp.resource("docs://...")`, `@mcp.prompt()`; tham số mô tả bằng `Annotated[str, Field(description=...)]`; lỗi cho model đọc dùng `from mcp.server.mcpserver.exceptions import ToolError`; `mcp.run(transport="stdio")`.
    - Client: `from mcp import Client, StdioServerParameters`; `async with Client(StdioServerParameters(command="uv", args=["run", "mcp_server.py"])) as c:`; các hàm `list_tools()`, `call_tool(name, arguments)`, `list_resources()`, `list_resource_templates()`, `read_resource(uri)`, `list_prompts()`, `get_prompt(name, arguments)`. Thuộc tính kết quả dạng snake_case: `.tools`, `tool.input_schema`, `.content`, `.structured_content`, `.is_error`, `.contents`, `.messages`. `ClientSession` vẫn còn nhưng là API cấp thấp (`client.session`).
    - Tài liệu SDK: `https://py.sdk.modelcontextprotocol.io/` (các trang `client/`, `servers/tools/`, `servers/handling-errors/`).
  - **Giao thức MCP bản mới nhất là `2026-07-28`:** không giữ trạng thái (không còn bắt tay `initialize`, có `server/discover`), và **đánh dấu deprecated sampling, roots và logging qua giao thức**. Điều này ảnh hưởng trực tiếp nhóm **F-1** (Sampling, Notifications, Roots) và nhóm **F-2** (StreamableHTTP, state): cần đọc trang `https://modelcontextprotocol.io/docs/learn/architecture` và ghi rõ trong Lưu ý của từng bài.
  - Bài B7-01 đến B7-05 viết từ trang bài gốc kết hợp tài liệu chính thức, qua kiểm tra 400–900 từ không tính code (862–889 từ), `py_compile` (Python 3.9.6) cho 3 bài có code Python (B7-02, B7-03, B7-04) và HTTP 200 cho toàn bộ link nguồn.

### 2026-12-08 · Nhóm B7-2

- **Bài đã xong:** W3-B7-06, W3-B7-07, W3-B7-08, W3-B7-09, W3-B7-10, W3-E01 (6/6 ✅).
- **Bài ⚠️:** Không có.
- **Thuật ngữ mới đề xuất:**
  - `resource template`: resource có URI chứa tham số trong ngoặc nhọn (`docs://documents/{doc_id}`), SDK tách tham số và truyền vào hàm.
  - `MIME type`: nhãn kiểu nội dung (`text/plain`, `application/json`) giúp client biết cách giải mã resource.
  - `model-controlled / application-controlled / user-controlled`: bên quyết định dùng tool (model), resource (ứng dụng), prompt (người dùng).
- **Việc phiên sau cần biết:**
  - Nhóm tiếp theo là **F-1** (`W3-F01` → `W3-F06`: Sampling, Notifications, Roots và các bài walkthrough).
  - Đã đối chiếu thêm API SDK Python bản 2 với mã nguồn: `@mcp.resource(uri, mime_type=...)` (mặc định `text/plain`, SDK không tự đoán; `list`/`dict` được chuyển thành JSON, `bytes` thành base64); `ResourceError` trong `mcp.server.mcpserver.exceptions`; `from mcp.server.mcpserver import Message, UserMessage, AssistantMessage`; `client.read_resource(uri: str)` trả `.contents` gồm `TextResourceContents`/`BlobResourceContents` (trường `mime_type`, `text`, `blob`, import từ `mcp.types`); `client.get_prompt(name, arguments: dict[str, str])` trả `.messages` (mỗi tin có `role`, `content`).
  - **Lưu ý cho nhóm F-1:** giao thức `2026-07-28` đã deprecated sampling, roots và logging qua giao thức (xem ghi chú phiên B7-1). SDK bản 2 vẫn có `sampling_callback`, `list_roots_callback`, `logging_callback` trên `Client`; với kết nối `2026-07-28`, log chỉ được gửi khi request mang `io.modelcontextprotocol/logLevel` trong `_meta` (tham số `log_level` của `Client`). Cần đọc trang bài gốc (đọc được không cần đăng nhập) của khoá F, rồi đối chiếu `https://modelcontextprotocol.io/docs/learn/architecture` trước khi viết.
  - Khoá E (*Introduction to MCP*) gần như trùng nguyên văn module B7 (cùng dự án, cùng SDK bản 1); chỉ khác: không có bài *Project setup* riêng, thêm bài *MCP review* và bài kiểm tra cuối.
  - Cả 5 bài B7 qua kiểm tra 400–900 từ không tính code (822–862 từ), W3-E01 có phần bổ sung 234 từ; `py_compile` (Python 3.9.6) cho 5 bài có code (B7-06 → B7-10); HTTP 200 cho toàn bộ link nguồn, link tương đối trong W3-E01 đều trỏ đúng file.

### 2026-12-08 · Nhóm F-1

- **Bài đã xong:** W3-F01, W3-F02, W3-F03, W3-F04, W3-F05, W3-F06 (6/6 ✅).
- **Bài ⚠️:** Không có. Ba bài walkthrough (F02, F04, F06) là video 15 phút, trang chỉ có khung "Loading", nên viết từ tài liệu SDK chính thức và đã ghi rõ trong mục Nguồn theo đúng quy tắc.
- **Thuật ngữ mới đề xuất:**
  - `notification`: thông điệp JSON-RPC một chiều, không có `id`, bên nhận không phản hồi.
  - `progress token`: mã client gắn vào request để nối các `notifications/progress` với đúng request đó.
  - `roots`: danh sách thư mục `file://` client cho server biết là vùng làm việc; chỉ mang tính thông tin, không phải cơ chế kiểm soát truy cập.
  - `path traversal`: dùng `../` hoặc symlink để thoát khỏi thư mục được phép.
  - `human in the loop`: con người xác nhận hoặc từ chối trước khi hệ thống hành động (ví dụ duyệt yêu cầu sampling).
  - `deprecated`: đánh dấu lỗi thời, vẫn chạy nhưng không nên dùng cho thiết kế mới.
  - `multi-round-trip request` / `InputRequiredResult`: cơ chế của giao thức `2026-07-28` thay cho request server → client độc lập; server trả yêu cầu đầu vào trong kết quả, client xử lý rồi gửi lại request gốc kèm câu trả lời.
- **Việc phiên sau cần biết:**
  - Nhóm tiếp theo là **F-2** (`W3-F07` → `W3-F11`: JSON message types, STDIO, StreamableHTTP, StreamableHTTP in depth, State).
  - URL bài khoá F: `https://academy.claude.com/courses/model-context-protocol-advanced-topics/<slug>`, slug: `json-message-types`, `the-stdio-transport`, `the-streamablehttp-transport`, `streamablehttp-in-depth`, `state-and-the-streamablehttp-transport`. Bài lý thuyết đọc được không cần đăng nhập; bài có code có thể là video (kiểm tra bằng curl: nếu chỉ thấy "Loading" thì viết từ tài liệu).
  - Bài gốc khoá F tự ghi chú rằng khoá dạy theo đặc tả trước `2026-07-28` và dùng SDK Python bản 1. **Đặc tả `2026-07-28` ảnh hưởng mạnh tới nhóm F-2:** bỏ bắt tay `initialize` và session ID (mô hình không giữ trạng thái, có `server/discover`, mỗi request mang `_meta` với `io.modelcontextprotocol/protocolVersion`, `clientInfo`, `clientCapabilities`); request server → client độc lập bị thay bằng `InputRequiredResult`; transport HTTP+SSE cũ bị deprecated; `ping`, `logging/setLevel`, `notifications/roots/list_changed` bị gỡ; mọi kết quả có `resultType` (`complete` / `input_required`); thông báo đăng ký qua `subscriptions/listen`. Đọc `https://modelcontextprotocol.io/specification/2026-07-28/changelog` và trang transport của đặc tả trước khi viết; đặc biệt W3-F11 (state, stateless, scale ngang) cần đối chiếu kỹ.
  - SDK Python bản 2 đã kiểm tra thêm: `from mcp.server.mcpserver import Context, Resolve, Sample, ListRoots`; `ctx.report_progress(progress, total=None, message=None)`; client `call_tool(..., progress_callback=...)` (theo từng lần gọi, không có trên `Client`); `Client(..., sampling_callback=, list_roots_callback=, logging_callback=, log_level="info", mode="legacy")`; `ctx.session.create_message` / `ctx.session.list_roots` / `ctx.info` đều deprecated. Chạy server HTTP: `uv run mcp run server.py --transport streamable-http`; client nối bằng `Client("http://localhost:8000/mcp")`.
  - **Bài học kỹ thuật:** không tải file tên `types.py` (hay tên module chuẩn khác) vào cùng thư mục với script kiểm tra; chạy checker bằng `python3 -I`.
  - Cả 6 bài qua kiểm tra 400–900 từ không tính code (733–892 từ), `py_compile` (Python 3.9.6) cho 3 bài có code (F02, F04, F06), HTTP 200 cho toàn bộ link nguồn.

### 2026-12-08 · Nhóm F-2

- **Bài đã xong:** W3-F07, W3-F08, W3-F09, W3-F10, W3-F11 (5/5 ✅).
- **Bài ⚠️:** Không có. Cả 5 trang bài gốc đọc được đầy đủ (không phải video).
- **Thuật ngữ mới đề xuất:**
  - `JSON-RPC request / response / notification`: request có `id` và cần trả lời; response mang cùng `id` với `result` hoặc `error`; notification không có `id`, không được trả lời.
  - `SSE (server-sent events)`: phản hồi HTTP `text/event-stream` giữ mở để server đẩy từng sự kiện về client.
  - `session ID` (`Mcp-Session-Id`): mã phiên của giao thức cũ; đã bỏ ở `2026-07-28`.
  - `stateless`: server không giữ trạng thái giữa các request; mỗi request tự đủ thông tin.
  - `horizontal scaling` (scale ngang): chạy nhiều instance giống nhau sau load balancer.
  - `load balancer` / `sticky session`: bộ chia request; sticky session là ép request của cùng phiên về cùng instance.
  - `requestState`: chuỗi mờ (opaque) server niêm phong và client gửi lại nguyên văn trong cơ chế nhiều vòng.
- **Việc phiên sau cần biết:**
  - Nhóm tiếp theo là **B9-G** (`W3-B9-01` → `W3-B9-07` và `W3-G01`: Agents and workflows của khoá B, bài viết *Building effective agents*). Slug khoá B dạng `https://academy.claude.com/courses/building-with-the-claude-api/<slug>` (ví dụ `agents-and-workflows`, `parallelization-workflows`…; kiểm tra trên trang khoá). Bài viết G: `https://www.anthropic.com/research/building-effective-agents`.
  - Nhóm B9-G không còn phụ thuộc MCP; quay về Claude API thường (model `claude-opus-5-5`, không `temperature`, `tool_choice` chỉ `auto`).
  - Ghi nhận thêm về SDK Python bản 2 cho HTTP: `mcp.run(transport="streamable-http")` (mặc định `127.0.0.1:8000/mcp`, có `json_response`, `stateless_http`); `mcp.streamable_http_app(transport_security=TransportSecuritySettings(allowed_hosts=[...]))` cho ASGI nhiều worker (`from mcp.server.transport_security import TransportSecuritySettings`); thiếu `allowed_hosts` khi lên tên miền thật thì mọi request bị `421`. `stateless_http` chỉ ảnh hưởng client giao thức cũ. Chạy nhiều worker phải dùng chung `RequestStateSecurity(keys=[...])` và cùng tên server, nếu không tool dùng `Resolve(...)` lỗi `-32602`.
  - **Sự cố quy trình:** trong lúc rút gọn W3-F11, mình lỡ `git commit --amend` lên commit đã push. Đã khắc phục bằng `git reset --soft origin/bai-hoc/tuan-3` rồi commit mới; không force-push, lịch sử trên remote không đổi. Hai commit `(rut gon)` và `(rut gon them)` của F11 là để đưa bài về dưới 900 từ.
  - Cả 5 bài qua kiểm tra 400–900 từ không tính code (866–893 từ), `py_compile` (Python 3.9.6) cho 3 bài có code Python (F08, F09, F11), HTTP 200 cho toàn bộ link nguồn, mọi link tương đối trỏ đúng file.

### 2026-12-08 · Nhóm B9-G

- **Bài đã xong:** W3-B9-01 → W3-B9-07, W3-G01 (8/8 ✅).
- **Bài ⚠️:** Không có. Cả 7 trang bài gốc khoá B và bài viết G đọc được đầy đủ.
- **Thuật ngữ mới đề xuất:**
  - `agentic system`: tên chung cho cả workflow lẫn agent (theo *Building effective agents*).
  - `augmented LLM`: LLM được tăng cường bằng retrieval, tool và bộ nhớ; khối nền của mọi hệ thống agentic.
  - `evaluator-optimizer`: một lần gọi tạo kết quả, một lần gọi khác chấm và góp ý, lặp đến khi đạt.
  - `parallelization` / `sectioning` / `voting`: song song hoá; chia việc độc lập chạy song song / chạy cùng việc nhiều lần rồi gộp ý kiến.
  - `prompt chaining` / `gate`: nối chuỗi các lần gọi; cổng là bước kiểm tra bằng code giữa các bước.
  - `routing`: phân loại đầu vào rồi chuyển tới nhánh chuyên biệt.
  - `orchestrator-workers`: LLM điều phối tự chia việc con lúc chạy, giao cho LLM thợ, rồi tổng hợp.
  - `ACI (agent-computer interface)`: giao diện giữa agent và tool; thiết kế kỹ như thiết kế giao diện người dùng.
  - `environment inspection`: agent quan sát hệ quả sau mỗi hành động (ảnh chụp màn hình, đọc file, kết quả tool).
  - `poka-yoke`: thiết kế tham số tool sao cho khó dùng sai.
- **Việc phiên sau cần biết:**
  - Nhóm tiếp theo là **H** (`W3-H01` → `W3-H04`: khoá *Introduction to subagents*, `https://academy.claude.com/courses/introduction-to-subagents`). Kiểm tra slug từng bài trên trang khoá.
  - **Bài học kỹ thuật:** Opus 5.5 luôn bật thinking, nên `msg.content[0]` có thể là khối thinking. Mọi code lấy text phải lọc `"".join(b.text for b in msg.content if b.type == "text")` (hàm `text_of` trong các bài B9). Đã sửa B9-02 vì lỗi này.
  - Structured outputs không bảo đảm chữ hoa/thường của giá trị `enum` kiểu chuỗi; so sánh không phân biệt hoa thường (B9-04 dùng `.lower()`).
  - Bài G viết 12/2024 nêu tên mô hình cũ; bài học thay bằng `claude-haiku-5-5` / `claude-opus-5-5` và ghi chú trong Lưu ý.
  - B9-01 link tới `../../tuan-2/B4-tool-use/08-implementing-multiple-turns.md`: file có trên nhánh `bai-hoc/tuan-2`, sẽ mở được khi các nhánh tuần được gộp vào `main`.
  - Cả 8 bài qua kiểm tra 400–900 từ không tính code (861–887 từ), `py_compile` cho 7 bài có code Python, HTTP 200 cho toàn bộ link nguồn, mọi link tương đối trong tuần 3 trỏ đúng file.

### 2026-12-08 · Nhóm H

- **Bài đã xong:** W3-H01, W3-H02, W3-H03, W3-H04 (4/4 ✅).
- **Bài ⚠️:** Không có. Cả 4 trang bài gốc đọc được đầy đủ (có phần Summary dạng văn bản).
- **Thuật ngữ mới đề xuất:**
  - `subagent`: trợ lý chuyên biệt Claude Code giao việc cho; chạy trong ngữ cảnh riêng, chỉ trả bản tóm tắt về luồng chính.
  - `main thread` (luồng chính): hội thoại chính với người dùng, nơi agent cha quyết định giao việc.
  - `frontmatter`: khối YAML giữa hai dòng `---` ở đầu file markdown, chứa cấu hình.
  - `input prompt` (lời giao việc): prompt agent chính viết để khởi động subagent, được định hướng bởi `description`.
  - `anti-pattern` (phản mẫu): cách làm phổ biến nhưng gây hại; ở đây là subagent "chuyên gia", pipeline tuần tự, subagent chạy test.
  - `transcript`: file lưu toàn bộ hội thoại của subagent, tách khỏi ngữ cảnh chính.
- **Việc phiên sau cần biết:**
  - Nhóm tiếp theo là **I** (`W3-I01` → `W3-I06`: khoá *Introduction to agent skills*, `https://academy.claude.com/courses/introduction-to-agent-skills`). Lấy slug bài bằng `grep -o 'introduction-to-agent-skills/[a-z0-9-]*'` trên trang khoá; trang bài có phần Summary đọc được bằng curl (trích đoạn giữa dòng `Transcript` và `Next lesson`).
  - Nhóm H là về Claude Code, không phải Claude API: ví dụ code là file cấu hình markdown, không có khối Python. Nhóm I nhiều khả năng cũng vậy.
  - Đối chiếu với tài liệu `https://code.claude.com/docs/en/sub-agents` (bản `.md` tải được bằng curl). Những điểm khác bài gốc đã ghi vào Lưu ý: wizard `/agents` bị gỡ từ Claude Code v2.1.198 (bài gốc tự ghi chú); Claude Code theo dõi `.claude/agents/` và `~/.claude/agents/` nên **không cần khởi động lại** khi thêm file (trừ thư mục `--add-dir`); subagent tuỳ chỉnh mặc định chạy nền; tên trường camelCase, gõ sai bị bỏ qua không báo lỗi; subagent nhận system prompt riêng cộng thông tin môi trường, không nhận system prompt của Claude Code.
  - Các trường frontmatter đầy đủ theo tài liệu: `name`, `description` (bắt buộc), `tools`, `disallowedTools`, `model` (`sonnet`/`opus`/`haiku`/`fable`/ID đầy đủ/`inherit`), `permissionMode`, `maxTurns`, `skills`, `mcpServers`, `hooks`, `memory`, `background`, `effort`, `isolation`, `color` (`red`, `blue`, `green`, `yellow`, `purple`, `orange`, `pink`, `cyan`)… Trường `skills` liên quan nhóm I.
  - Cả 4 bài qua kiểm tra 400–900 từ không tính code (873–899 từ), HTTP 200 cho toàn bộ link nguồn, mọi link tương đối trỏ đúng file.

### 2026-12-08 · Nhóm I

- **Bài đã xong:** W3-I01 → W3-I06 (6/6 ✅).
- **Bài ⚠️:** Không có. Cả 6 trang bài gốc có phần Summary văn bản đầy đủ; bài gốc đã tự ghi chú các thay đổi phiên bản Claude Code.
- **Thuật ngữ mới đề xuất:**
  - `skill` / `SKILL.md`: thư mục chỉ dẫn và tài nguyên Claude Code nạp theo nhu cầu; file chính bắt buộc tên `SKILL.md`.
  - `Agent Skills open standard`: chuẩn mở định nghĩa định dạng skill, dùng được ngoài Claude Code (`https://agentskills.io`).
  - `semantic matching` (khớp theo ý nghĩa): so yêu cầu với `description` theo ý, không cần trùng từ.
  - `progressive disclosure` (tiết lộ dần): chỉ nạp `name`/`description` lúc đầu, nạp `SKILL.md` khi khớp, đọc file phụ khi cần.
  - `allowed-tools` / `disallowed-tools`: cấp quyền trước cho tool trong lượt gọi skill (không giới hạn tool) / lấy bớt tool khi skill hoạt động.
  - `managed settings`: cấu hình do quản trị viên triển khai, ưu tiên cao nhất.
  - `plugin` / `marketplace`: gói mở rộng Claude Code / nơi phân phối plugin.
  - `hook`: lệnh chạy theo sự kiện (event-driven), đối lập với skill chạy theo yêu cầu (request-driven).
  - `preload` skill: nạp toàn bộ skill vào subagent khi khởi động qua trường `skills`.
- **Việc phiên sau cần biết:**
  - Nhóm tiếp theo là **OT** (`W3-OT`: ôn tập tuần 3, 15 câu, file `bai-hoc/tuan-3/on-tap-tuan-3.md`). Theo PLAN.md, phiên OT **chỉ đọc** các mục "Bạn sẽ học được gì", "Lưu ý", "Tự kiểm tra" của 41 bài, không đọc toàn bộ. Có thể tham khảo định dạng `bai-hoc/tuan-2/on-tap-tuan-2.md` trên nhánh `origin/bai-hoc/tuan-2` (`git show origin/bai-hoc/tuan-2:bai-hoc/tuan-2/on-tap-tuan-2.md`).
  - Đối chiếu với `https://code.claude.com/docs/en/skills` (bản `.md` tải được). Thứ tự ưu tiên trùng tên: Enterprise → Personal → Project; skill plugin có namespace nên tồn tại song song. Custom command đã gộp vào skill; `disable-model-invocation: true` chặn Claude tự chạy (và chặn preload vào subagent). Ngoài Claude Code (claude.ai, Skills API) chỉ nhận trường chuẩn: `name`, `description`, `license`, `compatibility`, `metadata`, `allowed-tools`.
  - Điểm lệch còn lại giữa bài gốc và tài liệu: bài *Sharing skills* bảo khởi động lại nếu `.claude/agents` chưa có khi mở phiên, còn tài liệu subagent nói Claude Code theo dõi thư mục này. Đã ghi cả hai trong Lưu ý của W3-I05.
  - Nhóm I không có code Python; ví dụ là `SKILL.md`, cây thư mục, JSON managed settings và lệnh shell.
  - Cả 6 bài qua kiểm tra 400–900 từ không tính code (856–889 từ), HTTP 200 cho toàn bộ link nguồn, mọi link tương đối trỏ đúng file.

### 2026-12-08 · Nhóm OT

- **Đã xong (1/1):** `W3-OT` (`on-tap-tuan-3.md`, 15 câu). Tuần 3 đã xong toàn bộ 41/41 bài.
- **Cách làm:** Chỉ đọc mục "Lưu ý", "Tự kiểm tra" (và "Phần bổ sung" của bài trùng E01) của 40 bài, theo PLAN.md. Mục "Bạn sẽ học được gì" của bài ôn tập tổng hợp từ bảng chủ đề. Định dạng theo `on-tap-tuan-2.md`.
- **Phân bổ câu hỏi:** MCP cơ bản (B7, E) 4 câu; MCP nâng cao (F) 4 câu; workflow và agent (B9, G) 3 câu; subagent (H) 2 câu; skill (I) 2 câu. Đáp án phân bổ A 3, B 5, C 4, D 3.
- **Độ dài:** Phần ngoài câu hỏi khoảng 560 từ. Tính cả 15 câu và đáp án là khoảng 1.760 từ, tương đương bài ôn tập tuần 2 (khoảng 1.650 từ). Vẫn chưa có quy định độ dài riêng cho bài ôn tập.
- **Thuật ngữ mới đề xuất:** Không có; bài ôn tập chỉ dùng thuật ngữ đã đề xuất ở các nhóm trước.
- **Việc phiên sau cần biết:**
  - Tuần 3 đã xong. Nhánh `bai-hoc/tuan-3` sẵn sàng để mở PR vào `main` (chưa mở PR; chỉ làm khi người dùng yêu cầu).
  - Sau khi merge: gộp thuật ngữ mới từ các mục bàn giao B7-1 → I vào `THUAT-NGU.md`. Link sang tuần 2 trong `W3-B9-01` (`../../tuan-2/B4-tool-use/08-implementing-multiple-turns.md`) chỉ mở được sau khi nhánh tuần 2 được merge.
  - Nên chốt quy định độ dài cho bài ôn tập trong `PLAN.md` hoặc `MAU-BAI-HOC.md` (đề xuất: phần ngoài câu hỏi 400–900 từ, không giới hạn phần 15 câu).
  - Các điểm dễ lỗi thời trong tuần 3: SDK Python MCP bản 1 → bản 2, giao thức `2026-07-28`, phiên bản Claude Code (wizard `/agents` đã gỡ, `/reload-skills`, `claude plugin validate`). Khi cập nhật bài, đối chiếu lại `https://code.claude.com/docs/en/sub-agents.md`, `https://code.claude.com/docs/en/skills.md` và changelog đặc tả MCP.

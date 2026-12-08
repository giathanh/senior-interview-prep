# W3-OT · Ôn tập tuần 3: MCP, agent và tuỳ biến Claude Code

> **Khoá:** Ôn tập tuần 3 · **Bài gốc:** Tổng hợp 40 bài của tuần 3 ([tiến độ](TIEN-DO.md)) · **Đọc:** ~20 phút

## Bạn sẽ học được gì

- Hệ thống lại MCP: client, server, ba loại khả năng (tool, resource, prompt) và luồng xử lý một câu hỏi.
- Nhớ các thay đổi của giao thức `2026-07-28` và SDK Python bản 2 so với khoá học (SDK bản 1).
- Phân biệt các mẫu workflow và agent, biết khi nào chọn mẫu nào và cách thiết kế tool cho agent.
- Chọn đúng giữa subagent, skill, CLAUDE.md, hook và MCP server trong Claude Code.

## Nội dung chính

| Chủ đề | Bài | Điểm cần nhớ |
|---|---|---|
| Kiến trúc MCP | [B7-01](B7-mcp/01-introducing-mcp.md), [B7-02](B7-mcp/02-mcp-clients.md), [E01](E-intro-mcp/01-bang-doi-chieu-introduction-to-mcp-voi-module-b7.md) | Mỗi client nối một server; ứng dụng gửi `tools/call`; tool do model, resource do ứng dụng, prompt do người dùng điều khiển |
| Server và client | [B7-03](B7-mcp/03-project-setup.md) → [B7-10](B7-mcp/10-prompts-in-the-client.md) | SDK bản 2: `MCPServer`, `Client`, `ToolError`; `prompts/get` chỉ trả tin nhắn, không gọi model |
| Tính năng nâng cao | [F01](F-mcp-advanced/01-sampling.md) → [F06](F-mcp-advanced/06-roots-walkthrough.md) | Sampling: server nhờ client gọi model; roots không phải ranh giới bảo mật; `progress_callback` truyền theo từng lần gọi |
| Transport và trạng thái | [F07](F-mcp-advanced/07-json-message-types.md) → [F11](F-mcp-advanced/11-state-and-the-streamablehttp-transport.md) | Notification không có `id`; stdout của STDIO chỉ cho JSON-RPC; nhiều worker dùng chung khoá `RequestStateSecurity` |
| Mẫu workflow | [B9-01](B9-agents-workflows/01-agents-and-workflows.md) → [B9-04](B9-agents-workflows/04-routing-workflows.md), [G01](G-building-effective-agents/01-building-effective-agents.md) | Evaluator-optimizer, parallelization (sectioning, voting), chaining có gate, routing, orchestrator-workers |
| Agent | [B9-05](B9-agents-workflows/05-agents-and-tools.md) → [B9-07](B9-agents-workflows/07-workflows-vs-agents.md), [G01](G-building-effective-agents/01-building-effective-agents.md) | Tool tổng quát, ghép được; quan sát môi trường; ưu tiên workflow; ACI và poka-yoke |
| Subagent | [H01](H-subagents/01-what-are-subagents.md) → [H04](H-subagents/04-using-subagents-effectively.md) | Ngữ cảnh riêng, chỉ trả tóm tắt; `description` định hình lời giao việc; tránh ba phản mẫu |
| Skill | [I01](I-agent-skills/01-what-are-skills.md) → [I06](I-agent-skills/06-troubleshooting-skills.md) | Nạp theo nhu cầu qua `description`; Enterprise → Personal → Project; `SKILL.md` dưới 500 dòng |

## Lưu ý

- **SDK bản 1 và bản 2:** khoá học dùng `FastMCP`, `ClientSession`, `inputSchema`; SDK bản 2 dùng `MCPServer`, `Client`, thuộc tính snake_case (`input_schema`, `is_error`, `mime_type`).
- **Giao thức `2026-07-28`:** không giữ trạng thái, bỏ bắt tay `initialize` và session ID, có `server/discover`, request từ server được thay bằng `InputRequiredResult`; sampling, roots, logging qua giao thức và transport HTTP+SSE cũ đều deprecated.
- **Code Claude API trên `claude-opus-5-5`:** thinking luôn bật, nên đừng lấy `content[0].text`, hãy lọc khối `type == "text"`. Giá trị `enum` của structured outputs có thể lệch hoa thường; so sánh không phân biệt hoa thường. Không dùng `temperature` hay prefill.
- **Bẫy hay gặp:** "agent luôn tốt hơn workflow"; "routing chạy mọi nhánh"; "subagent thừa hưởng skill và lịch sử hội thoại chính".
- **Bài gốc so với tài liệu Claude Code:** wizard `/agents` đã bị gỡ (v2.1.198); Claude Code theo dõi thư mục `agents` và `skills` nên thường không cần khởi động lại khi thêm file.

## Tự kiểm tra

1. Chatbot dùng Claude API và một MCP server (không dùng MCP connector). Ai gửi `tools/call` tới server?
   - A. Claude gọi thẳng server
   - B. Server tự gọi
   - C. MCP client trong ứng dụng, sau khi Claude trả `tool_use`
   - D. Anthropic
2. Ghép loại khả năng MCP: (1) Claude tự tra đơn hàng khi cần; (2) người dùng gõ `@plan.md`, ứng dụng chèn nội dung vào prompt; (3) người dùng chọn lệnh `/bao-cao-tuan`.
   - A. Tool, resource, prompt
   - B. Resource, tool, prompt
   - C. Prompt, resource, tool
   - D. Cả ba đều là tool
3. Server MCP chạy qua STDIO mất kết nối ngay sau khi bạn thêm `print("đã khởi động")`. Cách sửa đúng là gì?
   - A. Thêm tiền tố `#` để client bỏ qua
   - B. Ghi log ra stderr hoặc dùng `logging`; stdout chỉ dành cho JSON-RPC
   - C. Dùng `json.dumps(..., indent=2)`
   - D. Dùng `ctx.info()`
4. Trên SDK bản 2, tool `read_doc_contents` raise `ValueError("Không tìm thấy tài liệu")`, nhưng Claude không biết lý do lỗi. Nên sửa thế nào?
   - A. Raise `ToolError` để thông điệp được chuyển thành kết quả lỗi cho model đọc
   - B. Trả chuỗi rỗng
   - C. Gọi `sys.exit(1)`
   - D. Bọc lỗi trong một resource
5. MCP server công khai muốn dùng LLM mà không tự trả chi phí API. Phát biểu nào đúng?
   - A. Dùng sampling: client nhờ server gọi model
   - B. Theo bài giảng là sampling (server nhờ client gọi model), nhưng sampling đã deprecated ở `2026-07-28`
   - C. Sampling cho server đọc toàn bộ hội thoại
   - D. Client nên chuyển tiếp `temperature` của server sang `claude-opus-5-5`
6. Client chỉ chia sẻ root `/Users/an/Movies`. Tool `read_dir` nhận đường dẫn `/Users/an/Movies/../.ssh`. Server nên làm gì?
   - A. Tin vì client đã khai báo roots
   - B. Kiểm tra bằng `startswith("/Users/an/Movies")`
   - C. `resolve()` rồi kiểm tra `is_relative_to` với từng root
   - D. Hỏi Claude đường dẫn có an toàn không
7. Trên SDK bản 2, client muốn hiện thanh tiến độ cho tool `research` chạy lâu. Truyền `progress_callback` ở đâu?
   - A. Vào constructor `Client(...)`
   - B. Không cần, tiến độ luôn được gửi tự động
   - C. Vào `logging_callback`
   - D. Vào lần gọi `call_tool(..., progress_callback=...)`
8. Bạn chạy server SDK bản 2 với 4 worker sau load balancer, giao thức `2026-07-28`. Tool dùng `Resolve(...)` thỉnh thoảng lỗi "Invalid or expired requestState". Cách sửa?
   - A. Bật sticky session vì giao thức mới vẫn có session
   - B. Cấu hình mọi worker dùng chung `RequestStateSecurity(keys=[...])` và cùng tên server
   - C. Gửi kèm `Mcp-Session-Id` trong mọi request
   - D. Giảm xuống một worker là cách duy nhất
9. Ghép mẫu: (1) 6 request độc lập cho 6 vật liệu rồi tổng hợp; (2) nháp → bước sửa → regex kiểm tra emoji; (3) phân loại rồi chọn prompt chuyên biệt; (4) một LLM tự quyết sửa file nào rồi giao cho LLM khác.
   - A. Routing, chaining, parallelization, evaluator-optimizer
   - B. Voting, evaluator-optimizer, routing, chaining
   - C. Orchestrator-workers, routing, chaining, parallelization
   - D. Parallelization (sectioning), chaining có gate, routing, orchestrator-workers
10. Code workflow cũ dùng `msg.content[0].text` thỉnh thoảng lỗi khi chuyển sang `claude-opus-5-5`. Vì sao, và sửa thế nào?
    - A. Thinking luôn bật nên khối đầu có thể là khối thinking; nối `text` của các khối có `type == "text"`
    - B. Opus 5.5 trả về chuỗi thay vì danh sách khối; dùng `msg.content`
    - C. Cần đặt `temperature: 0` để thứ tự khối cố định
    - D. Cần prefill lượt `assistant` để ép khối text lên đầu
11. Thiết kế agent sửa code thế nào là đúng?
    - A. Mỗi việc một tool riêng như `refactor_function`; tool ghi chỉ trả `OK`
    - B. Tool tổng quát mô tả rõ; tool ghi trả trạng thái sau khi ghi; bắt đường dẫn tuyệt đối; giới hạn số vòng
    - C. Không cần mô tả tool, Claude tự đoán
    - D. Luôn dùng agent thay cho workflow vì linh hoạt hơn
12. Tình huống nào **nên** dùng subagent?
    - A. Ba subagent nối tiếp: tái hiện lỗi → debug → sửa
    - B. Subagent "bạn là chuyên gia Python" không có chỉ dẫn gì thêm
    - C. Review code vừa viết qua nhiều lượt, trong ngữ cảnh riêng, theo tiêu chuẩn review của dự án
    - D. Subagent chạy test và chỉ trả "test failed"
13. Subagent review chạy quá lâu và nhận lời giao việc mơ hồ. Sửa thế nào?
    - A. Đổi `color` và `model`
    - B. Cấp thêm `Edit` và `Write`
    - C. Thêm định dạng đầu ra vào system prompt; thêm vào `description` yêu cầu agent chính nêu chính xác file cần review
    - D. Xoá `description` để Claude tự đoán
14. Ba nhu cầu: (1) mọi hội thoại đều tuân thủ "không sửa schema database"; (2) chạy formatter **mỗi lần** Claude sửa file; (3) checklist review PR chỉ nạp khi được nhờ review. Ghép đúng:
    - A. Skill, skill, skill
    - B. CLAUDE.md, hook, skill
    - C. Hook, CLAUDE.md, subagent
    - D. MCP server, skill, CLAUDE.md
15. Skill `code-review` có ở managed settings, `~/.claude/skills` và `.claude/skills`, khai báo `allowed-tools: Read, Grep`. Phát biểu nào đúng?
    - A. Bản trong repo thắng; Claude chỉ được dùng `Read` và `Grep`
    - B. Cả ba cùng nạp vì khác thư mục
    - C. Bản cá nhân thắng; `allowed-tools` chặn mọi tool khác
    - D. Bản enterprise thắng; `Read`, `Grep` được cấp quyền trước, tool khác vẫn xin quyền bình thường

<details>
<summary>Đáp án</summary>

1. C: Claude chỉ trả `tool_use`; client trong ứng dụng mới gửi yêu cầu. Xem [B7-02](B7-mcp/02-mcp-clients.md).
2. A: tool do model, resource do ứng dụng, prompt do người dùng điều khiển. Xem [B7-01](B7-mcp/01-introducing-mcp.md), [B7-08](B7-mcp/08-accessing-resources.md), [B7-10](B7-mcp/10-prompts-in-the-client.md).
3. B: D sai vì `ctx.info` đã deprecated trên SDK bản 2. Xem [B7-03](B7-mcp/03-project-setup.md), [F08](F-mcp-advanced/08-the-stdio-transport.md).
4. A: thông điệp `ValueError` không tới model trên SDK bản 2. Xem [B7-04](B7-mcp/04-defining-tools-with-mcp.md).
5. B: A đảo chiều; C sai vì server chỉ thấy tin nhắn nó gửi; D lỗi 400 trên model mới. Xem [F01](F-mcp-advanced/01-sampling.md), [F02](F-mcp-advanced/02-sampling-walkthrough.md).
6. C: roots không phải ranh giới bảo mật; `startswith` bị lừa bởi `..` và tiền tố giống nhau. Xem [F05](F-mcp-advanced/05-roots.md), [F06](F-mcp-advanced/06-roots-walkthrough.md).
7. D: `progress_callback` thuộc từng lần gọi; không truyền thì `report_progress` là no-op. Xem [F04](F-mcp-advanced/04-notifications-walkthrough.md).
8. B: mỗi worker tự sinh khoá riêng; giao thức mới không có session. Xem [F11](F-mcp-advanced/11-state-and-the-streamablehttp-transport.md).
9. D: việc con của orchestrator-workers do LLM quyết lúc chạy, khác sectioning định sẵn. Xem [B9-02](B9-agents-workflows/02-parallelization-workflows.md), [B9-03](B9-agents-workflows/03-chaining-workflows.md), [B9-04](B9-agents-workflows/04-routing-workflows.md), [G01](G-building-effective-agents/01-building-effective-agents.md).
10. A: C và D lỗi 400 trên Opus 5.5. Xem [B9-02](B9-agents-workflows/02-parallelization-workflows.md), [G01](G-building-effective-agents/01-building-effective-agents.md).
11. B: tool tổng quát ghép được, quan sát môi trường, poka-yoke, điều kiện dừng. Xem [B9-05](B9-agents-workflows/05-agents-and-tools.md), [B9-06](B9-agents-workflows/06-environment-inspection.md), [B9-07](B9-agents-workflows/07-workflows-vs-agents.md), [G01](G-building-effective-agents/01-building-effective-agents.md).
12. C: góc nhìn mới giúp review tốt hơn; A, B, D là ba phản mẫu. Xem [H04](H-subagents/04-using-subagents-effectively.md).
13. C: định dạng đầu ra tạo điểm dừng; `description` định hình lời giao việc. Xem [H02](H-subagents/02-creating-a-subagent.md), [H03](H-subagents/03-designing-effective-subagents.md).
14. B: luôn áp dụng là CLAUDE.md, bắt buộc theo sự kiện là hook, theo nhu cầu là skill. Xem [I04](I-agent-skills/04-skills-vs-other-claude-code-features.md).
15. D: thứ tự Enterprise → Personal → Project; `allowed-tools` cấp quyền trước, không giới hạn. Xem [I02](I-agent-skills/02-creating-your-first-skill.md), [I03](I-agent-skills/03-configuration-and-multi-file-skills.md), [I06](I-agent-skills/06-troubleshooting-skills.md).

</details>

## Nguồn

- Các bài `W3-B7-01` → `W3-I06` trong thư mục `bai-hoc/tuan-3/` (chỉ dùng mục "Bạn sẽ học được gì", "Lưu ý", "Tự kiểm tra" và "Phần bổ sung" của bài trùng).
- [Building with the Claude API](https://academy.claude.com/courses/building-with-the-claude-api)
- [Introduction to Model Context Protocol](https://academy.claude.com/courses/introduction-to-model-context-protocol)
- [Model Context Protocol: Advanced topics](https://academy.claude.com/courses/model-context-protocol-advanced-topics)
- [Building effective agents](https://www.anthropic.com/research/building-effective-agents)
- [Introduction to subagents](https://academy.claude.com/courses/introduction-to-subagents)
- [Introduction to agent skills](https://academy.claude.com/courses/introduction-to-agent-skills)

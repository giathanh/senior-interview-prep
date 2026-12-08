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
| W3-B7-05 | The server inspector | `B7-mcp/05-the-server-inspector.md` |  | ⬜ |

## Nhóm B7-2

| Mã | Bài gốc | File | Ghi chú | Trạng thái |
|---|---|---|---|---|
| W3-B7-06 | Implementing a client | `B7-mcp/06-implementing-a-client.md` |  | ⬜ |
| W3-B7-07 | Defining resources | `B7-mcp/07-defining-resources.md` |  | ⬜ |
| W3-B7-08 | Accessing resources | `B7-mcp/08-accessing-resources.md` |  | ⬜ |
| W3-B7-09 | Defining prompts | `B7-mcp/09-defining-prompts.md` |  | ⬜ |
| W3-B7-10 | Prompts in the client | `B7-mcp/10-prompts-in-the-client.md` |  | ⬜ |
| W3-E01 | Bảng đối chiếu Introduction to MCP với module B7 | `E-intro-mcp/01-bang-doi-chieu-introduction-to-mcp-voi-module-b7.md` | ↪ W3-B7 (cả module). Một file duy nhất: bảng bài nào của khoá E ứng với bài nào của B7, cộng phần khác biệt | ⬜ |

## Nhóm F-1

| Mã | Bài gốc | File | Ghi chú | Trạng thái |
|---|---|---|---|---|
| W3-F01 | Sampling | `F-mcp-advanced/01-sampling.md` |  | ⬜ |
| W3-F02 | Sampling walkthrough | `F-mcp-advanced/02-sampling-walkthrough.md` | Tập trung vào code, không lặp lý thuyết của F01 | ⬜ |
| W3-F03 | Log and progress notifications | `F-mcp-advanced/03-log-and-progress-notifications.md` |  | ⬜ |
| W3-F04 | Notifications walkthrough | `F-mcp-advanced/04-notifications-walkthrough.md` | Tập trung vào code | ⬜ |
| W3-F05 | Roots | `F-mcp-advanced/05-roots.md` |  | ⬜ |
| W3-F06 | Roots walkthrough | `F-mcp-advanced/06-roots-walkthrough.md` | Tập trung vào code | ⬜ |

## Nhóm F-2

| Mã | Bài gốc | File | Ghi chú | Trạng thái |
|---|---|---|---|---|
| W3-F07 | JSON message types | `F-mcp-advanced/07-json-message-types.md` |  | ⬜ |
| W3-F08 | The STDIO transport | `F-mcp-advanced/08-the-stdio-transport.md` |  | ⬜ |
| W3-F09 | The StreamableHTTP transport | `F-mcp-advanced/09-the-streamablehttp-transport.md` |  | ⬜ |
| W3-F10 | StreamableHTTP in depth | `F-mcp-advanced/10-streamablehttp-in-depth.md` |  | ⬜ |
| W3-F11 | State and the StreamableHTTP transport | `F-mcp-advanced/11-state-and-the-streamablehttp-transport.md` | Chế độ stateless và scale ngang | ⬜ |

## Nhóm B9-G

| Mã | Bài gốc | File | Ghi chú | Trạng thái |
|---|---|---|---|---|
| W3-B9-01 | Agents and workflows | `B9-agents-workflows/01-agents-and-workflows.md` |  | ⬜ |
| W3-B9-02 | Parallelization workflows | `B9-agents-workflows/02-parallelization-workflows.md` |  | ⬜ |
| W3-B9-03 | Chaining workflows | `B9-agents-workflows/03-chaining-workflows.md` |  | ⬜ |
| W3-B9-04 | Routing workflows | `B9-agents-workflows/04-routing-workflows.md` |  | ⬜ |
| W3-B9-05 | Agents and tools | `B9-agents-workflows/05-agents-and-tools.md` |  | ⬜ |
| W3-B9-06 | Environment inspection | `B9-agents-workflows/06-environment-inspection.md` |  | ⬜ |
| W3-B9-07 | Workflows vs agents | `B9-agents-workflows/07-workflows-vs-agents.md` |  | ⬜ |
| W3-G01 | Building effective agents | `G-building-effective-agents/01-building-effective-agents.md` | Bài viết, không phải khoá học. Tổng hợp 5 mẫu workflow và nguyên tắc agent | ⬜ |

## Nhóm H

| Mã | Bài gốc | File | Ghi chú | Trạng thái |
|---|---|---|---|---|
| W3-H01 | What are subagents? | `H-subagents/01-what-are-subagents.md` |  | ⬜ |
| W3-H02 | Creating a subagent | `H-subagents/02-creating-a-subagent.md` |  | ⬜ |
| W3-H03 | Designing effective subagents | `H-subagents/03-designing-effective-subagents.md` |  | ⬜ |
| W3-H04 | Using subagents effectively | `H-subagents/04-using-subagents-effectively.md` |  | ⬜ |

## Nhóm I

| Mã | Bài gốc | File | Ghi chú | Trạng thái |
|---|---|---|---|---|
| W3-I01 | What are skills? | `I-agent-skills/01-what-are-skills.md` |  | ⬜ |
| W3-I02 | Creating your first skill | `I-agent-skills/02-creating-your-first-skill.md` |  | ⬜ |
| W3-I03 | Configuration and multi-file skills | `I-agent-skills/03-configuration-and-multi-file-skills.md` |  | ⬜ |
| W3-I04 | Skills vs. other Claude Code features | `I-agent-skills/04-skills-vs-other-claude-code-features.md` |  | ⬜ |
| W3-I05 | Sharing skills | `I-agent-skills/05-sharing-skills.md` |  | ⬜ |
| W3-I06 | Troubleshooting skills | `I-agent-skills/06-troubleshooting-skills.md` |  | ⬜ |

## Nhóm OT

| Mã | Bài gốc | File | Ghi chú | Trạng thái |
|---|---|---|---|---|
| W3-OT | Ôn tập tuần 3 (15 câu) | `on-tap-tuan-3.md` | Chỉ đọc mục 'Bạn sẽ học được gì', 'Lưu ý' và 'Tự kiểm tra' của các bài trong tuần | ⬜ |

## Ghi chú bàn giao

Mỗi phiên thêm một mục khi kết thúc: ngày, nhóm, bài đã xong, bài ⚠️ và lý do, thuật ngữ mới đề xuất, việc phiên sau cần biết.

<!-- Thêm mục mới bên dưới dòng này -->

# Tuần 4: Claude Code, evals, bảo mật và ôn thi: tiến độ

Worktree: `../senior-interview-prep-tuan-4` · Nhánh: `bai-hoc/tuan-4` · Mọi đường dẫn bên dưới tính từ `bai-hoc/tuan-4/`

## Nguồn

- **J**: Claude Code 101 · <https://academy.claude.com/courses/claude-code-101>
- **B**: Building with the Claude API · <https://academy.claude.com/courses/building-with-the-claude-api>
- **K**: Claude Code in action · <https://academy.claude.com/courses/claude-code-in-action>
- **L**: Introduction to evals · <https://academy.claude.com/courses/introduction-to-evals>
- **M**: Bảo mật (tự biên soạn từ tài liệu chính thức) · <https://docs.anthropic.com>
- **N**: Ôn thi (tự biên soạn)

**Trạng thái:** ⬜ chưa làm · ✅ xong · ⚠️ xong nhưng thiếu nguồn hoặc có chỗ chưa chắc (ghi lý do vào Ghi chú bàn giao)

**↪** trong cột Ghi chú: bài trùng, chỉ viết phần bổ sung 100–250 từ và link tới bài chính.

## Thứ tự phiên

Mỗi phiên làm đúng một nhóm, theo thứ tự dưới đây.

1. Nhóm **J-1** (7 bài)
2. Nhóm **J-2** (9 bài)
3. Nhóm **K-1** (5 bài)
4. Nhóm **K-2** (4 bài)
5. Nhóm **L-M** (6 bài)
6. Nhóm **N** (2 bài)

## Nhóm J-1

| Mã | Bài gốc | File | Ghi chú | Trạng thái |
|---|---|---|---|---|
| W4-J01 | What is Claude Code? | `J-claude-code-101/01-what-is-claude-code.md` | Bài chính về Claude Code | ✅ |
| W4-J02 | How Claude Code works | `J-claude-code-101/02-how-claude-code-works.md` |  | ✅ |
| W4-J03 | Installing Claude Code | `J-claude-code-101/03-installing-claude-code.md` |  | ✅ |
| W4-J04 | Your first prompt | `J-claude-code-101/04-your-first-prompt.md` |  | ✅ |
| W4-J05 | The explore → plan → code → commit workflow | `J-claude-code-101/05-the-explore-plan-code-commit-workflow.md` |  | ✅ |
| W4-J06 | Context management | `J-claude-code-101/06-context-management.md` |  | ✅ |
| W4-J07 | Code review | `J-claude-code-101/07-code-review.md` |  | ✅ |

## Nhóm J-2

| Mã | Bài gốc | File | Ghi chú | Trạng thái |
|---|---|---|---|---|
| W4-J08 | The CLAUDE.md file | `J-claude-code-101/08-the-claude-md-file.md` |  | ✅ |
| W4-J09 | Subagents | `J-claude-code-101/09-subagents.md` | ↪ W3-H (cả khoá subagents) | ✅ |
| W4-J10 | Skills | `J-claude-code-101/10-skills.md` | ↪ W3-I (cả khoá skills) | ✅ |
| W4-J11 | MCP | `J-claude-code-101/11-mcp.md` | Bài chính về thêm MCP server vào Claude Code | ✅ |
| W4-J12 | Hooks | `J-claude-code-101/12-hooks.md` | Bài chính về hooks | ✅ |
| W4-B8-01 | Anthropic apps: Claude Code and computer use | `B8-claude-code-computer-use/01-anthropic-apps-claude-code-and-computer-use.md` |  | ✅ |
| W4-B8-02 | Claude Code setup | `B8-claude-code-computer-use/02-claude-code-setup.md` | ↪ W4-J03 | ✅ |
| W4-B8-03 | Claude Code in action | `B8-claude-code-computer-use/03-claude-code-in-action.md` | ↪ W4-J04, W4-J05 | ✅ |
| W4-B8-04 | Adding MCP servers to Claude Code | `B8-claude-code-computer-use/04-adding-mcp-servers-to-claude-code.md` | ↪ W4-J11 | ✅ |

## Nhóm K-1

| Mã | Bài gốc | File | Ghi chú | Trạng thái |
|---|---|---|---|---|
| W4-K01 | Steering long sessions | `K-claude-code-in-action/01-steering-long-sessions.md` |  | ✅ |
| W4-K02 | Writing a CLAUDE.md that Claude actually follows | `K-claude-code-in-action/02-writing-a-claude-md-that-claude-actually-follows.md` | Không lặp W4-J08, tập trung cách viết để Claude làm theo | ✅ |
| W4-K03 | Verification skills | `K-claude-code-in-action/03-verification-skills.md` |  | ✅ |
| W4-K04 | Permission modes | `K-claude-code-in-action/04-permission-modes.md` |  | ✅ |
| W4-K05 | Hooks | `K-claude-code-in-action/05-hooks.md` | ↪ W4-J12, bổ sung ví dụ nâng cao | ✅ |

## Nhóm K-2

| Mã | Bài gốc | File | Ghi chú | Trạng thái |
|---|---|---|---|---|
| W4-K06 | Scheduled tasks and headless | `K-claude-code-in-action/06-scheduled-tasks-and-headless.md` |  | ✅ |
| W4-K07 | GitHub Actions and Code Review | `K-claude-code-in-action/07-github-actions-and-code-review.md` |  | ✅ |
| W4-K08 | Trust it: Verifying unsupervised runs | `K-claude-code-in-action/08-trust-it-verifying-unsupervised-runs.md` |  | ✅ |
| W4-K09 | Plugins | `K-claude-code-in-action/09-plugins.md` |  | ✅ |

## Nhóm L-M

| Mã | Bài gốc | File | Ghi chú | Trạng thái |
|---|---|---|---|---|
| W4-L01 | When to use what model | `L-intro-evals/01-when-to-use-what-model.md` |  | ✅ |
| W4-L02 | Build a minimum viable eval | `L-intro-evals/02-build-a-minimum-viable-eval.md` | Liên kết W1-B2 (prompt evaluation) | ✅ |
| W4-L03 | Iterate the prompt before you upgrade the model | `L-intro-evals/03-iterate-the-prompt-before-you-upgrade-the-model.md` |  | ✅ |
| W4-L04 | Evals in production: CI, batch, and drift | `L-intro-evals/04-evals-in-production-ci-batch-and-drift.md` |  | ✅ |
| W4-M01 | Prompt injection và cách phòng | `M-bao-mat/01-prompt-injection-va-cach-phong.md` | Tự biên soạn từ tài liệu chính thức | ✅ |
| W4-M02 | Guardrails, quản lý API key và quyền | `M-bao-mat/02-guardrails-quan-ly-api-key-va-quyen.md` | Tự biên soạn từ tài liệu chính thức | ✅ |

## Nhóm N

| Mã | Bài gốc | File | Ghi chú | Trạng thái |
|---|---|---|---|---|
| W4-N01 | Đề ôn tổng hợp 30 câu theo tỷ trọng phần thi | `N-on-thi/01-de-on-tong-hop-30-cau-theo-ty-trong-phan-thi.md` | Chỉ đọc mục 'Tự kiểm tra' và 'Lưu ý' của các bài, không đọc toàn bộ | ✅ |
| W4-N02 | Chiến lược làm bài thi và tự đánh giá | `N-on-thi/02-chien-luoc-lam-bai-thi-va-tu-danh-gia.md` |  | ✅ |

## Ghi chú bàn giao

Mỗi phiên thêm một mục khi kết thúc: ngày, nhóm, bài đã xong, bài ⚠️ và lý do, thuật ngữ mới đề xuất, việc phiên sau cần biết.

<!-- Thêm mục mới bên dưới dòng này -->

### 2026-12-08 · Nhóm J-1

- **Đã xong (7/7):** W4-J01 → W4-J07, tất cả ✅. Không có bài ⚠️.
- **Nguồn:** trang bài của Claude Code 101 đọc được không cần đăng nhập (tab Summary). Kiểm tra chi tiết với code.claude.com/docs: permission-modes, setup, best-practices, costs, checkpointing, code-review-local. Bài tập tương tác phân loại phát hiện trong bài Code review không đọc được (chỉ hiện "Loading"), J07 chỉ trình bày nguyên tắc.
- **Khác biệt bài giảng và tài liệu (đã ghi trong Lưu ý):** từ v2.1.283, auto là chế độ quyền khởi đầu mặc định; tài liệu có thêm `dontAsk`, `bypassPermissions`, `/verify`, `/code-review --fix`.
- **Thuật ngữ mới đề xuất:** compaction → nén context (tóm tắt lịch sử khi context gần đầy); checkpoint → checkpoint (điểm khôi phục, dùng với `/rewind`); plan mode → plan mode (chế độ lập kế hoạch, không sửa file); classifier → classifier (model phân loại xét hành động trong auto mode).
- **Việc phiên sau cần biết:**
  - Worktree tuần 4 được tạo phiên này từ `main` (commit 2209db7). Tuần 2, 3 chưa merge vào `main`, nên các link sang `../../tuan-3/H-subagents/...` (J05, J06) chưa mở được trên nhánh này; sẽ đúng sau khi merge đủ các tuần.
  - Đã đặt link trước tới các bài chưa viết: W4-J08 (`08-the-claude-md-file.md`), W4-K04, W4-K07. Giữ đúng tên file theo bảng.
  - Lesson 8–12 có URL dạng `https://academy.claude.com/courses/claude-code-101/<slug>`: `the-claude-md-file`, `subagents`, `skills`, `mcp`, `hooks`.

### 2026-12-08 · Nhóm J-2

- **Đã xong (9/9):** W4-J08 → W4-J12, W4-B8-01 → W4-B8-04, tất cả ✅. Không có bài ⚠️.
- **Nguồn:** cả 9 trang bài đọc được dạng văn bản. Module 8 của *Building with the Claude API* gồm đúng 4 bài (bài 57–60). Slug thật của bài B8-04 là `enhancements-with-mcp-servers`, của B8-01 là `anthropic-apps`. Đối chiếu tài liệu: memory, sub-agents, skills, mcp, hooks (code.claude.com) và computer-use-tool (platform.claude.com).
- **Khác biệt bài giảng và tài liệu (đã ghi trong bài):** custom command đã gộp vào skill, Claude có thể tự gọi (J10); subagent mới thường được nhận mà không cần khởi động lại (J09); computer use trên model mới dùng `computer_toolset_20260801` (B8-01).
- **Code:** script hook Python trong J12 qua `py_compile` và chạy thử với stdin giả (exit 2 với `.env`, exit 0 với file thường); các khối JSON hợp lệ. Code computer use trong B8-01 qua `py_compile`, không gọi API.
- **Thuật ngữ mới đề xuất:** deterministic → tất định (hook luôn chạy khi sự kiện xảy ra); matcher → matcher (bộ lọc tên tool của hook); toolset → toolset (một mục trong `tools` cung cấp nhiều tool con); custom command → custom command (lệnh tuỳ chỉnh, nay gộp vào skill); workspace trust → hộp thoại tin cậy thư mục; TDD → TDD (viết test trước rồi mới viết code).
- **Việc phiên sau cần biết:**
  - J12 đã là bài chính về hook (sự kiện, matcher, exit code, `CLAUDE_PROJECT_DIR`, ví dụ chặn file nhạy cảm). W4-K05 chỉ nên bổ sung phần nâng cao: hook đầu ra JSON, `Stop` hook ép chạy test, hook kiểu `prompt`/`http`, `onFailure: "block"`.
  - J08 đã nói vị trí, `/init`, `@import`, giới hạn ~200 dòng, `.claude/rules/`. W4-K02 nên tập trung vào cách viết để Claude làm theo, tránh lặp.
  - J11 có link trước tới `../M-bao-mat/01-prompt-injection-va-cach-phong.md` (W4-M01).

### 2026-12-08 · Nhóm K-1

- **Đã xong (5/5):** W4-K01 → W4-K05, tất cả ✅. Không có bài ⚠️.
- **Nguồn:** khoá Claude Code in Action có 9 bài, đều đọc được dạng văn bản. Slug thật khác tên bài ở vài chỗ: K02 là `a-claude-md-that-follows`, K06 là `routines-and-headless`. Các slug còn lại: `github-actions-and-code-review`, `trust-it-verifying-unsupervised-runs`, `plugins`. Đối chiếu tài liệu: goal, checkpointing, worktrees, memory, skills, permission-modes, permissions, hooks.
- **Code:** script `check.py` (K03) qua `py_compile`. Không gọi API.
- **Thuật ngữ mới đề xuất:** goal → `/goal` (điều kiện hoàn thành, model khác kiểm tra sau mỗi lượt); worktree → worktree (bản checkout riêng cho phiên song song); verification skill → skill kiểm chứng; progressive disclosure → nạp dần thông tin (đã dùng ở tuần 3, nên gộp chung); permission rules → luật quyền (allow, ask, deny).
- **Việc phiên sau cần biết:**
  - K01 đã nói `/loop` ở mức giới thiệu. K06 (scheduled tasks và headless) có thể đi sâu `/loop`, chạy theo lịch, `claude -p`.
  - K04 đã có ví dụ `claude -p ... --permission-mode dontAsk --allowedTools`. K06 và K08 nên link về K04 thay vì giải thích lại `dontAsk`.
  - K03 nói skill kiểm chứng và gợi ý ghép với Stop hook; K05 có ví dụ Stop hook trả JSON. K08 (verifying unsupervised runs) nên link hai bài này.

### 2026-12-08 · Nhóm K-2

- **Đã xong (4/4):** W4-K06 → W4-K09, tất cả ✅. Không có bài ⚠️.
- **Nguồn:** cả 4 trang bài đọc được dạng văn bản. Đối chiếu tài liệu: headless, routines (cloud scheduled tasks), agent-sdk/python, github-actions, code-review, hooks, plugins/overview, plugins/install. Lưu ý URL tài liệu plugin đã chuyển sang `code.claude.com/docs/en/plugins/...`.
- **Code:** ví dụ Agent SDK (K06) và script bọc `claude -p` kiểm exit code + JSON (K08) qua `py_compile`; không gọi API. Hai workflow YAML (K07) parse hợp lệ; JSON `plugin.json` (K09) hợp lệ.
- **Thuật ngữ mới đề xuất:** cloud scheduled task → tác vụ theo lịch trên cloud (trước gọi là routine); bare mode → `--bare` (chạy không nạp hook, skill, plugin, MCP, CLAUDE.md); plugin → plugin (gói skill, subagent, hook, MCP); marketplace → marketplace (nơi liệt kê plugin); supply chain → chuỗi cung ứng.
- **Việc phiên sau cần biết:**
  - K09 có link trước tới `../M-bao-mat/02-guardrails-quan-ly-api-key-va-quyen.md` (W4-M02), nhắc plugin là rủi ro chuỗi cung ứng. M02 có thể nhắc lại ý này.
  - K07 có ví dụ API key lưu trong `secrets` của GitHub; M02 (quản lý API key) có thể link về K07.
  - K06 ghi rõ `claude -p` không có `--bare` sẽ chạy hook và MCP của repo chưa tin mà không hỏi; M01 (prompt injection) có thể dùng làm ví dụ.

### 2026-12-08 · Nhóm L-M

- **Đã xong (6/6):** W4-L01 → W4-L04, W4-M01, W4-M02, tất cả ✅. Không có bài ⚠️.
- **Nguồn:** khoá Introduction to evals có 4 bài, đọc được dạng văn bản (kèm video không xem được). Một số khối code/cấu hình chỉ hiện "Loading": mẫu prompt judge, schema, `golden.json` (L02), prompt mới (L03), workflow YAML (L04). Code trong các bài này tự viết theo mô tả và đã ghi rõ trong mục Lưu ý. Slug bài L04 là `evals-in-production`. Bài M01, M02 tự biên soạn từ: mitigate-jailbreaks, reduce-prompt-leak, api-keys, workspaces, authentication (platform.claude.com) và security, permissions, managed-settings (code.claude.com).
- **Khác biệt bài giảng và tài liệu (đã ghi trong bài):** demo của khoá evals dùng Haiku 4.5, Sonnet 5, Opus 5 với giá tháng 8/2026; L01 ghi thêm giá hiện hành đã đối chiếu trang Pricing (Haiku 5.5 $0.10/$0.50 cho prompt ≤100K, Sonnet 5.5 $2/$10, Opus 5.5 $4/$20, Fable 5.2 $8/$40). Trang reduce-prompt-leak còn nhắc prefill, M02 ghi rõ prefill không còn dùng được.
- **Code:** 6 khối Python (L01–L04, M01, M02) qua `py_compile`; L03 chạy thử phần format prompt và tách JSON sau `</source>`. JSON settings (M02) hợp lệ. Không gọi API.
- **Thuật ngữ mới đề xuất:** accuracy floor → ngưỡng độ chính xác; cost per completed task → chi phí cho mỗi tác vụ hoàn thành; golden set → bộ đáp án mong đợi (`golden.json`); smoke eval → smoke eval (bộ eval rút gọn chạy mỗi PR); drift → drift (trôi chất lượng); regression → hồi quy; threat model → mô hình mối đe doạ; indirect prompt injection → prompt injection gián tiếp; defense in depth → phòng thủ nhiều lớp; least privilege → đặc quyền tối thiểu; service account → service account (danh tính không phải người); Workload Identity Federation → WIF (đổi danh tính môi trường lấy token ngắn hạn); workspace → workspace.
- **Việc phiên sau cần biết:**
  - Nhóm N chỉ đọc mục "Tự kiểm tra" và "Lưu ý" của các bài. Các bài tuần 4 đều có mục "Câu bẫy" trong Lưu ý, dùng được trực tiếp làm câu hỏi ôn.
  - Tỷ trọng phần thi nằm trong `README.md` ở gốc repo (Applications & Integration 33,1%, Model Selection 16,8%, Agents 14,7%, Prompt & Context 11,0%, Tools & MCP 10,6%, Security 8,1%, Claude Code 3,1%, Eval 2,6%).
  - Tuần 2 và tuần 3 chưa merge vào `main`; muốn đọc bài các tuần đó thì vào worktree `../senior-interview-prep-tuan-2`, `../senior-interview-prep-tuan-3`.

### 2026-12-08 · Nhóm N

- **Đã xong (2/2):** W4-N01, W4-N02, cả hai ✅. Tuần 4 đã xong 33/33 bài.
- **Nguồn:** N01 chỉ lấy từ mục "Lưu ý" và "Tự kiểm tra" của các bài tuần 1–4. Mỗi lời giải có link về bài gốc; các link tới tuần 2 và tuần 3 chỉ mở được sau khi hai nhánh đó merge vào `main`. N02 dựa trên `README.md` (nguồn cộng đồng không chính thức) và các mẫu bẫy trong N01.
- **Độ dài:** N01 là đề 30 câu nên dài hơn giới hạn 900 từ (khoảng 2.900 từ, phần lớn là câu hỏi và đáp án). N02 khoảng 1.170 từ khi đếm cả bảng.
- **Lỗ hổng nội dung:** tuần 1 còn 8 bài nhóm W1-B6 (extended thinking, ảnh, PDF, citations, prompt caching ×3, code execution và Files API) và bài W1-OT chưa viết (⬜ trong `tuan-1/TIEN-DO.md`, nhánh `bai-hoc/tuan-1` trên remote không có thêm commit). N01 và N02 ghi rõ lỗ hổng này và khuyên đọc tài liệu chính thức cho các chủ đề đó.
- **Thuật ngữ mới đề xuất:** elimination → loại trừ đáp án; flag/mark for review → đánh dấu để xem lại.
- **Việc cần làm cuối tuần (người dùng tự làm):**
  1. Rà lại các bài tuần 4.
  2. Tạo PR: `gh pr create --base main --head bai-hoc/tuan-4`, review rồi merge.
  3. Gộp các thuật ngữ đề xuất trong ghi chú bàn giao của các nhóm J, K, L-M, N vào `THUAT-NGU.md`.
  4. Merge tuần 2 và tuần 3 để các link chéo tuần hoạt động; viết nốt nhóm W1-B6 và W1-OT của tuần 1.

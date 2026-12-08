# W3-I05 · Chia sẻ skill (Sharing skills)

> **Khoá:** Introduction to agent skills · **Bài gốc:** Sharing skills ([link](https://academy.claude.com/courses/introduction-to-agent-skills/sharing-skills)) · **Đọc:** ~6 phút

## Bạn sẽ học được gì

- So sánh ba cách phân phối skill: commit vào repo, plugin, managed settings của doanh nghiệp.
- Chọn cách phân phối phù hợp với từng tình huống.
- Hiểu quan hệ giữa skill và subagent, và cách preload skill cho subagent tuỳ chỉnh.

## Nội dung chính

Một skill review PR chỉ mình bạn dùng đã có ích; chia sẻ cho cả nhóm thì nó **chuẩn hoá** cách review và tạo trải nghiệm nhất quán trong tổ chức.

### Cách 1: commit vào repo

Cách đơn giản nhất: đặt skill trong `.claude/skills`. Ai clone repo cũng có skill, không cần cài thêm. Khi bạn push bản cập nhật, mọi người nhận được ở lần pull tiếp theo.

Hợp với chuẩn code của nhóm, quy trình riêng của dự án, skill tham chiếu cấu trúc codebase.

### Cách 2: plugin

Plugin mở rộng Claude Code, thiết kế để chia sẻ giữa các nhóm và dự án. Trong project plugin, tạo thư mục `skills/` với cấu trúc giống `.claude`: mỗi skill một thư mục có `SKILL.md`. Sau khi đưa plugin lên một **marketplace**, người khác tìm và cài vào Claude Code của họ.

Hợp khi skill **không quá gắn với một dự án** và có ích cho cộng đồng rộng hơn nhóm bạn. Skill plugin có namespace dạng `/plugin-name:skill-name`.

### Cách 3: managed settings của doanh nghiệp

Quản trị viên triển khai skill cho cả tổ chức qua managed settings: mỗi skill nằm trong `.claude/skills/` bên trong thư mục managed settings trên từng máy, ví dụ `/etc/claude-code/.claude/skills/` trên Linux. Skill doanh nghiệp có **ưu tiên cao nhất**, đè skill cá nhân và skill dự án cùng tên.

Managed settings còn kiểm soát plugin. Ví dụ `strictKnownMarketplaces` giới hạn marketplace nào người dùng được thêm và cài plugin (xem phần Ví dụ code).

Hợp với chuẩn **bắt buộc**: yêu cầu bảo mật, quy trình tuân thủ, quy ước code phải nhất quán toàn tổ chức. Từ khoá là **"phải"**.

| Cách | Phạm vi | Khi nào dùng |
|---|---|---|
| Commit vào repo | Người làm trong repo | Chuẩn nhóm, quy trình dự án |
| Plugin | Ai cài plugin | Skill dùng được ở nhiều dự án, cộng đồng |
| Managed settings | Cả tổ chức, ưu tiên cao nhất | Chuẩn bắt buộc, bảo mật, tuân thủ |

### Skill và subagent

Điều nhiều người bất ngờ: **subagent không thấy skill bạn đã gọi** trong hội thoại chính. Khi được giao việc, subagent bắt đầu với ngữ cảnh mới, trừ khi là **fork** (bắt đầu với bản sao hội thoại). Subagent bắt đầu mới vẫn tự tìm và gọi skill qua tool `Skill`, miễn là nó có tool đó.

Phân biệt:

- **Subagent có sẵn** (Explore, Plan) không preload skill.
- **Subagent tuỳ chỉnh** preload được các skill liệt kê trong trường `skills`. Nếu bạn khai báo `tools`, giữ `Skill` trong danh sách để subagent vẫn gọi được skill không liệt kê.
- Skill preload được nạp **toàn bộ khi subagent khởi động**, không theo nhu cầu như ở hội thoại chính.

Mẫu này hợp khi các subagent cần skill khác nhau (review frontend khác backend), hoặc muốn áp chuẩn trong việc được giao mà không phụ thuộc prompt.

## Ví dụ code

Subagent preload hai skill, file `.claude/agents/frontend-reviewer.md`:

```markdown
---
name: frontend-security-accessibility-reviewer
description: Use this agent when you need to review frontend code for accessibility and performance.
tools: Bash, Glob, Grep, Read, WebFetch, WebSearch, Skill
model: sonnet
color: blue
skills: accessibility-audit, performance-check
---
Review the frontend files named in your task. Apply the preloaded skills to every review.
```

Giới hạn marketplace trong managed settings:

```json
"strictKnownMarketplaces": [
  { "source": "github", "repo": "acme-corp/approved-plugins" },
  { "source": "url", "url": "https://plugins.example.com/marketplace.json" }
]
```

## Lưu ý

- Câu bẫy: "subagent tự thừa hưởng mọi skill đang dùng ở hội thoại chính". Sai: subagent bắt đầu với ngữ cảnh mới; muốn chắc có skill thì preload qua `skills`.
- Bài gốc nói phải khởi động lại nếu `.claude/agents` chưa có khi mở phiên. Tài liệu hiện tại ghi Claude Code theo dõi thư mục này và nhận file mới trong vài giây (xem [W3-H02](../H-subagents/02-creating-a-subagent.md)). Nếu subagent chưa xuất hiện, khởi động lại vẫn là cách chắc chắn.
- Theo tài liệu, không preload được skill có `disable-model-invocation: true`; muốn chặn subagent gọi skill hoàn toàn, bỏ `Skill` khỏi `tools`.

## Tự kiểm tra

1. Cách nào phù hợp để áp một quy trình tuân thủ **bắt buộc** cho toàn tổ chức?
   - A. Commit vào một repo.
   - B. Plugin trên marketplace công khai.
   - C. Managed settings của doanh nghiệp.
   - D. Gửi file qua email.
2. Subagent Explore có tự preload skill của bạn không?
   - A. Có, mọi skill.
   - B. Không, subagent có sẵn không preload skill.
   - C. Chỉ skill cá nhân.
   - D. Chỉ skill enterprise.
3. Subagent tuỳ chỉnh có `tools: Read, Grep` và `skills: api-conventions`. Nó có gọi được skill khác không liệt kê không?
   - A. Có, luôn luôn.
   - B. Không, vì thiếu tool `Skill` trong danh sách `tools`.
   - C. Có, nếu skill ở enterprise.
   - D. Không, vì `skills` chặn mọi skill khác.

<details>
<summary>Đáp án</summary>

1. C: ưu tiên cao nhất, triển khai toàn tổ chức.
2. B: chỉ subagent tuỳ chỉnh mới preload qua `skills`.
3. B: muốn gọi skill ngoài danh sách preload, cần giữ `Skill` trong `tools`.

</details>

## Nguồn

- [Sharing skills](https://academy.claude.com/courses/introduction-to-agent-skills/sharing-skills)
- [Claude Code: Extend Claude with skills](https://code.claude.com/docs/en/skills)
- [Claude Code: Create custom subagents](https://code.claude.com/docs/en/sub-agents)

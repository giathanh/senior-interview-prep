# W4-J10 · Skill (Skills)

> **Khoá:** Claude Code 101 · **Bài gốc:** Skills ([link](https://academy.claude.com/courses/claude-code-101/skills)) · **Bài chính:** [W3-I01 → W3-I06](../../tuan-3/I-agent-skills/01-what-are-skills.md)

## Phần bổ sung

Cấu trúc skill (`SKILL.md`, `description`, thư mục `~/.claude/skills/` và `.claude/skills/`) và cơ chế nạp khi cần đã có ở nhóm W3-I. Bài này thêm hai điểm.

**1. Custom command đã gộp vào skill.** Trước đây, file trong `.claude/commands/` là **custom command** (lệnh tuỳ chỉnh), chỉ chạy khi bạn gõ `/ten-lenh`. Nay chúng được xử lý như skill: file cũ vẫn chạy, nhưng Claude cũng **tự gọi** được khi thấy phù hợp. Bài giảng có ghi chú sửa lại điểm này so với video. Muốn thêm script hay file phụ thì chuyển `.claude/commands/deploy.md` thành `.claude/skills/deploy/SKILL.md`; bạn vẫn gõ `/deploy` như cũ. Nếu skill và command trùng tên, skill được ưu tiên.

**2. Ai được gọi skill.** Mặc định cả bạn (gõ `/ten-skill`) và Claude (tự nạp khi liên quan) đều gọi được. Hai trường frontmatter giới hạn việc này:

| Trường | Bạn gọi | Claude tự gọi | Dùng cho |
|---|---|---|---|
| (mặc định) | Có | Có | Phần lớn skill |
| `disable-model-invocation: true` | Có | Không | Việc có tác dụng phụ: deploy, commit, gửi tin nhắn |
| `user-invocable: false` | Không | Có | Kiến thức nền, không phải một hành động |

```markdown
---
name: deploy
description: Deploy ứng dụng lên production
disable-model-invocation: true
---
Chạy test, build, rồi deploy. Kiểm tra lại sau khi deploy.
```

Lý do: bạn không muốn Claude tự deploy chỉ vì thấy code "có vẻ đã xong".

Bài giảng gợi ý các skill nên có: chuẩn review code của nhóm, định dạng commit message, hướng dẫn thương hiệu, và bất kỳ lời giải thích nào bạn phải lặp đi lặp lại.

## Nguồn

- [Skills](https://academy.claude.com/courses/claude-code-101/skills)
- [Extend Claude with skills](https://code.claude.com/docs/en/skills)

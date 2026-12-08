# W3-I04 · Skill so với các tính năng khác của Claude Code (Skills vs. other Claude Code features)

> **Khoá:** Introduction to agent skills · **Bài gốc:** Skills vs. other Claude Code features ([link](https://academy.claude.com/courses/introduction-to-agent-skills/skills-vs-other-claude-code-features)) · **Đọc:** ~5 phút

## Bạn sẽ học được gì

- Phân biệt skill với CLAUDE.md, subagent, hook và MCP server.
- Chọn đúng tính năng cho từng nhu cầu, tránh nhồi mọi thứ vào skill.
- Kết hợp nhiều tính năng trong một cấu hình thực tế.

## Nội dung chính

Năm cách tuỳ biến Claude Code giải các bài toán khác nhau; chọn sai dẫn tới phức tạp không cần thiết.

### CLAUDE.md và skill

**CLAUDE.md** nạp vào **mọi** cuộc hội thoại. Muốn Claude dùng strict mode của TypeScript trong dự án, ghi vào CLAUDE.md.

**Skill** nạp **theo nhu cầu**. Khi yêu cầu khớp, chỉ dẫn của skill mới nhập vào hội thoại. Checklist review PR không cần có mặt khi bạn viết code mới.

| Dùng CLAUDE.md cho | Dùng skill cho |
|---|---|
| Chuẩn chung luôn áp dụng cho dự án | Chuyên môn cho từng loại việc |
| Ràng buộc như "không bao giờ sửa schema database" | Kiến thức chỉ đôi khi mới cần |
| Framework ưa dùng, phong cách code | Quy trình chi tiết sẽ làm rối mọi hội thoại |

### Skill và subagent

**Skill thêm kiến thức vào hội thoại hiện tại**: khi kích hoạt, chỉ dẫn nhập vào ngữ cảnh đang có.

**Subagent chạy trong ngữ cảnh riêng**: nhận nhiệm vụ, làm độc lập, trả kết quả, tách biệt khỏi hội thoại chính (xem nhóm H, [W3-H01](../H-subagents/01-what-are-subagents.md)).

Dùng **subagent** khi:

- Muốn giao việc cho một ngữ cảnh thực thi riêng.
- Cần quyền dùng tool khác với hội thoại chính.
- Muốn cô lập việc được giao khỏi ngữ cảnh chính.

Dùng **skill** khi:

- Muốn tăng kiến thức của Claude cho việc hiện tại.
- Chuyên môn đó áp dụng xuyên suốt hội thoại.

### Skill và hook

**Hook chạy theo sự kiện** (event-driven): ví dụ chạy linter mỗi lần Claude lưu file, hoặc kiểm tra đầu vào trước một số lời gọi tool.

**Skill chạy theo yêu cầu** (request-driven): kích hoạt dựa trên điều bạn đang hỏi.

| Dùng hook cho | Dùng skill cho |
|---|---|
| Việc phải chạy sau mỗi lần lưu file | Kiến thức định hướng cách Claude xử lý yêu cầu |
| Kiểm tra trước những lời gọi tool cụ thể | Hướng dẫn ảnh hưởng tới suy luận của Claude |
| Tác dụng phụ tự động theo hành động của Claude | |

Điểm then chốt: hook là **code chắc chắn chạy**, skill là **chỉ dẫn Claude cân nhắc**. Việc gì bắt buộc xảy ra mỗi lần thì đặt vào hook.

### MCP server

MCP server cung cấp **tool và tích hợp bên ngoài** (cơ sở dữ liệu, API, dịch vụ), là một loại khác hẳn skill. Skill dạy Claude **cách làm**; MCP cho Claude **khả năng làm** những việc trước đó không làm được. Hai thứ bổ trợ nhau: một skill có thể hướng dẫn cách dùng tool từ một MCP server. Xem module [W3-B7](../B7-mcp/).

### Ghép lại

Một cấu hình điển hình:

| Tính năng | Vai trò |
|---|---|
| CLAUDE.md | Chuẩn dự án luôn bật |
| Skill | Chuyên môn theo việc, nạp khi cần |
| Hook | Thao tác tự động theo sự kiện |
| Subagent | Ngữ cảnh riêng cho việc được giao |
| MCP server | Tool và tích hợp bên ngoài |

Đừng ép mọi thứ vào skill; hãy kết hợp nhiều tính năng.

## Ví dụ code

Thư mục `.claude/` của một dự án kết hợp các tính năng:

```text
my-project/
├── CLAUDE.md                     # luôn nạp: "dùng TypeScript strict mode"
├── .mcp.json                     # MCP server: kết nối database, issue tracker
└── .claude/
    ├── settings.json             # hook: chạy linter sau mỗi lần sửa file
    ├── skills/
    │   └── pr-review/SKILL.md    # nạp khi người dùng nhờ review PR
    └── agents/
        └── code-reviewer.md      # subagent review trong ngữ cảnh riêng,
                                  # có thể preload skill pr-review
```

## Lưu ý

- Câu bẫy phỏng vấn: "muốn linter luôn chạy sau khi sửa file thì viết skill". Sai: skill chỉ là chỉ dẫn, Claude có thể không áp dụng. Việc bắt buộc mỗi lần phải dùng hook.
- Câu bẫy thứ hai: "skill và subagent là một". Skill thêm kiến thức vào ngữ cảnh **hiện tại**; subagent tạo ngữ cảnh **mới**. Có thể kết hợp: skill có `context: fork` chạy trong một subagent, và subagent có thể preload skill qua trường `skills` ([W3-I05](05-sharing-skills.md)).

## Tự kiểm tra

1. Bạn muốn mọi hội thoại đều tuân thủ "không sửa schema database". Đặt ở đâu?
   - A. Skill.
   - B. CLAUDE.md.
   - C. Subagent.
   - D. MCP server.
2. Bạn muốn chạy formatter **mỗi lần** Claude lưu file. Dùng gì?
   - A. Skill có description "format code".
   - B. Hook.
   - C. CLAUDE.md.
   - D. Subagent.
3. Khác biệt cốt lõi giữa skill và subagent là gì?
   - A. Skill thêm kiến thức vào ngữ cảnh hiện tại; subagent chạy trong ngữ cảnh riêng.
   - B. Skill chạy theo sự kiện; subagent chạy theo yêu cầu.
   - C. Subagent luôn nạp vào mọi hội thoại.
   - D. Không có khác biệt.

<details>
<summary>Đáp án</summary>

1. B: ràng buộc luôn áp dụng thuộc về CLAUDE.md.
2. B: hook chạy theo sự kiện, chắc chắn xảy ra.
3. A: B mô tả hook so với skill, không phải subagent.

</details>

## Nguồn

- [Skills vs. other Claude Code features](https://academy.claude.com/courses/introduction-to-agent-skills/skills-vs-other-claude-code-features)
- [Claude Code: Extend Claude with skills](https://code.claude.com/docs/en/skills)

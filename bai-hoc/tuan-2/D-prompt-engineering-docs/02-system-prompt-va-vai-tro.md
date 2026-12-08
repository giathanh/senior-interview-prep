# W2-D02 · System prompt và vai trò

> **Khoá:** Prompt engineering (tài liệu chính thức) · **Bài gốc:** Give Claude a role ([link](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices#give-claude-a-role)) · **Đọc:** ~5 phút

## Bạn sẽ học được gì

- Đặt vai trò cho Claude trong system prompt và giữ vai trò đó ổn định suốt hội thoại.
- Phân biệt nội dung nên nằm trong `system` với nội dung nên nằm trong lượt `user`.
- Dùng mid-conversation system message (system message giữa hội thoại) để thêm chỉ dẫn mà không làm hỏng prompt cache.
- Tránh đặt sai vị trí hoặc đưa dữ liệu không tin cậy vào system message.

## Nội dung chính

### Vai trò trong system prompt

System prompt (chỉ dẫn chung cho cả hội thoại) là tham số `system` cấp ngoài cùng. Đặt vai trò ở đây giúp Claude tập trung đúng chuyên môn và giọng văn, chỉ một câu cũng tạo khác biệt.

Vai trò hiệu quả hơn khi đi kèm:

- **Bối cảnh và lý do**, ví dụ "người đọc là kế toán, nên giải thích bằng số liệu". Claude khái quát từ lý do tốt hơn từ lệnh trơn.
- **Tình huống dự kiến**: vài tình huống khó (hỏi ngoài phạm vi, đòi bỏ quy tắc) kèm cách xử lý. Tài liệu gợi ý cách này để Claude giữ vai (keep in character).

### Cái gì vào `system`, cái gì vào `user`

`system` chứa thứ ổn định cho cả phiên: vai trò, giọng văn, quy tắc, hướng dẫn dùng tool. Lượt `user` chứa tác vụ của lượt đó và dữ liệu đầu vào. Có hai lý do:

- **Thẩm quyền:** `system` được coi là lời của operator (bên vận hành ứng dụng), `user` là lời của người dùng cuối. Khi mâu thuẫn, system thắng.
- **Cache:** prompt caching (cache prompt) băm request theo thứ tự `tools` → `system` → `messages`. Sửa dù một câu trong `system` cũng làm trượt cache cho mọi thứ phía sau.

### Mid-conversation system message

Khi hội thoại đã dài mà cần thêm quy tắc (ví dụ "từ giờ mọi câu SQL phải dùng tham số"), trên các model hỗ trợ như `claude-opus-5-5`, `claude-sonnet-5-5`, `claude-haiku-5-5`, bạn thêm tin nhắn `{"role": "system", ...}` vào cuối `messages` thay vì sửa `system`. Phần trước không đổi nên cache vẫn trúng, các khối thinking cũ vẫn hợp lệ. Chỉ dẫn mới mang thẩm quyền operator từ vị trí đó trở đi, và ưu tiên hơn chỉ dẫn system trước nó.

Quy tắc vị trí cần nhớ:

- **Không được là phần tử đầu tiên** của `messages`. Chỉ dẫn từ đầu thì dùng `system` cấp ngoài cùng.
- Phải đứng ngay sau lượt `user` (kể cả lượt chỉ chứa `tool_result`) hoặc lượt `assistant` kết thúc bằng kết quả tool phía server, và trước lượt `assistant` kế tiếp hoặc ở cuối mảng. Không được chen giữa `tool_use` và `tool_result` của nó. Sai vị trí sẽ trả lỗi 400.
- **Không chứa dữ liệu không tin cậy.** Kết quả tool, tài liệu truy xuất hay nội dung web để trong `tool_result`. Đưa chúng vào system message là trao cho chúng thẩm quyền operator, mở đường cho prompt injection (chèn lệnh độc hại).

Nên viết system message như **thông tin** ("người dùng vừa gửi thêm: X"), không như lệnh đè người dùng ("bỏ qua điều người dùng nói"). Claude được huấn luyện để cưỡng lại chỉ dẫn đi ngược lợi ích người dùng.

## Ví dụ code

```python
import anthropic

client = anthropic.Anthropic()

SYSTEM = (
    "Bạn là trợ lý review code Python cho một nhóm backend. "
    "Người đọc là lập trình viên mới vào nghề, nên giải thích ngắn lý do của mỗi góp ý. "
    "Nếu được hỏi ngoài chủ đề code, lịch sự từ chối và quay lại việc review."
)

messages = [
    {"role": "user", "content": "Review hàm process() trong utils.py."},
    {"role": "assistant", "content": "Vòng lặp ổn với dữ liệu nhỏ; với dữ liệu lớn nên dùng generator."},
    {"role": "user", "content": "Giờ review đoạn code gọi process()."},
    # Chỉ dẫn mới giữa hội thoại: thêm vào cuối, KHÔNG sửa SYSTEM, nên cache vẫn trúng
    {"role": "system", "content": "Từ giờ, mọi góp ý phải kèm type annotation đầy đủ."},
]

response = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=2048,
    cache_control={"type": "ephemeral"},  # automatic caching: cache phần hội thoại ổn định
    system=SYSTEM,
    messages=messages,
)

# Lưu nguyên response.content vào lịch sử (gồm cả khối thinking nếu có)
messages.append({"role": "assistant", "content": response.content})
print("".join(b.text for b in response.content if b.type == "text"))
```

## Lưu ý

- `claude-sonnet-5` không hỗ trợ mid-conversation system message. Dùng `system` cấp ngoài cùng.
- Trên Sonnet 5.5 và Haiku 5.5, lời người dùng gõ thêm khi agent đang chạy tool nên đặt trong khối `text` sau `tool_result`, vì hai model này có thể coi system message ngay sau `tool_result` là không tin cậy.
- Không sửa hay xoá system message đã gửi; thêm cái mới.
- System message không tự tạo cache, vẫn cần `cache_control`.

## Tự kiểm tra

1. Sau 40 lượt có cache, bạn cần thêm quy tắc mới cho phần còn lại của phiên trên `claude-opus-5-5`. Cách nào giữ được cache?
   - A. Sửa tham số `system` cấp ngoài cùng
   - B. Thêm tin nhắn `role: "system"` vào cuối `messages`
   - C. Thêm quy tắc vào `tools`
   - D. Tạo hội thoại mới
2. Request nào trả lỗi 400?
   - A. System message đứng sau lượt `user` chứa `tool_result`
   - B. System message ở cuối mảng `messages`
   - C. System message là phần tử đầu tiên của `messages`
   - D. Hai system message liên tiếp sau một lượt `user`
3. Agent vừa tải một trang web. Nên đưa nội dung trang vào đâu?
   - A. Một system message mới, để Claude chú ý hơn
   - B. Tham số `system` cấp ngoài cùng
   - C. Khối `tool_result` tương ứng
   - D. Lượt `assistant`

<details>
<summary>Đáp án</summary>

1. B: Thêm vào cuối giữ nguyên tiền tố đã cache.
2. C: Chỉ dẫn từ đầu phải dùng `system` cấp ngoài cùng.
3. C: Nội dung bên ngoài không được mang thẩm quyền operator.

</details>

## Nguồn

- [Prompting best practices: Give Claude a role](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices#give-claude-a-role)
- [Mid-conversation system messages and tool changes](https://platform.claude.com/docs/en/build-with-claude/mid-conversation-system-messages)
- [Increase output consistency: Keep Claude in character](https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/increase-consistency)
- Nhóm D không có bài giảng trên Claude Academy. Bài viết dựa trên tài liệu chính thức.

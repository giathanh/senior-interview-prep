# W1-B1-05 · System prompt trong Claude API

> **Khoá:** Building with the Claude API · **Bài gốc:** System prompts ([link](https://academy.claude.com/courses/building-with-the-claude-api)) · **Đọc:** ~4 phút

## Bạn sẽ học được gì

- Hiểu mục đích của `system prompt` và cách truyền đúng trong Messages API.
- Phân biệt hai định dạng của tham số `system`: chuỗi thuần và mảng block văn bản.
- Thiết kế `system prompt` rõ ràng để định hình vai trò, giọng điệu và quy tắc cho ứng dụng.

## Nội dung chính

### System prompt là gì và vì sao cần dùng

**System prompt** (chỉ dẫn chung cho cả cuộc hội thoại) là phần ngữ cảnh và quy tắc cấp hệ thống mà bạn gửi cho Claude trước nội dung của người dùng. Khác với một số API khác đặt `role: "system"` bên trong mảng `messages`, Claude Messages API dùng tham số riêng ở cấp cao nhất là `system`.

Tách biệt `system` khỏi `messages` mang lại ba lợi ích thực tế:

- **Định hình vai trò và giọng điệu:** Chỉ cần một câu rõ ràng (như *"Bạn là kỹ sư Python giải thích ngắn gọn cho người mới"*) cũng giúp model tập trung đúng chuyên môn và phong cách.
- **Giữ quy tắc nhất quán qua nhiều lượt:** Các yêu cầu chung như ngôn ngữ phản hồi, phạm vi nghiệp vụ hoặc quy tắc từ chối nằm tập trung một chỗ thay vì lặp lại trong từng **prompt** (nội dung gửi cho model).
- **Tách ranh giới dữ liệu:** Chỉ dẫn của nhà phát triển tách khỏi đầu vào của người dùng cuối, giúp quản lý mã nguồn dễ hơn và hỗ trợ phòng vệ trước **prompt injection** (chèn lệnh độc hại).

### Hai cách truyền tham số `system`

Tham số `system` là tuỳ chọn và chấp nhận hai kiểu dữ liệu:

- **Chuỗi (`string`):** Gọn nhẹ, phù hợp khi chỉ dẫn ngắn và không cần cấu hình thêm.
- **Mảng các `TextBlockParam`:** Danh sách các object dạng `{"type": "text", "text": "..."}`. Dạng mảng này cần thiết khi bạn muốn gắn `cache_control` để bật **prompt caching** (cache prompt — lưu phần đầu request để dùng lại) cho những chỉ dẫn dài hoặc tài liệu nền lặp lại nhiều lần.

### Nguyên tắc viết system prompt hiệu quả

Hãy viết trực tiếp, cụ thể về đối tượng người dùng, quy tắc bắt buộc và những gì model không được làm. Giải thích ngắn gọn **vì sao** một quy tắc quan trọng (ví dụ: *"đầu ra sẽ đọc bằng giọng máy nên không dùng ký hiệu đặc biệt"*) giúp model tổng quát hoá tốt hơn. Nếu chỉ dẫn gồm nhiều phần như vai trò, quy tắc và ví dụ, bạn có thể bọc bằng thẻ XML (như `<rules>`) để cấu trúc rõ ràng.

## Ví dụ code

```python
import anthropic

client = anthropic.Anthropic()

# Truyền system prompt ở tham số cấp cao nhất `system`, không đặt trong `messages`
response = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=1024,
    system=(
        "Bạn là trợ lý rà soát code Python. "
        "Trả lời bằng tiếng Việt, nêu tối đa 3 lỗi quan trọng nhất "
        "và kèm ví dụ sửa ngắn gọn."
    ),
    messages=[
        {
            "role": "user",
            "content": "Kiểm tra giúp mình hàm chia hai số: def div(a, b): return a / b",
        }
    ],
)

for block in response.content:
    if block.type == "text":
        print(block.text)
```

## Lưu ý

- **Không đặt `role: "system"` trong `messages`:** Đây là bẫy rất hay gặp với lập trình viên quen API khác. Trong Claude Messages API, `messages` chỉ nhận vai trò `"user"` và `"assistant"`; chỉ dẫn hệ thống phải nằm ở tham số `system`.
- **Phải gửi lại `system` ở mỗi lượt:** Vì Messages API là stateless, trong **hội thoại nhiều lượt** bạn cần truyền lại `system` trong mọi request. Nếu `system` dài, hãy dùng dạng mảng block kèm `cache_control` để tiết kiệm chi phí.
- **System prompt không phải lớp bảo mật tuyệt đối:** Đừng chỉ dựa vào câu cấm trong `system` để bảo vệ dữ liệu nhạy cảm; hãy kết hợp phân quyền ở backend và **guardrail** (lớp bảo vệ).

## Tự kiểm tra

1. Trong Claude Messages API, bạn truyền system prompt vào vị trí nào của request?
   - A. Phần tử đầu tiên trong mảng `messages` với `role: "system"`.
   - B. Tham số cấp cao nhất `system` của request.
   - C. Header HTTP `anthropic-system`.
   - D. Bên trong tham số `metadata`.
2. Khi nào bạn nên truyền `system` dưới dạng mảng các block `{"type": "text", "text": ...}` thay vì chuỗi thuần?
   - A. Khi chỉ muốn gửi một câu gán vai trò ngắn.
   - B. Khi cần gắn `cache_control` để bật prompt caching cho phần chỉ dẫn dài.
   - C. Khi không muốn dùng tham số `messages`.
   - D. Khi muốn model bỏ qua `max_tokens`.
3. Trong một cuộc hội thoại 5 lượt, bạn cần truyền tham số `system` bao nhiêu lần nếu muốn giữ cùng một vai trò xuyên suốt?
   - A. Chỉ ở lượt đầu tiên, server tự nhớ cho 4 lượt sau.
   - B. Chỉ ở lượt cuối cùng.
   - C. Ở cả 5 request, vì Messages API mặc định không lưu trạng thái.
   - D. Chỉ khi người dùng yêu cầu đổi vai trò.

<details>
<summary>Đáp án</summary>

1. B: Messages API nhận chỉ dẫn hệ thống qua tham số top-level `system`, còn `messages` chỉ chứa `"user"` và `"assistant"`.
2. B: Dạng mảng `TextBlockParam` cho phép đính kèm `cache_control` để tái sử dụng phần chỉ dẫn dài qua prompt caching.
3. C: Messages API là stateless nên mỗi request cần gửi đầy đủ `system` cùng lịch sử `messages`.

</details>

## Nguồn

- [Building with the Claude API · System prompts](https://academy.claude.com/courses/building-with-the-claude-api)
- [Prompting best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
- [Create a Message (API reference)](https://platform.claude.com/docs/en/api/messages/create)
- Viết dựa trên tài liệu chính thức, không xem được nội dung bài giảng.

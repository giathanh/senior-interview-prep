# W1-B6-05 · Prompt caching: lưu tiền tố để dùng lại (Prompt caching)

> **Khoá:** Building with the Claude API · **Bài gốc:** Prompt caching ([link](https://academy.claude.com/courses/building-with-the-claude-api/prompt-caching)) · **Đọc:** ~7 phút

## Bạn sẽ học được gì

- Giải thích vì sao prompt caching làm request nhanh và rẻ hơn khi bạn gửi lặp lại cùng một nội dung.
- Biết thời gian sống của cache (5 phút, tuỳ chọn 1 giờ) và giá đọc, ghi cache so với input thường.
- Chọn giữa automatic caching (một trường) và cache breakpoint đặt tay, và nhận ra khi nào caching không giúp gì.

## Nội dung chính

Đây là bài chính về **prompt caching** (cache prompt) của tuần 1. [W1-B6-06](06-rules-of-prompt-caching.md) đi sâu vào luật khớp cache, [W1-B6-07](07-prompt-caching-in-action.md) là ví dụ thực hành.

### Vấn đề và cách giải

Mỗi request, Claude phải xử lý toàn bộ input trước khi sinh câu trả lời, rồi bỏ đi kết quả xử lý đó. Nếu request sau gửi lại đúng nội dung cũ (cùng system prompt dài, cùng tài liệu 50 trang), toàn bộ phần việc đó bị làm lại từ đầu.

Prompt caching lưu kết quả xử lý của **phần đầu (tiền tố) prompt** ở lần đầu. Các request sau có cùng tiền tố sẽ đọc lại từ cache thay vì xử lý lại. Kết quả là phản hồi nhanh hơn và phần đọc từ cache rẻ hơn nhiều. Caching không đổi nội dung câu trả lời; output giống hệt khi không dùng cache.

Tiền tố được ghép theo thứ tự cố định: `tools` → `system` → `messages`. Cache bao gồm mọi thứ từ đầu đến hết block được đánh dấu `cache_control`.

### Thời gian sống và giá

- **TTL mặc định 5 phút.** Mỗi lần đọc trúng cache, thời gian sống được làm mới mà không tốn thêm phí. Thời gian tính từ lúc request bắt đầu, không phải lúc phản hồi kết thúc.
- **TTL 1 giờ** (`"ttl": "1h"`): giá ghi cache cao hơn, hợp với việc gọi thưa hơn 5 phút một lần hoặc tác vụ thinking chạy lâu.

| Loại token | Hệ số so với giá input thường |
|---|---|
| Ghi cache, TTL 5 phút | 1,25× |
| Ghi cache, TTL 1 giờ | 2× |
| Đọc cache (trúng cache) | 0,1× (Opus 5.5 và Sonnet 5.5: 0,05×) |

Ví dụ với `claude-opus-5-5` (input $4/MTok): hỏi 10 câu về cùng tài liệu 50.000 token. Không cache: 10 × 50K = 500K token, tốn $2,00. Có cache: lần đầu ghi 50K ở $5/MTok là $0,25, chín lần sau đọc 450K ở $0,20/MTok là $0,09, tổng khoảng $0,34. Hệ số này cộng dồn với giảm giá Batch API.

### Hai cách bật

1. **Automatic caching:** thêm một trường `cache_control` ở cấp ngoài cùng của request. API tự đặt điểm cache ở block cuối cùng cache được và tự dời điểm đó theo hội thoại. Đây là cách nên dùng trước cho hội thoại nhiều lượt.
2. **Cache breakpoint đặt tay:** gắn `cache_control: {"type": "ephemeral"}` vào từng block (tool cuối, block system, một tin nhắn). Dùng khi các phần đổi với tần suất khác nhau, ví dụ tool gần như không đổi còn tài liệu đổi hằng ngày. Tối đa **4 breakpoint** mỗi request; automatic caching chiếm một trong bốn chỗ này.

Bài giảng nói caching "không tự động, phải chủ động bật". Ý đó vẫn đúng: không có trường `cache_control` thì không có cache. Tài liệu hiện hành chỉ thêm cách bật gọn hơn bằng một trường.

### Khi nào caching giúp, khi nào không

Caching có lợi khi **cùng một nội dung được gửi lặp lại nhiều lần trong thời gian ngắn**:

- Hỏi nhiều câu về một tài liệu lớn.
- Chỉnh sửa nhiều vòng trên cùng nội dung gốc.
- System prompt dài, nhiều ví dụ mẫu, bộ tool lớn, dùng lại ở mọi request.
- Agent gọi tool nhiều bước, mỗi bước gửi lại toàn bộ lịch sử.

Caching không giúp khi nội dung đổi mỗi request, khi các request cách nhau lâu hơn TTL, hoặc khi phần cần cache ngắn hơn số token tối thiểu (512 token với Opus 5.5, Sonnet 5.5, Haiku 5.5). Cache cũng không phải nơi lưu trữ lâu dài.

## Ví dụ code

```python
import anthropic

client = anthropic.Anthropic()
history = []

def ask(question: str) -> str:
    history.append({"role": "user", "content": question})
    response = client.messages.create(
        model="claude-opus-5-5",
        max_tokens=1024,
        cache_control={"type": "ephemeral"},  # automatic caching: một trường duy nhất
        system="Bạn là trợ lý pháp lý. <tai_lieu>...hợp đồng dài 50 trang...</tai_lieu>",
        messages=history,
    )
    history.append({"role": "assistant", "content": response.content})
    u = response.usage
    # Lần đầu: cache_creation_input_tokens > 0; các lần sau: cache_read_input_tokens > 0
    print("ghi:", u.cache_creation_input_tokens, "đọc:", u.cache_read_input_tokens, "thường:", u.input_tokens)
    return next(b.text for b in response.content if b.type == "text")

ask("Thời hạn hợp đồng là bao lâu?")
ask("Điều khoản phạt vi phạm nằm ở đâu?")
```

## Lưu ý

- **Khác bài giảng:** bài giảng không nhắc automatic caching và không nêu hệ số giá. Bài này bổ sung theo tài liệu hiện hành (11/2026).
- Câu bẫy: "bật cache làm câu trả lời kém đi hoặc cũ đi". Sai. Cache chỉ lưu phần xử lý input; output không đổi.
- Câu bẫy: "breakpoint tốn tiền". Sai. Chỉ trả cho token ghi cache, đọc cache và input thường; đặt thêm breakpoint không tốn thêm.
- Cache tách biệt theo tổ chức và theo workspace trên Claude API. Hai workspace dùng cùng prompt không dùng chung cache.
- Request chạy song song: cache chỉ có sau khi phản hồi đầu tiên bắt đầu. Muốn các request song song trúng cache, hãy chờ request đầu tiên bắt đầu trả về rồi mới gửi tiếp.

## Tự kiểm tra

1. Cache mặc định sống bao lâu, và điều gì xảy ra khi đọc trúng cache?
   - A. 24 giờ, không làm mới.
   - B. 5 phút, mỗi lần đọc trúng thì làm mới miễn phí.
   - C. 1 giờ, mỗi lần đọc tốn phí làm mới.
   - D. Vĩnh viễn cho đến khi xoá.
2. So với input thường, ghi cache TTL 5 phút có giá thế nào?
   - A. Rẻ hơn 90%.
   - B. Bằng nhau.
   - C. Đắt hơn 25%.
   - D. Gấp đôi.
3. Trường hợp nào prompt caching **ít** có lợi nhất?
   - A. Hỏi 20 câu liên tiếp về cùng một tài liệu dài.
   - B. Agent gọi tool nhiều bước với system prompt dài.
   - C. Mỗi request gửi một tài liệu khác nhau, cách nhau vài giờ.
   - D. Chatbot có bộ 30 ví dụ mẫu cố định.

<details>
<summary>Đáp án</summary>

1. B: TTL 5 phút, làm mới miễn phí mỗi lần dùng.
2. C: 1,25× giá input; bù lại mỗi lần đọc chỉ còn 0,1× (hoặc thấp hơn).
3. C: nội dung không lặp lại và vượt quá TTL nên không lần nào trúng cache.

</details>

## Nguồn

- [Building with the Claude API · Prompt caching](https://academy.claude.com/courses/building-with-the-claude-api/prompt-caching)
- [Prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)
- [Pricing](https://platform.claude.com/docs/en/about-claude/pricing)

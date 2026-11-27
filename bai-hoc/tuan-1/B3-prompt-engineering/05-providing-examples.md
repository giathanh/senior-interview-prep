# W1-B3-05 · Đưa ví dụ minh hoạ vào prompt

> **Khoá:** Building with the Claude API · **Bài gốc:** Providing examples ([link](https://academy.claude.com/courses/building-with-the-claude-api)) · **Đọc:** ~4 phút

## Bạn sẽ học được gì

- Hiểu cách few-shot prompting (đưa vài ví dụ mẫu) nâng độ chính xác và đồng nhất về định dạng, giọng văn.
- Xây dựng bộ 3–5 ví dụ đạt ba tiêu chí: liên quan, đa dạng và có cấu trúc thẻ XML.
- Biết tận dụng Claude để rà soát hoặc sinh thêm ví dụ biên cho prompt.

## Nội dung chính

### Vì sao ví dụ định hướng đầu ra rất hiệu quả?

Nhiều yêu cầu như giọng thương hiệu, mức độ chi tiết hay ranh giới phân loại rất khó diễn đạt trọn vẹn bằng luật. Đưa vài mẫu đầu vào – đầu ra cụ thể (**few-shot** hoặc **multishot prompting** — gợi ý bằng nhiều ví dụ) là cách đáng tin cậy nhất để Claude bám sát cấu trúc và phong cách mong muốn.

| Mức độ | Số ví dụ | Khi nên dùng |
|---|---|---|
| Zero-shot (không ví dụ) | 0 | Tác vụ đơn giản, tiêu chuẩn phổ biến |
| One-shot (một ví dụ) | 1 | Cần định hình nhanh bố cục cơ bản |
| Few-shot / Multishot | 3–5 | Cần độ chính xác cao, nhiều trường hợp biên hoặc giọng văn đặc thù |

### Ba nguyên tắc chọn và trình bày ví dụ

Tài liệu Anthropic nhấn mạnh ba tiêu chí cho bộ ví dụ chất lượng:

- **Liên quan:** Bám sát dữ liệu và tình huống thực tế của ứng dụng, không dùng ví dụ quá chung chung.
- **Đa dạng:** Phủ cả ca chuẩn lẫn trường hợp biên (đầu vào mơ hồ, thiếu dữ liệu) để model không học nhầm khuôn mẫu phụ ngoài ý muốn.
- **Có cấu trúc:** Bọc từng mẫu trong thẻ `<example>` và gom trong thẻ `<examples>` để Claude tách biệt hoàn toàn ví dụ với chỉ dẫn và dữ liệu thật.

### Số lượng khuyến nghị và nhờ Claude hỗ trợ

Thông thường **3–5 ví dụ** mang lại tỷ lệ hiệu quả trên chi phí token tốt nhất. Sau khi viết 2–3 mẫu hạt giống, bạn có thể nhờ chính Claude đánh giá độ đa dạng của bộ ví dụ hoặc sinh thêm các trường hợp biên, rồi rà soát thủ công trước khi đưa vào production.

## Ví dụ code

Ví dụ dưới đây dùng thẻ `<examples>` với 3 mẫu đa dạng (gồm cả một ca mơ hồ) để phân loại yêu cầu hỗ trợ:

```python
import anthropic

client = anthropic.Anthropic()

prompt = """
Phân loại tin nhắn khách hàng vào một nhãn: BILLING, TECHNICAL, hoặc NEEDS_CLARIFICATION.
Chỉ trả về đúng tên nhãn.

<examples>
  <example>
    <input>Thẻ của tôi bị trừ tiền hai lần cho hoá đơn tháng 11.</input>
    <output>BILLING</output>
  </example>
  <example>
    <input>API trả lỗi 502 mỗi khi tôi gửi file lớn hơn 5MB.</input>
    <output>TECHNICAL</output>
  </example>
  <example>
    <input>Hệ thống của bên bạn hôm nay có vấn đề, giúp tôi với.</input>
    <output>NEEDS_CLARIFICATION</output>
  </example>
</examples>

<input>Tôi muốn xuất hoá đơn VAT cho đơn hàng vừa thanh toán sáng nay.</input>
"""

response = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=32,
    messages=[{"role": "user", "content": prompt}],
)

print(response.content[0].text.strip())
```

## Lưu ý

- **Cân bằng số lượng ví dụ với chi phí token:** Quá nhiều ví dụ làm tăng chi phí mỗi request; nếu bộ ví dụ dài và dùng lại liên tục, hãy kết hợp prompt caching (cache prompt).
- **Tránh lỗi trong mẫu:** Claude bắt chước rất sát ví dụ bạn cung cấp; chỉ một lỗi nhãn hoặc sai định dạng trong `<example>` có thể lặp lại ở nhiều kết quả thật.
- **Luôn có ví dụ cho ca biên:** Đưa ít nhất một mẫu thiếu thông tin hoặc nằm ngoài phạm vi để model biết cách xử lý an toàn thay vì bịa thông tin.

## Tự kiểm tra

1. Số lượng ví dụ khuyến nghị cho kỹ thuật few-shot trong tài liệu Anthropic là bao nhiêu?
   - A. Cố định đúng 1 ví dụ cho mọi bài toán
   - B. Khoảng 3–5 ví dụ liên quan và đa dạng
   - C. Tối thiểu 30 ví dụ mới có tác dụng
   - D. Không giới hạn, càng nhiều càng tốt bất kể token

2. Vì sao bộ ví dụ cần đảm bảo tính đa dạng và phủ trường hợp biên?
   - A. Để tránh Claude học nhầm khuôn mẫu phụ và xử lý ổn định khi gặp đầu vào bất thường
   - B. Vì API từ chối nếu hai thẻ `<example>` có độ dài bằng nhau
   - C. Để giảm kích thước context window (cửa sổ ngữ cảnh)
   - D. Để bỏ qua bước kiểm thử bằng eval (bộ đánh giá)

3. Cách bọc nhiều ví dụ đúng khuyến nghị để Claude không nhầm lẫn với chỉ dẫn là gì?
   - A. Viết liền ví dụ ngay trong cùng một đoạn với chỉ dẫn
   - B. Dùng thẻ `<example>` cho từng mẫu và gom trong thẻ `<examples>`
   - C. Đưa toàn bộ ví dụ vào tham số `max_tokens`
   - D. Mã hoá ví dụ sang Base64 trước khi gửi

<details>
<summary>Đáp án</summary>

1. B: 3–5 ví dụ thường đủ để định hướng định dạng và logic phân loại hiệu quả mà vẫn gọn token.
2. A: Ví dụ đa dạng giúp model khái quát đúng quy tắc thay vì bám vào chi tiết ngẫu nhiên của một nhóm mẫu hẹp.
3. B: Thẻ `<examples>` và `<example>` tách bạch rõ ràng phần minh hoạ khỏi chỉ dẫn và dữ liệu thật.

</details>

## Nguồn

- [Building with the Claude API](https://academy.claude.com/courses/building-with-the-claude-api)
- [Prompting best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
- Viết dựa trên tài liệu chính thức, không xem được nội dung bài giảng.

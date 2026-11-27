# W1-B3-04 · Cấu trúc prompt bằng thẻ XML

> **Khoá:** Building with the Claude API · **Bài gốc:** Structure with XML tags ([link](https://academy.claude.com/courses/building-with-the-claude-api)) · **Đọc:** ~4 phút

## Bạn sẽ học được gì

- Hiểu vì sao thẻ XML giúp Claude phân tách rạch ròi chỉ dẫn, ngữ cảnh và dữ liệu biến động.
- Áp dụng đúng quy tắc đặt tên thẻ, lồng thẻ phân cấp và sắp xếp vị trí cho ngữ cảnh dài.
- Yêu cầu Claude trả kết quả trong thẻ XML để ứng dụng trích xuất gọn gàng.

## Nội dung chính

### Vì sao thẻ XML hiệu quả với Claude?

Khi prompt pha trộn chỉ dẫn, ngữ cảnh nền, ví dụ và dữ liệu người dùng, ranh giới mờ nhạt dễ khiến model hiểu nhầm dữ liệu thành mệnh lệnh hoặc bỏ sót yêu cầu. Dùng thẻ đóng mở như `<instructions>`, `<context>`, `<input>` giúp Claude phân tích cấu trúc prompt dứt khoát và giảm rủi ro prompt injection (chèn lệnh độc hại) từ dữ liệu đầu vào.

### Quy tắc đặt tên, lồng thẻ và dữ liệu dài

- **Tên thẻ nhất quán và gợi nghĩa:** Không có bộ tên bắt buộc; bạn chọn tên sát nội dung (như `<policy>`, `<ticket>`, `<examples>`) và gọi đúng tên thẻ đó trong chỉ dẫn.
- **Lồng thẻ theo phân cấp:** Khi gửi nhiều tài liệu, đặt tất cả trong `<documents>`, mỗi tài liệu là `<document index="1">` chứa `<source>` và `<document_content>`.
- **Vị trí với ngữ cảnh dài (từ 20k token trở lên):** Đặt các thẻ dữ liệu dài ở **đầu prompt**, đưa câu hỏi và chỉ dẫn xuống **cuối**. Thử nghiệm của Anthropic cho thấy cách sắp xếp này cải thiện chất lượng câu trả lời tới 30% với đầu vào nhiều tài liệu.

### Dùng thẻ XML cho đầu ra

Bạn cũng có thể yêu cầu Claude đặt câu trả lời trong thẻ cố định như `<summary>` hay `<answer>`. Nhờ vậy, code phía sau chỉ cần trích xuất nội dung giữa cặp thẻ thay vì phải lọc thủ công lời giải thích xung quanh.

## Ví dụ code

Ví dụ dưới đây đặt dữ liệu nhiều tài liệu lên đầu, chỉ dẫn ở cuối và trích xuất kết quả từ thẻ `<answer>`:

```python
import re
import anthropic

client = anthropic.Anthropic()

prompt = """
<documents>
  <document index="1">
    <source>chinh-sach-hoan-tien.md</source>
    <document_content>Khách hàng được hoàn tiền trong 14 ngày nếu chưa kích hoạt gói.</document_content>
  </document>
  <document index="2">
    <source>cau-hoi-thuong-gap.md</source>
    <document_content>Thời gian xử lý hoàn tiền là 3 đến 5 ngày làm việc.</document_content>
  </document>
</documents>

<instructions>
Dựa trên nội dung trong thẻ <documents>, trả lời câu hỏi của người dùng ngắn gọn trong 2 câu.
Đặt câu trả lời cuối cùng bên trong thẻ <answer>.
</instructions>

<question>Tôi được hoàn tiền trong bao lâu và tiền về sau mấy ngày?</question>
"""

response = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=300,
    messages=[{"role": "user", "content": prompt}],
)

raw_text = response.content[0].text
match = re.search(r"<answer>(.*?)</answer>", raw_text, flags=re.S)
answer = match.group(1).strip() if match else raw_text
print(answer)
```

## Lưu ý

- **Chọn đúng công cụ cho JSON:** Thẻ XML phù hợp khi tách các khối văn bản; nếu cần JSON khớp chính xác schema, hãy dùng structured outputs (đầu ra có cấu trúc).
- **Không coi thẻ XML là lớp bảo mật duy nhất:** Bọc dữ liệu người dùng vào `<user_input>` giảm hiểu nhầm ngữ cảnh, nhưng vẫn cần guardrail (lớp bảo vệ) riêng chống prompt injection.
- **Tham chiếu đúng tên thẻ:** Khi nhắc trong chỉ dẫn, ghi chính xác tên thẻ bạn đã đặt để Claude bám đúng vùng dữ liệu.

## Tự kiểm tra

1. Khi gửi prompt có tài liệu dài (trên 20k token) kèm câu hỏi, thứ tự nào cho chất lượng tốt hơn?
   - A. Đặt câu hỏi ở đầu và toàn bộ tài liệu ở cuối
   - B. Đặt tài liệu dài ở đầu prompt, đưa câu hỏi và chỉ dẫn xuống cuối
   - C. Trộn xen kẽ từng đoạn câu hỏi với từng đoạn tài liệu
   - D. Chỉ gửi tài liệu trong system prompt

2. Cách cấu trúc nhiều tài liệu kèm nguồn nào đúng khuyến nghị của Anthropic?
   - A. Nối tất cả văn bản thành một chuỗi duy nhất cách nhau bởi dấu cách
   - B. Bọc trong `<documents>`, mỗi tài liệu dùng `<document index="n">` kèm `<source>` và `<document_content>`
   - C. Đổi tên mọi thẻ thành `<tag1>`, `<tag2>` cho ngắn
   - D. Chỉ đánh số đầu dòng mà không cần thẻ đóng

3. Nhận định nào đúng về tên thẻ XML dùng trong prompt gửi Claude?
   - A. Bắt buộc dùng bộ tên cố định do API quy định, sai tên sẽ trả lỗi 400
   - B. Bạn tự đặt tên gợi nghĩa, nhất quán và nhắc đúng tên đó trong phần chỉ dẫn
   - C. Chỉ dùng được tối đa một cặp thẻ trong mỗi request
   - D. Không thể lồng thẻ XML bên trong nhau

<details>
<summary>Đáp án</summary>

1. B: Đặt dữ liệu dài ở đầu và truy vấn ở cuối giúp cải thiện chất lượng câu trả lời tới 30% trong thử nghiệm.
2. B: Lồng thẻ phân cấp giúp model phân biệt rõ từng tài liệu và nguồn đi kèm.
3. B: Claude hiểu tốt các thẻ XML đặt tên mô tả tự nhiên, miễn là bạn dùng nhất quán.

</details>

## Nguồn

- [Building with the Claude API](https://academy.claude.com/courses/building-with-the-claude-api)
- [Prompting best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
- Viết dựa trên tài liệu chính thức, không xem được nội dung bài giảng.

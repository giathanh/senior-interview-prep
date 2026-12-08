# W1-B6-04 · Trích dẫn nguồn (Citations)

> **Khoá:** Building with the Claude API · **Bài gốc:** Citations ([link](https://academy.claude.com/courses/building-with-the-claude-api/citations)) · **Đọc:** ~7 phút

## Bạn sẽ học được gì

- Bật citations trên từng tài liệu để Claude chỉ ra đoạn nguồn chứng minh cho từng ý.
- Đọc cấu trúc trích dẫn trong phản hồi: `cited_text`, chỉ số tài liệu, vị trí theo trang, ký tự hoặc block.
- Biết citations không dùng chung được với structured outputs và cách lấy dữ liệu có cấu trúc kèm trích dẫn.

## Nội dung chính

### Vì sao cần citations

Khi Claude trả lời dựa trên tài liệu, người dùng thường muốn kiểm tra: câu này lấy từ đâu? **Citations** (trích dẫn) cho Claude gắn mỗi nhận định với đúng đoạn văn bản trong tài liệu nguồn. Ứng dụng có thể hiển thị dấu chú thích; người dùng di chuột vào là thấy đoạn gốc.

Bài giảng khuyên dùng khi người dùng cần kiểm chứng thông tin, khi tài liệu có tính thẩm quyền (hợp đồng, quy định), khi minh bạch nguồn là yêu cầu bắt buộc, hoặc khi người đọc có thể muốn xem thêm ngữ cảnh quanh một sự kiện.

So với cách tự dặn Claude "trích nguyên văn", tính năng citations đáng tin hơn: vị trí trích dẫn được API trả về có cấu trúc, và phần `cited_text` không bị tính vào output token.

### Bật citations

Citations bật **theo từng block `document`**, bằng hai trường:

- `"citations": {"enabled": true}`
- `"title"`: tên tài liệu, xuất hiện lại trong trích dẫn. Trường `context` (tuỳ chọn) chứa metadata; Claude đọc được nhưng không trích từ đó.

Có ba loại tài liệu, mỗi loại cho một kiểu vị trí:

| Loại tài liệu | `source.type` | Kiểu vị trí trả về | Cách chia đoạn |
|---|---|---|---|
| PDF | `base64`, `url`, `file` | `page_location` (số trang) | Tự chia theo câu |
| Văn bản thuần | `text` | `char_location` (vị trí ký tự) | Tự chia theo câu |
| Nội dung tuỳ chỉnh | `content` | `content_block_location` (chỉ số block) | Không chia thêm; mỗi block là một đơn vị trích |

Nội dung tuỳ chỉnh hợp với danh sách gạch đầu dòng, transcript hoặc các chunk RAG mà bạn không muốn API cắt tiếp. Với kết quả tìm kiếm trong RAG, còn có block `search_result` (xem [W1-B5-05](../B5-rag-agentic-search/05-implementing-the-rag-flow.md)).

### Đọc phản hồi

Khi bật citations, `response.content` gồm **nhiều block `text` nhỏ**. Block nào có căn cứ từ tài liệu thì có thêm mảng `citations`. Mỗi trích dẫn gồm:

- `type`: `char_location`, `page_location` hoặc `content_block_location`.
- `cited_text`: đoạn nguyên văn trong nguồn.
- `document_index`, `document_title`: tài liệu nào (đánh số từ 0, tính trên mọi tài liệu trong request).
- Vị trí: `start_page_number`/`end_page_number` (bắt đầu từ 1), hoặc `start_char_index`/`end_char_index` (bắt đầu từ 0). Chỉ số kết thúc **không bao gồm** vị trí đó (exclusive).

Ví dụ trong bài giảng trích từ trang 4 đến trang 5 của `earth.pdf`.

### Citations và structured outputs

Hai tính năng này **không dùng chung được**. Bật citations trên bất kỳ tài liệu nào mà gửi kèm `output_config.format` sẽ nhận lỗi 400, vì trích dẫn phải xen giữa các đoạn văn bản, còn structured outputs ép đầu ra thành JSON chặt chẽ.

Nếu cần dữ liệu có cấu trúc kèm trích dẫn: yêu cầu Claude trả lời mỗi trường một dòng dạng `ten_truong: giá trị` và trích nguồn cho từng dòng, rồi tự tách dòng trong code. Đừng viết "chỉ trả JSON": request vẫn chạy nhưng có thể không còn trích dẫn nào.

## Ví dụ code

```python
import anthropic

client = anthropic.Anthropic()

article_text = open("earth_article.txt", encoding="utf-8").read()

response = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=2048,
    messages=[
        {
            "role": "user",
            "content": [
                {
                    "type": "document",
                    "source": {"type": "text", "media_type": "text/plain", "data": article_text},
                    "title": "earth_article",
                    "citations": {"enabled": True},  # bật theo từng tài liệu
                },
                {"type": "text", "text": "Trái Đất hình thành như thế nào? Trả lời ngắn gọn."},
            ],
        }
    ],
)

# Ghép câu trả lời kèm số chú thích [1], [2]...
answer, notes = "", []
for block in response.content:
    if block.type != "text":
        continue
    answer += block.text
    for c in block.citations or []:
        notes.append(c)
        answer += f"[{len(notes)}]"

print(answer)
for i, c in enumerate(notes, 1):
    # Văn bản thuần trả char_location: vị trí ký tự, chỉ số cuối không bao gồm
    print(f"[{i}] {c.document_title}: \"{c.cited_text}\" ({c.start_char_index}-{c.end_char_index})")
```

## Lưu ý

- Câu bẫy hay gặp: dùng citations cùng `output_config.format` để vừa có JSON vừa có nguồn. API trả lỗi 400 (xem thêm [W1-B1-08](../B1-accessing-the-api/08-structured-data.md)).
- Bật citations làm tăng nhẹ input token (do chỉ dẫn hệ thống thêm vào và việc chia đoạn), nhưng `cited_text` không tính vào output token, và cũng không tính vào input token khi gửi lại ở lượt sau.
- Bật hoặc tắt citations làm thay đổi system prompt nội bộ, nên làm mất cache của `system` và `messages`. Bạn vẫn cache được block `document` nguồn, nhưng không cache riêng từng trích dẫn.
- Bài giảng không hiển thị cấu trúc JSON của phản hồi. Phần đọc phản hồi trong bài này theo tài liệu hiện hành.

## Tự kiểm tra

1. Citations được bật ở đâu?
   - A. Tham số `citations: true` ở cấp ngoài cùng của request.
   - B. Trường `citations: {"enabled": true}` trên từng block `document`.
   - C. Beta header `citations-2025`.
   - D. Trong system prompt.
2. Bạn cần trích dẫn theo từng gạch đầu dòng của một danh sách, không để API tự cắt câu. Chọn loại tài liệu nào?
   - A. PDF.
   - B. Văn bản thuần.
   - C. Nội dung tuỳ chỉnh (`source.type: "content"`), mỗi gạch đầu dòng một block.
   - D. Ảnh.
3. Request bật citations và có `output_config.format` với JSON Schema. Kết quả?
   - A. JSON có thêm trường `citations`.
   - B. Lỗi 400.
   - C. Citations bị bỏ qua, JSON vẫn trả về.
   - D. JSON bị bỏ qua, citations vẫn trả về.

<details>
<summary>Đáp án</summary>

1. B: bật theo từng tài liệu, kèm `title` để dễ nhận diện.
2. C: nội dung tuỳ chỉnh không bị chia thêm, mỗi block là một đơn vị trích.
3. B: hai tính năng không tương thích.

</details>

## Nguồn

- [Building with the Claude API · Citations](https://academy.claude.com/courses/building-with-the-claude-api/citations)
- [Citations](https://platform.claude.com/docs/en/build-with-claude/citations)

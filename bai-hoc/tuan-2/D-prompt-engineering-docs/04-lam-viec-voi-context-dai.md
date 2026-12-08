# W2-D04 · Làm việc với context dài

> **Khoá:** Prompt engineering (tài liệu chính thức) · **Bài gốc:** Long context prompting ([link](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices#long-context-prompting)) · **Đọc:** ~5 phút

## Bạn sẽ học được gì

- Sắp xếp prompt có tài liệu dài (từ 20k token trở lên) theo đúng thứ tự: tài liệu trước, câu hỏi sau.
- Đóng gói nhiều tài liệu bằng thẻ XML kèm metadata.
- Yêu cầu Claude trích dẫn trước khi trả lời để bám sát văn bản gốc.
- Biết những gì tính vào context window và cách kiểm soát chi phí khi gửi tài liệu lớn.

## Nội dung chính

### Context window: những gì được tính

Context window (cửa sổ ngữ cảnh) là "bộ nhớ làm việc" của model trong một request. Các model hiện tại như `claude-opus-5-5`, `claude-sonnet-5-5`, `claude-haiku-5-5` có cửa sổ 1M token, dùng mặc định, không cần beta header. Mọi thứ đều tính vào: system prompt, toàn bộ `messages` (cả tool result, ảnh, tài liệu), định nghĩa tool, và cả đầu ra của lượt đó, gồm thinking.

Tài liệu nhấn mạnh: context lớn hơn **không tự động tốt hơn**, nên cách bố trí prompt quan trọng ngang với dung lượng.

### Ba kỹ thuật bố trí prompt dài

**1. Tài liệu ở trên, câu hỏi ở dưới.** Đặt tài liệu dài ở đầu prompt, sau đó mới đến chỉ dẫn, ví dụ và câu hỏi. Theo thử nghiệm của Anthropic, đặt câu hỏi ở cuối có thể cải thiện chất lượng tới 30%, rõ nhất với đầu vào nhiều tài liệu phức tạp.

**2. Bọc từng tài liệu trong thẻ XML kèm metadata.** Mỗi tài liệu nằm trong `<document index="n">`, gồm `<source>` (tên file, URL) và `<document_content>`. Tất cả nằm trong `<documents>`. Claude nhờ đó biết thông tin nào thuộc tài liệu nào và có thể nêu nguồn.

```xml
<documents>
  <document index="1">
    <source>hop-dong-2026.pdf</source>
    <document_content>...</document_content>
  </document>
  <document index="2">
    <source>phu-luc-gia.xlsx</source>
    <document_content>...</document_content>
  </document>
</documents>
Đối chiếu hợp đồng với phụ lục giá và liệt kê các điểm không khớp.
```

**3. Trích dẫn trước, phân tích sau.** Yêu cầu Claude chép các đoạn liên quan vào thẻ `<quotes>`, rồi mới phân tích dựa trên những đoạn đó trong thẻ khác như `<info>`. Bước trích dẫn giúp model lọc ra phần cần thiết và bỏ qua phần còn lại của tài liệu. Kỹ thuật này cũng là một cách giảm bịa thông tin, xem bài [W2-D05](05-giam-bia-thong-tin-va-tang-tinh-nhat-quan.md).

### Kiểm soát chi phí và giới hạn

| Việc | Công cụ |
|---|---|
| Biết trước request lớn cỡ nào | `client.messages.count_tokens(...)` |
| Hỏi nhiều câu trên cùng bộ tài liệu | Prompt caching (cache prompt): đặt `cache_control` sau khối tài liệu |
| Hội thoại hoặc agent chạy rất dài | Server-side compaction (nén context phía server), chiến lược chính theo tài liệu |
| Cần nguồn có thể kiểm chứng | Tính năng citations của API |

Một số giới hạn cần nhớ:

- Một request trên model 1M token sinh tối đa 128k output token (`max_tokens`).
- Tối đa 600 ảnh hoặc trang PDF mỗi request. Gửi nhiều file lớn có thể chạm giới hạn kích thước request trước khi chạm giới hạn token.
- Trên `claude-haiku-5-5`, prompt trên 100.000 token tính giá cao hơn. Các model 1M khác tính giá chuẩn.

Đặt tài liệu ở đầu còn có lợi cho cache: phần tài liệu ổn định nằm trong tiền tố, câu hỏi thay đổi nằm sau điểm cache.

## Ví dụ code

```python
import anthropic

client = anthropic.Anthropic()
MODEL = "claude-opus-5-5"


def build_documents(docs):
    # docs: danh sách (tên nguồn, nội dung). Mỗi tài liệu một thẻ có metadata
    parts = ["<documents>"]
    for i, (source, content) in enumerate(docs, start=1):
        parts.append(
            f'<document index="{i}">\n<source>{source}</source>\n'
            f"<document_content>\n{content}\n</document_content>\n</document>"
        )
    parts.append("</documents>")
    return "\n".join(parts)


def ask(docs, question):
    content = [
        # Tài liệu đặt TRƯỚC, đánh dấu cache để các câu hỏi sau dùng lại
        {"type": "text", "text": build_documents(docs), "cache_control": {"type": "ephemeral"}},
        # Câu hỏi đặt SAU: trích dẫn trước, trả lời sau
        {
            "type": "text",
            "text": (
                f"{question}\n"
                "Trước tiên, chép nguyên văn các đoạn liên quan vào thẻ <quotes>. "
                "Sau đó trả lời trong thẻ <answer>, chỉ dựa trên các đoạn đã trích."
            ),
        },
    ]
    messages = [{"role": "user", "content": content}]

    # Đếm token trước khi gửi để tránh vượt ngân sách
    count = client.messages.count_tokens(model=MODEL, messages=messages)
    print("Input tokens:", count.input_tokens)

    resp = client.messages.create(model=MODEL, max_tokens=8000, messages=messages)
    return "".join(b.text for b in resp.content if b.type == "text")
```

## Lưu ý

- Bẫy thường gặp: đặt câu hỏi lên đầu rồi mới dán tài liệu. Vẫn chạy nhưng kém hơn.
- Thinking cũng tính vào `max_tokens` và context window. Với tài liệu dài và `effort` cao, đặt `max_tokens` đủ rộng cho cả thinking lẫn câu trả lời.
- Muốn có nguồn kiểm chứng được, bật citations thay vì chỉ nhờ trích dẫn bằng prompt. Citations không dùng chung được với structured outputs.
- Context dài không thay thế được RAG khi kho tài liệu lớn hơn cửa sổ hoặc thay đổi liên tục.

## Tự kiểm tra

1. Với 5 hợp đồng (tổng 150k token) và một câu hỏi, cách sắp xếp nào được khuyến nghị?
   - A. Câu hỏi trước, hợp đồng sau
   - B. Hợp đồng trước, câu hỏi và chỉ dẫn ở cuối
   - C. Câu hỏi ở cả đầu và cuối, không cần thẻ XML
   - D. Gửi mỗi hợp đồng trong một request riêng
2. Thành phần nào **không** tính vào context window của một request?
   - A. Định nghĩa tool
   - B. Thinking của lượt hiện tại
   - C. Dữ liệu huấn luyện của model
   - D. System prompt
3. Bạn hỏi 20 câu trên cùng một bộ tài liệu lớn. Cách nào giảm chi phí đầu vào hiệu quả nhất?
   - A. Đặt `cache_control` sau khối tài liệu ở đầu prompt
   - B. Tăng `max_tokens`
   - C. Đặt câu hỏi trước tài liệu
   - D. Dùng `effort: "max"`

<details>
<summary>Đáp án</summary>

1. B: Tài liệu dài ở trên, câu hỏi ở cuối cho kết quả tốt hơn tới 30% trong thử nghiệm.
2. C: Context window là bộ nhớ làm việc của request, khác với dữ liệu huấn luyện.
3. A: Tài liệu ổn định ở đầu trở thành tiền tố được cache, các câu hỏi sau trúng cache.

</details>

## Nguồn

- [Prompting best practices: Long context prompting](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices#long-context-prompting)
- [Context windows](https://platform.claude.com/docs/en/build-with-claude/context-windows)
- [Citations](https://platform.claude.com/docs/en/build-with-claude/citations)
- Nhóm D không có bài giảng trên Claude Academy. Bài viết dựa trên tài liệu chính thức.

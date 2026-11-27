# W1-B2-06 · Chấm điểm bằng code (Code-based grading)

> **Khoá:** Building with the Claude API · **Bài gốc:** Code based grading ([link](https://academy.claude.com/courses/building-with-the-claude-api)) · **Đọc:** ~4 phút

## Bạn sẽ học được gì

- Giải thích vì sao nên ưu tiên **code-based grading** (chấm điểm bằng code) trước khi nghĩ tới **LLM judge** (model chấm điểm).
- Chọn đúng kỹ thuật chấm bằng code theo từng dạng đầu ra: exact match, regex, kiểm tra cú pháp/schema và chỉ số văn bản.
- Kết hợp chấm bằng code với LLM judge (hybrid) để vừa nhanh, rẻ vừa phủ được sắc thái nội dung.

## Nội dung chính

### Vì sao luôn ưu tiên chấm bằng code

Trong ba phương pháp chấm **eval** (bộ đánh giá), chấm bằng code là cách **nhanh nhất, rẻ nhất và nhất quán 100%**. Chạy lại cùng một đầu ra bao nhiêu lần cũng cho đúng một kết quả, không tốn phí API cho model chấm và dễ tích hợp thẳng vào pipeline CI/CD. Nguyên tắc chọn **grader** (bộ chấm điểm) của Anthropic là: *mọi tiêu chí kiểm chứng được bằng code thì hãy viết code*.

### Các kỹ thuật chấm điểm bằng code phổ biến

| Kỹ thuật | Cách hoạt động | Phù hợp cho bài toán |
|---|---|---|
| **Exact match** | Chuẩn hoá chữ thường, khoảng trắng rồi so `==` đáp án chuẩn | Phân loại nhãn, trắc nghiệm, trích xuất mã |
| **String / Regex match** | Kiểm tra chứa cụm từ bắt buộc hoặc khớp biểu thức chính quy | Kiểm tra định dạng email/ngày, cấm từ nhạy cảm |
| **Kiểm tra cấu trúc & thực thi** | Parse JSON/XML, kiểm tra `ast.parse()` hoặc chạy unit test | Sinh JSON, sinh code Python/SQL, gọi tool |
| **Chỉ số văn bản / vector** | Tính ROUGE-L hoặc độ tương đồng cosine trên **embedding** (vector ngữ nghĩa) | Đánh giá tóm tắt, đo độ nhất quán giữa câu hỏi đồng nghĩa |

### Chiến lược kết hợp (Hybrid grading)

Điểm yếu của chấm bằng code là tính cứng nhắc: nếu đáp án chuẩn là `"TP.HCM"` mà model trả `"Thành phố Hồ Chí Minh"`, phép so sánh chuỗi sẽ chấm trượt oan; ngược lại, JSON đúng cú pháp chưa chắc đúng nội dung.

Cách làm hiệu quả nhất là **chấm hai tầng**: dùng code kiểm tra nhanh cú pháp, trường bắt buộc và ràng buộc cứng trước; những ca vượt qua tầng code mới chuyển sang **LLM judge** chấm chiều sâu nội dung và giọng điệu.

## Ví dụ code

```python
import ast
import json
import anthropic

client = anthropic.Anthropic()


def grade_exact_match(output, expected):
    """So khớp chính xác sau khi chuẩn hoá khoảng trắng và chữ thường."""
    return output.strip().lower() == expected.strip().lower()


def grade_json_keys(output, required_keys):
    """Kiểm tra đầu ra là JSON object hợp lệ và đủ các khoá bắt buộc."""
    try:
        data = json.loads(output)
    except json.JSONDecodeError:
        return False
    return isinstance(data, dict) and all(k in data for k in required_keys)


def grade_python_syntax(code_text):
    """Kiểm tra đoạn code Python do model sinh có hợp lệ về cú pháp không."""
    try:
        ast.parse(code_text)
        return True
    except SyntaxError:
        return False


def evaluate_sentiment(text, expected_label):
    """Gọi claude-opus-5-5 phân loại cảm xúc và chấm ngay bằng exact match."""
    response = client.messages.create(
        model="claude-opus-5-5",
        max_tokens=64,
        system="Trả về đúng một nhãn: positive, negative hoặc neutral.",
        messages=[{"role": "user", "content": text}],
    )
    output = "".join(b.text for b in response.content if b.type == "text")
    return grade_exact_match(output, expected_label)
```

## Lưu ý

- **Chuẩn hoá trước khi so khớp:** Với exact match, luôn `.strip()`, chuẩn hoá chữ hoa/thường và dấu câu để tránh chấm trượt oan vì một khoảng trắng hay dấu chấm cuối câu.
- **Chạy code do model sinh trong sandbox:** Nếu bộ chấm thực thi code Python/SQL mà model tạo ra để chạy unit test, hãy chạy trong môi trường cô lập (container/sandbox), không chạy trực tiếp trên máy chủ thật.
- **Đừng ép dùng code cho tiêu chí chủ quan:** Khi thấy mình phải viết hàng chục luật regex phức tạp để đo giọng điệu hay độ mạch lạc, hãy chuyển phần đó sang LLM judge.

## Tự kiểm tra

1. Trong bài toán phân loại cảm xúc có 3 nhãn cố định (`positive`, `negative`, `neutral`), phương pháp chấm nào phù hợp nhất?
   - A. Chấm tay toàn bộ bằng chuyên gia ngôn ngữ.
   - B. Code-based grading bằng exact match sau khi chuẩn hoá chữ thường và khoảng trắng.
   - C. So sánh cặp bằng hai LLM judge khác nhau.
   - D. Chỉ đọc thử 3 ca ngẫu nhiên.
2. Khi đánh giá ứng dụng sinh JSON có giải thích kèm theo, chiến lược **hybrid grading** hoạt động như thế nào?
   - A. Chấm song song bằng 5 con người khác nhau.
   - B. Dùng code kiểm tra nhanh JSON hợp lệ và đủ trường bắt buộc trước, rồi dùng LLM judge đánh giá chất lượng phần giải thích.
   - C. Chỉ dùng LLM judge kiểm tra cú pháp JSON, bỏ qua code.
   - D. Chạy ngẫu nhiên một nửa bằng code, một nửa bỏ qua.
3. Hạn chế chính của code-based grading khi áp dụng cho câu trả lời mở là gì?
   - A. Quá chậm và tốn nhiều chi phí API hơn LLM judge.
   - B. Không chạy lại được nhiều lần với kết quả giống nhau.
   - C. Quá cứng nhắc, dễ chấm trượt oan các câu trả lời đúng về nghĩa nhưng khác cách diễn đạt.
   - D. Không kiểm tra được cú pháp JSON hay code.

<details>
<summary>Đáp án</summary>

1. B: Bài toán có nhãn rõ ràng nên exact match sau chuẩn hoá là nhanh, rẻ và chính xác nhất.
2. B: Tầng code lọc tức thì lỗi định dạng với chi phí bằng 0, còn LLM judge tập trung đánh giá chất lượng nội dung.
3. C: Quy tắc cứng như so khớp chuỗi không hiểu sắc thái hay các cách diễn đạt đồng nghĩa.

</details>

## Nguồn

- [Building with the Claude API · Code based grading](https://academy.claude.com/courses/building-with-the-claude-api)
- [Define success criteria and build evaluations](https://platform.claude.com/docs/en/test-and-evaluate/develop-tests)
- [Building evals cookbook](https://platform.claude.com/cookbook/misc-building-evals)
- Viết dựa trên tài liệu chính thức, không xem được nội dung bài giảng.

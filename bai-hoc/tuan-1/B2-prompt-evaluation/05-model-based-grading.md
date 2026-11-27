# W1-B2-05 · Chấm điểm bằng model (Model-based grading)

> **Khoá:** Building with the Claude API · **Bài gốc:** Model based grading ([link](https://academy.claude.com/courses/building-with-the-claude-api)) · **Đọc:** ~5 phút

## Bạn sẽ học được gì

- Hiểu khi nào nên dùng **LLM judge** (model chấm điểm) thay cho chấm bằng code cứng.
- Chọn đúng thang chấm (nhị phân, Likert 1–5, so sánh cặp) và viết **rubric** (thang tiêu chí chấm) rõ ràng.
- Kết hợp **thinking** (suy nghĩ trước khi trả lời) và **structured outputs** (đầu ra có cấu trúc) để xây bộ chấm điểm đáng tin cậy.

## Nội dung chính

### Khi nào dùng LLM judge

Với những tác vụ có đầu ra mở — như chăm sóc khách hàng, tóm tắt tài liệu, kiểm tra giọng điệu hay phát hiện rò rỉ dữ liệu riêng tư ngầm — so khớp chuỗi bằng code quá cứng nhắc. **LLM judge** dùng chính một model Claude làm **grader** (bộ chấm điểm) để đánh giá phản hồi dựa trên tiêu chí cho trước, vừa linh hoạt gần như chuyên gia vừa chạy tự động được trên hàng nghìn ca.

### Ba kiểu thang chấm phổ biến

| Kiểu thang chấm | Đầu ra mẫu | Phù hợp nhất khi |
|---|---|---|
| **Phân loại nhị phân** | `passed: true/false` (`correct`/`incorrect`) | Kiểm tra điều kiện rõ ràng: có lộ dữ liệu riêng tư không, có trả lời đúng trọng tâm không |
| **Thang Likert / thứ tự** | Điểm số từ `1` đến `5` | Đánh giá sắc thái như mức độ đồng cảm, độ mạch lạc hoặc mức tận dụng ngữ cảnh |
| **So sánh cặp (pairwise)** | Chọn phản hồi A hay B tốt hơn | So sánh trực tiếp hai phiên bản **prompt** (nội dung gửi cho model) trên câu hỏi mở |

### Nguyên tắc viết prompt cho LLM judge

Tài liệu chính thức nêu ba nguyên tắc giúp model chấm ổn định:

- **Rubric chi tiết, tách bạch:** Quy định rõ điều kiện đạt/trượt (như *"không nhắc tên công ty ở câu đầu thì trượt"*). Nhiều khía cạnh nên tách thành nhiều rubric độc lập.
- **Đầu ra định lượng:** Dùng **structured outputs** (`client.messages.parse()`) để trả về nhãn rõ ràng (`passed`, `score`, `reason`) thay vì văn bản tự do.
- **Bật thinking trước khi chấm:** Suy luận trước khi chốt điểm tăng độ chính xác rõ rệt ở tác vụ phức tạp. Trên `claude-opus-5-5`, **thinking** luôn bật sẵn.

## Ví dụ code

```python
import anthropic
from pydantic import BaseModel


class GradeResult(BaseModel):
    reason: str
    score: int
    passed: bool


client = anthropic.Anthropic()


def grade_with_llm(answer, rubric):
    """Dùng claude-opus-5-5 làm LLM judge với structured outputs."""
    grader_prompt = (
        "Chấm câu trả lời dựa trên thang tiêu chí bên dưới.\n"
        f"<rubric>{rubric}</rubric>\n"
        f"<answer>{answer}</answer>\n"
        "Chấm điểm từ 1 đến 5; passed=True nếu điểm >= 4. "
        "Giải thích ngắn gọn lý do trong trường reason."
    )
    response = client.messages.parse(
        model="claude-opus-5-5",
        max_tokens=1024,
        messages=[{"role": "user", "content": grader_prompt}],
        output_format=GradeResult,
    )
    return response.parsed_output
```

## Lưu ý

- **Hiệu chuẩn trước khi mở rộng:** Luôn đối chiếu kết quả của LLM judge với nhãn do con người chấm trên một tập mẫu nhỏ (ví dụ 30–50 ca) để kiểm tra tỷ lệ đồng thuận trước khi chạy hàng loạt.
- **Chú ý các thiên lệch (bias):** LLM judge có thể mắc **position bias** (ưa phương án đứng trước khi so sánh cặp — khắc phục bằng cách đảo thứ tự A/B) và **verbosity bias** (ưu ái câu trả lời dài hơn dù không chính xác hơn).
- **Để suy luận sâu trong block `thinking`:** Khi dùng structured outputs, chỉ yêu cầu lời giải thích ngắn trong JSON thay vì đòi chép toàn bộ lập luận từng bước vào một trường văn bản, giúp tránh kích hoạt từ chối `reasoning_extraction`.

## Tự kiểm tra

1. Theo tài liệu chính thức, việc bật **thinking** cho model làm LLM judge mang lại lợi ích gì?
   - A. Bỏ qua hoàn toàn cần viết rubric.
   - B. Cho phép model suy luận kỹ trước khi đưa ra điểm số, giúp tăng độ chính xác ở các đánh giá phức tạp.
   - C. Giảm số token đầu ra xuống bằng 0.
   - D. Tự động biến đánh giá mở thành exact match.
2. Trước khi dùng LLM judge chấm tự động cho 5.000 ca kiểm thử, bước nào cần làm trước?
   - A. Tắt toàn bộ schema kiểm tra đầu ra.
   - B. Hiệu chuẩn độ tin cậy bằng cách so sánh kết quả của judge với đánh giá của con người trên một tập mẫu nhỏ.
   - C. Xoá hết các ca biên khỏi tập dữ liệu.
   - D. Chuyển thang điểm từ 1–5 sang văn bản tự do không có điểm số.
3. Khi dùng LLM judge để so sánh cặp hai phản hồi A và B, bạn nên làm gì để giảm thiên lệch vị trí (position bias)?
   - A. Luôn đặt prompt mới ở vị trí A.
   - B. Chạy chấm hai chiều (A trước B và B trước A) rồi tổng hợp kết quả.
   - C. Chỉ cho model xem câu trả lời A.
   - D. Rút ngắn câu trả lời B còn một nửa.

<details>
<summary>Đáp án</summary>

1. B: Thinking giúp model cân nhắc bằng chứng đối chiếu với rubric trước khi chốt điểm, nhất là với tiêu chí phức tạp.
2. B: Hiệu chuẩn trên tập mẫu có nhãn người giúp đảm bảo bộ chấm tự động phản ánh đúng tiêu chuẩn mong muốn.
3. B: Hoán đổi thứ tự A/B phát hiện và loại bỏ xu hướng thiên vị vị trí đứng đầu hoặc đứng cuối.

</details>

## Nguồn

- [Building with the Claude API · Model based grading](https://academy.claude.com/courses/building-with-the-claude-api)
- [Define success criteria and build evaluations](https://platform.claude.com/docs/en/test-and-evaluate/develop-tests)
- [Structured outputs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs)
- Viết dựa trên tài liệu chính thức, không xem được nội dung bài giảng.

# W4-L02 · Dựng một eval tối thiểu (Build a minimum viable eval)

> **Khoá:** Introduction to evals · **Bài gốc:** Build a minimum viable eval ([link](https://academy.claude.com/courses/introduction-to-evals/build-a-minimum-viable-eval)) · **Đọc:** ~8 phút

## Bạn sẽ học được gì

- Nêu ba thành phần của một eval và chọn grader phù hợp cho từng trường đầu ra.
- Thiết kế bộ case nhỏ nhưng đại diện, viết đáp án mong đợi trước khi chạy model.
- Dựng một LLM judge đáng tin: rubric rõ, đầu ra có cấu trúc, có lựa chọn "không rõ", và được kiểm tra bằng chấm tay.

## Nội dung chính

Tuần 1 đã giới thiệu quy trình eval và hai cách chấm, bằng code và bằng model ([W1-B2-01](../../tuan-1/B2-prompt-evaluation/01-prompt-evaluation.md), [W1-B2-05](../../tuan-1/B2-prompt-evaluation/05-model-based-grading.md), [W1-B2-06](../../tuan-1/B2-prompt-evaluation/06-code-based-grading.md)). Bài này ghép chúng thành một eval **tối thiểu nhưng dùng được ngay**, tiếp tục ví dụ trích xuất báo cáo dự án ở [W4-L01](01-when-to-use-what-model.md).

### Ba thành phần

Một eval gồm: **đầu vào thực tế**, **đáp án mong đợi**, và **grader** (bộ chấm điểm). Có ba loại grader, từ nhanh đến chậm:

| Grader | Hợp với | Điểm yếu |
|---|---|---|
| Code (so khớp chính xác, tìm cụm từ) | Trường có giá trị cố định: mã, enum, số, `null` | Không chấm được văn bản tự do |
| LLM judge (model chấm điểm) | Văn bản tự do, nhiều cách diễn đạt đều đúng | Có thể sai, cần kiểm tra |
| Người chấm | Việc rủi ro cao, cần phán đoán; chấm kiểm tra ngẫu nhiên | Chậm, tốn kém |

Nguyên tắc: **chọn grader theo từng trường**, ưu tiên code khi có thể. Trong ví dụ, `project_id` và `schedule_status` (một trong `on_track`, `at_risk`, `delayed`) chấm bằng so khớp chính xác. `top_risk` là câu tự do nên dùng judge. Riêng trường hợp báo cáo không nêu rủi ro thì đáp án là `null`, và code chấm được.

### Thiết kế bộ case

- **Dùng dữ liệu thật** từ hệ thống của bạn, không tự bịa.
- **Số lượng hơn độ trau chuốt.** 20–50 case đơn giản là khởi đầu tốt.
- **Phân tầng theo tỷ lệ thực tế.** Nếu 5% báo cáo thật là bản scan, cho khoảng 5% bộ case là bản scan. Đảm bảo mỗi loại case khó đều có mặt.
- **Viết đáp án trước khi chạy model.** Nếu xem output rồi mới viết đáp án, bạn sẽ vô thức chấm theo model. Lưu vào một file như `golden.json`, mỗi case có `id`, `category` và giá trị mong đợi của từng trường.

### Dựng LLM judge

Bốn quyết định làm judge đáng tin hơn:

1. **Prompt có cấu trúc.** Báo cáo gốc, câu trả lời và rubric (tiêu chí chấm) mỗi thứ nằm trong thẻ XML riêng.
2. **Không đưa đáp án mong đợi cho judge.** Judge tự phán đoán từ báo cáo gốc, nên câu trả lời đúng nhưng diễn đạt khác không bị trừ điểm. Đáp án mong đợi giữ lại để chấm tay.
3. **Ép đầu ra bằng structured outputs.** Schema có hai trường: `explanation` (lý do ngắn) và `verdict` với ba giá trị `correct`, `incorrect`, `unknown`. Lựa chọn `unknown` cho judge một lối thoát, để nó không phải đoán khi không chắc.
4. **Dùng model khác** với model đã sinh câu trả lời, tránh việc model tự chấm bài của mình.

### Chấm tay trước khi tin judge

Trước khi dựa vào judge, lấy một mẫu và chấm tay để so. Trong demo, judge được chạy trên 10 case không có rủi ro (30 câu trả lời từ 3 model) và so với grader bằng code: khớp 10/10 cho mỗi model. Kết quả cũng lộ ra một kiểu lỗi: model nhỏ biến một ghi chú trấn an thông thường thành "rủi ro lớn nhất".

## Ví dụ code

```python
import json
from typing import Literal

import anthropic
from pydantic import BaseModel

client = anthropic.Anthropic()


class Verdict(BaseModel):
    explanation: str
    verdict: Literal["correct", "incorrect", "unknown"]  # "unknown" là lối thoát


RUBRIC = """Câu trả lời đúng nếu nêu rủi ro mà báo cáo coi là nghiêm trọng nhất.
Nếu báo cáo không nêu rủi ro nào, chỉ `null` là đúng.
Ghi chú trấn an thông thường không phải là rủi ro."""


def grade_exact(answer: dict, expected: dict, field: str) -> bool:
    # Grader bằng code cho trường có giá trị cố định
    return answer.get(field) == expected.get(field)


def grade_top_risk(report: str, answer: dict) -> Verdict:
    # Judge không nhận đáp án mong đợi, tự phán đoán từ báo cáo gốc
    prompt = (
        f"<report>\n{report}\n</report>\n"
        f"<answer>\n{json.dumps(answer.get('top_risk'), ensure_ascii=False)}\n</answer>\n"
        f"<rubric>\n{RUBRIC}\n</rubric>\n"
        "Chấm trường top_risk trong answer theo rubric."
    )
    response = client.messages.parse(
        model="claude-opus-5-5",  # khác model đã sinh câu trả lời
        max_tokens=2048,
        messages=[{"role": "user", "content": prompt}],
        output_format=Verdict,
    )
    return response.parsed_output
```

## Lưu ý

- Câu bẫy: "dùng LLM judge cho mọi trường cho đồng bộ". Sai. Trường có giá trị cố định thì code chấm nhanh, rẻ và chắc chắn hơn.
- Câu bẫy: "đưa đáp án mẫu cho judge để chấm chính xác hơn". Bài giảng làm ngược lại: judge chấm theo báo cáo gốc để không phạt cách diễn đạt khác.
- Bài giảng dùng structured outputs cho judge; không dùng prefill để ép JSON vì prefill không còn dùng được trên các model mới.
- Demo chạy trên Haiku 4.5, Sonnet 5, Opus 5. Khi tự làm, bài giảng gợi ý `claude-haiku-5-5`, `claude-sonnet-5-5`, `claude-opus-5-5`.
- Một phần nội dung (mẫu prompt judge, schema, file `golden.json`) không hiển thị dạng văn bản; code ở đây tự viết theo mô tả.

## Tự kiểm tra

1. Trường `schedule_status` chỉ nhận `on_track`, `at_risk`, `delayed`. Nên chấm bằng gì?
   - A. LLM judge.
   - B. So khớp chính xác bằng code.
   - C. Người chấm.
   - D. Không cần chấm.
2. Vì sao judge có lựa chọn `unknown`?
   - A. Để giảm chi phí.
   - B. Để judge không bị ép đoán khi thông tin không đủ.
   - C. Vì API bắt buộc.
   - D. Để luôn có ít nhất một câu sai.
3. Bước nào nên làm **trước** khi tin vào điểm của LLM judge?
   - A. Đổi sang model judge đắt nhất.
   - B. Chấm tay một mẫu và so với kết quả của judge.
   - C. Tăng số case lên 1.000.
   - D. Đưa đáp án mong đợi vào prompt của judge.

<details>
<summary>Đáp án</summary>

1. B: giá trị cố định nên code chấm nhanh và chắc chắn.
2. B: lối thoát giúp judge trung thực thay vì đoán.
3. B: chấm tay mẫu cho biết judge có đáng tin không.

</details>

## Nguồn

- [Build a minimum viable eval](https://academy.claude.com/courses/introduction-to-evals/build-a-minimum-viable-eval)
- [Define success criteria and build evaluations](https://platform.claude.com/docs/en/test-and-evaluate/develop-tests)
- [Structured outputs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs)

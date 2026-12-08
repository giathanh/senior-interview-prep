# W4-L03 · Sửa prompt trước khi nâng model (Iterate the prompt before you upgrade the model)

> **Khoá:** Introduction to evals · **Bài gốc:** Iterate the prompt before you upgrade the model ([link](https://academy.claude.com/courses/introduction-to-evals/iterate-the-prompt-before-you-upgrade-the-model)) · **Đọc:** ~7 phút

## Bạn sẽ học được gì

- Giải thích vì sao điểm thấp chưa chắc là lỗi của model, và vì sao sửa prompt nên đi trước nâng model.
- Đọc các case sai, nhóm chúng lại, và chọn cách sửa phù hợp cho lỗi bịa thông tin.
- Chạy lại eval đúng cách: kiểm tra hồi quy ở mọi nhóm và chạy nhiều lần.

## Nội dung chính

### Điểm thấp không nói lỗi nằm ở đâu

Ở [W4-L01](01-when-to-use-what-model.md), model nhỏ đạt 84%, dưới ngưỡng 90%, nên bị loại. Nhưng con số đó không cho biết **model yếu** hay **prompt chưa rõ**. Nâng lên model lớn hơn là cách sửa đắt nhất, vì nó tăng chi phí của **mọi** request về sau. Sửa prompt gần như miễn phí. Vì vậy: sửa prompt trước, chạy lại cùng bộ case, rồi mới cân nhắc nâng model.

### Bước 1: đọc case sai và nhóm lại

Đừng chỉ nhìn điểm tổng. Nhóm các case sai theo **loại báo cáo** và theo **trường bị sai**. Trong demo, điểm theo nhóm của model nhỏ là:

| Nhóm | Điểm |
|---|---|
| Báo cáo thông thường | 90% |
| Báo cáo nhiều dự án | 100% |
| Báo cáo không nêu rủi ro | 50% |

5 trong 8 lỗi nằm ở nhóm "không nêu rủi ro", và đều ở trường `top_risk`. Nguyên nhân: prompt cũ có ghi "hoặc null" nhưng **không nói khi nào** thì trả `null`. Model lấp chỗ trống bằng một "rủi ro" tự suy ra: đây là **bịa thông tin** (hallucination).

### Bước 2: chọn cách sửa lỗi bịa thông tin

Tài liệu của Anthropic liệt kê các kỹ thuật chuẩn:

| Kỹ thuật | Cách làm |
|---|---|
| Cho phép nói "không biết" | Định nghĩa rõ giá trị trả về khi không có thông tin, ở đây là `null` |
| Trích dẫn trước khi trả lời | Yêu cầu model trích câu gốc làm căn cứ rồi mới đưa đáp án |
| Gắn trích dẫn cho từng ý | Mỗi khẳng định cần một câu trích; ý nào không có căn cứ thì bỏ |
| Kiểm tra lần hai | Một lượt gọi thứ hai rà lại câu trả lời |
| Giới hạn trong tài liệu | Chỉ dùng thông tin trong văn bản, không dùng kiến thức ngoài |

Demo dùng hai kỹ thuật đầu. Prompt mới nói rõ khi nào `null` là đúng, yêu cầu trích câu căn cứ trong thẻ `<source>` trước, và trả `<source>none</source>` khi không có câu nào phù hợp.

### Bước 3: chạy lại đúng cách

1. **Chạy lại toàn bộ** 50 case trên cả ba model, không chỉ các case từng sai.
2. **Kiểm tra mọi cột** để bắt hồi quy (regression): sửa nhóm này có làm hỏng nhóm khác không.
3. **Chạy từ hai lần trở lên.** Kết quả model có dao động. Trong demo, ba case thông thường từng sai ở `schedule_status` lại đúng ở lần chạy sau, dù không thay đổi nào đụng tới trường đó. Một lần chạy có thể đánh lừa bạn.
4. Chỉ khi đã làm hết các bước trên mà vẫn dưới ngưỡng, mới cân nhắc model lớn hơn.

Kết quả demo: với prompt mới, model nhỏ lên 100%, chi phí mỗi tác vụ hoàn thành vẫn thấp nhất. Kết luận ở L01 đảo ngược: chọn model nhỏ thay vì model tầm trung.

### Nấc trung gian: tăng effort

Trước khi nhảy lên model lớn hơn, thử tăng **effort** (mức nỗ lực) của model hiện tại qua `output_config.effort`. Effort cao tốn thêm token, nên so chi phí đó với giá của model kế tiếp. Bài giảng gợi ý bắt đầu eval của bạn với Claude Haiku 5.5, có effort mặc định là `medium`.

## Ví dụ code

Prompt mới và cách tách JSON ra khỏi output có thẻ `<source>` đứng trước.

```python
import json

import anthropic

client = anthropic.Anthropic()

PROMPT = """Trích ba trường từ báo cáo trong thẻ <report> và trả về JSON:
{{"project_id": str, "schedule_status": "on_track"|"at_risk"|"delayed", "top_risk": str|null}}

Quy tắc cho top_risk:
- Trước tiên, chép nguyên văn câu nêu rủi ro nghiêm trọng nhất vào <source></source>.
- Nếu báo cáo không có câu nào nêu rủi ro, ghi <source>none</source> và đặt top_risk là null.
- Ghi chú trấn an như "mọi việc đúng tiến độ" không phải rủi ro.
Sau thẻ </source>, chỉ in JSON.

<report>
{report}
</report>"""


def extract(report: str, model: str = "claude-haiku-5-5") -> dict:
    response = client.messages.create(
        model=model,
        max_tokens=2048,
        output_config={"effort": "medium"},  # tăng lên "high" trước khi đổi model
        messages=[{"role": "user", "content": PROMPT.format(report=report)}],
    )
    text = next(b.text for b in response.content if b.type == "text")
    # Output giờ có <source> đứng trước, chỉ lấy phần JSON sau thẻ đóng cuối
    tail = text.split("</source>")[-1]
    return json.loads(tail[tail.index("{"): tail.rindex("}") + 1])
```

## Lưu ý

- Câu bẫy: "điểm thấp thì nâng model". Thứ tự đúng: đọc lỗi → sửa prompt → chạy lại nhiều lần → tăng effort → mới đến nâng model.
- Câu bẫy: "chỉ chạy lại các case từng sai". Phải chạy lại toàn bộ để bắt hồi quy.
- Output có trích dẫn đứng trước không còn là JSON thuần. Ở đây ta cần thẻ `<source>` nên không dùng structured outputs; nếu không cần trích dẫn, structured outputs là cách ép JSON gọn hơn.
- Trên Haiku 5.5, thinking token tính vào `max_tokens`. Đặt `max_tokens` quá thấp có thể khiến response dừng trước khi ra chữ.
- Nội dung đầy đủ của prompt mới trong bài giảng không hiển thị dạng văn bản; prompt ở đây tự viết theo mô tả.

## Tự kiểm tra

1. Vì sao nên sửa prompt trước khi nâng model?
   - A. Model lớn luôn kém hơn.
   - B. Nâng model làm tăng chi phí mọi request về sau, còn sửa prompt gần như miễn phí.
   - C. API không cho đổi model.
   - D. Prompt không ảnh hưởng tới kết quả.
2. Model hay bịa "rủi ro" cho báo cáo không nêu rủi ro. Cách sửa nào phù hợp nhất?
   - A. Tăng `max_tokens`.
   - B. Nói rõ khi nào trả `null`, và yêu cầu trích câu căn cứ trước khi trả lời.
   - C. Dùng Batch API.
   - D. Xoá các case đó khỏi bộ eval.
3. Sau khi sửa prompt, điểm lên 100% ở lần chạy đầu. Bước tiếp theo là gì?
   - A. Kết luận ngay và triển khai.
   - B. Chạy lại thêm ít nhất một lần và kiểm tra mọi nhóm case.
   - C. Nâng model để chắc chắn.
   - D. Giảm số case.

<details>
<summary>Đáp án</summary>

1. B: chi phí model lớn nhân lên ở mọi request.
2. B: cho phép "không biết" và bắt trích dẫn là hai kỹ thuật chuẩn chống bịa.
3. B: kết quả dao động giữa các lần chạy; cần lặp lại và kiểm tra hồi quy.

</details>

## Nguồn

- [Iterate the prompt before you upgrade the model](https://academy.claude.com/courses/introduction-to-evals/iterate-the-prompt-before-you-upgrade-the-model)
- [Reduce hallucinations](https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-hallucinations)
- [Effort](https://platform.claude.com/docs/en/build-with-claude/effort)

# W4-L01 · Khi nào dùng model nào (When to use what model)

> **Khoá:** Introduction to evals · **Bài gốc:** When to use what model ([link](https://academy.claude.com/courses/introduction-to-evals/when-to-use-what-model)) · **Đọc:** ~7 phút

## Bạn sẽ học được gì

- Chọn model bằng số đo trên dữ liệu của chính bạn thay vì dựa vào benchmark công khai.
- Đặt ngưỡng độ chính xác tối thiểu từ cái giá của một câu trả lời sai.
- Tính **chi phí cho mỗi tác vụ hoàn thành** từ trường `usage` và dùng nó để chọn model rẻ nhất mà vẫn đạt ngưỡng.

## Nội dung chính

### Benchmark không đo prompt của bạn

Bảng xếp hạng công khai đo model trên bộ bài thi chung. Nó không cho biết model làm tốt thế nào với **prompt của bạn, trên dữ liệu của bạn**. Một model đứng đầu benchmark có thể thừa sức (và đắt) cho việc trích xuất ba trường từ báo cáo; một model rẻ có thể vừa đủ.

Bài giảng ví von: hãy mua chiếc thang **ngắn nhất mà vẫn chạm tới đỉnh tường**. Thang dài hơn không giúp gì thêm, chỉ tốn tiền.

### Quy trình năm bước

1. **Đặt ngưỡng độ chính xác.** Ngưỡng phụ thuộc vào cái giá của một lần sai. Gợi ý sai thẻ tag cho bài blog thì sai cũng không sao; trích sai số tiền trên hoá đơn thì rất tốn kém. Lỗi càng đắt, ngưỡng càng cao.
2. **Chạy mọi model trên cùng bộ case, cùng prompt.** Đổi prompt giữa chừng là so sánh không công bằng.
3. **Tính chi phí mỗi lần gọi** từ khối `usage` trong response: `input_tokens` × giá input + `output_tokens` × giá output.
4. **Tính chi phí cho mỗi tác vụ hoàn thành** = tổng chi phí cả lượt chạy ÷ số case làm **đúng**. Câu trả lời sai vẫn bị tính tiền, nên model hay sai sẽ có chi phí mỗi câu đúng cao hơn giá niêm yết.
5. **Chọn model rẻ nhất** (theo chi phí mỗi tác vụ hoàn thành) trong số các model đạt ngưỡng.

### Ví dụ của bài giảng

Một công ty giả định cần trích ba trường (mã dự án, trạng thái tiến độ, rủi ro lớn nhất) từ 50 báo cáo dự án. Ngưỡng là 90%. Một case chỉ tính là "hoàn thành" khi **cả ba** trường đều đúng. Bộ case gồm 30 báo cáo thông thường, 10 báo cáo nhiều dự án, 10 báo cáo không nêu rủi ro.

| Model (bản dùng trong demo) | Độ chính xác | Chi phí / tác vụ hoàn thành |
|---|---|---|
| Haiku 4.5 | 84% (dưới ngưỡng) | $0.0009 |
| Sonnet 5 | 100% | $0.0020 |
| Opus 5 | 100% | $0.0046 |

Haiku rẻ nhất nhưng trượt ngưỡng. Sonnet và Opus cùng đạt 100%, Sonnet rẻ hơn hơn hai lần, nên chọn Sonnet. (Bài [W4-L03](03-iterate-the-prompt-before-you-upgrade-the-model.md) cho thấy kết luận này đổi khi sửa prompt.)

### Ba điểm hay bị bỏ qua

- **Đếm token thật, đừng ước lượng.** Các model khác thế hệ có thể dùng tokenizer khác nhau: cùng một đoạn văn bản có thể ra số token chênh nhau đáng kể. Luôn lấy số từ `usage`.
- **Eval này không đo độ trễ.** Nếu người dùng ngồi chờ câu trả lời, đo thời gian phản hồi riêng.
- **Đừng trộn giá.** Batch API rẻ 50% cả input lẫn output. So sánh các model thì dùng cùng một loại giá.

Khi prompt hoặc bộ case thay đổi, chạy lại eval: model tốt nhất có thể đổi theo.

## Ví dụ code

Tính chi phí cho mỗi tác vụ hoàn thành từ kết quả đã lưu. Giá lấy theo bảng giá hiện hành (USD cho mỗi triệu token); kiểm tra lại trang giá trước khi dùng.

```python
from dataclasses import dataclass

# Giá (input, output) USD / 1 triệu token. Haiku 5.5: giá cho prompt tới 100K token.
PRICES = {
    "claude-haiku-5-5": (0.10, 0.50),
    "claude-sonnet-5-5": (2.00, 10.00),
    "claude-opus-5-5": (4.00, 20.00),
}


@dataclass
class CaseResult:
    correct: bool        # cả ba trường đều đúng
    input_tokens: int    # lấy từ response.usage.input_tokens
    output_tokens: int   # lấy từ response.usage.output_tokens


def cost_per_completed_task(model: str, results: list[CaseResult]) -> float | None:
    price_in, price_out = PRICES[model]
    total = sum(
        r.input_tokens * price_in / 1e6 + r.output_tokens * price_out / 1e6
        for r in results
    )
    completed = sum(r.correct for r in results)
    # Câu sai vẫn tính tiền, nên chia cho số câu đúng
    return total / completed if completed else None


def pick_model(runs: dict[str, list[CaseResult]], floor: float) -> str | None:
    passing = {
        m: cost_per_completed_task(m, rs)
        for m, rs in runs.items()
        if sum(r.correct for r in rs) / len(rs) >= floor
    }
    return min(passing, key=passing.get) if passing else None
```

## Lưu ý

- Giá trong bài giảng là giá tháng 8/2026 của Haiku 4.5, Sonnet 5, Opus 5. Theo bảng giá hiện hành, các model mới là Haiku 5.5 ($0.10/$0.50, prompt tới 100K token), Sonnet 5.5 ($2/$10), Opus 5.5 ($4/$20), Fable 5.2 ($8/$40). Con số thay đổi theo thời gian, phương pháp thì không.
- Câu bẫy: "chọn model có giá mỗi token thấp nhất". Sai. So **chi phí mỗi tác vụ hoàn thành**, và chỉ trong số model đạt ngưỡng.
- Câu bẫy: "model mạnh nhất luôn an toàn nhất". Nó có thể đạt ngưỡng nhưng tốn gấp nhiều lần mà không thêm giá trị.
- Trên Opus 5.5 và Haiku 5.5, effort mặc định là `medium`. Ghi rõ effort khi so sánh, vì đổi effort là đổi cả chất lượng lẫn chi phí.

## Tự kiểm tra

1. Model A đúng 95%, chi phí mỗi tác vụ hoàn thành $0.003. Model B đúng 88%, $0.001. Ngưỡng là 90%. Chọn model nào?
   - A. B, vì rẻ hơn.
   - B. A, vì là model duy nhất đạt ngưỡng.
   - C. Cả hai.
   - D. Không chọn được.
2. Vì sao chia tổng chi phí cho số câu **đúng** thay vì tổng số câu?
   - A. Để số đẹp hơn.
   - B. Vì câu sai vẫn bị tính tiền, nên chi phí thật của mỗi kết quả dùng được cao hơn.
   - C. Vì API không tính tiền câu sai.
   - D. Vì Batch API yêu cầu vậy.
3. Cách nào đúng để so số token giữa các model?
   - A. Ước lượng 4 ký tự bằng 1 token cho mọi model.
   - B. Đọc `input_tokens` và `output_tokens` trong `usage` của từng response.
   - C. Đếm số từ.
   - D. Dùng số token của model rẻ nhất cho tất cả.

<details>
<summary>Đáp án</summary>

1. B: chỉ so chi phí giữa các model đạt ngưỡng; B trượt ngưỡng.
2. B: câu sai vẫn tốn tiền nên phải tính vào chi phí của câu đúng.
3. B: tokenizer có thể khác nhau, chỉ số trong `usage` là chính xác.

</details>

## Nguồn

- [When to use what model](https://academy.claude.com/courses/introduction-to-evals/when-to-use-what-model)
- [Pricing](https://platform.claude.com/docs/en/about-claude/pricing)
- [Choosing a model](https://platform.claude.com/docs/en/about-claude/models/choosing-a-model)

# W1-B2-04 · Chạy bộ đánh giá (Running the eval)

> **Khoá:** Building with the Claude API · **Bài gốc:** Running the eval ([link](https://academy.claude.com/courses/building-with-the-claude-api)) · **Đọc:** ~4 phút

## Bạn sẽ học được gì

- Xây dựng cấu trúc một **eval runner** (trình chạy đánh giá) tách biệt bước sinh đầu ra, chấm điểm và tổng hợp báo cáo.
- Ghi nhận đủ chỉ số cần thiết (điểm, token, độ trễ, ca lỗi) để so sánh công bằng giữa các phiên bản **prompt** (nội dung gửi cho model).
- Tối ưu tốc độ và chi phí khi chạy **eval** (bộ đánh giá) quy mô lớn bằng đồng thời có giới hạn, **Batch API** và **prompt caching**.

## Nội dung chính

### Kiến trúc một eval runner

Một trình chạy eval tốt chia rõ bốn bước độc lập:

1. **Nạp dữ liệu:** Đọc danh sách ca kiểm thử từ tệp JSON/JSONL cùng phiên bản prompt và cấu hình model.
2. **Sinh đầu ra:** Gọi Messages API cho từng ca, đo thời gian phản hồi và gom `usage` (`input_tokens`, `output_tokens`).
3. **Chấm điểm:** Chuyển đầu ra và đáp án chuẩn cho **grader** (bộ chấm điểm — code hoặc **LLM judge**).
4. **Tổng hợp và lưu báo cáo:** Tính tỷ lệ đạt, điểm trung bình, độ trễ và lưu từng ca chi tiết (đặc biệt là danh sách ca sai) để phân tích lỗi.

Tách riêng hàm gọi model và hàm chấm giúp bạn so sánh nhanh nhiều prompt hoặc model (như `claude-opus-5-5` và `claude-sonnet-5-5`) trên đúng cùng một tập dữ liệu.

### Tối ưu tốc độ và chi phí khi mở rộng quy mô

Khi tập kiểm thử có hàng trăm hoặc hàng nghìn ca, chạy tuần tự từng request sẽ rất chậm. Bạn có thể chọn ba cách tối ưu tuỳ nhu cầu:

| Kỹ thuật | Lợi ích chính | Khi nào nên dùng |
|---|---|---|
| **Chạy song song có giới hạn** (`AsyncAnthropic` + semaphore) | Rút ngắn thời gian chờ xuống nhiều lần | Chạy eval tương tác khi đang lặp chỉnh prompt |
| **Batch API** (xử lý theo lô) | Giảm 50% chi phí, không cạnh tranh hạn mức thời gian thực | Chạy eval ngoại tuyến quy mô lớn (hồi quy đêm, kiểm chứng cuối) |
| **Prompt caching** (cache prompt) | Giảm chi phí và độ trễ cho phần `system prompt` lặp lại | Khi mọi ca dùng chung `system prompt` hoặc tài liệu nền dài |

## Ví dụ code

```python
import time
import anthropic

client = anthropic.Anthropic()


def run_prompt(system_prompt, user_input):
    """Gọi model cho một ca kiểm thử và đo độ trễ + token."""
    start = time.perf_counter()
    response = client.messages.create(
        model="claude-opus-5-5",
        max_tokens=512,
        system=system_prompt,
        messages=[{"role": "user", "content": user_input}],
    )
    latency_ms = round((time.perf_counter() - start) * 1000)
    text = "".join(b.text for b in response.content if b.type == "text").strip()
    return text, latency_ms, response.usage


def run_eval(dataset, system_prompt, grader_fn):
    """Chạy toàn bộ tập dữ liệu và trả về báo cáo tổng hợp."""
    results = []
    for case in dataset:
        output, latency_ms, usage = run_prompt(system_prompt, case["input"])
        passed = grader_fn(output, case["expected"])
        results.append(
            {
                "input": case["input"],
                "expected": case["expected"],
                "output": output,
                "passed": passed,
                "latency_ms": latency_ms,
                "output_tokens": usage.output_tokens,
            }
        )
    accuracy = sum(1 for r in results if r["passed"]) / max(len(results), 1)
    return {"accuracy": accuracy, "total": len(results), "results": results}
```

## Lưu ý

- **Tôn trọng giới hạn tốc độ (rate limit):** Khi chạy song song, luôn giới hạn số request đồng thời (ví dụ dùng `asyncio.Semaphore`) và giữ cơ chế retry của SDK để tránh lỗi HTTP 429 hàng loạt.
- **Đừng chỉ in mỗi điểm tổng:** Điểm 82% tăng lên 85% chưa cho biết prompt mới có làm hỏng các ca vốn đang đúng hay không; luôn lưu đầu ra từng ca để đối chiếu hồi quy.
- **Giữ nguyên cấu hình khi so sánh:** Khi so sánh hai phiên bản prompt, phải giữ cố định tập dữ liệu, model ID, `max_tokens` và mức **effort** (mức nỗ lực) để kết quả so sánh có ý nghĩa.

## Tự kiểm tra

1. Khi cần chạy bộ eval 2.000 ca qua đêm để kiểm tra hồi quy với chi phí tiết kiệm nhất, bạn nên dùng tính năng nào?
   - A. Gọi từng request tuần tự kèm streaming.
   - B. Message Batches API (xử lý theo lô, giảm 50% chi phí).
   - C. Chấm tay toàn bộ 2.000 ca.
   - D. Tăng `max_tokens` lên tối đa cho mọi ca.
2. Vì sao cần giới hạn độ đồng thời (concurrency) khi dùng `AsyncAnthropic` để chạy eval song song?
   - A. Vì Python không hỗ trợ chạy hơn 2 tác vụ song song.
   - B. Để tránh gửi dồn quá nhiều request cùng lúc gây chạm **giới hạn tốc độ** (rate limit — HTTP 429).
   - C. Vì Messages API chỉ cho chạy đồng bộ.
   - D. Để bắt buộc tắt prompt caching.
3. Ngoài điểm trung bình tổng, báo cáo của một lần chạy eval nên lưu thêm thông tin gì để phục vụ phân tích lỗi?
   - A. Chỉ cần lưu ngày giờ chạy.
   - B. Chỉ cần lưu danh sách các ca đã đạt.
   - C. Chi tiết từng ca (đầu vào, đầu ra thực tế, đáp án chuẩn, trạng thái đạt/trượt), lượng token và độ trễ.
   - D. Chỉ cần lưu tên tác giả viết code.

<details>
<summary>Đáp án</summary>

1. B: Batch API giảm 50% chi phí và rất phù hợp cho các đợt eval ngoại tuyến khối lượng lớn.
2. B: Giới hạn concurrency giúp tối ưu tốc độ mà vẫn nằm trong giới hạn request và token mỗi phút.
3. C: Lưu đủ từng ca giúp đọc nguyên nhân các ca sai, phát hiện lỗi hồi quy và theo dõi chi phí lẫn độ trễ.

</details>

## Nguồn

- [Building with the Claude API · Running the eval](https://academy.claude.com/courses/building-with-the-claude-api)
- [Define success criteria and build evaluations](https://platform.claude.com/docs/en/test-and-evaluate/develop-tests)
- [Building evals cookbook](https://platform.claude.com/cookbook/misc-building-evals)
- Viết dựa trên tài liệu chính thức, không xem được nội dung bài giảng.

# W2-D01 · Quy trình prompt engineering: tiêu chí thành công, eval và vòng lặp

> **Khoá:** Prompt engineering (tài liệu chính thức) · **Bài gốc:** Define success criteria and build evaluations ([link](https://platform.claude.com/docs/en/test-and-evaluate/develop-tests)) · **Đọc:** ~5 phút

## Bạn sẽ học được gì

- Mô tả 5 chặng của quy trình prompt engineering, từ ca kiểm thử đến phát hành.
- Viết tiêu chí thành công **đa chiều** thay vì chỉ một con số độ chính xác.
- Dựng "cổng phát hành": prompt mới chỉ thắng khi đạt mọi ngưỡng.
- Biết khi nào phải chạy lại eval dù prompt không đổi.

## Nội dung chính

Tiêu chí SMART và các cách chấm điểm đã có ở [W1-B2-01](../../tuan-1/B2-prompt-evaluation/01-prompt-evaluation.md), lộ trình kỹ thuật prompt ở [W1-B3-01](../../tuan-1/B3-prompt-engineering/01-prompt-engineering.md). Bài này ghép chúng thành một quy trình.

### Năm chặng của quy trình

1. **Viết ca kiểm thử trước.** Nếu viết prompt trước, bạn dễ chọn những ca prompt đã làm tốt.
2. **Viết prompt sơ bộ** làm mốc (baseline).
3. **Kiểm thử và tinh chỉnh lặp** trên tập phát triển: chạy eval (bộ đánh giá), đọc ca sai, sửa, chạy lại.
4. **Xác nhận cuối** trên tập giữ lại (held-out) chưa từng nhìn khi sửa. Bước này phát hiện prompt "học thuộc" tập phát triển.
5. **Phát hành** khi bước 4 đạt mọi tiêu chí.

Nếu điểm ở bước 4 thấp hơn rõ so với bước 3, quay lại bước 3.

### Tiêu chí đa chiều

Hầu hết ứng dụng cần đo nhiều chiều cùng lúc. Các nhóm tiêu chí tài liệu gợi ý:

| Nhóm | Tiêu chí | Câu hỏi |
|---|---|---|
| Chất lượng | Task fidelity, relevance, context utilization | Làm đúng bao nhiêu, kể cả ca khó? Có dùng đúng dữ liệu được cấp? |
| Trải nghiệm | Consistency, tone and style | Câu hỏi giống nhau có câu trả lời tương tự? Giọng văn hợp người đọc? |
| An toàn | Privacy preservation | Có giữ kín thông tin nhạy cảm khi được yêu cầu? |
| Vận hành | Latency, price | Độ trễ và chi phí có nằm trong ngân sách? |

Ví dụ cho bộ phân loại ticket hỗ trợ, đo trên 2.000 ticket giữ lại:

- Độ chính xác nhãn ≥ 92%.
- Tối đa 1% ticket "khẩn cấp" bị xếp thành "thường" (lỗi gây hậu quả nặng).
- p95 độ trễ ≤ 3 giây.
- Output token trung bình ≤ 150.

Mỗi dòng đều kiểm thử được, khác với câu "phân loại cho tốt".

### Cổng phát hành

Prompt v2 có thể tăng 3% độ chính xác nhưng sinh gấp đôi token, đẩy p95 độ trễ vượt ngưỡng. Khi đó v2 **trượt**. Hãy biến tiêu chí thành một hàm trả về đạt/không đạt cho từng chiều và chạy nó sau mỗi lần sửa.

### Khi nào phải chạy lại dù prompt không đổi

Tài liệu nói rõ: kỹ thuật đo trên model này phải được kiểm tra lại bằng eval của bạn trước khi áp sang model khác. Chạy lại khi:

- **Đổi model**, ví dụ `claude-opus-5` sang `claude-opus-5-5`. Ngay cả `effort` mặc định cũng khác.
- **Đổi `effort`** (mức nỗ lực). Nên thử vài mức trên eval thay vì giữ mức của model cũ.
- **Đổi tool, dữ liệu RAG**, hoặc xuất hiện loại đầu vào mới từ người dùng thật.

## Ví dụ code

```python
import statistics
import time

import anthropic

client = anthropic.Anthropic()

# Ngưỡng của cổng phát hành: mỗi chiều một điều kiện
THRESHOLDS = {"accuracy": 0.92, "p95_latency_s": 3.0, "avg_output_tokens": 150}


def run_case(system_prompt, case, effort):
    start = time.perf_counter()
    resp = client.messages.create(
        model="claude-opus-5-5",
        max_tokens=1024,
        system=system_prompt,
        output_config={"effort": effort},
        messages=[{"role": "user", "content": case["ticket"]}],
    )
    latency = time.perf_counter() - start
    # Không giả định khối đầu tiên là text: có thể có khối thinking đứng trước
    text = "".join(b.text for b in resp.content if b.type == "text").strip().lower()
    return {
        "correct": text == case["label"],  # chấm bằng code: khớp chính xác
        "latency": latency,
        "output_tokens": resp.usage.output_tokens,
    }


def evaluate(system_prompt, dataset, effort="medium"):
    results = [run_case(system_prompt, c, effort) for c in dataset]
    latencies = sorted(r["latency"] for r in results)
    p95_index = max(0, int(len(latencies) * 0.95) - 1)
    return {
        "accuracy": sum(r["correct"] for r in results) / len(results),
        "p95_latency_s": latencies[p95_index],
        "avg_output_tokens": statistics.mean(r["output_tokens"] for r in results),
    }


def release_gate(metrics):
    # Đạt khi MỌI chiều đều đạt, không chỉ độ chính xác
    checks = {
        "accuracy": metrics["accuracy"] >= THRESHOLDS["accuracy"],
        "p95_latency_s": metrics["p95_latency_s"] <= THRESHOLDS["p95_latency_s"],
        "avg_output_tokens": metrics["avg_output_tokens"] <= THRESHOLDS["avg_output_tokens"],
    }
    return all(checks.values()), checks
```

## Lưu ý

- Chạy cổng phát hành trên **tập giữ lại**, không phải tập đã dùng để sửa prompt.
- Trên `claude-opus-5-5`, `output_config.effort` mặc định là `medium`, còn phần lớn model khác mặc định `high`. Đổi model mà không ghi rõ `effort` là đổi hai biến cùng lúc.
- Code mẫu chấm bằng khớp chính xác cho gọn. Với nhãn thật, nên dùng structured outputs (đầu ra có cấu trúc) để model không thêm chữ thừa.

## Tự kiểm tra

1. Theo quy trình trong tài liệu, việc nào làm **trước** khi viết prompt sơ bộ?
   - A. Chọn `effort` cao nhất
   - B. Xây bộ ca kiểm thử
   - C. Viết LLM judge
   - D. Phát hành bản thử
2. Ngưỡng: độ chính xác ≥ 92% và p95 ≤ 3 giây. Prompt v2 đạt 94% nhưng p95 là 3,8 giây. Kết luận đúng?
   - A. Phát hành v2 vì chất lượng quan trọng nhất
   - B. v2 trượt cổng, cần giảm độ trễ (ví dụ thử `effort` thấp hơn) rồi đo lại
   - C. Bỏ ngưỡng độ trễ
   - D. Chạy lại trên tập phát triển
3. Bạn chuyển từ `claude-opus-5` sang `claude-opus-5-5`, giữ nguyên prompt. Nên làm gì?
   - A. Không cần làm gì vì prompt không đổi
   - B. Chỉ kiểm tra định dạng JSON
   - C. Chạy lại toàn bộ eval và thử vài mức `effort`
   - D. Thêm `budget_tokens` để giữ chi phí như cũ

<details>
<summary>Đáp án</summary>

1. B: Ca kiểm thử có trước để không chọn ca theo điểm mạnh của prompt.
2. B: Cổng đa chiều yêu cầu đạt mọi ngưỡng, nên v2 cần tối ưu thêm.
3. C: Hành vi và `effort` mặc định đổi theo model. `budget_tokens` trả lỗi 400 trên model mới.

</details>

## Nguồn

- [Define success criteria and build evaluations](https://platform.claude.com/docs/en/test-and-evaluate/develop-tests)
- [Prompt engineering overview](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview)
- [Effort](https://platform.claude.com/docs/en/build-with-claude/effort)
- Nhóm D không có bài giảng trên Claude Academy. Bài viết dựa trên tài liệu chính thức.

# W4-L04 · Eval trong production: CI, batch và drift (Evals in production: CI, batch, and drift)

> **Khoá:** Introduction to evals · **Bài gốc:** Evals in production: CI, batch, and drift ([link](https://academy.claude.com/courses/introduction-to-evals/evals-in-production)) · **Đọc:** ~8 phút

## Bạn sẽ học được gì

- Đặt eval vào ba chỗ sau khi ra production: kiểm tra nhanh mỗi PR, bộ đầy đủ chạy bằng Batch API, kiểm tra drift hằng đêm.
- Biến smoke eval thành check bắt buộc để chặn merge khi chất lượng giảm.
- Chạy bộ eval đầy đủ bằng Batch API và ghép kết quả đúng cách bằng `custom_id`.

## Nội dung chính

Eval không phải việc làm một lần trước khi ra mắt. Prompt sẽ bị sửa, model sẽ được nâng, dữ liệu thật sẽ thay đổi. Bài này đặt eval vào ba chỗ, mỗi chỗ một nhịp:

| Chỗ | Khi nào chạy | Chạy gì | Mục đích |
|---|---|---|---|
| Smoke eval | Mỗi pull request | Một phần nhỏ bộ case, gọi API thường | Chặn merge khi chất lượng tụt |
| Bộ đầy đủ | Khi đổi prompt hoặc model | Toàn bộ case × các model, qua Batch API | Đo kỹ với chi phí một nửa |
| Drift check | Hằng đêm | Mẫu nhỏ từ traffic thật, judge chấm | Phát hiện chất lượng trôi dần |

### 1. Smoke eval trên mỗi PR

**Smoke eval** là bản rút gọn của bộ eval, đủ nhanh để chạy mỗi PR. Trong demo: 10 trong 50 case, phủ mọi loại báo cáo, ngưỡng 88% (tức 9/10 phải đạt). Workflow CI làm bốn việc theo thứ tự:

1. Chạy script eval, lưu kết quả ra JSON.
2. Tính điểm so với ngưỡng.
3. Comment kết quả lên PR.
4. Cho check **fail** nếu dưới ngưỡng.

Demo dùng GitHub Actions, nhưng CI nào chạy được script cũng dùng được.

### 2. Biến check thành bắt buộc

Check fail mà không bắt buộc thì chỉ là một dấu đỏ cảnh báo, vẫn merge được. Bật **branch protection rule** để check này là điều kiện merge. Demo: một PR tên "đơn giản hoá prompt trích xuất" đã xoá quy tắc `null` và quy tắc trích dẫn trước (đúng hai thứ đã sửa ở [W4-L03](03-iterate-the-prompt-before-you-upgrade-the-model.md)). Smoke eval tụt còn 80%, merge bị chặn cho tới khi PR sửa lại đạt 100%.

### 3. Bộ đầy đủ qua Batch API

Khi đổi prompt hoặc model, chạy toàn bộ bộ case trên mọi model đang cân nhắc. Việc này không cần kết quả ngay, nên dùng **Batch API**: rẻ hơn 50% cả input lẫn output, thường xong trong vòng một giờ. Demo gửi 150 request (50 case × 3 model) trong một batch. Smoke eval thì vẫn gọi `client.messages.create(...)` thường, vì PR đang chờ kết quả để merge.

Ba điều phải nhớ khi dùng batch:

- **`custom_id` phải duy nhất** trong batch. Ghép `case_id` với tên model để mỗi cặp phân biệt được.
- **Kết quả về không theo thứ tự.** Luôn ghép theo `custom_id`, không bao giờ theo vị trí.
- **Batch hết hạn sau 24 giờ.** Request hết hạn không tốn tiền nhưng cũng không có câu trả lời. Kiểm tra `request_counts` trước khi tính điểm để phát hiện lượt chạy thiếu.

### 4. Drift check hằng đêm

**Drift** (trôi chất lượng) là khi chất lượng giảm dần mà không ai đổi code: dữ liệu đầu vào thay đổi, người dùng hỏi kiểu mới. Bộ case cố định không bắt được điều này. Cách làm:

1. Lấy mẫu 1–5% traffic thật mỗi đêm.
2. Cho LLM judge chấm theo rubric. Không cần đáp án mong đợi, vì judge phán đoán từ đầu vào gốc (như ở [W4-L02](02-build-a-minimum-viable-eval.md)).
3. **Chỉ báo động** khi điểm đêm đó thấp hơn trung bình trượt (trailing average) quá **hai độ lệch chuẩn**. Báo động mọi lần dao động nhỏ sẽ khiến mọi người bỏ qua cảnh báo.
4. Mỗi lỗi judge phát hiện được viết thành một case mới có đáp án, thêm vào bộ đầy đủ. Bộ eval lớn dần theo đúng những gì production gặp.

## Ví dụ code

Chạy bộ đầy đủ qua Batch API và ghép kết quả theo `custom_id`.

```python
import anthropic
from anthropic.types.message_create_params import MessageCreateParamsNonStreaming
from anthropic.types.messages.batch_create_params import Request

client = anthropic.Anthropic()

MODELS = ["claude-haiku-5-5", "claude-sonnet-5-5", "claude-opus-5-5"]
CASES = [{"id": "r001", "prompt": "..."}, {"id": "r002", "prompt": "..."}]

batch = client.messages.batches.create(
    requests=[
        Request(
            custom_id=f"{case['id']}_{model}",  # duy nhất cho mỗi cặp case-model
            params=MessageCreateParamsNonStreaming(
                model=model,
                max_tokens=4096,  # đủ chỗ cho cả thinking lẫn câu trả lời
                messages=[{"role": "user", "content": case["prompt"]}],
            ),
        )
        for model in MODELS
        for case in CASES
    ]
)

# ... chờ đến khi processing_status == "ended", rồi:
batch = client.messages.batches.retrieve(batch.id)
print(batch.request_counts)  # kiểm tra errored / expired trước khi chấm

answers = {}
for result in client.messages.batches.results(batch.id):
    if result.result.type == "succeeded":
        msg = result.result.message
        # Kết quả về không theo thứ tự: luôn ghép bằng custom_id
        answers[result.custom_id] = next(b.text for b in msg.content if b.type == "text")
```

## Lưu ý

- Câu bẫy: "dùng Batch API cho smoke eval trên PR cho rẻ". Không hợp: batch có thể mất tới vài giờ, PR không chờ được.
- Câu bẫy: "đọc kết quả batch theo thứ tự đã gửi". Sai, phải ghép bằng `custom_id`.
- Trên Haiku 5.5, thinking token tính vào `max_tokens`. Đặt quá thấp có thể làm request dừng sau khối thinking mà chưa có chữ nào.
- Ngưỡng smoke eval (88%) thấp hơn ngưỡng chính (90%) vì mẫu chỉ 10 case: mỗi case chiếm 10 điểm phần trăm.
- File workflow GitHub Actions của bài giảng không hiển thị dạng văn bản. Cách viết workflow gọi Claude ở [W4-K07](../K-claude-code-in-action/07-github-actions-and-code-review.md).

## Tự kiểm tra

1. Check smoke eval fail nhưng PR vẫn merge được. Thiếu gì?
   - A. Batch API.
   - B. Branch protection rule đặt check này là bắt buộc.
   - C. LLM judge.
   - D. Thêm case.
2. Vì sao bộ đầy đủ nên chạy qua Batch API?
   - A. Batch trả kết quả ngay lập tức.
   - B. Không cần kết quả tức thì, và batch rẻ hơn 50%.
   - C. API thường không hỗ trợ nhiều model.
   - D. Batch tự chấm điểm.
3. Khi nào drift check nên báo động?
   - A. Mỗi khi điểm đêm nay thấp hơn đêm qua.
   - B. Khi điểm thấp hơn trung bình trượt quá hai độ lệch chuẩn.
   - C. Mỗi đêm, bất kể điểm.
   - D. Không bao giờ, chỉ xem tay.

<details>
<summary>Đáp án</summary>

1. B: không bắt buộc thì check đỏ chỉ là cảnh báo.
2. B: việc không gấp nên tận dụng giá giảm một nửa.
3. B: ngưỡng thống kê tránh báo động giả do dao động bình thường.

</details>

## Nguồn

- [Evals in production: CI, batch, and drift](https://academy.claude.com/courses/introduction-to-evals/evals-in-production)
- [Batch processing](https://platform.claude.com/docs/en/build-with-claude/batch-processing)
- [Define success criteria and build evaluations](https://platform.claude.com/docs/en/test-and-evaluate/develop-tests)

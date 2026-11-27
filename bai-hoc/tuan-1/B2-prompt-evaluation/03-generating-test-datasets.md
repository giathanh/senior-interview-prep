# W1-B2-03 · Tạo tập dữ liệu kiểm thử (Generating test datasets)

> **Khoá:** Building with the Claude API · **Bài gốc:** Generating test datasets ([link](https://academy.claude.com/courses/building-with-the-claude-api)) · **Đọc:** ~4 phút

## Bạn sẽ học được gì

- Thiết kế cấu trúc một ca kiểm thử rõ ràng cho **eval** (bộ đánh giá).
- Kết hợp dữ liệu thật, ca biên (edge case) và dữ liệu tổng hợp do Claude tạo ra để mở rộng tập kiểm thử nhanh.
- Dùng **structured outputs** (đầu ra có cấu trúc) trong Python SDK để sinh tập test case đúng định dạng JSON.

## Nội dung chính

### Cấu trúc của một ca kiểm thử

Một ca kiểm thử tốt cần tối thiểu hai phần: **đầu vào** (`input`, dữ liệu đưa vào **prompt** — nội dung gửi cho model) và **chuẩn đối chiếu** (đáp án chuẩn `expected` cho chấm bằng code, hoặc tiêu chí `rubric` cho **LLM judge** — model chấm điểm). Bạn nên gắn thêm nhãn phân loại (như `category`, `is_edge_case`) để khi chạy eval xong biết ngay hệ thống đang yếu ở nhóm nào.

### Kết hợp ba nguồn tạo dữ liệu

| Nguồn dữ liệu | Điểm mạnh | Hạn chế cần bù |
|---|---|---|
| **Dữ liệu production** (đã ẩn danh) | Sát phân phối người dùng thật nhất | Ít ca hiếm, cần lọc bỏ dữ liệu nhạy cảm (PII) |
| **Chuyên gia viết tay** | Độ chính xác cao, trúng ca nghiệp vụ khó | Tốn thời gian, khó tạo hàng trăm ca |
| **Dữ liệu tổng hợp (synthetic)** do Claude sinh | Mở rộng nhanh hàng trăm ca từ vài ví dụ hạt giống | Dễ lặp mẫu hoặc lệch thực tế nếu không rà soát |

Tài liệu chính thức khuyến nghị bắt đầu từ một bộ ví dụ hạt giống (seed examples) chất lượng cao, rồi nhờ chính Claude sinh thêm biến thể theo nhiều góc nhìn, giọng văn và độ khó khác nhau.

### Đừng bỏ sót ca biên (Edge cases)

Một tập dữ liệu chỉ toàn ca "đẹp" sẽ cho điểm eval cao giả tạo. Hãy chủ động bổ sung bốn nhóm ca biên:

- Dữ liệu thiếu, rỗng hoặc không liên quan tới tác vụ.
- Đầu vào quá dài hoặc chứa định dạng lạ.
- Yêu cầu kém rõ ràng, lạc đề hoặc có ý đồ **prompt injection** (chèn lệnh độc hại).
- Ca mơ hồ mà ngay cả con người cũng khó đồng thuận ngay.

## Ví dụ code

```python
from typing import List
import anthropic
from pydantic import BaseModel


class TestCase(BaseModel):
    user_input: str
    expected_intent: str
    is_edge_case: bool


class TestDataset(BaseModel):
    cases: List[TestCase]


client = anthropic.Anthropic()

# Dùng structured outputs để Claude sinh tập test case đúng cấu trúc JSON
response = client.messages.parse(
    model="claude-opus-5-5",
    max_tokens=2048,
    messages=[
        {
            "role": "user",
            "content": (
                "Tạo 6 ca kiểm thử cho hệ thống phân loại ticket hỗ trợ "
                "(các nhãn: billing, technical, account). "
                "Trong đó có 4 ca thường và 2 ca biên (câu mơ hồ hoặc thiếu thông tin)."
            ),
        }
    ],
    output_format=TestDataset,
)

if response.stop_reason == "end_turn":
    dataset = response.parsed_output
    print(f"Đã sinh {len(dataset.cases)} ca kiểm thử.")
```

## Lưu ý

- **Luôn rà soát mẫu dữ liệu tổng hợp:** Claude sinh rất nhanh nhưng đôi khi tạo ca trùng ý hoặc gán nhãn chuẩn sai; hãy kiểm tra thủ công một phần mẫu và loại bỏ ca trùng lặp trước khi chốt bộ eval.
- **Ẩn danh dữ liệu thật:** Khi trích log người dùng vào tập kiểm thử, bắt buộc xoá thông tin định danh cá nhân (PII) hoặc bí mật khách hàng.
- **Tránh dùng cùng một prompt sinh dữ liệu quá hẹp:** Nếu chỉ yêu cầu "tạo 100 ví dụ" trong một lệnh chung chung, dữ liệu dễ đơn điệu; hãy chia nhỏ theo nhóm tình huống và độ khó.

## Tự kiểm tra

1. Cách hiệu quả để mở rộng nhanh từ 15 ca mẫu ban đầu lên 200 ca kiểm thử là gì?
   - A. Nhân bản y nguyên 15 ca ban đầu lên nhiều lần.
   - B. Nhờ Claude sinh thêm ca tổng hợp đa dạng theo nhiều tình huống và ca biên, dùng structured outputs rồi rà soát lại.
   - C. Chỉ chạy eval trên đúng 5 ca để tiết kiệm thời gian.
   - D. Dùng ngẫu nhiên văn bản không liên quan tới sản phẩm.
2. Nhóm ca nào sau đây là ví dụ tiêu biểu của ca biên (edge case) cần có trong tập kiểm thử?
   - A. Câu hỏi mẫu giống hệt ví dụ đã đưa sẵn trong prompt.
   - B. Đầu vào rỗng, quá dài, lạc đề hoặc chứa thử nghiệm prompt injection.
   - C. Câu trả lời chuẩn của phiên bản prompt cũ.
   - D. Tên file lưu kết quả eval.
3. Vì sao không nên đưa nguyên trạng log người dùng thật vào tập eval mà chưa xử lý?
   - A. Vì Messages API không đọc được tiếng Việt trong log.
   - B. Vì log thật có thể chứa thông tin định danh cá nhân (PII) hoặc dữ liệu nhạy cảm cần ẩn danh.
   - C. Vì dữ liệu thật không hữu ích bằng dữ liệu tổng hợp.
   - D. Vì JSON không hỗ trợ chuỗi nhiều dòng.

<details>
<summary>Đáp án</summary>

1. B: Sinh dữ liệu tổng hợp có kiểm soát bằng structured outputs kèm bước rà soát giúp mở rộng độ phủ nhanh và đúng định dạng.
2. B: Ca biên kiểm tra khả năng ứng phó của prompt trước dữ liệu bất thường hoặc độc hại ngoài thực tế.
3. B: Dữ liệu thật phải được lọc và ẩn danh PII trước khi lưu vào kho kiểm thử để đảm bảo quyền riêng tư.

</details>

## Nguồn

- [Building with the Claude API · Generating test datasets](https://academy.claude.com/courses/building-with-the-claude-api)
- [Define success criteria and build evaluations](https://platform.claude.com/docs/en/test-and-evaluate/develop-tests)
- [Structured outputs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs)
- Viết dựa trên tài liệu chính thức, không xem được nội dung bài giảng.

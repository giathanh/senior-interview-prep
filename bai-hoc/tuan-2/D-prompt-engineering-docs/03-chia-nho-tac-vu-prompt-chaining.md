# W2-D03 · Chia nhỏ tác vụ bằng prompt chaining

> **Khoá:** Prompt engineering (tài liệu chính thức) · **Bài gốc:** Chain complex prompts ([link](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices#chain-complex-prompts)) · **Đọc:** ~5 phút

## Bạn sẽ học được gì

- Giải thích prompt chaining (nối chuỗi prompt) và lợi ích của nó so với một prompt lớn.
- Quyết định khi nào nên chain, khi nào để thinking của model tự xử lý nhiều bước.
- Dựng chuỗi tự sửa lỗi (self-correction): viết nháp → review theo tiêu chí → sửa.
- Thêm cổng kiểm tra bằng code giữa các bước.

## Nội dung chính

### Prompt chaining là gì

Prompt chaining là chia một tác vụ thành nhiều lời gọi API nối tiếp. Đầu ra của bước trước là đầu vào của bước sau. Mỗi bước chỉ làm một việc nên prompt ngắn, rõ, ít lỗi hơn.

Ví dụ: lập dàn ý → kiểm tra dàn ý đủ mục bắt buộc → viết bài. Dàn ý thiếu mục thì chuỗi dừng sớm, không tốn token viết cả bài sai hướng.

### Vì sao chain

- **Xem được kết quả trung gian.** Mỗi bước là một request riêng, nên bạn ghi log, chấm eval hoặc rẽ nhánh tại bất kỳ điểm nào.
- **Cổng kiểm tra (gate).** Giữa hai bước, code của bạn kiểm tra đầu ra (đủ trường, đúng định dạng, qua luật nghiệp vụ). Không qua thì dừng hoặc thử lại.
- **Nhất quán hơn.** Mỗi prompt lo một tác vụ con giúp giảm sai lệch khi chạy ở quy mô lớn.
- **Dễ sửa lỗi.** Eval từng bước chỉ ra bước nào hỏng.

Cái giá phải trả là **độ trễ và số lời gọi**. Bài *Building effective agents* tóm gọn: chaining đổi độ trễ lấy độ chính xác, vì mỗi lời gọi là một việc dễ hơn.

### Khi nào nên, khi nào không

Tài liệu hiện hành lưu ý: nhờ adaptive thinking (suy nghĩ thích ứng) và subagent, Claude đã tự xử lý phần lớn suy luận nhiều bước trong một request. Vì vậy:

| Tình huống | Chain? |
|---|---|
| Cần kiểm tra hoặc lưu kết quả trung gian (audit, eval từng bước) | Có |
| Cần ép một pipeline cố định, các bước biết trước | Có |
| Bước giữa cần code thật can thiệp (gọi hệ thống khác, duyệt tay) | Có |
| Bài toán chỉ cần suy luận sâu, không cần nhìn bước giữa | Không, để thinking và `effort` lo |
| Các bước phụ thuộc nhau theo cách không đoán trước được | Không, dùng agent với tool |

### Chuỗi tự sửa lỗi

Mẫu chaining phổ biến nhất theo tài liệu là **self-correction**:

1. **Viết nháp** theo yêu cầu.
2. **Review**: một lời gọi khác chấm bản nháp theo danh sách tiêu chí, trả về kết quả có cấu trúc.
3. **Sửa**: nếu review chỉ ra lỗi, gửi bản nháp kèm nhận xét để viết lại.

Hai mẹo khi truyền dữ liệu giữa các bước:

- Bọc đầu ra bước trước trong thẻ XML, ví dụ `<draft>`, `<review>`, để bước sau phân biệt dữ liệu với chỉ dẫn.
- Với bước mà code cần đọc (như review), dùng structured outputs (đầu ra có cấu trúc). Cổng kiểm tra đọc một trường boolean thay vì đoán ý văn bản tự do.

## Ví dụ code

```python
from typing import List

import anthropic
from pydantic import BaseModel

client = anthropic.Anthropic()
MODEL = "claude-opus-5-5"
CRITERIA = "1) Dưới 120 từ. 2) Có một lời kêu gọi hành động. 3) Không hứa giảm giá."


class Review(BaseModel):
    passed: bool
    problems: List[str]


def text_of(resp):
    # Chỉ lấy khối text, bỏ qua khối thinking nếu có
    return "".join(b.text for b in resp.content if b.type == "text")


def draft(brief):
    resp = client.messages.create(
        model=MODEL,
        max_tokens=2048,
        messages=[{"role": "user", "content": f"Viết email giới thiệu sản phẩm.\n<brief>{brief}</brief>"}],
    )
    return text_of(resp)


def review(email):
    # Bước review trả về JSON theo schema để code làm "cổng" kiểm tra
    resp = client.messages.parse(
        model=MODEL,
        max_tokens=2048,
        output_format=Review,
        messages=[{
            "role": "user",
            "content": f"Chấm email theo tiêu chí:\n<criteria>{CRITERIA}</criteria>\n<draft>{email}</draft>",
        }],
    )
    return resp.parsed_output


def refine(email, problems):
    resp = client.messages.create(
        model=MODEL,
        max_tokens=2048,
        messages=[{
            "role": "user",
            "content": f"Sửa email để khắc phục các lỗi.\n<draft>{email}</draft>\n<review>{problems}</review>",
        }],
    )
    return text_of(resp)


def run_chain(brief, max_rounds=2):
    email = draft(brief)
    for _ in range(max_rounds):
        result = review(email)
        if result.passed:  # cổng: qua thì dừng
            return email
        email = refine(email, result.problems)
    return email  # hết số vòng: trả bản cuối, nên ghi log để người duyệt
```

## Lưu ý

- Giới hạn số vòng review–sửa để không chạy mãi.
- Tiêu chí review phải cụ thể, đo được.
- Đừng chain chỉ để "bắt model suy nghĩ từng bước". Trên `claude-opus-5-5` thinking luôn bật. Muốn suy luận sâu hơn thì tăng `output_config.effort`.
- Prompt chaining là một workflow (quy trình định sẵn): code quyết định thứ tự bước. Các mẫu khác như routing hay parallelization thuộc phần agent ở tuần 3.

## Tự kiểm tra

1. Lợi ích chính của prompt chaining so với một prompt lớn là gì?
   - A. Luôn rẻ hơn
   - B. Xem, chấm và rẽ nhánh được ở từng bước trung gian
   - C. Không cần viết prompt cẩn thận
   - D. Giảm độ trễ
2. Theo tài liệu hiện hành, trường hợp nào **ít** cần chain nhất trên model mới?
   - A. Cần lưu từng bước để audit
   - B. Pipeline cố định có duyệt tay ở giữa
   - C. Một bài toán chỉ cần suy luận sâu, không cần xem bước giữa
   - D. Cần cổng kiểm tra định dạng giữa hai bước
3. Trong chuỗi self-correction, vì sao nên cho bước review trả về structured outputs?
   - A. Để model viết dài hơn
   - B. Để code đọc kết quả đạt/không đạt chắc chắn và quyết định bước tiếp
   - C. Vì `messages.create` không trả về text
   - D. Để bỏ được bước sửa

<details>
<summary>Đáp án</summary>

1. B: Mỗi bước là request riêng nên log, eval, rẽ nhánh được.
2. C: Adaptive thinking và `effort` đã xử lý suy luận nhiều bước bên trong một request.
3. B: Cổng kiểm tra cần một trường máy đọc được, không phải văn bản tự do.

</details>

## Nguồn

- [Prompting best practices: Chain complex prompts](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices#chain-complex-prompts)
- [Increase output consistency: Chain prompts for complex tasks](https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/increase-consistency)
- [Building effective agents: Prompt chaining](https://www.anthropic.com/engineering/building-effective-agents)
- [Structured outputs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs)
- Nhóm D không có bài giảng trên Claude Academy. Bài viết dựa trên tài liệu chính thức.

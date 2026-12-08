# W2-D05 · Giảm bịa thông tin và tăng tính nhất quán

> **Khoá:** Prompt engineering (tài liệu chính thức) · **Bài gốc:** Reduce hallucinations; Increase output consistency ([link](https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-hallucinations)) · **Đọc:** ~5 phút

## Bạn sẽ học được gì

- Áp dụng ba kỹ thuật cơ bản để giảm bịa thông tin: cho phép nói "không biết", trích dẫn trực tiếp, kiểm chứng từng nhận định.
- Biết các kỹ thuật nâng cao: đọc thinking tóm tắt, so sánh nhiều lần chạy (best-of-N), giới hạn nguồn kiến thức.
- Chọn đúng công cụ để đầu ra nhất quán: structured outputs, ví dụ mẫu, retrieval, chia nhỏ tác vụ.
- Nhận ra các cách cũ không còn dùng được: prefill và `temperature`.

## Nội dung chính

### Ba kỹ thuật cơ bản chống bịa thông tin

Bịa thông tin (hallucination) là khi model đưa ra nội dung sai nhưng trình bày như thật. Ba bước cơ bản:

1. **Cho phép nói "không biết".** Ghi rõ: nếu thiếu thông tin, trả lời "Không đủ thông tin để đánh giá". Theo tài liệu, riêng việc này đã giảm mạnh thông tin sai.
2. **Trích dẫn trực tiếp làm nền.** Với tài liệu trên 20k token, yêu cầu Claude chép nguyên văn đoạn liên quan trước, rồi chỉ phân tích dựa trên các đoạn đó (xem [W2-D04](04-lam-viec-voi-context-dai.md)).
3. **Kiểm chứng bằng trích dẫn.** Viết xong, yêu cầu Claude tìm câu trích hỗ trợ cho từng nhận định. Nhận định không có trích dẫn thì rút lại.

### Kỹ thuật nâng cao

| Kỹ thuật | Cách làm |
|---|---|
| Đọc suy luận | Bật `thinking: {"type": "adaptive", "display": "summarized"}`, đọc tóm tắt thinking để tìm giả định lỗi |
| Best-of-N | Chạy một prompt nhiều lần và so sánh; mâu thuẫn là dấu hiệu bịa |
| Tinh chỉnh lặp | Đưa đầu ra vào prompt sau để kiểm tra lại |
| Giới hạn nguồn | Chỉ dẫn rõ: chỉ dùng tài liệu được cung cấp, không dùng kiến thức chung |

Với agent viết code: không suy đoán về code chưa mở, phải đọc file trước khi trả lời.

Các kỹ thuật này giảm nhưng **không loại bỏ hoàn toàn** bịa thông tin. Quyết định rủi ro cao vẫn cần người kiểm tra.

### Tăng tính nhất quán

Nhất quán nghĩa là đầu vào tương tự cho đầu ra tương tự, đúng một định dạng. Thứ tự ưu tiên:

- **Cần JSON đúng schema tuyệt đối:** dùng structured outputs (đầu ra có cấu trúc), không dùng kỹ thuật prompt. Bài toán phân loại thì dùng `enum` liệt kê nhãn hợp lệ.
- **Mô tả định dạng chính xác:** liệt kê đủ các khoá, kiểu giá trị, hoặc đưa khuôn mẫu XML.
- **Ràng buộc bằng ví dụ:** một ví dụ đầu ra mẫu hiệu quả hơn mô tả trừu tượng.
- **Retrieval:** chatbot hay knowledge base lấy câu trả lời từ một tập thông tin cố định qua RAG (truy xuất rồi sinh).
- **Chia nhỏ tác vụ:** mỗi prompt một tác vụ con, xem [W2-D03](03-chia-nho-tac-vu-prompt-chaining.md).
- **Giữ vai:** đặt vai trò trong system prompt và liệt kê tình huống dự kiến, xem [W2-D02](02-system-prompt-va-vai-tro.md).

## Ví dụ code

```python
from collections import Counter
from typing import Literal

import anthropic
from pydantic import BaseModel

client = anthropic.Anthropic()

SYSTEM = (
    "Bạn phân loại phản hồi khách hàng. Chỉ dựa vào nội dung phản hồi. "
    "Nếu phản hồi không đủ thông tin để xác định, chọn nhãn 'unknown' thay vì đoán."
)


class Label(BaseModel):
    # Literal tạo enum trong JSON schema: model chỉ chọn được nhãn hợp lệ
    category: Literal["billing", "bug", "feature_request", "unknown"]
    evidence: str  # câu trích nguyên văn làm căn cứ


def classify(feedback):
    resp = client.messages.parse(
        model="claude-opus-5-5",
        max_tokens=1024,
        system=SYSTEM,
        output_format=Label,
        messages=[{"role": "user", "content": f"<feedback>{feedback}</feedback>"}],
    )
    return resp.parsed_output


def best_of_n(feedback, n=3):
    # Chạy nhiều lần: kết quả bất đồng là tín hiệu cần người xem lại
    labels = [classify(feedback).category for _ in range(n)]
    top, votes = Counter(labels).most_common(1)[0]
    return {"label": top, "agreed": votes == n, "all": labels}
```

## Lưu ý

- **Prefill** (điền sẵn đầu lượt `assistant`) trả lỗi 400 trên model mới. Các ví dụ cũ dùng prefill để ép định dạng nay chuyển sang structured outputs hoặc chỉ dẫn trong system prompt.
- `temperature`, `top_p`, `top_k` trả lỗi 400 trên model mới, nên không thể "hạ temperature cho ổn định".
- Trên `claude-opus-5-5`, đừng yêu cầu model viết lại suy luận nội bộ vào câu trả lời; yêu cầu đó có thể bị từ chối với loại `reasoning_extraction`. Đọc thinking tóm tắt thay thế.
- Citations không dùng chung được với structured outputs.

## Tự kiểm tra

1. Thay đổi nhỏ nào được tài liệu nêu là có thể giảm mạnh thông tin sai?
   - A. Tăng `max_tokens`
   - B. Cho phép Claude trả lời rằng không đủ thông tin
   - C. Viết prompt bằng chữ in hoa
   - D. Bỏ system prompt
2. Bạn cần mọi phản hồi là JSON đúng schema với nhãn thuộc một danh sách cố định. Cách nào đúng trên `claude-opus-5-5`?
   - A. Prefill lượt `assistant` bằng `{`
   - B. Đặt `temperature=0`
   - C. Structured outputs với trường `enum` liệt kê nhãn hợp lệ
   - D. Thêm câu "chỉ trả về JSON" và hy vọng
3. Chạy cùng một câu hỏi 3 lần cho ra 3 con số doanh thu khác nhau. Điều này gợi ý gì?
   - A. Model đang hoạt động bình thường, chọn số lớn nhất
   - B. Có dấu hiệu bịa thông tin, cần kiểm tra nguồn
   - C. Cần tăng `effort` lên `max` rồi tin kết quả
   - D. Lỗi mạng

<details>
<summary>Đáp án</summary>

1. B: Cho phép thừa nhận không chắc chắn giúp model không phải bịa để trả lời.
2. C: Structured outputs đảm bảo đúng schema. Prefill và `temperature` đều trả lỗi 400 trên model mới.
3. B: Đây chính là ý tưởng của best-of-N: kết quả không nhất quán là dấu hiệu bịa.

</details>

## Nguồn

- [Reduce hallucinations](https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-hallucinations)
- [Increase output consistency](https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/increase-consistency)
- [Prompting best practices: Minimizing hallucinations in agentic coding](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices#minimizing-hallucinations-in-agentic-coding)
- Nhóm D không có bài giảng trên Claude Academy. Bài viết dựa trên tài liệu chính thức.

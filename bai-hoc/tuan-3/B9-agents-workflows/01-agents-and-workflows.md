# W3-B9-01 · Agent và workflow (Agents and workflows)

> **Khoá:** Building with the Claude API · **Bài gốc:** Agents and workflows ([link](https://academy.claude.com/courses/building-with-the-claude-api/agents-and-workflows)) · **Đọc:** ~6 phút

## Bạn sẽ học được gì

- Phân biệt workflow (quy trình định sẵn) và agent theo câu hỏi "ai quyết định các bước".
- Biết dấu hiệu nên chọn workflow và dấu hiệu nên chọn agent.
- Hiểu mẫu evaluator-optimizer (tạo rồi chấm, lặp đến khi đạt) qua ví dụ ảnh sang file CAD.

## Nội dung chính

### Khi một request là không đủ

Nhiều tác vụ không làm xong trong một lần gọi Claude: phải tạo, kiểm tra, sửa, gọi công cụ ngoài. Có hai cách tổ chức nhiều lần gọi:

| | Workflow | Agent |
|---|---|---|
| Ai quyết định các bước | Code của bạn, viết sẵn | Claude, trong lúc chạy |
| Đầu vào | Mục tiêu và dữ liệu đã biết trước | Mục tiêu và một bộ tool |
| Hợp khi | Bạn hình dung được chính xác các bước | Bạn không biết trước người dùng sẽ yêu cầu gì |

Thực ra bạn đã viết agent ở tuần 2: vòng lặp gọi Claude, chạy tool, gửi kết quả, lặp đến khi Claude dừng ([W2-B4-08](../../tuan-2/B4-tool-use/08-implementing-multiple-turns.md)). Claude tự chọn tool nào, gọi bao nhiêu lần.

Một dấu hiệu khác để chọn workflow: **giao diện ứng dụng giới hạn người dùng vào một tác vụ cố định**. Nếu người dùng chỉ có một nút "tải ảnh lên", bạn biết chắc ứng dụng sẽ làm gì với ảnh đó.

### Ví dụ: từ ảnh chi tiết kim loại sang file CAD

Ứng dụng web nhận ảnh chụp một chi tiết kim loại và trả về file STEP (định dạng mô hình 3D dùng trong CAD). Các bước biết trước:

1. Claude mô tả chi tiết trong ảnh: hình dạng, kích thước tương đối, lỗ, rãnh.
2. Claude viết code CadQuery (thư viện Python dựng mô hình 3D) từ mô tả đó.
3. Code của bạn chạy CadQuery và render mô hình thành ảnh.
4. Claude so ảnh render với ảnh gốc. Nếu lệch, Claude nêu lỗi và quay lại bước 2 để sửa.

Bước 3 không cần model: workflow có thể xen kẽ code thường giữa các lần gọi Claude.

### Mẫu evaluator-optimizer

Bước 2 đến 4 là một mẫu có tên: **evaluator-optimizer**.

- **Producer** (bên tạo) nhận đầu vào và tạo ra sản phẩm.
- **Grader** (bên chấm, evaluator) đánh giá sản phẩm theo tiêu chí rõ ràng.
- Nếu chưa đạt, grader gửi **nhận xét** về producer để làm lại. Nếu đạt, sản phẩm thành đầu ra.

Mẫu này hợp khi có tiêu chí đánh giá rõ và việc sửa theo nhận xét thực sự cải thiện kết quả. Luôn đặt **giới hạn số vòng**, vì grader có thể không bao giờ hài lòng.

Grader nên trả kết quả có cấu trúc (đạt hay không, nhận xét gì) để code đọc được. Dùng structured outputs (đầu ra có cấu trúc) thay vì đoán từ văn bản tự do.

### Đặt tên mẫu chỉ là bước đầu

Bài giảng nhắc: nhận ra "đây là evaluator-optimizer" không tự làm ra ứng dụng. Tên mẫu giúp bạn trao đổi với đồng đội và nhớ các bẫy đã biết; phần việc thật vẫn là viết prompt, code và eval cho từng bước. Các bài sau giới thiệu thêm ba mẫu workflow: parallelization, chaining, routing.

## Ví dụ code

Vòng evaluator-optimizer tối giản: producer viết, grader chấm bằng structured outputs, tối đa 3 vòng.

```python
import json

import anthropic

client = anthropic.Anthropic()
MODEL = "claude-opus-5-5"

GRADE_SCHEMA = {
    "type": "object",
    "properties": {
        "passed": {"type": "boolean"},
        "feedback": {"type": "string"},
    },
    "required": ["passed", "feedback"],
    "additionalProperties": False,
}


def produce(task: str, feedback: str | None) -> str:
    prompt = task if feedback is None else f"{task}\n\nSửa theo nhận xét sau:\n{feedback}"
    msg = client.messages.create(
        model=MODEL, max_tokens=2048, messages=[{"role": "user", "content": prompt}]
    )
    return "".join(b.text for b in msg.content if b.type == "text")


def grade(task: str, draft: str, criteria: str) -> dict:
    msg = client.messages.create(
        model=MODEL,
        max_tokens=1024,
        messages=[{
            "role": "user",
            "content": f"<task>{task}</task>\n<draft>{draft}</draft>\n"
                       f"Chấm bản nháp theo tiêu chí: {criteria}",
        }],
        # Ép grader trả JSON đúng schema để code đọc được
        output_config={"format": {"type": "json_schema", "schema": GRADE_SCHEMA}},
    )
    text = "".join(b.text for b in msg.content if b.type == "text")
    return json.loads(text)


def evaluator_optimizer(task: str, criteria: str, max_rounds: int = 3) -> str:
    feedback = None
    draft = ""
    for _ in range(max_rounds):  # luôn có giới hạn số vòng
        draft = produce(task, feedback)
        result = grade(task, draft, criteria)
        if result["passed"]:
            break
        feedback = result["feedback"]
    return draft
```

## Lưu ý

- Câu bẫy: "agent luôn tốt hơn workflow vì linh hoạt hơn". Sai: bài giảng khuyên dùng workflow bất cứ khi nào được (xem [W3-B9-07](07-workflows-vs-agents.md)).
- Evaluator-optimizer không có giới hạn vòng có thể chạy mãi và tốn chi phí.
- Grader là một lần gọi model, nên cũng có thể chấm sai. Kiểm tra grader bằng eval riêng trước khi tin nó.

## Tự kiểm tra

1. Điểm khác biệt cốt lõi giữa workflow và agent là gì?
   - A. Workflow không dùng Claude.
   - B. Ở workflow, code quyết định các bước; ở agent, Claude tự quyết định các bước và cách dùng tool.
   - C. Agent không dùng tool.
   - D. Workflow chỉ chạy được một bước.
2. Ứng dụng chỉ có một nút "tải ảnh lên để tạo file CAD". Nên chọn gì?
   - A. Agent, vì cần linh hoạt.
   - B. Workflow, vì tác vụ cố định và các bước biết trước.
   - C. Không cần Claude.
   - D. Routing tới sáu agent khác nhau.
3. Trong evaluator-optimizer, vai trò của grader là gì?
   - A. Tạo sản phẩm đầu tiên.
   - B. Chấm sản phẩm theo tiêu chí và gửi nhận xét để làm lại nếu chưa đạt.
   - C. Chia tác vụ thành nhiều phần song song.
   - D. Chọn model phù hợp.

<details>
<summary>Đáp án</summary>

1. B: câu hỏi phân loại là ai quyết định các bước.
2. B: giao diện giới hạn tác vụ, các bước biết trước, nên workflow hợp.
3. B: grader đánh giá và đưa phản hồi cho producer.

</details>

## Nguồn

- [Agents and workflows](https://academy.claude.com/courses/building-with-the-claude-api/agents-and-workflows)
- [Building effective agents](https://www.anthropic.com/research/building-effective-agents)
- [Structured outputs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs)

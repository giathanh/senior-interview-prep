# W3-G01 · Xây agent hiệu quả (Building effective agents)

> **Khoá:** Bài viết Anthropic (Erik S., Barry Zhang, 12/2024) · **Bài gốc:** Building effective agents ([link](https://www.anthropic.com/research/building-effective-agents)) · **Đọc:** ~7 phút

## Bạn sẽ học được gì

- Phân biệt **workflow** và **agent** theo định nghĩa của Anthropic.
- Nắm khối nền augmented LLM và năm mẫu workflow, biết khi nào dùng mẫu nào.
- Thuộc ba nguyên tắc xây agent và cách thiết kế tool (ACI).

## Nội dung chính

### Workflow và agent

Anthropic gọi chung là **hệ thống agentic**, chia hai loại:

- **Workflow**: LLM và tool được điều phối qua **đường đi định sẵn trong code**.
- **Agent**: LLM **tự điều khiển** quy trình và việc dùng tool của mình.

Lời khuyên đầu tiên: tìm giải pháp **đơn giản nhất**. Nhiều ứng dụng chỉ cần một lần gọi LLM có retrieval và ví dụ tốt; hệ thống agentic đổi độ trễ và chi phí lấy chất lượng. Framework che mất prompt thật và khó debug, nên hãy **gọi API trực tiếp trước**.

### Khối nền: augmented LLM

Mọi hệ thống agentic xây trên một LLM được tăng cường bằng **retrieval, tool và bộ nhớ**. MCP (module [W3-B7](../B7-mcp/)) là một cách cung cấp các khả năng đó.

### Năm mẫu workflow

| Mẫu | Cách làm | Dùng khi | Bài |
|---|---|---|---|
| **Prompt chaining** (nối chuỗi) | Các bước nối tiếp, có "cổng" (gate) kiểm tra bằng code | Việc tách được thành bước cố định | [W3-B9-03](../B9-agents-workflows/03-chaining-workflows.md) |
| **Routing** (định tuyến) | Phân loại rồi chuyển tới nhánh chuyên biệt | Có nhóm yêu cầu rõ, phân loại chính xác được | [W3-B9-04](../B9-agents-workflows/04-routing-workflows.md) |
| **Parallelization** (song song hoá) | *Sectioning*: việc độc lập chạy song song. *Voting*: chạy cùng việc nhiều lần | Cần tốc độ hoặc nhiều góc nhìn | [W3-B9-02](../B9-agents-workflows/02-parallelization-workflows.md) |
| **Orchestrator-workers** (điều phối và thợ) | LLM trung tâm tự chia việc, giao thợ, rồi tổng hợp | Không đoán trước được việc con | Ví dụ code bên dưới |
| **Evaluator-optimizer** (đánh giá và tối ưu) | Một LLM tạo, một LLM chấm và góp ý, lặp lại | Có tiêu chí rõ, lặp lại cải thiện được | [W3-B9-01](../B9-agents-workflows/01-agents-and-workflows.md) |

Ví dụ routing trong bài: câu dễ tới mô hình rẻ (nay là `claude-haiku-5-5`), câu khó tới mô hình mạnh (`claude-opus-5-5`).

### Agent

Agent thường chỉ là **LLM dùng tool dựa trên phản hồi môi trường, trong một vòng lặp**. Ở mỗi bước, nó cần "sự thật" từ môi trường (kết quả tool, kết quả chạy code), đúng tinh thần [W3-B9-06](../B9-agents-workflows/06-environment-inspection.md), và nên có điều kiện dừng như số vòng tối đa. Dùng agent cho bài toán mở, không đoán được số bước; đổi lại chi phí cao và lỗi tích luỹ, nên cần thử trong sandbox. Hai lĩnh vực hiệu quả: **chăm sóc khách hàng** và **agent lập trình** (kiểm chứng bằng test, nhưng người vẫn cần review).

### Ba nguyên tắc

1. Giữ thiết kế agent **đơn giản**.
2. **Minh bạch**: hiển thị rõ các bước lập kế hoạch của agent.
3. Thiết kế kỹ **ACI** (agent-computer interface): viết tài liệu tool chu đáo và kiểm thử tool.

### Prompt engineering cho tool

- Chọn định dạng dễ cho mô hình: code trong markdown dễ hơn trong JSON (phải escape); ghi lại cả file có thể dễ hơn viết diff.
- Viết mô tả tool như docstring cho lập trình viên mới: ví dụ, trường hợp biên, ranh giới với tool khác.
- **Poka-yoke** (chống sai): sửa tham số để khó dùng sai. Với agent SWE-bench, mô hình hay sai đường dẫn tương đối; bắt tool chỉ nhận đường dẫn tuyệt đối là hết lỗi.

## Ví dụ code

Mẫu orchestrator-workers: lập việc con bằng structured outputs, chạy thợ song song, rồi tổng hợp.

```python
import asyncio
import json

import anthropic

client = anthropic.AsyncAnthropic()
MODEL = "claude-opus-5-5"

PLAN_SCHEMA = {
    "type": "object",
    "properties": {
        "subtasks": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "title": {"type": "string"},
                    "instructions": {"type": "string"},
                },
                "required": ["title", "instructions"],
                "additionalProperties": False,
            },
        }
    },
    "required": ["subtasks"],
    "additionalProperties": False,
}


def text_of(msg) -> str:
    # Opus 5.5 luôn có thinking: lọc khối text thay vì lấy content[0]
    return "".join(b.text for b in msg.content if b.type == "text")


async def ask(prompt: str, **kwargs) -> str:
    msg = await client.messages.create(
        model=MODEL, max_tokens=4096,
        messages=[{"role": "user", "content": prompt}], **kwargs,
    )
    return text_of(msg)


async def orchestrate(task: str) -> str:
    plan_json = await ask(
        f"Chia nhiệm vụ sau thành 2-5 việc con độc lập:\n<task>{task}</task>",
        output_config={"format": {"type": "json_schema", "schema": PLAN_SCHEMA}},
    )
    subtasks = json.loads(plan_json)["subtasks"]

    results = await asyncio.gather(*[
        ask(f"Nhiệm vụ chung: {task}\nPhần của bạn: {s['title']}\n{s['instructions']}")
        for s in subtasks
    ])

    parts = "\n\n".join(f"<part title=\"{s['title']}\">\n{r}\n</part>"
                        for s, r in zip(subtasks, results))
    return await ask(f"Tổng hợp các phần sau thành một câu trả lời cho: {task}\n\n{parts}")


if __name__ == "__main__":
    print(asyncio.run(orchestrate("Viết hướng dẫn chuyển một API REST sang GraphQL")))
```

## Lưu ý

- Câu bẫy phỏng vấn: "orchestrator-workers chỉ là parallelization". Khác biệt nằm ở chỗ việc con **do LLM quyết định lúc chạy**, không định sẵn trong code.
- Bài viết từ 12/2024: tên mô hình và framework đã đổi, nguyên tắc thì không.
- Khi phỏng vấn, nhắc: bắt đầu đơn giản, đo bằng eval, chỉ thêm độ phức tạp khi **chứng minh được** là tốt hơn.

## Tự kiểm tra

1. Theo Anthropic, điểm khác cốt lõi giữa workflow và agent là gì?
   - A. Workflow không dùng tool.
   - B. Workflow đi theo đường định sẵn trong code; agent tự điều khiển quy trình và việc dùng tool.
   - C. Agent luôn dùng nhiều mô hình.
   - D. Workflow chỉ gọi LLM một lần.
2. Mẫu nào phù hợp khi không đoán trước được cần sửa bao nhiêu file?
   - A. Prompt chaining.
   - B. Routing.
   - C. Orchestrator-workers.
   - D. Voting.
3. "Poka-yoke" cho tool nghĩa là gì?
   - A. Thêm thật nhiều tool.
   - B. Thiết kế tham số sao cho khó dùng sai, như bắt dùng đường dẫn tuyệt đối.
   - C. Ẩn mô tả tool khỏi mô hình.
   - D. Cho mô hình tự viết tool.

<details>
<summary>Đáp án</summary>

1. B: định nghĩa trong bài viết.
2. C: bộ điều phối quyết định việc con lúc chạy.
3. B: như ví dụ đường dẫn tuyệt đối.

</details>

## Nguồn

- [Building effective agents](https://www.anthropic.com/research/building-effective-agents)
- [Structured outputs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs)

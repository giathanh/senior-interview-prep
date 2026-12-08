# W3-B9-05 · Agent và cách chọn tool (Agents and tools)

> **Khoá:** Building with the Claude API · **Bài gốc:** Agents and tools ([link](https://academy.claude.com/courses/building-with-the-claude-api/agents-and-tools)) · **Đọc:** ~6 phút

## Bạn sẽ học được gì

- Mô tả agent: nhận mục tiêu và bộ tool, tự lên kế hoạch kết hợp tool.
- Hiểu nguyên tắc thiết kế quan trọng nhất: tool **tổng quát, ghép được với nhau** tốt hơn tool hẹp, chuyên biệt.
- Viết một agent nhỏ với ba tool ngày giờ và vòng lặp agent.

## Nội dung chính

### Agent là gì, nhìn từ phía code

Với workflow, bạn viết sẵn các bước. Với agent, bạn chỉ đưa cho Claude **một mục tiêu và một bộ tool**; Claude tự quyết định gọi tool nào, theo thứ tự nào, bao nhiêu lần, và khi nào hỏi lại người dùng. Phần code của bạn chỉ là vòng lặp agent (agent loop): gọi Claude, chạy tool được yêu cầu, gửi kết quả, lặp đến khi Claude trả lời xong.

Cái giá của sự linh hoạt: độ tin cậy và chi phí khó đoán hơn. Bài [W3-B9-07](07-workflows-vs-agents.md) so sánh chi tiết.

### Ví dụ: ba tool ngày giờ

Cho Claude ba tool:

| Tool | Việc làm |
|---|---|
| `get_current_datetime` | Trả ngày giờ hiện tại |
| `add_duration_to_datetime` | Cộng một khoảng thời gian vào một mốc |
| `set_reminder` | Đặt lời nhắc vào một thời điểm |

Không tool nào tên là "trả lời câu hỏi về thứ trong tuần". Nhưng Claude tự ghép:

- "11 ngày nữa là thứ mấy?" → gọi `get_current_datetime`, rồi `add_duration_to_datetime` với 11 ngày, rồi đọc thứ trong kết quả.
- "Nhắc tôi kiểm tra bảo hành 90 ngày trước khi hết hạn" → Claude nhận ra thiếu ngày mua hàng nên **hỏi lại người dùng**, sau đó cộng ngày và gọi `set_reminder`.

Ba tool nhỏ, tổng quát giải được nhiều loại câu hỏi bạn chưa từng nghĩ tới.

### Tool tổng quát thắng tool chuyên biệt

Claude Code là ví dụ rõ nhất. Bộ tool của nó rất chung: chạy lệnh shell (`bash`), đọc, ghi, sửa file, tìm file theo mẫu (`glob`), tìm nội dung (`grep`). Không có tool "refactor code" hay "cài thư viện". Vậy mà Claude Code làm được cả hai, vì Claude tự ghép các tool chung lại.

Tạo tool hẹp cho từng tình huống là tự viết workflow và mất sức mạnh của agent. Hãy cung cấp tool **hơi trừu tượng, ghép được**.

Ví dụ agent làm video mạng xã hội của bài giảng có bộ tool:

- `bash`: chạy FFmpeg để cắt ghép video, lồng tiếng, chèn phụ đề.
- `generate_image`: tạo ảnh.
- `text_to_speech`: chuyển kịch bản thành giọng đọc.
- `post_media`: đăng lên mạng xã hội.

Agent có thể tự tạo một ảnh mẫu, hỏi người dùng có ưng không, rồi mới làm tiếp, dù không ai viết sẵn bước đó.

### Mô tả tool vẫn là chìa khoá

Tool tổng quát chỉ hữu ích khi Claude hiểu cách dùng: tên, mô tả, định dạng tham số phải rõ. Bài [W3-G01](../G-building-effective-agents/01-building-effective-agents.md) gọi đây là thiết kế **ACI** (agent-computer interface).

## Ví dụ code

Agent ngày giờ với vòng lặp agent. Dùng `strict: true` để Claude luôn gửi tham số đúng schema.

```python
from datetime import datetime, timedelta

import anthropic

client = anthropic.Anthropic()
MODEL = "claude-opus-5-5"


def tool(name: str, description: str, properties: dict) -> dict:
    return {
        "name": name,
        "description": description,
        "strict": True,
        "input_schema": {
            "type": "object",
            "properties": properties,
            "required": list(properties),
            "additionalProperties": False,
        },
    }


TOOLS = [
    tool("get_current_datetime", "Trả ngày giờ hiện tại dạng ISO 8601, kèm thứ trong tuần.", {}),
    tool(
        "add_duration_to_datetime",
        "Cộng một khoảng thời gian vào một mốc ISO 8601. Trả mốc mới kèm thứ trong tuần.",
        {
            "datetime_iso": {"type": "string", "description": "Mốc ban đầu, ISO 8601"},
            "days": {"type": "integer", "description": "Số ngày cần cộng, âm để trừ"},
        },
    ),
    tool(
        "set_reminder",
        "Đặt lời nhắc vào một thời điểm ISO 8601.",
        {
            "datetime_iso": {"type": "string", "description": "Thời điểm nhắc, ISO 8601"},
            "content": {"type": "string", "description": "Nội dung lời nhắc"},
        },
    ),
]


def run_tool(name: str, args: dict) -> str:
    if name == "get_current_datetime":
        now = datetime.now()
        return f"{now.isoformat(timespec='minutes')} ({now:%A})"
    if name == "add_duration_to_datetime":
        new = datetime.fromisoformat(args["datetime_iso"]) + timedelta(days=args["days"])
        return f"{new.isoformat(timespec='minutes')} ({new:%A})"
    if name == "set_reminder":
        return f"Đã đặt nhắc lúc {args['datetime_iso']}: {args['content']}"
    raise ValueError(f"Tool không tồn tại: {name}")


def run_agent(goal: str, max_turns: int = 10) -> str:
    messages = [{"role": "user", "content": goal}]
    for _ in range(max_turns):  # giới hạn số vòng để tránh chạy mãi
        response = client.messages.create(
            model=MODEL, max_tokens=2048, tools=TOOLS, messages=messages
        )
        messages.append({"role": "assistant", "content": response.content})
        if response.stop_reason != "tool_use":
            return "".join(b.text for b in response.content if b.type == "text")
        results = []
        for block in response.content:
            if block.type == "tool_use":
                try:
                    output, is_error = run_tool(block.name, block.input), False
                except Exception as exc:
                    output, is_error = str(exc), True
                results.append({"type": "tool_result", "tool_use_id": block.id,
                                "content": output, "is_error": is_error})
        messages.append({"role": "user", "content": results})
    return "Dừng vì vượt quá số vòng cho phép."


if __name__ == "__main__":
    print(run_agent("11 ngày nữa là thứ mấy?"))
```

## Lưu ý

- Câu bẫy: "để agent đáng tin cậy hơn, hãy thêm một tool riêng cho mỗi tình huống". Ngược lại: tool tổng quát, ghép được mới phát huy agent; tool quá hẹp biến agent thành workflow cứng nhắc.
- Luôn giới hạn số vòng lặp agent.
- Bắt lỗi khi chạy tool và trả về `is_error: true` để Claude tự sửa hướng đi, thay vì làm sập cả vòng lặp.

## Tự kiểm tra

1. Theo bài giảng, nên thiết kế bộ tool cho agent thế nào?
   - A. Một tool cho mỗi câu hỏi người dùng có thể hỏi.
   - B. Các tool tổng quát, hơi trừu tượng, ghép được với nhau.
   - C. Một tool duy nhất làm mọi việc.
   - D. Không cần tool, chỉ cần system prompt.
2. Người dùng nói "nhắc tôi trước khi hết bảo hành 90 ngày" mà không nói ngày mua. Agent tốt nên làm gì?
   - A. Tự đoán ngày mua là hôm nay.
   - B. Hỏi lại người dùng ngày mua, rồi tính và đặt lời nhắc.
   - C. Báo lỗi và dừng.
   - D. Đặt lời nhắc vào ngày ngẫu nhiên.
3. Vì sao Claude Code làm được việc "refactor" dù không có tool tên đó?
   - A. Vì có tool ẩn.
   - B. Vì Claude ghép các tool chung như đọc, sửa file, chạy lệnh để đạt mục tiêu.
   - C. Vì refactor không cần sửa file.
   - D. Vì Claude Code dùng workflow định sẵn cho refactor.

<details>
<summary>Đáp án</summary>

1. B: tool tổng quát cho Claude tự do kết hợp.
2. B: agent có thể hỏi thêm khi thiếu thông tin, đó là ưu điểm so với workflow.
3. B: sức mạnh của agent nằm ở việc tự kết hợp các tool chung.

</details>

## Nguồn

- [Agents and tools](https://academy.claude.com/courses/building-with-the-claude-api/agents-and-tools)
- [Building effective agents](https://www.anthropic.com/research/building-effective-agents)
- [Strict tool use](https://platform.claude.com/docs/en/agents-and-tools/tool-use/strict-tool-use)

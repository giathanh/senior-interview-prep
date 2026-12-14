# Tuần 2: Tool use, structured output và prompt engineering

Tuần này học khoá **Tool use with the Messages API** (1,5 giờ) và đọc **phần prompt engineering** trong tài liệu chính thức. Nội dung thuộc hai phần thi Tools & MCP (10%) và Prompt & Context Engineering (15%), đồng thời phủ nhiều ý của Applications & Integration (20%), theo đề cương hiệu lực từ 7/12/2026.

## 1. Vòng lặp tool use

| Bước | Ai làm | Chi tiết |
|---|---|---|
| 1 | Bạn | Gửi request kèm `tools`. Mỗi tool có `name`, `description`, `input_schema` |
| 2 | Claude | Trả về `stop_reason: "tool_use"` cùng một hoặc nhiều block `tool_use` (có `id`, `name`, `input`) |
| 3 | Bạn | Chạy tool trong code của mình |
| 4 | Bạn | Gửi lại `tool_result` kèm đúng `tool_use_id` |
| 5 | Claude | Gọi tiếp tool khác, hoặc trả lời xong với `end_turn` |

**Quy tắc hay bị hỏi:**

- **Thêm toàn bộ `response.content` vào lịch sử**, không chỉ phần chữ. Thiếu block `tool_use` thì request sau sẽ lỗi.
- **`tool_result` nằm trong tin nhắn role `user`.** Nhiều kết quả phải gộp chung trong **một** tin nhắn.
- **Tool chạy lỗi thì vẫn trả `tool_result`**, kèm `is_error: true` và mô tả lỗi rõ ràng để Claude tự sửa. Đừng bỏ qua lời gọi đó.
- **Tool Runner** (`client.beta.messages.tool_runner` cùng decorator `@beta_tool`) tự chạy vòng lặp này. Chỉ nên viết vòng lặp tay khi cần kiểm soát mà Tool Runner không cho.

## 2. Thiết kế tool để Claude chọn đúng

- **Description là yếu tố quan trọng nhất.** Nói rõ tool làm gì, khi nào nên dùng và khi nào không. Viết như hướng dẫn cho một đồng nghiệp mới.
- **Tham số nào cũng có mô tả.** Dùng `enum` khi giá trị có giới hạn, đặt tên rõ nghĩa.
- **Ít tool, mỗi tool một việc rõ ràng.** Các tool chồng chéo chức năng làm Claude chọn sai.
- **Kết quả trả về gọn.** Chỉ đưa thông tin cần thiết, vì mọi kết quả đều chiếm context và tốn token.

## 3. Strict tool use và tool_choice

- **Strict tool use:** đặt `strict: true` trên định nghĩa tool, schema phải có `additionalProperties: false` và `required`. Khi đó input luôn khớp schema, bạn không phải xử lý input sai.
- **`tool_choice` mặc định là `auto`:** Claude tự quyết định có gọi tool hay không.
- **Bẫy trên model mới:** trên Opus 5.5 và Sonnet 5.5, ép gọi tool bằng `any` hoặc chỉ định một tool cụ thể sẽ trả lỗi 400. Thay vào đó, dùng `auto` kèm `strict: true` và nói rõ trong prompt nên dùng tool nào. Vì `auto` không đảm bảo có lời gọi, code cần kiểm tra lại.

## 4. Song song, streaming và tool có sẵn

- **Gọi tool song song:** một lượt có thể chứa nhiều `tool_use`. Hãy chạy chúng đồng thời để giảm độ trễ. Nếu trả kết quả tách thành nhiều tin nhắn, Claude sẽ dần ngừng gọi song song.
- **Streaming tool call:** đặt `eager_input_streaming: true` trên tool để input chảy về dần. Đổi lại, API không còn kiểm tra input, nên bạn phải tự kiểm tra trước khi chạy.
- **Tool do Anthropic chạy:**
  - Code execution: Claude chạy code trong sandbox.
  - Web search: giới hạn nguồn bằng `allowed_domains`.
  - Computer use: điều khiển phần mềm desktop không có API.
- **`pause_turn`:** tool phía server chạy chạm giới hạn số vòng. Gửi lại request để Claude tiếp tục.

## 5. Giảm chi phí khi dùng nhiều tool

- **Cache định nghĩa tool:** tools nằm đầu request, nên giữ danh sách cố định và đúng thứ tự để cache trúng.
- **Programmatic tool calling:** Claude gọi tool từ trong code execution, kết quả trung gian không đổ vào context.
- **Tool search:** khi có hàng chục tool, đánh dấu `defer_loading: true` để chỉ nạp tool khi cần.

## 6. Structured outputs

- **Khi cần đầu ra là JSON đúng schema**, dùng `output_config: {format: {type: "json_schema", schema: ...}}`. Đây là cách thay cho việc dặn "trả về JSON" bằng lời, và thay cho kiểu prefill cũ.
- **Python có `client.messages.parse(..., output_format=<Pydantic model>)`**, kết quả đã kiểm tra nằm ở `response.parsed_output`.
- **Phân biệt hai cơ chế:**
  - `output_config.format` ràng buộc **câu trả lời cuối** của Claude.
  - `strict: true` ràng buộc **input của tool**.
  - Có thể dùng cả hai cùng lúc.
- **Không dùng chung với citations.** Kết hợp hai tính năng này sẽ trả lỗi 400.

## 7. Prompt engineering

- **Có eval trước, sửa prompt sau.** Không có bộ test thì không biết thay đổi nào tốt hơn.
- **Rõ ràng và trực tiếp:** giải thích bối cảnh, ai đọc kết quả, và lý do của từng yêu cầu.
- **Few-shot:** 3–5 ví dụ đa dạng, bọc trong thẻ XML.
- **XML tags:** tách hướng dẫn, dữ liệu và định dạng đầu ra, ví dụ `<document>`, `<instructions>`.
- **System prompt:** đặt vai trò và quy tắc chung. Phần này cố định nên cache được.
- **Context dài:** đặt tài liệu lên đầu, câu hỏi ở cuối.
- **Tác vụ phức tạp:** chia thành chuỗi prompt (prompt chaining), hoặc bật adaptive thinking và tăng `effort`.
- **Model mới làm theo chỉ dẫn rất sát.**
  - Prompt dày đặc chữ in hoa "PHẢI", "KHÔNG BAO GIỜ" có thể khiến model quá thận trọng.
  - Hãy nói điều bạn muốn model làm, thay vì chỉ liệt kê điều cấm.
- **Giảm bịa thông tin:** cho phép trả lời "không biết", và yêu cầu trích dẫn từ tài liệu.

## Bài tự làm: app có 2 tool, strict và xử lý lỗi

Đoạn code này chưa được chạy thử.

```python
import json
import anthropic

client = anthropic.Anthropic()
TASKS = []

TOOLS = [
    {
        "name": "add_task",
        "description": "Thêm một việc vào danh sách ôn tập. Dùng khi người dùng muốn ghi lại việc cần làm.",
        "strict": True,
        "input_schema": {
            "type": "object",
            "properties": {
                "title": {"type": "string", "description": "Tên việc, ngắn gọn"},
                "week": {"type": "integer", "enum": [1, 2, 3, 4], "description": "Tuần trong lộ trình"},
            },
            "required": ["title", "week"],
            "additionalProperties": False,
        },
    },
    {
        "name": "list_tasks",
        "description": "Liệt kê tất cả việc đã lưu. Dùng khi người dùng muốn xem lại danh sách.",
        "strict": True,
        "input_schema": {"type": "object", "properties": {}, "required": [], "additionalProperties": False},
    },
]

def run_tool(name, args):
    if name == "add_task":
        if any(t["title"] == args["title"] for t in TASKS):
            raise ValueError(f"Việc '{args['title']}' đã có trong danh sách")
        TASKS.append(args)
        return f"Đã thêm: {args['title']} (tuần {args['week']})"
    if name == "list_tasks":
        return json.dumps(TASKS, ensure_ascii=False)
    raise ValueError(f"Không có tool tên {name}")

messages = [{"role": "user", "content": "Thêm 'Đọc về prompt caching' vào tuần 1 và 'Viết MCP server' vào tuần 3, rồi liệt kê lại."}]
MAX_TURNS = 10  # điểm dừng để vòng lặp tool không chạy mãi
for _ in range(MAX_TURNS):
    resp = client.messages.create(model="claude-opus-5-5", max_tokens=16000, tools=TOOLS, messages=messages)
    messages.append({"role": "assistant", "content": resp.content})  # giữ nguyên toàn bộ content
    if resp.stop_reason != "tool_use":
        break
    results = []
    for block in resp.content:
        if block.type != "tool_use":
            continue
        try:
            results.append({"type": "tool_result", "tool_use_id": block.id, "content": run_tool(block.name, block.input)})
        except Exception as e:
            results.append({"type": "tool_result", "tool_use_id": block.id, "content": str(e), "is_error": True})
    messages.append({"role": "user", "content": results})  # tất cả kết quả trong MỘT tin nhắn
else:
    print(f"Dừng sau {MAX_TURNS} vòng gọi tool")

print(next((b.text for b in resp.content if b.type == "text"), f"Dừng vì: {resp.stop_reason}"))
```

Thêm structured output bằng Pydantic:

```python
from pydantic import BaseModel

class StudyPlan(BaseModel):
    week: int
    topics: list[str]
    hours: float

resp = client.messages.parse(
    model="claude-opus-5-5",
    max_tokens=16000,
    messages=[{"role": "user", "content": "Tuần 2 tôi học tool use và prompt engineering, khoảng 7 giờ."}],
    output_format=StudyPlan,
)
print(resp.parsed_output)  # StudyPlan(week=2, topics=[...], hours=7.0)
```

**Bài tập thêm:**

1. Gọi `add_task` hai lần cùng tên, xem Claude xử lý kết quả `is_error` thế nào.
2. Viết lại vòng lặp bằng Tool Runner (`@beta_tool`), so sánh độ dài code.
3. Xoá phần mô tả của tool, xem Claude có còn chọn đúng tool không.
4. Yêu cầu thêm 3 việc trong một câu, kiểm tra Claude có gọi tool song song không.

## Mẹo ôn thi tuần 2

- **Câu hỏi kiểu "vì sao request tiếp theo bị lỗi 400"** thường do thiếu block `tool_use` trong lịch sử, `tool_use_id` không khớp, hoặc sai thứ tự: tin nhắn `user` phải đi ngay sau lượt `tool_use`, các block `tool_result` đứng đầu nội dung, chữ chỉ được đặt sau.
- **Câu hỏi kiểu "agent gọi tool mãi không dừng"** có đáp án là đặt điểm dừng như số vòng tối đa, và giới hạn số lần thử lại khi tool trả `is_error`.
- **Câu hỏi kiểu "đảm bảo đầu ra luôn là JSON hợp lệ"** có đáp án là structured outputs, không phải dặn bằng lời.
- **Câu hỏi kiểu "Claude chọn sai tool"** thường được sửa bằng cách viết lại description, không phải đổi model.

---

*Tổng hợp ngày 27/11/2026 từ dàn bài khoá học trên Claude Academy và tài liệu API hiện hành.*

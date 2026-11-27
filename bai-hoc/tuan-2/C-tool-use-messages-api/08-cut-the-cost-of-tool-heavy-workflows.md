# W2-C08 · Giảm chi phí cho quy trình dùng nhiều công cụ

> **Khoá:** Tool use with the Messages API · **Bài gốc:** Cut the cost of tool-heavy workflows ([link](https://academy.claude.com/courses/tool-use-with-the-messages-api/cut-the-cost-of-tool-heavy-workflows)) · **Đọc:** ~5 phút

## Bạn sẽ học được gì

- Đo `usage` sau mỗi request để biết phần nào đang ngốn nhiều input token nhất.
- Dùng programmatic tool calling (gọi công cụ qua kịch bản) để chặn kết quả trung gian làm phình ngữ cảnh.
- Bật prompt caching cho danh sách `tools` lặp lại và tính đúng tổng token thực tế.

## Nội dung chính

### Vì sao chi phí phình to và cách đo

Messages API không giữ trạng thái giữa các lượt, nên mỗi request gửi lại toàn bộ `tools`, system prompt, câu hỏi và mọi `tool_result` trước đó. In `usage.input_tokens` sau từng lượt sẽ chỉ ra điểm tốn kém: lượt 1 lớn cho thấy tiền tố tĩnh (`tools`, system prompt) chiếm chính; số token tăng vọt qua các lượt (ví dụ khoá học tăng từ 606 lên 47.905 token ở lượt 37, tổng 1,12 triệu token cho 40 bảng chấm công) cho thấy kết quả công cụ trung gian đang tích tụ.

### Programmatic tool calling: giữ kết quả trung gian ngoài ngữ cảnh

Với **programmatic tool calling**, Claude viết kịch bản Python chạy trong container `code_execution` để gọi công cụ của bạn; kết quả từng công cụ đi thẳng về kịch bản, chỉ đầu ra tóm tắt cuối cùng mới gửi vào ngữ cảnh Claude (giảm từ 42 xuống 3 request và từ 1,12 triệu xuống 28.486 token trong ví dụ khoá học).

Cần bốn thay đổi:

1. Thêm `{"type": "code_execution_20260120", "name": "code_execution"}` (hoặc `code_execution_20260521`) vào `tools`.
2. Gắn `"allowed_callers": ["code_execution_20260120"]` cho các công cụ kịch bản được phép gọi.
3. Đọc `resp.container.id` khi `stop_reason` là `tool_use`/`pause_turn` và truyền lại qua `container` ở lượt kế tiếp.
4. Mô tả rõ định dạng dữ liệu trả về (tên trường, kiểu JSON) trong `description` để kịch bản phân tích chính xác.

### Prompt caching: lưu đệm tiền tố lặp lại

Với bộ công cụ lớn lặp lại trên mọi request, đặt `"cache_control": {"type": "ephemeral"}` ở **công cụ cuối cùng** trong `tools`, hoặc đặt một `cache_control` ở cấp ngoài cùng của request (**automatic caching**). Cache mặc định sống 5 phút (gia hạn mỗi lần khớp; thêm `"ttl": "1h"` nếu lưu lượng thưa) giúp giảm khoảng 90% giá đọc phần tiền tố.

| Kỹ thuật | Cắt giảm phần nào | Khi nào áp dụng |
|---|---|---|
| Prompt caching | Tiền tố lặp lại (`tools`, system prompt) | Bật trước tiên (chỉ 1 dòng) khi có nhiều công cụ |
| Programmatic tool calling | Kết quả trung gian nhiều lượt gọi | Tra cứu hàng loạt độc lập, lọc/tổng hợp dữ liệu lớn |
| Kết hợp cả hai | Cả tiền tố lẫn dữ liệu trung gian | Đo A/B tổng input token thực trên lưu lượng thật |

## Ví dụ code

```python
import anthropic

client = anthropic.Anthropic()
CODE_EXEC = "code_execution_20260120"


def run_cost_optimized_loop(tools_defs: list, question: str, run_tools) -> str:
    """Kết hợp programmatic tool calling và prompt caching trên claude-opus-5-5."""
    tools = [{"type": CODE_EXEC, "name": "code_execution"}]
    for tool in tools_defs:
        # Cho phép container code_execution gọi công cụ và giữ cấu trúc trả về rõ trong description
        tools.append({**tool, "allowed_callers": [CODE_EXEC]})

    # Đánh dấu điểm cache ở công cụ cuối cùng để lưu đệm toàn bộ danh sách tools
    tools[-1]["cache_control"] = {"type": "ephemeral"}

    messages = [{"role": "user", "content": question}]
    container_id = None

    while True:
        kwargs = {
            "model": "claude-opus-5-5",
            "max_tokens": 4096,
            "tools": tools,
            "messages": messages,
        }
        if container_id is not None:
            kwargs["container"] = container_id

        resp = client.messages.create(**kwargs)
        usage = resp.usage
        # Khi bật cache, tổng input token thực phải cộng đủ 3 trường
        total_in = (
            usage.input_tokens
            + getattr(usage, "cache_read_input_tokens", 0)
            + getattr(usage, "cache_creation_input_tokens", 0)
        )
        print("Tổng input tokens:", total_in)

        if resp.stop_reason not in ("tool_use", "pause_turn"):
            return "".join(b.text for b in resp.content if b.type == "text")

        container_id = resp.container.id
        messages.append({"role": "assistant", "content": resp.content})
        if resp.stop_reason == "tool_use":
            messages.append({"role": "user", "content": run_tools(resp)})
```

## Lưu ý

- Programmatic tool calling **không hỗ trợ** `strict: true`, `disable_parallel_tool_use` hay `claude-haiku-4-5`, và ít ích lợi khi Claude phải suy luận sâu sau từng kết quả; thời gian chạy container tính phí riêng.
- Với prompt caching: đổi bất kỳ phần nào trong `tools` sẽ huỷ cache; tiền tố ngắn hơn ngưỡng tối thiểu sẽ âm thầm không cache; và phải cộng đủ `input_tokens + cache_read_input_tokens + cache_creation_input_tokens`.
- Demo khoá học chạy trên `claude-sonnet-5`; ví dụ trên cập nhật sang `claude-opus-5-5`.

## Tự kiểm tra

1. Trong programmatic tool calling, vì sao cần truyền lại `resp.container.id` qua `container` ở request kế tiếp?
   - A. Để bật `strict: true`
   - B. Để các `tool_result` đi tiếp vào đúng container và kịch bản đang tạm dừng
   - C. Để giảm TTL của prompt cache xuống 5 phút
   - D. Vì thiếu `container` sẽ tắt streaming
2. Khi bật prompt caching, công thức đúng để tính tổng input token thực của request là gì?
   - A. Chỉ lấy `usage.input_tokens`
   - B. `usage.input_tokens - usage.cache_read_input_tokens`
   - C. `usage.input_tokens + usage.cache_read_input_tokens + usage.cache_creation_input_tokens`
   - D. `usage.output_tokens + usage.cache_read_input_tokens`
3. Tổ hợp nào **không** được hỗ trợ trong programmatic tool calling?
   - A. Dùng `code_execution_20260120` kèm mô tả định dạng JSON trong `description`
   - B. Bật `strict: true` trên công cụ có `allowed_callers` trỏ vào `code_execution`
   - C. Dùng thêm `cache_control` cho danh sách `tools`
   - D. Trả nhiều `tool_result` trong một tin nhắn `user` khi kịch bản gọi song song

<details>
<summary>Đáp án</summary>

1. B: Truyền `container` giữ nguyên container đang tạm dừng để kết quả công cụ trả về đúng kịch bản của Claude.
2. C: `input_tokens` bỏ qua phần cache, nên tổng thực phải cộng cả `cache_read_input_tokens` và `cache_creation_input_tokens`.
3. B: Programmatic tool calling không hỗ trợ các công cụ đánh dấu `strict: true`.

</details>

## Nguồn

- [Cut the cost of tool-heavy workflows](https://academy.claude.com/courses/tool-use-with-the-messages-api/cut-the-cost-of-tool-heavy-workflows)
- [Programmatic tool calling — Anthropic Docs](https://platform.claude.com/docs/en/agents-and-tools/tool-use/programmatic-tool-calling)
- [Prompt caching — Anthropic Docs](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)

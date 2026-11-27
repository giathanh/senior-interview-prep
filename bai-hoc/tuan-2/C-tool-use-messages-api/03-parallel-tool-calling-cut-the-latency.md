# W2-C03 · Gọi công cụ song song để giảm độ trễ

> **Khoá:** Tool use with the Messages API · **Bài gốc:** Parallel tool calling: Cut the latency ([link](https://academy.claude.com/courses/tool-use-with-the-messages-api/parallel-tool-calling)) · **Đọc:** ~5 phút

## Bạn sẽ học được gì

- Thu thập và thực thi đồng thời mọi khối `tool_use` trong cùng một phản hồi của Claude.
- Đóng gói tất cả `tool_result` vào đúng một tin nhắn `user` để duy trì hành vi gọi song song.
- Cô lập lỗi từng công cụ bằng `is_error: true` và biết cách tắt gọi song song khi cần thứ tự nghiêm ngặt.

## Nội dung chính

### Nhiều khối `tool_use` trong một phản hồi

Mặc định, khi nhiều thao tác tra cứu không phụ thuộc nhau (ví dụ xem tiến độ dự án, thời tiết công trường và tình trạng giấy phép), Claude có thể trả về nhiều khối `tool_use` trong cùng một phản hồi có `stop_reason` là `"tool_use"`. Mỗi khối mang một `id` riêng. Trong ví dụ của khoá học, chạy song song ba tra cứu giúp tổng thời gian giảm từ 19,9 giây xuống còn 10,8 giây vì thời gian chờ mạng chồng lên nhau thay vì cộng dồn.

### Thực thi đồng thời và gom kết quả vào một tin nhắn

Nếu vòng lặp của bạn chỉ đọc khối `tool_use` đầu tiên rồi gửi lại một kết quả duy nhất, API sẽ từ chối yêu cầu kế tiếp vì các `tool_use_id` còn lại không có câu trả lời. Bạn cần:

1. Lọc toàn bộ khối `b.type == "tool_use"` từ `response.content`.
2. Chạy đồng thời các tác vụ chờ I/O độc lập bằng `ThreadPoolExecutor` (hoặc `asyncio.gather`). Với các công cụ ghi/sửa dữ liệu hoặc cần thứ tự chặt chẽ, hãy chạy tuần tự thay vì chạy song song.
3. Ghép toàn bộ `tool_result` (mỗi khối gắn đúng `tool_use_id`) vào **cùng một tin nhắn `user`** ngay sau tin nhắn `assistant` giữ nguyên `response.content`. Nếu bạn tách mỗi kết quả thành một lượt tin nhắn riêng, ngữ cảnh hội thoại sẽ khiến Claude ít gọi công cụ song song hơn ở các lượt sau.

### Cô lập lỗi từng công cụ và tuỳ chọn tắt gọi song song

Khi chạy ba công cụ cùng lúc, một công cụ có thể lỗi trong khi hai công cụ còn lại thành công. Nếu để ngoại lệ thoát ra ngoài, vòng lặp bị dừng và kết quả của hai công cụ kia bị mất. Thay vào đó, hãy bắt ngoại lệ ngay trong hàm chạy từng công cụ và trả về khối `tool_result` bình thường kèm `"is_error": True` cùng thông điệp mô tả rõ lỗi để Claude tự xử lý.

Khi nghiệp vụ chỉ cho phép tối đa một công cụ mỗi lượt, bạn có thể tắt gọi song song bằng cách đặt `disable_parallel_tool_use: true` **bên trong đối tượng `tool_choice`** (không phải tham số cấp ngoài cùng):

```python
tool_choice={"type": "auto", "disable_parallel_tool_use": True}
```

## Ví dụ code

```python
from concurrent.futures import ThreadPoolExecutor
import anthropic

client = anthropic.Anthropic()

HANDLERS = {
    "get_project_status": lambda job_number: f"Dự án {job_number}: đang thi công",
    "get_site_weather": lambda site: f"Thời tiết tại {site}: nắng, 24°C",
    "get_permit_state": lambda permit_id: f"Giấy phép {permit_id}: đã duyệt",
}


def run_tool(call):
    # Cô lập lỗi từng công cụ để không làm gián đoạn các lời gọi song song khác
    result = {"type": "tool_result", "tool_use_id": call.id}
    try:
        result["content"] = HANDLERS[call.name](**call.input)
    except Exception as exc:
        result["content"] = f"{call.name} lỗi: {exc}"
        result["is_error"] = True
    return result


def run_parallel_loop(messages, tools):
    while True:
        resp = client.messages.create(
            model="claude-opus-5-5",
            max_tokens=1024,
            tools=tools,
            messages=messages,
        )
        # Giữ nguyên toàn bộ resp.content (bao gồm cả khối thinking nếu có)
        messages.append({"role": "assistant", "content": resp.content})

        if resp.stop_reason != "tool_use":
            return resp

        calls = [b for b in resp.content if b.type == "tool_use"]
        with ThreadPoolExecutor() as pool:
            results = list(pool.map(run_tool, calls))

        # Gửi tất cả tool_result trong đúng một tin nhắn user
        messages.append({"role": "user", "content": results})
```

## Lưu ý

- Không đặt `disable_parallel_tool_use` ở cấp ngoài cùng của request; trường này phải nằm trong `tool_choice`. Trên `claude-opus-5-5` và `claude-sonnet-5-5`, chỉ dùng kết hợp với `{"type": "auto", "disable_parallel_tool_use": True}` vì `any`/`tool` gây lỗi 400.
- Luôn bảo toàn nguyên vẹn `resp.content` khi thêm tin nhắn `assistant` vào `messages`, tránh làm mất khối `thinking` hoặc làm lệch số lượng `tool_use_id`.
- Video bài học minh hoạ trên `claude-sonnet-5`; ví dụ trên cập nhật sang `claude-opus-5-5`.

## Tự kiểm tra

1. Khi Claude trả về 3 khối `tool_use` trong một phản hồi, điều gì xảy ra nếu bạn chỉ chạy khối đầu tiên và gửi lại 1 `tool_result`?
   - A. Claude tự gọi lại 2 công cụ còn thiếu ở lượt sau
   - B. API từ chối request kế tiếp vì thiếu `tool_result` cho 2 `tool_use_id` còn lại
   - C. 2 công cụ còn lại tự chạy trên server của Anthropic
   - D. Request vẫn hợp lệ nhưng tắt chế độ song song
2. Cách gửi kết quả nào giúp Claude tiếp tục duy trì hành vi gọi công cụ song song?
   - A. Gửi từng `tool_result` trong các tin nhắn `user` nối tiếp nhau
   - B. Gom toàn bộ `tool_result` của lượt đó vào đúng một tin nhắn `user`
   - C. Gộp nội dung cả 3 kết quả thành một chuỗi rồi gắn vào một `tool_use_id` duy nhất
   - D. Gửi `tool_result` dưới vai trò `assistant`
3. Bạn cần giới hạn Claude chỉ gọi tối đa một công cụ mỗi lượt trên `claude-opus-5-5`. Cấu hình nào đúng?
   - A. Truyền `disable_parallel_tool_use=True` ở cấp ngoài cùng của `messages.create`
   - B. Truyền `tool_choice={"type": "any", "disable_parallel_tool_use": True}`
   - C. Truyền `tool_choice={"type": "auto", "disable_parallel_tool_use": True}`
   - D. Chỉ được phép khai báo duy nhất 1 công cụ trong `tools`

<details>
<summary>Đáp án</summary>

1. B: Messages API bắt buộc mọi khối `tool_use` trong phản hồi trước phải có đúng một khối `tool_result` khớp `tool_use_id` ở tin nhắn `user` kế tiếp.
2. B: Đưa tất cả `tool_result` vào một tin nhắn `user` giúp ngữ cảnh giữ đúng mẫu song song; tách thành nhiều lượt sẽ khiến Claude chuyển dần sang gọi từng cái một.
3. C: `disable_parallel_tool_use` nằm trong `tool_choice`, và trên `claude-opus-5-5` phải dùng kiểu `auto` thay vì `any`.

</details>

## Nguồn

- [Parallel tool calling: Cut the latency](https://academy.claude.com/courses/tool-use-with-the-messages-api/parallel-tool-calling)
- [Parallel tool use — Anthropic Docs](https://platform.claude.com/docs/en/agents-and-tools/tool-use/parallel-tool-use)

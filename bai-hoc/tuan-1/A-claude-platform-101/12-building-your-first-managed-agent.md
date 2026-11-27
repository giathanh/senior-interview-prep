# W1-A12 · Xây dựng Managed Agent đầu tiên

> **Khoá:** Claude Platform 101 · **Bài gốc:** Building your first managed agent ([link](https://academy.claude.com/courses/claude-platform-101)) · **Đọc:** ~4 phút

## Bạn sẽ học được gì

- Triển khai đủ 4 bước tạo và chạy một Managed Agent bằng Python SDK.
- Biết cách cấu hình bộ công cụ `agent_toolset_20260401` và giới hạn mạng của environment.
- Xử lý đúng thứ tự mở SSE stream, gửi `user.message` và nhận các sự kiện trả về.

## Nội dung chính

Ở bài [W1-A11](./11-what-are-managed-agents.md), bạn đã nắm bốn khái niệm cốt lõi của **Claude Managed Agents** (hạ tầng agent dựng sẵn do Anthropic quản lý). Để chạy tác vụ đầu tiên qua API, bạn thực hiện theo quy trình bốn bước cố định dưới namespace `client.beta.*`.

### Quy trình 4 bước

1. **Tạo Agent (`client.beta.agents.create`):** khai báo tên, `model`, `system` prompt (chỉ dẫn chung) và mảng `tools`. Bộ công cụ tích hợp của Managed Agents dùng `type: "agent_toolset_20260401"`, cho phép bật hoặc tắt từng công cụ qua `configs` (ví dụ tắt `web_search` và `web_fetch` khi chỉ cần chạy code trong sandbox). Agent có đánh phiên bản (`version`); lưu `agent.id` để dùng lại cho mọi phiên sau.
2. **Tạo Environment (`client.beta.environments.create`):** định nghĩa môi trường thực thi — ví dụ `type: "cloud"` với cấu hình mạng `limited` (chỉ mở truy cập hạn chế, tuỳ chọn `allow_package_managers: True` để cài thư viện). Lưu `environment.id` để tái sử dụng.
3. **Tạo Session (`client.beta.sessions.create`):** ghép `agent=agent.id` (mặc định chạy bản mới nhất) với `environment_id=environment.id`. Mỗi tác vụ độc lập nên chạy trong một phiên riêng.
4. **Mở stream và gửi Event:** mở luồng streaming (nhận phản hồi dần từng phần) qua `client.beta.sessions.events.stream(session.id)` **trước**, rồi mới gọi `events.send(...)` để gửi sự kiện `user.message`. Bạn cũng có thể gộp bước tạo phiên và gửi tin đầu tiên bằng tham số `initial_events`.

### Các loại sự kiện chính trong stream

| Sự kiện (`event.type`) | Ý nghĩa | Cách xử lý phổ biến |
|---|---|---|
| `agent.message` | Phản hồi văn bản từ agent | In các khối `block.type == "text"` |
| `agent.tool_use` | Agent đang gọi một tool trong sandbox | Ghi log tên công cụ (`event.name`) để theo dõi |
| `session.status_idle` | Agent đã hoàn tất lượt xử lý và chờ lệnh mới | Thoát vòng lặp đọc stream hoặc gửi yêu cầu tiếp |

## Ví dụ code

```python
from anthropic import Anthropic

client = Anthropic()

# 1. Tạo Agent (lưu agent.id để tái sử dụng cho nhiều session)
agent = client.beta.agents.create(
    name="Coding Assistant",
    model="claude-opus-5-5",
    system="Bạn là trợ lý lập trình, viết code Python gọn và có chú thích rõ.",
    tools=[
        {
            "type": "agent_toolset_20260401",
            "configs": [
                {"name": "web_search", "enabled": False},
                {"name": "web_fetch", "enabled": False},
            ],
        }
    ],
)

# 2. Tạo Environment dạng cloud sandbox với quyền mạng hạn chế
environment = client.beta.environments.create(
    name="quickstart-env",
    config={
        "type": "cloud",
        "networking": {"type": "limited", "allow_package_managers": True},
    },
)

# 3. Tạo Session gắn Agent với Environment
session = client.beta.sessions.create(
    agent=agent.id,
    environment_id=environment.id,
    title="Quickstart session",
)

# 4. Mở stream TRƯỚC rồi mới gửi user.message để không bỏ lỡ sự kiện đầu
with client.beta.sessions.events.stream(session.id) as stream:
    client.beta.sessions.events.send(
        session.id,
        events=[
            {
                "type": "user.message",
                "content": [
                    {
                        "type": "text",
                        "text": "Viết script Python in 20 số Fibonacci đầu tiên ra fibonacci.txt.",
                    }
                ],
            }
        ],
    )

    for event in stream:
        if event.type == "agent.message":
            for block in event.content:
                if block.type == "text":
                    print(block.text, end="")
        elif event.type == "agent.tool_use":
            print("\n[Đang dùng tool:", event.name, "]")
        elif event.type == "session.status_idle":
            print("\nHoàn tất.")
            break
```

## Lưu ý

- **Luôn mở stream trước khi gọi `events.send`:** gửi tin nhắn trước khi đăng ký stream dễ làm lỡ các sự kiện phát ra ngay lập tức (dù lịch sử sự kiện vẫn được lưu trên server để truy xuất lại).
- **Không tạo lại Agent và Environment mỗi lượt:** hãy tạo một lần lúc thiết lập hệ thống, lưu `agent.id` và `environment.id`, rồi chỉ gọi `sessions.create` cho từng tác vụ người dùng.
- **Thu hẹp bề mặt tấn công:** tắt các công cụ không cần trong `agent_toolset_20260401` và giữ `networking.type` ở mức `limited` nếu tác vụ không cần truy cập Internet tự do.
- Khi gọi trực tiếp HTTP (cURL), nhớ thêm header `anthropic-beta: managed-agents-2026-04-01`; Python SDK tự gắn header này ở `client.beta.*`.

## Tự kiểm tra

1. Thứ tự đúng khi bắt đầu nhận kết quả từ một Managed Agent session là gì?
   - A. Gửi `user.message` trước, chờ 5 giây rồi mở `events.stream`.
   - B. Mở `events.stream(session.id)` trước, rồi mới gọi `events.send` gửi `user.message`.
   - C. Tạo mới Agent sau mỗi `agent.tool_use`.
   - D. Chỉ cần gọi `sessions.create` là agent tự chạy mà không cần event nào.
2. Trong vòng lặp đọc `stream`, sự kiện nào báo hiệu agent đã xử lý xong lượt hiện tại và đang ở trạng thái chờ?
   - A. `agent.message`
   - B. `agent.tool_use`
   - C. `session.status_idle`
   - D. `user.message`
3. Khi xây ứng dụng phục vụ nhiều người dùng với cùng cấu hình agent, bạn nên tái sử dụng tài nguyên nào?
   - A. Tạo mới cả Agent, Environment và Session cho mọi yêu cầu.
   - B. Dùng chung một Session cho mọi người dùng khác nhau.
   - C. Tái sử dụng `agent.id` và `environment.id`, chỉ tạo `session` mới cho từng tác vụ.
   - D. Chỉ tái sử dụng `session.id`, tạo mới `agent` mỗi lần.

<details>
<summary>Đáp án</summary>

1. B: Mở stream trước khi gửi `user.message` đảm bảo ứng dụng nhận đầy đủ mọi sự kiện ngay từ đầu phiên chạy.
2. C: `session.status_idle` cho biết agent đã hoàn tất lượt chạy hiện tại và sẵn sàng nhận lệnh mới (hoặc thoát vòng lặp).
3. C: Agent và Environment là cấu hình tái sử dụng; mỗi tác vụ độc lập nên có Session riêng để tách biệt lịch sử và hệ thống tệp.

</details>

## Nguồn

- [Claude Platform 101](https://academy.claude.com/courses/claude-platform-101)
- [Get started with Claude Managed Agents](https://platform.claude.com/docs/en/managed-agents/quickstart)
- [Start a session](https://platform.claude.com/docs/en/managed-agents/sessions)
- Viết dựa trên tài liệu chính thức, không xem được nội dung bài giảng.

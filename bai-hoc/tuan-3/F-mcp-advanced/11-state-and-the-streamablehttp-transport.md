# W3-F11 · Trạng thái và scale ngang với Streamable HTTP (State and the StreamableHTTP transport)

> **Khoá:** Model Context Protocol: Advanced topics · **Bài gốc:** State and the StreamableHTTP transport ([link](https://academy.claude.com/courses/model-context-protocol-advanced-topics/state-and-the-streamablehttp-transport)) · **Đọc:** ~6 phút

## Bạn sẽ học được gì

- Giải thích vì sao session gây khó khi chạy nhiều instance server sau load balancer.
- Nêu được những gì mất đi khi bật `stateless_http=True` và `json_response=True`, và khi nào nên bật.
- Hiểu vì sao giao thức `2026-07-28` không còn bài toán này, và những gì vẫn phải làm khi scale.

## Nội dung chính

### Bài toán: một instance không đủ

Khi có hàng nghìn client, bạn **scale ngang** (horizontal scaling): chạy nhiều instance giống nhau sau một **load balancer**.

Với mô hình session cũ ([W3-F10](10-streamablehttp-in-depth.md)), session nằm trong bộ nhớ của instance đã xử lý `initialize`. Luồng GET có thể ở instance A, còn POST `tools/call` lại rơi vào B. Nếu tool cần sampling, B phải gửi qua luồng nằm ở A: hai instance phải phối hợp. Request rơi vào instance không giữ session thì nhận `404 Session not found`.

### Cách của bài giảng: chế độ stateless

Bật `stateless_http=True` thì server không tạo session, nên instance nào cũng xử lý được request nào. Cái giá theo bài giảng: không còn session ID, không còn luồng GET nên mất mọi request từ server về client (sampling, roots), mất thông báo tiến độ và đăng ký theo dõi resource.

Đổi lại, client không cần bước `initialize`. Còn `json_response=True` chỉ tắt streaming cho phản hồi POST: client nhận kết quả cuối, không có thông báo trung gian.

Bật `stateless_http` khi cần scale ngang và không cần server gọi ngược client. Bật `json_response` khi không cần streaming hoặc phải tích hợp với hệ thống chỉ hiểu JSON thuần.

Lời khuyên quan trọng nhất của bài giảng: **phát triển và kiểm thử bằng đúng transport và chế độ sẽ dùng khi chạy thật**, vì hành vi stateful và stateless khác nhau nhiều.

### Giao thức `2026-07-28`: stateless từ thiết kế

Đặc tả mới đưa luôn tinh thần này vào giao thức:

- Không session, không bắt tay. Mỗi POST tự đủ thông tin, **instance nào cũng xử lý được**, không cần sticky session.
- Trạng thái kéo dài qua nhiều lần gọi phải dùng **mã định danh rõ ràng** client gửi kèm, ví dụ server trả `cart_id` và các tool sau nhận `cart_id` làm tham số.
- Thứ cần kênh ngược (sampling, roots, elicitation) chuyển sang cơ chế nhiều vòng với `InputRequiredResult` và `requestState`, không cần kho dữ liệu dùng chung (chỉ cần chung khoá, xem dưới).

Theo tài liệu SDK Python bản 2, `stateless_http` giờ chỉ ảnh hưởng client dùng giao thức cũ.

### Những gì vẫn phải làm khi scale

1. **Chia sẻ khoá ký `requestState`.** Mặc định mỗi tiến trình tự sinh khoá ngẫu nhiên, nên vòng hai rơi vào worker khác bị từ chối (`-32602`, "Invalid or expired requestState"). Sửa: dùng **cùng khoá** qua `RequestStateSecurity(keys=[...])` và **cùng tên server** (tên là audience của token). Tool dùng `Resolve(...)` ở nhóm F-1 cũng chịu ảnh hưởng.
2. **Thông báo thay đổi qua nhiều replica:** mọi replica dùng chung một `SubscriptionBus` (tự viết trên Redis, NATS…).
3. **Danh sách host hợp lệ:** cấu hình `transport_security` như bài [W3-F09](09-the-streamablehttp-transport.md).

Client cũ (giao thức `2025-11-25` trở về trước) vẫn cần sticky session, hoặc `stateless_http=True` với các hạn chế ở trên.

## Ví dụ code

Server chạy nhiều worker bằng `uvicorn server:app --workers 4`.

```python
# server.py
import os

from mcp.server import MCPServer
from mcp.server.mcpserver import RequestStateSecurity
from mcp.server.transport_security import TransportSecuritySettings

# Cùng khoá (ít nhất 32 byte) và cùng tên cho mọi worker
STATE_KEY = os.environ["MCP_REQUEST_STATE_KEY"]  # tạo bằng secrets.token_hex(32)

mcp = MCPServer(
    "DocumentMCP",
    request_state_security=RequestStateSecurity(keys=[STATE_KEY]),
)


@mcp.tool()
def read_doc_contents(doc_id: str) -> str:
    """Đọc nội dung tài liệu (dữ liệu thật nên nằm trong DB dùng chung)."""
    return f"Nội dung của {doc_id}"


security = TransportSecuritySettings(
    allowed_hosts=["mcp.example.com", "mcp.example.com:*"],
)
# Ứng dụng ASGI; số worker do uvicorn/gunicorn quyết định, không phải SDK
app = mcp.streamable_http_app(transport_security=security)
```

## Lưu ý

- Bài giảng dùng SDK Python bản 1 và giao thức cũ, nơi `stateless_http` và `json_response` là tham số của `FastMCP(...)`; bài gốc tự ghi chú rằng `2026-07-28` bỏ session ID.
- Dữ liệu trong bộ nhớ (như dictionary `docs`) không dùng chung giữa các worker; khi scale, chuyển vào cơ sở dữ liệu.
- Câu bẫy: "server chạy nhiều instance thì bắt buộc sticky session". Đúng với giao thức cũ có session; sai với `2026-07-28`.

## Tự kiểm tra

1. Với giao thức cũ có session, vì sao scale ngang sau load balancer gặp khó?
   - A. Load balancer không hỗ trợ HTTP POST.
   - B. Session và luồng SSE nằm ở một instance, request sau có thể rơi vào instance khác.
   - C. JSON-RPC không chạy được trên nhiều máy.
   - D. Mỗi instance cần API key riêng.
2. Bật `stateless_http=True` trên server giao thức cũ thì mất gì?
   - A. Tool không chạy được.
   - B. Sampling, roots và các request từ server về client.
   - C. Khả năng đọc resource.
   - D. Không mất gì.
3. Server SDK bản 2 chạy 4 worker. Tool dùng `Resolve(...)` thỉnh thoảng lỗi "Invalid or expired requestState". Cách sửa?
   - A. Bật `json_response=True`.
   - B. Dùng cùng khoá `RequestStateSecurity(keys=[...])` và cùng tên server cho mọi worker.
   - C. Giảm còn 1 worker là cách duy nhất.
   - D. Bật sticky session cho mọi client.

<details>
<summary>Đáp án</summary>

1. B: trạng thái nằm trong bộ nhớ một instance, nên các request liên quan phải về đúng chỗ.
2. B: không còn kênh server → client nên mất các tính năng cần gọi ngược.
3. B: mỗi worker tự sinh khoá riêng; vòng hai rơi vào worker khác không giải mã được.

</details>

## Nguồn

- [State and the StreamableHTTP transport](https://academy.claude.com/courses/model-context-protocol-advanced-topics/state-and-the-streamablehttp-transport)
- [MCP Python SDK: Deploy & scale](https://py.sdk.modelcontextprotocol.io/run/deploy/)
- [Đặc tả MCP: Base protocol](https://modelcontextprotocol.io/specification/2026-07-28/basic)
- [Đặc tả MCP: Changelog 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/changelog)

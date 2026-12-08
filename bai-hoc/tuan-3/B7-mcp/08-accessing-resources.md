# W3-B7-08 · Đọc resource từ client (Accessing resources)

> **Khoá:** Building with the Claude API · **Bài gốc:** Accessing resources ([link](https://academy.claude.com/courses/building-with-the-claude-api/accessing-resources)) · **Đọc:** ~5 phút

## Bạn sẽ học được gì

- Thêm hàm `read_resource()` vào `MCPClient` và xử lý kết quả theo MIME type.
- Phân biệt nội dung văn bản (`TextResourceContents`) và nhị phân (`BlobResourceContents`).
- Ghép tính năng `@` nhắc tài liệu: lấy danh sách gợi ý, đọc nội dung, chèn vào prompt.

## Nội dung chính

### Hàm `read_resource()`

Ở bài trước, server đã có hai resource: `docs://documents` (danh sách mã, JSON) và `docs://documents/{doc_id}` (nội dung, văn bản). Giờ client cần đọc chúng. SDK có sẵn `read_resource(uri)`, gửi thông điệp `resources/read` và nhận về `ReadResourceResult`.

Kết quả có trường `contents` là **một danh sách**, vì một URI có thể trả về nhiều phần nội dung. Với server của dự án mẫu, mỗi URI chỉ có một phần, nên lấy phần tử đầu. Mỗi phần thuộc một trong hai lớp:

| Lớp | Trường dữ liệu | Khi nào |
|---|---|---|
| `TextResourceContents` | `text` | Hàm resource trả về `str`, `list`, `dict`… |
| `BlobResourceContents` | `blob` (chuỗi base64) | Hàm resource trả về `bytes` |

Cả hai đều có `uri` và `mime_type`.

### Xử lý theo MIME type

Đây là lúc `mime_type` khai báo ở server phát huy tác dụng. Client đọc `mime_type` để biết cách giải mã:

- `application/json` → `json.loads(text)` để được list hoặc dict Python.
- `text/plain`, `text/markdown` → dùng chuỗi trực tiếp.
- Nội dung nhị phân → giải mã base64 nếu cần, hoặc gửi cho Claude dưới dạng khối ảnh, tài liệu.

Viết logic này một lần trong `read_resource()` của lớp bọc, phần còn lại của ứng dụng nhận thẳng dữ liệu Python.

### Ghép tính năng `@` nhắc tài liệu

Luồng trong `main.py`:

1. Khi khởi động (hoặc khi người dùng gõ `@`), đọc `docs://documents` để có danh sách gợi ý tự hoàn thành.
2. Người dùng gửi câu hỏi, ví dụ "Tóm tắt @report.pdf giúp tôi".
3. Ứng dụng tìm các từ bắt đầu bằng `@`, với mỗi mã hợp lệ thì đọc `docs://documents/<mã>`.
4. Chèn nội dung vào prompt, bọc trong thẻ XML như `<document id="report.pdf">…</document>` để Claude phân biệt tài liệu với câu hỏi.
5. Gửi prompt cho Claude như bình thường.

So với cách để Claude tự gọi tool `read_doc_contents`, cách này bớt một vòng gọi model: Claude có ngay nội dung trong lượt đầu. Đổi lại, ứng dụng phải chắc người dùng thật sự cần tài liệu đó, vì nội dung chèn vào tốn token dù Claude có dùng hay không.

### Khi nào dùng resource, khi nào dùng tool

- Người dùng đã chỉ rõ dữ liệu cần dùng (`@report.pdf`) → resource, ứng dụng lấy sẵn.
- Claude cần tự tìm hoặc tự quyết định đọc gì trong lúc giải quyết vấn đề → tool.

Nhiều server cung cấp cả hai cho cùng một dữ liệu, như dự án mẫu: resource cho tính năng `@`, tool cho lúc Claude tự cần đọc.

## Ví dụ code

Thêm vào lớp `MCPClient` (MCP Python SDK bản 2) và phần xử lý `@` trong `main.py`.

```python
import json
import re
from typing import Any

from mcp import Client
from mcp.types import BlobResourceContents, TextResourceContents


async def read_resource(client: Client, uri: str) -> Any:
    """Đọc một resource và giải mã theo mime_type."""
    result = await client.read_resource(uri)
    part = result.contents[0]  # server mẫu chỉ trả một phần
    if isinstance(part, TextResourceContents):
        if part.mime_type == "application/json":
            return json.loads(part.text)
        return part.text
    if isinstance(part, BlobResourceContents):
        return part.blob  # chuỗi base64, xử lý tuỳ ứng dụng
    raise ValueError(f"Kiểu nội dung không hỗ trợ: {type(part)}")


async def build_prompt(client: Client, question: str) -> str:
    """Thay các @mã_tài_liệu bằng nội dung tài liệu bọc trong thẻ XML."""
    known: list[str] = await read_resource(client, "docs://documents")
    mentioned = [m for m in re.findall(r"@([\w.\-]+)", question) if m in known]

    blocks = []
    for doc_id in mentioned:
        content = await read_resource(client, f"docs://documents/{doc_id}")
        blocks.append(f'<document id="{doc_id}">\n{content}\n</document>')

    return "\n".join(blocks + [f"<question>{question}</question>"])
```

## Lưu ý

- Bài giảng dùng SDK bản 1: `session.read_resource(AnyUrl(uri))` và trường `mimeType`. SDK bản 2 nhận URI là `str` thường và dùng `mime_type`.
- `contents` là danh sách. Code mẫu lấy phần tử đầu là đủ cho dự án này, nhưng server thật có thể trả nhiều phần.
- Kiểm tra mã được nhắc có trong danh sách trước khi đọc, tránh gửi URI tuỳ ý do người dùng gõ tới server.
- Nội dung tài liệu là dữ liệu không đáng tin: có thể chứa prompt injection (chèn lệnh độc hại). Bọc trong thẻ XML và nói rõ trong prompt đó là tài liệu tham khảo, không phải chỉ dẫn.

## Tự kiểm tra

1. `read_resource()` trả về `contents` là gì?
   - A. Một chuỗi duy nhất
   - B. Một danh sách các phần nội dung, mỗi phần là văn bản hoặc nhị phân
   - C. Một dict JSON
   - D. Một khối `tool_result`
2. Resource có `mime_type="application/json"`. Client nên làm gì với `text`?
   - A. Gửi thẳng cho Claude dưới dạng ảnh
   - B. Giải mã base64
   - C. `json.loads()` để được dữ liệu Python
   - D. Bỏ qua
3. Người dùng gõ "So sánh @plan.md và @spec.txt". Cách xử lý phù hợp với thiết kế trong bài?
   - A. Gửi câu hỏi nguyên văn, chờ Claude gọi tool
   - B. Ứng dụng đọc hai resource và chèn nội dung vào prompt trước khi gửi Claude
   - C. Gọi `edit_document` cho hai tài liệu
   - D. Gửi URI cho Claude để Claude tự đọc

<details>
<summary>Đáp án</summary>

1. B: một URI có thể trả nhiều phần, mỗi phần là `TextResourceContents` hoặc `BlobResourceContents`.
2. C: MIME type báo nội dung là JSON, cần giải mã.
3. B: người dùng đã chỉ rõ tài liệu, nên ứng dụng lấy sẵn qua resource và tiết kiệm một vòng gọi model.

</details>

## Nguồn

- [Accessing resources](https://academy.claude.com/courses/building-with-the-claude-api/accessing-resources)
- [MCP Python SDK: Client](https://py.sdk.modelcontextprotocol.io/client/)
- [Understanding MCP servers](https://modelcontextprotocol.io/docs/learn/server-concepts)

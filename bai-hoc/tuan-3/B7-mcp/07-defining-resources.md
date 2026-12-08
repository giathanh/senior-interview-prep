# W3-B7-07 · Khai báo resource trong MCP server (Defining resources)

> **Khoá:** Building with the Claude API · **Bài gốc:** Defining resources ([link](https://academy.claude.com/courses/building-with-the-claude-api/defining-resources)) · **Đọc:** ~5 phút

## Bạn sẽ học được gì

- Phân biệt resource với tool: lấy dữ liệu so với thực hiện hành động.
- Khai báo resource trực tiếp (URI cố định) và resource dạng template (URI có tham số).
- Chọn `mime_type` phù hợp và hiểu SDK chuyển giá trị trả về thành nội dung ra sao.
- Thiết kế hai resource cho tính năng `@` nhắc tên tài liệu trong chatbot.

## Nội dung chính

### Resource là gì

Resource là dữ liệu chỉ đọc mà MCP server cung cấp, mỗi resource có một địa chỉ URI, ví dụ `docs://documents/report.pdf`. Nếu tool giống một API `POST` (làm một việc), thì resource giống một API `GET` (lấy một thứ).

Khác biệt quan trọng nhất là **ai quyết định dùng**:

| Khả năng | Ai điều khiển | Ví dụ trong dự án mẫu |
|---|---|---|
| Tool | Model (Claude tự chọn gọi) | `edit_document` |
| Resource | Ứng dụng (code của bạn quyết định lấy) | Nội dung tài liệu khi người dùng gõ `@report.pdf` |
| Prompt | Người dùng (chọn lệnh) | `/format plan.md` |

### Tính năng cần làm: nhắc tài liệu bằng `@`

Trong chatbot, người dùng gõ `@` và thấy danh sách tài liệu để chọn, giống nhắc tên người trong Slack. Khi gửi câu hỏi, ứng dụng tự chèn nội dung tài liệu đã chọn vào prompt. Claude không cần gọi tool `read_doc_contents`, tiết kiệm một vòng gọi model.

Tính năng này cần hai thứ từ server:

1. Danh sách mã tài liệu, để hiện gợi ý khi gõ `@`.
2. Nội dung một tài liệu theo mã, để chèn vào prompt.

Mỗi thứ là một resource.

### Hai loại resource

- **Resource trực tiếp (direct):** URI cố định, không tham số. Ví dụ `docs://documents` trả về danh sách mã tài liệu.
- **Resource template:** URI có chỗ trống trong ngoặc nhọn. Ví dụ `docs://documents/{doc_id}`. Khi client đọc `docs://documents/plan.md`, SDK tách `plan.md` ra và truyền vào tham số `doc_id` của hàm.

Tên chỗ trống phải trùng tên tham số hàm. Nếu lệch, SDK báo lỗi ngay khi nạp server, nên bạn phát hiện sớm. Khi client liệt kê, resource trực tiếp nằm trong `resources/list`, còn template nằm trong `resources/templates/list`.

Phần scheme (`docs://`) do bạn tự đặt. Chọn tên phản ánh loại dữ liệu để client dễ đọc và tránh trùng giữa các server.

### MIME type và giá trị trả về

`mime_type` là gợi ý cho client biết cách xử lý nội dung. Mặc định là `text/plain`, SDK không tự đoán. Giá trị trả về được chuyển như sau:

- `str` → nội dung văn bản.
- `bytes` → nội dung nhị phân, mã hoá base64 (ví dụ ảnh).
- `list`, `dict`, model Pydantic → chuyển thành chuỗi JSON. Lúc này nên khai báo `mime_type="application/json"` để client biết cần `json.loads`.

Hàm resource chỉ chạy khi client **đọc**, không chạy khi client **liệt kê**. Vì vậy liệt kê luôn rẻ, kể cả khi dữ liệu thật nằm trong cơ sở dữ liệu.

### Kiểm tra bằng Inspector

Mở lại `uv run mcp dev mcp_server.py`. Tab Resources hiện resource trực tiếp và template. Đọc `docs://documents` để thấy mảng JSON; điền `report.pdf` vào template để thấy nội dung báo cáo.

## Ví dụ code

Thêm vào `mcp_server.py` (MCP Python SDK bản 2), dùng lại `mcp` và `docs` từ các bài trước.

```python
from mcp.server import MCPServer
from mcp.server.mcpserver.exceptions import ResourceError

mcp = MCPServer("DocumentMCP")

docs: dict[str, str] = {
    "report.pdf": "Báo cáo quý 3: doanh thu tăng 12%, chi phí giữ nguyên.",
    "plan.md": "Kế hoạch triển khai gồm ba giai đoạn trong sáu tháng.",
}


@mcp.resource("docs://documents", mime_type="application/json")
def list_docs() -> list[str]:
    """Danh sách mã của mọi tài liệu."""
    # list sẽ được chuyển thành chuỗi JSON
    return list(docs.keys())


@mcp.resource("docs://documents/{doc_id}", mime_type="text/plain")
def fetch_doc(doc_id: str) -> str:
    """Nội dung của một tài liệu theo mã."""
    # doc_id được SDK tách ra từ URI
    if doc_id not in docs:
        raise ResourceError(f"Không tìm thấy tài liệu '{doc_id}'")
    return docs[doc_id]
```

## Lưu ý

- Bài giảng dùng `FastMCP` và raise `ValueError` cho mã không tồn tại. Bài này theo SDK bản 2: `MCPServer`, và SDK có sẵn lớp `ResourceError` trong `mcp.server.mcpserver.exceptions`.
- Câu hỏi bẫy: "Claude tự quyết định đọc resource". Sai với mô hình chuẩn: resource do ứng dụng điều khiển. Muốn Claude tự lấy dữ liệu thì cung cấp tool.
- Resource chỉ đọc. Đừng đặt logic thay đổi dữ liệu trong hàm resource; việc đó thuộc về tool.
- Chèn nội dung resource vào prompt tốn token mỗi lượt. Tài liệu lớn thì cân nhắc chỉ chèn phần cần thiết.

## Tự kiểm tra

1. Theo mô hình MCP, bên nào quyết định khi nào dùng resource?
   - A. Claude
   - B. Ứng dụng (client/host)
   - C. MCP server
   - D. Người dùng cuối, luôn luôn
2. Với `@mcp.resource("docs://documents/{doc_id}")`, client đọc `docs://documents/plan.md`. Hàm nhận gì?
   - A. `doc_id="docs://documents/plan.md"`
   - B. `doc_id="plan.md"`
   - C. Không nhận gì, phải tự phân tích URI
   - D. `uri="plan.md"`
3. Hàm resource trả về `list[str]`. Nên khai báo `mime_type` nào?
   - A. `text/plain`
   - B. `application/octet-stream`
   - C. `application/json`
   - D. Không cần, SDK tự đoán

<details>
<summary>Đáp án</summary>

1. B: resource do ứng dụng điều khiển, tool do model điều khiển, prompt do người dùng chọn.
2. B: SDK tách phần ứng với `{doc_id}` và truyền vào tham số cùng tên.
3. C: list được chuyển thành JSON; khai báo `application/json` để client biết cần giải mã. SDK không tự đoán MIME type.

</details>

## Nguồn

- [Defining resources](https://academy.claude.com/courses/building-with-the-claude-api/defining-resources)
- [MCP Python SDK: Resources](https://py.sdk.modelcontextprotocol.io/servers/resources/)
- [Resources (khái niệm phía server)](https://modelcontextprotocol.io/docs/learn/server-concepts)

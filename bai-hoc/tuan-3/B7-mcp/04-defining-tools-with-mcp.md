# W3-B7-04 · Khai báo tool trong MCP server (Defining tools with MCP)

> **Khoá:** Building with the Claude API · **Bài gốc:** Defining tools with MCP ([link](https://academy.claude.com/courses/building-with-the-claude-api/defining-tools-with-mcp)) · **Đọc:** ~6 phút

## Bạn sẽ học được gì

- Khai báo tool bằng decorator `@mcp.tool()` thay vì viết JSON schema bằng tay.
- Mô tả tham số bằng `Annotated` và `Field` của Pydantic để Claude hiểu đúng cách dùng.
- Báo lỗi từ tool đúng cách để client và Claude nhận được thông tin hữu ích.
- Viết hai tool cho dự án mẫu: đọc tài liệu và sửa tài liệu.

## Nội dung chính

### Từ JSON schema viết tay sang decorator

Ở bài [W2-B4-04](../../tuan-2/B4-tool-use/04-tool-schemas.md) bạn viết schema của tool bằng dictionary: tên, mô tả, `input_schema` với `properties`, `required`… Viết tay dễ sai và dễ lệch với hàm thật.

MCP Python SDK làm việc này hộ bạn. Bạn viết một hàm Python bình thường, gắn decorator `@mcp.tool()`, và SDK tự sinh schema:

- **Tên tool** lấy từ tên hàm (có thể ghi đè bằng `name=`).
- **Mô tả tool** lấy từ docstring (có thể ghi đè bằng `description=`).
- **Kiểu tham số** lấy từ type hint: `str` thành `"type": "string"`, `int` thành `"integer"`, `Literal["a", "b"]` thành `enum`.
- **Tham số bắt buộc** là tham số không có giá trị mặc định.

Khi client gửi `tools/list`, server trả về schema này. Khi client gửi `tools/call`, SDK kiểm tra tham số theo schema rồi mới gọi hàm của bạn.

### Mô tả tham số bằng `Field`

Type hint chỉ cho biết kiểu, không cho biết ý nghĩa. Claude cần biết `doc_id` là gì, `old_str` phải khớp chính xác hay không. Dùng `Annotated[kiểu, Field(description=...)]` để thêm mô tả, và cả ràng buộc như `ge=1` (lớn hơn hoặc bằng 1) hay `max_length`. Mô tả rõ ràng là yếu tố quan trọng nhất giúp Claude chọn đúng tool và truyền đúng tham số, giống hệt khi viết tool thường.

### Hai tool cho dự án mẫu

| Tool | Tham số | Việc làm |
|---|---|---|
| `read_doc_contents` | `doc_id` | Trả về nội dung tài liệu |
| `edit_document` | `doc_id`, `old_str`, `new_str` | Tìm đoạn `old_str` và thay bằng `new_str` |

`edit_document` dùng kiểu "tìm và thay" thay vì ghi đè cả tài liệu. Cách này giúp Claude chỉ phải gửi phần thay đổi, ít token hơn và ít rủi ro làm mất nội dung khác. Đây cũng là cách text editor tool của Anthropic làm (lệnh `str_replace`).

### Báo lỗi từ tool

Nếu `doc_id` không tồn tại, đừng trả về chuỗi báo lỗi: kết quả trả về bình thường có `is_error=False`, nên Claude tưởng tool chạy đúng. Hãy raise `ToolError` kèm thông điệp rõ ràng. SDK trả về `CallToolResult` có `is_error=True` và thông điệp nằm trong `content`. Ứng dụng chuyển nó thành `tool_result` có `is_error: true`, Claude đọc lý do và tự sửa, ví dụ thử lại với mã đúng.

Theo tài liệu SDK bản 2, ba loại lỗi được xử lý khác nhau:

- `ToolError`: model thấy thông điệp. Dùng cho lỗi model có thể tự khắc phục.
- `MCPError`: request bị từ chối ở tầng giao thức, client nhận exception, model không thấy gì.
- Lỗi khác (`ValueError`, `KeyError`…): coi như sự cố, model chỉ biết lần gọi thất bại, không thấy thông điệp.

## Ví dụ code

Thêm vào `mcp_server.py` từ bài trước (MCP Python SDK bản 2).

```python
from typing import Annotated

from pydantic import Field

from mcp.server import MCPServer
from mcp.server.mcpserver.exceptions import ToolError

mcp = MCPServer("DocumentMCP")

docs: dict[str, str] = {
    "report.pdf": "Báo cáo quý 3: doanh thu tăng 12%, chi phí giữ nguyên.",
    "plan.md": "Kế hoạch triển khai gồm ba giai đoạn trong sáu tháng.",
}


@mcp.tool()
def read_doc_contents(
    doc_id: Annotated[str, Field(description="Mã tài liệu cần đọc, ví dụ 'report.pdf'")],
) -> str:
    """Đọc và trả về toàn bộ nội dung của một tài liệu."""
    if doc_id not in docs:
        # Lỗi rõ ràng giúp Claude biết cần sửa gì
        raise ToolError(f"Không tìm thấy tài liệu '{doc_id}'. Mã hợp lệ: {', '.join(docs)}")
    return docs[doc_id]


@mcp.tool()
def edit_document(
    doc_id: Annotated[str, Field(description="Mã tài liệu cần sửa")],
    old_str: Annotated[str, Field(description="Đoạn văn bản cần thay, phải khớp chính xác kể cả khoảng trắng")],
    new_str: Annotated[str, Field(description="Đoạn văn bản mới thay vào chỗ old_str")],
) -> str:
    """Sửa tài liệu bằng cách tìm old_str và thay bằng new_str."""
    if doc_id not in docs:
        raise ToolError(f"Không tìm thấy tài liệu '{doc_id}'")
    if old_str not in docs[doc_id]:
        raise ToolError("Không tìm thấy old_str trong tài liệu. Hãy đọc lại nội dung trước khi sửa.")
    docs[doc_id] = docs[doc_id].replace(old_str, new_str)
    return f"Đã cập nhật {doc_id}"


if __name__ == "__main__":
    mcp.run(transport="stdio")
```

## Lưu ý

- Bài giảng dùng SDK bản 1: `FastMCP`, `@mcp.tool(name=..., description=...)` và cú pháp giá trị mặc định `doc_id: str = Field(description=...)`. Tài liệu SDK bản 2 dùng `MCPServer` và `Annotated[str, Field(...)]`. Bài này theo tài liệu hiện hành.
- Bài giảng raise `ValueError`. Trên SDK bản 2, thông điệp của `ValueError` không tới được model; muốn Claude đọc được lý do thì raise `ToolError`.
- Mô tả tool và tham số chính là prompt cho Claude. Viết mơ hồ thì Claude chọn sai tool, dù code đúng.

## Tự kiểm tra

1. Với `@mcp.tool()`, mô tả của tool mặc định lấy từ đâu?
   - A. Tên file server
   - B. Docstring của hàm
   - C. Comment phía trên hàm
   - D. Tham số `name` của `MCPServer`
2. Vì sao `edit_document` nhận `old_str` và `new_str` thay vì toàn bộ nội dung mới?
   - A. Vì MCP giới hạn tham số tối đa 100 ký tự.
   - B. Để Claude gửi ít token hơn và giảm rủi ro ghi đè mất phần khác của tài liệu.
   - C. Vì Pydantic không hỗ trợ chuỗi dài.
   - D. Để tool chạy song song được.
3. Tool `read_doc_contents` raise `ToolError` khi không thấy tài liệu. Client nhận được gì?
   - A. Exception làm sập vòng lặp chat.
   - B. Server dừng và phải khởi động lại.
   - C. `CallToolResult` với `is_error=True` và nội dung thông báo lỗi.
   - D. Chuỗi rỗng.

<details>
<summary>Đáp án</summary>

1. B: SDK dùng docstring làm mô tả tool, trừ khi bạn truyền `description=`.
2. B: tìm và thay chỉ gửi phần đổi, ít token hơn và không động vào phần còn lại.
3. C: lỗi trong tool được chuyển thành kết quả lỗi để Claude đọc và tự sửa.

</details>

## Nguồn

- [Defining tools with MCP](https://academy.claude.com/courses/building-with-the-claude-api/defining-tools-with-mcp)
- [MCP Python SDK: Tools](https://py.sdk.modelcontextprotocol.io/servers/tools/)
- [MCP Python SDK: Handling errors](https://py.sdk.modelcontextprotocol.io/servers/handling-errors/)

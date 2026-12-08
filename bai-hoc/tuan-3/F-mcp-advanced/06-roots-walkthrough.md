# W3-F06 · Cài đặt roots từng bước (Roots walkthrough)

> **Khoá:** Model Context Protocol: Advanced topics · **Bài gốc:** Roots walkthrough ([link](https://academy.claude.com/courses/model-context-protocol-advanced-topics/roots-walkthrough)) · **Đọc:** ~6 phút

## Bạn sẽ học được gì

- Viết `list_roots_callback` phía client để chia sẻ các thư mục người dùng chọn.
- Lấy danh sách roots trong tool phía server bằng `ListRoots` và `Resolve` của SDK Python bản 2.
- Viết hàm `is_path_allowed()` chống path traversal và dùng nó trong mọi tool đụng tới file.
- Cung cấp roots cho Claude qua tool `list_roots`.

Lý thuyết xem ở [W3-F05](05-roots.md). Bài này chỉ tập trung vào code.

## Nội dung chính

### Phía client: chia sẻ thư mục

Chatbot nhận danh sách thư mục từ tham số dòng lệnh, ví dụ `uv run main.py ~/Movies ~/Desktop`. Client chuyển mỗi thư mục thành một `Root`:

- `uri` là URI `file://` của đường dẫn tuyệt đối. `Path.resolve().as_uri()` làm việc này đúng chuẩn, kể cả mã hoá ký tự đặc biệt.
- `name` là tên hiển thị, ví dụ tên thư mục.

`list_roots_callback` là hàm async chỉ nhận `context` và trả `ListRootsResult(roots=[...])`. Đăng ký callback trên `Client` sẽ tự khai báo khả năng `roots` với server. Muốn từ chối, callback có thể trả `ErrorData`.

### Phía server: lấy roots trong tool

Cơ chế giống sampling ở [W3-F02](02-sampling-walkthrough.md): một hàm resolver trả về `ListRoots()`, và tool khai báo tham số `Annotated[ListRootsResult, Resolve(resolver)]`. Trước khi chạy tool, SDK hỏi client và truyền danh sách roots vào. Tham số này không nằm trong input schema.

Để chuyển `root.uri` ngược thành đường dẫn hệ thống, dùng `urllib.parse`: lấy phần `path` của URI rồi giải mã `%20` và các ký tự khác.

### `is_path_allowed()`: phần quan trọng nhất

SDK không tự chặn đường dẫn ngoài roots. Hàm kiểm tra cần:

1. Gọi `Path(...).resolve()` để biến đường dẫn thành tuyệt đối và xử lý `..` cùng symlink. Thiếu bước này, `~/Movies/../.ssh/id_rsa` sẽ lọt qua vì chuỗi bắt đầu bằng `~/Movies`.
2. Dùng `Path.is_relative_to(root)` để so sánh theo thành phần đường dẫn, không so chuỗi. So chuỗi `startswith` sẽ coi `/Users/an/Movies-secret` là nằm trong `/Users/an/Movies`.
3. Trả về `False` nếu không khớp root nào, và tool raise `ToolError` với thông điệp rõ ràng để Claude biết vì sao bị từ chối.

### Ba tool cho Claude

| Tool | Việc làm |
|---|---|
| `list_roots` | Trả danh sách thư mục được phép, để Claude biết bắt đầu tìm ở đâu |
| `read_dir` | Liệt kê file trong một thư mục, sau khi kiểm tra `is_path_allowed` |
| `convert_video` | Chuyển định dạng video, cũng kiểm tra đường dẫn trước |

Với câu "Chuyển biking.mp4 sang mov", Claude sẽ gọi lần lượt `list_roots` → `read_dir` → `convert_video` với đường dẫn đầy đủ.

## Ví dụ code

Server `video_server.py`:

```python
from pathlib import Path
from typing import Annotated
from urllib.parse import unquote, urlparse

from mcp.server import MCPServer
from mcp.server.mcpserver import ListRoots, Resolve
from mcp.server.mcpserver.exceptions import ToolError
from mcp.types import ListRootsResult

mcp = MCPServer("VideoMCP")


def workspace_roots() -> ListRoots:
    """Resolver: yêu cầu SDK hỏi client danh sách roots."""
    return ListRoots()


# Kiểu dùng chung cho mọi tool cần roots; không xuất hiện trong input schema
Roots = Annotated[ListRootsResult, Resolve(workspace_roots)]


def root_paths(roots: ListRootsResult) -> list[Path]:
    """Đổi URI file:// thành đường dẫn tuyệt đối."""
    return [Path(unquote(urlparse(str(r.uri)).path)).resolve() for r in roots.roots]


def is_path_allowed(path: str, roots: ListRootsResult) -> bool:
    """Chỉ cho phép đường dẫn nằm trong một root, sau khi chuẩn hoá."""
    target = Path(path).expanduser().resolve()  # xử lý .., ~ và symlink
    return any(target.is_relative_to(root) for root in root_paths(roots))


@mcp.tool()
async def list_roots(roots: Roots) -> list[str]:
    """Liệt kê các thư mục người dùng cho phép truy cập."""
    return [str(p) for p in root_paths(roots)]


@mcp.tool()
async def read_dir(path: str, roots: Roots) -> list[str]:
    """Liệt kê tên file trong một thư mục được phép."""
    if not is_path_allowed(path, roots):
        raise ToolError(f"Không được phép truy cập {path}. Hãy gọi list_roots trước.")
    return sorted(p.name for p in Path(path).expanduser().iterdir())


@mcp.tool()
async def convert_video(input_path: str, output_format: str, roots: Roots) -> str:
    """Chuyển video sang định dạng khác (ví dụ mov, mp4)."""
    if not is_path_allowed(input_path, roots):
        raise ToolError(f"Không được phép truy cập {input_path}")
    output = Path(input_path).with_suffix(f".{output_format}")
    # Thực tế sẽ gọi ffmpeg ở đây
    return f"Đã chuyển thành {output}"


if __name__ == "__main__":
    mcp.run(transport="stdio")
```

Client `main.py`:

```python
import sys
from pathlib import Path

import anyio
from pydantic import FileUrl

from mcp import Client, StdioServerParameters
from mcp.client import ClientRequestContext
from mcp.types import ListRootsResult, Root

# Thư mục người dùng chọn, lấy từ dòng lệnh: uv run main.py ~/Movies ~/Desktop
SHARED = [Path(arg).expanduser().resolve() for arg in sys.argv[1:]]


async def list_roots_callback(context: ClientRequestContext) -> ListRootsResult:
    return ListRootsResult(
        roots=[Root(uri=FileUrl(p.as_uri()), name=p.name) for p in SHARED if p.is_dir()]
    )


async def main() -> None:
    server = StdioServerParameters(command="uv", args=["run", "video_server.py"])
    async with Client(server, list_roots_callback=list_roots_callback) as client:
        result = await client.call_tool("list_roots", {})
        print(result.content)
        # Phần còn lại: vòng lặp agent như W3-B7-06


if __name__ == "__main__":
    anyio.run(main)
```

## Lưu ý

- Bài walkthrough gốc là video dùng SDK bản 1, nơi server gọi `ctx.session.list_roots()`. Ở SDK bản 2, hàm này vẫn còn nhưng phát cảnh báo deprecated và chỉ chạy trên kết nối kiểu cũ; dạng `ListRoots` + `Resolve` là cách được hỗ trợ.
- Roots đã deprecated từ đặc tả `2026-07-28`. Thiết kế mới có thể truyền thẳng danh sách thư mục cho server lúc khởi động, ví dụ `args=["run", "video_server.py", "--allow", "~/Movies"]`, và vẫn dùng nguyên hàm `is_path_allowed()`.
- `Path.resolve()` theo symlink. Nếu trong root có symlink trỏ ra ngoài, kiểm tra trên đường dẫn đã resolve sẽ chặn đúng.
- Client không nên tự động chia sẻ thư mục home; hãy để người dùng chọn.

## Tự kiểm tra

1. Vì sao `is_path_allowed()` phải gọi `resolve()` trước khi so sánh?
   - A. Để chạy nhanh hơn.
   - B. Để xử lý `..` và symlink, tránh đường dẫn thoát ra ngoài root (path traversal).
   - C. Vì `is_relative_to` chỉ nhận chuỗi.
   - D. Để đổi đường dẫn thành URI.
2. Root là `/Users/an/Movies`. Vì sao không nên kiểm tra bằng `path.startswith("/Users/an/Movies")`?
   - A. `startswith` không hỗ trợ tiếng Việt.
   - B. `/Users/an/Movies-secret/a.mp4` cũng khớp chuỗi dù nằm ngoài root.
   - C. `startswith` phân biệt hoa thường.
   - D. Không có lý do, hai cách tương đương.
3. Trong SDK bản 2, tool lấy danh sách roots bằng cách nào được hỗ trợ?
   - A. Đọc biến môi trường `MCP_ROOTS`.
   - B. Khai báo tham số `Annotated[ListRootsResult, Resolve(...)]` với resolver trả `ListRoots()`.
   - C. Gọi `roots/list` từ Claude.
   - D. Đọc resource `roots://all`.

<details>
<summary>Đáp án</summary>

1. B: so sánh trên đường dẫn chưa chuẩn hoá có thể bị lừa bởi `..` hoặc symlink.
2. B: phải so theo thành phần đường dẫn, ví dụ `is_relative_to`.
3. B: SDK hỏi client trước khi chạy tool và tiêm `ListRootsResult` vào tham số.

</details>

## Nguồn

- [Roots walkthrough](https://academy.claude.com/courses/model-context-protocol-advanced-topics/roots-walkthrough)
- [MCP Python SDK: Sampling and roots](https://py.sdk.modelcontextprotocol.io/handlers/sampling-and-roots/)
- [MCP Python SDK: Client callbacks](https://py.sdk.modelcontextprotocol.io/client/callbacks/)
- Viết dựa trên tài liệu chính thức, không xem được nội dung bài giảng (bài walkthrough là video).

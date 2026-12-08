# W3-B7-03 · Dựng dự án chatbot dùng MCP (Project setup)

> **Khoá:** Building with the Claude API · **Bài gốc:** Project setup ([link](https://academy.claude.com/courses/building-with-the-claude-api/project-setup)) · **Đọc:** ~5 phút

## Bạn sẽ học được gì

- Mô tả được dự án mẫu xuyên suốt module: chatbot dòng lệnh làm việc với tài liệu qua MCP.
- Biết vai trò của ba file chính `main.py`, `mcp_client.py`, `mcp_server.py`.
- Tạo môi trường Python bằng `uv`, cài SDK `mcp` và `anthropic`, cấu hình API key.
- Tránh lỗi kinh điển của server STDIO: ghi ra stdout.

## Nội dung chính

### Dự án mẫu

Cả module xây một chatbot chạy trong terminal. Người dùng chat với Claude về một bộ tài liệu nhỏ lưu trong bộ nhớ (một dictionary từ mã tài liệu sang nội dung, ví dụ `report.pdf`, `plan.md`). Chatbot có thể đọc và sửa tài liệu nhờ một MCP server tự viết.

Điểm đáng chú ý: trong dự án này **bạn viết cả client lẫn server**. Ngoài thực tế, thường bạn chỉ viết một trong hai: hoặc viết server để người khác dùng, hoặc viết client để dùng server có sẵn. Làm cả hai giúp bạn thấy hết hai phía của giao thức.

### Ba file chính

| File | Vai trò | Bài sẽ hoàn thiện |
|---|---|---|
| `mcp_server.py` | MCP server: giữ dữ liệu tài liệu, khai báo tool, resource, prompt | W3-B7-04, 07, 09 |
| `mcp_client.py` | MCP client: kết nối server, liệt kê và gọi tool, đọc resource, lấy prompt | W3-B7-06, 08, 10 |
| `main.py` | Vòng lặp chat: đọc câu hỏi, gọi Claude, chạy tool qua client, in câu trả lời | Có sẵn |

Ngoài ra có file `.env` chứa `ANTHROPIC_API_KEY`. `main.py` đọc biến môi trường này để tạo client `anthropic`. Không commit file `.env` lên git.

### Cài đặt môi trường

Tài liệu MCP khuyên dùng `uv`, công cụ quản lý dự án Python nhanh. Các bước:

```bash
uv init doc-chat
cd doc-chat
uv add "mcp[cli]" anthropic python-dotenv
echo 'ANTHROPIC_API_KEY=sk-ant-...' > .env
uv run main.py
```

- Phần `[cli]` cài thêm lệnh `mcp`, dùng ở bài W3-B7-05 để mở công cụ kiểm tra server.
- `uv run` tự kích hoạt môi trường ảo, bạn không cần `source .venv/bin/activate`.
- Không dùng `uv` thì tạo venv và `pip install` tương ứng, rồi chạy `python main.py`.

### Kiểm tra mốc ban đầu

Trước khi viết tool nào, chạy chatbot và hỏi một câu bạn biết chắc đáp án, ví dụ "1 + 1 bằng mấy?". Nếu Claude trả lời được, nghĩa là API key, môi trường và vòng lặp chat đều ổn. Sau đó mọi lỗi phát sinh sẽ nằm ở phần MCP bạn mới thêm, dễ khoanh vùng hơn.

### Không ghi ra stdout trong server STDIO

Khi client chạy server như tiến trình con, stdout của server **là kênh truyền thông điệp JSON-RPC**. Một lệnh `print()` trong server sẽ chèn chữ lạ vào luồng đó và làm hỏng kết nối, thường với thông báo lỗi khó hiểu. Muốn ghi log thì dùng module `logging` (mặc định ghi ra stderr). Server chạy qua HTTP thì không gặp vấn đề này.

## Ví dụ code

Bộ khung `mcp_server.py` cho dự án, theo MCP Python SDK bản 2. Bài sau sẽ thêm tool vào.

```python
import logging

from mcp.server import MCPServer

# Log ra stderr, không bao giờ print() trong server STDIO
logging.basicConfig(level=logging.WARNING)
logger = logging.getLogger(__name__)

mcp = MCPServer("DocumentMCP")

# Dữ liệu mẫu lưu trong bộ nhớ: mã tài liệu -> nội dung
docs: dict[str, str] = {
    "report.pdf": "Báo cáo quý 3: doanh thu tăng 12%, chi phí giữ nguyên.",
    "plan.md": "Kế hoạch triển khai gồm ba giai đoạn trong sáu tháng.",
    "spec.txt": "Đặc tả kỹ thuật cho hệ thống chấm công mới.",
}

# Tool, resource, prompt sẽ được khai báo ở các bài sau

if __name__ == "__main__":
    # STDIO: client khởi chạy file này như tiến trình con
    mcp.run(transport="stdio")
```

## Lưu ý

- Bài giảng cài `"mcp[cli]<2"` và dùng `FastMCP` vì code mẫu viết cho SDK bản 1. Bài này theo tài liệu hiện hành: SDK bản 2 đổi tên thành `MCPServer` (`from mcp.server import MCPServer`). Import `mcp.server.fastmcp` sẽ lỗi trên bản 2. Nếu chạy code gốc của khoá học, hãy giữ đúng ràng buộc `<2`.
- SDK bản 2 không còn tự đọc biến `MCP_*` hay file `.env` cho cấu hình server. Biến `ANTHROPIC_API_KEY` vẫn do code của bạn (hoặc `python-dotenv`) nạp như bình thường.
- Tài liệu SDK yêu cầu Python 3.10 trở lên. Lệnh `mcp dev` cần Node.js để chạy công cụ kiểm tra.

## Tự kiểm tra

1. Trong dự án mẫu, file nào khai báo tool đọc và sửa tài liệu?
   - A. `main.py`
   - B. `mcp_client.py`
   - C. `mcp_server.py`
   - D. `.env`
2. Server chạy qua STDIO bị lỗi kết nối ngay sau khi bạn thêm `print("đã khởi động")`. Nguyên nhân?
   - A. `print` chặn event loop.
   - B. stdout là kênh JSON-RPC, chữ in ra làm hỏng thông điệp.
   - C. STDIO không hỗ trợ tiếng Việt.
   - D. Thiếu `ANTHROPIC_API_KEY`.
3. Vì sao nên hỏi một câu đơn giản như "1 + 1 bằng mấy?" trước khi viết tool?
   - A. Để làm nóng cache prompt.
   - B. Để xác nhận API key và vòng lặp chat chạy được, khoanh vùng lỗi về sau.
   - C. Vì MCP server cần một request đầu tiên để khởi tạo.
   - D. Để Claude ghi nhớ ngữ cảnh.

<details>
<summary>Đáp án</summary>

1. C: server giữ dữ liệu và khai báo tool; client chỉ gọi tool.
2. B: trong STDIO, stdout dành riêng cho thông điệp giao thức; log phải ra stderr.
3. B: có mốc chạy được thì lỗi sau đó chắc chắn nằm ở phần MCP mới thêm.

</details>

## Nguồn

- [Project setup](https://academy.claude.com/courses/building-with-the-claude-api/project-setup)
- [Build an MCP server](https://modelcontextprotocol.io/docs/develop/build-server)
- [MCP Python SDK](https://py.sdk.modelcontextprotocol.io/)

# W1-B6-08 · Code execution và Files API (Code execution and the Files API)

> **Khoá:** Building with the Claude API · **Bài gốc:** Code execution and the Files API ([link](https://academy.claude.com/courses/building-with-the-claude-api/code-execution-and-the-files-api)) · **Đọc:** ~8 phút

## Bạn sẽ học được gì

- Tải file lên Files API một lần rồi tham chiếu bằng `file_id` trong nhiều request.
- Bật code execution để Claude tự viết và chạy Python trong sandbox của Anthropic.
- Kết hợp hai tính năng: đưa file CSV vào sandbox, nhận lại biểu đồ do Claude tạo.

## Nội dung chính

### Files API: tải lên một lần, dùng nhiều lần

Ở [W1-B6-02](02-image-support.md) và [W1-B6-03](03-pdf-support.md), ảnh và PDF được gửi dạng base64 ngay trong request. Cách này kém khi file lớn hoặc dùng lại nhiều lần, vì phải gửi lại toàn bộ byte mỗi lần.

**Files API** cho bạn tải file lên trước, nhận về metadata có `id` duy nhất, rồi dùng id đó trong các request sau. Loại block phụ thuộc loại file:

| Loại file | Content block | Ghi chú |
|---|---|---|
| PDF, văn bản thuần | `document` với `source: {"type": "file", "file_id": ...}` | Bật được citations |
| JPEG, PNG, GIF, WebP | `image` với `source: {"type": "file", "file_id": ...}` | |
| Dữ liệu cho code xử lý (CSV, Excel...) | `container_upload` với `file_id` | Đưa file vào sandbox code execution |

File `.csv` hay `.md` cũng có thể gửi bằng block `document` nếu tải lên với MIME `text/plain`; khi đó Claude chỉ đọc chữ, không chạy code trên dữ liệu.

Một số điểm cần nhớ:

- Files API **đã ra khỏi beta**: dùng `client.files.*`, không cần beta header.
- Upload, download, liệt kê, xoá đều miễn phí. Nội dung file dùng trong request vẫn tính như input token.
- Mỗi file tối đa 500 MB, mỗi tổ chức tối đa 1 TB. File không sửa được sau khi tải lên; muốn đổi thì tải file mới.
- File tồn tại đến khi bạn xoá, hoặc đến thời điểm hết hạn nếu bạn đặt `expires_in_seconds` khi tải lên.
- File bạn tự tải lên **không tải về được**. Chỉ file do code execution hoặc skill tạo ra mới tải về được.
- File thuộc về **workspace**, không thuộc về người dùng hay cuộc hội thoại. Mọi API key trong workspace đều đọc được. Ứng dụng nhiều khách hàng nên tách workspace theo khách hàng, và không nhận `file_id` từ nguồn không tin cậy.

### Code execution: tool phía server

Code execution là một **tool phía server**: bạn chỉ khai báo `{"type": "code_execution_20250825", "name": "code_execution"}`, không viết hàm thực thi. Claude tự quyết định có cần chạy code hay không. Code chạy trong container cách ly của Anthropic, và kết quả quay lại cho Claude ngay trong cùng request. Bạn không phải gửi `tool_result`.

Khi có tool này, Claude dùng hai tool con: `bash_code_execution` (chạy lệnh shell) và `text_editor_code_execution` (tạo, xem, sửa file). Trong phản hồi bạn sẽ thấy block `server_tool_use` (lệnh Claude chạy), block `bash_code_execution_tool_result` (stdout, stderr, mã thoát), và block `text` (giải thích của Claude).

Đặc điểm của sandbox:

- **Không có mạng**: không gọi API ngoài, không cài thêm thư viện. Chỉ có thư viện cài sẵn.
- Python 3.11, 5 GiB RAM, 5 GiB ổ đĩa, 1 CPU.
- Claude có thể chạy code nhiều lần trong một cuộc hội thoại.
- Container trả về `container.id`; truyền lại id này để giữ các file đã tạo. Container hết hạn sau 30 ngày.

Chi phí: mỗi tổ chức có 1.550 giờ miễn phí mỗi tháng, sau đó $0,05 mỗi giờ mỗi container. Code execution miễn phí khi dùng cùng web search hoặc web fetch bản mới trong cùng request.

### Kết hợp: phân tích dữ liệu

Vì sandbox không có mạng, Files API là đường chính để đưa dữ liệu vào và lấy kết quả ra. Quy trình trong bài giảng (phân tích tỷ lệ huỷ của một dịch vụ streaming từ file CSV):

1. Tải `streaming.csv` lên Files API.
2. Gửi tin nhắn gồm block `container_upload` chứa `file_id` và câu hỏi.
3. Claude viết và chạy code phân tích, có thể chạy nhiều lần.
4. File Claude tạo (biểu đồ, báo cáo) trả về dạng `file_id` trong kết quả tool.
5. Bạn tải file đó về bằng Files API.

Ngoài phân tích dữ liệu, cách này dùng được cho xử lý ảnh, đọc tài liệu, tính toán, mô phỏng và tạo báo cáo.

## Ví dụ code

```python
from pathlib import Path
import anthropic

client = anthropic.Anthropic()

# 1. Tải CSV lên một lần (không cần beta header)
uploaded = client.files.upload(file=Path("streaming.csv"))

# 2-3. Gửi file vào sandbox và yêu cầu phân tích
response = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=8000,
    tools=[{"type": "code_execution_20250825", "name": "code_execution"}],
    messages=[
        {
            "role": "user",
            "content": [
                {"type": "container_upload", "file_id": uploaded.id},
                {
                    "type": "text",
                    "text": "Phân tích yếu tố dẫn đến việc khách huỷ dịch vụ. "
                            "Vẽ ít nhất một biểu đồ và lưu vào $OUTPUT_DIR.",
                },
            ],
        }
    ],
)

# 4. Lấy file_id của file Claude tạo ra
file_ids = []
for block in response.content:
    if block.type == "bash_code_execution_tool_result" and block.content.type == "bash_code_execution_result":
        for out in block.content.content:
            if getattr(out, "file_id", None):
                file_ids.append(out.file_id)
    elif block.type == "text":
        print(block.text)

# 5. Tải file về
for fid in file_ids:
    meta = client.files.retrieve_metadata(fid)
    client.files.download(fid).write_to_file(meta.filename)
    print("Đã tải:", meta.filename)
```

## Lưu ý

- **Khác bài giảng:** bài giảng dùng hàm phụ trợ `upload()` và `download_file()` của khoá học. Code trên dùng SDK trực tiếp: `client.files.upload`, `client.files.retrieve_metadata`, `client.files.download`. Bài giảng gọi block chứa file là `bash_code_execution_output`; tài liệu hiện hành chỉ ghi các block này nằm trong `content` của kết quả, nên code kiểm tra trường `file_id`.
- `code_execution_20250825` vẫn là phiên bản hiện hành. Hai bản mới hơn (`20260120`, `20260521`) thêm khả năng giữ trạng thái REPL và programmatic tool calling. Không bản nào cần beta header.
- Câu bẫy: "code execution chạy trên máy của bạn". Sai. Đây là tool phía server, khác với client tool như `bash` mà bạn tự chạy (xem [W1-A07](../A-claude-platform-101/07-built-in-tools.md)).
- Câu bẫy: "Claude có thể `pip install` thư viện mới trong sandbox". Sai. Sandbox không có mạng.
- Claude chỉ trả file nằm ở thư mục cấp cao nhất của `$OUTPUT_DIR`. Nếu cần nhận file, hãy dặn Claude lưu hoặc copy vào đó.

## Tự kiểm tra

1. Gửi file CSV vào sandbox code execution dùng block nào?
   - A. `document` với `media_type: "text/csv"`.
   - B. `container_upload` với `file_id`.
   - C. `image`.
   - D. `tool_result`.
2. Claude cần dữ liệu tỷ giá mới nhất từ một API công khai trong lúc chạy code. Điều gì xảy ra?
   - A. Sandbox gọi API bình thường.
   - B. Không được, vì sandbox không có mạng; bạn phải đưa dữ liệu vào qua Files API hoặc dùng tool khác.
   - C. Phải bật beta header cho mạng.
   - D. Claude tự chuyển sang web search.
3. Bạn tải `report.pdf` lên Files API rồi muốn tải lại file đó về. Kết quả?
   - A. Tải về bình thường.
   - B. Không được: file tự tải lên không tải về được, chỉ file do code execution hoặc skill tạo mới tải về được.
   - C. Phải trả phí tải về.
   - D. Chỉ tải được trong 5 phút đầu.

<details>
<summary>Đáp án</summary>

1. B: `container_upload` đưa file vào container để code đọc được.
2. B: sandbox cách ly hoàn toàn khỏi mạng.
3. B: `downloadable` là `false` với file bạn tải lên.

</details>

## Nguồn

- [Building with the Claude API · Code execution and the Files API](https://academy.claude.com/courses/building-with-the-claude-api/code-execution-and-the-files-api)
- [Code execution tool](https://platform.claude.com/docs/en/agents-and-tools/tool-use/code-execution-tool)
- [Files API](https://platform.claude.com/docs/en/build-with-claude/files)

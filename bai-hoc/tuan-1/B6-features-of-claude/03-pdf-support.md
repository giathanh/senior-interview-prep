# W1-B6-03 · Gửi PDF cho Claude (PDF support)

> **Khoá:** Building with the Claude API · **Bài gốc:** PDF support ([link](https://academy.claude.com/courses/building-with-the-claude-api/pdf-support)) · **Đọc:** ~5 phút

## Bạn sẽ học được gì

- Gửi file PDF cho Claude bằng block `document`, chỉ cần sửa vài chỗ so với code gửi ảnh.
- Hiểu vì sao Claude đọc được cả biểu đồ, bảng trong PDF, và chi phí token của mỗi trang.
- Nắm giới hạn về số trang, kích thước request và các cách xử lý PDF lớn.

## Nội dung chính

### Từ ảnh sang PDF: đổi bốn chỗ

Bài giảng nhấn mạnh code gửi PDF gần như giống hệt code gửi ảnh ở [W1-B6-02](02-image-support.md). Bạn chỉ đổi:

| | Ảnh | PDF |
|---|---|---|
| File đọc vào | `.png` | `.pdf` |
| Tên biến | `image_bytes` | `file_bytes` |
| `type` của block | `image` | `document` |
| `media_type` | `image/png` | `application/pdf` |

Ví dụ trong bài giảng: gửi bốn trang trích từ bài Wikipedia về Trái Đất và yêu cầu tóm tắt trong một câu.

Giống ảnh, `source` của block `document` có ba dạng: `base64`, `url` (PDF có link công khai) và `file` (tham chiếu `file_id` từ Files API, xem [W1-B6-08](08-code-execution-and-the-files-api.md)).

### Claude "nhìn" PDF như thế nào

Claude không chỉ trích chữ. Với mỗi trang, hệ thống làm hai việc:

1. Chuyển trang thành **ảnh**.
2. Trích **văn bản** của trang và gửi kèm ảnh đó.

Nhờ nhận cả chữ lẫn ảnh, Claude hiểu được văn bản, hình và biểu đồ nhúng trong trang, bảng và quan hệ giữa các ô, cũng như cấu trúc và định dạng tài liệu. Bạn có thể hỏi "biểu đồ ở trang 3 cho thấy xu hướng gì?", điều mà công cụ trích chữ thuần không làm được.

Cũng vì PDF dựa trên khả năng đọc ảnh, mọi giới hạn của vision (ảnh mờ, xoay, chữ quá nhỏ) cũng áp dụng cho PDF.

### Chi phí và giới hạn

- **Token chữ:** mỗi trang thường 1.500–3.000 token tuỳ mật độ chữ.
- **Token ảnh:** mỗi trang tối đa 1.568 token, trên mọi model.
- Không có phí riêng cho PDF; tính theo giá input token thông thường.
- Tối đa **600 trang** mỗi request (100 trang khi context window của request dưới 1M token).
- Request tối đa 128 MB trên Claude API, tính cả nội dung khác gửi kèm.
- PDF phải là file chuẩn, không có mật khẩu hay mã hoá.

PDF dày đặc (chữ nhỏ, nhiều bảng, nhiều hình) có thể làm đầy context window trước khi chạm giới hạn trang. Khi đó, hãy chia PDF thành nhiều phần.

### Làm tốt hơn với PDF

- Đặt PDF **trước** câu hỏi trong tin nhắn.
- Xoay trang về đúng chiều; dùng font chuẩn, chữ rõ ràng.
- Khi nhắc số trang trong prompt, dùng số trang hiển thị trong trình đọc PDF.
- Hỏi nhiều câu về cùng một PDF thì bật prompt caching (xem [W1-B6-05](05-prompt-caching.md)).
- Xử lý số lượng lớn không cần kết quả ngay thì dùng Batch API.
- File `.txt`, `.md`, `.csv` gửi được trong block `document` dưới dạng văn bản thuần. File `.docx` hoặc `.xlsx` thì phải đổi sang văn bản hoặc PDF trước.

## Ví dụ code

```python
import base64
import anthropic

client = anthropic.Anthropic()

with open("earth.pdf", "rb") as f:
    file_bytes = base64.standard_b64encode(f.read()).decode("utf-8")

response = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=1024,
    messages=[
        {
            "role": "user",
            "content": [
                # Khác ảnh: type "document" và media_type "application/pdf"
                {
                    "type": "document",
                    "source": {
                        "type": "base64",
                        "media_type": "application/pdf",
                        "data": file_bytes,
                    },
                },
                {"type": "text", "text": "Tóm tắt tài liệu này trong đúng một câu."},
            ],
        }
    ],
)

print(next(b.text for b in response.content if b.type == "text"))
```

## Lưu ý

- Bài giảng không nêu giới hạn số trang hay dung lượng. Các con số trong bài này lấy từ tài liệu hiện hành (11/2026).
- Câu bẫy: "PDF chỉ được trích chữ, nên Claude không đọc được biểu đồ". Sai. Mỗi trang được gửi cả dạng ảnh, nên Claude phân tích được hình và biểu đồ.
- Câu bẫy: "PDF tốn phí riêng". Sai. Chỉ tính token input như bình thường, nhưng mỗi trang tốn cả token chữ lẫn token ảnh, nên PDF dài rất tốn.
- Giới hạn 600 trang và 128 MB áp dụng cho **toàn bộ request**, không riêng một file. Dùng Files API giúp request nhẹ hơn nhưng không vượt được giới hạn trang.

## Tự kiểm tra

1. Đã có code gửi ảnh PNG. Muốn gửi PDF, phải đổi gì?
   - A. Đổi endpoint sang `/v1/documents`.
   - B. Đổi `type` của block thành `document` và `media_type` thành `application/pdf`.
   - C. Thêm beta header cho PDF.
   - D. Chuyển PDF sang ảnh bằng code của bạn.
2. Vì sao Claude trả lời được câu hỏi về biểu đồ trong PDF?
   - A. Claude đoán dựa trên chú thích biểu đồ.
   - B. Mỗi trang được chuyển thành ảnh và gửi kèm văn bản trích ra.
   - C. Claude chạy OCR bằng code execution.
   - D. Biểu đồ được chuyển thành bảng số liệu.
3. Một hợp đồng 900 trang cần phân tích trong một request. Điều gì xảy ra?
   - A. Chạy bình thường nếu dùng Files API.
   - B. Vượt giới hạn 600 trang mỗi request; cần chia thành nhiều phần.
   - C. Claude tự bỏ qua 300 trang cuối.
   - D. Chỉ cần tăng `max_tokens`.

<details>
<summary>Đáp án</summary>

1. B: bốn thay đổi trong bài giảng, quan trọng nhất là `type` và `media_type`.
2. B: PDF được xử lý bằng cả chữ và ảnh của từng trang.
3. B: giới hạn trang tính trên cả request, Files API không thay đổi điều này.

</details>

## Nguồn

- [Building with the Claude API · PDF support](https://academy.claude.com/courses/building-with-the-claude-api/pdf-support)
- [PDF support](https://platform.claude.com/docs/en/build-with-claude/pdf-support)

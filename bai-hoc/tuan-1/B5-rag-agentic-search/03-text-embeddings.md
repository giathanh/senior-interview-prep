# W1-B5-03 · Embedding văn bản (Text embeddings)

> **Khoá:** Building with the Claude API · **Bài gốc:** Text embeddings ([link](https://academy.claude.com/courses/building-with-the-claude-api)) · **Đọc:** ~5 phút

## Bạn sẽ học được gì

- Giải thích được embedding (vector ngữ nghĩa) hoạt động thế nào để tìm văn bản tương đồng theo ý nghĩa.
- Biết rõ Anthropic không có API embedding riêng và cách dùng nhà cung cấp Voyage AI theo tài liệu chính thức.
- Sử dụng đúng `input_type` và đo độ tương đồng giữa câu hỏi với các đoạn tài liệu bằng Python.

## Nội dung chính

### Embedding là gì và vì sao cần

**Embedding (vector ngữ nghĩa)** biểu diễn một đoạn văn bản thành mảng số thực nhiều chiều (ví dụ 1.024 số). Các đoạn có ý nghĩa gần nhau nằm gần nhau trong không gian vector, dù dùng từ ngữ khác nhau (như *"huỷ đơn"* và *"hoàn tiền mua hàng"*).

Nhờ đó, hệ thống RAG (truy xuất rồi sinh) thực hiện được **semantic search (tìm kiếm ngữ nghĩa)** thay vì chỉ khớp đúng từng từ khoá.

### Nhà cung cấp embedding khi làm việc với Claude

Anthropic **không cung cấp model hay API embedding riêng**. Tài liệu chính thức của Claude (cùng các bài thực hành của khoá học) hướng dẫn dùng **Voyage AI** (hiện thuộc MongoDB, gọi qua gói Python `voyageai` hoặc Atlas Embedding API với biến `VOYAGE_API_KEY`). Bạn vẫn có thể chọn nhà cung cấp khác tuỳ bài toán.

| Model Voyage AI (thế hệ 4) | Chiều vector | Phù hợp cho |
|---|---|---|
| `voyage-4-large` | 1024 (tuỳ chọn 256–2048) | Chất lượng truy xuất đa ngôn ngữ cao nhất |
| `voyage-4` | 1024 (tuỳ chọn 256–2048) | Cân bằng giữa độ chính xác và chi phí |
| `voyage-4-lite` | 1024 (tuỳ chọn 256–2048) | Tối ưu độ trễ và chi phí |
| `voyage-code-4` | 1024 (tuỳ chọn 256–2048) | Truy xuất mã nguồn và tác vụ lập trình |

Ngoài ra còn có `voyage-context-4` cho đoạn gắn ngữ cảnh và `voyage-4-nano` mã nguồn mở tự vận hành.

### Tham số `input_type` và đo độ tương đồng

Khi gọi API nhúng cho bài toán tìm kiếm, hãy truyền đúng `input_type`:

- `input_type="document"`: dùng cho các đoạn tài liệu khi lập chỉ mục.
- `input_type="query"`: dùng cho câu hỏi của người dùng lúc truy vấn.

Để tìm đoạn gần câu hỏi nhất, bạn đo **cosine similarity (độ tương đồng cosin)** hoặc tích vô hướng (dot product). Vector của Voyage AI đã chuẩn hoá độ dài bằng 1, nên tích vô hướng cho kết quả giống hệt cosine similarity và tính nhanh hơn.

## Ví dụ code

```python
import numpy as np
import voyageai

# Đọc khoá từ biến môi trường VOYAGE_API_KEY
vo = voyageai.Client()

documents = [
    "Chính sách hoàn tiền áp dụng trong vòng 14 ngày kể từ lúc nhận hàng.",
    "Thời gian bảo trì hệ thống diễn ra lúc 2:00 sáng Chủ nhật hằng tuần.",
    "Hạn mức gọi API mặc định là 60 request mỗi phút cho gói cơ bản.",
]

# Nhúng tài liệu với input_type="document"
doc_embeddings = vo.embed(
    documents,
    model="voyage-4",
    input_type="document",
).embeddings

query = "Tôi có bao nhiêu ngày để trả hàng lấy lại tiền?"

# Nhúng câu hỏi với input_type="query"
query_embedding = vo.embed(
    [query],
    model="voyage-4",
    input_type="query",
).embeddings[0]

# Vector Voyage AI đã chuẩn hoá độ dài 1 nên dot product bằng cosine similarity
scores = np.dot(doc_embeddings, query_embedding)
best_idx = int(np.argmax(scores))
print(documents[best_idx])
```

## Lưu ý

- **Không gọi `anthropic` SDK để tạo embedding:** Anthropic không có endpoint `/v1/embeddings`. Đề thi thường kiểm tra điểm này khi hỏi cách dựng RAG cùng Claude.
- **Nhất quán một model embedding:** Tài liệu và câu hỏi bắt buộc nhúng bằng cùng một model và cùng số chiều vector; nếu đổi model, bạn phải lập lại chỉ mục toàn bộ kho.
- **Giới hạn tìm kiếm thuần ngữ nghĩa:** Embedding có thể bỏ sót mã lỗi, tên hàm hoặc mã sản phẩm chính xác — đó là lý do các bài sau kết hợp thêm tìm kiếm từ khoá BM25.

## Tự kiểm tra

1. Khi dựng hệ thống RAG với Claude API, bạn lấy text embedding từ đâu?
   - A. Gọi trực tiếp endpoint `client.embeddings.create()` của Anthropic.
   - B. Dùng nhà cung cấp embedding bên ngoài như Voyage AI (được tài liệu Claude khuyến nghị).
   - C. Trích xuất từ tham số `thinking` của `claude-opus-5-5`.
   - D. Lấy trực tiếp từ `prompt caching`.

2. Vì sao cần truyền `input_type="document"` cho tài liệu và `input_type="query"` cho câu hỏi khi dùng Voyage AI?
   - A. Để nén số lượng chiều vector xuống còn 16 chiều.
   - B. Để model tối ưu biểu diễn vector phù hợp vai trò tìm kiếm giữa câu hỏi ngắn và đoạn tài liệu.
   - C. Vì API từ chối chạy nếu thiếu `input_type`.
   - D. Để bỏ qua bước chia đoạn văn bản.

3. Với vector Voyage AI đã chuẩn hoá độ dài bằng 1, phép tính nào cho thứ tự xếp hạng giống hệt cosine similarity nhưng nhanh hơn?
   - A. Tích vô hướng (dot product).
   - B. Tổng độ dài chuỗi ký tự.
   - C. Đếm số từ trùng khớp tuyệt đối.
   - D. Phép chia lấy dư giữa hai mảng.

<details>
<summary>Đáp án</summary>

1. B: Anthropic không cung cấp API embedding riêng; tài liệu chính thức hướng dẫn kết hợp các nhà cung cấp như Voyage AI.
2. B: `input_type` giúp model định vị câu hỏi và tài liệu phù hợp hơn trong không gian tìm kiếm bất đối xứng.
3. A: Khi vector có chuẩn bằng 1, cosine similarity rút gọn thành tích vô hướng, tiết kiệm phép tính căn bậc hai và chia chuẩn.

</details>

## Nguồn

- [Building with the Claude API](https://academy.claude.com/courses/building-with-the-claude-api)
- [Embeddings — Claude Docs](https://platform.claude.com/docs/en/build-with-claude/embeddings)
- Viết dựa trên tài liệu chính thức, không xem được nội dung bài giảng.

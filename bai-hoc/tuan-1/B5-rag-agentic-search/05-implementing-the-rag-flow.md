# W1-B5-05 · Triển khai luồng RAG bằng Python (Implementing the RAG flow)

> **Khoá:** Building with the Claude API · **Bài gốc:** Implementing the RAG flow ([link](https://academy.claude.com/courses/building-with-the-claude-api)) · **Đọc:** ~5 phút

## Bạn sẽ học được gì

- Viết được lớp `VectorIndex` đơn giản bằng Python kết hợp Voyage AI và NumPy để lưu và tìm `top-K` đoạn.
- Truyền đoạn truy xuất cho `claude-opus-5-5` bằng khối `search_result` (có hỗ trợ trích dẫn) hoặc thẻ XML.
- Nhận diện các chi tiết cần xử lý khi đưa pipeline RAG (truy xuất rồi sinh) vào thực tế như nhúng theo lô và ngưỡng điểm.

## Nội dung chính

### Ba thành phần của bản triển khai tối thiểu

Để chạy trọn luồng RAG, ứng dụng của bạn chỉ cần ba khối rõ ràng:

1. **Hàm chia đoạn (chunking):** Cắt tài liệu thành danh sách bản ghi gồm `source` (nguồn), `title` (tiêu đề) và `text` (nội dung).
2. **Kho vector (`VectorIndex`):** Nhúng hàng loạt đoạn bằng Voyage AI (`input_type="document"`), lưu ma trận vector và cung cấp hàm `search(query, k)` dùng tích vô hướng (`np.dot`).
3. **Hàm gọi Claude:** Đóng gói `top-K` đoạn tìm được vào tin nhắn `user`, kèm system prompt (chỉ dẫn chung) yêu cầu chỉ dựa vào nguồn cung cấp.

### Gửi ngữ cảnh bằng `search_result` hay thẻ XML

Khi truyền kết quả truy xuất cho Claude API, bạn có hai cách phổ biến:

- **Khối `search_result`:** Chuẩn của Claude API cho RAG; mỗi khối chứa `source`, `title`, `content` và có thể bật `"citations": {"enabled": True}` để model tự gắn trích dẫn chính xác về nguồn gốc.
- **Thẻ XML (như `<context>`):** Gọn nhẹ, dễ đọc khi bạn không cần trích dẫn tự động hoặc muốn kết hợp thêm metadata tuỳ chỉnh.

### Điểm cần chú ý khi mở rộng

- **Nhúng theo lô (batching):** Gửi nhiều đoạn trong một lần gọi `vo.embed(...)` thay vì gọi từng đoạn một để giảm độ trễ mạng và tránh chạm giới hạn tốc độ (rate limit).
- **Lưu chỉ mục bền vững:** Lưu vector xuống đĩa hoặc kho vector (pgvector, Pinecone) thay vì tạo lại embedding (vector ngữ nghĩa) mỗi lần khởi động ứng dụng.

## Ví dụ code

```python
from typing import Dict, List, Tuple
import anthropic
import numpy as np
import voyageai


class VectorIndex:
    """Kho vector tối giản trong bộ nhớ dùng Voyage AI và NumPy."""

    def __init__(self, model: str = "voyage-4") -> None:
        self.model = model
        self.vo = voyageai.Client()
        self.items: List[Dict[str, str]] = []
        self.vectors = np.empty((0, 0), dtype=np.float32)

    def add_chunks(self, chunks: List[Dict[str, str]], batch_size: int = 32) -> None:
        """Nhúng theo lô với input_type='document' và lưu ma trận vector."""
        all_vecs: List[List[float]] = []
        for i in range(0, len(chunks), batch_size):
            batch = chunks[i : i + batch_size]
            texts = [c["text"] for c in batch]
            res = self.vo.embed(texts, model=self.model, input_type="document")
            all_vecs.extend(res.embeddings)
            self.items.extend(batch)
        new_matrix = np.array(all_vecs, dtype=np.float32)
        self.vectors = (
            new_matrix
            if self.vectors.size == 0
            else np.vstack([self.vectors, new_matrix])
        )

    def search(self, query: str, k: int = 3) -> List[Tuple[Dict[str, str], float]]:
        """Tìm top-K đoạn có độ tương đồng cao nhất với câu hỏi."""
        q_vec = self.vo.embed([query], model=self.model, input_type="query").embeddings[0]
        scores = np.dot(self.vectors, np.array(q_vec, dtype=np.float32))
        top_ids = np.argsort(scores)[::-1][:k]
        return [(self.items[int(idx)], float(scores[idx])) for idx in top_ids]


def answer_with_rag(query: str, index: VectorIndex, k: int = 3) -> str:
    """Truy xuất top-K đoạn và gửi Claude trả lời kèm khối search_result."""
    hits = index.search(query, k=k)
    content_blocks: List[Dict[str, object]] = [
        {
            "type": "search_result",
            "source": item["source"],
            "title": item["title"],
            "content": [{"type": "text", "text": item["text"]}],
            "citations": {"enabled": True},
        }
        for item, _score in hits
    ]
    content_blocks.append({"type": "text", "text": query})

    client = anthropic.Anthropic()
    response = client.messages.create(
        model="claude-opus-5-5",
        max_tokens=512,
        system="Chỉ trả lời dựa trên các nguồn cung cấp. Nếu thiếu thông tin, hãy nói rõ.",
        messages=[{"role": "user", "content": content_blocks}],
    )
    return "".join(b.text for b in response.content if b.type == "text")
```

## Lưu ý

- **Nhất quán cài đặt `citations`:** Trong cùng một request dùng khối `search_result`, mọi khối phải cùng bật hoặc cùng tắt `citations.enabled`.
- **Tránh truyền ngữ cảnh rỗng:** Nên lọc theo ngưỡng điểm tối thiểu hoặc xử lý riêng khi `hits` trống để báo không tìm thấy tài liệu liên quan.
- **Tách riêng bước lập chỉ mục và bước phục vụ:** Không bao giờ nhúng lại toàn bộ kho tài liệu trong mỗi HTTP request của người dùng.

## Tự kiểm tra

1. Trong `VectorIndex`, vì sao nên gửi nhiều đoạn cùng lúc qua `batch_size` khi gọi `vo.embed`?
   - A. Để tự động nén kích thước vector xuống 64 chiều.
   - B. Để giảm số vòng gọi mạng và hạn chế chạm giới hạn tốc độ API.
   - C. Vì Voyage AI chỉ nhận danh sách có đúng 32 phần tử.
   - D. Để bỏ qua tham số `input_type`.

2. Lợi ích chính khi truyền đoạn truy xuất bằng khối `search_result` có `citations: {"enabled": True}` là gì?
   - A. Claude tự động gắn trích dẫn liên kết về `source` và `title` của đoạn đã dùng.
   - B. Không cần tạo embedding ở bước lập chỉ mục.
   - C. Tự động tăng giới hạn `max_tokens` lên gấp đôi.
   - D. Bỏ qua hoàn toàn system prompt.

3. Lỗi thiết kế nào thường gặp nhất khi người mới đưa bản RAG mẫu lên production?
   - A. Lưu vector xuống PostgreSQL với pgvector.
   - B. Nhúng lại toàn bộ tài liệu mỗi lần nhận câu hỏi của người dùng thay vì lưu chỉ mục sẵn.
   - C. Dùng `input_type="query"` cho câu hỏi.
   - D. Giới hạn `k` trong khoảng 3–10 đoạn.

<details>
<summary>Đáp án</summary>

1. B: Nhúng theo lô giảm overhead gọi HTTP và tối ưu thông lượng khi lập chỉ mục dữ liệu lớn.
2. A: Khối `search_result` cho phép Claude trích dẫn trực tiếp nguồn nội bộ giống cách trích dẫn kết quả tìm kiếm web.
3. B: Nhúng lại cả kho ở mỗi truy vấn vừa chậm vừa tốn chi phí lớn; lập chỉ mục phải tách ra giai đoạn riêng.

</details>

## Nguồn

- [Building with the Claude API](https://academy.claude.com/courses/building-with-the-claude-api)
- [Embeddings — Claude Docs](https://platform.claude.com/docs/en/build-with-claude/embeddings)
- [Search results — Claude Docs](https://platform.claude.com/docs/en/build-with-claude/search-results)
- Viết dựa trên tài liệu chính thức, không xem được nội dung bài giảng.

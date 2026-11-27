# W1-B5-07 · Pipeline RAG nhiều chỉ mục (A Multi-Index RAG pipeline)

> **Khoá:** Building with the Claude API · **Bài gốc:** A Multi-Index RAG pipeline ([link](https://academy.claude.com/courses/building-with-the-claude-api)) · **Đọc:** ~5 phút

## Bạn sẽ học được gì

- Thiết kế được pipeline **hybrid search (tìm kiếm kết hợp)** dùng đồng thời chỉ mục vector và chỉ mục từ khoá BM25.
- Áp dụng được **Reciprocal Rank Fusion (RRF — hợp nhất hạng nghịch đảo)** để gộp kết quả từ nhiều chỉ mục khác thang điểm.
- Hiểu vai trò của **reranking (xếp hạng lại)** và Contextual Retrieval khi nâng cao độ chính xác RAG (truy xuất rồi sinh).

## Nội dung chính

### Vì sao cần pipeline nhiều chỉ mục

Mỗi chỉ mục mạnh ở một khía cạnh khác nhau: embedding (vector ngữ nghĩa) giỏi hiểu từ đồng nghĩa, còn BM25 giỏi khớp chính xác mã lỗi và tên định danh. Chạy song song cả hai trên cùng tập đoạn giúp giảm mạnh nguy cơ bỏ sót tài liệu liên quan.

Tuy nhiên, bạn **không nên cộng thẳng điểm thô** của hai hệ thống vì thang đo khác nhau (cosine nằm trong `[-1, 1]`, còn điểm BM25 không bị chặn trên).

### Hợp nhất kết quả bằng Reciprocal Rank Fusion (RRF)

**RRF (hợp nhất hạng nghịch đảo)** bỏ qua điểm thô và chỉ dùng **thứ hạng** của mỗi đoạn trong từng danh sách kết quả:

`RRF(d) = tổng(1 / (k + hạng_i(d)))`, với hằng số làm mượt `k` thường đặt bằng `60`.

Cách tính này tự động loại bỏ bản trùng lặp giữa các chỉ mục và đẩy lên đầu những đoạn đạt thứ hạng tốt ở cả tìm kiếm ngữ nghĩa lẫn tìm kiếm từ khoá.

### Nâng cấp bằng Contextual Retrieval và Reranking

Để tăng độ chính xác tối đa, bạn lấy tập ứng viên rộng từ bước hợp nhất (ví dụ top-150) rồi đưa qua model **reranking (xếp hạng lại)** để chấm điểm từng cặp `(câu hỏi, đoạn)` và giữ lại top-K tốt nhất (ví dụ 5–20 đoạn) gửi cho Claude.

| Cấu hình RAG | Cơ chế truy xuất | Tỷ lệ giảm lỗi truy xuất top-20 (Anthropic) | Độ phức tạp |
|---|---|---|---|
| Vector đơn lẻ | Chỉ dùng embedding | Mức nền (0%) | Thấp |
| Hybrid + Contextual Retrieval | Contextual Embeddings + Contextual BM25 + RRF | Giảm 49% | Trung bình |
| Hybrid + Contextual + Reranking | Thêm bước reranker lọc từ top-150 còn top-20 | Giảm 67% | Cao hơn (thêm độ trễ rerank) |

## Ví dụ code

```python
from collections import defaultdict
from typing import Callable, Dict, List, Tuple
import anthropic


def reciprocal_rank_fusion(
    ranked_lists: List[List[str]],
    k: int = 60,
) -> List[Tuple[str, float]]:
    """Hợp nhất và khử trùng nhiều danh sách xếp hạng chunk_id bằng RRF."""
    fused: Dict[str, float] = defaultdict(float)
    for results in ranked_lists:
        for rank, chunk_id in enumerate(results, start=1):
            fused[chunk_id] += 1.0 / (k + rank)
    return sorted(fused.items(), key=lambda item: item[1], reverse=True)


def multi_index_rag(
    query: str,
    vector_search: Callable[[str, int], List[str]],
    bm25_search: Callable[[str, int], List[str]],
    chunks_by_id: Dict[str, str],
    top_k: int = 5,
) -> str:
    """Truy vấn song song vector + BM25, gộp bằng RRF rồi gửi Claude trả lời."""
    vec_ids = vector_search(query, top_k * 3)
    bm25_ids = bm25_search(query, top_k * 3)
    top_ids = [cid for cid, _score in reciprocal_rank_fusion([vec_ids, bm25_ids])[:top_k]]

    context = "\n\n".join(
        f"<chunk id=\"{cid}\">\n{chunks_by_id[cid]}\n</chunk>" for cid in top_ids
    )
    client = anthropic.Anthropic()
    response = client.messages.create(
        model="claude-opus-5-5",
        max_tokens=512,
        system="Trả lời chính xác chỉ dựa trên các thẻ <chunk>. Nêu rõ nếu thiếu dữ kiện.",
        messages=[{"role": "user", "content": f"{context}\n\nCâu hỏi: {query}"}],
    )
    return "".join(b.text for b in response.content if b.type == "text")
```

## Lưu ý

- **Không cộng trực tiếp điểm BM25 và cosine:** Do khác thang điểm và phân phối, cộng thô khiến một chỉ mục lấn át hoàn toàn chỉ mục còn lại; hãy dùng RRF hoặc chuẩn hoá có kiểm thử.
- **Lấy ứng viên rộng hơn `top_k` ở mỗi chỉ mục:** Ví dụ cần 5 đoạn cuối cùng thì mỗi chỉ mục nên trả về 15–30 ứng viên để RRF hoặc reranker có đủ giao thoa.
- **Đánh đổi chi phí và độ trễ:** Thêm BM25 gần như rất nhẹ, nhưng thêm reranker làm tăng độ trễ mỗi truy vấn — luôn đo bằng eval (bộ đánh giá) trước khi triển khai.

## Tự kiểm tra

1. Vì sao không nên cộng trực tiếp điểm thô của BM25 với cosine similarity khi ghép hai chỉ mục?
   - A. Vì cosine similarity luôn là số nguyên còn BM25 là chuỗi ký tự.
   - B. Vì hai chỉ mục có thang đo và phân phối điểm khác nhau nên dễ làm lệch kết quả.
   - C. Vì Claude API từ chối nhận dữ liệu có điểm số thập phân.
   - D. Vì BM25 không trả về thứ hạng của tài liệu.

2. Reciprocal Rank Fusion (RRF) sử dụng thông tin nào để tính điểm hợp nhất cho mỗi đoạn?
   - A. Số lượng ký tự của đoạn văn bản.
   - B. Thứ hạng (rank) của đoạn trong từng danh sách kết quả tìm kiếm.
   - C. Thời gian tạo file của tài liệu gốc.
   - D. Số chiều của vector embedding.

3. Theo thực nghiệm Contextual Retrieval của Anthropic, bước nào giúp kéo tỷ lệ giảm lỗi truy xuất top-20 từ 49% lên 67%?
   - A. Bỏ hoàn toàn chỉ mục BM25.
   - B. Giảm kích thước mỗi đoạn xuống còn 10 token.
   - C. Thêm bước reranking lọc tập ứng viên lớn xuống top-K đoạn liên quan nhất.
   - D. Tắt system prompt khi gửi câu hỏi cho Claude.

<details>
<summary>Đáp án</summary>

1. B: Điểm BM25 không bị chặn trên còn cosine thuộc `[-1, 1]`, nên cộng thô làm mất cân bằng giữa hai chỉ mục.
2. B: RRF cộng `1 / (k + rank)` qua mọi danh sách, chỉ dựa vào vị trí xếp hạng nên không lệ thuộc thang điểm thô.
3. C: Reranking đánh giá sâu từng cặp `(câu hỏi, đoạn)` từ tập ứng viên rộng (như top-150) để chọn top-20 chuẩn xác nhất.

</details>

## Nguồn

- [Building with the Claude API](https://academy.claude.com/courses/building-with-the-claude-api)
- [Contextual Retrieval — Anthropic Research](https://www.anthropic.com/research/contextual-retrieval)
- [Contextual Embeddings Guide — Claude Cookbook](https://platform.claude.com/cookbook/capabilities-contextual-embeddings-guide)
- Viết dựa trên tài liệu chính thức, không xem được nội dung bài giảng.

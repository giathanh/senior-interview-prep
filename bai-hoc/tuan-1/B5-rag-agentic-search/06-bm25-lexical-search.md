# W1-B5-06 · Tìm kiếm từ khoá với BM25 (BM25 lexical search)

> **Khoá:** Building with the Claude API · **Bài gốc:** BM25 lexical search ([link](https://academy.claude.com/courses/building-with-the-claude-api)) · **Đọc:** ~5 phút

## Bạn sẽ học được gì

- Giải thích được vì sao tìm kiếm thuần ngữ nghĩa bằng embedding (vector ngữ nghĩa) dễ bỏ sót truy vấn chứa mã định danh chính xác.
- Nắm cơ chế hoạt động của BM25 (thuật toán xếp hạng từ khoá) và hai điểm nâng cấp chính so với TF-IDF.
- Tự triển khai được chỉ mục BM25 cơ bản bằng Python để kết hợp vào hệ thống RAG (truy xuất rồi sinh).

## Nội dung chính

### Khi nào tìm kiếm ngữ nghĩa thất bại

Embedding rất mạnh khi nối các câu đồng nghĩa khác từ, nhưng thường gặp khó với **khớp chính xác từng chuỗi** như mã lỗi (`TS-999`), mã sản phẩm, tên hàm hay từ viết tắt hiếm. Khi tìm *"Error code TS-999"*, kho vector dễ trả về đoạn nói chung về mã lỗi mà sót đúng đoạn chứa `TS-999`.

**Lexical search (tìm kiếm theo từ khoá)** khắc phục điểm mù này bằng cách chấm điểm dựa trên sự xuất hiện trực tiếp của từ.

### Cơ chế hoạt động của BM25

**BM25 (Best Matching 25)** phát triển từ **TF-IDF (tần suất từ và độ hiếm toàn kho)**. Từ xuất hiện nhiều trong đoạn nhưng hiếm trên toàn kho (như `TS-999`) có điểm rất cao; từ phổ biến (như `của`, `the`) có điểm rất thấp.

BM25 cải tiến TF-IDF ở hai điểm:

1. **Bão hoà tần suất từ (`k1`, thường 1.2–2.0):** Lặp từ 20 lần chỉ tăng điểm thêm chút ít so với 3–4 lần, tránh nhồi từ khoá.
2. **Chuẩn hoá độ dài (`b`, thường 0.75):** Đoạn dài tự nhiên dễ trùng nhiều từ hơn nên bị điều chỉnh lại theo độ dài trung bình toàn kho.

### So sánh BM25 với tìm kiếm ngữ nghĩa

| Phương pháp | Điểm mạnh | Điểm yếu |
|---|---|---|
| Ngữ nghĩa (embedding) | Hiểu từ đồng nghĩa, diễn đạt khác nhau | Hay sót mã lỗi, tên riêng, thuật ngữ hiếm |
| BM25 truyền thống | Nhanh, rẻ, khớp chính xác mã và từ khoá | Không hiểu đồng nghĩa nếu khác hẳn từ |
| Contextual BM25 | Khớp từ chính xác và giữ ngữ cảnh đoạn | Cần bước tiền xử lý gắn ngữ cảnh |

Thử nghiệm Contextual Retrieval của Anthropic cho thấy kết hợp Contextual Embeddings và Contextual BM25 giảm 49% tỷ lệ truy xuất thất bại ở top-20.

## Ví dụ code

```python
import math
import re
from collections import Counter
from typing import Dict, List, Tuple


def tokenize(text: str) -> List[str]:
    """Tách từ đơn giản, giữ nguyên mã có gạch nối như TS-999."""
    return re.findall(r"[a-z0-9]+(?:-[a-z0-9]+)*", text.lower())


class BM25Index:
    """Chỉ mục BM25 gọn nhẹ bằng thư viện chuẩn Python."""

    def __init__(self, docs: List[str], k1: float = 1.5, b: float = 0.75) -> None:
        self.docs = docs
        self.k1 = k1
        self.b = b
        self.tokenized = [tokenize(d) for d in docs]
        self.doc_freqs: Dict[str, int] = Counter()
        for tokens in self.tokenized:
            for term in set(tokens):
                self.doc_freqs[term] += 1
        self.avg_len = (
            sum(len(t) for t in self.tokenized) / len(self.tokenized)
            if self.tokenized
            else 1.0
        )

    def _idf(self, term: str) -> float:
        n = len(self.docs)
        df = self.doc_freqs.get(term, 0)
        return math.log((n - df + 0.5) / (df + 0.5) + 1.0)

    def search(self, query: str, k: int = 3) -> List[Tuple[int, float]]:
        """Trả về danh sách (chỉ số đoạn, điểm BM25) cao nhất."""
        q_terms = tokenize(query)
        scores: List[Tuple[int, float]] = []
        for idx, tokens in enumerate(self.tokenized):
            counts = Counter(tokens)
            dl = len(tokens)
            score = 0.0
            for term in q_terms:
                tf = counts.get(term, 0)
                if tf == 0:
                    continue
                denom = tf + self.k1 * (1.0 - self.b + self.b * dl / self.avg_len)
                score += self._idf(term) * (tf * (self.k1 + 1.0)) / denom
            scores.append((idx, score))
        scores.sort(key=lambda item: item[1], reverse=True)
        return scores[:k]
```

## Lưu ý

- **Chất lượng tách từ (tokenization) rất quan trọng:** Nếu bộ tách từ cắt rời dấu gạch nối hoặc ký hiệu, mã như `TS-999` hay `claude-opus-5-5` sẽ mất độ chính xác khi khớp.
- **Công cụ cho môi trường thực tế:** Với kho lớn, nên dùng công cụ chuyên dụng như Elasticsearch, OpenSearch, PostgreSQL Full-Text Search hoặc thư viện `rank_bm25` thay vì duyệt toàn bộ bằng Python thuần.
- **Không dùng BM25 đơn lẻ cho câu hỏi diễn giải:** Nếu người dùng dùng hoàn toàn từ đồng nghĩa không xuất hiện trong tài liệu, BM25 trả điểm 0 — bài tiếp theo sẽ ghép BM25 với embedding trong pipeline nhiều chỉ mục.

## Tự kiểm tra

1. Trường hợp truy vấn nào BM25 thường vượt trội hơn tìm kiếm thuần embedding?
   - A. Tìm các bài viết có giọng văn lạc quan tương tự nhau.
   - B. Tìm chính xác mã lỗi `TS-999` hoặc tên hàm cụ thể trong tài liệu kỹ thuật.
   - C. Tìm đoạn tiếng Anh tương ứng với câu hỏi tiếng Việt không chung từ nào.
   - D. Tóm tắt toàn bộ báo cáo dài 100 trang.

2. Tham số bão hoà tần suất (`k1`) trong BM25 giải quyết vấn đề gì của TF-IDF cơ bản?
   - A. Ngăn một đoạn lặp cùng một từ khoá quá nhiều lần bị đẩy điểm lên vô hạn.
   - B. Tự động dịch từ khoá sang tiếng Anh.
   - C. Chuyển văn bản thành vector 1.024 chiều.
   - D. Xoá hoàn toàn các tài liệu dài hơn 500 từ.

3. Hạn chế cốt lõi của tìm kiếm thuần BM25 là gì?
   - A. Không chạy được trên máy chủ không có GPU.
   - B. Không bắt được sự tương đồng ngữ nghĩa khi câu hỏi và tài liệu dùng từ đồng nghĩa khác hẳn nhau.
   - C. Chi phí gọi API cao hơn gọi model sinh văn bản.
   - D. Không thể lọc theo thứ tự top-K.

<details>
<summary>Đáp án</summary>

1. B: BM25 chấm điểm khớp từ chính xác và ưu tiên từ hiếm, nên rất nhạy với mã lỗi, SKU và tên định danh.
2. A: Hàm bão hoà giới hạn mức tăng điểm khi một từ lặp đi lặp lại trong cùng một đoạn.
3. B: BM25 chỉ so khớp trên bề mặt từ vựng nên bỏ sót các đoạn diễn đạt cùng ý bằng từ khác.

</details>

## Nguồn

- [Building with the Claude API](https://academy.claude.com/courses/building-with-the-claude-api)
- [Contextual Retrieval — Anthropic Research](https://www.anthropic.com/research/contextual-retrieval)
- [Contextual Embeddings Guide — Claude Cookbook](https://platform.claude.com/cookbook/capabilities-contextual-embeddings-guide)
- Viết dựa trên tài liệu chính thức, không xem được nội dung bài giảng.

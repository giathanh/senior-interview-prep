# W1-B5-02 · Chiến lược chia đoạn văn bản (Text chunking strategies)

> **Khoá:** Building with the Claude API · **Bài gốc:** Text chunking strategies ([link](https://academy.claude.com/courses/building-with-the-claude-api)) · **Đọc:** ~5 phút

## Bạn sẽ học được gì

- Giải thích được vì sao chất lượng chia đoạn (chunking) quyết định trực tiếp độ chính xác truy xuất trong RAG (truy xuất rồi sinh).
- So sánh được ba chiến lược chia đoạn chính: theo kích thước cố định, theo cấu trúc và theo câu/ngữ nghĩa.
- Áp dụng được chunk overlap (độ chồng lấp giữa các đoạn) và chọn ranh giới cắt hợp lý bằng Python.

## Nội dung chính

### Vì sao cần chiến lược chia đoạn tốt

Tài liệu gốc thường dài và trộn nhiều chủ đề. Trước khi tạo embedding (vector ngữ nghĩa) hoặc chỉ mục từ khoá, bạn cần chia đoạn (chunking) hợp lý:

- **Đoạn quá lớn:** Trộn nhiều chủ đề, làm loãng ngữ nghĩa vector và tốn token trong context window (cửa sổ ngữ cảnh).
- **Đoạn quá nhỏ:** Đứt câu, thiếu chủ ngữ nên truy xuất nhầm hoặc Claude không đủ dữ kiện.

Thực tế, mỗi đoạn thường dài vài trăm token và nên tinh chỉnh theo dữ liệu riêng.

### So sánh các chiến lược chia đoạn

| Chiến lược | Cách cắt | Ưu điểm | Hạn chế |
|---|---|---|---|
| Kích thước cố định (size-based) | Cắt theo số ký tự hoặc token cố định | Đơn giản, kích thước đều, dễ dự đoán chi phí | Dễ cắt ngang câu hoặc bảng |
| Theo cấu trúc (structure-based) | Cắt theo tiêu đề Markdown, đoạn văn hoặc hàm code | Giữ trọn ranh giới logic tài liệu | Độ dài không đều, mục dài vẫn cần cắt tiếp |
| Theo câu / ngữ nghĩa (sentence / semantic) | Tách câu rồi gom theo ngưỡng dài hoặc độ đổi chủ đề | Bảo toàn ý trọn vẹn, ít nhiễu | Chậm và khó tinh chỉnh hơn |

### Overlap và vấn đề mất ngữ cảnh

Để không đứt ý ngay điểm cắt, hãy dùng **chunk overlap (độ chồng lấp giữa các đoạn)**: đoạn sau lặp lại 10–20% phần cuối đoạn trước.

Tuy nhiên, đoạn tách rời vẫn dễ thiếu ngữ cảnh chung (ví dụ *"Doanh thu tăng 3%"* không rõ công ty hay quý nào). Với Contextual Retrieval của Anthropic, bạn dùng Claude gắn thêm 1–2 câu ngữ cảnh (50–100 token) vào đầu đoạn trước khi lập chỉ mục.

## Ví dụ code

```python
import re
from typing import List
import anthropic


def chunk_by_size(text: str, max_chars: int = 800, overlap: int = 120) -> List[str]:
    """Chia văn bản theo kích thước cố định có chồng lấp."""
    chunks: List[str] = []
    start = 0
    step = max_chars - overlap
    while start < len(text):
        chunks.append(text[start : start + max_chars].strip())
        start += step
    return [c for c in chunks if c]


def chunk_by_section(markdown: str) -> List[str]:
    """Chia văn bản Markdown theo tiêu đề cấp 2 (##)."""
    sections = re.split(r"(?=^##\s)", markdown, flags=re.MULTILINE)
    return [s.strip() for s in sections if s.strip()]


def add_chunk_context(document: str, chunk: str) -> str:
    """Dùng Claude thêm ngữ cảnh ngắn giúp định vị đoạn trong tài liệu gốc."""
    client = anthropic.Anthropic()
    response = client.messages.create(
        model="claude-opus-5-5",
        max_tokens=150,
        messages=[
            {
                "role": "user",
                "content": (
                    f"<document>\n{document}\n</document>\n"
                    f"<chunk>\n{chunk}\n</chunk>\n"
                    "Viết 1-2 câu ngữ cảnh ngắn định vị đoạn này trong tài liệu."
                ),
            }
        ],
    )
    prefix = response.content[0].text.strip()
    return f"{prefix}\n\n{chunk}"
```

## Lưu ý

- **Không có kích thước chuẩn cho mọi dữ liệu:** Tài liệu hỏi đáp ngắn, hợp đồng pháp lý và mã nguồn cần kích thước đoạn khác nhau; hãy đo bằng eval (bộ đánh giá) thay vì đoán.
- **Kết hợp nhiều tầng cắt:** Thực tế nên cắt theo cấu trúc trước (tiêu đề, đoạn văn), rồi mới cắt tiếp theo kích thước có overlap với các mục quá dài.
- **Tránh overlap quá lớn:** Chồng lấp quá cao làm phình kích thước chỉ mục và trả về nhiều đoạn trùng nội dung trong top-K.

## Tự kiểm tra

1. Nhược điểm lớn nhất của chia đoạn theo kích thước cố định không có điều chỉnh là gì?
   - A. Không chạy được trên văn bản tiếng Việt.
   - B. Có thể cắt ngang giữa câu, bảng hoặc ý đang trình bày.
   - C. Tốn chi phí gọi API cho mỗi ký tự.
   - D. Không dùng được với cơ sở dữ liệu vector.

2. Vai trò chính của chunk overlap khi chia đoạn văn bản là gì?
   - A. Nén số token để giảm chi phí lưu trữ xuống một nửa.
   - B. Giảm nguy cơ mất thông tin quan trọng nằm ngay ranh giới giữa hai đoạn liên tiếp.
   - C. Thay thế hoàn toàn nhu cầu tạo embedding.
   - D. Đảm bảo mọi đoạn đều có độ dài bằng đúng 100 token.

3. Vì sao một đoạn văn bản đúng ranh giới câu vẫn có thể khó truy xuất trong RAG truyền thống?
   - A. Vì đoạn tách riêng có thể thiếu ngữ cảnh chung như tên công ty hoặc mốc thời gian.
   - B. Vì embedding không đọc được dấu chấm cuối câu.
   - C. Vì Claude chỉ chấp nhận đoạn viết bằng JSON.
   - D. Vì chia theo câu luôn tạo ra đoạn dài hơn context window.

<details>
<summary>Đáp án</summary>

1. B: Cắt thuần theo số ký tự hoặc token dễ chặt đứt giữa câu hoặc khối dữ liệu liên kết.
2. B: Phần chồng lấp giữ lại câu chuyển tiếp ở đầu đoạn kế tiếp để ý không bị đứt ở điểm cắt.
3. A: Đoạn tách rời thường thiếu thông tin định danh từ tiêu đề hoặc toàn bộ tài liệu, khiến truy xuất kém chính xác.

</details>

## Nguồn

- [Building with the Claude API](https://academy.claude.com/courses/building-with-the-claude-api)
- [Contextual Retrieval — Anthropic Research](https://www.anthropic.com/research/contextual-retrieval)
- [Contextual Embeddings Guide — Claude Cookbook](https://platform.claude.com/cookbook/capabilities-contextual-embeddings-guide)
- Viết dựa trên tài liệu chính thức, không xem được nội dung bài giảng.

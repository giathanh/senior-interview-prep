# W3-B9-02 · Workflow song song (Parallelization workflows)

> **Khoá:** Building with the Claude API · **Bài gốc:** Parallelization workflows ([link](https://academy.claude.com/courses/building-with-the-claude-api/parallelization-workflows)) · **Đọc:** ~5 phút

## Bạn sẽ học được gì

- Mô tả mẫu parallelization: chia tác vụ, chạy các phần cùng lúc, rồi tổng hợp.
- Nhận ra khi nào một quyết định nên tách thành nhiều đánh giá độc lập.
- Viết code chạy nhiều request Claude song song bằng `AsyncAnthropic` và `asyncio.gather`.

## Nội dung chính

### Vấn đề: một prompt ôm quá nhiều tiêu chí

Ứng dụng thiết kế nhận ảnh một chi tiết máy và gợi ý vật liệu nên dùng: kim loại, polymer, gốm, composite, elastomer hay gỗ. Cách đầu tiên ai cũng nghĩ: một prompt dài liệt kê tiêu chí của cả sáu loại vật liệu, rồi hỏi Claude chọn loại nào.

Kết quả thường kém. Prompt quá nhiều tiêu chí khiến Claude phải cân nhắc mọi thứ cùng lúc, dễ bỏ sót hoặc trộn lẫn tiêu chí giữa các loại. Sửa prompt cho một loại vật liệu lại có thể làm hỏng loại khác.

### Giải pháp: tách ra, chạy song song, tổng hợp

1. **Chia:** gửi cùng một ảnh trong sáu request riêng, mỗi request chỉ chứa tiêu chí của **một** loại vật liệu. Ví dụ request "kim loại" chỉ hỏi chi tiết có hợp với kim loại không, vì sao.
2. **Chạy song song:** sáu request độc lập nên gửi cùng lúc, tổng thời gian gần bằng request chậm nhất.
3. **Tổng hợp:** một request cuối đưa cả sáu bản phân tích cho Claude so sánh và đưa ra gợi ý cuối cùng.

Các nhánh không cần giống nhau: mỗi nhánh có thể có prompt, tool hay tiêu chí riêng. Bước tổng hợp cũng có thể là code thường, ví dụ lấy điểm cao nhất, thay vì một lần gọi model.

### Lợi ích

- **Tập trung:** mỗi request chỉ lo một việc, Claude chú ý trọn vẹn vào đó.
- **Tinh chỉnh riêng:** sửa prompt của nhánh "gốm" không ảnh hưởng nhánh "gỗ". Bạn có thể viết eval riêng cho từng nhánh.
- **Dễ mở rộng:** thêm loại vật liệu mới chỉ là thêm một nhánh.
- **Kết quả ổn định hơn** so với một prompt khổng lồ.

Cái giá: nhiều request hơn nên tốn token hơn. Chạy song song giữ được độ trễ thấp, nhưng nhớ giới hạn tốc độ (rate limit) của tài khoản khi số nhánh lớn.

### Hai biến thể

Bài viết *Building effective agents* của Anthropic chia parallelization thành hai kiểu:

| Biến thể | Ý tưởng | Ví dụ |
|---|---|---|
| Sectioning (chia phần) | Tách tác vụ thành các phần độc lập khác nhau | Sáu loại vật liệu; một model trả lời người dùng trong khi model khác kiểm tra vi phạm chính sách |
| Voting (bỏ phiếu) | Chạy **cùng một** tác vụ nhiều lần rồi gộp kết quả | Nhiều prompt rà lỗ hổng bảo mật trong code, có một cái phát hiện là gắn cờ |

Ví dụ của bài giảng là sectioning.

### Khi nào dùng

Dùng parallelization khi một quyết định có thể tách thành **các đánh giá độc lập**: nhiều tiêu chí, nhiều lựa chọn để so sánh, hoặc nhiều góc nhìn chuyên môn. Nếu bước sau cần kết quả của bước trước, các bước không độc lập, hãy dùng chaining ([W3-B9-03](03-chaining-workflows.md)).

## Ví dụ code

Phân tích sáu loại vật liệu song song, rồi tổng hợp.

```python
import asyncio
import base64

import anthropic

client = anthropic.AsyncAnthropic()
MODEL = "claude-opus-5-5"


def text_of(msg) -> str:
    # Opus 5.5 luôn có thinking: lọc khối text thay vì lấy content[0]
    return "".join(b.text for b in msg.content if b.type == "text")


CRITERIA = {
    "kim loại": "Chịu lực cao, chịu nhiệt, có thể gia công CNC hoặc đúc.",
    "polymer": "Nhẹ, chi phí thấp khi sản xuất số lượng lớn bằng ép phun.",
    "gốm": "Chịu nhiệt rất cao, cứng nhưng giòn, chịu mài mòn.",
    "composite": "Tỉ lệ bền trên khối lượng cao, hợp chi tiết dạng tấm.",
    "elastomer": "Đàn hồi, làm kín, giảm chấn.",
    "gỗ": "Thẩm mỹ, chi tiết nội thất, không chịu ẩm và nhiệt cao.",
}


async def analyze(image_b64: str, material: str, criteria: str) -> str:
    """Một nhánh: chỉ đánh giá một loại vật liệu."""
    msg = await client.messages.create(
        model=MODEL,
        max_tokens=800,
        messages=[{
            "role": "user",
            "content": [
                {"type": "image", "source": {"type": "base64", "media_type": "image/png", "data": image_b64}},
                {"type": "text", "text": f"Chỉ đánh giá vật liệu {material}. Tiêu chí: {criteria}\n"
                                         "Chi tiết này có hợp với vật liệu này không? Cho điểm 1-10 và giải thích ngắn."},
            ],
        }],
    )
    return f"<analysis material='{material}'>\n{text_of(msg)}\n</analysis>"


async def recommend(image_path: str) -> str:
    with open(image_path, "rb") as f:
        image_b64 = base64.standard_b64encode(f.read()).decode()

    # Chạy sáu nhánh cùng lúc
    analyses = await asyncio.gather(
        *(analyze(image_b64, m, c) for m, c in CRITERIA.items())
    )

    # Bước tổng hợp
    msg = await client.messages.create(
        model=MODEL,
        max_tokens=1000,
        messages=[{
            "role": "user",
            "content": "\n".join(analyses) + "\n\nSo sánh các phân tích trên và gợi ý một vật liệu, kèm lý do.",
        }],
    )
    return text_of(msg)


if __name__ == "__main__":
    print(asyncio.run(recommend("part.png")))
```

## Lưu ý

- Câu bẫy: chọn parallelization cho các bước phụ thuộc nhau. Song song chỉ đúng khi các nhánh không cần kết quả của nhau.
- Đánh dấu rõ nhánh nào sinh ra bản phân tích nào (thẻ XML như trên) để bước tổng hợp không nhầm.
- Đừng phóng đại lợi ích tốc độ: tổng token tăng theo số nhánh; chỉ thời gian chờ là giảm.

## Tự kiểm tra

1. Ba bước của mẫu parallelization theo bài giảng là gì?
   - A. Phân loại, định tuyến, trả lời
   - B. Chia tác vụ, chạy các phần song song, tổng hợp kết quả
   - C. Tạo, chấm, sửa
   - D. Đọc, ghi, kiểm tra
2. Vì sao tách sáu loại vật liệu ra sáu request lại tốt hơn một prompt chứa cả sáu?
   - A. Vì Claude không đọc được prompt dài.
   - B. Mỗi request tập trung vào một tiêu chí, dễ tinh chỉnh và cho kết quả ổn định hơn.
   - C. Vì tốn ít token hơn.
   - D. Vì API không cho gửi ảnh kèm prompt dài.
3. Chạy cùng một prompt kiểm tra bảo mật ba lần rồi gắn cờ nếu có ít nhất một lần phát hiện lỗi là biến thể nào?
   - A. Sectioning
   - B. Voting
   - C. Routing
   - D. Chaining

<details>
<summary>Đáp án</summary>

1. B: chia, chạy song song, tổng hợp.
2. B: tập trung và tách biệt giúp từng nhánh chính xác và dễ tinh chỉnh; tổng token thực ra tăng.
3. B: voting chạy cùng tác vụ nhiều lần để tăng độ tin cậy.

</details>

## Nguồn

- [Parallelization workflows](https://academy.claude.com/courses/building-with-the-claude-api/parallelization-workflows)
- [Building effective agents](https://www.anthropic.com/research/building-effective-agents)

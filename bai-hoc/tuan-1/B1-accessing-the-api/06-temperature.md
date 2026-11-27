# W1-B1-06 · Tham số Temperature và thay đổi trên API mới

> **Khoá:** Building with the Claude API · **Bài gốc:** Temperature ([link](https://academy.claude.com/courses/building-with-the-claude-api)) · **Đọc:** ~4 phút

## Bạn sẽ học được gì

- Hiểu khái niệm `temperature` (nhiệt độ lấy mẫu), `top_p` và `top_k` khi LLM sinh token.
- Nắm rõ việc loại bỏ các tham số sampling trên model Claude mới và API `2026-10-21`.
- Biết cách điều hướng độ ổn định hoặc sáng tạo của đầu ra bằng các cơ chế thay thế hiện hành.

## Nội dung chính

### Khái niệm temperature trong quá trình lấy mẫu

Khi sinh văn bản, model tính phân phối xác suất cho từng **token** (đơn vị văn bản model xử lý và tính phí) kế tiếp rồi chọn một token theo cơ chế lấy mẫu (sampling). Trong bài giảng truyền thống và API cũ, ba tham số kiểm soát bước này gồm:

- **`temperature`** (từ `0.0` đến `1.0` trên Claude cũ): kiểm soát mức độ ngẫu nhiên. Giá trị gần `0.0` tập trung xác suất vào token đứng đầu, cho đầu ra ổn định và ít biến thiên (hay dùng cho phân loại, trích xuất dữ liệu). Giá trị gần `1.0` làm phẳng phân phối, giúp câu chữ đa dạng và sáng tạo hơn.
- **`top_p`** (nucleus sampling): chỉ lấy mẫu trong nhóm nhỏ nhất các token có tổng xác suất đạt ngưỡng `p`.
- **`top_k`**: giới hạn tập chọn trong `k` token có xác suất cao nhất.

### Thay đổi trên Claude API hiện hành (11/2026)

Trên các model từ **Claude 4.7 trở đi** (gồm `claude-opus-5-5`, `claude-sonnet-5-5`, `claude-haiku-5-5`) và trên **mọi model khi dùng API `2026-10-21`**, cả ba tham số `temperature`, `top_p` và `top_k` đã bị loại bỏ.

Gửi bất kỳ tham số nào trong ba tham số này tới API `2026-10-21` sẽ trả lỗi **HTTP 400** — kể cả khi đặt đúng giá trị mặc định. Các phiên bản major mới nhất của Client SDK và `ant` CLI cũng đã gỡ bỏ chúng. Khi không truyền, model lấy mẫu theo cấu hình chuẩn (tương đương `temperature = 1.0`).

### Cách điều hướng đầu ra thay cho temperature

| Mục tiêu trước đây | Cách làm cũ | Cách làm hiện hành trên Claude API |
|---|---|---|
| Đầu ra đúng định dạng, ít sai lệch | Hạ `temperature` về gần `0` | Dùng **structured outputs** (đầu ra có cấu trúc) với JSON Schema và `strict: true` |
| Giọng văn nghiêm túc hay sáng tạo | Chỉnh `temperature` thấp hoặc cao | Nêu rõ giọng điệu, tiêu chí và ví dụ trong **system prompt** (chỉ dẫn chung) |
| Kiểm soát độ sâu phân tích | Không chỉnh được bằng `temperature` | Điều chỉnh **effort** (mức nỗ lực) qua `output_config.effort` |

## Ví dụ code

```python
import anthropic

client = anthropic.Anthropic()

# Không truyền temperature, top_p hay top_k (gây lỗi HTTP 400 trên API 2026-10-21)
# Hướng dẫn rõ ràng qua system prompt và điều chỉnh mức effort
response = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=512,
    output_config={"effort": "low"},
    system=(
        "Phân loại mức độ ưu tiên của ticket hỗ trợ thành đúng một từ: "
        "HIGH, MEDIUM hoặc LOW. Không giải thích thêm."
    ),
    messages=[
        {
            "role": "user",
            "content": "Khách hàng không thể thanh toán trên trang checkout production.",
        }
    ],
)

for block in response.content:
    if block.type == "text":
        print(block.text)
```

## Lưu ý

- **Khác biệt với bài giảng gốc:** Khoá *Building with the Claude API* được quay trước API `2026-10-21` nên có ví dụ truyền `temperature`. Với model và SDK hiện hành, hãy **bỏ hẳn** `temperature`, `top_p`, `top_k`.
- **`temperature = 0` không đảm bảo giống hệt 100%:** Ngay cả trên model cũ từng hỗ trợ `temperature = 0.0`, đầu ra vẫn không hoàn toàn tất định (deterministic) giữa các lần gọi.
- **Giữ tương thích cũ:** Chỉ model cũ còn hỗ trợ (như Sonnet 4.6) chạy trên API cũ `2023-06-01` mới nhận `temperature`.

## Tự kiểm tra

1. Điều gì xảy ra khi gửi `"temperature": 0.0` tới `claude-opus-5-5` trên API `2026-10-21`?
   - A. Đầu ra giống hệt nhau 100% ở mọi lần gọi.
   - B. API tự bỏ qua tham số và chạy bình thường.
   - C. API trả lỗi HTTP 400 vì các tham số sampling đã bị loại bỏ.
   - D. Model tự động tắt thinking.
2. Về lý thuyết LLM, giá trị `temperature` gần `0.0` tác động thế nào tới việc chọn token?
   - A. Tăng cơ hội chọn các token xác suất thấp để sáng tạo hơn.
   - B. Tập trung xác suất vào các token đứng đầu, giúp câu trả lời ổn định hơn.
   - C. Giới hạn số token tối đa trong phản hồi.
   - D. Giảm một nửa chi phí token đầu vào.
3. Trên `claude-opus-5-5`, cách đáng tin cậy nhất để đảm bảo kết quả trích xuất khớp đúng JSON là gì?
   - A. Đặt `temperature = 0` và `top_p = 0.1`.
   - B. Đặt `top_k = 1`.
   - C. Bỏ tham số sampling, kết hợp prompt rõ ràng và structured outputs.
   - D. Tăng `max_tokens` lên tối đa.

<details>
<summary>Đáp án</summary>

1. C: Từ Claude 4.7 trở đi và trên mọi model ở API `2026-10-21`, gửi `temperature`, `top_p` hoặc `top_k` đều trả lỗi HTTP 400.
2. B: `temperature` thấp làm nhọn phân phối xác suất, ưu tiên token có xác suất cao nhất.
3. C: Structured outputs ép đầu ra tuân thủ JSON Schema thay vì phụ thuộc vào tham số sampling.

</details>

## Nguồn

- [Building with the Claude API · Temperature](https://academy.claude.com/courses/building-with-the-claude-api)
- [Switch to API version 2026-10-21](https://platform.claude.com/docs/en/api/migration-2026-10-21)
- [Migrating to Claude Opus 5.5](https://platform.claude.com/docs/en/models/opus-5-5/migration-guide)
- Viết dựa trên tài liệu chính thức, không xem được nội dung bài giảng.

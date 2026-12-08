# W1-B6-02 · Gửi ảnh cho Claude (Image support)

> **Khoá:** Building with the Claude API · **Bài gốc:** Image support ([link](https://academy.claude.com/courses/building-with-the-claude-api/image-support)) · **Đọc:** ~7 phút

## Bạn sẽ học được gì

- Gửi ảnh cho Claude bằng block `image` với ba loại nguồn: base64, URL và `file_id`.
- Ước tính chi phí token của một ảnh và biết các giới hạn số lượng, kích thước.
- Viết prompt phân tích ảnh chính xác hơn bằng các bước rõ ràng và ví dụ mẫu.

## Nội dung chính

### Ảnh là một content block

Claude đọc được ảnh trong tin nhắn `user`: mô tả, so sánh nhiều ảnh, đếm vật thể, phân tích chi tiết. Về mặt API, ảnh chỉ là thêm một **content block** kiểu `image` bên cạnh block `text`. Claude vẫn trả lời bằng block `text` như bình thường.

Block `image` có trường `source` với ba dạng:

| `source.type` | Khi nào dùng | Trường cần có |
|---|---|---|
| `base64` | Ảnh nằm trên máy, gửi một lần | `media_type`, `data` |
| `url` | Ảnh đã có link công khai | `url` |
| `file` | Ảnh dùng lại nhiều lần, hoặc hội thoại dài | `file_id` (từ Files API, xem [W1-B6-08](08-code-execution-and-the-files-api.md)) |

Định dạng hỗ trợ: JPEG, PNG, GIF, WebP. Với GIF động, chỉ khung đầu tiên được dùng.

Hội thoại nhiều lượt gửi lại toàn bộ lịch sử ở mỗi request. Nếu ảnh ở dạng base64, các byte ảnh bị gửi lại mỗi lượt, request ngày càng nặng. Khi đó nên tải ảnh lên Files API rồi tham chiếu bằng `file_id`.

### Giới hạn và chi phí

- Tối đa **600 ảnh** mỗi request (100 ảnh với model có context window 200K).
- Mỗi ảnh tối đa **8000×8000 px** và **10 MB** sau khi mã hoá base64 trên Claude API. Request có hơn 20 ảnh thì giới hạn kích thước mỗi ảnh chặt hơn.
- Toàn bộ request tối đa 128 MB, nên thường chạm giới hạn này trước giới hạn số ảnh.

Claude xử lý ảnh theo ô 28×28 px. Số token của một ảnh xấp xỉ `⌈rộng / 28⌉ × ⌈cao / 28⌉`. Ảnh quá lớn bị thu nhỏ trước khi xử lý:

| Nhóm model | Cạnh dài tối đa | Token tối đa mỗi ảnh |
|---|---|---|
| Claude 4.7 trở về sau (độ phân giải cao) | 2.576 px | 4.784 |
| Các model khác | 1.568 px | 1.568 |

Ví dụ ảnh 1000×1000 px tốn khoảng 1.296 token. Nếu không cần độ chi tiết cao, hãy thu nhỏ ảnh trước khi gửi để giảm chi phí và độ trễ.

### Prompt cho ảnh vẫn cần kỹ thuật

Bài giảng cho thấy hỏi đơn giản "có bao nhiêu viên bi?" có thể ra số sai. Các kỹ thuật prompt ở [W1-B3](../B3-prompt-engineering/01-prompt-engineering.md) vẫn áp dụng cho ảnh:

- **Chỉ dẫn từng bước:** yêu cầu Claude đánh số từng vật thể, rồi đếm lại bằng cách khác (ví dụ theo từng hàng) để kiểm tra.
- **Ví dụ mẫu (one-shot / few-shot):** đưa một ảnh đã biết đáp án, ghi đáp án, rồi mới hỏi ảnh cần phân tích.
- **Chia nhỏ tác vụ:** tách bài toán lớn thành các bước có tiêu chí rõ.

Ví dụ thực tế trong bài giảng là đánh giá rủi ro cháy cho bảo hiểm nhà từ ảnh vệ tinh. Prompt chia thành các bước: xác định ngôi nhà, ước tính phần trăm tán cây che mái theo các mức, liệt kê yếu tố rủi ro, đánh giá khoảng trống phòng cháy quanh nhà, rồi chấm mức rủi ro từ 1 đến 4, mỗi bước một câu.

Thêm hai mẹo từ tài liệu: đặt ảnh **trước** câu hỏi, giống như đặt tài liệu dài trước câu hỏi; khi gửi nhiều ảnh, gắn nhãn "Image 1:", "Image 2:" trước mỗi ảnh để dễ tham chiếu.

### Giới hạn của khả năng đọc ảnh

Claude chỉ đếm được gần đúng khi có nhiều vật thể nhỏ. Model có thể sai với ảnh mờ, bị xoay hoặc nhỏ hơn 200 px, và không nhận biết được ảnh do AI tạo. Claude từ chối nêu tên người trong ảnh. Toạ độ và vị trí Claude đưa ra chỉ là xấp xỉ. Với tác vụ quan trọng, cần người kiểm tra lại.

## Ví dụ code

```python
import base64
import anthropic

client = anthropic.Anthropic()

with open("nha-ve-tinh.png", "rb") as f:
    image_data = base64.standard_b64encode(f.read()).decode("utf-8")

response = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=2048,
    messages=[
        {
            "role": "user",
            "content": [
                # Ảnh đặt trước câu hỏi
                {
                    "type": "image",
                    "source": {"type": "base64", "media_type": "image/png", "data": image_data},
                },
                {
                    "type": "text",
                    "text": (
                        "Đánh giá rủi ro cháy của ngôi nhà ở giữa ảnh theo các bước:\n"
                        "1. Mô tả ngôi nhà được xác định.\n"
                        "2. Ước tính phần trăm mái bị tán cây che: <25%, 25-50%, >50%.\n"
                        "3. Liệt kê yếu tố làm tăng rủi ro.\n"
                        "4. Chấm rủi ro từ 1 (thấp) đến 4 (rất cao).\n"
                        "Mỗi bước trả lời đúng một câu."
                    ),
                },
            ],
        }
    ],
)

print(next(b.text for b in response.content if b.type == "text"))
```

## Lưu ý

- **Khác bài giảng:** một slide trong bài giảng dùng số liệu cũ. Bài này lấy giới hạn và cách tính token theo tài liệu hiện hành (11/2026). Model Claude 4.7 trở về sau tự dùng độ phân giải cao, không cần beta header.
- Giới hạn 10 MB tính trên chuỗi **sau khi mã hoá base64**, lớn hơn file gốc khoảng một phần ba.
- Câu bẫy: "ảnh càng lớn càng tốt". Ảnh vượt giới hạn bị thu nhỏ, vẫn tốn token tối đa mà có thể làm chữ nhỏ khó đọc. Nên tự cắt hoặc thu nhỏ trước.
- Thêm hoặc bỏ ảnh ở bất kỳ đâu trong prompt làm mất cache của phần `messages` (xem [W1-B6-06](06-rules-of-prompt-caching.md)).

## Tự kiểm tra

1. Chatbot cho người dùng hỏi nhiều câu về cùng một ảnh trong hội thoại dài. Cách gửi ảnh nào hợp lý nhất?
   - A. Base64 trong mọi lượt.
   - B. Tải lên Files API một lần, tham chiếu bằng `file_id`.
   - C. Chép mô tả ảnh vào system prompt.
   - D. Gửi ảnh ở lượt `assistant`.
2. Ảnh 280×560 px tốn khoảng bao nhiêu token?
   - A. 28
   - B. 200
   - C. 560
   - D. 156.800
3. Claude đếm sai số vật thể trong ảnh. Cách cải thiện nào bài giảng khuyên?
   - A. Tăng `temperature`.
   - B. Yêu cầu đánh số từng vật thể rồi đếm lại theo cách khác, kèm ảnh mẫu đã biết đáp án.
   - C. Gửi ảnh ở định dạng GIF.
   - D. Chuyển ảnh sang đen trắng.

<details>
<summary>Đáp án</summary>

1. B: base64 bị gửi lại mỗi lượt, `file_id` giữ request nhỏ.
2. B: ⌈280/28⌉ × ⌈560/28⌉ = 10 × 20 = 200.
3. B: chỉ dẫn từng bước và ví dụ mẫu là hai kỹ thuật chính của bài.

</details>

## Nguồn

- [Building with the Claude API · Image support](https://academy.claude.com/courses/building-with-the-claude-api/image-support)
- [Vision](https://platform.claude.com/docs/en/build-with-claude/vision)

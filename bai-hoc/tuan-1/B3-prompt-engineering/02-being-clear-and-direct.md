# W1-B3-02 · Viết prompt rõ ràng và trực tiếp

> **Khoá:** Building with the Claude API · **Bài gốc:** Being clear and direct ([link](https://academy.claude.com/courses/building-with-the-claude-api)) · **Đọc:** ~4 phút

## Bạn sẽ học được gì

- Áp dụng "bài test đồng nghiệp" để phát hiện chỗ mơ hồ trong prompt trước khi chạy eval (bộ đánh giá).
- Viết chỉ dẫn tường minh, bổ sung mục đích ngữ cảnh và dùng diễn đạt khẳng định để Claude dễ tổng quát hoá.
- Trình bày tác vụ nhiều công đoạn thành danh sách bước tuần tự nhằm tránh bỏ sót.

## Nội dung chính

### Bài test đồng nghiệp và chỉ dẫn tường minh

Hãy hình dung Claude như một đồng nghiệp mới rất giỏi chuyên môn nhưng chưa biết quy ước và quy trình nội bộ của nhóm bạn. Model không đọc được ngầm ý nếu bạn chỉ viết yêu cầu ngắn gọn kiểu "Tạo báo cáo lỗi" hay "Tạo dashboard phân tích".

Cách kiểm tra nhanh nhất là **bài test đồng nghiệp**: đưa prompt cho một đồng nghiệp ít ngữ cảnh đọc thử. Nếu họ phải hỏi lại mới làm được, Claude cũng sẽ đoán mò và cho kết quả thiếu ổn định. Khi bạn muốn đầu ra đầy đủ hơn mức cơ bản, hãy nói thẳng thay vì trông đợi model tự suy ra.

### Giải thích mục đích và nói điều nên làm

Hai thói quen nhỏ tạo khác biệt rõ rệt về độ tuân thủ:

- **Nêu lý do phía sau quy tắc:** Giải thích *vì sao* yêu cầu đó quan trọng giúp Claude tự tổng quát hoá cho các tình huống tương tự. Ví dụ, thay vì cấm cụt lủn "Không dùng dấu ba chấm", hãy viết: "Đầu ra sẽ được đọc bởi hệ thống chuyển văn bản thành giọng nói (text-to-speech), nên tránh dấu ba chấm và ký tự đặc biệt khó đọc."
- **Diễn đạt theo hướng khẳng định:** Nói rõ điều cần làm thường hiệu quả hơn danh sách dài các lệnh cấm. Ví dụ, thay vì "Không dùng markdown hay gạch đầu dòng", hãy yêu cầu "Trình bày bằng các đoạn văn xuôi liền mạch, mỗi đoạn 2–3 câu."

### Chia bước tuần tự khi thứ tự quan trọng

Với tác vụ gồm nhiều công đoạn phụ thuộc nhau, hãy liệt kê từng bước bằng danh sách đánh số (`1., 2., 3.`). Cách trình bày tuần tự giúp Claude xử lý đủ đầu việc theo đúng trình tự, thay vì nhảy cóc thẳng sang kết luận.

## Ví dụ code

Ví dụ dưới đây minh hoạ cách chuyển một yêu cầu mơ hồ ("Tóm tắt log lỗi này") thành prompt rõ ràng, có mục đích sử dụng và các bước tuần tự:

```python
import anthropic

client = anthropic.Anthropic()

# Prompt tường minh: nêu mục đích, phong cách khẳng định và bước tuần tự
prompt = """
Tóm tắt sự cố từ đoạn log bên dưới để gửi cho nhóm trực vận hành đọc nhanh trên điện thoại.
Trình bày bằng văn xuôi ngắn gọn, tránh ký hiệu trang trí dư thừa.

Thực hiện lần lượt 3 bước:
1. Nêu nguyên nhân gốc có khả năng cao nhất trong 1 câu.
2. Liệt kê dịch vụ bị ảnh hưởng và mốc thời gian bắt đầu.
3. Đề xuất 2 hành động kiểm tra ngay tiếp theo.

Log:
2026-11-27T08:12:04Z ERROR checkout-api DB pool exhausted (max=20, wait=5000ms)
2026-11-27T08:12:09Z ERROR checkout-api POST /orders failed with HTTP 503
"""

response = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=512,
    messages=[{"role": "user", "content": prompt}],
)

print(response.content[0].text)
```

## Lưu ý

- **Phong cách prompt ảnh hưởng đầu ra:** Nếu bạn muốn câu trả lời ít markdown, hãy viết chính prompt đó gọn nhẹ và ít markdown.
- **Độ dài mặc định trên model mới:** Các model Claude hiện hành trả lời trực tiếp, súc tích hơn (có thể bỏ qua lời tóm tắt dài sau khi gọi tool); nếu cần báo cáo tiến độ hoặc tóm tắt ngắn, hãy yêu cầu tường minh.
- **Tránh nhồi mệnh lệnh cứng nhắc:** Khi đã giải thích rõ ngữ cảnh và bước làm, không cần viết hoa hàng loạt (`NEVER`, `ALWAYS`); nếu cần ép cứng cấu trúc dữ liệu, hãy dùng structured outputs (đầu ra có cấu trúc).

## Tự kiểm tra

1. "Bài test đồng nghiệp" dùng để kiểm tra điều gì khi viết prompt?
   - A. Đo tốc độ phản hồi của API
   - B. Xem một người ít ngữ cảnh có hiểu và làm đúng yêu cầu trong prompt hay không
   - C. Kiểm tra số token có vượt context window (cửa sổ ngữ cảnh) hay không
   - D. Chấm điểm chất lượng ví dụ `few-shot`

2. Vì sao nên giải thích lý do phía sau một quy tắc định dạng trong prompt?
   - A. Để tăng lượng token đầu vào giúp kích hoạt prompt caching
   - B. Để model hiểu mục tiêu và tự tổng quát hoá cho các trường hợp liên quan
   - C. Vì Claude bỏ qua mọi câu lệnh không có chữ "vì"
   - D. Để thay thế hoàn toàn nhu cầu dùng system prompt

3. Khi muốn Claude trả lời bằng văn xuôi thay vì danh sách gạch đầu dòng, cách viết nào hiệu quả hơn?
   - A. Chỉ viết lặp lại nhiều lần "KHÔNG DÙNG GẠCH ĐẦU DÒNG"
   - B. Nêu rõ cách trình bày mong muốn ("viết bằng các đoạn văn xuôi liền mạch") và hạn chế gạch đầu dòng trong chính prompt
   - C. Đặt `temperature=0` trong request
   - D. Dùng `prefill` ở lượt `assistant`

<details>
<summary>Đáp án</summary>

1. B: Nếu đồng nghiệp ít ngữ cảnh còn thấy mơ hồ, Claude cũng thiếu thông tin để trả lời đúng ý.
2. B: Ngữ cảnh mục đích giúp model suy luận đúng tinh thần yêu cầu thay vì chỉ áp dụng máy móc một ngoại lệ.
3. B: Diễn đạt khẳng định kết hợp đồng bộ phong cách prompt giúp định hướng định dạng ổn định hơn lệnh cấm đơn thuần.

</details>

## Nguồn

- [Building with the Claude API](https://academy.claude.com/courses/building-with-the-claude-api)
- [Prompting best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
- Viết dựa trên tài liệu chính thức, không xem được nội dung bài giảng.

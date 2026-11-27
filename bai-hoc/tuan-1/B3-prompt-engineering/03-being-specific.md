# W1-B3-03 · Cụ thể hoá yêu cầu trong prompt

> **Khoá:** Building with the Claude API · **Bài gốc:** Being specific ([link](https://academy.claude.com/courses/building-with-the-claude-api)) · **Đọc:** ~4 phút

## Bạn sẽ học được gì

- Xác định bốn yếu tố cần cụ thể hoá: đối tượng đọc, phạm vi, tiêu chí chất lượng và định dạng đầu ra.
- Thiết kế đường thoát khi thiếu dữ liệu để hạn chế bịa thông tin.
- Kiểm soát định dạng và bỏ lời mở đầu đúng chuẩn trên model Claude hiện hành.

## Nội dung chính

### Cụ thể hoá khác với viết dài

Cụ thể hoá không phải là viết thật dài, mà là khoá chặt những điểm dễ bị hiểu theo nhiều cách. Một lệnh chung chung như "Đánh giá đoạn code này" có thể trả về góp ý đặt tên, hiệu năng hoặc bảo mật tuỳ lượt chạy.

Để đầu ra ổn định, hãy làm rõ bốn điểm:

1. **Đối tượng đọc:** Kỹ sư backend, người mới hay khách hàng không chuyên?
2. **Phạm vi:** Cần kiểm tra khía cạnh nào và **bỏ qua** khía cạnh nào?
3. **Định dạng đầu ra:** Văn xuôi, bảng hay JSON; giới hạn độ dài bao nhiêu?
4. **Tiêu chí đạt chuẩn:** Ngưỡng hoặc nguyên tắc cụ thể để chọn nội dung báo cáo.

### Xử lý trường hợp biên và thiếu dữ liệu

Nếu prompt không chỉ định cách phản ứng khi dữ liệu thiếu, model dễ suy đoán và bịa thông tin.

Hãy nêu tường minh đường thoát (fallback), ví dụ: "Chỉ trích xuất ngày hết hạn ghi rõ trong hợp đồng. Nếu không có, trả về đúng chuỗi `KHONG_CO_THONG_TIN` và không suy diễn." Quy tắc này giúp giảm ảo giác và giúp code phía sau dễ kiểm tra.

### Kiểm soát định dạng và bỏ lời mở đầu

Để loại bỏ câu rào đón kiểu "Dưới đây là bản tóm tắt:", hãy yêu cầu trực tiếp trong system prompt (chỉ dẫn chung cho hội thoại): "Trả lời thẳng vào nội dung, không thêm lời mở đầu."

| Nhu cầu định dạng | Cách cụ thể hoá phù hợp |
|---|---|
| Văn bản người dùng đọc trực tiếp | Mô tả rõ bố cục, giọng văn và giới hạn độ dài |
| Tách nhiều mục trong một phản hồi | Bọc từng mục bằng thẻ XML cố định |
| Parse tự động bằng code với JSON | Dùng structured outputs (đầu ra có cấu trúc) theo JSON Schema |

## Ví dụ code

Ví dụ dưới đây cụ thể hoá đối tượng, phạm vi bảo mật, giới hạn độ dài và chuỗi trả về khi không có lỗi:

```python
import anthropic

client = anthropic.Anthropic()

system_prompt = (
    "Bạn là kỹ sư bảo mật backend. "
    "Trả lời thẳng vào nội dung, không thêm lời mở đầu hay kết luận."
)

user_prompt = """
Kiểm tra đoạn SQL bên dưới cho kỹ sư backend.
Phạm vi: chỉ báo lỗi SQL injection và quyền truy cập; bỏ qua góp ý đặt tên hay hiệu năng.
Định dạng: tối đa 3 gạch đầu dòng, mỗi dòng dưới 25 từ gồm [Mức độ] Mô tả - Cách sửa.
Nếu không có rủi ro thuộc phạm vi trên, trả về đúng chuỗi: KHONG_PHAT_HIEN_RUI_RO.

Đoạn code:
query = f"SELECT * FROM users WHERE email = '{user_email}'"
"""

response = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=300,
    system=system_prompt,
    messages=[{"role": "user", "content": user_prompt}],
)

print(response.content[0].text)
```

## Lưu ý

- **Không dùng `prefill`:** Trên model Claude hiện hành (11/2026), điền sẵn tin nhắn `assistant` cuối cùng trả lỗi 400; thay bằng chỉ dẫn trực tiếp, thẻ XML hoặc structured outputs.
- **Tránh quy tắc quá cứng nhắc:** Model mới bám chỉ dẫn sát hơn thế hệ cũ; hãy kiểm chứng mọi ràng buộc bằng eval (bộ đánh giá).
- **Mặc định dùng LaTeX cho công thức toán:** Nếu giao diện chỉ hỗ trợ văn bản thuần, hãy yêu cầu cụ thể không dùng LaTeX.

## Tự kiểm tra

1. Yếu tố nào giúp giảm mạnh tình trạng bịa thông tin khi đầu vào thiếu câu trả lời?
   - A. Yêu cầu model viết thật dài
   - B. Quy định rõ chuỗi trả về mặc định khi thiếu dữ liệu
   - C. Đặt `top_p=0.1` trong request
   - D. Lặp lại câu hỏi ba lần ở cuối prompt

2. Trên model Claude mới, cách nào đúng để loại bỏ lời mở đầu kiểu "Dưới đây là kết quả:"?
   - A. Dùng `prefill` ở lượt `assistant` cuối cùng
   - B. Đặt chỉ dẫn trực tiếp trong system prompt hoặc dùng thẻ XML / structured outputs
   - C. Giảm `max_tokens` xuống 50
   - D. Chỉ gửi prompt bằng tiếng Anh

3. Khi nào nên ưu tiên structured outputs thay vì chỉ mô tả JSON bằng lời?
   - A. Khi người dùng đọc trực tiếp văn xuôi
   - B. Khi không cần kiểm tra cú pháp đầu ra
   - C. Khi ứng dụng cần parse JSON tự động và tuân thủ schema tuyệt đối
   - D. Khi muốn tăng độ ngẫu nhiên của phản hồi

<details>
<summary>Đáp án</summary>

1. B: Đường thoát rõ ràng giúp model báo thiếu thông tin thay vì tự suy diễn.
2. B: `prefill` trả lỗi 400 trên model mới; chỉ dẫn trực tiếp, thẻ XML hoặc structured outputs là hướng được hỗ trợ.
3. C: Structured outputs ép đầu ra theo JSON Schema ở tầng giải mã, ổn định hơn nhắc bằng lời.

</details>

## Nguồn

- [Building with the Claude API](https://academy.claude.com/courses/building-with-the-claude-api)
- [Prompting best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
- Viết dựa trên tài liệu chính thức, không xem được nội dung bài giảng.

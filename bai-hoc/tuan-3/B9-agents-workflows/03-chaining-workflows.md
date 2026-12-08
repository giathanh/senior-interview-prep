# W3-B9-03 · Workflow nối chuỗi (Chaining workflows)

> **Khoá:** Building with the Claude API · **Bài gốc:** Chaining workflows ([link](https://academy.claude.com/courses/building-with-the-claude-api/chaining-workflows)) · **Đọc:** ~5 phút

## Bạn sẽ học được gì

- Mô tả mẫu chaining (prompt chaining): chia tác vụ lớn thành các bước nối tiếp, bước sau dùng kết quả bước trước.
- Chèn bước kiểm tra bằng code (gate) giữa các lần gọi Claude.
- Dùng chaining để xử lý trường hợp Claude bỏ qua ràng buộc trong prompt dài: viết trước, sửa sau.

## Nội dung chính

### Mẫu chaining

Chaining tách một tác vụ lớn thành chuỗi bước nhỏ chạy **lần lượt**. Mỗi bước nhận đầu ra của bước trước làm đầu vào. Khác với parallelization ([W3-B9-02](02-parallelization-workflows.md)), các bước ở đây phụ thuộc nhau nên không chạy song song được.

Ví dụ của bài giảng: công cụ tự làm video ngắn cho mạng xã hội.

1. Tìm các chủ đề đang thịnh hành trên mạng xã hội (code gọi API, không cần Claude).
2. Claude chọn một chủ đề phù hợp và nghiên cứu nó.
3. Claude viết kịch bản video ngắn từ kết quả nghiên cứu.
4. Tạo video bằng avatar AI và chuyển văn bản thành giọng nói (dịch vụ khác).
5. Đăng video.

Để ý bước 1, 4, 5 không phải lời gọi Claude. Chuỗi có thể xen kẽ code thường: gọi API, kiểm tra dữ liệu, chuyển định dạng.

### Gate: kiểm tra giữa các bước

Vì bước sau dùng đầu ra bước trước, lỗi ở đầu chuỗi sẽ lan xuống cuối. Đặt **gate** (cổng kiểm tra bằng code) giữa các bước: kịch bản có dài quá 60 giây không, có đủ các phần bắt buộc không. Không đạt thì dừng, thử lại bước đó, hoặc báo lỗi sớm thay vì tốn tiền tạo video hỏng.

### Ứng dụng quan trọng: ràng buộc bị bỏ qua trong prompt dài

Bạn yêu cầu Claude viết một bài báo kỹ thuật, kèm danh sách ràng buộc:

- Không nhắc rằng bài được viết bởi AI.
- Không dùng emoji.
- Tránh văn phong sáo rỗng.
- Giọng chuyên nghiệp.

Thường kết quả vẫn vi phạm vài điều. Prompt càng nhiều yêu cầu, càng dễ có yêu cầu bị lơ đi. Thêm chữ "TUYỆT ĐỐI KHÔNG" vào prompt hiếm khi giải quyết được tận gốc.

Cách của chaining: **chấp nhận bản nháp đầu, rồi sửa ở bước riêng.**

1. Bước 1: Claude viết bài với yêu cầu chính về nội dung.
2. Bước 2: gửi lại bản nháp kèm một danh sách sửa cụ thể: xoá câu nhắc tới AI, xoá emoji, viết lại các đoạn sáo rỗng theo giọng một người viết tài liệu kỹ thuật.

Bước 2 chỉ có một việc là sửa theo danh sách, nên Claude làm tốt hơn nhiều so với vừa viết vừa nhớ mười ràng buộc. Một gate bằng code (ví dụ regex tìm emoji) có thể kiểm tra kết quả bước 2.

### Khi nào dùng chaining

- Tác vụ phức tạp, nhiều yêu cầu, tách được thành các bước cố định.
- Claude hay bỏ qua ràng buộc khi prompt quá dài.
- Cần kiểm tra hoặc xử lý đầu ra giữa các bước.
- Muốn mỗi lần gọi Claude tập trung vào một việc, dễ viết eval cho từng bước.

Cái giá: nhiều lần gọi nối tiếp nên **độ trễ tăng**. Bạn đổi tốc độ lấy độ chính xác.

## Ví dụ code

Viết bài rồi sửa theo danh sách, có gate kiểm tra emoji bằng code.

```python
import re

import anthropic

client = anthropic.Anthropic()
MODEL = "claude-opus-5-5"
EMOJI = re.compile("[\U0001F300-\U0001FAFF☀-➿]")


def ask(prompt: str) -> str:
    msg = client.messages.create(
        model=MODEL, max_tokens=4096, messages=[{"role": "user", "content": prompt}]
    )
    return "".join(b.text for b in msg.content if b.type == "text")


def write_article(topic: str) -> str:
    # Bước 1: chỉ tập trung vào nội dung
    draft = ask(f"Viết một bài báo kỹ thuật khoảng 600 từ về {topic} cho lập trình viên.")

    # Bước 2: một việc duy nhất là sửa theo danh sách
    revised = ask(
        f"<article>{draft}</article>\n\n"
        "Sửa bài trên theo các bước sau, giữ nguyên ý chính:\n"
        "1. Xoá mọi câu nhắc rằng bài do AI viết.\n"
        "2. Xoá toàn bộ emoji.\n"
        "3. Viết lại các câu sáo rỗng, phóng đại theo giọng người viết tài liệu kỹ thuật.\n"
        "Chỉ trả về bài đã sửa."
    )

    # Gate bằng code: kiểm tra lại thay vì tin tuyệt đối
    if EMOJI.search(revised):
        revised = EMOJI.sub("", revised)
    return revised
```

## Lưu ý

- Câu bẫy: "muốn Claude tuân thủ thêm ràng buộc thì cứ thêm vào cùng prompt". Khi prompt đã dài, tách bước sửa riêng thường hiệu quả hơn.
- Chaining không tự sửa lỗi lan truyền: cần gate giữa các bước.
- Bước sửa nên nhận bản nháp trong thẻ XML để Claude phân biệt dữ liệu với chỉ dẫn.

## Tự kiểm tra

1. Đặc điểm nào phân biệt chaining với parallelization?
   - A. Chaining dùng nhiều model khác nhau.
   - B. Các bước trong chaining chạy lần lượt, bước sau dùng kết quả bước trước.
   - C. Chaining không dùng Claude.
   - D. Chaining luôn nhanh hơn.
2. Claude viết bài vẫn dùng emoji dù prompt đã cấm, cùng nhiều ràng buộc khác. Cách xử lý theo bài giảng?
   - A. Viết chữ "KHÔNG" in hoa nhiều lần.
   - B. Chấp nhận bản nháp, rồi gửi bước sửa riêng với danh sách thay đổi cụ thể.
   - C. Chuyển sang agent.
   - D. Bật `temperature=0`.
3. "Gate" trong chaining là gì?
   - A. Một model nhỏ hơn.
   - B. Bước kiểm tra bằng code giữa các lần gọi, dừng hoặc thử lại nếu đầu ra không đạt.
   - C. Giới hạn tốc độ của API.
   - D. Bước chạy song song.

<details>
<summary>Đáp án</summary>

1. B: chaining là chuỗi bước phụ thuộc nhau.
2. B: tách việc sửa thành bước riêng giúp Claude tập trung vào từng ràng buộc. (D sai thêm một lẽ: model mới không nhận `temperature`.)
3. B: gate chặn lỗi trước khi nó lan xuống các bước sau.

</details>

## Nguồn

- [Chaining workflows](https://academy.claude.com/courses/building-with-the-claude-api/chaining-workflows)
- [Building effective agents](https://www.anthropic.com/research/building-effective-agents)
- [Prompting best practices: Chain complex prompts](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices#chain-complex-prompts)

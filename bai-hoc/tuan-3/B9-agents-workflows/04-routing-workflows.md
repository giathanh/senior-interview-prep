# W3-B9-04 · Workflow định tuyến (Routing workflows)

> **Khoá:** Building with the Claude API · **Bài gốc:** Routing workflows ([link](https://academy.claude.com/courses/building-with-the-claude-api/routing-workflows)) · **Đọc:** ~5 phút

## Bạn sẽ học được gì

- Mô tả mẫu routing: phân loại đầu vào rồi chuyển tới đúng một nhánh xử lý chuyên biệt.
- Viết bước phân loại đáng tin cậy bằng structured outputs với danh sách nhãn cố định.
- Biết điều kiện để routing đáng với chi phí một lần gọi thêm.

## Nội dung chính

### Vấn đề: một prompt không hợp với mọi loại yêu cầu

Công cụ viết kịch bản video ngắn nhận một chủ đề từ người dùng. Nhưng chủ đề khác nhau cần kiểu nội dung khác nhau: "lập trình Python" nên thành video giáo dục, rõ ràng, có ví dụ; "lướt sóng" nên thành video giải trí, nhịp nhanh, hình ảnh mạnh. Một prompt chung "viết kịch bản về {chủ đề}" sẽ cho ra thứ trung bình cho mọi loại.

### Giải pháp: phân loại trước, xử lý sau

Bài giảng định nghĩa sáu thể loại: giải trí, giáo dục, hài, vlog cá nhân, review, kể chuyện. Mỗi thể loại có một **mẫu prompt riêng** với chỗ trống cho chủ đề, viết theo đúng phong cách của thể loại đó.

Luồng xử lý có hai bước:

1. **Router:** một lần gọi Claude chỉ để phân loại chủ đề vào một trong sáu nhãn. Prompt chứa chủ đề trong thẻ XML và danh sách nhãn; Claude trả đúng một tên nhãn, ví dụ "giáo dục".
2. **Nhánh chuyên biệt:** code chọn mẫu prompt ứng với nhãn đó và gọi Claude viết kịch bản.

Mỗi nhánh có thể khác nhau hoàn toàn: prompt riêng, tool riêng, thậm chí là một workflow nhiều bước riêng. Router chỉ chuyển đầu vào tới **đúng một** nhánh. Đây là điểm khác parallelization ([W3-B9-02](02-parallelization-workflows.md)), nơi đầu vào đi qua tất cả các nhánh.

### Làm router đáng tin cậy

Nếu router trả về "Giáo dục." (có dấu chấm) hay "Video giáo dục" thì code tra mẫu prompt sẽ hỏng. Đừng phân tích văn bản tự do. Dùng structured outputs với trường `enum` liệt kê đúng các nhãn hợp lệ: Claude chỉ có thể trả một trong số đó.

Nên có thêm nhãn "khác" hoặc nhánh mặc định cho đầu vào không khớp nhãn nào, thay vì ép Claude chọn bừa.

### Routing theo độ khó để tiết kiệm chi phí

Bài viết *Building effective agents* nêu thêm một kiểu routing hay dùng: câu hỏi dễ, phổ biến chuyển tới model nhỏ, rẻ (như `claude-haiku-5-5`); câu hỏi khó chuyển tới model mạnh hơn (như `claude-opus-5-5`). Một ví dụ khác là chăm sóc khách hàng: câu hỏi chung, yêu cầu hoàn tiền, hỗ trợ kỹ thuật mỗi loại đi một quy trình riêng.

Bước phân loại cũng không nhất thiết là LLM: nếu dữ liệu có sẵn nhãn hay một bộ phân loại truyền thống đủ tốt, dùng nó cho rẻ.

### Khi nào dùng routing

- Có nhiều loại yêu cầu cần cách xử lý khác nhau rõ rệt.
- Các loại **định nghĩa được rõ ràng**, có ranh giới.
- Phân loại được chính xác (bằng Claude hoặc cách khác).
- Lợi ích của nhánh chuyên biệt lớn hơn chi phí và độ trễ của một lần gọi router.

Nhãn chồng lấn nhiều thì router sẽ hay chọn sai; khi đó nên gộp nhãn.

## Ví dụ code

Router dùng structured outputs với `enum`, rồi chọn mẫu prompt theo nhãn.

```python
import json

import anthropic

client = anthropic.Anthropic()
MODEL = "claude-opus-5-5"

TEMPLATES = {
    "giáo dục": "Viết kịch bản video 60 giây dạy khái niệm cốt lõi của <topic>{topic}</topic>, có một ví dụ cụ thể.",
    "giải trí": "Viết kịch bản video 60 giây nhịp nhanh, hình ảnh mạnh về <topic>{topic}</topic>.",
    "hài": "Viết kịch bản video hài 60 giây về <topic>{topic}</topic>, có một cú twist ở cuối.",
    "vlog cá nhân": "Viết kịch bản vlog 60 giây kể trải nghiệm cá nhân với <topic>{topic}</topic>.",
    "review": "Viết kịch bản review 60 giây về <topic>{topic}</topic>: ưu, nhược, kết luận.",
    "kể chuyện": "Viết kịch bản 60 giây kể một câu chuyện có mở, thân, kết về <topic>{topic}</topic>.",
}

ROUTE_SCHEMA = {
    "type": "object",
    "properties": {"category": {"type": "string", "enum": list(TEMPLATES)}},
    "required": ["category"],
    "additionalProperties": False,
}


def text_of(msg) -> str:
    return "".join(b.text for b in msg.content if b.type == "text")


def route(topic: str) -> str:
    msg = client.messages.create(
        model=MODEL,
        max_tokens=200,
        messages=[{"role": "user", "content": f"Phân loại chủ đề video sau vào một thể loại.\n<topic>{topic}</topic>"}],
        output_config={"format": {"type": "json_schema", "schema": ROUTE_SCHEMA}},
    )
    # enum không đảm bảo chữ hoa/thường: chuẩn hoá trước khi tra bảng
    return json.loads(text_of(msg))["category"].lower()


def write_script(topic: str) -> str:
    category = route(topic)  # bước 1: router
    prompt = TEMPLATES[category].format(topic=topic)  # bước 2: nhánh chuyên biệt
    msg = client.messages.create(
        model=MODEL, max_tokens=2048, messages=[{"role": "user", "content": prompt}]
    )
    return text_of(msg)
```

## Lưu ý

- Câu bẫy: nhầm routing với parallelization. Routing chọn **một** nhánh; parallelization chạy **mọi** nhánh rồi tổng hợp.
- Đừng phân tích nhãn từ văn bản tự do; dùng `enum` trong structured outputs. Bài giảng không dùng prefill, và prefill cũng không còn dùng được trên các model mới.
- Tài liệu structured outputs cảnh báo: giá trị `enum` có thể lệch chữ hoa/thường (thường ở chữ đầu sau dấu cách). So sánh nhãn không phân biệt hoa thường.

## Tự kiểm tra

1. Mẫu routing gồm hai bước nào?
   - A. Tạo và chấm
   - B. Phân loại đầu vào, rồi chuyển tới nhánh xử lý chuyên biệt tương ứng
   - C. Chia nhỏ và tổng hợp
   - D. Đọc file và ghi file
2. Cách nào giúp router luôn trả về nhãn hợp lệ?
   - A. Yêu cầu "chỉ trả một từ" trong prompt.
   - B. Dùng structured outputs với `enum` chứa danh sách nhãn.
   - C. Tăng `max_tokens`.
   - D. Dùng prefill.
3. Điều kiện nào **không** phải lý do tốt để dùng routing?
   - A. Các loại yêu cầu cần xử lý rất khác nhau.
   - B. Các loại được định nghĩa rõ ràng.
   - C. Các nhãn chồng lấn nhiều, khó phân biệt.
   - D. Muốn gửi câu dễ cho model rẻ, câu khó cho model mạnh.

<details>
<summary>Đáp án</summary>

1. B: router phân loại, code chọn nhánh.
2. B: `enum` giới hạn đầu ra vào đúng các nhãn hợp lệ.
3. C: nhãn chồng lấn khiến router chọn sai thường xuyên.

</details>

## Nguồn

- [Routing workflows](https://academy.claude.com/courses/building-with-the-claude-api/routing-workflows)
- [Building effective agents](https://www.anthropic.com/research/building-effective-agents)
- [Structured outputs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs)

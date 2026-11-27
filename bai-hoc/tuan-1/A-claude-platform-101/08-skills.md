# W1-A08 · Gói kỹ năng (Skills)

> **Khoá:** Claude Platform 101 · **Bài gốc:** Skills ([link](https://academy.claude.com/courses/claude-platform-101)) · **Đọc:** ~4 phút

## Bạn sẽ học được gì

- Hiểu skill là gì và khác gì so với system prompt thông thường.
- Nắm cơ chế nạp dần theo 3 cấp độ (progressive disclosure) giúp tiết kiệm context window.
- Biết cách gắn Anthropic Skills và Custom Skills vào request Messages API.

## Nội dung chính

**Skill** (gói hướng dẫn và script, nạp khi cần) là một thư mục chứa quy trình, tài liệu tham khảo và mã nguồn thực thi để biến Claude thành chuyên gia cho một tác vụ cụ thể. Khác với prompt (nội dung gửi cho model) chỉ tồn tại trong một cuộc hội thoại, skill được tạo một lần và tái sử dụng tự động khi request khớp nhu cầu.

### Cơ chế nạp dần (Progressive disclosure)

Skill hoạt động trong môi trường máy ảo có hệ thống tệp. Nhờ đó, Claude không nạp toàn bộ nội dung ngay từ đầu mà dùng **progressive disclosure** (nạp thông tin theo từng cấp độ khi cần):

| Cấp độ | Thời điểm nạp | Chi phí token | Nội dung |
|---|---|---|---|
| **Cấp 1: Metadata** | Luôn nạp lúc khởi động | ~100 token/skill | `name` và `description` trong YAML frontmatter |
| **Cấp 2: Instructions** | Khi request khớp mô tả | Thường dưới 5K token | Phần thân `SKILL.md` chứa quy trình, hướng dẫn |
| **Cấp 3: Resources & code** | Khi bước làm cần tới | Chỉ tính phần đọc ra | Tệp phụ (schema, mẫu) và script chạy bằng Bash |

Trường `description` ở cấp 1 rất quan trọng vì Claude dựa vào đó để quyết định có kích hoạt skill hay không; nó cần nêu rõ skill làm gì và khi nào nên dùng. Ở cấp 3, script chạy trực tiếp qua Bash cho kết quả ổn định mà không cần đưa toàn bộ mã nguồn vào context window (cửa sổ ngữ cảnh).

### Hai nguồn Skill và cách dùng qua API

Trong Messages API, cả hai nguồn skill đều khai báo giống nhau qua tham số `container.skills` (tối đa 20 skill mỗi request) và **bắt buộc bật kèm tool `code_execution`** vì skill chạy trong container của công cụ này:

- **Anthropic Skills (`type: "anthropic"`):** do Anthropic dựng sẵn và bảo trì, gồm các mã ngắn `pptx`, `xlsx`, `docx`, `pdf` để tạo và xử lý tài liệu văn phòng.
- **Custom Skills (`type: "custom"`):** do bạn tự đóng gói quy trình nội bộ và tải lên qua Skills API (`client.skills.*`), chỉ hiển thị riêng trong workspace của bạn, có ID sinh tự động dạng `skill_...`.

Chi tiết cách viết và kiểm thử custom skill sẽ được học sâu ở tuần 3 (nhóm I).

## Ví dụ code

```python
import anthropic

client = anthropic.Anthropic()

# Gắn Anthropic Skill tạo bảng tính Excel vào request Messages API
response = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=4096,
    container={
        "skills": [
            {
                "type": "anthropic",
                "skill_id": "xlsx",
                "version": "latest",
            }
        ]
    },
    # Skill chạy trong container của code execution nên bắt buộc bật tool này
    tools=[{"type": "code_execution_20250825", "name": "code_execution"}],
    messages=[
        {
            "role": "user",
            "content": "Tạo tệp Excel theo dõi chi phí 3 tháng Q1 gồm tổng cộng và biểu đồ cột.",
        }
    ],
)

for block in response.content:
    if block.type == "text":
        print(block.text)
```

## Lưu ý

- **Không quên `code_execution`:** truyền `container.skills` mà thiếu tool `code_execution` trong `tools` sẽ khiến skill không có môi trường thực thi.
- **Chất lượng `description` quyết định việc kích hoạt:** mô tả quá chung chung khiến Claude bỏ qua skill hoặc gọi nhầm lúc không cần.
- **API hiện hành:** Skills API và Files API đã ra khỏi beta (`client.skills.*`, `client.files.*`), không còn cần truyền `anthropic-beta` header như các bài giảng cũ có thể minh hoạ.
- Dữ liệu skill không thuộc diện Zero Data Retention (ZDR — không lưu giữ dữ liệu), nên cần cân nhắc nếu ứng dụng có yêu cầu tuân thủ nghiêm ngặt.

## Tự kiểm tra

1. Trong cơ chế nạp dần của Skill, thành phần nào luôn nằm sẵn trong system prompt từ đầu?
   - A. Toàn bộ thư mục `scripts/`.
   - B. Toàn bộ nội dung tệp `SKILL.md`.
   - C. Chỉ phần metadata (`name` và `description`) trong YAML frontmatter.
   - D. Mọi tệp tài liệu tham khảo đi kèm.
2. Khi dùng Skill qua Messages API, bạn bắt buộc phải kèm theo công cụ nào trong mảng `tools`?
   - A. `web_search`
   - B. `code_execution`
   - C. `text_editor`
   - D. Không cần khai báo tool nào.
3. Trong Messages API, sự khác biệt khi khai báo Anthropic Skill và Custom Skill là gì?
   - A. Anthropic Skill dùng `type: "anthropic"` với tên ngắn (`pptx`, `xlsx`…), còn Custom Skill dùng `type: "custom"` với `skill_id` sinh tự động.
   - B. Custom Skill không dùng tham số `container`.
   - C. Anthropic Skill không cần `code_execution`.
   - D. Chỉ dùng được một loại trong mỗi request.

<details>
<summary>Đáp án</summary>

1. C: Nhờ progressive disclosure, lúc khởi động chỉ có `name` và `description` (~100 token/skill) được nạp để Claude nhận diện khi cần kích hoạt.
2. B: Skill chạy bên trong container của `code_execution`, nên tool này là điều kiện bắt buộc.
3. A: Cấu trúc `container.skills` giống hệt nhau; chỉ khác giá trị `type` (`anthropic` so với `custom`), định dạng `skill_id` và nơi quản lý.

</details>

## Nguồn

- [Claude Platform 101](https://academy.claude.com/courses/claude-platform-101)
- [Agent Skills overview](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview)
- [Using Agent Skills with the API](https://platform.claude.com/docs/en/build-with-claude/skills-guide)
- Viết dựa trên tài liệu chính thức, không xem được nội dung bài giảng.

# W3-B9-06 · Quan sát môi trường (Environment inspection)

> **Khoá:** Building with the Claude API · **Bài gốc:** Environment inspection ([link](https://academy.claude.com/courses/building-with-the-claude-api/environment-inspection)) · **Đọc:** ~5 phút

## Bạn sẽ học được gì

- Hiểu vì sao agent phải **quan sát môi trường** sau mỗi hành động.
- Nắm nguyên tắc "đọc trước khi ghi" khi agent sửa file.
- Thiết kế tool trả về đủ thông tin để Claude tự kiểm tra kết quả.

## Nội dung chính

### Agent làm việc "mù" nếu không quan sát

Khi bạn gọi một hàm, bạn biết nó chạy đúng hay sai. Claude thì không, trừ khi tool **trả lại thông tin** về trạng thái mới. Quan sát môi trường (environment inspection) nghĩa là sau mỗi hành động, agent có cách nhìn thấy hệ quả của hành động đó.

Ví dụ rõ nhất là computer use: sau mỗi cú click hay lần gõ phím, Claude nhận một **ảnh chụp màn hình** mới. Nhờ vậy nó biết nút đã bấm chưa, trang đã tải chưa, hộp thoại nào vừa hiện ra, rồi mới quyết định bước kế tiếp.

### Đọc trước khi ghi

Với việc sửa code, nguyên tắc tương tự là **đọc file trước khi sửa**. Bài giảng minh hoạ: người dùng yêu cầu thêm route `/items` vào một ứng dụng web. Claude không viết mò, mà:

1. Đọc `main.py` (31 dòng) để hiểu cấu trúc, cách đặt tên, thư viện đang dùng.
2. Sau đó mới thêm hàm `get_items` khoảng 5 dòng, khớp phong cách sẵn có.

Nếu không đọc, Claude có thể ghi đè nội dung, trùng tên hàm, hoặc dùng sai framework. Claude Code làm đúng như vậy: luôn đọc file trước khi chỉnh sửa.

### Ví dụ: agent làm video

Agent làm video ở bài [W3-B9-05](05-agents-and-tools.md) không thể "xem" video nó vừa tạo. Giải pháp là cho nó công cụ để biến video thành thứ Claude đọc được. System prompt hướng dẫn:

- Dùng **whisper.cpp** để tạo phụ đề có mốc thời gian, nhờ đó Claude kiểm tra lời thoại có đúng chỗ không.
- Dùng **FFmpeg** chụp ảnh khung hình định kỳ, nhờ đó Claude xem hình ảnh có khớp kịch bản không.

Sau khi dựng video, agent tự kiểm tra bằng phụ đề và ảnh chụp, phát hiện lỗi và sửa trước khi đăng.

### Lợi ích của việc quan sát

| Lợi ích | Ý nghĩa |
|---|---|
| Theo dõi tiến độ | Biết mình đang ở đâu so với mục tiêu |
| Phát hiện lỗi | Thấy ngay khi một bước không như mong đợi |
| Kiểm tra chất lượng | Đánh giá kết quả trước khi báo xong |
| Hành vi thích ứng | Đổi hướng khi môi trường khác dự kiến |

### Câu hỏi then chốt khi thiết kế

Với mỗi hành động agent có thể làm, hãy tự hỏi: **"Làm sao Claude biết hành động này đã thành công?"** Nếu câu trả lời là "không có cách nào", bạn cần thêm tool quan sát, hoặc cho tool hành động trả về trạng thái sau khi chạy.

## Ví dụ code

Hai cách giúp agent quan sát: tool đọc file, và tool ghi trả lại kết quả sau khi ghi thay vì chỉ "OK".

```python
from pathlib import Path

ROOT = Path("workspace").resolve()


def safe_path(relative: str) -> Path:
    path = (ROOT / relative).resolve()
    if not path.is_relative_to(ROOT):  # chặn đường dẫn thoát khỏi thư mục làm việc
        raise ValueError("Đường dẫn nằm ngoài workspace")
    return path


def read_file(relative: str) -> str:
    lines = safe_path(relative).read_text(encoding="utf-8").splitlines()
    # Đánh số dòng để Claude dễ tham chiếu vị trí cần sửa
    return "\n".join(f"{i:>4} | {line}" for i, line in enumerate(lines, 1))


def append_to_file(relative: str, code: str) -> str:
    path = safe_path(relative)
    with path.open("a", encoding="utf-8") as f:
        f.write("\n" + code.rstrip() + "\n")
    # Trả lại phần cuối file để Claude tự xác nhận đã ghi đúng
    tail = read_file(relative).splitlines()[-10:]
    return "Đã ghi. 10 dòng cuối hiện tại:\n" + "\n".join(tail)


TOOLS = [
    {
        "name": "read_file",
        "description": "Đọc file trong workspace, trả nội dung có đánh số dòng. "
                       "Luôn đọc file trước khi sửa.",
        "input_schema": {
            "type": "object",
            "properties": {"relative": {"type": "string"}},
            "required": ["relative"],
        },
    },
    {
        "name": "append_to_file",
        "description": "Thêm code vào cuối file, trả 10 dòng cuối sau khi ghi để kiểm tra.",
        "input_schema": {
            "type": "object",
            "properties": {"relative": {"type": "string"}, "code": {"type": "string"}},
            "required": ["relative", "code"],
        },
    },
]
```

Ghép `TOOLS` này vào vòng lặp agent của bài trước là có một agent biết đọc trước khi ghi và tự xác nhận kết quả.

## Lưu ý

- Câu bẫy: "tool ghi file chỉ cần trả `OK` cho gọn". Trả `OK` khiến Claude không kiểm chứng được gì; nên trả trạng thái mới hoặc một phần nội dung sau khi ghi.
- Quan sát tốn token: ảnh chụp màn hình và file dài làm ngữ cảnh phình nhanh. Chỉ trả phần cần thiết, như 10 dòng cuối ở trên.
- Luôn giới hạn phạm vi file agent được đụng tới, như `safe_path` ở trên.

## Tự kiểm tra

1. Trong computer use, Claude biết kết quả của một cú click bằng cách nào?
   - A. Đoán dựa trên kinh nghiệm.
   - B. Nhận ảnh chụp màn hình mới sau mỗi hành động.
   - C. Đọc log của hệ điều hành.
   - D. Không cần biết, cứ làm tiếp.
2. Agent được yêu cầu thêm route `/items` vào `main.py`. Bước đầu tiên hợp lý nhất là gì?
   - A. Ghi đè `main.py` bằng phiên bản mới.
   - B. Đọc `main.py` để hiểu cấu trúc và phong cách hiện có.
   - C. Tạo file mới `items.py` mà không xem gì.
   - D. Hỏi người dùng dán toàn bộ code.
3. Agent làm video kiểm tra lời thoại có khớp hình không bằng cách nào?
   - A. Xem trực tiếp file video.
   - B. Dùng whisper.cpp tạo phụ đề có mốc thời gian và FFmpeg chụp khung hình.
   - C. Hỏi người dùng xem giúp.
   - D. Không kiểm tra được.

<details>
<summary>Đáp án</summary>

1. B: ảnh chụp màn hình là cách Claude "nhìn" môi trường.
2. B: đọc trước khi ghi giúp tránh ghi đè và sai phong cách.
3. B: biến video thành văn bản và ảnh mà Claude đọc được.

</details>

## Nguồn

- [Environment inspection](https://academy.claude.com/courses/building-with-the-claude-api/environment-inspection)
- [Building effective agents](https://www.anthropic.com/research/building-effective-agents)

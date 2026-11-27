# W2-B4-11 · Công cụ chỉnh sửa văn bản (text editor tool)

> **Khoá:** Building with the Claude API · **Bài gốc:** The text edit tool ([link](https://academy.claude.com/courses/building-with-the-claude-api/the-text-edit-tool)) · **Đọc:** ~4 phút

## Bạn sẽ học được gì

- Phân biệt text editor tool (công cụ có schema dựng sẵn của Anthropic nhưng chạy phía client) với client tool tự định nghĩa và tool phía server.
- Khai báo đúng phiên bản schema hiện hành `text_editor_20250728` cho các model mới.
- Nắm 4 lệnh chính (`view`, `str_replace`, `create`, `insert`) cùng nguyên tắc kiểm soát lỗi và bảo mật khi thực thi trên hệ thống tệp.

## Nội dung chính

### Schema dựng sẵn, thực thi phía ứng dụng

Khác với client tool tự định nghĩa (bạn phải tự viết toàn bộ `input_schema`), **text editor tool** là công cụ theo schema của Anthropic. Bạn chỉ cần gửi một khai báo ngắn gồm `type` và `name` (cùng tuỳ chọn `max_characters` để giới hạn ký tự khi xem tệp lớn); Claude đã được huấn luyện sẵn đặc tả đầy đủ nên tự sinh đúng tham số.

Tuy nhiên, **đây vẫn là client tool (công cụ phía client)** chứ không phải tool phía server. Khi nhận khối `tool_use`, mã ứng dụng của bạn vẫn trực tiếp đọc, sửa, tạo tệp trên đĩa rồi gửi kết quả lại trong khối `tool_result` (kết quả công cụ). Với các model mới như `claude-opus-5-5`, bạn khai báo `"type": "text_editor_20250728"` và `"name": "str_replace_based_edit_tool"`.

### Bốn lệnh cốt lõi của text editor tool

Mỗi khối `tool_use` do Claude sinh ra sẽ chứa trường `command` xác định thao tác cần chạy trên tệp hoặc thư mục:

| Lệnh (`command`) | Mục đích | Tham số quan trọng |
|---|---|---|
| `view` | Xem nội dung tệp (hoặc liệt kê thư mục) | `path`, tuỳ chọn `view_range: [start, end]` (đánh số từ 1, `-1` là hết tệp) |
| `str_replace` | Thay thế chính xác một đoạn văn bản | `path`, `old_str` (phải khớp duy nhất), `new_str` |
| `create` | Tạo mới tệp với nội dung cho sẵn | `path`, `file_text` |
| `insert` | Chèn văn bản ngay sau một dòng chỉ định | `path`, `insert_line`, `new_str` |

Công cụ này phù hợp khi bạn xây dựng tác vụ sửa mã nguồn tự động, công cụ dòng lệnh hoặc pipeline xử lý tệp mà không có IDE.

### Xử lý lỗi và bảo mật hệ thống tệp

Hai nguyên tắc cần tuân thủ khi triển khai phía client:

- **Trả lỗi rõ qua `is_error: True`:** Khi thiếu tệp, `old_str` không khớp hoặc khớp nhiều chỗ, hãy báo rõ số lần khớp để Claude bổ sung ngữ cảnh.
- **Khoanh vùng thư mục và sao lưu:** Chuẩn hoá đường dẫn để chặn path traversal (thoát khỏi thư mục làm việc) và sao lưu tệp quan trọng trước khi ghi đè.

## Ví dụ code

```python
from pathlib import Path
import anthropic

client = anthropic.Anthropic()
WORKSPACE = Path("./workspace").resolve()

# Khai báo rút gọn: Anthropic tự mở rộng schema đầy đủ cho text editor tool
TEXT_EDITOR_TOOL = {
    "type": "text_editor_20250728",
    "name": "str_replace_based_edit_tool",
    "max_characters": 10000,
}


def safe_resolve(rel_path: str) -> Path:
    """Chặn path traversal, đảm bảo mọi thao tác nằm trong WORKSPACE."""
    target = (WORKSPACE / rel_path).resolve()
    if WORKSPACE not in target.parents and target != WORKSPACE:
        raise PermissionError("Đường dẫn nằm ngoài thư mục cho phép.")
    return target


def execute_text_editor(tool_input: dict) -> str:
    """Minh hoạ xử lý hai lệnh phổ biến nhất: view và str_replace."""
    command = tool_input["command"]
    path = safe_resolve(tool_input["path"])

    if command == "view":
        if not path.exists():
            raise FileNotFoundError(f"Không tìm thấy tệp: {tool_input['path']}")
        return path.read_text(encoding="utf-8")

    if command == "str_replace":
        text = path.read_text(encoding="utf-8")
        old_str = tool_input["old_str"]
        count = text.count(old_str)
        if count == 0:
            raise ValueError("Không tìm thấy đoạn văn bản cần thay thế.")
        if count > 1:
            raise ValueError(f"Tìm thấy {count} vị trí khớp; hãy cung cấp thêm ngữ cảnh.")
        path.write_text(text.replace(old_str, tool_input["new_str"], 1), encoding="utf-8")
        return "Đã cập nhật tệp thành công."

    raise ValueError(f"Lệnh chưa hỗ trợ trong ví dụ: {command}")


def ask_claude_to_edit(prompt: str):
    return client.messages.create(
        model="claude-opus-5-5",
        max_tokens=1024,
        tools=[TEXT_EDITOR_TOOL],
        messages=[{"role": "user", "content": prompt}],
    )
```

## Lưu ý

- Phiên bản `type` và `name` phụ thuộc thế hệ model: model hiện hành dùng `text_editor_20250728` với tên `str_replace_based_edit_tool`, còn các dòng Claude 3 cũ dùng `text_editor_20250124` với tên `str_replace_editor`.
- Tuyệt đối không nhầm text editor tool với tool phía server: mọi thao tác đọc/ghi tệp vẫn do code của bạn thực thi, nên bạn chịu trách nhiệm phân quyền và bảo vệ tệp nhạy cảm.
- Tham số `max_characters` giúp cắt ngắn nội dung khi xem tệp quá lớn, tránh tràn context window (cửa sổ ngữ cảnh) và lãng phí token (đơn vị văn bản model xử lý).

## Tự kiểm tra

1. Điểm khác biệt chính của text editor tool so với client tool tự định nghĩa là gì?
   - A. Text editor tool chạy trực tiếp trên máy chủ Anthropic nên không cần viết code thực thi.
   - B. Schema đã được tích hợp sẵn theo `type` có phiên bản, nhưng ứng dụng của bạn vẫn viết phần thực thi đọc/sửa tệp.
   - C. Text editor tool không cần trả về khối `tool_result`.
   - D. Text editor tool chỉ đọc được tệp, không ghi được.
2. Khi lệnh `str_replace` phát hiện chuỗi `old_str` xuất hiện 3 lần trong tệp, ứng dụng nên làm gì?
   - A. Tự động thay thế cả 3 vị trí rồi báo thành công.
   - B. Thay thế vị trí đầu tiên và bỏ qua hai vị trí còn lại.
   - C. Trả khối `tool_result` có `is_error: True` và thông báo có 3 vị trí khớp để Claude gửi ngữ cảnh chi tiết hơn.
   - D. Xoá tệp và yêu cầu tạo lại bằng lệnh `create`.
3. Cặp `type` và `name` nào đúng cho text editor tool trên `claude-opus-5-5`?
   - A. `type: "text_editor"`, `name: "editor"`
   - B. `type: "text_editor_20250728"`, `name: "str_replace_based_edit_tool"`
   - C. `type: "text_editor_20250124"`, `name: "str_replace_editor"`
   - D. `type: "file_edit_20260209"`, `name: "file_editor"`

<details>
<summary>Đáp án</summary>

1. B: Text editor là Anthropic-schema client tool — Anthropic cung cấp schema, còn ứng dụng thực thi thao tác tệp.
2. C: `str_replace` yêu cầu khớp duy nhất; báo lỗi rõ giúp model mở rộng ngữ cảnh để chỉnh đúng chỗ.
3. B: Tài liệu hiện hành chỉ định `text_editor_20250728` với tên `str_replace_based_edit_tool` cho các model mới.

</details>

## Nguồn

- [The text edit tool](https://academy.claude.com/courses/building-with-the-claude-api/the-text-edit-tool)
- [Text editor tool](https://platform.claude.com/docs/en/agents-and-tools/tool-use/text-editor-tool)

# W4-J06 · Quản lý context (Context management)

> **Khoá:** Claude Code 101 · **Bài gốc:** Context management ([link](https://academy.claude.com/courses/claude-code-101/context-management)) · **Đọc:** ~7 phút

## Bạn sẽ học được gì

- Giải thích những gì chiếm chỗ trong context window của Claude Code và chuyện gì xảy ra khi nó đầy.
- Chọn đúng giữa `/compact`, `/clear` và `/context` cho từng tình huống.
- Áp dụng các cách giữ context gọn: prompt cụ thể, `CLAUDE.md`, tắt MCP server không dùng, giao việc cho subagent.

## Nội dung chính

### Context là bộ nhớ làm việc

**Context** là bộ nhớ làm việc của Claude trong một phiên. Mọi thứ đều chiếm chỗ:

- Tin nhắn của bạn và câu trả lời của Claude.
- Nội dung mọi file Claude đã đọc.
- Output của mọi lệnh đã chạy (log test có thể dài hàng nghìn dòng).
- Phần cố định nạp từ đầu phiên: system prompt, `CLAUDE.md`, mô tả tool, tên tool của MCP server.

Context càng đầy, chi phí token mỗi lượt càng cao, và Claude càng dễ bỏ sót chi tiết quan trọng giữa đống thông tin cũ.

### Nén tự động

Khi context gần đến giới hạn, Claude Code tự **nén** (compaction): tóm tắt lịch sử hội thoại và bỏ bớt output tool cũ. Phiên vẫn chạy tiếp được, nhưng chi tiết có thể mất. Ví dụ, một quyết định bạn đã giải thích kỹ ở đầu phiên có thể chỉ còn lại một dòng trong bản tóm tắt.

### Ba lệnh cần biết

| Lệnh | Làm gì | Dùng khi |
|---|---|---|
| `/context` | Hiện kích thước context hiện tại, các nhóm chiếm nhiều chỗ nhất, kèm biểu đồ | Muốn biết context đang đầy cỡ nào và vì sao |
| `/compact` | Nén ngay, giữ bản tóm tắt công việc trước đó | Vẫn làm tiếp **cùng tính năng**, nhưng context đã nặng |
| `/clear` | Xoá sạch phiên, không giữ gì | Chuyển sang **việc mới**, không muốn bị ảnh hưởng bởi việc cũ |

Bạn có thể dặn `/compact` cần giữ gì, ví dụ:

```text
/compact Giữ lại các quyết định thiết kế API và danh sách file đã sửa
```

Một mẹo nhỏ từ tài liệu: dùng `/rename` đặt tên phiên trước khi `/clear`, để sau này `/resume` quay lại được.

**Chọn `/compact` hay `/clear`?** Câu hỏi là: phần việc trước có còn giá trị cho việc sắp làm không?

- Đang làm dở tính năng thanh toán, context gần đầy → `/compact`.
- Xong tính năng thanh toán, chuyển sang sửa lỗi giao diện không liên quan → `/clear`. Giữ context cũ chỉ tốn token và có thể khiến Claude áp dụng nhầm giả định của việc trước.

### Giữ context gọn ngay từ đầu

**1. Prompt cụ thể.** "Sửa lỗi đăng nhập" buộc Claude đọc nhiều file để đoán. "Hàm `verify_token` trong `auth/jwt.py` trả `None` khi token hết hạn thay vì raise lỗi, sửa lại" giúp Claude đi thẳng tới chỗ cần.

**2. Đặt kiến thức lâu dài vào `CLAUDE.md`.** Lệnh build, quy ước đặt tên, cấu trúc thư mục: những thứ Claude phải tự tìm lại ở mỗi phiên nên ghi vào `CLAUDE.md`. Nhưng giữ file này ngắn, vì nó được nạp vào mọi phiên (xem [W4-J08](08-the-claude-md-file.md)).

**3. Tắt MCP server không dùng.** Mỗi server chiếm một phần context. Theo tài liệu hiện hành, định nghĩa tool của MCP mặc định được nạp trễ (chỉ tên tool và hướng dẫn của server vào context), nhưng vẫn tốn chỗ. Dùng `/mcp` để xem và tắt server không liên quan tới dự án.

**4. Giao việc nhiều output cho subagent.** Chạy cả bộ test, đọc log dài, tìm khắp codebase: để subagent làm. Subagent có context riêng và chỉ trả về bản tóm tắt (xem [W3-H01](../../tuan-3/H-subagents/01-what-are-subagents.md)).

### Bài tập

Giữa một phiên làm việc, chạy `/context` và ghi lại con số. Sau đó chạy `/compact` (hoặc `/clear` nếu chuyển việc), rồi chạy `/context` lần nữa để so sánh. Chú ý nhóm nào chiếm nhiều nhất: thường là output tool và file đã đọc.

## Lưu ý

- `/compact` không miễn phí: nó phải đọc toàn bộ hội thoại để tóm tắt. Nếu bạn định bỏ hết thì `/clear` rẻ hơn.
- Câu bẫy: "`/clear` giữ lại bản tóm tắt". Sai. `/clear` xoá sạch, `/compact` mới giữ tóm tắt.
- `CLAUDE.md` không bị mất khi nén hay xoá phiên, vì nó được nạp lại từ file. Đây là lý do nên đặt quy tắc quan trọng ở đó thay vì chỉ nói trong hội thoại.
- Tài liệu khuyên giữ `CLAUDE.md` dưới khoảng 200 dòng. Hướng dẫn chỉ dùng cho một loại việc thì chuyển thành skill, vì skill chỉ nạp khi cần.

## Tự kiểm tra

1. Bạn vừa xong tính năng A và chuyển sang việc B không liên quan. Nên dùng lệnh nào?
   - A. `/compact`
   - B. `/clear`
   - C. `/context`
   - D. Không cần làm gì.
2. Lệnh nào cho biết nhóm nội dung nào đang chiếm nhiều context nhất?
   - A. `/clear`
   - B. `/compact`
   - C. `/context`
   - D. `/mcp`
3. Cách nào **không** giúp tiết kiệm context?
   - A. Viết prompt cụ thể, chỉ rõ file và hàm.
   - B. Giao việc đọc log dài cho subagent.
   - C. Bật mọi MCP server có sẵn cho mọi dự án.
   - D. Đặt lệnh build và quy ước vào `CLAUDE.md`.

<details>
<summary>Đáp án</summary>

1. B: việc mới không cần context cũ, `/clear` vừa sạch vừa không tốn token.
2. C: `/context` hiển thị kích thước và phân bổ context.
3. C: mỗi MCP server chiếm một phần context dù không dùng.

</details>

## Nguồn

- [Context management](https://academy.claude.com/courses/claude-code-101/context-management)
- [Manage costs effectively](https://code.claude.com/docs/en/costs)
- [Best practices for Claude Code](https://code.claude.com/docs/en/best-practices)

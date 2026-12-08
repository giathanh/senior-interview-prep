# W4-K02 · Viết CLAUDE.md mà Claude thực sự làm theo (Writing a CLAUDE.md that Claude actually follows)

> **Khoá:** Claude Code in Action · **Bài gốc:** Writing a CLAUDE.md that Claude actually follows ([link](https://academy.claude.com/courses/claude-code-in-action/a-claude-md-that-follows)) · **Đọc:** ~7 phút

## Bạn sẽ học được gì

- Hiểu vì sao `CLAUDE.md` là hướng dẫn chứ không phải cấu hình bắt buộc, và hệ quả của điều đó.
- Viết quy tắc cụ thể, kiểm tra được, có nêu cách thay thế.
- Biết khi nào một quy tắc nên chuyển thành hook, và cách bảo trì `CLAUDE.md` theo thời gian.

## Nội dung chính

Bài [W4-J08](../J-claude-code-101/08-the-claude-md-file.md) đã nói `CLAUDE.md` là gì, đặt ở đâu, `/init` và `@import`. Bài này chỉ bàn một câu hỏi: **viết thế nào để Claude làm theo**.

### CLAUDE.md là lời khuyên, không phải luật

Claude đọc `CLAUDE.md` như một phần ngữ cảnh, không phải cấu hình được hệ thống ép buộc. Hai hệ quả:

1. **Mỗi dòng tranh giành sự chú ý.** File càng dài, từng quy tắc càng dễ bị bỏ qua. Một file 50 dòng sắc gọn được tuân thủ tốt hơn file 500 dòng chi tiết.
2. **Quy tắc tuyệt đối không thuộc về đây.** "Không bao giờ push lên `main`" mà chỉ ghi trong `CLAUDE.md` thì vẫn có lúc bị vi phạm. Quy tắc không được phép sai lần nào phải đặt vào **hook** `PreToolUse`, vì hook là code chạy thật và chặn được hành động (xem [W4-K05](05-hooks.md)).

Một điểm về vị trí mà J08 chưa nói: cả bốn cấp (tổ chức, người dùng, dự án, cá nhân) được nạp **chồng lên nhau** khi khởi động. Nhưng một phiên chạy với chế độ tắt nạp `CLAUDE.md` (ví dụ cờ `--bare`) sẽ bỏ qua cả file cấp tổ chức. Vì vậy quy tắc bắt buộc của tổ chức nên đặt bằng luật deny hoặc hook trong managed settings, không chỉ bằng `CLAUDE.md`.

### Ba nguyên tắc viết

**1. Cụ thể và kiểm tra được.** Nếu bạn không thể nhìn vào diff và nói "đúng" hay "sai", quy tắc đó quá mơ hồ.

| Mơ hồ | Cụ thể |
|---|---|
| "Theo best practice." | "Route API mới đặt trong `src/api/handlers/`, mỗi route một file." |
| "Test cẩn thận." | "Chạy `pytest -q` trước khi commit." |
| "Format code đẹp." | "Thụt lề 4 dấu cách, dòng tối đa 100 ký tự." |

**2. Nêu cách thay thế.** Chỉ cấm thì Claude phải đoán nên làm gì thay. Hãy nói luôn.

- Kém: "Không dùng `print` để log."
- Tốt: "Dùng `logger = logging.getLogger(__name__)` để log, không dùng `print`."

**3. Viết bình thường, không gào thét.** Các từ nhấn mạnh như "QUAN TRỌNG", "BẮT BUỘC PHẢI" thường làm Claude áp dụng quy tắc **quá mức**, cả ở những chỗ không nên áp dụng. Nếu một quy tắc thật sự không được phép linh hoạt, đừng nhấn mạnh nó; hãy biến nó thành hook.

### Ví dụ: trước và sau

```markdown
<!-- Trước -->
QUAN TRỌNG: LUÔN viết code sạch và theo best practice!!!
Không bao giờ dùng default export.
Đừng bao giờ push lên main.

<!-- Sau -->
# Quy ước
- Dùng named export, không dùng default export.
- Component React đặt trong `src/components/<TenComponent>/index.tsx`.
- Chạy `pnpm test && pnpm lint` trước khi báo xong việc.
# (Chặn push lên main: xem hook trong .claude/settings.json)
```

Bản "sau" bỏ câu không kiểm tra được, nêu cách thay thế, và chuyển luật tuyệt đối sang hook.

### Tách file mà không tốn thêm

File dài có thể tách bằng `@`, ví dụ `@.claude/conventions/testing.md`. Việc này giúp tổ chức, nhưng **không giảm** lượng context, vì file nhập vẫn nạp từ đầu. Muốn giảm thật thì chuyển phần chỉ dùng cho một loại việc sang skill, hoặc dùng `.claude/rules/` với phạm vi theo đường dẫn.

### Bảo trì: coi lỗi là bug report

Mỗi lần Claude làm sai một quy ước, hãy coi đó là **báo lỗi cho `CLAUDE.md`**: quy tắc thiếu, mơ hồ, hay mâu thuẫn với quy tắc khác? Sửa ngay, hoặc nhờ Claude tự thêm. Ngược lại, dòng nào bạn không giải thích được vì sao cần thì xoá. Hai quy tắc mâu thuẫn nhau thì Claude có thể chọn tuỳ ý một cái.

Theo tài liệu hiện hành, lệnh `/doctor prompt-audit` nhờ Claude rà các file hướng dẫn tìm chỗ lỗi thời, mâu thuẫn, hoặc nhắc tới file và lệnh không còn tồn tại.

## Lưu ý

- Câu bẫy: "viết hoa và thêm 'BẮT BUỘC' giúp Claude tuân thủ tốt hơn". Thường ngược lại: Claude áp dụng quá mức. Luật cứng thì dùng hook.
- Câu bẫy: "`@import` giảm context". Sai, file nhập vẫn nạp đầy đủ.
- Cách phân chia nhanh: quy ước luôn đúng → `CLAUDE.md`; quy trình cho một loại việc → skill; luật không được vi phạm → hook.
- Nguyên tắc viết ở đây giống prompt engineering nói chung (xem [W1-B3-03](../../tuan-1/B3-prompt-engineering/03-being-specific.md)): cụ thể, có ví dụ, tránh mơ hồ.

## Tự kiểm tra

1. Quy tắc "không bao giờ commit file `.env`" nên đặt ở đâu để chắc chắn được tuân thủ?
   - A. Dòng đầu `CLAUDE.md`, viết hoa.
   - B. Một hook `PreToolUse` chặn hành động đó.
   - C. `CLAUDE.local.md`.
   - D. Nhắc lại trong mỗi prompt.
2. Quy tắc nào viết tốt nhất?
   - A. "Viết code chất lượng cao."
   - B. "QUAN TRỌNG: KHÔNG dùng `var`!!!"
   - C. "Dùng `const` hoặc `let`, không dùng `var`."
   - D. "Theo chuẩn của nhóm."
3. Claude liên tục đặt file test sai thư mục. Nên làm gì?
   - A. Coi đó là lỗi của `CLAUDE.md`: thêm hoặc sửa quy tắc cụ thể về vị trí file test.
   - B. Chuyển sang model khác.
   - C. Viết lại cả `CLAUDE.md` dài hơn.
   - D. Tắt `CLAUDE.md`.

<details>
<summary>Đáp án</summary>

1. B: `CLAUDE.md` là hướng dẫn, chỉ hook mới chặn được chắc chắn.
2. C: cụ thể, kiểm tra được, có nêu cách thay thế, không nhấn mạnh quá mức.
3. A: hành vi sai là báo lỗi cho `CLAUDE.md`; sửa quy tắc cho cụ thể.

</details>

## Nguồn

- [Writing a CLAUDE.md that Claude actually follows](https://academy.claude.com/courses/claude-code-in-action/a-claude-md-that-follows)
- [How Claude remembers your project](https://code.claude.com/docs/en/memory)

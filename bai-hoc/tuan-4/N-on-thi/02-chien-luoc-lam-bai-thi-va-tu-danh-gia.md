# W4-N02 · Chiến lược làm bài thi và tự đánh giá

> **Khoá:** Ôn thi (tự biên soạn) · **Bài gốc:** Tổng hợp từ `README.md` và đề ôn [W4-N01](01-de-on-tong-hop-30-cau-theo-ty-trong-phan-thi.md) · **Đọc:** ~8 phút

## Bạn sẽ học được gì

- Chia 120 phút cho 53 câu theo ba lượt làm bài.
- Loại đáp án sai nhanh nhờ các mẫu bẫy đã gặp trong 4 tuần.
- Tự chấm theo từng phần thi và lên kế hoạch ôn lại phần yếu.

## Nội dung chính

### Hình dung đề thi

Theo nguồn cộng đồng trong `README.md` (chưa xác nhận với Anthropic): **53 câu, 120 phút, đạt từ 720/1000**. Như vậy mỗi câu có khoảng **2,3 phút**. Quy đổi theo tỷ trọng, số câu dự kiến mỗi phần là:

| Phần thi | Tỷ trọng | Số câu dự kiến |
|---|---|---|
| Applications & Integration | 33,1% | ~17–18 |
| Model Selection & Optimisation | 16,8% | ~9 |
| Agents & Workflows | 14,7% | ~8 |
| Prompt & Context Engineering | 11,0% | ~6 |
| Tools & MCP | 10,6% | ~5–6 |
| Security & Safety | 8,1% | ~4 |
| Claude Code | 3,1% | ~1–2 |
| Eval, Testing & Debugging | 2,6% | ~1–2 |

Riêng Applications & Integration và Model Selection đã chiếm khoảng một nửa đề. Thời gian ôn nên dồn tương ứng.

### Chia thời gian: ba lượt

1. **Lượt 1 (~70 phút):** làm lần lượt. Câu nào chắc thì trả lời ngay. Câu nào phân vân quá 2 phút thì chọn tạm một đáp án, đánh dấu, rồi đi tiếp. Không bỏ trống câu nào.
2. **Lượt 2 (~35 phút):** quay lại các câu đã đánh dấu. Dùng kỹ thuật loại trừ ở dưới.
3. **Lượt 3 (~15 phút):** rà các câu có chữ "KHÔNG", "NGOẠI TRỪ", "đầu tiên", "tốt nhất". Đây là chỗ dễ đọc nhầm nhất.

### Đọc câu hỏi

- **Đọc câu cuối trước** để biết đề hỏi gì: rẻ nhất, nhanh nhất, tin cậy nhất hay an toàn nhất. Cùng một tình huống, mỗi ràng buộc dẫn tới một đáp án khác nhau.
- **Gạch ra ràng buộc** trong tình huống: model nào (Opus 5.5 hay model cũ), có cần kết quả ngay không (batch hay không), ai chạy tool (client hay server).
- **Hỏi "bước đầu tiên"** thì thường đáp án là bước rẻ và đo được (đọc lỗi, sửa prompt, thêm eval), không phải bước đắt (nâng model, viết lại hệ thống).

### Loại trừ bằng mẫu bẫy

Sau 4 tuần, các câu bẫy rơi vào sáu kiểu. Gặp đáp án khớp một kiểu dưới đây thì nghi ngờ trước:

| Kiểu bẫy | Dấu hiệu trong đáp án | Thường đúng là |
|---|---|---|
| Cú pháp cũ | `temperature`, prefill, `budget_tokens`, `tool_choice: any`, `role: "system"` | Lỗi 400; dùng `adaptive` + `effort`, structured outputs, `strict: true`, tham số `system` |
| Nhầm chiều | "Claude gọi MCP server", "client nhờ server gọi model" | Ứng dụng gọi server; sampling là server nhờ client |
| Chỉ dẫn coi như bắt buộc | "ghi vào CLAUDE.md/skill/system prompt là đủ" | Hook, quyền, kiểm tra trong code |
| Tuyệt đối hoá | "luôn", "chỉ cần", "model mạnh nhất", "agent luôn tốt hơn" | Đáp án có điều kiện, đo bằng eval |
| Mã trạng thái | "từ chối trả 4xx", "lỗi web search trả 4xx" | HTTP 200, phải đọc `stop_reason` hoặc block lỗi |
| Tin nội dung ngoài | "đưa nội dung web vào system prompt" | Giữ trong `tool_result`, đặc quyền tối thiểu |

Nếu còn hai đáp án, chọn đáp án **cụ thể và kiểm chứng được** hơn (có eval, có giới hạn vòng lặp, có kiểm tra trong code) thay vì đáp án dựa vào "model sẽ tự hiểu".

### Bảng tự đánh giá

Ghi số câu đúng ở [W4-N01](01-de-on-tong-hop-30-cau-theo-ty-trong-phan-thi.md) vào cột "Đúng". Phần nào dưới mục tiêu thì đọc lại các bài ở cột cuối.

| Phần thi | Câu N01 | Đúng | Mục tiêu | Bài đọc lại |
|---|---|---|---|---|
| Applications & Integration | 1–10 | __/10 | ≥ 8 | Tuần 1 nhóm A, B1, B5; tuần 2 nhóm B4 |
| Model Selection & Optimisation | 11–15 | __/5 | ≥ 4 | W1-A03, W1-A06, W2-D01, W2-C08, nhóm W4-L |
| Agents & Workflows | 16–19 | __/4 | ≥ 3 | Tuần 3 nhóm B9, G, H |
| Prompt & Context Engineering | 20–22 | __/3 | ≥ 2 | Tuần 1 nhóm B3; tuần 2 nhóm D |
| Tools & MCP | 23–25 | __/3 | ≥ 2 | Tuần 2 nhóm C; tuần 3 nhóm B7, F |
| Security & Safety | 26–28 | __/3 | ≥ 2 | Nhóm W4-M |
| Claude Code | 29 | __/1 | 1 | Nhóm W4-J, W4-K |
| Eval, Testing & Debugging | 30 | __/1 | 1 | Tuần 1 nhóm B2; nhóm W4-L |

Mục tiêu tổng là **22/30**. Đây là mốc tự đặt để có khoảng dư so với ngưỡng 720/1000, không phải cách quy đổi chính thức.

### Kế hoạch ôn phần yếu

1. **Ngày 1:** đọc lại mục "Lưu ý" của các bài ở phần yếu nhất. Chép lại mỗi bẫy bằng lời của bạn.
2. **Ngày 2:** làm lại mục "Tự kiểm tra" của các bài đó mà không mở đáp án.
3. **Ngày 3:** đọc tài liệu chính thức cho các chủ đề **chưa có bài**: extended thinking, ảnh, PDF, citations, prompt caching, code execution và Files API (nhóm W1-B6 chưa viết). Applications & Integration chiếm hơn một phần ba đề, nên đừng bỏ qua các chủ đề này.
4. **Ngày 4:** làm lại N01 sau khi đã quên đáp án, kèm một đề thử khác (xem nguồn trong `README.md`), bấm giờ như thi thật.
5. **Ngày trước thi:** chỉ đọc lại bảng "Loại trừ bằng mẫu bẫy" và danh sách câu sai của bạn. Không học chủ đề mới.

## Lưu ý

- Số câu, thời gian, điểm đạt và tỷ trọng đều lấy từ nguồn cộng đồng không chính thức. Kiểm tra lại trên trang đăng ký thi trước ngày thi. Hiện chỉ thành viên Claude Partner Network đăng ký được.
- Nguồn hiện có không nói câu sai có bị trừ điểm hay không. Hãy xem quy chế thi; nếu không trừ điểm thì chọn tạm một đáp án luôn tốt hơn bỏ trống.
- API thay đổi nhanh. Nếu đề thi hỏi theo phiên bản cũ hơn tài liệu bạn đọc, ưu tiên hiểu ý định câu hỏi và chọn đáp án đúng với tình huống được mô tả.

## Tự kiểm tra

1. Với 53 câu trong 120 phút, nên xử lý một câu đã phân vân quá 2 phút ở lượt 1 thế nào?
   - A. Tiếp tục đến khi chắc chắn.
   - B. Chọn tạm một đáp án, đánh dấu, đi tiếp.
   - C. Bỏ trống.
   - D. Chọn đáp án dài nhất.
2. Một đáp án viết: "Ghi quy tắc vào CLAUDE.md để đảm bảo Claude không bao giờ chạy lệnh xoá." Thuộc kiểu bẫy nào?
   - A. Nhầm chiều.
   - B. Chỉ dẫn coi như bắt buộc.
   - C. Mã trạng thái.
   - D. Không phải bẫy.
3. Câu hỏi: "Bước đầu tiên khi điểm eval thấp là gì?" Đáp án nào nhiều khả năng đúng nhất?
   - A. Nâng lên model mạnh nhất.
   - B. Đọc các case sai để tìm nguyên nhân.
   - C. Viết lại toàn bộ hệ thống thành agent.
   - D. Tăng `max_tokens`.

<details>
<summary>Đáp án</summary>

1. B: giữ nhịp cho cả đề, quay lại ở lượt 2.
2. B: muốn chặn chắc chắn phải dùng hook hoặc quyền.
3. B: bước rẻ và đo được trước, nâng model sau cùng.

</details>

## Nguồn

- `README.md` ở gốc repo: tỷ trọng, số câu, thời gian, điểm đạt (theo [AICertGuides](https://aicertguides.com/blog/claude-certified-developer-foundations-exam-guide), trang cộng đồng không chính thức).
- Mục "Lưu ý" của các bài tuần 1–4, tổng hợp trong [W4-N01](01-de-on-tong-hop-30-cau-theo-ty-trong-phan-thi.md).

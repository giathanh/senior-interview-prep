# W3-B9-07 · Chọn workflow hay agent (Workflows vs agents)

> **Khoá:** Building with the Claude API · **Bài gốc:** Workflows vs agents ([link](https://academy.claude.com/courses/building-with-the-claude-api/workflows-vs-agents)) · **Đọc:** ~5 phút

## Bạn sẽ học được gì

- So sánh ưu và nhược điểm của workflow và agent.
- Áp dụng nguyên tắc chọn: **ưu tiên workflow, chỉ dùng agent khi thật sự cần**.
- Trả lời được câu hỏi phỏng vấn "khi nào bạn chọn agent thay vì workflow?".

## Nội dung chính

### Nhắc lại hai khái niệm

- **Workflow**: bạn biết trước các bước để giải bài toán, và viết code nối các lần gọi Claude theo đúng các bước đó. Các bài [W3-B9-01](01-agents-and-workflows.md) đến [W3-B9-04](04-routing-workflows.md) là các mẫu workflow: evaluator-optimizer, song song hoá, nối chuỗi, định tuyến.
- **Agent**: bạn không biết trước các bước. Bạn đưa mục tiêu và bộ tool, Claude tự lên kế hoạch ([W3-B9-05](05-agents-and-tools.md)).

### Bảng so sánh

| | Workflow | Agent |
|---|---|---|
| **Ưu điểm** | Chính xác hơn vì mỗi bước tập trung vào một việc nhỏ | Trải nghiệm người dùng linh hoạt, nhận nhiều kiểu yêu cầu |
| | Dễ kiểm thử từng bước | Tự ghép tool theo cách bạn chưa nghĩ tới |
| | Kết quả dễ đoán | Xử lý được tình huống bất ngờ |
| | | Có thể hỏi lại người dùng khi thiếu thông tin |
| **Nhược điểm** | Kém linh hoạt, chỉ làm đúng việc đã thiết kế | Tỉ lệ hoàn thành nhiệm vụ thấp hơn |
| | Trải nghiệm bị giới hạn: đầu vào phải đúng dạng | Khó đánh giá và kiểm thử |
| | Tốn công thiết kế trước | Hành vi khó đoán, chi phí khó dự tính |

### Vì sao workflow chính xác hơn

Trong workflow, mỗi lần gọi Claude chỉ làm **một việc nhỏ, rõ ràng**. Prompt ngắn, mục tiêu hẹp, nên Claude làm tốt hơn. Bạn cũng kiểm thử được từng bước riêng: bước phân loại có đúng không, bước viết có đạt tiêu chí không.

Agent phải tự giữ kế hoạch và trạng thái qua nhiều vòng; mỗi vòng là một cơ hội sai, và lỗi tích luỹ. Đánh giá cũng khó vì cùng mục tiêu, mỗi lần chạy agent có thể đi đường khác.

### Nguyên tắc chọn

Bài giảng kết luận rõ: **dùng workflow ở mọi nơi có thể, chỉ dùng agent khi thật sự cần.** Người dùng cần sản phẩm chạy ổn định, không quan tâm bên trong là gì.

Câu hỏi giúp quyết định:

1. **Bạn có liệt kê được các bước trước không?** Có thì dùng workflow.
2. **Đầu vào có đa dạng đến mức không thể định tuyến trước?** Nếu có, cân nhắc agent.
3. **Sai một bước thì hậu quả thế nào?** Hậu quả lớn thì nghiêng về workflow, hoặc thêm bước người dùng duyệt.
4. **Bạn có cách đánh giá chất lượng không?** Chưa có thì đừng vội dùng agent.

Thường bạn có thể kết hợp: một workflow định tuyến đưa phần lớn yêu cầu vào các nhánh cố định, chỉ những yêu cầu mở mới đi tới agent.

### Ví dụ áp dụng

- Tạo bài thi từ tài liệu, phân loại email hỗ trợ, dịch rồi kiểm tra định dạng: các bước biết trước → **workflow**.
- Trợ lý lập trình sửa lỗi trong repo lạ, trợ lý nghiên cứu tự tìm và đọc nguồn: không biết trước cần bao nhiêu bước → **agent**.

## Lưu ý

- Câu bẫy phỏng vấn: "agent luôn tốt hơn vì linh hoạt hơn". Sai: agent đánh đổi độ tin cậy, khả năng kiểm thử và chi phí lấy sự linh hoạt.
- Bắt đầu từ giải pháp đơn giản nhất (một lần gọi Claude, có retrieval và ví dụ tốt), chỉ thêm độ phức tạp khi đo được là cần. Bài [W3-G01](../G-building-effective-agents/01-building-effective-agents.md) nói kỹ hơn.
- Khi dùng agent, bù cho nhược điểm bằng: giới hạn số vòng, tool quan sát môi trường ([W3-B9-06](06-environment-inspection.md)), điểm dừng chờ người dùng duyệt.

## Tự kiểm tra

1. Theo bài giảng, nguyên tắc chọn giữa workflow và agent là gì?
   - A. Luôn dùng agent cho sản phẩm mới.
   - B. Dùng workflow ở mọi nơi có thể, chỉ dùng agent khi thật sự cần.
   - C. Dùng agent khi muốn tiết kiệm chi phí.
   - D. Hai loại tương đương, chọn ngẫu nhiên.
2. Điều nào là **nhược điểm** của agent?
   - A. Không thể hỏi lại người dùng.
   - B. Tỉ lệ hoàn thành thấp hơn và khó đánh giá.
   - C. Chỉ nhận đầu vào đúng định dạng.
   - D. Không dùng được tool.
3. Vì sao workflow thường chính xác hơn agent?
   - A. Workflow dùng mô hình mạnh hơn.
   - B. Mỗi bước workflow chỉ làm một việc nhỏ, rõ ràng và kiểm thử được.
   - C. Workflow không gọi Claude.
   - D. Workflow luôn chạy song song.

<details>
<summary>Đáp án</summary>

1. B: độ tin cậy quan trọng hơn sự "xịn".
2. B: A và C là đặc điểm của workflow; D sai vì agent dựa vào tool.
3. B: nhiệm vụ hẹp giúp Claude làm tốt và giúp bạn kiểm thử dễ.

</details>

## Nguồn

- [Workflows vs agents](https://academy.claude.com/courses/building-with-the-claude-api/workflows-vs-agents)
- [Building effective agents](https://www.anthropic.com/research/building-effective-agents)

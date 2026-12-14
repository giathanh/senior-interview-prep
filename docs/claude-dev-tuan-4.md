# Tuần 4: Claude Code, bảo mật, evals và thi thử

Tuần này học **Claude Code 101** hoặc **Claude Code in Action**, khoá **Introduction to evals**, ôn bảo mật, rồi làm đề thi thử. Các phần thi liên quan, theo đề cương hiệu lực từ 7/12/2026:

| Phần thi | Tỷ trọng |
|---|---|
| Security & Safety | 8% |
| Claude Code | 8% |
| Eval, Testing & Debugging | 10% |
| Model Selection & Optimization | 12% (evals là cách chứng minh chọn model đúng) |

## 1. Claude Code

**Cách hoạt động:**

- Claude Code là coding agent chạy trong terminal, IDE và desktop.
- Nó lặp lại ba bước: thu thập context, hành động, kiểm tra kết quả.
- Quy trình nên dùng: **explore → plan → code → commit**.

**Chế độ quyền:**

| Chế độ | Hành vi |
|---|---|
| Mặc định | Hỏi trước khi sửa file hoặc chạy lệnh |
| Accept edits | Tự sửa file và tự duyệt các lệnh file như `mkdir`, `mv`, `cp`, `rm`, `sed` trong thư mục làm việc; lệnh shell khác vẫn hỏi |
| Plan Mode | Chặn công cụ sửa file để chỉ đọc và lập kế hoạch; lệnh shell chạy lúc lập kế hoạch vẫn có thể đổi file |
| Auto | Tự chạy, có bộ phân loại kiểm tra an toàn |
| dontAsk | Từ chối mọi thứ chưa được cho phép sẵn, hợp với CI |
| bypassPermissions | Bỏ hết bước hỏi, chỉ dùng trong container cô lập |

**Quản lý context:**

- `/clear`: bắt đầu lại từ đầu.
- `/compact`: tóm tắt cuộc trò chuyện để giải phóng context.
- `/context`: xem context đang dùng bao nhiêu.
- `/init`: tạo file CLAUDE.md ban đầu.
- `/rewind`: quay về checkpoint trước khi Claude sửa sai hướng.

**Tuỳ biến:**

- **CLAUDE.md:** quy ước dự án, lệnh build và test. Nên ngắn, cụ thể, có lệnh chạy test để Claude tự kiểm tra.
- **Quyền** khai báo trong `settings.json`:

```json
{
  "permissions": {
    "allow": ["Bash(npm run test:*)"],
    "deny": ["Read(./.env)"]
  }
}
```

- **Hooks:** lệnh shell **chắc chắn** chạy theo sự kiện.
  - `PostToolUse`: chạy sau khi Claude dùng tool, ví dụ format file vừa sửa.
  - `PreToolUse`: chạy trước khi dùng tool. Nếu hook thoát với exit code 2, lời gọi tool bị chặn và nội dung stderr được gửi lại cho Claude.
  - Ví dụ tự format file mỗi khi Claude sửa:

```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          { "type": "command", "command": "jq -r '.tool_input.file_path' | xargs npx prettier --write" }
        ]
      }
    ]
  }
}
```

**Tự động hoá (Claude Code in Action):**

- `claude -p "..."` chạy không tương tác, thêm `--output-format json` khi cần đọc kết quả bằng script.
- Tích hợp GitHub Actions để review PR tự động. Lệnh `/install-github-app` hỗ trợ cài đặt.
- Phiên chạy không giám sát cần kiểm chứng bằng test và review diff.
- **Plugin** đóng gói skills, hooks, subagents, lệnh để chia sẻ cho cả đội.

## 2. Bảo mật và an toàn

**Prompt injection:**

- Kẻ tấn công giấu chỉ dẫn trong tài liệu, trang web hoặc kết quả tool mà Claude đọc.
- **Cách phòng:**
  - Coi mọi nội dung từ bên ngoài là dữ liệu, không phải lệnh. Bọc trong thẻ XML và nói rõ điều đó trong system prompt.
  - Chỉ cấp tool tối thiểu cần thiết (least privilege).
  - Hành động có tác động như gửi email, xoá dữ liệu hay chuyển tiền thì cần người duyệt.
  - Chặn bằng hook `PreToolUse` hoặc luật `deny`, vì những cơ chế này không phụ thuộc vào việc model có làm theo hay không.
  - Chỉ dẫn của nhà vận hành giữa cuộc hội thoại nên gửi qua tin nhắn role `system` trong `messages`, không trộn vào nội dung người dùng.

**Guardrails:**

- Lọc đầu vào và kiểm tra đầu ra bằng một lời gọi model rẻ (Haiku) trước hoặc sau lời gọi chính.
- Ràng buộc đầu ra bằng structured outputs.
- Kiểm tra `stop_reason == "refusal"` trước khi đọc nội dung.
- Kết nối web chỉ cho phép một số domain qua `allowed_domains`.

**Quản lý API key:**

- Để key trong biến môi trường hoặc trình quản lý secret, không đưa lên Git.
- **Không bao giờ** gọi API trực tiếp từ trình duyệt hay app di động. Luôn đi qua backend của bạn.
- Mỗi môi trường một key riêng, xoay vòng key định kỳ, thu hồi ngay khi bị lộ.
- Đặt giới hạn chi tiêu.
- Không đưa secret vào prompt.

## 3. Evals

**Trước khi ra mắt:**

- **Đặt ngưỡng chính xác tối thiểu** dựa trên cái giá của một lần trả lời sai.
- **Chọn model rẻ nhất đạt ngưỡng,** tính theo chi phí mỗi tác vụ hoàn thành, không theo giá mỗi request.
- **Lấy case từ dữ liệu thật,** có cả ca khó và ca biên.
- **Chấm điểm:**
  - Bằng code khi có đáp án xác định.
  - Bằng LLM judge với rubric rõ ràng khi câu trả lời là văn bản mở. Nên kiểm tra judge bằng vài case chấm tay trước khi tin điểm của nó.
- **Sửa prompt trước,** chỉ nâng lên model đắt hơn khi prompt tốt nhất vẫn chưa đạt.

**Sau khi ra mắt:**

- **CI:** một bộ eval nhỏ chặn merge khi chất lượng tụt.
- **Bộ eval đầy đủ:** chạy qua Batch API để rẻ hơn 50%.
- **Phát hiện drift:** lấy mẫu traffic thật hằng đêm để chấm điểm.

## Bài tự làm: eval nhỏ để chọn model

Các đoạn code dưới đây chưa được chạy thử.

Đoạn code sau so sánh độ chính xác và chi phí của ba model trên một tác vụ phân loại. Nó dùng structured output để đầu ra luôn là một nhãn hợp lệ, và chấm điểm bằng code.

```python
import json
import anthropic

client = anthropic.Anthropic()
LABELS = ["billing", "account", "bug", "other"]
CASES = [
    {"input": "Tôi bị trừ tiền hai lần cho cùng một đơn", "expected": "billing"},
    {"input": "Không đăng nhập được sau khi đổi mật khẩu", "expected": "account"},
    {"input": "App bị treo khi mở camera", "expected": "bug"},
    # thêm 20–50 case từ dữ liệu thật, gồm cả ca khó và ca mơ hồ
]
PRICE = {  # $ cho mỗi 1 triệu token (input, output), giá tại thời điểm 11/2026
    "claude-haiku-5-5": (0.10, 0.50),  # prompt tới 100K token; dài hơn là (0.50, 2.50)
    "claude-sonnet-5-5": (2.00, 10.00),
    "claude-opus-5-5": (4.00, 20.00),
}
FORMAT = {
    "type": "json_schema",
    "schema": {
        "type": "object",
        "properties": {"label": {"type": "string", "enum": LABELS}},
        "required": ["label"],
        "additionalProperties": False,
    },
}

def run(model):
    correct, cost = 0, 0.0
    for case in CASES:
        r = client.messages.create(
            model=model,
            max_tokens=1024,
            output_config={"effort": "low", "format": FORMAT},
            messages=[{"role": "user", "content": f"Phân loại yêu cầu hỗ trợ này.\n<ticket>{case['input']}</ticket>"}],
        )
        text = next(b.text for b in r.content if b.type == "text")
        correct += json.loads(text)["label"] == case["expected"]  # chấm bằng code
        p_in, p_out = PRICE[model]
        cost += (r.usage.input_tokens * p_in + r.usage.output_tokens * p_out) / 1_000_000
    return correct / len(CASES), cost

for model in PRICE:
    acc, cost = run(model)
    print(f"{model}: chính xác {acc:.0%}, chi phí ${cost:.5f}")
```

LLM judge cho câu trả lời mở:

```python
from pydantic import BaseModel

class Verdict(BaseModel):
    score: int   # 1–5
    reason: str

def judge(question: str, answer: str, rubric: str) -> Verdict:
    r = client.messages.parse(
        model="claude-opus-5-5",
        max_tokens=16000,
        messages=[{"role": "user", "content":
            "Chấm câu trả lời theo rubric, thang điểm 1–5.\n"
            f"<rubric>{rubric}</rubric>\n<question>{question}</question>\n<answer>{answer}</answer>"}],
        output_format=Verdict,
    )
    return r.parsed_output
```

**Bài tập thêm:**

1. Thêm 5 case mơ hồ, xem model nào tụt độ chính xác nhiều nhất.
2. Sửa prompt (thêm định nghĩa từng nhãn) rồi chạy lại trên Haiku. Prompt tốt hơn có giúp model rẻ đạt ngưỡng không?
3. Chuyển vòng lặp sang Batch API: mỗi case một `Request` có `custom_id`, rồi ghép kết quả theo `custom_id`.
4. Thêm hook `PostToolUse` vào một dự án của bạn để tự chạy formatter sau mỗi lần Claude sửa file.

## 4. Chiến lược thi

**Thời gian:**

- 70 câu trong 120 phút, khoảng 1,7 phút mỗi câu (theo [hướng dẫn thi chính thức](https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf), hiệu lực từ 7/12/2026). Lượt đầu nên dành khoảng 1,5 phút mỗi câu để còn chừng 15 phút rà soát.
- 10 câu thử nghiệm không tính điểm nhưng không được đánh dấu, nên phải làm hết mọi câu.
- Câu khó thì đánh dấu rồi quay lại sau, đừng mắc kẹt.

**Đọc đề:**

- Với câu chọn nhiều đáp án, đọc kỹ đề yêu cầu chọn mấy đáp án.

**Ôn tuần cuối:**

- Làm ít nhất 2 đề thử đầy đủ có bấm giờ.
- Ghi lại từng câu sai thuộc phần thi nào, rồi ôn đúng phần đó.
- Đọc lại mục "Mẹo ôn thi" của tuần 1–3.

**Đăng ký thi:**

- Chỉ đăng ký khi đạt ổn định khoảng 80% trên đề thử.
- Nhớ kiểm tra lại điều kiện Claude Partner Network: kỳ thi dành cho thành viên chương trình này.
- Lệ phí $125 mỗi lần thi. Trượt thì chờ 14, 30, rồi 90 ngày mới thi lại, tối đa 4 lần trong 12 tháng.

## Mẹo ôn thi tuần 4

- **"Luôn chặn Claude đọc file .env"** → luật `deny` hoặc hook `PreToolUse`, không phải dặn trong CLAUDE.md.
- **"Agent đọc nội dung bên ngoài và có quyền chạy shell"** → hook và luật deny là lớp chặn tất định, vẫn hiệu lực khi model bị prompt injection lừa. Kết hợp quyền tối thiểu và sandbox.
- **"Ứng dụng web gọi Claude API"** → gọi qua server proxy, không nhúng API key ở client. Dùng key theo workspace cho từng môi trường, không dùng admin key, và xoay vòng key định kỳ.
- **"Tài liệu người dùng tải lên chứa câu 'bỏ qua mọi hướng dẫn trước đó'"** → đó là prompt injection. Cách xử lý là coi tài liệu là dữ liệu, giới hạn tool và yêu cầu người duyệt hành động quan trọng.
- **"Chứng minh model rẻ hơn là đủ tốt"** → chạy eval trên dữ liệu thật, so sánh chi phí mỗi tác vụ hoàn thành.
- **"Chạy 10.000 case eval mỗi đêm cho rẻ"** → dùng Batch API.
- **"Ứng dụng di động muốn gọi Claude"** → gọi qua backend, không nhúng API key vào app.

---

*Tổng hợp ngày 27/11/2026 từ dàn bài khoá học trên Claude Academy và tài liệu API, Claude Code hiện hành.*

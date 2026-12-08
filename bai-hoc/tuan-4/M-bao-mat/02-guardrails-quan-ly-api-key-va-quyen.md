# W4-M02 · Guardrails, quản lý API key và quyền

> **Khoá:** Bảo mật (tự biên soạn) · **Bài gốc:** Developer API keys, Workspaces, Strengthen guardrails ([link](https://platform.claude.com/docs/en/manage-claude/api-keys)) · **Đọc:** ~8 phút

## Bạn sẽ học được gì

- Dựng các guardrail (lớp bảo vệ) ở đầu vào và đầu ra của ứng dụng dùng Claude, kể cả xử lý `stop_reason: "refusal"`.
- Quản lý API key an toàn: chọn loại key, phạm vi, thời hạn, và ưu tiên token ngắn hạn.
- Áp dụng đặc quyền tối thiểu cho workspace, tool và Claude Code.

## Nội dung chính

### 1. Guardrail ở đầu vào và đầu ra

**Guardrail** là cơ chế chặn đầu vào hoặc đầu ra không an toàn. Bài [W4-M01](01-prompt-injection-va-cach-phong.md) đã nói lọc đầu vào và đầu ra tool. Phần này bổ sung phía đầu ra:

- **Ép định dạng bằng structured outputs.** Đầu ra theo JSON schema dễ kiểm tra bằng code, và khó bị "lái" sang nội dung tự do.
- **Lọc và hậu xử lý đầu ra.** Kiểm tra câu trả lời trước khi hiển thị: có lộ bí mật, dữ liệu cá nhân, hay đoạn system prompt không?
- **Xử lý từ chối.** Khi bộ phân loại an toàn từ chối request, API trả HTTP 200 với `stop_reason: "refusal"`. Luôn kiểm tra `stop_reason` trước khi đọc `content`.
- **Hạn chế lộ prompt.** Đừng đặt bí mật thật trong prompt. Tài liệu khuyên ưu tiên giám sát (lọc đầu ra), vì kỹ thuật "chống lộ" làm prompt phức tạp và có thể giảm chất lượng.

### 2. Quản lý API key

**Nguyên tắc số một:** không bao giờ ghi key thẳng vào code hay commit lên git. Đọc từ biến môi trường hoặc trình quản lý bí mật (secrets manager). Trong CI, dùng secret của nền tảng, như `secrets.ANTHROPIC_API_KEY` trong GitHub Actions ([W4-K07](../K-claude-code-in-action/07-github-actions-and-code-review.md)).

**Chọn loại key.** Theo tài liệu, Developer API key có ba loại:

| Loại | Hành động dưới danh nghĩa | Ngừng hoạt động khi |
|---|---|---|
| Personal key | Chính bạn, với vai trò của bạn | Bạn mất quyền truy cập |
| Service account key | Một service account (danh tính không phải người) | Service account bị lưu trữ |
| Workspace key (legacy) | Không ai cả | Workspace bị lưu trữ |

Với tích hợp mới, dùng personal key hoặc service account key. Workspace key là loại cũ. Hệ thống chạy tự động nên dùng service account, để key không chết theo nhân viên nghỉ việc.

**Phạm vi hẹp nhất có thể.** Một key gắn với **một workspace** chỉ truy cập được tài nguyên trong workspace đó. Key cấp tổ chức dùng được nhiều workspace, nên rủi ro lớn hơn khi lộ.

**Đặt thời hạn.** Key có thể hết hạn tự động. Chỉ chọn "Never" khi key nằm trong secrets manager và bạn tự xoay vòng (rotate). Key hết hạn trả lỗi 401 và không bật lại được.

**Ưu tiên token ngắn hạn.** Với server và CI, **Workload Identity Federation** (WIF) đổi danh tính sẵn có của môi trường (ví dụ token OIDC của CI) lấy access token ngắn hạn. Không có key dài hạn nào để lộ.

**Khi key bị lộ:** thu hồi (xoá) key ngay, tạo key mới, rồi kiểm tra log sử dụng.

### 3. Workspace: cách ly và giới hạn chi phí

**Workspace** chia tổ chức thành các vùng riêng, ví dụ mỗi môi trường (dev, prod) một workspace. Key của vùng này không chạm tới vùng kia, thành viên được phân quyền theo vai trò, và mỗi vùng có giới hạn tốc độ (rate limit) và chi tiêu riêng. Key dev bị lộ không làm cạn ngân sách production.

### 4. Đặc quyền tối thiểu cho tool và agent

- **Tool:** chỉ cấp tool cần cho việc. Tool đọc thì đừng cho kèm quyền ghi. Dùng `strict: true` để tham số tool đúng schema.
- **Hành động có hậu quả** (gửi tiền, xoá dữ liệu, gửi email): bắt con người xác nhận.
- **Claude Code:** dùng luật `deny` cho file nhạy cảm, ví dụ `Read(./.env)` và `Read(./secrets/**)`. Luật deny có hiệu lực ở mọi chế độ quyền ([W4-K04](../K-claude-code-in-action/04-permission-modes.md)). Tổ chức ép luật cho mọi người bằng **managed settings**, nơi người dùng không ghi đè được.
- **Chuỗi cung ứng:** plugin và MCP server chạy code với quyền của bạn. Đọc trước khi cài ([W4-K09](../K-claude-code-in-action/09-plugins.md)).

## Ví dụ code

Đọc key từ môi trường, kiểm tra từ chối, và lọc đầu ra trước khi hiển thị.

```python
import re

import anthropic

# Không truyền api_key trong code: SDK tự đọc ANTHROPIC_API_KEY hoặc credential đã đăng nhập
client = anthropic.Anthropic()

SECRET_PATTERNS = [
    re.compile(r"sk-ant-[A-Za-z0-9_-]{10,}"),  # dạng API key của Anthropic
    re.compile(r"\b\d{12,19}\b"),               # chuỗi số giống số thẻ
]


def safe_answer(question: str) -> str:
    response = client.messages.create(
        model="claude-opus-5-5",
        max_tokens=4096,
        messages=[{"role": "user", "content": question}],
    )
    # Guardrail 1: request bị bộ phân loại an toàn từ chối
    if response.stop_reason == "refusal":
        return "Xin lỗi, yêu cầu này không thể xử lý."

    text = "".join(b.text for b in response.content if b.type == "text")

    # Guardrail 2: lọc đầu ra trước khi đưa cho người dùng
    for pattern in SECRET_PATTERNS:
        text = pattern.sub("[ĐÃ ẨN]", text)
    return text
```

Cấu hình Claude Code chặn đọc file bí mật (`.claude/settings.json`):

```json
{
  "permissions": {
    "deny": ["Read(./.env)", "Read(./.env.*)", "Read(./secrets/**)"]
  }
}
```

## Lưu ý

- Câu bẫy: "dùng workspace key cho tích hợp mới vì không gắn với ai". Tài liệu coi đây là loại legacy; dùng service account key.
- Câu bẫy: "từ chối thì API trả lỗi 4xx". Sai. Từ chối trả HTTP 200 với `stop_reason: "refusal"`; code phải tự kiểm tra.
- Câu bẫy: "ghi 'KHÔNG BAO GIỜ tiết lộ' trong system prompt là đủ giấu bí mật". Không. Bí mật thật không nên nằm trong prompt.
- Tài liệu về chống lộ prompt có nhắc prefill, nhưng prefill không còn dùng được trên các model mới; dùng structured outputs và lọc đầu ra.
- Bài này tự biên soạn từ tài liệu chính thức, không có bài giảng gốc tương ứng.

## Tự kiểm tra

1. Pipeline CI cần gọi Claude API. Cách xác thực an toàn nhất?
   - A. Ghi API key vào file workflow.
   - B. Workload Identity Federation để lấy token ngắn hạn, hoặc key lưu trong secret của CI.
   - C. Dùng chung personal key của trưởng nhóm.
   - D. Commit key vào file `.env` trong repo.
2. Response có `stop_reason: "refusal"`. Ứng dụng nên làm gì?
   - A. Coi như lỗi mạng và thử lại vô hạn.
   - B. Không hiển thị `content` như câu trả lời bình thường; xử lý trường hợp từ chối riêng.
   - C. Bỏ qua `stop_reason`.
   - D. Đổi sang API key khác.
3. Vì sao nên tách dev và production thành hai workspace?
   - A. Để code chạy nhanh hơn.
   - B. Để cách ly key, phân quyền riêng và đặt giới hạn chi tiêu riêng.
   - C. Vì mỗi workspace chỉ chạy được một model.
   - D. Không có lý do.

<details>
<summary>Đáp án</summary>

1. B: không có key dài hạn trong code; WIF thậm chí không có key để lộ.
2. B: từ chối trả HTTP 200, phải kiểm tra `stop_reason` trước khi đọc nội dung.
3. B: workspace giới hạn phạm vi thiệt hại khi một key bị lộ.

</details>

## Nguồn

- [Developer API keys](https://platform.claude.com/docs/en/manage-claude/api-keys)
- [Workspaces](https://platform.claude.com/docs/en/manage-claude/workspaces)
- [Authentication](https://platform.claude.com/docs/en/manage-claude/authentication)
- [Reduce prompt leak](https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-prompt-leak)
- [Configure permissions (Claude Code)](https://code.claude.com/docs/en/permissions)
- Tự biên soạn từ tài liệu chính thức, không có bài giảng gốc.

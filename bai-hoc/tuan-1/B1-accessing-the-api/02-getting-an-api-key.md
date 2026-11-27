# W1-B1-02 · Tạo và bảo mật API key

> **Khoá:** Building with the Claude API · **Bài gốc:** Getting an API key ([link](https://academy.claude.com/courses/building-with-the-claude-api)) · **Đọc:** ~4 phút

## Bạn sẽ học được gì

- Tạo API key trên Claude Console và chọn đúng loại key theo ngữ cảnh.
- Áp dụng nguyên tắc bảo mật để tránh lộ API key trong phát triển và vận hành.
- Nạp key bằng biến môi trường và biết các phương thức xác thực thay thế không cần khoá tĩnh.

## Nội dung chính

### Tạo API key trên Claude Console

API key là chuỗi bí mật tĩnh bắt đầu bằng `sk-ant-`, dùng để xác thực mỗi request gửi tới Claude API. Bạn đăng nhập Claude Console tại `platform.claude.com/settings/keys`, nhấn **Create key**, đặt tên gợi nhớ, chọn thời hạn hết hạn (expiration), chọn tài khoản liên kết (**Linked account**) và phạm vi workspace (không gian làm việc).

Console chỉ hiển thị đầy đủ key **đúng một lần** lúc tạo. Hãy sao chép và cất ngay vào secrets manager (trình quản lý bí mật). Nếu làm mất, bạn không thể xem lại trên Console hay khôi phục bằng Admin API mà phải tạo key mới.

### Chọn đúng loại API key

| Loại key | Đại diện cho | Phạm vi | Khi nào ngừng chạy |
|---|---|---|---|
| **Personal key** | Chính tài khoản bạn | Một hoặc nhiều workspace bạn có quyền | Khi bạn rời tổ chức hoặc mất quyền workspace |
| **Service account key** | Một service account | Một hoặc các workspace được cấp | Khi service account bị lưu trữ (`archived`) |
| **Workspace key** (cũ) | Không gắn cá nhân | Chỉ workspace tạo ra nó | Khi hết hạn, bị tắt/xoá hoặc workspace bị `archived` |

Dùng **personal key** cho phát triển cá nhân và **service account key** cho CI/CD, dịch vụ production hay agent (hệ thống model tự quyết định bước và tool) dùng chung. Tránh tạo **workspace key** mới vì không gắn danh tính cụ thể.

### Giữ API key an toàn

Lộ API key dẫn tới rủi ro chi phí và dữ liệu tức thì. Hãy tuân thủ bốn nguyên tắc:

- **Không hardcode vào mã nguồn:** Không dán key vào code, không commit `.env` lên Git (thêm `.env` vào `.gitignore`) và không nhúng key vào frontend trình duyệt hay ứng dụng di động.
- **Lưu đúng chỗ:** Dùng biến môi trường `ANTHROPIC_API_KEY` khi chạy cục bộ; dùng secrets manager (AWS Secrets Manager, Vault, GitHub Secrets…) trên server.
- **Giới hạn bán kính thiệt hại:** Tạo key riêng cho từng workspace (dev, staging, prod) để tách hạn mức, đặt ngày hết hạn và bật IP allowlisting khi cần.
- **Phản ứng khi nghi lộ:** Trên Console, chọn **Disable** (tạm ngừng, trạng thái `"inactive"`, bật lại được) hoặc **Delete** (xoá vĩnh viễn thành `"archived"`), rồi thay bằng key mới.

## Ví dụ code

```python
import os
import anthropic

# Kiểm tra sớm biến môi trường thay vì hardcode API key trong mã nguồn
if not os.environ.get("ANTHROPIC_API_KEY"):
    raise RuntimeError("Thiếu biến môi trường ANTHROPIC_API_KEY.")

# SDK tự đọc ANTHROPIC_API_KEY từ môi trường
client = anthropic.Anthropic()

# Nếu key chưa gắn sẵn một workspace, truyền thêm header workspace mặc định
workspace_id = os.environ.get("ANTHROPIC_WORKSPACE_ID")
if workspace_id:
    client = anthropic.Anthropic(
        default_headers={"anthropic-workspace-id": workspace_id}
    )

print("Khởi tạo client an toàn thành công cho model claude-opus-5-5")
```

## Lưu ý

- **Ưu tiên xác thực không dùng khoá tĩnh:** Tài liệu hiện hành khuyên dùng `ant auth login` trên máy dev, **Workload Identity Federation (WIF)** cho AWS/GCP/Azure/CI/CD và **App Attest** cho app iOS/macOS, vì đều cấp token ngắn hạn.
- **Header `anthropic-workspace-id`:** Key gắn sẵn một workspace không cần gửi header này; key không gắn workspace bắt buộc gửi trên mọi request Claude API.
- **Giới hạn của Admin API:** Workspace key kiểu cũ không dùng được cho Admin API; Admin API cũng chỉ trả về chuỗi gợi ý đã che, không trả lại key gốc.

## Tự kiểm tra

1. Với pipeline CI/CD dùng chung cho cả nhóm (chưa bật WIF), bạn nên tạo loại key nào?
   - A. Personal key của trưởng nhóm.
   - B. Service account key gắn cho workload đó.
   - C. Workspace key chia sẻ qua chat.
   - D. Admin API key viết cứng trong Dockerfile.
2. Nếu đóng hộp thoại tạo key mà quên sao chép, bạn xử lý thế nào?
   - A. Mở lại trang API keys để xem lại nguyên văn key.
   - B. Gọi Admin API để lấy lại giá trị bí mật.
   - C. Không thể xem lại key đó; cần tạo key mới.
   - D. Dùng `ant auth login` để giải mã key cũ.
3. Trong Console, **Disable** khác **Delete** API key ở điểm nào?
   - A. Cả hai đều xoá vĩnh viễn.
   - B. **Disable** tạm tắt và bật lại được; **Delete** vô hiệu hoá vĩnh viễn (`archived`).
   - C. **Delete** chỉ ẩn trên giao diện nhưng key vẫn chạy.
   - D. **Disable** chỉ áp dụng cho personal key.

<details>
<summary>Đáp án</summary>

1. B: Service account key đại diện cho workload nên không gián đoạn khi một nhân sự rời tổ chức.
2. C: Console chỉ hiện chuỗi `sk-ant-` đúng một lần khi tạo; Admin API không trả lại giá trị bí mật.
3. B: Disable đưa key về `"inactive"` và cho phép Re-enable; Delete lưu trữ vĩnh viễn thành `"archived"`.

</details>

## Nguồn

- [Building with the Claude API · Getting an API key](https://academy.claude.com/courses/building-with-the-claude-api)
- [Get your Claude API key](https://platform.claude.com/docs/en/get-api-key)
- [Authentication](https://platform.claude.com/docs/en/manage-claude/authentication)
- Viết dựa trên tài liệu chính thức, không xem được nội dung bài giảng.

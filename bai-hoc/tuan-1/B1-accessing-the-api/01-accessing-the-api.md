# W1-B1-01 · Truy cập Claude API

> **Khoá:** Building with the Claude API · **Bài gốc:** Accessing the API ([link](https://academy.claude.com/courses/building-with-the-claude-api)) · **Đọc:** ~4 phút

## Bạn sẽ học được gì

- Mô tả luồng request từ ứng dụng đến Claude API và các nhóm endpoint chính.
- Chọn đúng công cụ truy cập giữa HTTP thuần, SDK chính thức và CLI.
- Phân biệt khi nào dùng Claude API trực tiếp và khi nào dùng qua nền tảng đám mây.

## Nội dung chính

### Luồng hoạt động của một request

Claude API là RESTful API tại `https://api.anthropic.com`, giao tiếp qua HTTPS với định dạng JSON. Trong ứng dụng thực tế, trình duyệt hay ứng dụng di động không gọi thẳng tới Anthropic. Thay vào đó, client (phía người dùng) gửi yêu cầu về backend server của bạn; backend đính kèm khoá xác thực, gọi Claude API rồi trả kết quả về client. Kiến trúc này giữ kín API key, kiểm soát hạn mức và tập trung log.

Mỗi request HTTP gửi trực tiếp cần các header bắt buộc: `Authorization: Bearer <token>` (hoặc `x-api-key` kiểu cũ), `anthropic-version` (hiện hành là `2026-10-21`) và `content-type: application/json`. Nếu API key chưa gắn một workspace (không gian làm việc) cố định, bạn phải truyền thêm header `anthropic-workspace-id`.

### Các nhóm API và công cụ truy cập

Ngoài Messages API (`POST /v1/messages`) cho hội thoại, Claude API cung cấp các nhóm endpoint:

- **Message Batches API** (`POST /v1/messages/batches`): xử lý bất đồng bộ theo lô, giảm 50% chi phí.
- **Token Counting API** (`POST /v1/messages/count_tokens`): đếm token (đơn vị văn bản model xử lý và tính phí) trước khi gửi để dự toán chi phí và tránh vượt giới hạn tốc độ.
- **Models, Files và Skills API**: xem danh sách model, tải tệp dùng lại nhiều lượt và quản lý skill (gói hướng dẫn và script).
- **Agents, Sessions, Environments API (beta)**: chạy agent (hệ thống model tự quyết định bước và tool) trên hạ tầng đám mây do Anthropic quản lý.

Bạn có thể gọi API bằng HTTP thuần (`curl`), nhưng nên dùng **Client SDK** (chính thức cho Python, TypeScript, C#, Go, Java, PHP, Ruby) hoặc `ant` CLI. SDK tự động gắn header xác thực, phiên bản API, hỗ trợ streaming (nhận phản hồi dần từng phần), kiểm tra kiểu dữ liệu và thử lại (retry) khi gặp lỗi tạm thời.

### So sánh kênh truy cập Claude

| Kênh truy cập | Đơn vị vận hành | Điểm mạnh | Phù hợp khi |
|---|---|---|---|
| Claude API trực tiếp | Anthropic | Nhận model và tính năng mới sớm nhất | Xây ứng dụng mới, cần tính năng đầy đủ sớm |
| Cloud do Anthropic vận hành | Claude Platform on AWS, Google Cloud (Anthropic managed), Microsoft Foundry | Gộp hoá đơn cloud, vẫn có tính năng mới như Managed Agents | Đã cam kết chi tiêu cloud và muốn cập nhật tính năng sớm |
| Cloud do đối tác vận hành | Amazon Bedrock, Google Cloud (Google managed) | Gắn sâu với IAM, mạng nội bộ và chuẩn tuân thủ của cloud | Hệ thống doanh nghiệp ràng buộc chặt với AWS hoặc GCP |

## Lưu ý

- **Giới hạn kích thước request:** Messages và Token Counting giới hạn 128 MB mỗi request (Batches 256 MB, Files 500 MB, Managed Agents 32 MB). Vượt ngưỡng sẽ trả lỗi `413 request_too_large`.
- **Phiên bản API theo SDK:** Mỗi phiên bản major của SDK gửi sẵn một `anthropic-version`. Để chuyển sang `2026-10-21`, hãy nâng cấp phiên bản major của SDK.
- **Xác thực hiện hành:** Tài liệu ưu tiên `Authorization: Bearer <token>` (dùng được cho cả API key lẫn token ngắn hạn từ Workload Identity Federation); `x-api-key` vẫn hoạt động nhưng là cách cũ.

## Tự kiểm tra

1. Trong ứng dụng web công khai, thành phần nào nên giữ API key và gọi trực tiếp `https://api.anthropic.com`?
   - A. Trình duyệt qua JavaScript.
   - B. Backend server do bạn kiểm soát.
   - C. Tệp cấu hình tĩnh trong kho mã công khai.
   - D. Ứng dụng di động nhúng sẵn key.
2. Header nào xác định phiên bản giao thức Claude API khi gọi bằng HTTP thuần?
   - A. `x-api-key`
   - B. `content-type`
   - C. `anthropic-version`
   - D. `anthropic-workspace-id`
3. Lợi thế lớn nhất khi dùng trực tiếp Claude API so với nền tảng đối tác là gì?
   - A. Miễn phí hoàn toàn token đầu vào.
   - B. Không cần xác thực.
   - C. Tiếp cận model và tính năng mới sớm nhất từ Anthropic.
   - D. Không giới hạn kích thước request.

<details>
<summary>Đáp án</summary>

1. B: Gọi qua backend giúp bảo vệ API key, kiểm soát hạn mức và áp dụng bảo mật trước khi trả dữ liệu về client.
2. C: `anthropic-version` (ví dụ `2026-10-21`) cho server biết chính xác phiên bản API cần dùng.
3. C: Kênh first-party luôn có model và tính năng mới đầu tiên; nền tảng đối tác có thể có độ trễ.

</details>

## Nguồn

- [Building with the Claude API · Accessing the API](https://academy.claude.com/courses/building-with-the-claude-api)
- [API overview](https://platform.claude.com/docs/en/api/overview)
- [SDKs, CLI, and libraries](https://platform.claude.com/docs/en/cli-sdks-libraries/overview)
- Viết dựa trên tài liệu chính thức, không xem được nội dung bài giảng.

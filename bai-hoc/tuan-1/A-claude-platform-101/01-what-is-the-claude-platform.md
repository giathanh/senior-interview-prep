# W1-A01 · Claude Platform là gì?

> **Khoá:** Claude Platform 101 · **Bài gốc:** What is the Claude Platform? ([link](https://academy.claude.com/courses/claude-platform-101)) · **Đọc:** ~4 phút

## Bạn sẽ học được gì

- Phân biệt được việc trò chuyện trên claude.ai với việc xây dựng ứng dụng trên Claude Platform.
- Chọn được đúng hướng tiếp cận giữa Messages API và Claude Managed Agents cho từng bài toán.
- Nắm được các thành phần cốt lõi trong hệ sinh thái phát triển của Anthropic.

## Nội dung chính

### Từ khung chat đến nền tảng phát triển ứng dụng

Khi bạn trò chuyện với Claude trên `claude.ai`, mỗi phiên chỉ phục vụ một người dùng làm việc thủ công trong trình duyệt. Ngược lại, **Claude Platform** là nền tảng hạ tầng lập trình giúp bạn đưa Claude vào bên trong sản phẩm phần mềm. Thay vì nhập tay từng câu hỏi, ứng dụng của bạn gửi yêu cầu có cấu trúc qua API, tự động xử lý phản hồi, gọi hàm nội bộ và phục vụ từ một người dùng đến hàng triệu người dùng.

Với Claude Platform, bạn kiểm soát trực tiếp **prompt** (nội dung gửi cho model), **system prompt** (chỉ dẫn chung cho cả cuộc hội thoại), lịch sử hội thoại, giới hạn **token** (đơn vị văn bản model xử lý và tính phí) và các công cụ mà model được phép dùng.

### Hai cách xây dựng ứng dụng trên Claude Platform

Anthropic cung cấp hai hướng tiếp cận chính, tuỳ vào mức độ kiểm soát và thời gian chạy tác vụ mà bạn cần:

| Tiêu chí | Messages API | Claude Managed Agents |
|---|---|---|
| Bản chất | Giao diện gọi model trực tiếp theo từng request | Hạ tầng **agent** (hệ thống để model tự quyết định các bước và tool) dựng sẵn, cấu hình được |
| Ai vận hành vòng lặp | Ứng dụng của bạn tự quản lý state và **vòng lặp agent** (gọi model → chạy tool → gửi kết quả → lặp) | Hạ tầng do Anthropic quản lý |
| Phù hợp nhất | Cần kiểm soát chi tiết từng bước, tự thiết kế kiến trúc **workflow** (quy trình định sẵn) hoặc agent riêng | Tác vụ chạy dài, xử lý bất đồng bộ, giảm gánh nặng tự dựng hạ tầng chạy agent |

Ngoài hai lớp này, nền tảng còn cung cấp các khả năng nền tảng như **tool use** (gọi công cụ), **thinking** (suy nghĩ trước khi trả lời), **structured outputs** (đầu ra có cấu trúc), xử lý hình ảnh/PDF, và **prompt caching** (cache prompt) để giảm chi phí và độ trễ.

### Công cụ dành cho lập trình viên

Để đi từ ý tưởng đến sản phẩm chạy ổn định, Claude Platform đi kèm bộ công cụ đồng bộ:

- **Claude Console** (`platform.claude.com`): giao diện web để thử nghiệm prompt nhanh trong playground, tạo và quản lý API key, theo dõi chi phí sử dụng.
- **SDK chính thức và Anthropic CLI (`ant`)**: thư viện cho Python, TypeScript, Go và công cụ dòng lệnh giúp xác thực, gửi request và xử lý **streaming** (nhận phản hồi dần từng phần) dễ dàng hơn so với gọi HTTP thuần.
- **Tài liệu và Claude Cookbook**: tài liệu tham chiếu API chi tiết cùng bộ Jupyter notebook mẫu cho nhiều bài toán thực tế như xử lý PDF hay trích xuất dữ liệu.

Một lộ trình hợp lý khi mới bắt đầu trên nền tảng gồm năm bước: gửi lệnh gọi API đầu tiên, thiết lập xác thực an toàn, nắm cấu trúc Messages API, chọn model phù hợp, rồi mới mở rộng sang công cụ và tính năng nâng cao.

## Lưu ý

- Đừng nhầm lẫn giữa gói đăng ký người dùng cuối trên `claude.ai` và tài khoản lập trình viên trên Claude Console (`platform.claude.com`): hai hệ thống tách biệt về thanh toán và hạn mức.
- Khi thiết kế hệ thống cho đề thi, hãy phân biệt rõ lúc nào cần kiểm soát từng lượt gọi bằng Messages API và lúc nào ưu tiên hạ tầng quản lý sẵn như Managed Agents cho tác vụ chạy dài.
- Không nhúng API key vào mã nguồn phía client (trình duyệt, ứng dụng di động); mọi lệnh gọi Claude API phải đi qua backend của bạn.

## Tự kiểm tra

1. Khi nào bạn nên chọn Messages API thay vì Claude Managed Agents?
   - A. Khi muốn người dùng cuối trò chuyện trực tiếp trong trình duyệt mà không viết code.
   - B. Khi cần tự kiểm soát chi tiết từng request, trạng thái hội thoại và vòng lặp agent riêng.
   - C. Khi chỉ muốn chạy các tác vụ bất đồng bộ kéo dài nhiều giờ trên hạ tầng quản lý sẵn.
   - D. Khi không muốn dùng SDK hoặc API key.
2. Vai trò chính của Claude Console là gì?
   - A. Chạy model Claude cục bộ trên máy tính cá nhân không cần mạng.
   - B. Thay thế hoàn toàn thư viện SDK trong môi trường production.
   - C. Cung cấp playground thử nghiệm prompt, quản lý API key và theo dõi mức sử dụng.
   - D. Lưu trữ cơ sở dữ liệu ứng dụng của bạn.
3. Trong kiến trúc sản phẩm dùng Claude Platform, API key nên được đặt ở đâu?
   - A. Hard-code trong file JavaScript gửi xuống trình duyệt.
   - B. Đặt trực tiếp trong nội dung system prompt.
   - C. Lưu an toàn ở phía server (ví dụ biến môi trường hoặc trình quản lý bí mật), không commit lên Git.
   - D. Đưa vào URL query parameter để dễ debug.

<details>
<summary>Đáp án</summary>

1. B: Messages API cung cấp quyền truy cập trực tiếp vào model để bạn tự thiết kế luồng xử lý và vòng lặp agent theo ý muốn.
2. C: Claude Console là cổng web dành cho nhà phát triển để thử nghiệm trong playground, quản lý khoá truy cập và theo dõi chi phí.
3. C: API key phải luôn được giữ bí mật ở phía backend và tách khỏi mã nguồn để tránh lộ khoá.

</details>

## Nguồn

- [Claude Platform 101 · What is the Claude Platform?](https://academy.claude.com/courses/claude-platform-101)
- [Intro to Claude](https://platform.claude.com/docs/en/intro)
- Viết dựa trên tài liệu chính thức, không xem được nội dung bài giảng.

# Bảo mật ứng dụng

[Mục lục](README.md) · Trước: [Mạng, HTTP và thiết kế API](17-api-http.md) · Tiếp: [Redis, hàng đợi và hệ phân tán](19-redis-queue-phan-tan.md)

Bổ sung cho [backend, mục 13](backend.md#13-xác-thực-phân-quyền-và-bảo-mật-api). Ở mức senior, câu trả lời cần có: kẻ tấn công làm gì, chặn ở tầng nào, và làm sao biết khi bị tấn công.

## 1. Tư duy threat modeling

Với mỗi tính năng, hỏi bốn câu:
1. Tài sản nào đáng lấy hoặc phá?
2. Dữ liệu nào vượt qua ranh giới tin cậy?
3. Người dùng hợp lệ nhưng ác ý làm được gì?
4. Nếu lớp chặn này hỏng thì còn lớp nào?

Nguyên tắc: **quyền tối thiểu**, **phòng thủ nhiều lớp**, **từ chối theo mặc định**.

## 2. Lỗi phân quyền

Đây là nhóm lỗi phổ biến nhất của API.

- **IDOR/BOLA:** đổi ID trong URL để xem của người khác. Chặn bằng truy vấn theo chủ sở hữu.
- **Mass assignment/BOPLA:** gửi thêm `role=admin`, hoặc phản hồi trả thừa trường. Chặn hai chiều bằng danh sách cho phép.
- **BFLA:** người dùng thường gọi được endpoint quản trị. Chặn theo mặc định ở nhóm route.
- UUID khó đoán **không** thay cho kiểm tra quyền.

Test phân quyền viết theo ma trận: vai trò × hành động × quan hệ với bản ghi (của mình, cùng tenant, khác tenant).

**Luyện:** [025](https://giathanh.github.io/senior-interview-prep/#q25) · [062](https://giathanh.github.io/senior-interview-prep/#q62) · [078](https://giathanh.github.io/senior-interview-prep/#q78)

## 3. Injection

```php
// Vulnerable: identifiers cannot be bound, so this input reaches SQL as is
$query->orderByRaw($request->input('sort'));

// Safe: map public names to real columns
$columns = ['newest' => 'created_at', 'price' => 'total'];
$column = $columns[$request->input('sort')] ?? 'created_at';
$query->orderBy($column, $request->input('dir') === 'asc' ? 'asc' : 'desc');
```

- **Command injection:** dùng `Process::run(['convert', $path, ...])` dạng mảng, không ghép chuỗi. Tên file bắt đầu bằng `-` có thể thành tùy chọn, thêm `--` trước đối số.
- **LDAP, NoSQL injection:** với MongoDB, `{"password": {"$ne": null}}` lọt qua nếu không ép kiểu chuỗi.
- **Path traversal:** không ghép tên file do người dùng gửi. Dùng ID nội bộ, hoặc `realpath` rồi kiểm tra tiền tố thư mục.
- **Header và log injection:** loại `\r\n`, dùng log có cấu trúc.

**Luyện:** [061](https://giathanh.github.io/senior-interview-prep/#q61)

## 4. XSS và Content Security Policy

| Loại | Đường đi |
|---|---|
| Stored | Lưu trong DB, chạy ở máy người xem khác |
| Reflected | Nằm trong URL, phản lại trong phản hồi |
| DOM-based | JavaScript lấy từ `location` đưa vào `innerHTML` |

Escape theo **ngữ cảnh**: HTML, thuộc tính, JavaScript, URL đều khác nhau. Truyền dữ liệu từ Blade sang JS bằng `Js::from($data)`.

HTML do người dùng soạn thì làm sạch bằng thư viện (HTML Purifier, DOMPurify) với danh sách thẻ cho phép. Không tự viết bằng regex.

**CSP** giảm hậu quả khi vẫn lọt:

```text
Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-{random}';
  object-src 'none'; base-uri 'none'; frame-ancestors 'none'
```

Bật `Content-Security-Policy-Report-Only` trước để thu báo cáo. `'unsafe-inline'` trong `script-src` làm CSP gần như mất tác dụng với XSS.

## 5. Xác thực

**Mật khẩu:** `password_hash` với bcrypt hoặc Argon2id, `password_needs_rehash` khi tăng cost. Bcrypt chỉ dùng 72 byte đầu. Ưu tiên độ dài và chặn mật khẩu đã lộ, không bắt đổi định kỳ.

**Chống dò:**
- Giới hạn theo tài khoản **và** IP. Chỉ theo tài khoản thì kẻ xấu khóa được người dùng thật, chỉ theo IP thì botnet vượt qua.
- Thông báo giống nhau cho email không tồn tại và sai mật khẩu, **thời gian phản hồi** cũng gần như nhau.
- Token đặt lại mật khẩu: ngẫu nhiên, lưu dạng hash, dùng một lần, hết hạn nhanh, đổi xong thì hủy mọi phiên.

**Session:** đổi ID sau khi đăng nhập (chống session fixation), cookie `HttpOnly; Secure; SameSite`, có danh sách thiết bị để thu hồi.

**MFA:** passkey/WebAuthn chống được phishing. TOTP tốt. SMS yếu nhất vì chiếm SIM.

**Luyện:** [058](https://giathanh.github.io/senior-interview-prep/#q58) · [211](https://giathanh.github.io/senior-interview-prep/#q211)

## 6. JWT

JWT được **ký**, không được mã hóa. Ai cầm cũng đọc được payload.

Khi xác minh phải kiểm tra: thuật toán **cố định phía server** (không tin `alg` trong token), chữ ký, `exp`, `iss`, `aud`.

- Access token sống 5–15 phút. Refresh token lưu phía server, **xoay vòng** mỗi lần dùng. Token cũ bị dùng lại là dấu hiệu bị trộm, nên hủy cả chuỗi.
- Đăng xuất ngay cần danh sách chặn theo `jti` hoặc số phiên bản trên user. Khi đó mỗi request lại phải tra kho, nên session thường đơn giản hơn cho ứng dụng một backend.
- HS256 dùng chung một khóa, ai xác minh được cũng ký được. Nhiều service thì dùng RS256 hoặc EdDSA và công bố JWKS.

**Luyện:** [059](https://giathanh.github.io/senior-interview-prep/#q59)

## 7. OAuth 2.0 và OpenID Connect

**Authorization Code + PKCE:**

1. Client tạo `code_verifier` ngẫu nhiên, gửi hash của nó (`code_challenge`) khi chuyển người dùng đi đăng nhập.
2. Người dùng đồng ý, máy chủ ủy quyền trả `code` về `redirect_uri` đã đăng ký.
3. Client đổi `code` cùng `code_verifier` lấy token. Ai chặn được `code` cũng không đổi được.

- `state` chống CSRF cho luồng chuyển hướng, `nonce` chống phát lại ID token.
- `redirect_uri` phải so khớp **chính xác**.
- Máy với máy dùng Client Credentials. Implicit và Password grant không nên dùng nữa.
- Access token để gọi API. **ID token** (OIDC) để biết người dùng là ai. Không dùng lẫn.

## 8. SSRF, upload và deserialization

**SSRF:** cho nhập URL là cho kẻ xấu mượn mạng nội bộ của bạn, gồm địa chỉ metadata `169.254.169.254`.
- Chỉ cho `https`, phân giải DNS, từ chối mọi dải nội bộ (cả IPv6), rồi **kết nối tới đúng IP đã kiểm tra** để chống DNS rebinding.
- Tắt tự chuyển hướng, giới hạn dung lượng và thời gian.
- Chạy trong mạng tách riêng có tường lửa chiều ra. Trên AWS bắt buộc IMDSv2.

**Upload:** kiểm tra nội dung thật bằng `finfo`, tự đặt tên file, lưu ngoài webroot hoặc bucket riêng, phục vụ từ domain khác, mã hóa lại ảnh, giới hạn kích thước **sau giải nén**. SVG chứa được script.

**Deserialization:** `unserialize` với dữ liệu ngoài có thể kích hoạt chuỗi gadget dẫn tới chạy mã. Dùng JSON. Bắt buộc phải dùng thì thêm `['allowed_classes' => false]` và chữ ký HMAC.

**Luyện:** [064](https://giathanh.github.io/senior-interview-prep/#q64) · [115](https://giathanh.github.io/senior-interview-prep/#q115) · [215](https://giathanh.github.io/senior-interview-prep/#q215) · [216](https://giathanh.github.io/senior-interview-prep/#q216)

## 9. Mã hóa và quản lý secret

- **Hash** một chiều, **mã hóa** hai chiều, **mã hóa base64** không bảo vệ gì.
- Mã hóa có xác thực: AES-256-GCM hoặc `sodium_crypto_secretbox`. Không tự ghép chế độ.
- Cột đã mã hóa không tìm kiếm được. Cần tra theo giá trị thì thêm cột HMAC (**blind index**).
- `APP_KEY` lộ thì kẻ xấu giả được cookie và giải mã dữ liệu. Laravel hỗ trợ `APP_PREVIOUS_KEYS` để xoay dần.
- Secret nằm ở Secrets Manager hoặc tương đương, không nằm trong Git, image hay log. Lỡ commit thì **thu hồi ngay**, xóa lịch sử Git là chưa đủ.

## 10. Dữ liệu cá nhân

Thu thập tối thiểu, ghi rõ mục đích, đặt hạn lưu, che trong log, có cách xuất và xóa theo yêu cầu. Dữ liệu trong bản sao lưu xử lý bằng hạn lưu, hoặc mã hóa theo khóa riêng từng người rồi hủy khóa. Ở Việt Nam, hỏi bộ phận pháp lý về yêu cầu bảo vệ dữ liệu cá nhân hiện hành thay vì tự suy diễn.

**Luyện:** [209](https://giathanh.github.io/senior-interview-prep/#q209) · [218](https://giathanh.github.io/senior-interview-prep/#q218)

## 11. Chuỗi cung ứng và phát hiện

- Commit lockfile, chạy `composer audit` và `npm audit`, bật cập nhật tự động có review. Cẩn thận script `postinstall` và gói tên gần giống.
- CI dùng OIDC thay cho khóa dài hạn, ghim action theo SHA, quyền token tối thiểu.
- Ghi audit log cho: đăng nhập, đổi quyền, xuất dữ liệu, thao tác admin. Cảnh báo khi số lần 403 hoặc xuất dữ liệu tăng bất thường.

**Khi nghi bị xâm nhập:** cô lập, giữ bằng chứng, xoay secret, xác định phạm vi dữ liệu, báo người có trách nhiệm pháp lý, rồi mới dọn dẹp.

**Luyện:** [108](https://giathanh.github.io/senior-interview-prep/#q108) · [227](https://giathanh.github.io/senior-interview-prep/#q227)

## 12. Câu hỏi đào sâu

**Vì sao `hash_equals` thay cho `===`?** `===` dừng ở byte khác đầu tiên, nên thời gian so sánh tiết lộ dần giá trị đúng.

**CORS `*` có nguy hiểm không?** Với API công khai không dùng cookie thì ổn. Phản chiếu tùy tiện `Origin` kèm `Allow-Credentials: true` thì nguy hiểm.

**HTTPS rồi có cần ký webhook không?** Có. HTTPS bảo vệ đường truyền, không chứng minh ai gửi.

**ORM có miễn nhiễm SQL injection?** Không. `whereRaw`, `orderByRaw` và tên cột động vẫn hở.

**Clickjacking?** Trang bị nhúng trong iframe trong suốt. Chặn bằng `frame-ancestors`.

> **English:** "Validation tells me the input is well formed. Authorization tells me this user may touch this record. I need both on every request."

---

[Mục lục](README.md) · Trước: [Mạng, HTTP và thiết kế API](17-api-http.md) · Tiếp: [Redis, hàng đợi và hệ phân tán](19-redis-queue-phan-tan.md)

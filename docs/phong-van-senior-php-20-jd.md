# 40 tình huống phỏng vấn Senior PHP từ 20 JD tại Việt Nam

Các câu hỏi được biên soạn từ [20 mô tả tuyển dụng ngày 14/12/2026](senior-php-vietnam-2026-12-14.md). Tình huống và số liệu giả định dùng để luyện tập. Các công ty chưa xác nhận từng hỏi những câu này. Số JD trùng với bảng khảo sát, bao gồm cả tin cũ.

Trong [sổ tay](../index.html#jd0), 26 tình huống trùng với câu cũ đã được gộp vào câu đó. Mã C01–C40 giữ nguyên. Xem [danh sách gộp](muc-uu-tien.md#câu-đã-gộp).

**Cách luyện** — Trả lời thành tiếng trước khi mở gợi ý. Nêu giả định, đưa ra quyết định, giải thích điều có thể sai và cách kiểm chứng. Với bài SQL, hãy viết truy vấn. Với bài kiến trúc, hãy vẽ đường đi của dữ liệu.

## Ba đề phỏng vấn thử

Mỗi buổi 45 phút gồm 5 phút giới thiệu dự án, 5 câu × 7 phút kể cả hỏi tiếp, 5 phút tự chấm. Mỗi đề tập trung vào một nhóm kỹ năng của Senior PHP Developer.

| Đề luyện | Thứ tự câu hỏi | Điều cần thể hiện |
|---|---|---|
| Đề 1 · SQL và giao dịch | [C13](#c13) · [C15](#c15) · [C16](#c16) · [C18](#c18) · [C21](#c21) | Chọn chỉ mục, xử lý tranh chấp khi cập nhật tồn kho và giữ dữ liệu nhất quán khi thay đổi schema hoặc cache. |
| Đề 2 · Laravel và API | [C06](#c06) · [C08](#c08) · [C09](#c09) · [C10](#c10) · [C26](#c26) | Theo dõi một yêu cầu đặt hàng, tối ưu truy vấn, phân quyền, xử lý yêu cầu gửi lại và kiểm thử giao dịch. |
| Đề 3 · Kiến trúc và vận hành | [C25](#c25) · [C22](#c22) · [C23](#c23) · [C24](#c24) · [C29](#c29) | Chọn ranh giới dịch vụ, xử lý sự kiện bị mất hoặc gửi trùng và điều tra sự cố khi hệ thống chịu tải. |

**Tự chấm mỗi câu từ 0 đến 3 điểm**. Chọn mức cao nhất đã đạt trọn vẹn.

- **0** — Chưa giải thích được cơ chế hoặc giải pháp vi phạm yêu cầu chính.
- **1** — Nêu được cơ chế đúng và cách xử lý trường hợp thông thường.
- **2** — Phân tích thêm một tình huống lỗi và cách kiểm thử hoặc đo kết quả.
- **3** — So sánh với phương án khác, nêu điều kiện đổi quyết định và trả lời được câu hỏi tiếp theo.

Sau buổi luyện, ghi lại câu dưới 2 điểm và một việc cần thực hành. Đây là thang tự học, không phải tiêu chí tuyển dụng của doanh nghiệp.

## Tra câu hỏi theo công ty

| JD | Tin gốc | Câu liên quan |
|---|---|---|
| 1 | [Việc Ơi · Senior PHP Developer](https://jobs.vn.indeed.com/viewjob?jk=b32275a49342f6b6) | [C02](#c02) · [C28](#c28) · [C29](#c29) · [C34](#c34) · [C37](#c37) |
| 2 | [LDCC Việt Nam · Senior Backend Developer](https://jobsgo.vn/viec-lam/senior-backend-developer-php-laravel-microservices-29783988494.html) | [C05](#c05) · [C06](#c06) · [C08](#c08) · [C10](#c10) · [C12](#c12) · [C13](#c13) · [C14](#c14) · [C15](#c15) · [C16](#c16) · [C18](#c18) · [C20](#c20) · [C21](#c21) · [C22](#c22) · [C23](#c23) · [C24](#c24) · [C25](#c25) · [C26](#c26) · [C31](#c31) |
| 3 | [Việc Ơi · Senior PHP Developer](https://jobs.vn.indeed.com/viewjob?jk=147419f3c622e43c) | [C01](#c01) · [C02](#c02) · [C15](#c15) · [C36](#c36) · [C40](#c40) |
| 4 | [Việc Ơi · Senior PHP Software Developer](https://jobs.vn.indeed.com/viewjob?jk=02face7a0fa98e61) | [C03](#c03) · [C19](#c19) · [C29](#c29) · [C37](#c37) |
| 5 | [soxes AG · Senior PHP/Drupal Developer](https://itviec.com/it-jobs/senior-php-drupal-developer-soxes-ag-5908) | [C03](#c03) · [C04](#c04) · [C17](#c17) · [C27](#c27) · [C28](#c28) · [C33](#c33) |
| 6 | [NAKIVO · Senior Website Developer](https://itviec.com/it-jobs/senior-website-developer-fullstack-php-javascript-nakivo-0518?lab_feature=preview_jd_page) | [C11](#c11) · [C32](#c32) |
| 7 | [Gtemas · Senior PHP/Laravel Developer](https://vn.linkedin.com/jobs/view/senior-php-laravel-developer-at-gtemas-4495017613) | [C05](#c05) · [C06](#c06) · [C07](#c07) · [C08](#c08) · [C09](#c09) · [C10](#c10) · [C12](#c12) · [C14](#c14) · [C15](#c15) · [C16](#c16) · [C18](#c18) · [C20](#c20) · [C21](#c21) · [C22](#c22) · [C23](#c23) · [C24](#c24) · [C26](#c26) · [C27](#c27) · [C30](#c30) · [C31](#c31) · [C36](#c36) · [C38](#c38) · [C39](#c39) |
| 8 | [Dikshatek · Senior PHP Backend Engineer](https://freehire.me/jobs/senior-php-backend-engineer-dikshatek-lj22fboa) | [C29](#c29) · [C32](#c32) · [C33](#c33) |
| 9 | [soxes AG · Senior Full Stack](https://itviec.com/it-jobs/senior-full-stack-python-php-angular-soxes-ag-5401?lab_feature=preview_jd_page) | [C20](#c20) · [C22](#c22) · [C23](#c23) · [C24](#c24) · [C25](#c25) · [C34](#c34) |
| 10 | [ekino Vietnam · Senior/Lead PHP Developer](https://itviec.com/it-jobs/senior-lead-php-developer-symfony-english-ekino-vietnam-4657) | [C01](#c01) · [C04](#c04) · [C05](#c05) · [C11](#c11) · [C25](#c25) · [C26](#c26) · [C27](#c27) · [C30](#c30) · [C31](#c31) · [C39](#c39) · [C40](#c40) |
| 11 | [Diksha Technologies · Senior PHP Developer](https://vn.linkedin.com/jobs/view/senior-php-developer-at-diksha-technologies-4491824226) | [C09](#c09) · [C11](#c11) · [C32](#c32) · [C39](#c39) |
| 12 | [Fastboy Marketing · Senior PHP Engineer](https://itviec.com/it-jobs/senior-php-engineer-fastboy-marketing-5603?lab_feature=employer_job) | [C08](#c08) · [C10](#c10) · [C13](#c13) · [C16](#c16) · [C17](#c17) · [C18](#c18) · [C25](#c25) · [C29](#c29) · [C30](#c30) · [C40](#c40) |
| 13 | [Rakus Vietnam · Senior PHP Software Engineer](https://jobs.vn.indeed.com/viewjob?jk=31b759b1b0ba091e) | [C07](#c07) · [C34](#c34) · [C38](#c38) |
| 14 | [PropNex · Senior Fullstack Engineer](https://freehire.me/jobs/senior-fullstack-engineer-php-nextjs-propnex-gws3zytu) | [C01](#c01) · [C10](#c10) · [C11](#c11) · [C13](#c13) · [C14](#c14) · [C21](#c21) · [C35](#c35) · [C38](#c38) |
| 15 | [ITC · Senior PHP Developer](https://freehire.me/jobs/senior-php-developer-wordpress-itc-bm3gjqyh) | [C28](#c28) · [C31](#c31) · [C32](#c32) · [C33](#c33) |
| 16 | [Unitrust Việt Nam · Senior PHP Developer](https://glints.com/vn/opportunities/jobs/senior-php-developer/d4d4c322-2a23-48f5-b766-0ea9d1dd1c49) | [C07](#c07) · [C09](#c09) · [C19](#c19) · [C21](#c21) · [C37](#c37) |
| 17 | [ADORAZ · Senior PHP Developer](https://jobs.vn.indeed.com/viewjob?jk=56ffefcd1ea893ae) | [C03](#c03) |
| 18 | [Dikshatek · Senior PHP 8 Developer](https://www.careers-page.com/dikshatek-3/job/QY9583X5) | [C04](#c04) · [C19](#c19) · [C30](#c30) · [C39](#c39) |
| 19 | [Kiaisoft · PHP Developer hướng Tech Lead](https://vn.linkedin.com/jobs/view/php-developer-senior-%C4%91%E1%BB%8Bnh-h%C6%B0%E1%BB%9Bng-techlead-at-kiaisoft%E6%A0%AA%E5%BC%8F%E4%BC%9A%E7%A4%BE-4473210400) | [C02](#c02) · [C06](#c06) · [C15](#c15) · [C36](#c36) · [C37](#c37) · [C38](#c38) · [C40](#c40) |
| 20 | [MobiFone IT · Senior Fullstack PHP Developer](https://vn.joboko.com/viec-lam-senior-fullstack-php-developer-xvi6789502) | [C12](#c12) · [C34](#c34) · [C35](#c35) · [C38](#c38) |

## PHP 8, thiết kế và bảo trì

<a id="c01"></a>

### C01 · Hàm tính phí nhận một mảng có amount, currency và status. Bạn sửa thế nào để tránh cộng nhầm hai loại tiền?

*JD 3, 10, 14*

<details>
<summary>Gợi ý trả lời và câu hỏi đào sâu</summary>

Tạo Money chứa số nguyên theo đơn vị nhỏ nhất và mã tiền tệ. Chặn phép cộng khác mã, quy định cách làm tròn và kiểm tra dữ liệu ngay khi chuyển từ JSON. Dùng enum cho tập trạng thái hữu hạn. Viết test cho tiền tệ có 0 và 3 chữ số thập phân.

**Hỏi tiếp** — Vì sao chỉ bật strict_types vẫn chưa ngăn được lỗi này?

</details>

<a id="c02"></a>

### C02 · Mỗi lần thêm hãng vận chuyển, nhóm phải sửa cùng một khối if dài. Bạn sẽ refactor đến đâu?

*JD 1, 3, 19*

<details>
<summary>Gợi ý trả lời và câu hỏi đào sâu</summary>

Ghi lại kết quả tính giá hiện tại bằng test. Tách phần khác nhau thành các chiến lược báo giá có cùng hợp đồng. Chọn chiến lược tại một nơi và xử lý rõ hãng chưa hỗ trợ. Nếu chỉ khác bảng giá, dùng cấu hình sẽ rẻ hơn thêm lớp.

**Hỏi tiếp** — Một hãng chỉ báo giá bất đồng bộ. Hợp đồng hiện tại còn phù hợp không?

</details>

<a id="c03"></a>

### C03 · Bạn nhận hệ thống PHP cũ chưa có test, cần nâng phiên bản PHP và sửa tính thuế trong hai tuần. Bạn chia đợt thế nào?

*JD 4, 5, 17*

<details>
<summary>Gợi ý trả lời và câu hỏi đào sâu</summary>

Chốt ví dụ hóa đơn với nghiệp vụ, ghi lại hành vi cũ và đánh dấu lỗi đã biết. Kiểm tra ràng buộc Composer và extension. Tách thay đổi môi trường khỏi thay đổi quy tắc thuế, chạy đối chiếu trên dữ liệu đã ẩn danh và chuẩn bị bản quay lui cho từng đợt.

**Hỏi tiếp** — Khi test hiện trạng ghi nhận kết quả sai, bạn giữ hay đổi kỳ vọng?

</details>

<a id="c04"></a>

### C04 · Một dịch vụ Symfony tự lấy mailer từ container và đọc biến môi trường trong hàm gửi. Bạn thay đổi gì?

*JD 5, 10, 18*

<details>
<summary>Gợi ý trả lời và câu hỏi đào sâu</summary>

Truyền hợp đồng gửi thư và cấu hình đã kiểm tra qua constructor. Chọn adapter tại nơi cấu hình ứng dụng. Dùng bản giả khi kiểm thử nghiệp vụ và thêm kiểm thử khởi động container thật để bắt lỗi cấu hình.

**Hỏi tiếp** — Nếu có hai mailer cùng interface, ai quyết định dùng cái nào?

</details>

<a id="c05"></a>

### C05 · Endpoint xuất hai triệu dòng CSV hết bộ nhớ dù đã chuyển sang generator. Bạn kiểm tra gì?

*JD 2, 7, 10*

<details>
<summary>Gợi ý trả lời và câu hỏi đào sâu</summary>

Đo bộ nhớ đỉnh theo từng lô. Kiểm tra driver có đệm kết quả, ORM có giữ model, logger có tích lũy truy vấn và tầng HTTP có gom toàn bộ nội dung không. Đọc theo khóa tăng dần và ghi từng phần. Với tác vụ dài, xuất nền rồi cung cấp liên kết có hạn.

**Hỏi tiếp** — Nếu bản ghi bị sửa khi xuất, bạn cam kết dữ liệu tại thời điểm nào?

</details>

## Laravel và hợp đồng API

<a id="c06"></a>

### C06 · Hãy lần theo POST /orders từ lúc nhận request đến khi trả kết quả. Logic nào thuộc về controller?

*JD 2, 7, 19*

<details>
<summary>Gợi ý trả lời và câu hỏi đào sâu</summary>

Middleware xác lập danh tính và ngữ cảnh. Form Request kiểm tra đầu vào, policy kiểm tra quyền. Controller chuyển dữ liệu hợp lệ vào ca sử dụng. Ca sử dụng kiểm tra quy tắc và điều phối transaction. Resource định dạng phản hồi. Kiểm thử cả đường từ chối và dữ liệu đã lưu.

**Hỏi tiếp** — Tại sao kiểm tra tồn kho trong validator vẫn chưa đủ?

</details>

<a id="c07"></a>

### C07 · Worker Laravel xử lý hai khách hàng liên tiếp. Job thứ hai dùng nhầm múi giờ của khách trước. Bạn tìm lỗi ở đâu?

*JD 7, 13, 16*

<details>
<summary>Gợi ý trả lời và câu hỏi đào sâu</summary>

Tái hiện hai job trên cùng tiến trình. Tìm singleton, biến static hoặc cấu hình toàn cục giữ tenant cũ. Truyền tenant ID rõ ràng, dùng đối tượng theo vòng đời job và khôi phục trạng thái thay đổi trong finally. Kiểm thử cả khi job đầu ném ngoại lệ.

**Hỏi tiếp** — Bạn sẽ phát hiện lỗi này thế nào nếu mỗi test đều khởi động ứng dụng mới?

</details>

<a id="c08"></a>

### C08 · Trang 50 đơn hàng chạy 101 truy vấn để lấy khách và số sản phẩm. Bạn giảm số truy vấn thế nào?

*JD 2, 7, 12*

<details>
<summary>Gợi ý trả lời và câu hỏi đào sâu</summary>

Ghi số truy vấn và mẫu SQL. Dùng with cho khách hàng và withCount cho số dòng sản phẩm. Nếu cần tổng số lượng thì dùng phép SUM trên quantity. Giữ khóa liên kết khi giới hạn cột. So sánh số truy vấn, thời gian DB và bộ nhớ với 5 và 50 đơn.

**Hỏi tiếp** — Vì sao eager loading toàn bộ dòng sản phẩm đôi khi làm trang chậm hơn?

</details>

<a id="c09"></a>

### C09 · API cập nhật hồ sơ cho phép đổi tên. Làm sao bảo đảm người dùng chỉ sửa đúng hồ sơ và đúng trường được phép?

*JD 7, 11, 16*

<details>
<summary>Gợi ý trả lời và câu hỏi đào sâu</summary>

Giới hạn truy vấn theo tenant, dùng policy kiểm tra quyền trên bản ghi và chỉ ánh xạ các trường được phép từ dữ liệu đã xác thực. Giữ trường vai trò ở luồng quản trị riêng. Viết test xác nhận dữ liệu của tenant khác và các trường đặc quyền không thay đổi.

**Hỏi tiếp** — Nếu quản trị viên được sửa thêm trường, bạn tách quy tắc ở đâu?

</details>

<a id="c10"></a>

### C10 · Khách gửi lại POST /orders vì mất phản hồi. Thiết kế API sao cho chỉ tạo một đơn.

*JD 2, 7, 12, 14*

<details>
<summary>Gợi ý trả lời và câu hỏi đào sâu</summary>

Quy định khóa idempotency theo khách và thao tác. Dùng ràng buộc unique, lưu dấu vân tay của payload chuẩn hóa cùng kết quả trong transaction tạo đơn. Trả lại kết quả cũ khi trùng, từ chối cùng khóa khác nội dung. Quy định cách xử lý yêu cầu đang chạy và thời hạn giữ khóa.

**Hỏi tiếp** — Nếu đơn đã tạo nhưng cổng thanh toán chưa phản hồi, lần thử sau trả gì?

</details>

<a id="c11"></a>

### C11 · Ứng dụng di động cũ đọc price dạng số. Bạn chuyển sang money gồm giá trị và tiền tệ thế nào?

*JD 6, 10, 11, 14*

<details>
<summary>Gợi ý trả lời và câu hỏi đào sâu</summary>

Thêm trường mới song song nếu client chấp nhận trường lạ. Sinh cả hai từ một nguồn, kiểm thử hợp đồng với client cũ. Nếu thay đổi ngữ nghĩa hoặc client kiểm tra schema nghiêm ngặt, tách phiên bản. Theo dõi lượt dùng trước khi bỏ trường cũ.

**Hỏi tiếp** — Nếu client cũ mặc định mọi giá đều là VND thì sao?

</details>

<a id="c12"></a>

### C12 · Admin Filament và API đều có thể duyệt đơn. Làm sao tránh hai nơi áp dụng hai quy tắc khác nhau?

*JD 2, 7, 20*

<details>
<summary>Gợi ý trả lời và câu hỏi đào sâu</summary>

Cho cả hai gọi chung một ca sử dụng nhận người thực hiện và mã đơn. Kiểm tra quyền và chuyển trạng thái có điều kiện tại phía máy chủ. Ghi nhật ký thay đổi trong transaction. Kiểm thử hai giao diện và trường hợp cùng duyệt một đơn.

**Hỏi tiếp** — Ẩn nút duyệt trên giao diện giải quyết được phần nào?

</details>

## SQL và tính nhất quán dữ liệu

<a id="c13"></a>

### C13 · Bảng orders có 20 triệu dòng. Hãy đề xuất index cho WHERE tenant_id = ? AND status = ? ORDER BY created_at DESC, id DESC LIMIT 50.

*JD 2, 12, 14*

<details>
<summary>Gợi ý trả lời và câu hỏi đào sâu</summary>

Thử index (tenant_id, status, created_at DESC, id DESC). Hai cột đầu lọc bằng, hai cột sau phục vụ thứ tự ổn định. So sánh kế hoạch thực thi, số dòng đọc và độ trễ trên tenant lớn lẫn nhỏ. Tính cả chi phí ghi và dung lượng index.

**Hỏi tiếp** — Nếu một nửa truy vấn bỏ status thì index trên còn phục vụ tốt thứ tự không?

</details>

<a id="c14"></a>

### C14 · Trang thứ 10.000 dùng OFFSET rất chậm. Viết điều kiện lấy trang sau khi sắp xếp giảm theo created_at và id.

*JD 2, 7, 14*

<details>
<summary>Gợi ý trả lời và câu hỏi đào sâu</summary>

Dùng created_at < :t OR (created_at = :t AND id < :id), bọc cả biểu thức trong ngoặc trước khi kết hợp với điều kiện tenant. Giữ nguyên ORDER BY và index tương ứng. Cursor chứa cả hai giá trị. Đổi lại, nhảy thẳng tới trang bất kỳ khó hơn.

**Hỏi tiếp** — Nếu created_at có thể bị chỉnh sửa, bản ghi nào có thể lặp hoặc biến mất?

</details>

<a id="c15"></a>

### C15 · Hai người cùng mua sản phẩm cuối. Hãy viết câu SQL quyết định ai mua được.

*JD 2, 3, 7, 19*

<details>
<summary>Gợi ý trả lời và câu hỏi đào sâu</summary>

Trong transaction, chạy UPDATE stock SET qty = qty - 1 WHERE sku = ? AND qty >= 1 với sku duy nhất. Chỉ tạo đơn khi đúng một dòng thay đổi. Rollback nếu ghi đơn lỗi. Kiểm thử bằng hai kết nối đồng thời, xác nhận còn 0 và có đúng một đơn.

**Hỏi tiếp** — Một đơn có ba SKU thì bạn lấy khóa theo thứ tự nào?

</details>

<a id="c16"></a>

### C16 · Hai transaction chuyển tiền giữa A và B theo hai chiều ngược nhau thường deadlock. Bạn xử lý ra sao?

*JD 2, 7, 12*

<details>
<summary>Gợi ý trả lời và câu hỏi đào sâu</summary>

Đọc nhật ký deadlock để xác nhận vòng chờ. Khóa hai tài khoản theo cùng thứ tự ID, giữ transaction ngắn và tránh gọi mạng khi đang giữ khóa. Khi DB hủy transaction, thử lại toàn bộ có giới hạn và độ trễ ngẫu nhiên. Đảm bảo mỗi giao dịch chỉ ghi sổ một lần.

**Hỏi tiếp** — Bạn phân biệt deadlock với chờ khóa quá lâu bằng số liệu nào?

</details>

<a id="c17"></a>

### C17 · Chuyển MariaDB sang PostgreSQL mà chỉ được tạm dừng ghi năm phút. Bạn lập kế hoạch gì?

*JD 5, 12*

<details>
<summary>Gợi ý trả lời và câu hỏi đào sâu</summary>

Rà soát kiểu số, collation, múi giờ, sequence và SQL đặc thù. Sao chép snapshot nhất quán, đồng bộ thay đổi từ đúng mốc snapshot, đối chiếu theo lô. Diễn tập trước. Khi chuyển, dừng ghi, chờ đồng bộ hết, kiểm tra rồi đổi kết nối. Nếu đã ghi vào đích, cần đồng bộ ngược trước khi quay lại.

**Hỏi tiếp** — Số dòng bằng nhau nhưng tổng tiền lệch thì bạn kiểm tra gì trước?

</details>

<a id="c18"></a>

### C18 · Bạn cần thêm cột bắt buộc vào bảng lớn trong khi hai phiên bản ứng dụng cùng chạy. Hãy sắp thứ tự triển khai.

*JD 2, 7, 12*

<details>
<summary>Gợi ý trả lời và câu hỏi đào sâu</summary>

Thêm cột tương thích bản cũ, kiểm tra trước nguy cơ khóa DDL trên đúng phiên bản DB. Triển khai luồng ghi mới, đợi hết tiến trình cũ, điền dữ liệu theo lô có checkpoint. Kiểm tra không còn NULL rồi mới siết ràng buộc. Trì hoãn xóa cột cũ đến hết thời gian quay lui.

**Hỏi tiếp** — Nếu replica chậm dần khi backfill, bạn điều tiết theo tín hiệu nào?

</details>

<a id="c19"></a>

### C19 · Hồ sơ sản phẩm có thuộc tính thay đổi theo ngành, còn tồn kho cần cập nhật chặt chẽ. Bạn chọn SQL, JSON hay MongoDB?

*JD 4, 16, 18*

<details>
<summary>Gợi ý trả lời và câu hỏi đào sâu</summary>

Liệt kê truy vấn, quy tắc nhất quán và phạm vi cập nhật. Có thể giữ tồn kho trong SQL và thuộc tính linh hoạt trong JSON. Chỉ thêm kho tài liệu khi mô hình đọc và quy mô xứng đáng với chi phí vận hành. Nếu sao chép dữ liệu, xác định nguồn chuẩn và cách đối soát.

**Hỏi tiếp** — Hãy phác ERD cho sản phẩm, biến thể và tồn kho theo kho hàng.

</details>

## Redis, hàng đợi và kiến trúc

<a id="c20"></a>

### C20 · Khóa cache danh mục hết hạn đúng giờ cao điểm. Hàng nghìn request cùng truy vấn DB. Bạn xử lý thế nào?

*JD 2, 7, 9*

<details>
<summary>Gợi ý trả lời và câu hỏi đào sâu</summary>

Cho một tiến trình làm mới bằng khóa có thời hạn và mã chủ sở hữu. Kiểm tra lại cache sau khi giành khóa. Các request khác dùng bản cũ trong giới hạn cho phép hoặc đợi có giới hạn. Rải thời điểm hết hạn giữa các khóa. Đo tải DB lúc cache nguội.

**Hỏi tiếp** — Vì sao chỉ thêm thời gian hết hạn ngẫu nhiên chưa xử lý được một khóa cực nóng?

</details>

<a id="c21"></a>

### C21 · Sau khi cập nhật giá và xóa cache, giá cũ đôi lúc vẫn xuất hiện. Hãy dựng lại trình tự gây lỗi.

*JD 2, 7, 14, 16*

<details>
<summary>Gợi ý trả lời và câu hỏi đào sâu</summary>

Một reader đọc giá cũ trước commit, writer commit rồi xóa cache, reader mới ghi lại giá cũ. Có thể dùng phiên bản tăng dần với kiểm tra nguyên tử và giữ mốc phiên bản mới nhất qua lần xóa. Tại bước chốt đơn, xác nhận giá từ nguồn chuẩn. Đo độ trễ đồng bộ.

**Hỏi tiếp** — Nếu không chấp nhận giá cũ dù chỉ một giây, bạn đổi đường đọc thế nào?

</details>

<a id="c22"></a>

### C22 · Đơn đã commit nhưng tiến trình chết trước khi gửi sự kiện. Làm sao tránh mất thông báo?

*JD 2, 7, 9*

<details>
<summary>Gợi ý trả lời và câu hỏi đào sâu</summary>

Ghi đơn và bản ghi outbox trong cùng transaction. Tiến trình riêng đọc, phát thông điệp, chờ broker xác nhận rồi đánh dấu đã gửi. Theo dõi tuổi bản ghi chưa gửi. Consumer khử trùng theo event ID vì có thể phát lại sau sự cố.

**Hỏi tiếp** — Vì sao chỉ dùng afterCommit chưa giải quyết được khoảng trống này?

</details>

<a id="c23"></a>

### C23 · Worker gọi đối tác tạo vận đơn thành công rồi chết trước khi xác nhận message. Lần chạy sau làm gì?

*JD 2, 7, 9*

<details>
<summary>Gợi ý trả lời và câu hỏi đào sâu</summary>

Dùng mã nghiệp vụ ổn định làm khóa idempotency ở phía đối tác. Lưu trạng thái và mã vận đơn, chỉ xác nhận sau khi lưu bền vững. Nếu kết quả chưa rõ, tra cứu trước khi gửi lại. Khi đối tác không hỗ trợ tra cứu hay khử trùng, chuyển ca mơ hồ sang đối soát.

**Hỏi tiếp** — Vì sao khóa Redis cục bộ không bảo đảm chỉ tạo một vận đơn?

</details>

<a id="c24"></a>

### C24 · Thời gian chờ hàng đợi tăng từ 10 giây lên 15 phút, CPU worker chỉ 25%. Bạn điều tra theo thứ tự nào?

*JD 2, 7, 9*

<details>
<summary>Gợi ý trả lời và câu hỏi đào sâu</summary>

So sánh tốc độ nhận và hoàn thành, tuổi job cũ nhất, số lần thử lại và thời gian theo loại job. Kiểm tra chờ kết nối DB, API ngoài và hạn mức. Tách tác vụ chậm, giới hạn đồng thời, tăng worker khi phụ thuộc còn dư tải. Theo dõi thời gian tiêu hết tồn đọng.

**Hỏi tiếp** — Bạn xử lý khác nhau thế nào với lỗi dữ liệu cố định và lỗi mạng thoáng qua?

</details>

<a id="c25"></a>

### C25 · Nhóm sáu người muốn tách hệ thống bán hàng thành tám microservice. Bạn cần bằng chứng gì để đồng ý?

*JD 2, 9, 10, 12*

<details>
<summary>Gợi ý trả lời và câu hỏi đào sâu</summary>

Làm rõ điểm nghẽn về triển khai, tải và quyền sở hữu dữ liệu. Thử tách module trong cùng ứng dụng trước. Chọn một ranh giới ít giao dịch chéo, chẳng hạn thông báo, để thí điểm. So sánh thời gian phát hành, độ trễ, sự cố và chi phí trực vận hành.

**Hỏi tiếp** — Nếu tách tồn kho trước, thao tác hủy đơn phải bù trừ điều gì?

</details>

## Kiểm thử, triển khai và sự cố

<a id="c26"></a>

### C26 · Bạn có 30 phút viết test cho luồng đặt hàng có giảm giá và gửi email. Bạn ưu tiên test nào?

*JD 2, 7, 10*

<details>
<summary>Gợi ý trả lời và câu hỏi đào sâu</summary>

Kiểm thử đơn vị cho ngưỡng giảm giá và làm tròn. Dùng DB thật cho ca hết hàng, rollback và gửi trùng. Kiểm tra email được lên lịch sau khi lưu thành công và không gửi khi thất bại. Giả lập dịch vụ ngoài ở ranh giới mạng.

**Hỏi tiếp** — Nếu mọi repository đều được mock, lỗi nào vẫn có thể lọt qua?

</details>

<a id="c27"></a>

### C27 · Bật PHPStan cho dự án cũ sinh 3.000 cảnh báo. Làm sao áp dụng ngay trong CI?

*JD 5, 7, 10*

<details>
<summary>Gợi ý trả lời và câu hỏi đào sâu</summary>

Phân loại lỗi có nguy cơ cao và sửa trước. Chốt baseline cho tồn đọng đã xem xét, chặn lỗi mới và theo dõi số ngoại lệ giảm dần. Cải thiện kiểu trả về ở ranh giới dữ liệu. Bổ sung test cho quy tắc nghiệp vụ mà phân tích tĩnh không chứng minh được.

**Hỏi tiếp** — Làm sao tránh việc tái tạo baseline sau mỗi pull request?

</details>

<a id="c28"></a>

### C28 · Ứng dụng chạy được trong Docker ở máy cá nhân nhưng lỗi trên CI. Bạn kiểm tra và sửa quy trình ra sao?

*JD 1, 5, 15*

<details>
<summary>Gợi ý trả lời và câu hỏi đào sâu</summary>

So sánh PHP, extension, kiến trúc CPU, quyền tệp và cấu hình. Cài dependency theo lockfile, cố định ảnh nền theo phiên bản đã kiểm chứng. Chạy kiểm thử với dịch vụ sẵn sàng rồi kiểm tra khởi động trên ảnh phát hành. Triển khai cùng ảnh đã kiểm tra.

**Hỏi tiếp** — Nếu CI có dependency phục vụ test còn production không có, lỗi nào có thể bị che?

</details>

<a id="c29"></a>

### C29 · Sau triển khai, Nginx trả 502 ngắt quãng. Bạn có mười phút đầu để làm gì?

*JD 1, 4, 8, 12*

<details>
<summary>Gợi ý trả lời và câu hỏi đào sâu</summary>

Đánh giá tỷ lệ lỗi và phạm vi ảnh hưởng, dừng phát hành hoặc quay lui nếu an toàn. Đối chiếu Nginx error log với PHP-FPM, socket, tiến trình bị hệ điều hành dừng vì thiếu bộ nhớ và lần khởi động lại. Kiểm tra p95 và tỷ lệ lỗi sau can thiệp.

**Hỏi tiếp** — Vì sao tăng số worker PHP-FPM có thể khiến sự cố nặng hơn?

</details>

<a id="c30"></a>

### C30 · Thiết kế triển khai PHP trên AWS sao cho mất một máy vẫn nhận đơn được. Bạn vẽ những thành phần nào?

*JD 7, 10, 12, 18*

<details>
<summary>Gợi ý trả lời và câu hỏi đào sâu</summary>

Phân phối tải qua nhiều instance ở các vùng sẵn sàng khác nhau, tách session và tệp khỏi máy ứng dụng. Chọn DB có chuyển đổi dự phòng, lưu tệp ở S3, xử lý nền qua hàng đợi. Xác định thời gian phục hồi và lượng dữ liệu chấp nhận mất. Diễn tập ngắt một instance khi có tải.

**Hỏi tiếp** — Nếu DB chuyển vai trò đúng lúc commit, ứng dụng xác định kết quả giao dịch ra sao?

</details>

<a id="c31"></a>

### C31 · Sau deploy, web chạy mã mới nhưng worker cũ không đọc được payload mới. Bạn khắc phục và ngăn tái diễn thế nào?

*JD 2, 7, 10, 15*

<details>
<summary>Gợi ý trả lời và câu hỏi đào sâu</summary>

Tạm dừng phát payload không tương thích, giữ lại job lỗi. Triển khai consumer đọc được cả hai định dạng, thay worker có kiểm soát rồi mới đổi producer. Phát lại có khử trùng. Theo dõi phiên bản worker và chỉ bỏ định dạng cũ sau khi hết cả job trì hoãn.

**Hỏi tiếp** — Nếu phải rollback producer nhưng consumer đã nâng cấp thì ma trận tương thích cần những ca nào?

</details>

## Nhánh chuyên môn theo vị trí

<a id="c32"></a>

### C32 · Một plugin WordPress cần đồng bộ 100.000 sản phẩm từ đối tác. Bạn chọn điểm mở rộng và cách chạy thế nào?

*JD 6, 8, 11, 15*

<details>
<summary>Gợi ý trả lời và câu hỏi đào sâu</summary>

Đóng gói trong plugin riêng, dùng hook và API công khai. Nhận yêu cầu rồi xử lý theo lô ở nền, lưu checkpoint và ánh xạ ID ngoài với ID nội bộ. Dùng thao tác cập nhật có thể chạy lại, ghi lỗi từng mục và đối soát số lượng.

**Hỏi tiếp** — Nếu website rất ít lượt truy cập thì bạn bảo đảm lịch chạy bằng cách nào?

</details>

<a id="c33"></a>

### C33 · Trang CMS đa ngôn ngữ trả nhầm bản dịch sau khi bật cache. Bạn khoanh vùng thế nào?

*JD 5, 8, 15*

<details>
<summary>Gợi ý trả lời và câu hỏi đào sâu</summary>

Tái hiện cùng URL với hai ngôn ngữ, so sánh lần đọc nóng và nguội ở CDN, ứng dụng và CMS. Xác định ngôn ngữ bằng URL hoặc ngữ cảnh rõ ràng, đưa tiêu chí này vào khóa cache ở từng tầng. Xóa đúng biến thể khi nội dung đổi.

**Hỏi tiếp** — Nếu nội dung còn phụ thuộc quyền xem, bạn cho phép cache chung phần nào?

</details>

<a id="c34"></a>

### C34 · Ô tìm kiếm Vue hoặc Angular đôi lúc hiện kết quả của từ khóa trước. Bạn sửa từ trình duyệt đến API thế nào?

*JD 1, 9, 13, 20*

<details>
<summary>Gợi ý trả lời và câu hỏi đào sâu</summary>

Mô phỏng hai phản hồi về ngược thứ tự. Giảm số yêu cầu khi đang gõ, hủy yêu cầu cũ nếu có thể và chỉ nhận kết quả của lần tìm mới nhất. Tách khóa cache theo bộ lọc, đặt lại phân trang và kiểm thử với độ trễ đảo chiều.

**Hỏi tiếp** — Vì sao debounce không đủ để bảo đảm kết quả đúng?

</details>

<a id="c35"></a>

### C35 · Trang Next.js cần SEO tốt nhưng trạng thái đã lưu tin phụ thuộc từng người. Bạn chia dữ liệu thế nào?

*JD 14, 20*

<details>
<summary>Gợi ý trả lời và câu hỏi đào sâu</summary>

Render phần mô tả công khai ở máy chủ với chính sách làm mới rõ ràng. Lấy trạng thái riêng bằng request có xác thực và tránh lưu vào cache dùng chung. Tách kiểu dữ liệu công khai và cá nhân, kiểm tra bằng hai tài khoản trên cùng URL.

**Hỏi tiếp** — Khi giá vừa đổi, làm sao tránh hiển thị hai mức giá giữa HTML và lúc trình duyệt tải xong?

</details>

## Dẫn dắt kỹ thuật và giao tiếp

<a id="c36"></a>

### C36 · Junior gửi PR 900 dòng vừa đổi kiến trúc vừa sửa lỗi thanh toán gấp. Bạn review và hướng dẫn thế nào?

*JD 3, 7, 19*

<details>
<summary>Gợi ý trả lời và câu hỏi đào sâu</summary>

Tách bản vá nhỏ kèm test tái hiện và tiêu chí phát hành. Phân biệt nhận xét chặn merge với góp ý có thể xử lý sau. Cùng tác giả chia refactor thành các bước giữ nguyên hành vi. Hẹn đánh giá lại bằng một PR tiếp theo do bạn ấy tự thực hiện.

**Hỏi tiếp** — Nếu chỉ còn một giờ trước hạn phát hành, ai quyết định nhận rủi ro và cần thông tin gì?

</details>

<a id="c37"></a>

### C37 · PM cần báo giá tích hợp API trong hôm nay nhưng đối tác chưa có sandbox. Bạn đưa ước lượng gì?

*JD 1, 4, 16, 19*

<details>
<summary>Gợi ý trả lời và câu hỏi đào sâu</summary>

Tách phần đã rõ khỏi rủi ro về xác thực, giới hạn gọi và xử lý lỗi. Đưa khoảng ước lượng kèm giả định, dành thời gian kiểm chứng hợp đồng bằng mẫu dữ liệu và đặt mốc ước lượng lại. Vẽ sequence diagram gồm cả timeout và retry.

**Hỏi tiếp** — Nếu ngày phát hành cố định, bạn đề nghị giảm phạm vi nào trước?

</details>

<a id="c38"></a>

### C38 · AI đề xuất thay vòng lặp lưu từng model bằng một lệnh cập nhật hàng loạt. Bạn quyết định merge thế nào?

*JD 7, 13, 14, 19, 20*

<details>
<summary>Gợi ý trả lời và câu hỏi đào sâu</summary>

Kiểm tra sự khác biệt về model events, casts, timestamp, phạm vi tenant và audit log. Tạo test so sánh dữ liệu lẫn tác dụng phụ trên cùng đầu vào, đo hiệu năng và thời gian giữ khóa. Chỉ dùng dữ liệu, mã nguồn và công cụ được dự án cho phép.

**Hỏi tiếp** — Nếu nhanh hơn 20 lần nhưng thiếu lịch sử thay đổi, bạn thiết kế lại ra sao?

</details>

<a id="c39"></a>

### C39 · In English, explain a production incident to a client while the root cause is still unknown.

*JD 7, 10, 11, 18*

<details>
<summary>Gợi ý trả lời và câu hỏi đào sâu</summary>

Nêu tác động đã xác nhận, hành động giảm thiểu, điều chưa biết và giờ cập nhật tiếp theo. Ví dụ giả định “Some orders are taking longer to confirm. We have paused the rollout and are checking payment records. We have not confirmed the cause yet. We will update you by 10:30 UTC.”

**Hỏi tiếp** — The client asks whether any payments were duplicated. What can you safely say before reconciliation finishes?

</details>

<a id="c40"></a>

### C40 · Kể về một quyết định kỹ thuật của chính bạn mà sau đó bạn phải đảo ngược. Điều gì khiến bạn đổi ý?

*JD 3, 10, 12, 19*

<details>
<summary>Gợi ý trả lời và câu hỏi đào sâu</summary>

Dùng một trải nghiệm thật. Nêu mục tiêu, phương án đã loại, bằng chứng lúc quyết định và tín hiệu mới khiến bạn đổi hướng. Phân biệt việc cá nhân làm với đóng góp của nhóm. Nêu kết quả đo được hoặc nói rõ giới hạn dữ liệu, rồi giải thích thay đổi trong quy trình.

**Hỏi tiếp** — Nếu quay lại với đúng thông tin lúc đầu, bạn vẫn đưa ra quyết định ấy chứ?

</details>

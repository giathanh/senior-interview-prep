# Tài liệu ôn Backend và Frontend cho Senior

Dành cho vị trí Senior PHP và Vue thiên về backend. Đọc **bản tổng quan** trước để có khung, rồi vào từng chương. Các mảng lớn (PHP, Laravel, MySQL, JavaScript, Vue) đi từ nền tảng tới chuyên sâu qua nhiều chương.

| | Backend | Frontend |
|---|---|---|
| Tổng quan | [backend.md](backend.md) | [frontend.md](frontend.md) |
| Chương | 1–21 | 22–32 |

**Bắt buộc:** hỏi ở hầu hết buổi phỏng vấn vị trí này. **Nên vững:** hay được hỏi thêm. **Tùy JD:** đọc khi tin tuyển dụng có nhắc.

## Backend

| # | Chương | Nội dung chính | Mức |
|---|---|---|---|
| | **PHP** | | |
| 1 | [Cú pháp và kiểu dữ liệu](01-php-1-cu-phap.md) | Kiểu, so sánh, mảng, chuỗi, hàm | Bắt buộc |
| 2 | [Hướng đối tượng](02-php-2-oop.md) | Class, interface, trait, enum, readonly | Bắt buộc |
| 3 | [Lỗi, file, dòng lệnh, gọi mạng](03-php-3-loi-va-io.md) | Exception, stream, JSON, cURL song song, CLI | Bắt buộc |
| 4 | [Web và PDO](04-php-4-web-va-pdo.md) | Session, cookie, upload, PDO, mật khẩu | Bắt buộc |
| 5 | [Tính năng theo phiên bản](05-php-5-phien-ban.md) | PHP 7.4 tới 8.6, nâng cấp | Nên vững |
| 6 | [Bên trong PHP và production](06-php-6-ben-trong.md) | OPcache, bộ nhớ, FPM, Composer | Bắt buộc |
| 7 | [Bài luyện](07-php-7-bai-luyen.md) | Đoán kết quả, tìm lỗi, viết tay | Nên vững |
| 8 | [Kiến trúc mã](08-kien-truc-ma.md) | Coupling, pattern, hexagonal, DDD, CQRS, refactor | Bắt buộc |
| | **Laravel** | | |
| 9 | [Route, validation, phân quyền](09-laravel-1-http.md) | Route, Form Request, Sanctum, policy | Bắt buộc |
| 10 | [Eloquent và migration](10-laravel-2-eloquent.md) | Quan hệ, N+1, ghi an toàn, dữ liệu lớn | Bắt buộc |
| 11 | [Queue, cache, test, triển khai](11-laravel-3-queue-van-hanh.md) | Job, event, scheduler, HTTP client, deploy | Bắt buộc |
| 12 | [Chuyên sâu, kèm CakePHP](12-laravel-4-chuyen-sau.md) | Container, multi-tenancy, Octane, nâng cấp | Nên vững |
| | **MySQL** | | |
| 13 | [SQL thực hành](13-mysql-1-sql.md) | Join, window, CTE, bài kinh điển | Bắt buộc |
| 14 | [Index, thiết kế và NoSQL](14-mysql-2-index-thiet-ke.md) | InnoDB, EXPLAIN, replication, MongoDB | Bắt buộc |
| 15 | [Giao dịch và khóa](15-mysql-3-giao-dich.md) | Thí nghiệm hai phiên: deadlock, gap lock, write skew | Bắt buộc |
| 16 | [Vận hành và sự cố](16-mysql-4-van-hanh.md) | DB chậm, đổi schema, khôi phục | Nên vững |
| | **Chung** | | |
| 17 | [Mạng, HTTP và API](17-api-http.md) | TLS, HTTP/2 và 3, REST, versioning, webhook | Bắt buộc |
| 18 | [Bảo mật](18-bao-mat.md) | Phân quyền, injection, XSS, JWT, OAuth, SSRF | Bắt buộc |
| 19 | [Redis, queue và phân tán](19-redis-queue-phan-tan.md) | Cache, khóa, Kafka, idempotency, saga | Bắt buộc |
| 20 | [Kiểm thử backend](20-kiem-thu.md) | Test double, test đồng thời, phân tích tĩnh | Nên vững |
| 21 | [Node.js và NestJS](21-nodejs.md) | Event loop, stream, tắt êm | Tùy JD |

## Frontend

| # | Chương | Nội dung chính | Mức |
|---|---|---|---|
| 22 | [HTML, CSS và tiếp cận](22-html-css.md) | Cascade, layout, responsive, WCAG | Nên vững |
| | **JavaScript** | | |
| 23 | [Nền tảng](23-js-1-nen-tang.md) | Ép kiểu, closure, `this`, prototype, mảng | Bắt buộc |
| 24 | [Chuyên sâu](24-js-2-chuyen-sau.md) | Event loop, bộ nhớ, module | Bắt buộc |
| 25 | [Bất đồng bộ và bài viết tay](25-js-3-bai-luyen.md) | Debounce, giới hạn song song, retry, LRU | Bắt buộc |
| 26 | [TypeScript](26-typescript.md) | Thu hẹp kiểu, generics, mô hình nghiệp vụ | Nên vững |
| | **Vue** | | |
| 27 | [Component từ đầu](27-vue-1-component.md) | Template, reactivity, watch, slot, composable | Bắt buộc |
| 28 | [Chuyên sâu](28-vue-2-chuyen-sau.md) | Render, reactivity, Pinia, Router, hiệu năng | Bắt buộc |
| 29 | [Form, bảng và màn hình thật](29-vue-3-form-bang.md) | Lỗi 422, lọc trên URL, chống race | Bắt buộc |
| 30 | [Test, Nuxt và nâng cấp](30-vue-4-test-nuxt.md) | Vitest, SSR, chuyển từ Vue 2 | Nên vững |
| 31 | [Trình duyệt và hiệu năng](31-trinh-duyet-hieu-nang.md) | Web Vitals, cache, lưu trữ, bảo mật | Nên vững |
| 32 | [Kiến trúc frontend](32-kien-truc-frontend.md) | State, module, Vite, design system | Nên vững |

## Nếu chỉ còn ít thời gian

| Thời gian | Nên đọc |
|---|---|
| 3 ngày | Hai bản tổng quan, chương 13, 15, 19, và mục hỏi nhanh của chương 10, 11, 27 |
| 1 tuần | Thêm chương 2, 6, 9, 10, 11, 14, 18, 25, 29 |
| 3 tuần trở lên | Đủ theo thứ tự, mỗi ngày một tới hai chương, xen kẽ luyện câu hỏi |

Sau mỗi chương, trả lời thành tiếng các câu ở dòng **Luyện**, rồi giải thích lại một mục bằng tiếng Anh trong 2 phút.

Mức ưu tiên và thời lượng là đánh giá biên soạn theo [tiêu chí của bộ câu hỏi](../muc-uu-tien.md), không phải số liệu thống kê.

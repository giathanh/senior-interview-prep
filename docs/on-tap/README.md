# Tài liệu ôn Backend và Frontend cho Senior

Dành cho vị trí Senior PHP và Vue thiên về backend. Đọc **bản tổng quan** trước để có khung từ cơ bản tới nâng cao, rồi vào từng chương để đào sâu.

| | Backend | Frontend |
|---|---|---|
| Tổng quan | [backend.md](backend.md) | [frontend.md](frontend.md) |
| Chương | 1–9 | 10–15 |

## Mục lục và mức ưu tiên

**Bắt buộc:** hỏi ở hầu hết buổi phỏng vấn vị trí này. **Nên vững:** hay được hỏi thêm. **Tùy JD:** đọc khi tin tuyển dụng có nhắc.

| # | Chương | Nội dung chính | Mức |
|---|---|---|---|
| 1 | [PHP](01-php.md) | OPcache, bộ nhớ, mảng, Unicode, kiểu, ngày giờ, FPM, Composer | Bắt buộc |
| 2 | [Kiến trúc mã](02-kien-truc-ma.md) | Coupling, pattern, hexagonal, DDD, CQRS, refactor | Bắt buộc |
| 3 | [Laravel và CakePHP](03-laravel.md) | Container, Eloquent, queue, multi-tenancy, Octane, nâng cấp | Bắt buộc |
| 4 | [MySQL và NoSQL](04-mysql.md) | InnoDB, index, EXPLAIN, khóa, replication, đổi schema, MongoDB | Bắt buộc |
| 5 | [Mạng, HTTP và API](05-api-http.md) | TLS, HTTP/2 và 3, cache, REST, versioning, realtime, webhook | Bắt buộc |
| 6 | [Bảo mật](06-bao-mat.md) | Phân quyền, injection, XSS, JWT, OAuth, SSRF, secret | Bắt buộc |
| 7 | [Redis, queue và phân tán](07-redis-queue-phan-tan.md) | Cache, khóa, Kafka, idempotency, CAP, saga, chịu lỗi | Bắt buộc |
| 8 | [Kiểm thử backend](08-kiem-thu.md) | Test double, test đồng thời, phân tích tĩnh, test tải, review | Nên vững |
| 9 | [Node.js và NestJS](09-nodejs.md) | Event loop, stream, tắt êm, vòng đời NestJS | Tùy JD |
| 10 | [HTML, CSS và tiếp cận](10-html-css.md) | Cascade, layout, responsive, WCAG, form | Nên vững |
| 11 | [JavaScript](11-javascript.md) | Closure, prototype, bất đồng bộ, live coding | Bắt buộc |
| 12 | [TypeScript](12-typescript.md) | Thu hẹp kiểu, generics, mô hình nghiệp vụ, cấu hình | Nên vững |
| 13 | [Vue 3](13-vue.md) | Render, reactivity, composable, Pinia, Router, hiệu năng | Bắt buộc |
| 14 | [Trình duyệt và hiệu năng](14-trinh-duyet-hieu-nang.md) | Web Vitals, cache, lưu trữ, bảo mật, SSR và Nuxt | Nên vững |
| 15 | [Kiến trúc frontend](15-kien-truc-frontend.md) | State, module, Vite, kiểm thử, design system, React vừa đủ | Nên vững |

## Nếu chỉ còn ít thời gian

| Thời gian | Nên đọc |
|---|---|
| 3 ngày | Hai bản tổng quan, chương 4 và 7, mục "Câu hỏi đào sâu" của chương 1, 3, 13 |
| 1 tuần | Thêm chương 1, 3, 5, 6, 11, 13 |
| 2 tuần trở lên | Đọc đủ theo thứ tự, mỗi ngày một chương, xen kẽ luyện câu hỏi |

Sau mỗi chương, trả lời thành tiếng các câu ở dòng **Luyện**, rồi giải thích lại một mục bằng tiếng Anh trong 2 phút.

Mức ưu tiên và thời lượng là đánh giá biên soạn theo [tiêu chí của bộ câu hỏi](../muc-uu-tien.md), không phải số liệu thống kê.

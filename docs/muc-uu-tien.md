# Thứ tự ôn 208 câu Senior PHP/Laravel và Vue, thiên về backend

Rà soát ngày 14/12/2026, cập nhật ngày 22/12/2026 cho vị trí Senior PHP và Vue thiên về backend: phát triển API Laravel, dùng SQL, tự làm được giao diện Vue và chịu trách nhiệm về chất lượng sau phát hành. Mỗi câu có một mức mặc định. Mở câu trong sổ tay để xem lý do và nguồn ở cuối lời giải.

## Cách quyết định

1. Xác định kỹ năng mà câu hỏi thực sự kiểm tra. Nếu phải dùng một công nghệ ngoài phạm vi trên mới áp dụng được, chọn **P2 · Tùy vị trí**.
2. Với phần còn lại, chọn **P0 · Bắt buộc nắm vững** khi kỹ năng cần cho công việc backend cơ bản, cho một quyết định senior phải tự đảm nhiệm, hoặc để tránh lỗi nghiêm trọng ngay trong luồng thông thường như sai tiền, lộ dữ liệu hay mất khả năng khôi phục. Khi luyện, hãy giải thích cách làm, tình huống sai và cách kiểm chứng.
3. Chọn **P1 · Nên nắm vững** cho phần đào sâu, biến thể triển khai, công cụ và tình huống cần thêm điều kiện như tải lớn hoặc nhiều dịch vụ. Luyện sau phần nền tảng, hoặc đưa lên trước nếu JD yêu cầu.

Ví dụ, 049 kiểm tra bán vượt tồn ngay trong một cơ sở dữ liệu nên thuộc P0. Câu 095 mở rộng sang bù trừ giữa nhiều dịch vụ nên thuộc P1. Câu 038 yêu cầu biết cách CakePHP lưu dữ liệu liên kết nên thuộc P2. Sáu câu Vue cốt lõi (069–073 và 128) thuộc P1 vì vị trí này làm cả Vue, phần Vue còn lại giữ P2. Riêng 078 nằm trong nhóm Vue nhưng kiểm tra trách nhiệm phân quyền của API nên vẫn thuộc P0.

## Căn cứ và giới hạn

Mẫu chọn có chủ đích gồm bốn tin senior cho thị trường Việt Nam và một tin backend bổ sung. Các tin có thể đã đóng. Mỗi tin cho biết phạm vi công việc, không cho biết xác suất gặp một câu cụ thể.

- [JD PREP](https://glints.com/vn/opportunities/jobs/senior-php-developer-laravel/09c84eff-bca9-433b-a7f7-7d141e3e0fdb) nhấn mạnh API, SQL, Redis, SOLID, hiệu năng và kiểm thử.
- [JD Canawan](https://glints.com/vn/opportunities/jobs/senior-php-developer-laravel/9e89a9a4-47e5-4d5f-bd9b-f862de81bb8c) bổ sung tích hợp bên thứ ba, hàng đợi, Docker và review mã.
- [JD GTEMAS](https://www.gtemas.com/vi/careers/senior-php-laravel-developer) nêu cụ thể N+1, EXPLAIN, khóa, retry, kiểm thử và cải tiến ứng dụng cũ.
- [JD WAO](https://vn.linkedin.com/jobs/view/hcm-senior-php-engineer-at-wao-4456628021) bao gồm trách nhiệm vận hành, chuyển đổi cloud và hướng dẫn thành viên. Đây là ví dụ vị trí cần đưa phần hạ tầng lên sớm.
- [JD TopCV](https://www.topcv.vn/brand/topcv/tuyen-dung/backend-developer-php-j1971855.html) bổ sung góc nhìn về JWT, kiến trúc sự kiện và phân mảnh dữ liệu. Tin này yêu cầu từ hai năm kinh nghiệm, được dùng để đối chiếu phạm vi backend.

Đối chiếu dạng câu hỏi với chia sẻ của [ứng viên PHP trên Viblo](https://viblo.asia/p/tong-hop-cac-cau-hoi-phong-van-php-yMnKM6VmZ7P) về session và cookie, [người phỏng vấn senior trên r/PHP](https://www.reddit.com/r/PHP/comments/18mf27u/are_my_interview_questions_too_tough/) về trait và đọc lỗi trong mã, cùng [bộ câu hỏi PHP/Laravel/MySQL](https://github.com/Sabbir-Hossain12/PHP-LARAVEL-Interview-questions), [System Design Primer](https://github.com/donnemartin/system-design-primer) và [Tech Interview Handbook](https://github.com/yangshun/tech-interview-handbook). Các chia sẻ cá nhân và bộ đề cộng đồng chỉ minh họa cách hỏi. Tài liệu kỹ thuật gắn tại từng câu giúp kiểm tra nội dung hoặc phạm vi áp dụng. Mức ưu tiên là đánh giá biên soạn, không có nguồn nào chấm P0–P2 cho bộ 203 câu này.

## Tra cứu theo số câu

| Chủ đề | P0 (60) | P1 (75) | P2 (73) |
|---|---|---|---|
| PHP hiện đại | 001, 002, 003, 005, 007, 009 | 004, 006, 008, 010, 011, 012, 212, 214, 233 | 198, 228 |
| OOP và kiến trúc mã | 013, 014, 015, 017, 167 | 016, 018, 213 | 229 |
| Laravel | 019, 022, 023, 025, 027, 028, 029 | 020, 021, 024, 026, 030, 031, 219, 220 | 178 |
| CakePHP | — | — | 032, 033, 034, 035, 036, 037, 038, 039, 040, 041, 042 |
| SQL và tính nhất quán | 043, 044, 046, 049, 050, 051, 053, 054 | 045, 047, 048, 052, 221, 222, 223, 232 | 183 |
| HTTP, API và bảo mật | 055, 056, 057, 058, 060, 061, 062, 211 | 059, 063, 064, 065, 215, 216, 217, 218 | 199, 227 |
| JavaScript và Vue.js | 078 | 069, 070, 071, 072, 073 | 066, 067, 068, 074, 075, 076, 077, 079, 080 |
| Kiểm thử và chất lượng mã | 081, 082, 087 | 083, 084, 086, 204 | 085 |
| System Design, Redis và queue | 088, 090, 091, 096, 189 | 089, 092, 093, 094, 095, 097, 098, 190, 224, 230, 231 | 185, 225, 226 |
| CI/CD, Docker và DevOps | 103, 104, 105, 107, 108, 109 | 099, 100, 101, 102, 106, 110, 194 | — |
| AWS và hạ tầng | — | 116, 118, 119 | 111, 112, 113, 114, 115, 117, 120, 121 |
| Live coding và bài tập | 126, 127, 129 | 122, 123, 124, 125, 128 | — |
| Kinh nghiệm và dẫn dắt | 130, 132, 133, 134, 135, 202, 203, 206 | 131, 136, 138, 234 | 137, 205 |
| [Node.js và TypeScript](../index.html#s14) | — | — | 139–150, [NestJS 151–158](../index.html#q151) |
| [ReactJS](../index.html#s15) | — | — | 159–166 |
| [16. AI-assisted Development](../index.html#s16) | — | — | 207–210 |

## Câu đã gộp

Rà soát ngày 14/12/2026 tìm thấy 26 tình huống theo JD trùng nội dung với câu cũ. Mỗi tình huống được gộp vào câu cũ, gồm phần kiến thức còn thiếu, câu hỏi đào sâu và nguồn JD. Câu được giữ mang mức cao hơn của hai câu nên 015 và 103 lên P0. Số đã gộp không còn trong danh sách. Tiến độ đã lưu, liên kết `#q174` và file tiến độ xuất trước đây đều chuyển sang câu được giữ. Chế độ 40 tình huống thực tế vẫn đủ 40 câu.

| Câu bỏ → câu giữ | Câu bỏ → câu giữ | Câu bỏ → câu giữ |
|---|---|---|
| 168 → [015](../index.html#q15) hãng vận chuyển | 169 → [012](../index.html#q12) nâng PHP | 170 → [014](../index.html#q14) DI trong Symfony |
| 171 → [008](../index.html#q8) xuất CSV | 172 → [022](../index.html#q22) POST /orders | 173 → [021](../index.html#q21) worker giữ tenant |
| 174 → [023](../index.html#q23) N+1 | 175 → [025](../index.html#q25) mass assignment | 176 → [056](../index.html#q56) Idempotency-Key |
| 177 → [065](../index.html#q65) client mobile cũ | 179 → [043](../index.html#q43) index | 180 → [047](../index.html#q47) phân trang sâu |
| 181 → [049](../index.html#q49) món hàng cuối | 182 → [051](../index.html#q51) deadlock | 184 → [104](../index.html#q104) expand-contract |
| 186 → [092](../index.html#q92) khóa nóng | 187 → [091](../index.html#q91) cache cũ | 188 → [094](../index.html#q94) outbox |
| 191 → [090](../index.html#q90) microservice | 192 → [081](../index.html#q81) chọn loại test | 193 → [086](../index.html#q86) PHPStan |
| 195 → [103](../index.html#q103) 502 | 196 → [111](../index.html#q111) AWS chịu lỗi | 197 → [107](../index.html#q107) worker sau deploy |
| 200 → [071](../index.html#q71) tìm kiếm trả sai thứ tự | 201 → [077](../index.html#q77) SSR và dữ liệu riêng | |

Một số cặp gần nhau nhưng được giữ riêng vì kiểm tra kỹ năng khác. Ví dụ 064 là upload riêng tư nói chung còn 115 là presigned URL trên S3, 116 là cơ chế SQS còn 189 là tác dụng phụ ở đối tác, 132 kể sự cố còn 205 giải thích sự cố bằng tiếng Anh.

## Câu bổ sung 211–229

Các câu mới bù những chủ đề hay gặp nhưng chưa có câu riêng. Phần WordPress, Doctrine và queue dựa trên [khảo sát 20 JD](senior-php-vietnam-2026-12-14.md).

| Mức | Câu |
|---|---|
| P0 | [211](../index.html#q211) lưu mật khẩu và chặn dò mật khẩu |
| P1 | [212](../index.html#q212) tính năng PHP 8.x, [213](../index.html#q213) self và static, [214](../index.html#q214) múi giờ, [215](../index.html#q215) unserialize, [216](../index.html#q216) SSRF, [217](../index.html#q217) ETag và Cache-Control, [218](../index.html#q218) dữ liệu cá nhân trong log, [219](../index.html#q219) cấu trúc Laravel 11+, [220](../index.html#q220) worker rò bộ nhớ, [221](../index.html#q221) transaction lồng nhau, [222](../index.html#q222) giới hạn kết nối DB, [223](../index.html#q223) soft delete và unique, [224](../index.html#q224) chọn hàng đợi |
| P2 | [225](../index.html#q225) tìm kiếm toàn văn, [226](../index.html#q226) thời gian thực, [227](../index.html#q227) bảo mật plugin WordPress, [228](../index.html#q228) hiệu năng WordPress, [229](../index.html#q229) xử lý lô với Doctrine |

## Câu bổ sung 230–234

Năm câu thêm ngày 22/12/2026, đều ở mức P1: [230](../index.html#q230) Redis đầy bộ nhớ và độ bền, [231](../index.html#q231) chọn kiểu dữ liệu Redis, [232](../index.html#q232) khóa chính InnoDB và covering index, [233](../index.html#q233) khóa session, [234](../index.html#q234) kể việc tối ưu hiệu năng bằng tiếng Anh.

## So với 70 câu từng đánh dấu sao

46 câu giữ ở P0, 24 câu chuyển sang P1. Sáu câu thêm vào P0 gồm 003 (phân biệt dữ liệu PATCH), 009 (tái tạo bản build), 078 (phân quyền API), 087 (review và hoàn tác), 105 (khôi phục sau migration) và 108 (quyền triển khai). Liên kết cũ `#priority` mở P0. Mã câu hỏi và tiến độ đã lưu giữ nguyên.

Nếu phỏng vấn thanh toán, luyện thêm 063, 094 và 095 ngay sau 028 và 056. Với dự án WordPress, ôn 198, 227 và 228. Với Symfony, ôn 014 và 229. Nếu kiêm vận hành AWS, đưa 111–120 lên trước phần thuật toán. Với công việc full-stack Vue, ưu tiên thêm 066–080, 085 và 128. Với dự án CakePHP, ôn 032–042 song song với SQL.

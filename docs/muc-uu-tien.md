# Thứ tự ôn 166 câu Senior PHP/Laravel Backend

Rà soát ngày 14/12/2026 cho vị trí phát triển API Laravel, dùng SQL và chịu trách nhiệm về chất lượng sau phát hành. Mỗi câu có một mức mặc định. Mở câu trong sổ tay để xem lý do và nguồn ở cuối lời giải.

## Cách quyết định

1. Xác định kỹ năng mà câu hỏi thực sự kiểm tra. Nếu phải dùng một công nghệ ngoài phạm vi trên mới áp dụng được, chọn **P2 · Tùy vị trí**.
2. Với phần còn lại, chọn **P0 · Bắt buộc nắm vững** khi kỹ năng cần cho công việc backend cơ bản, cho một quyết định senior phải tự đảm nhiệm, hoặc để tránh lỗi nghiêm trọng ngay trong luồng thông thường như sai tiền, lộ dữ liệu hay mất khả năng khôi phục. Khi luyện, hãy giải thích cách làm, tình huống sai và cách kiểm chứng.
3. Chọn **P1 · Nên nắm vững** cho phần đào sâu, biến thể triển khai, công cụ và tình huống cần thêm điều kiện như tải lớn hoặc nhiều dịch vụ. Luyện sau phần nền tảng, hoặc đưa lên trước nếu JD yêu cầu.

Ví dụ, 049 kiểm tra bán vượt tồn ngay trong một cơ sở dữ liệu nên thuộc P0. Câu 095 mở rộng sang bù trừ giữa nhiều dịch vụ nên thuộc P1. Câu 038 yêu cầu biết cách CakePHP lưu dữ liệu liên kết nên thuộc P2. Riêng 078 nằm trong nhóm Vue nhưng kiểm tra trách nhiệm phân quyền của API nên vẫn thuộc P0.

## Căn cứ và giới hạn

Mẫu chọn có chủ đích gồm bốn tin senior cho thị trường Việt Nam và một tin backend bổ sung. Các tin có thể đã đóng. Mỗi tin cho biết phạm vi công việc, không cho biết xác suất gặp một câu cụ thể.

- [JD PREP](https://glints.com/vn/opportunities/jobs/senior-php-developer-laravel/09c84eff-bca9-433b-a7f7-7d141e3e0fdb) nhấn mạnh API, SQL, Redis, SOLID, hiệu năng và kiểm thử.
- [JD Canawan](https://glints.com/vn/opportunities/jobs/senior-php-developer-laravel/9e89a9a4-47e5-4d5f-bd9b-f862de81bb8c) bổ sung tích hợp bên thứ ba, hàng đợi, Docker và review mã.
- [JD GTEMAS](https://www.gtemas.com/vi/careers/senior-php-laravel-developer) nêu cụ thể N+1, EXPLAIN, khóa, retry, kiểm thử và cải tiến ứng dụng cũ.
- [JD WAO](https://vn.linkedin.com/jobs/view/hcm-senior-php-engineer-at-wao-4456628021) bao gồm trách nhiệm vận hành, chuyển đổi cloud và hướng dẫn thành viên. Đây là ví dụ vị trí cần đưa phần hạ tầng lên sớm.
- [JD TopCV](https://www.topcv.vn/brand/topcv/tuyen-dung/backend-developer-php-j1971855.html) bổ sung góc nhìn về JWT, kiến trúc sự kiện và phân mảnh dữ liệu. Tin này yêu cầu từ hai năm kinh nghiệm, được dùng để đối chiếu phạm vi backend.

Đối chiếu dạng câu hỏi với chia sẻ của [ứng viên PHP trên Viblo](https://viblo.asia/p/tong-hop-cac-cau-hoi-phong-van-php-yMnKM6VmZ7P) về session và cookie, [người phỏng vấn senior trên r/PHP](https://www.reddit.com/r/PHP/comments/18mf27u/are_my_interview_questions_too_tough/) về trait và đọc lỗi trong mã, cùng [bộ câu hỏi PHP/Laravel/MySQL](https://github.com/Sabbir-Hossain12/PHP-LARAVEL-Interview-questions), [System Design Primer](https://github.com/donnemartin/system-design-primer) và [Tech Interview Handbook](https://github.com/yangshun/tech-interview-handbook). Các chia sẻ cá nhân và bộ đề cộng đồng chỉ minh họa cách hỏi. Tài liệu kỹ thuật gắn tại từng câu giúp kiểm tra nội dung hoặc phạm vi áp dụng. Mức ưu tiên là đánh giá biên soạn, không có nguồn nào chấm P0–P2 cho bộ 166 câu này.

## Tra cứu theo số câu

| Chủ đề | P0 (52) | P1 (50) | P2 (64) |
|---|---|---|---|
| PHP hiện đại | 001, 002, 003, 005, 007, 009 | 004, 006, 008, 010, 011, 012 | — |
| OOP và kiến trúc mã | 013, 014, 017 | 015, 016, 018 | — |
| Laravel | 019, 022, 023, 025, 027, 028, 029 | 020, 021, 024, 026, 030, 031 | — |
| CakePHP | — | — | 032, 033, 034, 035, 036, 037, 038, 039, 040, 041, 042 |
| SQL và tính nhất quán | 043, 044, 046, 049, 050, 051, 053, 054 | 045, 047, 048, 052 | — |
| HTTP, API và bảo mật | 055, 056, 057, 058, 060, 061, 062 | 059, 063, 064, 065 | — |
| JavaScript và Vue.js | 078 | — | 066, 067, 068, 069, 070, 071, 072, 073, 074, 075, 076, 077, 079, 080 |
| Kiểm thử và chất lượng mã | 081, 082, 087 | 083, 084, 086 | 085 |
| System Design, Redis và queue | 088, 090, 091, 096 | 089, 092, 093, 094, 095, 097, 098 | — |
| CI/CD, Docker và DevOps | 104, 105, 107, 108, 109 | 099, 100, 101, 102, 103, 106, 110 | — |
| AWS và hạ tầng | — | 116, 118, 119 | 111, 112, 113, 114, 115, 117, 120, 121 |
| Live coding và bài tập | 126, 127, 129 | 122, 123, 124, 125 | 128 |
| Kinh nghiệm và dẫn dắt | 130, 132, 133, 134, 135 | 131, 136, 138 | 137 |
| [Node.js và TypeScript](../index.html#s14) | — | — | 139–150, [NestJS 151–158](../index.html#q151) |
| [ReactJS](../index.html#s15) | — | — | 159–166 |

## So với 70 câu từng đánh dấu sao

46 câu giữ ở P0, 24 câu chuyển sang P1. Sáu câu thêm vào P0 gồm 003 (phân biệt dữ liệu PATCH), 009 (tái tạo bản build), 078 (phân quyền API), 087 (review và hoàn tác), 105 (khôi phục sau migration) và 108 (quyền triển khai). Liên kết cũ `#priority` mở P0. Mã câu hỏi và tiến độ đã lưu giữ nguyên.

Nếu phỏng vấn thanh toán, luyện thêm 063, 094 và 095 ngay sau 028 và 056. Nếu kiêm vận hành AWS, đưa 111–120 lên trước phần thuật toán. Với công việc full-stack Vue, ưu tiên thêm 066–080, 085 và 128. Với dự án CakePHP, ôn 032–042 song song với SQL.

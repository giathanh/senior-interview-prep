# Lộ trình ôn phỏng vấn Senior

Mở [**index.html**](index.html) bằng trình duyệt. Trên macOS, có thể chạy `open index.html` trong thư mục dự án. Không cần cài thư viện hay chạy server, nhưng cần giữ `index.html` cùng thư mục [`assets/`](assets/) vì giao diện và mã chạy nằm ở đó.

**[40 tình huống thực tế](index.html#jd0)** trong PHP & Web có gợi ý và câu hỏi đào sâu. Lọc theo công nghệ, mức độ ưu tiên hoặc tiến độ để luyện và làm trắc nghiệm. Ba đề phỏng vấn thử kéo dài 45 phút mỗi đề gồm [SQL và giao dịch](index.html#jd8), [Laravel và API](index.html#jd9) và [Kiến trúc và vận hành](index.html#jd10). [Bản Markdown](docs/phong-van-senior-php-20-jd.md) · [Nguồn khảo sát](docs/senior-php-vietnam-2026-12-14.md).

Ôn Senior PHP/Laravel và Vue, thiên về backend, theo ba mức [P0 · Bắt buộc nắm vững (60)](index.html#p0), [P1 · Nên nắm vững (75)](index.html#p1) và [P2 · Tùy vị trí (73)](index.html#p2). Xem [tiêu chí, nguồn và bảng tra cứu 208 câu](docs/muc-uu-tien.md). Chọn **Chưa học** hoặc **Cần ôn lại** rồi bấm **Luyện từng câu**. Tiến độ dùng chung với bộ 208 câu.

**[Tài liệu ôn Backend và Frontend](docs/on-tap/README.md)** gồm hai bản tổng quan đi từ cơ bản tới nâng cao ([Backend](docs/on-tap/backend.md), [Frontend](docs/on-tap/frontend.md)) và 32 chương từ nền tảng tới mức senior, có ví dụ và dẫn tới câu hỏi tương ứng trong sổ tay. Nên đọc trước khi luyện câu hỏi. Trong trang, mở tab [Tài liệu](index.html#on-tap) để đọc cùng chỗ với bộ câu hỏi. Bấm số câu ở dòng **Luyện** để sang câu hỏi, bấm **Đọc trong tài liệu** dưới lời giải để quay lại chương. Dấu **Đã đọc xong** lưu riêng, không đổi tiến độ câu hỏi.

1. [PHP & Web](index.html#s1) gồm 208 câu trong 16 chủ đề. [16. AI-assisted Development](index.html#s16) gồm câu 207–210. Trong 40 tình huống theo JD, 26 tình huống trùng nội dung đã được gộp vào câu cũ và 14 tình huống còn lại mang số từ 167 đến 206. Câu 211–229 bổ sung bảo mật, cơ sở dữ liệu, queue, Laravel 11+, WordPress và Doctrine. Câu 230–234 bổ sung Redis, khóa chính InnoDB, session và trả lời bằng tiếng Anh. Số câu không đổi khi gộp, nên số đã gộp không còn trong danh sách nhưng tiến độ và liên kết cũ chuyển sang câu được giữ. [Xem danh sách gộp](docs/muc-uu-tien.md#câu-đã-gộp). Phần [Node.js và TypeScript](index.html#s14) có thêm 8 câu [NestJS](index.html#q151) từ 151 đến 158. [ReactJS](index.html#s15) gồm câu 159–166. Chọn **Tất cả chủ đề** để tìm trên toàn bộ ngân hàng câu hỏi. Nút **?** mở kế hoạch 14 ngày và công cụ chuyển tiến độ.
2. [System Design](index.html#system-design) gồm 38 mục trong 6 tuần. Mở từng câu để xem gợi ý, câu hỏi tiếp theo và ví dụ liên quan.
3. [Claude Developer](index.html#claude-dev) giữ lại lộ trình chuẩn bị và 4 tuần học.
4. [CI/CD](index.html#ci-cd) gồm 20 bài trong 5 tuần. Thực hành với PHP 8.3 và Laravel 12, từ tích hợp liên tục đến viết workflow GitHub Actions, quản lý bản dựng, triển khai an toàn và xử lý sự cố. Mã mẫu nằm trong [assets/ci-cd.js](assets/ci-cd.js).
5. [Mobile](index.html#mobile) gồm 32 câu phỏng vấn trong 8 tuần. Mỗi tuần có 4 câu kèm lời giải, tài liệu tham khảo và trắc nghiệm. Mở **Hỏi thêm** để xem gợi ý sau khi tự trả lời. Các câu được chuyển tuần vẫn giữ tiến độ đã học.

   | Tuần | Nội dung | Tuần | Nội dung |
   |---|---|---|---|
   | [1](index.html#mb1) | Flutter và vòng đời widget | [5](index.html#mb5) | Android, iOS và tích hợp Flutter |
   | [2](index.html#mb2) | Dart và xử lý bất đồng bộ | [6](index.html#mb6) | Dữ liệu ngoại tuyến và đồng bộ |
   | [3](index.html#mb3) | Kiến trúc và quản lý trạng thái | [7](index.html#mb7) | Hiệu năng, bộ nhớ và kiểm thử |
   | [4](index.html#mb4) | Mạng, xác thực và bảo mật | [8](index.html#mb8) | CI/CD, phát hành và sự cố thực tế |

**Trắc nghiệm** có 317 câu. Mỗi câu hỏi hoặc bài học trong danh sách có một câu trắc nghiệm tương ứng, gồm 208 câu PHP & Web, 38 câu System Design, 19 câu Claude Developer, 20 câu CI/CD và 32 câu Mobile. Chọn **Bắt đầu**, chọn một đáp án A–D rồi bấm **Câu tiếp**. Bạn có thể quay lại sửa trước khi bấm **Xem kết quả**. Mỗi câu sai đều có đáp án bạn chọn, đáp án đúng và lời giải. Có thể luyện riêng các câu sai hoặc làm lại toàn bộ. Nút **Xem lại** ở câu sai mở bài gốc. Ngoài chế độ luyện theo JD, bài trắc nghiệm bao quát cả mục đang chọn, độc lập với bộ lọc. Ở **Tất cả chủ đề**, bài tổng hợp gồm đủ 208 câu PHP & Web.

Đóng hộp thoại vẫn giữ lượt làm bài cho đến khi bạn chuyển mục hoặc tải lại trang. Điểm trắc nghiệm độc lập với tiến độ tự đánh dấu.

Tiến độ lưu trong trình duyệt theo địa chỉ truy cập. Nếu đã học bằng file PHP cũ và chưa thấy dấu tích, mở [file cũ](on-phong-van-senior-php.html), bấm **Xuất tiến độ PHP**, sau đó vào **? → Nhập tiến độ PHP** ở trang chính. Dữ liệu nhập chỉ điền vào câu chưa học.

Mỗi lần push lên `main`, [GitHub Actions](.github/workflows/pages.yml) tự cập nhật `?v=` theo nội dung từng file CSS và JS trong bản xuất bản lên GitHub Pages. Bạn chỉ cần commit các file đã sửa. Workflow giữ nguyên mã nguồn trong Git. Để xem trước các version mới ở máy cá nhân, chạy `python3 scripts/version-assets.py`.

## Nội dung

| File | Nội dung |
|---|---|
| [`index.html`](index.html) | Bản chính dùng để học và cập nhật nội dung (câu hỏi, lời giải, ví dụ). |
| [`scripts/build-jd.js`](scripts/build-jd.js) | Chạy `node scripts/build-jd.js` sau khi sửa nội dung 40 câu trong Markdown. Kiểm tra bằng `node scripts/build-jd.js --check`. Giữ nguyên mã câu khi sắp xếp lại. |
| [`assets/mobile.js`](assets/mobile.js) | Câu hỏi, lời giải, ví dụ và gợi ý đào sâu của lộ trình Mobile. Giữ nguyên mã câu khi chuyển tuần vì tiến độ học và trắc nghiệm dùng chung mã này. |
| [`assets/quiz-data.js`](assets/quiz-data.js) | 317 câu trắc nghiệm và lời giải theo mã câu gốc. Chạy `node scripts/check-quiz.js` sau khi sửa để kiểm tra độ phủ và cấu trúc. |
| [`assets/app.css`](assets/app.css) | Toàn bộ giao diện: theme sáng/tối, hiệu ứng kính và dải màu khi hover. |
| [`assets/app.js`](assets/app.js) | Mã chạy trang: lọc, tìm kiếm, luyện từng câu, lưu và chuyển tiến độ. |
| [`assets/prism.js`](assets/prism.js), [`assets/highlight.js`](assets/highlight.js) | PrismJS 1.30.0 (MIT, đóng gói sẵn để dùng offline) và đoạn tô màu mã, đánh số dòng trong ví dụ. |
| [`docs/on-tap/`](docs/on-tap/README.md) | Tài liệu ôn Backend (chương 1–21) và Frontend (chương 22–32), kèm hai bản tổng quan và thứ tự ưu tiên. Sửa nội dung ở đây. |
| [`scripts/build-docs.js`](scripts/build-docs.js) | Chạy `node scripts/build-docs.js` sau khi sửa `docs/on-tap/` để cập nhật `assets/on-tap.js`, file mà trang dùng để hiện các chương. Script báo lỗi nếu liên kết, đề mục hoặc mã câu không tồn tại. Kiểm tra bằng `node scripts/build-docs.js --check`. |
| [`assets/docs.js`](assets/docs.js) | Mã của tab Tài liệu: hiện chương, đánh dấu đã đọc, liên kết với câu hỏi. |
| [Biên bản rà soát](docs/ra-soat-phong-van.md) | Các điểm đã chỉnh, phạm vi kiểm thử và gợi ý cho vòng đánh giá tiếp theo. |
| [`docs/claude-dev-tuan-1.md`](docs/claude-dev-tuan-1.md) | Tóm tắt chi tiết tuần 1 lộ trình Claude Developer, kèm code mẫu chatbot có streaming |
| [`docs/claude-dev-tuan-2.md`](docs/claude-dev-tuan-2.md) | Tóm tắt chi tiết tuần 2: tool use, structured outputs, prompt engineering, kèm code mẫu app có 2 tool |
| [`docs/claude-dev-tuan-3.md`](docs/claude-dev-tuan-3.md) | Tóm tắt chi tiết tuần 3: các mẫu agent, MCP cơ bản và nâng cao, subagents, skills, kèm code MCP server và agent |
| [`bai-hoc/`](bai-hoc/PLAN.md) | Kế hoạch soạn 149 bài học tiếng Việt theo từng bài gốc trên Claude Academy, chia theo 4 tuần (đang thực hiện) |
| [`docs/claude-dev-tuan-4.md`](docs/claude-dev-tuan-4.md) | Tóm tắt chi tiết tuần 4: Claude Code, bảo mật, evals, chiến lược thi, kèm code eval chọn model |

Bản checklist cũ trên Claude (lưu tiến độ theo tài khoản): https://claude.ai/artifact/K2QyQRQqtzm57zTreb6be8

## System Design trong 6 tuần

Giả định học 1–1,5 giờ vào ngày thường và 3–4 giờ vào cuối tuần. Với mỗi đề, tự vẽ và trình bày trong 45 phút trước, sau đó mới đọc lời giải.

| Tuần | Chủ đề | Học gì | Đề luyện |
|---|---|---|---|
| 1 | Khung trả lời và kiến thức nền | Khung trả lời của Hello Interview, ước lượng nhanh (QPS, dung lượng, băng thông), DNS, load balancer, CDN, thiết kế API | URL Shortener, Pastebin |
| 2 | Lưu trữ dữ liệu | SQL hay NoSQL, index, replication, sharding, consistent hashing, CAP/PACELC, các chiến lược cache. Đọc DDIA chương 2, 3, 5, 6 | Ticketmaster |
| 3 | Xử lý bất đồng bộ và phân tán | Message queue và Kafka, idempotency, rate limiting, distributed lock, saga và 2PC. Đọc DDIA chương 7, 9, 11 | Rate Limiter, Notification System |
| 4 | Các đề kinh điển | Fan-out, WebSocket, geo index, chia nhỏ file, streaming video | News Feed, WhatsApp, Uber, Dropbox, YouTube |
| 5 | Các phần đi sâu cho cấp senior | SLO, retry, circuit breaker, backpressure, observability, multi-region, bảo mật, chi phí | Ad Click Aggregator, Job Scheduler, Payment System |
| 6 | Phỏng vấn thử | 4 buổi có bấm giờ, ôn điểm yếu, chuẩn bị 2–3 câu chuyện về hệ thống từng thiết kế | Đề ngẫu nhiên |

**Những điều giúp bạn đạt cấp senior:**
- Tự dẫn dắt buổi phỏng vấn.
- Ước lượng bằng con số cụ thể và dùng chúng để giải thích lựa chọn.
- Chủ động chỉ ra điểm nghẽn và điểm có thể làm sập toàn hệ thống.
- Nói rõ mình đánh đổi điều gì.
- Nhắc đến phần vận hành.

**Tài liệu miễn phí:**
- [Hello Interview](https://www.hellointerview.com)
- [System Design Primer](https://github.com/donnemartin/system-design-primer)
- [System Design 101](https://github.com/ByteByteGoHq/system-design-101)
- [Khoá System Design của Karan Pratap Singh](https://github.com/karanpratapsingh/system-design)
- Sách *Designing Data-Intensive Applications*
- Engineering blog của Uber, Netflix, Discord, Stripe

## Claude Developer trong 4 tuần

**Trước khi đăng ký**, kiểm tra điều kiện dự thi và đề cương với đơn vị tổ chức.

**Tỷ trọng điểm** (theo [hướng dẫn thi chính thức CCDV-F v1.1](https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf), hiệu lực từ 7/12/2026):

| Phần thi | Tỷ trọng |
|---|---|
| Applications & Integration | 20% |
| Agents & Workflows | 17% |
| Prompt & Context Engineering | 15% |
| Model Selection & Optimization | 12% |
| Eval, Testing & Debugging | 10% |
| Tools & MCP | 10% |
| Claude Code | 8% |
| Security & Safety | 8% |

Bài thi có 70 câu (10 câu thử nghiệm không tính điểm) trong 120 phút, cần đạt 720/1000 điểm, lệ phí $125, chứng chỉ có hiệu lực 12 tháng. Kỳ thi dành cho thành viên Claude Partner Network. Trước ngày 7/12/2026, đề có 53 câu với tỷ trọng khác.

| Tuần | Khoá học trên [Claude Academy](https://academy.claude.com/courses) | Tự làm |
|---|---|---|
| 1 | Claude Platform 101, Building with the Claude API | Chatbot có streaming. Thử nhiều model, đếm token, dùng prompt caching và Batch API |
| 2 | Tool use with the Messages API, phần prompt engineering trong tài liệu chính thức | App có 2–3 tool, có structured output và xử lý lỗi |
| 3 | Introduction to MCP, MCP: Advanced topics, Introduction to subagents, Introduction to agent skills, bài *Building effective agents* | Một MCP server và một agent dùng server đó |
| 4 | Claude Code 101 hoặc Claude Code in Action, Introduction to evals | Ôn bảo mật, làm đề thi thử, ôn lại phần còn yếu |

**Tài liệu bổ sung:**
- [Tài liệu chính thức của Anthropic](https://docs.anthropic.com)
- [Building effective agents](https://www.anthropic.com/research/building-effective-agents)
- [Đặc tả MCP](https://modelcontextprotocol.io)
- [AICertGuides](https://aicertguides.com/blog/claude-certified-developer-foundations-exam-guide): đề thi thử, trang cộng đồng không chính thức, có thể vẫn theo đề cương cũ

---

*Phần ghi chú Claude Academy được tổng hợp ngày 27/11/2026. Các bản tóm tắt khoá học dựa trên dàn bài công khai trên Claude Academy và tài liệu API, không phải bản chép lại video bài giảng.*

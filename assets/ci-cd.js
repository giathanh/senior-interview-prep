// Giữ nguyên id khi sửa nội dung để bảo toàn tiến độ đã lưu.
const ciCourse = {
  id: 'ci-cd',
  name: 'CI/CD',
  weeks: [
    {
      id: 'ci1', label: 'Tuần 1', title: 'CI/CD là gì?',
      sub: 'CI giúp phát hiện lỗi khi tích hợp mã. CD giúp đưa bản đã kiểm thử tới người dùng. Trong 5 tuần, bạn sẽ theo dõi một thay đổi từ lúc viết mã đến khi chạy thật.',
      items: [
        {
          id: 'ci1-1', text: 'CI · Vì sao nên tích hợp mã thường xuyên?',
          body: [
            'CI (Continuous Integration) là tích hợp liên tục. Các thành viên thường xuyên gộp những thay đổi nhỏ vào nhánh chung. Mỗi lần tích hợp, hệ thống tự động dựng ứng dụng và chạy kiểm thử để cả nhóm biết sớm khi có lỗi.',
            'An đổi cách tính phí giao hàng. Bình sửa trang thanh toán và vẫn gọi hàm cũ. Hai bộ kiểm thử riêng có thể cùng đạt. Một bài kiểm thử thanh toán chạy trên mã đã gộp sẽ phát hiện hai phần không còn khớp nhau.',
            'Khi nhánh chính bị lỗi, nhóm ưu tiên sửa hoặc hoàn tác thay đổi gây lỗi. Nếu tiếp tục gộp nhiều thay đổi, việc tìm nguyên nhân sẽ khó hơn.'
          ],
          exercise: 'Tự kiểm tra — Nếu mỗi người chạy test hằng ngày nhưng đến cuối tháng mới gộp mã, lỗi giữa hai phần có thể bị bỏ sót bao lâu? Hãy đề xuất cách chia thay đổi để gộp sớm hơn.'
        },
        {
          id: 'ci1-2', text: 'CD · Continuous Delivery và Continuous Deployment khác nhau ở đâu?',
          body: [
            'Continuous Delivery (phân phối liên tục) giữ ứng dụng ở trạng thái có thể phát hành. Hệ thống tự chuẩn bị bản dựng đã kiểm thử. Nhóm có thể quyết định thời điểm đưa bản đó lên production, môi trường phục vụ người dùng thật.',
            'Continuous Deployment (triển khai liên tục) tự đưa mỗi thay đổi đạt các điều kiện kiểm tra lên production. Nhóm cần theo dõi kết quả sau triển khai và có cách khôi phục nhanh.',
            'Một nhóm tự triển khai lên staging (môi trường thử gần giống production), sau đó chờ người trực bấm duyệt để lên production. Đây là Continuous Delivery dù lệnh triển khai sau khi duyệt hoàn toàn tự động.'
          ],
          exercise: 'Thử phân loại — Nếu bỏ bước duyệt và hệ thống tự triển khai sau khi test đạt, nhóm đã chuyển sang hình thức CD nào?',
          source: ['AWS · Continuous Delivery', 'https://aws.amazon.com/devops/continuous-delivery/']
        },
        {
          id: 'ci1-3', text: 'Một thay đổi đi qua pipeline như thế nào?',
          body: [
            'Pipeline là chuỗi công việc tự động có điều kiện. Một commit ghi lại phiên bản mã. Khi bạn mở pull request (PR) để đề nghị gộp mã, hệ thống có thể kiểm tra cú pháp và chạy test. Nhóm cấu hình các kiểm tra bắt buộc để chặn việc gộp khi chúng thất bại.',
            'Sau khi gộp vào nhánh chính, kiểm tra lại mã đã tích hợp, đóng gói thành một tệp hoặc image, rồi triển khai lên staging. Chạy smoke test, tức là thử nhanh các chức năng thiết yếu như tạo đơn hàng thử.',
            'Khi đủ điều kiện, đưa cùng gói đó lên production và theo dõi tỉ lệ thanh toán thành công. Một lệnh triển khai có thể chạy xong trong khi khách vẫn gặp lỗi.'
          ],
          exercise: 'Vẽ lại luồng trên và đánh dấu nơi cần dừng nếu staging tạo đơn thất bại. Giữ lại mã phiên bản và log của lần chạy để điều tra.'
        },
        {
          id: 'ci1-4', text: 'Thực hành · Viết kiểm thử đầu tiên cho phí giao hàng',
          body: [
            'Dùng PHP 8.3 và Composer. Chạy `composer create-project laravel/laravel shipping-demo "^12.0"` rồi `cd shipping-demo`. Các đường dẫn và lệnh dưới đây đều tính từ thư mục gốc của dự án Laravel này.',
            'Tạo thư mục `app/Services` và lưu hai tệp theo tên trên từng khối mã. Lớp ShippingFee tính phí theo đồng. PHPUnit kiểm tra đơn đúng ngưỡng miễn phí và đơn thấp hơn ngưỡng một đồng.'
          ],
          examples: [
            {
              label: 'PHP · app/Services/ShippingFee.php',
              code: String.raw`<?php

namespace App\Services;

final class ShippingFee
{
    public function calculate(int $total): int
    {
        return $total >= 500_000 ? 0 : 30_000;
    }
}`
            },
            {
              label: 'PHP · tests/Unit/ShippingFeeTest.php',
              code: String.raw`<?php

namespace Tests\Unit;

use App\Services\ShippingFee;
use PHPUnit\Framework\TestCase;

final class ShippingFeeTest extends TestCase
{
    public function test_free_at_threshold(): void
    {
        $this->assertSame(0, (new ShippingFee())->calculate(500_000));
    }

    public function test_paid_below_threshold(): void
    {
        $this->assertSame(30_000, (new ShippingFee())->calculate(499_999));
    }
}`
            }
          ],
          exercise: 'Chạy `php artisan test tests/Unit/ShippingFeeTest.php`. Khi cả hai test đạt, đổi `>=` thành `>` rồi chạy lại. Chỉ `test_free_at_threshold` phải thất bại. Lệnh trả mã thoát khác 0 để CI nhận biết lỗi. Khôi phục `>=` trước khi sang tuần 2.',
          source: ['Laravel · Kiểm thử ứng dụng', 'https://laravel.com/docs/12.x/testing']
        }
      ]
    },
    {
      id: 'ci2', label: 'Tuần 2', title: 'Viết pipeline CI',
      sub: 'Đưa hai kiểm thử phí giao hàng lên GitHub Actions và tập đọc log khi một lần chạy thất bại.',
      items: [
        {
          id: 'ci2-1', text: 'Đọc workflow từ sự kiện đến từng lệnh',
          body: [
            'Workflow là quy trình được mô tả bằng YAML trong thư mục .github/workflows. Mục `on` chọn sự kiện khởi chạy, chẳng hạn đẩy mã (push) hoặc mở và cập nhật PR.',
            'Mỗi job là một nhóm công việc chạy trên một máy thực thi (runner). Trong job, các step chạy lần lượt và dùng chung thư mục làm việc. `uses` gọi một action có sẵn, còn `run` chạy lệnh.',
            'Các job độc lập có thể chạy song song trên các máy khác nhau. Khai báo `needs: test` cho job đóng gói để mặc định chỉ chạy sau khi job test thành công. Muốn dùng tệp từ máy khác, cần chuyển tệp giữa hai job.'
          ],
          exercise: 'Phác thảo hai job kiểm tra định dạng và kiểm thử độc lập. Job đóng gói cần chờ cả hai bằng `needs: [lint, test]`.',
          source: ['GitHub · Cấu trúc workflow', 'https://docs.github.com/en/actions/get-started/understand-github-actions']
        },
        {
          id: 'ci2-2', text: 'Thực hành · Tự động chạy test trên mỗi pull request',
          body: [
            'Dùng dự án Laravel tuần 1 trong kho GitHub thử nghiệm đã bật Actions. Lưu workflow vào `.github/workflows/ci.yml`. Dùng cùng phiên bản PHP với máy cá nhân và đưa cả `composer.lock` vào Git để CI cài đúng phiên bản thư viện.',
            'Runner tạo cấu hình riêng từ `.env.example` và sinh khóa tạm cho Laravel. Giữ `.env` ngoài Git. Lệnh `php artisan test` chạy cả bộ kiểm thử, bao gồm các test mẫu của Laravel.'
          ],
          examples: [{
            label: 'YAML · .github/workflows/ci.yml',
            code: `name: Shipping CI
on:
  pull_request:
  push:
    branches: [main]

permissions:
  contents: read

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
        with:
          persist-credentials: false
      - uses: shivammathur/setup-php@v2
        with:
          php-version: '8.3'
          extensions: mbstring, pdo_sqlite
          tools: composer:v2
          coverage: none
      - run: cp .env.example .env
      - run: composer install --prefer-dist --no-interaction --no-progress
      - run: php artisan key:generate
      - name: Run Laravel tests
        run: php artisan test`
          }],
          exercise: 'Đẩy dự án lên main và xem Shipping CI trong thẻ Actions. Tạo nhánh mới, đổi `>=` thành `>` trong ShippingFee rồi mở PR vào main. Trong bước Run Laravel tests, tìm lỗi nhận 30000 thay vì 0. Sửa lại và kiểm tra lần chạy tiếp theo.',
          source: ['GitHub · actions/checkout', 'https://github.com/actions/checkout']
        },
        {
          id: 'ci2-3', text: 'Nên chạy những loại kiểm thử nào?',
          body: [
            'Unit test kiểm tra một đơn vị nhỏ như hàm tính phí. Integration test kiểm tra nhiều phần phối hợp, chẳng hạn tổng tiền lưu trong cơ sở dữ liệu có bao gồm phí giao hàng. End-to-end test mô phỏng người mua đi qua giỏ hàng đến trang xác nhận.',
            'Ưu tiên phản hồi nhanh trên PR. Chạy nhiều test nhỏ cho các trường hợp biên và một số luồng quan trọng xuyên suốt. Với bộ test dài, tách thành các nhóm chạy song song nếu chúng có dữ liệu độc lập.'
          ],
          examples: [
            {
              label: 'PHP · routes/web.php (thêm cuối tệp)',
              code: String.raw`Route::get('/shipping/{total}', function (int $total, \App\Services\ShippingFee $fee) {
    return response()->json([
        'total' => $total + $fee->calculate($total),
    ]);
})->whereNumber('total');`
            },
            {
              label: 'PHP · tests/Feature/ShippingTest.php',
              code: String.raw`<?php

namespace Tests\Feature;

use Tests\TestCase;

final class ShippingTest extends TestCase
{
    public function test_total_includes_shipping(): void
    {
        $this->getJson('/shipping/499999')
            ->assertOk()
            ->assertJsonPath('total', 529_999);
    }
}`
            }
          ],
          source: ['Laravel · Kiểm thử HTTP', 'https://laravel.com/docs/12.x/http-tests'],
          exercise: 'Thêm route vào cuối `routes/web.php` của dự án mẫu và tạo tệp kiểm thử. Chạy `php artisan test`. Thử bỏ phần cộng phí trong route. Hai unit test vẫn đạt nhưng feature test sẽ phát hiện tổng tiền sai. Khôi phục phép cộng rồi chạy lại.'
        },
        {
          id: 'ci2-4', text: 'Gỡ lỗi khi máy cá nhân chạy được nhưng CI thất bại',
          body: [
            'Đọc bước thất bại đầu tiên. Lỗi không tìm thấy lớp gợi ý kiểm tra thư mục chạy, tên tệp và bước lấy mã. Lỗi so sánh giá trị cho biết test đã chạy và cần xem dữ liệu đầu vào.',
            'So sánh phiên bản runtime, múi giờ và thư viện trên hai máy. Thử chạy lại trên bản mã sạch đúng commit. Nếu cùng mã lúc đạt lúc trượt, tìm nguồn bất định như thời gian thực, dữ liệu dùng chung hoặc thứ tự test.',
            'Ví dụ, hai test cùng tạo đơn mã 42 có thể tranh chấp khi chạy song song. Cấp mã riêng cho mỗi test và dọn dữ liệu sau khi chạy.'
          ],
          exercise: 'Đổi tên `app/Services/ShippingFee.php` thành `Fee.php` rồi chạy `php artisan test --filter=ShippingFeeTest`. So sánh lỗi Composer không tìm thấy lớp với lỗi sai phí ở tuần 1 rồi khôi phục tên tệp.'
        }
      ]
    },
    {
      id: 'ci3', label: 'Tuần 3', title: 'Đóng gói và bảo mật',
      sub: 'Theo dõi chính xác phiên bản đang chạy và giới hạn quyền của từng công việc.',
      items: [
        {
          id: 'ci3-1', text: 'Artifact và cache phục vụ mục đích gì?',
          body: [
            'Artifact là đầu ra cần giữ lại từ một lần chạy, ví dụ gói ứng dụng, báo cáo kiểm thử hoặc tệp ZIP của website. Job triển khai lấy đúng gói mà job đóng gói đã tạo.',
            'Cache lưu dữ liệu có thể tạo lại để tiết kiệm thời gian, chẳng hạn thư viện đã tải. Chọn khóa cache theo hệ điều hành, phiên bản runtime và nội dung tệp khóa phụ thuộc như composer.lock. Nếu không có cache, pipeline vẫn phải cài được thư viện từ đầu.'
          ],
          exercise: 'Thử phân loại ba tệp. Báo cáo test và gói phát hành cần được truy xuất theo lần chạy nên là artifact. Thư mục tải xuống của Composer có thể dùng làm cache.',
          source: ['GitHub · Dependency caching', 'https://docs.github.com/en/actions/concepts/workflows-and-actions/dependency-caching']
        },
        {
          id: 'ci3-2', text: 'Dựng một lần rồi chuyển cùng phiên bản qua các môi trường',
          body: [
            'Nếu dựng lại ở production, một thư viện vừa cập nhật có thể làm gói mới khác gói đã kiểm thử. Hãy lưu gói theo phiên bản và đưa chính gói đã qua staging sang production. Truyền cấu hình riêng của từng môi trường khi chạy.',
            'Với Docker, image là gói chứa ứng dụng và môi trường chạy. Registry là nơi lưu các image. Nhãn như latest có thể được gán lại. Dùng digest dạng `sha256:…` để chỉ đúng nội dung image cần triển khai.',
            'Ghi lại mã commit, lần chạy CI, digest và môi trường đích. Khi có sự cố, tra ngược từ phiên bản đang chạy về thay đổi nguồn và bản ổn định trước đó.'
          ],
          exercise: 'Staging kiểm thử image A. Trước khi duyệt, latest trỏ sang B. Hãy mô tả cách triển khai A bằng digest và xác minh digest thực tế sau triển khai.'
        },
        {
          id: 'ci3-3', text: 'Tách quyền kiểm thử và quyền triển khai',
          body: [
            'Job kiểm thử PR chỉ cần đọc mã và dùng dữ liệu thử. Giữ quyền ghi lên production ở job triển khai riêng, chỉ chạy từ nguồn đã được kiểm soát. Tránh đưa bí mật vào mã, log, cache hoặc gói phát hành.',
            'Với OpenID Connect (OIDC), nền tảng CI cấp bằng chứng danh tính cho job. Nhà cung cấp cloud kiểm tra các điều kiện tin cậy trước khi cấp quyền tạm thời. Giới hạn theo kho mã và nhánh hoặc môi trường được phép triển khai.',
            'Quyền `id-token: write` cho phép job yêu cầu token OIDC. Các thao tác trên cloud còn phụ thuộc vào quyền gán cho vai trò mà job được phép sử dụng.'
          ],
          exercise: 'Lập bảng quyền cho test, đóng gói và deploy. Kiểm tra xem job test có thể thay đổi production hay không và giải thích điều kiện nào ngăn việc đó.',
          source: ['GitHub · OpenID Connect', 'https://docs.github.com/en/actions/concepts/security/openid-connect']
        },
        {
          id: 'ci3-4', text: 'Thực hành · Kiểm tra gói trước khi phát hành',
          body: [
            'Trong thư mục bài tập trên Linux hoặc macOS, dùng zip và shasum để mô phỏng bước đóng gói. Tệp ZIP ở đây chỉ chứa ví dụ tuần 1. Lệnh cuối so sánh nội dung hiện tại với giá trị SHA-256 đã ghi.',
            'Khi áp dụng vào pipeline, lấy giá trị đối chiếu từ nguồn tin cậy. Nếu cả tệp lẫn giá trị đối chiếu đều có thể bị thay đổi, phép so sánh này không chứng minh được ai tạo ra gói.'
          ],
          examples: [{
            label: 'Shell',
            code: `zip shipping.zip app/Services/ShippingFee.php tests/Unit/ShippingFeeTest.php
shasum -a 256 shipping.zip > shipping.sha256
shasum -a 256 -c shipping.sha256`
          }],
          exercise: 'Sau khi thấy OK, chạy `printf x >> shipping.zip` trên gói thử rồi chạy lại dòng cuối. Kết quả phải là FAILED. Dừng phát hành và lấy lại gói gốc.'
        }
      ]
    },
    {
      id: 'ci4', label: 'Tuần 4', title: 'Triển khai an toàn',
      sub: 'Chọn cách đưa phiên bản mới tới người dùng, kiểm tra kết quả và chuẩn bị đường lui.',
      items: [
        {
          id: 'ci4-1', text: 'Rolling, blue-green hay canary?',
          body: [
            'Rolling thay dần từng nhóm máy. Với 10 máy, có thể thay 2 máy mỗi đợt nếu 8 máy còn lại chịu được tải. Trong thời gian chuyển tiếp, hai phiên bản phải cùng làm việc được với dữ liệu hiện tại.',
            'Blue-green chuẩn bị hai môi trường. Blue đang phục vụ, green chạy phiên bản mới. Sau khi kiểm tra green, chuyển lưu lượng sang đó. Có thể chuyển lại nhanh nếu blue còn sẵn sàng và vẫn đọc được dữ liệu. Đổi lại, cần thêm tài nguyên.',
            'Canary cho một phần nhỏ lưu lượng dùng bản mới trước. So sánh kết quả với nhóm vẫn dùng bản cũ rồi mới mở rộng. Cách này cần phân luồng và đo được kết quả riêng của từng phiên bản.'
          ],
          exercise: 'Nếu thay đổi cách tính phí và muốn giới hạn số khách bị ảnh hưởng trong lần thử đầu, hãy thiết kế canary 5%. Bạn sẽ so sánh chỉ số nào ngoài lỗi HTTP?',
          source: ['Google SRE · Canarying Releases', 'https://sre.google/workbook/canarying-releases/']
        },
        {
          id: 'ci4-2', text: 'Tách thời điểm triển khai khỏi lúc bật tính năng',
          body: [
            'Deploy đưa mã lên môi trường chạy. Release mở tính năng cho người dùng. Feature flag là cờ cấu hình giúp quyết định ai dùng logic mới. Có thể triển khai mã với cờ tắt, bật cho nhân viên rồi mở rộng dần.',
            'Để một khách thấy cùng cách tính phí trong suốt phiên mua hàng, phân nhóm ổn định theo mã khách và lưu mức phí đã chốt trên đơn. Kiểm thử cả hai trạng thái của cờ.',
            'Tắt cờ có thể chặn đơn mới tính sai. Các đơn đã thu sai tiền vẫn cần đối soát. Gán người phụ trách và ngày dọn cờ khi kết thúc thử nghiệm.'
          ],
          exercise: 'Viết ba ca thử cho khách thuộc nhóm cũ, nhóm mới và khách quay lại xem đơn sau khi cờ bị tắt. Giá trên đơn đã chốt phải giữ nguyên.'
        },
        {
          id: 'ci4-3', text: 'Đổi cấu trúc dữ liệu khi hai phiên bản cùng chạy',
          body: [
            'Cần đổi cột fee thành shipping_fee. Nếu đổi tên ngay, các máy cũ vẫn truy vấn fee sẽ lỗi. Dùng quy trình mở rộng, chuyển đổi rồi thu gọn (expand–migrate–contract).',
            'Mở rộng bằng cách thêm cột mới cho phép rỗng. Triển khai mã ghi cả hai cột trong cùng giao dịch và vẫn đọc cột cũ. Chờ mọi tiến trình ghi, kể cả worker, đều đã nâng cấp.',
            'Sao chép dữ liệu cũ theo lô, tránh ghi đè cập nhật mới và đối chiếu các giá trị lệch. Chuyển đọc sang cột mới khi dữ liệu đã khớp. Duy trì ghi kép trong thời gian còn cần quay lại bản cũ.',
            'Sau khi hết thời hạn quay lại và mọi bên đã ngừng dùng cột cũ, bỏ các tham chiếu tới fee rồi mới xóa cột trong đợt sau.'
          ],
          exercise: 'Nếu phải quay lại phiên bản chỉ ghi fee, dữ liệu nào sẽ lệch? Trước lần chuyển đọc tiếp theo, hãy đồng bộ lại cả những dòng đã có shipping_fee nhưng mang giá trị cũ.',
          source: ['Martin Fowler · Parallel Change', 'https://martinfowler.com/bliki/ParallelChange.html']
        },
        {
          id: 'ci4-4', text: 'Thực hành · Viết kế hoạch khôi phục',
          body: [
            'Bản B làm thanh toán lỗi. Tạm dừng mở rộng, ghi lại thời điểm và phiên bản, kiểm tra có thể tắt tính năng hay chuyển lưu lượng về A không. Xác minh A còn tương thích với cấu trúc và dữ liệu hiện tại.',
            'Rollback đưa hệ thống về bản ổn định trước. Nếu dữ liệu đã thay đổi khiến A không thể chạy, cân nhắc sửa tiến (roll forward) bằng bản C đã kiểm thử. Trong lúc chờ, cô lập chức năng gây lỗi.',
            'Sau khi can thiệp, thử lại luồng mua hàng, theo dõi lỗi và hàng đợi, đối soát đơn bị ảnh hưởng. Ghi lại quyết định để người trực tiếp theo hiểu tình trạng hệ thống.'
          ],
          exercise: 'Soạn hướng dẫn cho người trực gồm điều kiện dừng, người quyết định, phiên bản đích, thao tác khôi phục và cách xác nhận. Diễn tập trên staging trước khi áp dụng thật.'
        }
      ]
    },
    {
      id: 'ci5', label: 'Tuần 5', title: 'Vận hành và tối ưu',
      sub: 'Dùng số liệu để quyết định khi nào tiếp tục triển khai, khi nào dừng và nên tối ưu bước nào.',
      items: [
        {
          id: 'ci5-1', text: 'Đọc số liệu canary để quyết định dừng hay tiếp tục',
          body: [
            'Theo dõi lỗi, độ trễ và chỉ số nghiệp vụ theo phiên bản. Ví dụ p95 là mốc thời gian mà khoảng 95% yêu cầu hoàn thành trong khoảng đó hoặc nhanh hơn. So sánh hai nhóm khách tương đồng trong cùng khoảng thời gian.',
            'Giả sử quy tắc thử nghiệm là dừng nếu tỉ lệ lỗi bản mới cao hơn bản cũ ít nhất 1 điểm phần trăm sau 1.000 yêu cầu mỗi nhóm. Bản mới lỗi 20/1.000, bản cũ lỗi 45/9.000. Tỉ lệ tương ứng là 2% và 0,5%. Chênh lệch 1,5 điểm phần trăm nên phải dừng.',
            'Đây là ngưỡng minh họa. Chọn ngưỡng và thời gian quan sát theo lưu lượng và mức rủi ro. Nếu thiếu dữ liệu, giữ nguyên phạm vi thử. Khi phát hiện thu tiền sai, cần can thiệp ngay.'
          ],
          exercise: 'Tính tỉ lệ lỗi gộp. Con số 0,65% có thể che mất vấn đề của bản mới nếu bảng theo dõi chỉ cảnh báo khi toàn hệ thống vượt 1%.'
        },
        {
          id: 'ci5-2', text: 'Rút ngắn thời gian chờ mà vẫn giữ các kiểm tra',
          body: [
            'Đo riêng thời gian chờ máy và thời gian thực thi. Nếu job chờ 8 phút để có runner rồi chỉ chạy 1 phút, tối ưu mã test thêm 10 giây ít giúp ích. Hãy xem các lần chạy trùng và nhu cầu máy vào giờ cao điểm.',
            'Ví dụ cài thư viện mất 2 phút. Sau đó lint mất 1 phút, unit test 3 phút và integration test 7 phút. Nếu chạy tuần tự cần 13 phút. Khi đủ máy và chia sẻ được đầu ra bước cài đặt, chạy ba nhóm song song mất khoảng 2 + 7 = 9 phút, chưa kể truyền tệp.',
            'Chuỗi công việc phụ thuộc dài nhất quyết định thời gian hoàn thành. Tách nhóm integration test theo thời lượng từng ca nếu có thể cô lập dữ liệu. Đo lại cả số phút sử dụng máy.'
          ],
          exercise: 'Nếu chia 7 phút thành hai nhóm 4 và 3 phút, giới hạn lý tưởng còn 6 phút. Giải thích vì sao chia đều số lượng tệp chưa chắc đạt được mức này.'
        },
        {
          id: 'ci5-3', text: 'Ngăn hai lần triển khai ghi đè nhau',
          body: [
            'Commit A chạy test chậm. Commit B mới hơn hoàn tất trước và đã lên production. Khi A chạy xong, nó có thể vô tình đưa production về phiên bản cũ.',
            'Chỉ cho một lần triển khai thay đổi cùng một môi trường tại một thời điểm. Sau khi giành quyền triển khai, kiểm tra phiên bản đích còn là phiên bản được chọn hay không. Chỉ xếp hàng vẫn có thể khiến A chạy sau B.',
            'Ghi riêng yêu cầu rollback có chủ đích. Khi chạy lại một job thất bại, đọc trạng thái hiện tại, bỏ qua bước đã hoàn tất và bảo đảm chạy lại không tạo tác dụng phụ trùng lặp.'
          ],
          exercise: 'Mô phỏng A và B trên giấy. Sau khi B thành công, A lấy được quyền triển khai nhưng phải dừng vì phiên bản đích đã đổi. Ghi rõ lý do bỏ qua A trong log.'
        },
        {
          id: 'ci5-4', text: 'Đồ án · Phát hành chính sách phí giao hàng mới',
          body: [
            'Cửa hàng muốn hạ ngưỡng miễn phí từ 500.000 xuống 400.000 đồng. Dùng dự án tuần 1 và workflow tuần 2. Viết test cho 399.999, 400.000 và 500.000 đồng. Chạy `php artisan test` với mã cũ, quan sát ca thất bại rồi cập nhật ShippingFee. Điều chỉnh cả test ngay dưới ngưỡng và tổng tiền trong feature test ở tuần 2 theo chính sách mới.',
            'Nộp kèm sơ đồ từ PR đến production. Ghi rõ job nào chặn phát hành, cách nhận diện gói đã qua staging, ai có quyền triển khai và cách ngăn bản cũ ghi đè bản mới. Có thể mô phỏng các bước CD trên giấy.',
            'Giả lập canary 5%. Trong 100 đơn đủ điều kiện miễn phí, có 3 đơn vẫn bị tính phí dù tất cả yêu cầu HTTP thành công. Dừng mở rộng, vô hiệu hóa logic lỗi, lưu danh sách đơn cần đối soát và kiểm tra lại trước khi mở tiếp.'
          ],
          exercise: 'Tự chấm — Bạn cần chứng minh được test phát hiện lỗi biên, truy được đơn về đúng phiên bản, phát hiện sai phí dù HTTP trả 200 và khôi phục mà không mất đơn. Thử trình bày cả bốn điểm trong 5 phút.'
        }
      ]
    }
  ]
}

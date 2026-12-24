# Laravel 3: Queue, sự kiện, cache, test và triển khai

[Mục lục](README.md) · Trước: [Laravel 2: Eloquent và migration](10-laravel-2-eloquent.md) · Tiếp: [Laravel 4: Chuyên sâu, kèm CakePHP](12-laravel-4-chuyen-sau.md)

## 1. Vòng đời một job

```text
dispatch → serialize payload → Redis/DB/SQS → worker lấy ra (reserved)
   → middleware → handle() → xóa
                     ↘ lỗi → release(backoff) → thử lại → hết lượt → failed_jobs
```

- Payload chứa tên lớp và thuộc tính đã serialize. Model chỉ lưu ID cùng quan hệ đã nạp, rồi đọc lại khi chạy. Dùng `#[WithoutRelations]` để payload nhỏ.
- Worker khởi động framework **một lần**. Mã, config và singleton sống suốt vòng đời worker.
- `queue:work` cho production. `queue:listen` nạp lại mã mỗi job, chậm, chỉ hợp local.

| Lệnh | Tác dụng |
|---|---|
| `--queue=critical,default` | Thứ tự ưu tiên tuyệt đối: hết `critical` mới tới `default` |
| `--max-jobs`, `--max-time`, `--memory` | Tự thoát để Supervisor khởi động lại |
| `--stop-when-empty` | Hợp với chạy theo đợt |
| `queue:restart` | Báo mọi worker thoát sau job hiện tại, qua cache |

**Supervisor:** `stopwaitsecs` phải dài hơn job lâu nhất, nếu không job bị SIGKILL giữa chừng khi deploy.

**Luyện:** [029](https://giathanh.github.io/senior-interview-prep/#q29) · [107](https://giathanh.github.io/senior-interview-prep/#q107)

## 2. Dispatch đúng lúc

```php
DB::transaction(function () use ($order): void {
    $order->markPaid();
    SendReceipt::dispatch($order->id)->afterCommit(); // not visible to workers before the commit
});
```

Đặt `'after_commit' => true` ở connection để làm mặc định. Với driver `database` **cùng kết nối**, job được ghi trong cùng transaction, nên commit và job cùng thành hoặc cùng mất, giống outbox.

**Luyện:** [027](https://giathanh.github.io/senior-interview-prep/#q27) · [094](https://giathanh.github.io/senior-interview-prep/#q94)

## 3. Middleware và điều phối

| Công cụ | Giải quyết |
|---|---|
| `WithoutOverlapping` | Hai job cùng khóa không chạy đồng thời |
| `RateLimited` | Không gọi đối tác quá giới hạn |
| `ThrottlesExceptions` | Ngừng gọi một lúc khi đối tác lỗi liên tục |
| `ShouldBeUnique` | Không đưa job trùng vào hàng đợi |
| `Skip::when()` | Bỏ job không còn cần |
| `Bus::chain` | Tuần tự, dừng khi lỗi |
| `Bus::batch` | Song song, có tiến độ |

```php
Bus::batch($chunks->map(fn (array $ids) => new ExportChunk($exportId, $ids)))
    ->then(fn (Batch $batch) => MergeExport::dispatch($exportId))   // all succeeded
    ->catch(fn (Batch $batch, Throwable $e) => Export::whereKey($exportId)->update(['status' => 'failed']))
    ->name("export-{$exportId}")
    ->dispatch();
```

Closure trong batch bị serialize, nên không dùng `$this` và chỉ bắt giá trị nhỏ. Job trong batch phải kiểm tra `$this->batch()?->cancelled()`.

**Luyện:** [028](https://giathanh.github.io/senior-interview-prep/#q28) · [098](https://giathanh.github.io/senior-interview-prep/#q98)

## 4. Event và listener

- Laravel tự tìm listener theo kiểu tham số của `handle`. Đăng ký tay thêm lần nữa sẽ chạy **hai lần**. Kiểm tra bằng `php artisan event:list`.
- Listener cài `ShouldQueue` chạy nền. Cài `ShouldQueueAfterCommit` để chờ commit.
- Listener đồng bộ ném lỗi sẽ dừng các listener sau và cả luồng chính.
- Event chứa dữ liệu bất biến và ID, không chứa `Request`.

**Notification** gửi cùng nội dung qua nhiều kênh: mail, database, broadcast. Đưa vào queue và cho người dùng chọn kênh.

**Broadcasting:** Reverb hoặc Pusher. Kênh `private-` và `presence-` cần xác thực ở `routes/channels.php`. Tin gửi đi chỉ nên chứa ID và trạng thái, client tự tải chi tiết qua API có phân quyền.

**Luyện:** [018](https://giathanh.github.io/senior-interview-prep/#q18) · [226](https://giathanh.github.io/senior-interview-prep/#q226)

## 5. Cache trong Laravel

```php
$stats = Cache::remember("tenant:{$tenantId}:stats:v2", now()->addMinutes(10),
    fn (): array => $calculator->for($tenantId));

// One process rebuilds, the others wait up to 3 seconds and then reuse the value.
$report = Cache::lock("report:{$tenantId}:lock", 30)->block(3, fn () =>
    Cache::remember("report:{$tenantId}", 600, fn (): array => $calculator->report($tenantId)));
```

- `remember` không cache được `null` ở các bản quen thuộc, vì `null` nghĩa là không có. Lưu mảng rỗng hoặc một giá trị đánh dấu.
- Không cache model Eloquent nguyên khối. Đổi lớp sau deploy có thể làm hỏng việc giải nén. Ứng dụng tạo mới bằng Laravel 13 còn đặt `serializable_classes` là `false` trong `config/cache.php`, nên object đọc ra không dùng được. Lưu mảng.
- **Cache tag** chỉ có ở Redis và Memcached.
- `Cache::memo()` nhớ giá trị trong một request, tránh hỏi Redis nhiều lần cho cùng key.
- `once(fn () => ...)` nhớ kết quả của một lời gọi trong request.

**Luyện:** [091](https://giathanh.github.io/senior-interview-prep/#q91) · [092](https://giathanh.github.io/senior-interview-prep/#q92)

## 6. Scheduler và lệnh

```php
// routes/console.php
Schedule::command('orders:expire')
    ->everyFiveMinutes()
    ->onOneServer()
    ->withoutOverlapping(10)          // lock expires after 10 minutes if the process dies
    ->runInBackground()
    ->pingOnSuccess(config('services.heartbeat.orders_expire'));
```

- Mỗi máy chỉ cần một dòng cron chạy `schedule:run` mỗi phút.
- `pingOnSuccess` gửi tín hiệu sống. Lệnh **không chạy** là lỗi khó thấy nhất, và chỉ có cách theo dõi vắng mặt mới phát hiện.
- Lệnh viết cho chạy lại được, có `--dry-run` cho thao tác nguy hiểm, có thanh tiến độ và mã thoát đúng.
- Múi giờ: `->timezone('Asia/Ho_Chi_Minh')`. Tránh lịch rơi vào giờ đổi mùa ở vùng có DST.

**Luyện:** [031](https://giathanh.github.io/senior-interview-prep/#q31)

## 7. HTTP client và tích hợp

```php
final class GhnClient
{
    public function __construct(private readonly PendingRequest $http) {}

    public function createLabel(Shipment $shipment): string
    {
        $response = $this->http
            ->withHeaders(['Idempotency-Key' => $shipment->uuid])
            ->post('/labels', ['weight' => $shipment->grams]);

        return match (true) {
            $response->successful() => (string) $response->json('label_id'),
            $response->status() === 409 => (string) $response->json('existing_label_id'),
            $response->clientError() => throw new LabelRejected((string) $response->json('message')),
            default => throw new CarrierUnavailable("HTTP {$response->status()}"), // retry later
        };
    }
}
// In a provider: bind PendingRequest with baseUrl, token, connectTimeout(1) and timeout(5).
```

Phân loại lỗi **ở client** thành "thử lại được" và "đừng thử nữa", để job quyết định đơn giản.

**Luyện:** [096](https://giathanh.github.io/senior-interview-prep/#q96) · [189](https://giathanh.github.io/senior-interview-prep/#q189)

## 8. Test theo tầng

| Fake | Chặn gì |
|---|---|
| `Bus::fake`, `Queue::fake` | Job không chạy, kiểm tra đã đẩy |
| `Event::fake` | Listener không chạy, **kể cả observer của model** nếu fake tất cả |
| `Mail::fake`, `Notification::fake` | Không gửi |
| `Http::fake` | Không gọi mạng |
| `Storage::fake` | Đĩa tạm |

```php
public function test_rejected_label_fails_the_job_without_retry(): void
{
    Http::preventStrayRequests();
    Http::fake(['*/labels' => Http::response(['message' => 'Invalid address'], 422)]);
    $client = new GhnClient(Http::baseUrl('https://carrier.test'));

    $this->expectException(LabelRejected::class);
    $client->createLabel($this->shipment());
}
```

- Chạy song song bằng `php artisan test --parallel`, mỗi tiến trình một DB.
- Tạo dữ liệu tối thiểu. Test chậm phần lớn do factory tạo quá nhiều bản ghi.
- Chọn Pest hay PHPUnit theo đội. Pest chạy trên PHPUnit.

**Luyện:** [081](https://giathanh.github.io/senior-interview-prep/#q81) · [082](https://giathanh.github.io/senior-interview-prep/#q82) · [083](https://giathanh.github.io/senior-interview-prep/#q83)

## 9. Quan sát ứng dụng

- **Log** dạng JSON ra `stderr` trong container, có mức, `request_id`, `tenant_id`.
- **Pulse** xem truy vấn, job và endpoint chậm. **Horizon** cho queue Redis. **Telescope** cho local và staging.
- Cảnh báo tối thiểu: tỷ lệ 5xx, p95, tuổi job cũ nhất, số job lỗi, lệnh định kỳ vắng mặt, dung lượng đĩa.
- `DB::listen` hoặc `whenQueryingForLongerThan` ghi lại request dùng quá nhiều thời gian cho DB.

**Luyện:** [109](https://giathanh.github.io/senior-interview-prep/#q109) · [190](https://giathanh.github.io/senior-interview-prep/#q190)

## 10. Triển khai

```text
1. composer install --no-dev, build frontend        (trong CI, tạo một artifact)
2. đưa artifact vào thư mục release mới
3. php artisan migrate --force                      (chỉ thay đổi tương thích ngược)
4. php artisan optimize
5. đổi symlink sang release mới
6. reload PHP-FPM, queue:restart (hoặc horizon:terminate)
7. kiểm tra /up và một luồng thật
```

- `storage` và `.env` nằm ngoài thư mục release.
- Migration chạy trước khi mã mới nhận request, nên mã **cũ** phải chạy được với schema mới.
- Container: web, worker và scheduler dùng **cùng image**, khác lệnh khởi động. Migration chạy một lần ở bước riêng, không chạy trong entrypoint của từng bản sao.
- Rollback: đổi symlink về bản cũ. Migration thì sửa tiến.

**Luyện:** [100](https://giathanh.github.io/senior-interview-prep/#q100) · [102](https://giathanh.github.io/senior-interview-prep/#q102) · [103](https://giathanh.github.io/senior-interview-prep/#q103) · [105](https://giathanh.github.io/senior-interview-prep/#q105)

## 11. Viết package và mở rộng

- Service provider tự được nhận qua `extra.laravel.providers` trong `composer.json`.
- `mergeConfigFrom`, `publishes`, `loadMigrationsFrom`. Test bằng Orchestra Testbench.
- **Macro** thêm phương thức vào lớp framework: `Collection::macro(...)`. Dùng ít, vì IDE và người mới không thấy.
- Driver riêng: `Cache::extend`, `Auth::viaRequest`, `Storage::extend`.

## 12. Hỏi nhanh

**Job đang chạy mà deploy thì sao?** `queue:restart` chờ job xong. Payload cũ trong hàng đợi vẫn được mã mới đọc, nên không đổi tên lớp hoặc xóa thuộc tính ngay.

**`sync` driver khác gì?** Chạy ngay trong request. Lỗi queue thật như serialize, timeout không lộ ra ở local. Nên dùng Redis cả khi phát triển.

**Failed job xử lý thế nào?** Cảnh báo, phân loại, sửa, `queue:retry`. Chỉ retry hàng loạt khi chắc job idempotent.

**Chọn Horizon hay `queue:work`?** Horizon khi dùng Redis và cần cân bằng, giao diện theo dõi. SQS thì dùng `queue:work` cùng công cụ của AWS.

---

[Mục lục](README.md) · Trước: [Laravel 2: Eloquent và migration](10-laravel-2-eloquent.md) · Tiếp: [Laravel 4: Chuyên sâu, kèm CakePHP](12-laravel-4-chuyen-sau.md)

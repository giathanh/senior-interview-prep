# Laravel 4: Chuyên sâu, kèm CakePHP

[Mục lục](README.md) · Trước: [Laravel 3: Queue, sự kiện, cache, test và triển khai](11-laravel-3-queue-van-hanh.md) · Tiếp: [MySQL 1: SQL thực hành](13-mysql-1-sql.md)

Bổ sung cho [backend, mục 9–10](backend.md#9-laravel-vòng-đời-request-và-container). Ví dụ theo Laravel 13, phần lớn đúng từ Laravel 11.

## 1. Service container

Container đọc constructor bằng reflection rồi tự dựng cây phụ thuộc. Chỉ cần binding khi gặp interface, giá trị nguyên thủy hoặc cách dựng đặc biệt.

```php
// AppServiceProvider::register()
$this->app->bind(PaymentGateway::class, StripeGateway::class);

// Different implementation for one consumer
$this->app->when(RefundOrder::class)
    ->needs(PaymentGateway::class)
    ->give(fn ($app) => new LoggingGateway($app->make(StripeGateway::class)));

// Per-request state: reset between Octane requests and queued jobs
$this->app->scoped(TenantContext::class);
```

- **Facade** là proxy tĩnh tới object trong container, nên vẫn thay được khi test bằng `Cache::shouldReceive` hoặc `Mail::fake()`. Nhược điểm là giấu số phụ thuộc của lớp.
- **Deferred provider** chỉ nạp khi cần tới service nó cung cấp.
- **Contextual attribute** như `#[Config('app.timezone')]` tiêm giá trị cấu hình qua constructor.

**Luyện:** [019](https://giathanh.github.io/senior-interview-prep/#q19) · [020](https://giathanh.github.io/senior-interview-prep/#q20) · [021](https://giathanh.github.io/senior-interview-prep/#q21)

## 2. Middleware

Middleware xếp như lớp hành: phần trước `$next($request)` chạy vào, phần sau chạy ra.

```php
final class AssignRequestId
{
    public function handle(Request $request, Closure $next): Response
    {
        // Accept only a safe format, otherwise clients could inject log content.
        $incoming = (string) $request->header('X-Request-Id');
        $id = Str::isUuid($incoming) ? $incoming : (string) Str::uuid();

        Context::add('request_id', $id); // added to logs and carried into queued jobs

        $response = $next($request);
        $response->headers->set('X-Request-Id', $id);

        return $response;
    }
}
```

Thứ tự có ý nghĩa: xác thực trước phân quyền, throttle sớm, `SubstituteBindings` trước policy cần model. `terminate()` chạy sau khi đã gửi phản hồi với FPM, nhưng vẫn giữ worker, nên việc nặng phải vào queue.

## 3. Route model binding và validation

- `Route::get('/users/{user}/orders/{order}')->scopeBindings()` buộc đơn phải thuộc user trong URL. Nó **không** kiểm tra user đó có phải người đang đăng nhập.
- `Rule::unique` chỉ để báo lỗi đẹp. Hai request đồng thời vẫn cùng qua, nên cần **unique index** và bắt `UniqueConstraintViolationException`.
- `exists` chạy một truy vấn. Mảng 100 phần tử thì dùng một rule trên cả mảng hoặc tự `whereIn` một lần.
- `sometimes` bỏ qua khi khóa vắng mặt. `nullable` cho phép `null`. `present` buộc có khóa.
- `bail` dừng ở lỗi đầu tiên, tránh chạy rule tốn kém.

**Luyện:** [022](https://giathanh.github.io/senior-interview-prep/#q22) · [025](https://giathanh.github.io/senior-interview-prep/#q25)

## 4. Eloquent ở mức senior

**Vòng đời lưu:** `saving → creating/updating → SQL → created/updated → saved`. Trả `false` ở sự kiện trước sẽ hủy thao tác. Sự kiện `saved` chạy **trong** transaction đang mở, nên gửi mail ở đây có thể gửi cho đơn đã bị rollback.

**Truy vấn con thay cho nạp quan hệ** khi chỉ cần một giá trị:

```php
$users = User::query()
    ->addSelect(['last_order_at' => Order::select('created_at')
        ->whereColumn('user_id', 'users.id')
        ->latest('id')->limit(1)])
    ->orderByDesc('last_order_at')
    ->paginate(20);
```

**Các thao tác hàng loạt:**

| Cần | Dùng | Lưu ý |
|---|---|---|
| Thêm nhiều dòng | `insert([...])` | Không event, không timestamps, không cast |
| Thêm hoặc cập nhật | `upsert($rows, ['sku'], ['price'])` | Cần unique index. MySQL dùng mọi unique index của bảng |
| Duyệt nhiều dòng để đọc | `lazy()` hoặc `cursor()` | `cursor` giữ một truy vấn, không eager load được |
| Duyệt và sửa | `lazyById()`, `chunkById()` | Cần cột khóa có thứ tự |
| Lấy hoặc tạo | `createOrFirst` | Dựa vào unique index, an toàn hơn `firstOrCreate` cũ |

- `cursor()` vẫn tốn bộ nhớ PHP, vì driver MySQL mặc định đệm toàn bộ kết quả phía client. Với hàng triệu dòng, chọn `lazyById()`.
- **Global scope** tiện cho tenant, nhưng dễ quên ở `DB::table()`, job và truy vấn thô. Kết hợp khóa ngoại ghép hoặc test rò tenant.
- **Quan hệ polymorphic** không có khóa ngoại nên DB không bảo vệ được. Khai báo `Relation::enforceMorphMap` để không lưu tên lớp vào DB.
- **Cast tùy biến** đổi cột thành value object. Object thay đổi được bên trong cast dễ lưu ngoài ý muốn, nên dùng bất biến.

**Luyện:** [023](https://giathanh.github.io/senior-interview-prep/#q23) · [024](https://giathanh.github.io/senior-interview-prep/#q24) · [026](https://giathanh.github.io/senior-interview-prep/#q26) · [223](https://giathanh.github.io/senior-interview-prep/#q223)

## 5. API Resource

```php
final class OrderResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'status' => $this->status,
            'total' => ['amount' => $this->total, 'currency' => 'VND'],
            'created_at' => $this->created_at->toIso8601String(),
            // Present only when eager loaded, so a resource never triggers N+1.
            'customer' => CustomerResource::make($this->whenLoaded('user')),
            'internal_note' => $this->when($request->user()?->can('viewInternal', $this->resource) ?? false, $this->note),
        ];
    }
}
```

Không trả thẳng model ra JSON. Thêm cột mới vào bảng sẽ tự lộ ra ngoài.

## 6. Phân quyền

- **Gate** cho hành động chung, **Policy** cho hành động trên model.
- `before()` trả `true` cho admin là tiện, nhưng bỏ qua mọi quy tắc trạng thái. Trả `null` để đi tiếp.
- Vai trò trả lời "được làm loại việc này không". Policy còn phải trả lời "với **bản ghi này** không".
- Filament, API và job phải đi qua cùng Action và Policy.

**Luyện:** [062](https://giathanh.github.io/senior-interview-prep/#q62) · [078](https://giathanh.github.io/senior-interview-prep/#q78) · [178](https://giathanh.github.io/senior-interview-prep/#q178)

## 7. Queue

```php
final class SyncShipment implements ShouldQueue
{
    use Queueable;

    public int $timeout = 60;       // must stay below retry_after of the connection
    public int $maxExceptions = 3;  // real failures, separate from lock releases

    public function __construct(public readonly int $shipmentId) {}

    public function retryUntil(): DateTimeInterface { return now()->addHours(2); }

    public function backoff(): array { return [10, 60, 300]; }

    public function middleware(): array
    {
        return [
            (new WithoutOverlapping((string) $this->shipmentId))->releaseAfter(30)->expireAfter(120),
        ];
    }

    public function handle(CarrierClient $client): void
    {
        $shipment = Shipment::find($this->shipmentId);
        if ($shipment === null || $shipment->isSynced()) {
            return; // deleted or already done: running twice stays harmless
        }
        $client->create($shipment, idempotencyKey: $shipment->uuid);
        $shipment->markSynced();
    }

    public function failed(?Throwable $e): void
    {
        report($e ?? new RuntimeException("Shipment {$this->shipmentId} failed"));
    }
}
```

- Mỗi lần `release()` tính là một lần thử. Dùng `retryUntil` kèm `maxExceptions` khi job hay phải chờ khóa.
- **Chain** chạy tuần tự, dừng khi lỗi. **Batch** chạy song song, có tiến độ và callback `then`, `catch`, `finally`.
- Tách hàng đợi theo **độ gấp và thời gian chạy**, không theo tên tính năng. Job xuất báo cáo 10 phút không được chặn job gửi OTP.
- **Horizon** (Redis) theo dõi thời gian chờ và tự cân bằng worker. Cảnh báo theo **tuổi job cũ nhất**, không theo số job.
- `queue:restart` sau mỗi lần deploy, vì worker giữ mã cũ trong bộ nhớ.

**Luyện:** [027](https://giathanh.github.io/senior-interview-prep/#q27) · [028](https://giathanh.github.io/senior-interview-prep/#q28) · [029](https://giathanh.github.io/senior-interview-prep/#q29) · [083](https://giathanh.github.io/senior-interview-prep/#q83) · [107](https://giathanh.github.io/senior-interview-prep/#q107) · [189](https://giathanh.github.io/senior-interview-prep/#q189)

## 8. Scheduler, cache và cấu hình

- Nhiều máy cùng chạy cron thì thêm `->onOneServer()`, cần cache store dùng chung. `->withoutOverlapping()` chặn lượt sau khi lượt trước chưa xong.
- `Cache::lock('import', 60)->block(5, $callback)` cho khóa phân tán. Khóa có hạn, nên công việc dài hơn hạn vẫn có thể chạy đôi.
- Khi deploy: `php artisan optimize` tạo cache cho config, event, route và view.

**Luyện:** [030](https://giathanh.github.io/senior-interview-prep/#q30) · [031](https://giathanh.github.io/senior-interview-prep/#q31) · [092](https://giathanh.github.io/senior-interview-prep/#q92) · [093](https://giathanh.github.io/senior-interview-prep/#q93)

## 9. Multi-tenancy

| Cách | Cách ly | Vận hành | Hợp với |
|---|---|---|---|
| Chung bảng, cột `tenant_id` | Yếu nhất, dựa vào mã | Đơn giản | Nhiều tenant nhỏ |
| Mỗi tenant một schema hoặc DB | Tốt | Migration chạy N lần | Khách doanh nghiệp, cần sao lưu riêng |
| Mỗi tenant một cụm | Mạnh nhất | Đắt | Yêu cầu tuân thủ |

Với cột chung, index bắt đầu bằng `tenant_id`, key cache và đường dẫn file cũng có tenant. Job phải mang tenant và **khôi phục rồi xóa** ngữ cảnh.

## 10. Octane và hiệu năng

- Thứ tự tối ưu: truy vấn → cache → queue → bộ nhớ đệm cấu hình → Octane.
- Trước khi bật Octane, rà static property, singleton giữ request hoặc user, và thư viện ghi trạng thái toàn cục.
- Đo bằng Telescope ở local, Pulse hoặc APM ở production. Telescope không nên ghi đầy đủ trên production.

## 11. Nâng cấp Laravel

Lên **từng major**. Đọc upgrade guide, chạy test, sửa, phát hành, rồi mới lên bản tiếp. Kiểm tra gói phụ thuộc bằng `composer why-not laravel/framework 13.0`. Dự án cũ lên 11 trở đi không bắt buộc chuyển sang cấu trúc thư mục mới.

**Luyện:** [219](https://giathanh.github.io/senior-interview-prep/#q219)

## 12. CakePHP cho người đã quen Laravel

| Khái niệm | Laravel | CakePHP 5 |
|---|---|---|
| ORM | Active Record: `Order` vừa là dòng vừa biết lưu | Data Mapper: `OrdersTable` truy vấn và lưu, `Order` entity giữ dữ liệu |
| Nạp quan hệ | `with()` | `contain()` |
| Lọc theo quan hệ | `whereHas()` | `matching()`, `innerJoinWith()` |
| Kiểm tra dữ liệu | Form Request | `validationDefault()` khi tạo entity, `buildRules()` khi lưu |
| Mass assignment | `$fillable` | `$_accessible` trên entity |
| Chia sẻ logic model | Trait, scope | Behavior, finder |
| Middleware | Middleware | Middleware (PSR-15) |
| Dòng lệnh | Artisan | `bin/cake` |

Lỗi hay gặp: `patchEntity()` **không** lưu, phải gọi `save()` và kiểm tra kết quả, hoặc `saveOrFail()`. `matching()` có thể nhân dòng cha, cần `distinct()`. `updateAll()` không chạy callback. `ResultSet` của truy vấn là lười, chỉ chạy khi duyệt.

**Luyện:** [032](https://giathanh.github.io/senior-interview-prep/#q32) · [033](https://giathanh.github.io/senior-interview-prep/#q33) · [034](https://giathanh.github.io/senior-interview-prep/#q34) · [035](https://giathanh.github.io/senior-interview-prep/#q35) · [036](https://giathanh.github.io/senior-interview-prep/#q36) · [037](https://giathanh.github.io/senior-interview-prep/#q37) · [038](https://giathanh.github.io/senior-interview-prep/#q38) · [039](https://giathanh.github.io/senior-interview-prep/#q39) · [040](https://giathanh.github.io/senior-interview-prep/#q40) · [041](https://giathanh.github.io/senior-interview-prep/#q41) · [042](https://giathanh.github.io/senior-interview-prep/#q42)

## 13. Câu hỏi đào sâu

**`firstOrCreate` có an toàn khi đồng thời không?** Chỉ khi có unique index. Các bản gần đây dựa trên `createOrFirst` nên tự đọc lại khi trùng khóa. Không có index thì vẫn tạo hai dòng.

**Vì sao job nhận model lại báo `ModelNotFoundException`?** `SerializesModels` chỉ lưu ID rồi đọc lại. Bản ghi bị xóa, hoặc job chạy trước khi transaction commit.

**`Http::fake()` không khớp URL thì sao?** Request thật vẫn đi. Thêm `Http::preventStrayRequests()`.

**`dispatch()->afterResponse()` hay queue?** `afterResponse` chạy ngay trong worker FPM, mất nếu tiến trình chết, không retry. Chỉ cho việc nhỏ có thể bỏ.

**Khi nào viết SQL thô?** Báo cáo dùng window function, CTE hoặc cập nhật có điều kiện phức tạp. Vẫn dùng tham số ràng buộc và có test trên MySQL thật.

---

[Mục lục](README.md) · Trước: [Laravel 3: Queue, sự kiện, cache, test và triển khai](11-laravel-3-queue-van-hanh.md) · Tiếp: [MySQL 1: SQL thực hành](13-mysql-1-sql.md)

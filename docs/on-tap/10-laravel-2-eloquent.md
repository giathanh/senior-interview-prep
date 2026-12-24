# Laravel 2: Eloquent và migration

[Mục lục](README.md) · Trước: [Laravel 1: Route, controller, validation, phân quyền](09-laravel-1-http.md) · Tiếp: [Laravel 3: Queue, sự kiện, cache, test và triển khai](11-laravel-3-queue-van-hanh.md)

## 1. Model gọn và an toàn

```php
final class Order extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = ['note', 'shipping_address']; // user_id, status, total are set by code

    protected function casts(): array
    {
        return [
            'status' => OrderStatus::class,
            'shipping_address' => 'array',
            'paid_at' => 'immutable_datetime',
        ];
    }

    public function user(): BelongsTo { return $this->belongsTo(User::class); }
    public function items(): HasMany { return $this->hasMany(OrderItem::class); }

    /** Latest payment without loading all of them. */
    public function latestPayment(): HasOne { return $this->hasOne(Payment::class)->latestOfMany(); }

    #[Scope]
    protected function paidBetween(Builder $query, CarbonInterface $from, CarbonInterface $to): void
    {
        $query->where('status', OrderStatus::Paid)
            ->where('paid_at', '>=', $from)
            ->where('paid_at', '<', $to); // half-open range, no gap and no overlap
    }

    protected function reference(): Attribute
    {
        return Attribute::get(fn (): string => sprintf('ORD-%06d', $this->id));
    }
}
```

- Laravel 13 cho khai báo bằng attribute: `#[Fillable(['note'])]`, `#[Hidden(['password'])]`. Dạng thuộc tính `$fillable` vẫn dùng được.
- `$guarded = []` tiện nhưng mọi cột mới tự thành ghi được. Nếu chọn cách này thì tuyệt đối không truyền `$request->all()`.
- Cast `array` không phát hiện thay đổi bên trong khi sửa `$order->shipping_address['city'] = 'x'` (lỗi "Indirect modification"). Gán lại cả mảng hoặc dùng `AsArrayObject`.
- `$appends` chạy accessor cho **mọi** lần chuyển JSON, dễ sinh N+1.
- `$hidden` chỉ là lưới an toàn. Kiểm soát phản hồi bằng Resource.

## 2. Quan hệ

| Quan hệ | Khóa nằm ở | Ví dụ |
|---|---|---|
| `belongsTo` | Bảng hiện tại | Đơn thuộc khách |
| `hasOne`, `hasMany` | Bảng kia | Đơn có mặt hàng |
| `belongsToMany` | Bảng trung gian | Sản phẩm và thẻ |
| `hasManyThrough` | Qua bảng thứ ba | Quốc gia có bài viết qua người dùng |
| `morphTo`, `morphMany` | Cặp `*_type`, `*_id` | Bình luận cho bài và video |

**Bảng trung gian:** `attach` thêm và có thể trùng, `sync` làm khớp đúng danh sách và xóa phần thừa, `syncWithoutDetaching` chỉ thêm, `toggle` đảo. Luôn có unique index trên cặp khóa. Có dữ liệu riêng thì khai báo `withPivot` hoặc dùng model `Pivot`.

`$order->items` là collection đã nạp. `$order->items()` là truy vấn mới. `$order->items()->count()` chạy SQL, `$order->items->count()` đếm trong bộ nhớ.

`where` kết hợp `orWhere` trên quan hệ phải bọc nhóm, nếu không điều kiện thoát khỏi ràng buộc cha:

```php
// Wrong: WHERE user_id = ? AND status = 'paid' OR total > 100, leaks other users' orders
$user->orders()->where('status', 'paid')->orWhere('total', '>', 100)->get();

// Right: the OR stays inside parentheses
$user->orders()->where(fn (Builder $q) => $q->where('status', 'paid')->orWhere('total', '>', 100))->get();
```

## 3. Nạp dữ liệu

- `with` nạp trước, `load` nạp sau, `loadMissing` chỉ nạp phần thiếu.
- `withCount`, `withSum`, `withExists`, `withMax` thêm subquery, không nạp model.
- `with('items:id,order_id,quantity')` phải gồm **khóa ngoại**, nếu không quan hệ rỗng.
- Giới hạn số con của mỗi cha: từ Laravel 11, `with(['comments' => fn ($q) => $q->latest()->limit(3)])` hoạt động đúng theo từng cha nhờ window function.
- **Automatic eager loading** (`Model::automaticallyEagerLoadRelationships()`) tự nạp khi truy cập quan hệ trên một phần tử của tập. Tiện, nhưng vẫn nên khai báo `with` ở chỗ quan trọng để đọc mã là thấy.

**Phát hiện N+1:** `preventLazyLoading`, test đếm truy vấn, Telescope hoặc Pulse.

**Luyện:** [023](https://giathanh.github.io/senior-interview-prep/#q23) · [024](https://giathanh.github.io/senior-interview-prep/#q24)

## 4. Truy vấn nâng cao

```php
$report = Order::query()
    ->join('order_items', 'order_items.order_id', '=', 'orders.id')
    ->selectRaw('order_items.product_id, SUM(order_items.quantity) AS sold, COUNT(DISTINCT orders.id) AS orders')
    ->where('orders.status', 'paid')
    ->when($filters['from'] ?? null, fn (Builder $q, string $from) => $q->where('orders.created_at', '>=', $from))
    ->groupBy('order_items.product_id')
    ->havingRaw('SUM(order_items.quantity) >= ?', [2])
    ->orderByDesc('sold')
    ->toBase()   // plain rows: skip model hydration for reports
    ->get();
```

- `toBase()` tránh tạo model cho hàng nghìn dòng báo cáo, nhanh và ít bộ nhớ hơn.
- `value`, `pluck`, `exists`, `sole` lấy đúng thứ cần. `exists()` tốt hơn `count() > 0`.
- `firstOrFail` lấy dòng đầu. `sole` đòi hỏi **đúng một** dòng, thích hợp với thứ phải là duy nhất.
- `whereDate` và `whereYear` bọc hàm quanh cột, làm mất index. Dùng khoảng.
- `increment('views')` là cập nhật nguyên tử trong SQL. `$post->views++; $post->save()` thì không.

**Luyện:** [045](https://giathanh.github.io/senior-interview-prep/#q45) · [054](https://giathanh.github.io/senior-interview-prep/#q54)

## 5. Ghi dữ liệu an toàn

```php
// Conditional update: exactly one caller can move the order from pending to paid.
$updated = Order::query()
    ->whereKey($orderId)
    ->where('status', 'pending')
    ->update(['status' => 'paid', 'paid_at' => now()]);

if ($updated === 0) {
    // Already paid, cancelled or missing: read the current state and decide.
}
```

- `save()` chỉ ghi cột đã đổi (**dirty**). Hai người sửa hai cột khác nhau không đè nhau, cùng một cột thì người sau thắng.
- `update()` qua builder cập nhật `updated_at` nhưng **không** bắn event và không chạy cast lúc ghi.
- `refresh()` đọc lại chính model. `fresh()` trả model mới.
- `lockForUpdate()` chỉ có nghĩa **trong transaction**.
- `wasChanged()` sau khi lưu, `isDirty()` trước khi lưu, `getOriginal()` lấy giá trị cũ.

**Luyện:** [049](https://giathanh.github.io/senior-interview-prep/#q49) · [050](https://giathanh.github.io/senior-interview-prep/#q50) · [204](https://giathanh.github.io/senior-interview-prep/#q204)

## 6. Sự kiện model

- Observer tiện cho việc kỹ thuật như xóa cache, tạo slug.
- Đặt nghiệp vụ trong `saved` gây hiệu ứng ẩn: import 10.000 dòng gửi 10.000 mail.
- Observer cài `ShouldHandleEventsAfterCommit` để chạy sau commit.
- `saveQuietly()` và `withoutEvents()` tắt sự kiện khi cần, và là dấu hiệu nên xem lại thiết kế.

**Luyện:** [018](https://giathanh.github.io/senior-interview-prep/#q18) · [027](https://giathanh.github.io/senior-interview-prep/#q27)

## 7. Xử lý tập dữ liệu lớn

| Cách | Số truy vấn | Bộ nhớ | An toàn khi sửa dữ liệu đang lọc |
|---|---|---|---|
| `get()` | 1 | Tất cả | Có |
| `chunk(1000)` | N/1000, OFFSET | Một lô | **Không** |
| `chunkById(1000)` | N/1000, theo khóa | Một lô | Có |
| `lazyById(1000)` | Như trên | Một lô | Có |
| `cursor()` | 1 | Một model, cộng bộ đệm của driver | Có, giữ kết nối lâu |

```php
Order::query()
    ->where('status', 'pending')
    ->where('created_at', '<', now()->subDays(7))
    ->chunkById(500, function (Collection $orders): void {
        // Re-check the status: a customer may pay while this command runs.
        Order::whereKey($orders->modelKeys())
            ->where('status', 'pending')
            ->update(['status' => 'expired']);
    });
```

Truy vấn có `join` thì `chunkById` cần chỉ rõ cột: `chunkById(500, $cb, 'orders.id', 'id')`.

**Luyện:** [008](https://giathanh.github.io/senior-interview-prep/#q8) · [026](https://giathanh.github.io/senior-interview-prep/#q26)

## 8. Collection

Collection chạy trong PHP, query builder chạy trong DB. `Order::all()->where(...)` nạp cả bảng rồi mới lọc.

Phương thức nên thuộc: `map`, `filter`, `reject`, `groupBy`, `keyBy`, `pluck`, `sum`, `partition`, `flatMap`, `mapWithKeys`, `sortBy`, `unique`, `each`, `tap`, `pipe`, `reduce`, `contains`, `firstWhere`, `diffKeys`, `chunk`, `zip`.

`LazyCollection` chỉ tính khi cần, dựng từ generator, hợp để đọc file lớn.

## 9. Migration

- Mỗi migration một việc. Migration đã chạy ở production thì **không sửa**, viết cái mới.
- Không dùng model Eloquent trong migration, vì model sẽ đổi sau này. Dùng `DB::table`.
- Đổi cột bằng `change()` phải khai báo lại **mọi** thuộc tính như `nullable` và `default`, nếu không sẽ mất.
- Backfill dữ liệu lớn tách ra thành lệnh hoặc job chạy theo lô, không đặt trong migration.
- `schema:dump` gộp migration cũ để CI chạy nhanh hơn.
- `migrate --isolated` khi nhiều máy cùng deploy.
- `down()` ở production ít khi dùng thật. Ưu tiên **sửa tiến** bằng migration mới.

**Luyện:** [104](https://giathanh.github.io/senior-interview-prep/#q104) · [105](https://giathanh.github.io/senior-interview-prep/#q105)

## 10. Factory và seeder

```php
final class OrderFactory extends Factory
{
    protected $model = Order::class;

    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'status' => 'pending',
            'total' => fake()->numberBetween(10, 1000),
        ];
    }

    public function paid(): static
    {
        return $this->state(fn (): array => ['status' => 'paid', 'paid_at' => now()]);
    }
}
// Order::factory()->count(3)->paid()->for($user)->has(OrderItem::factory()->count(2), 'items')->create();
```

`recycle($user)` dùng lại một bản ghi cho mọi quan hệ, tránh mỗi đơn một người dùng khác nhau.

## 11. Hỏi nhanh

**Eloquent chậm hơn query builder vì sao?** Tạo object, cast, theo dõi thay đổi. Với vài trăm dòng thì không đáng kể.

**`has` khác `with`?** `has` lọc cha có con. `with` nạp con.

**Soft delete có cái giá gì?** Mọi truy vấn thêm điều kiện, unique bị ảnh hưởng, khóa ngoại không bảo vệ, bảng lớn dần. Nhiều trường hợp cột trạng thái hoặc bảng lưu trữ rõ hơn.

**Khi nào bỏ Eloquent?** Báo cáo phức tạp, cập nhật hàng loạt, đường nóng đã đo thấy chi phí hydrate.

**Luyện:** [223](https://giathanh.github.io/senior-interview-prep/#q223) · [232](https://giathanh.github.io/senior-interview-prep/#q232)

**UUID làm khóa trong Laravel?** Trait `HasUuids` sinh UUID có thứ tự thời gian. Vẫn lưu dạng chuỗi trên MySQL, nên cân nhắc kích thước index.

---

[Mục lục](README.md) · Trước: [Laravel 1: Route, controller, validation, phân quyền](09-laravel-1-http.md) · Tiếp: [Laravel 3: Queue, sự kiện, cache, test và triển khai](11-laravel-3-queue-van-hanh.md)

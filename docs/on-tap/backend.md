# Backend: từ cơ bản tới nâng cao

Tài liệu cho vị trí Senior PHP và Vue thiên về backend. Đọc theo thứ tự, vì mỗi chặng dùng lại kiến thức của chặng trước. Phần frontend nằm ở [frontend.md](frontend.md).

**Cách học một mục:** đọc phần giải thích, tự viết lại ví dụ mà không nhìn, rồi trả lời thành tiếng các câu ở dòng **Luyện** trước khi mở lời giải. Các số ở dòng đó dẫn tới bộ câu hỏi có sẵn.

**Đào sâu theo chương** ([mục lục và thứ tự ưu tiên](README.md)):

- PHP: [Cú pháp, kiểu, chuỗi và mảng](01-php-1-cu-phap.md) · [Lập trình hướng đối tượng](02-php-2-oop.md) · [Lỗi, file, dòng lệnh và gọi mạng](03-php-3-loi-va-io.md) · [Request, session, PDO và bảo mật ở mức ngôn ngữ](04-php-4-web-va-pdo.md) · [Các phiên bản 7.4 đến 8.6 và nâng cấp](05-php-5-phien-ban.md) · [Bên trong PHP và production](06-php-6-ben-trong.md) · [Bài luyện và câu hỏi phỏng vấn](07-php-7-bai-luyen.md)
- Kiến trúc mã: [OOP, design pattern và kiến trúc mã](08-kien-truc-ma.md)
- Laravel: [Route, controller, validation, phân quyền](09-laravel-1-http.md) · [Eloquent và migration](10-laravel-2-eloquent.md) · [Queue, sự kiện, cache, test và triển khai](11-laravel-3-queue-van-hanh.md) · [Chuyên sâu, kèm CakePHP](12-laravel-4-chuyen-sau.md)
- MySQL: [SQL thực hành](13-mysql-1-sql.md) · [Index, thiết kế và NoSQL](14-mysql-2-index-thiet-ke.md) · [Giao dịch và khóa, thực hành hai phiên](15-mysql-3-giao-dich.md) · [Vận hành, sự cố và các tình huống](16-mysql-4-van-hanh.md)
- API, bảo mật, phân tán, kiểm thử, Node: [Mạng, HTTP và thiết kế API](17-api-http.md) · [Bảo mật ứng dụng](18-bao-mat.md) · [Redis, hàng đợi và hệ phân tán](19-redis-queue-phan-tan.md) · [Kiểm thử và chất lượng mã backend](20-kiem-thu.md) · [Node.js và NestJS cho backend](21-nodejs.md)

| Chặng | Mục | Học xong bạn làm được |
|---|---|---|
| [1. Cơ bản](#chặng-1-cơ-bản) | 1–6 | Viết PHP và SQL đúng, giải thích được một request đi qua những đâu |
| [2. Trung cấp](#chặng-2-trung-cấp) | 7–14 | Xây một API Laravel an toàn, có test và truy vấn dùng đúng index |
| [3. Nâng cao](#chặng-3-nâng-cao) | 15–21 | Giữ dữ liệu đúng khi có đồng thời, retry, lỗi mạng và tải lớn |

Phiên bản tại ngày 24/12/2026: PHP 8.6 là bản mới nhất, Laravel 13 cần PHP 8.3 trở lên, MySQL 8.4 và 9.7 là hai bản LTS. MySQL 8.0 đã hết vòng đời từ tháng 4/2026. Laravel 12 chỉ còn nhận bản vá bảo mật, đến 24/2/2027.

---

# Chặng 1. Cơ bản

## 1. Kiểu dữ liệu và so sánh trong PHP

PHP tự ép kiểu khi hai vế của `==` khác kiểu. Từ PHP 8, so số với chuỗi không phải số sẽ đổi số thành chuỗi, nên `0 == "a"` là `false`. Hai chuỗi trông giống số thì vẫn được so như số.

```php
<?php
declare(strict_types=1);

var_dump(0 == "a");        // false since PHP 8 (true in PHP 7)
var_dump("10" == "1e1");   // true: both are numeric strings
var_dump(null == false);   // true
var_dump("0" == false);    // true: "0" is falsy
var_dump("10" === "1e1");  // false: strict comparison never juggles types
```

- Mặc định dùng `===`. Với `in_array` và `array_search`, truyền `true` ở tham số thứ ba.
- `strict_types=1` áp dụng cho các lời gọi hàm **viết trong file đó**, không áp dụng cho file khác gọi vào. Ngoại lệ duy nhất là `int` vẫn được nhận ở chỗ cần `float`.
- `isset($a['x'])` trả `false` cả khi khóa không có lẫn khi giá trị là `null`. Muốn biết client có gửi khóa hay không thì dùng `array_key_exists`.
- `empty("0")` là `true`, nên đừng dùng `empty` để kiểm tra số lượng hoặc mã bưu chính.

**Tiền không dùng float.** Số nhị phân không biểu diễn chính xác được 0,29:

```php
<?php
var_dump((int) (0.29 * 100)); // int(28), one cent is gone
var_dump(0.1 + 0.2 == 0.3);   // false
```

Lưu tiền bằng số nguyên theo đơn vị nhỏ nhất, hoặc `DECIMAL` trong cơ sở dữ liệu, và luôn đi kèm mã tiền tệ.

**Luyện:** [001](https://giathanh.github.io/senior-interview-prep/#q1) · [002](https://giathanh.github.io/senior-interview-prep/#q2) · [003](https://giathanh.github.io/senior-interview-prep/#q3) · [167](https://giathanh.github.io/senior-interview-prep/#q167)

## 2. Giá trị, tham chiếu và mảng

Mảng được truyền theo giá trị nhưng dùng copy-on-write: PHP chỉ sao chép khi có bên sửa. Với object, thứ được sao chép là **handle**. Vì vậy hàm sửa thuộc tính thì bên ngoài thấy, còn gán biến sang object mới thì bên ngoài không thấy.

```php
<?php
function rename_it(stdClass $user): void {
    $user->name = 'changed';    // same object, the caller sees this
    $user = new stdClass();     // rebinds the local variable only
    $user->name = 'invisible';
}

$u = new stdClass();
$u->name = 'original';
rename_it($u);
echo $u->name, PHP_EOL; // changed
```

Bẫy kinh điển là tham chiếu còn sống sau `foreach`:

```php
<?php
$a = [1, 2, 3];
foreach ($a as &$v) {}
foreach ($a as $v) {}      // $v still points at $a[2]
echo implode(',', $a), PHP_EOL; // 1,2,2

unset($v); // always break the reference right after the first loop
```

Ba khác biệt hay bị hỏi khi thao tác mảng:

| Thao tác | Kết quả cần nhớ |
|---|---|
| `array_merge([5=>'x'], [5=>'y'])` | Đánh lại khóa số: `[0=>'x', 1=>'y']` |
| `[5=>'x'] + [5=>'y']` | Giữ khóa và giá trị bên trái: `[5=>'x']` |
| `array_filter([1, 0, 2])` | Giữ khóa cũ. `json_encode` sẽ ra object `{"0":1,"2":2}`, cần bọc `array_values` |

**Luyện:** [006](https://giathanh.github.io/senior-interview-prep/#q6)

## 3. OOP nền tảng

- **Interface** mô tả việc một lớp cam kết làm được. **Abstract class** chia sẻ trạng thái và một phần cài đặt cho các lớp cùng họ. **Trait** chỉ chép mã vào lớp, không tạo ra kiểu để type-hint.
- `private` chỉ thấy trong chính lớp khai báo, `protected` thấy cả ở lớp con.
- `self::` gắn với lớp **viết** dòng mã đó. `static::` gắn với lớp **được gọi** lúc chạy (late static binding).
- Ưu tiên composition hơn kế thừa. Kế thừa chỉ hợp khi lớp con thay được lớp cha ở mọi nơi.

```php
<?php
class Model {
    public static function viaSelf(): string   { return (new self())::class; }
    public static function viaStatic(): string { return (new static())::class; }
}
class Order extends Model {}

echo Order::viaSelf(), ' ', Order::viaStatic(), PHP_EOL; // Model Order
```

**Luyện:** [005](https://giathanh.github.io/senior-interview-prep/#q5) · [213](https://giathanh.github.io/senior-interview-prep/#q213)

## 4. Lỗi và ngoại lệ

`Throwable` là gốc, chia thành `Error` (lỗi lập trình như `TypeError`) và `Exception` (tình huống ứng dụng dự kiến được).

- Bắt ngoại lệ **cụ thể**, ở nơi có thể làm gì đó: thử lại, đổi sang phản hồi phù hợp hoặc bổ sung ngữ cảnh.
- Khi bọc lại, truyền lỗi gốc vào `previous` để không mất stack trace.
- `catch (Throwable)` chỉ nên có ở ranh giới ngoài cùng, như exception handler hoặc vòng lặp worker, để ghi log rồi trả lỗi chung.
- `finally` chạy cả khi có lỗi, dùng để trả tài nguyên.

```php
try {
    $gateway->charge($payment);
} catch (ConnectionException $e) {
    // The charge may have succeeded: mark as unknown, never as failed.
    throw new PaymentResultUnknown($payment->id, previous: $e);
}
```

Chi tiết ở ví dụ trên phân biệt senior với junior. Timeout khi gọi thanh toán nghĩa là **không biết kết quả**, không phải thất bại.

**Luyện:** [007](https://giathanh.github.io/senior-interview-prep/#q7)

## 5. Một request đi qua những đâu

```text
Browser → DNS → TLS → CDN/Load balancer → Nginx → PHP-FPM worker → Laravel → MySQL/Redis
                                                        ↑ mỗi worker xử lý một request tại một thời điểm
```

PHP-FPM theo mô hình **shared nothing**: hết request thì biến và object bị hủy, nên trạng thái phải nằm ở DB, Redis hoặc session. Queue worker và Laravel Octane phá giả định này, vì tiến trình sống qua nhiều job hoặc request. OPcache giữ bytecode đã biên dịch, nên triển khai xong thường phải reload FPM.

**HTTP cần nắm:**

| Phương thức | Safe | Idempotent | Dùng khi |
|---|---|---|---|
| GET | Có | Có | Đọc |
| PUT | Không | Có | Thay toàn bộ tài nguyên |
| PATCH | Không | Không bảo đảm | Sửa một phần |
| POST | Không | Không | Tạo mới, chạy hành động |
| DELETE | Không | Có | Xóa |

Idempotent nói về **trạng thái server** sau nhiều lần gọi, không phải mã phản hồi. DELETE lần hai trả 404 vẫn là idempotent.

Mã trạng thái hay nhầm: `401` chưa xác thực được, `403` biết bạn là ai nhưng không cho phép, `404` có thể dùng để giấu sự tồn tại của tài nguyên thuộc tenant khác, `409` xung đột trạng thái, `422` dữ liệu sai quy tắc, `429` gọi quá nhiều.

**Composer:** `composer.json` khai báo khoảng phiên bản, `composer.lock` ghi đúng phiên bản đã giải. CI và production chạy `composer install`. Chỉ chạy `composer update` khi chủ động nâng cấp.

**Luyện:** [009](https://giathanh.github.io/senior-interview-prep/#q9) · [010](https://giathanh.github.io/senior-interview-prep/#q10) · [011](https://giathanh.github.io/senior-interview-prep/#q11) · [055](https://giathanh.github.io/senior-interview-prep/#q55) · [057](https://giathanh.github.io/senior-interview-prep/#q57)

## 6. SQL căn bản

Thứ tự xử lý logic giải thích được hầu hết lỗi khó hiểu:

```text
FROM/JOIN → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT
```

Vì `WHERE` chạy trước `SELECT` nên không dùng được alias của cột tính toán. Vì `WHERE` chạy trước `GROUP BY` nên điều kiện trên tổng phải đặt ở `HAVING`.

**Bẫy 1: LEFT JOIN mất dòng cha.** Điều kiện trên bảng con đặt ở `WHERE` sẽ loại các dòng `NULL`.

```sql
-- Wrong: customers without a paid order disappear
SELECT c.id, o.id FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.status = 'paid';

-- Right: the filter belongs to the join condition
SELECT c.id, o.id FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id AND o.status = 'paid';
```

**Bẫy 2: join hai bảng con làm nhân dòng.** Đơn có 2 mặt hàng và 2 lần thanh toán sinh ra 4 dòng, nên `SUM` tăng gấp đôi. Hãy tổng hợp từng bảng con trong subquery rồi mới join.

**Bẫy 3: NULL.** `NULL = NULL` cho ra `NULL`, phải dùng `IS NULL`. `NOT IN (subquery)` không trả dòng nào nếu subquery có một giá trị `NULL`, nên dùng `NOT EXISTS`.

**Luyện:** [046](https://giathanh.github.io/senior-interview-prep/#q46) · [054](https://giathanh.github.io/senior-interview-prep/#q54) · [053](https://giathanh.github.io/senior-interview-prep/#q53)

### Tự kiểm tra chặng 1

- [ ] Giải thích vì sao `(int)(0.29 * 100)` ra 28 và cách lưu tiền.
- [ ] Vẽ đường đi của một request và chỉ ra chỗ trạng thái được lưu.
- [ ] Viết truy vấn lấy mọi khách kèm tổng tiền đã trả, gồm cả khách chưa mua.
- [ ] Phân biệt 401, 403, 404, 409 và 422 bằng ví dụ trong một API đơn hàng.

---

# Chặng 2. Trung cấp

## 7. PHP hiện đại và bộ nhớ

Những tính năng nên dùng hằng ngày:

| Từ bản | Tính năng | Dùng để |
|---|---|---|
| 8.0 | Constructor promotion, `match`, named arguments, `?->` | Bớt mã lặp. `match` so bằng `===` và ném lỗi khi thiếu nhánh |
| 8.1 | Enum, thuộc tính `readonly`, `never` | Trạng thái nghiệp vụ có kiểu, DTO bất biến |
| 8.2 | `readonly class` | DTO gọn hơn |
| 8.3 | Hằng số lớp có kiểu, `#[\Override]` | Phát hiện sớm khi lớp cha đổi tên phương thức |
| 8.4 | Property hooks, asymmetric visibility | Bớt getter và setter |
| 8.5 | Toán tử pipe `\|>`, `clone` kèm sửa thuộc tính | Chuỗi biến đổi dễ đọc, viết `withX()` gọn |
| 8.6 | Partial function application, giá trị mặc định cho thuộc tính `readonly` | Tạo closure từ hàm có sẵn |

```php
<?php
declare(strict_types=1);

enum OrderStatus: string {
    case Pending = 'pending';
    case Paid = 'paid';
    case Cancelled = 'cancelled';

    // Business rule lives next to the state it protects.
    public function canMoveTo(self $next): bool {
        return match ($this) {
            self::Pending => in_array($next, [self::Paid, self::Cancelled], true),
            self::Paid, self::Cancelled => false,
        };
    }
}

final readonly class Money {
    public function __construct(public int $amount, public string $currency) {}

    public function add(self $other): self {
        if ($this->currency !== $other->currency) {
            throw new InvalidArgumentException('Currency mismatch');
        }
        return new self($this->amount + $other->amount, $this->currency);
    }
}

var_dump(OrderStatus::Paid->canMoveTo(OrderStatus::Pending)); // false
echo (new Money(1000, 'VND'))->add(new Money(500, 'VND'))->amount, PHP_EOL; // 1500
```

`readonly` chỉ chặn gán lại thuộc tính. Object nằm bên trong vẫn sửa được.

**Generator** trả từng phần tử thay vì dựng cả mảng. Khi chạy thử trên PHP 8.3, `range(1, 1000000)` tốn khoảng 16 MB, còn generator tương đương chỉ khoảng 36 KB.

```php
<?php
/** @return Generator<int, list<string|null>> */
function read_csv(string $path): Generator {
    $handle = fopen($path, 'rb') ?: throw new RuntimeException("Cannot open {$path}");
    try {
        while (($row = fgetcsv($handle, escape: '')) !== false) {
            yield $row; // only one row in memory at a time
        }
    } finally {
        fclose($handle); // runs even if the consumer stops early
    }
}
```

**Luyện:** [004](https://giathanh.github.io/senior-interview-prep/#q4) · [008](https://giathanh.github.io/senior-interview-prep/#q8) · [012](https://giathanh.github.io/senior-interview-prep/#q12) · [212](https://giathanh.github.io/senior-interview-prep/#q212)

## 8. SOLID, DI và design pattern

Đừng đọc định nghĩa. Hãy kể bằng một tính năng thật, ví dụ thanh toán:

| Nguyên tắc | Dấu hiệu vi phạm | Cách sửa |
|---|---|---|
| S | Controller vừa validate, tính phí, gọi cổng, gửi mail | Tách thành Form Request, action, job |
| O | Thêm cổng thanh toán phải sửa chuỗi `if` | Thêm một lớp cài `PaymentGateway` |
| L | Lớp con ném `NotSupported` cho hoàn tiền | Tách interface `Refundable` |
| I | Interface 12 phương thức, mỗi lớp chỉ dùng 3 | Chia theo nhu cầu của bên gọi |
| D | Service tự `new StripeClient()` | Nhận interface qua constructor |

**DI và service locator:** với DI, nhìn constructor là biết lớp cần gì. Gọi `app(X::class)` giữa hàm là service locator, giấu phụ thuộc và làm test khó hơn.

**Chọn pattern theo thứ thay đổi:**
- Thuật toán thay đổi: **Strategy**, ví dụ cách tính phí ship.
- Giao diện bên thứ ba không khớp: **Adapter**.
- Cần thêm hành vi bọc ngoài như log hoặc cache: **Decorator**.
- Cách tạo object phức tạp hoặc phụ thuộc cấu hình: **Factory**.

Chỉ có một cách cài và chưa có dấu hiệu sẽ có cách thứ hai thì đừng thêm tầng. Bọc Repository quanh mọi model Eloquent là ví dụ hay bị hỏi: nó đáng làm khi truy vấn phức tạp hoặc có nhiều nguồn dữ liệu, không đáng khi chỉ chuyển tiếp `find()` và `save()`.

**Luyện:** [013](https://giathanh.github.io/senior-interview-prep/#q13) · [014](https://giathanh.github.io/senior-interview-prep/#q14) · [015](https://giathanh.github.io/senior-interview-prep/#q15) · [016](https://giathanh.github.io/senior-interview-prep/#q16) · [017](https://giathanh.github.io/senior-interview-prep/#q17) · [018](https://giathanh.github.io/senior-interview-prep/#q18)

## 9. Laravel: vòng đời request và container

```text
public/index.php → bootstrap/app.php → service providers (register hết, rồi mới boot)
  → global middleware → route → route middleware
  → Form Request (authorize + rules) → controller → action → API Resource → response
```

- `register()` chỉ khai báo binding, vì provider khác có thể chưa sẵn sàng. `boot()` mới dùng service đã đăng ký.
- `bind` tạo mới mỗi lần resolve. `singleton` giữ suốt đời tiến trình. `scoped` giữ trong một request hoặc một job.
- Với queue worker và Octane, `singleton` chứa user hoặc tenant sẽ **rò dữ liệu sang request sau**. Dùng `scoped`.
- `config:cache` khiến `env()` ngoài thư mục `config/` trả `null` nếu biến chỉ có trong `.env`. Chỉ gọi `env()` trong file config.
- Từ Laravel 11 không còn `Http\Kernel`. Middleware, exception và route khai báo trong `bootstrap/app.php`, lịch chạy nằm ở `routes/console.php`.

Phân chia trách nhiệm cho một endpoint ghi:

```php
final class StoreOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('create', Order::class);
    }

    protected function prepareForValidation(): void
    {
        // Without this check, every request missing the header would share one empty key.
        $this->merge(['idempotency_key' => $this->header('Idempotency-Key')]);
    }

    public function rules(): array
    {
        return [
            'idempotency_key' => ['required', 'uuid'],
            'items' => ['required', 'array', 'min:1', 'max:100'],
            'items.*.product_id' => ['required', 'integer', 'distinct'],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:999'],
        ];
    }
}

final class OrderController
{
    public function store(StoreOrderRequest $request, PlaceOrder $placeOrder): JsonResponse
    {
        // The controller only translates HTTP to a use case and back.
        $order = $placeOrder->handle(
            user: $request->user(),
            idempotencyKey: $request->validated('idempotency_key'),
            items: $request->validated('items'),
        );

        return OrderResource::make($order)->response()->setStatusCode(201);
    }
}
```

`PlaceOrder` được viết đầy đủ ở [mục 16](#16-idempotency-và-chống-bán-vượt-tồn).

**Luyện:** [019](https://giathanh.github.io/senior-interview-prep/#q19) · [020](https://giathanh.github.io/senior-interview-prep/#q20) · [021](https://giathanh.github.io/senior-interview-prep/#q21) · [022](https://giathanh.github.io/senior-interview-prep/#q22) · [030](https://giathanh.github.io/senior-interview-prep/#q30) · [031](https://giathanh.github.io/senior-interview-prep/#q31) · [219](https://giathanh.github.io/senior-interview-prep/#q219)

## 10. Eloquent

**N+1:** lặp 50 đơn rồi đọc `$order->customer` tạo 1 + 50 truy vấn. Nạp trước bằng `with()`, chỉ lấy cột cần dùng, và bật chặn lazy loading ngoài production:

```php
// AppServiceProvider::boot()
Model::shouldBeStrict(! app()->isProduction());

$orders = Order::query()
    ->select(['id', 'user_id', 'status', 'total', 'created_at'])
    ->with('user:id,name')        // one extra query instead of N
    ->withCount('items')          // a subquery, does not load the items
    ->latest('id')
    ->cursorPaginate(50);
```

`shouldBeStrict` chặn lazy loading, chặn việc âm thầm bỏ qua trường không fillable, và báo lỗi khi đọc cột chưa select.

Phân biệt bốn cách lấy quan hệ:

| Cách | Lọc cha | Nạp con |
|---|---|---|
| `with(['orders' => $f])` | Không | Có, đã lọc |
| `whereHas('orders', $f)` | Có | Không |
| `withWhereHas('orders', $f)` | Có | Có, cùng điều kiện |
| `join` | Có | Không, có thể nhân dòng cha |

- `update()` trên query builder **không** bắn model event và không qua cast `set`. Nó nhanh, nhưng hãy kiểm tra observer trước khi đổi.
- `chunk()` dùng OFFSET, nên vừa duyệt vừa sửa cột lọc sẽ bỏ sót dòng. Dùng `chunkById()` hoặc `lazyById()`.
- Chỉ ghi `$request->validated()`. Các cột như `user_id`, `role`, `status` phải do server gán.

**Luyện:** [023](https://giathanh.github.io/senior-interview-prep/#q23) · [024](https://giathanh.github.io/senior-interview-prep/#q24) · [025](https://giathanh.github.io/senior-interview-prep/#q25) · [026](https://giathanh.github.io/senior-interview-prep/#q26)

## 11. Index và EXPLAIN

Index InnoDB là cây B+. Khóa chính chính là bảng (clustered index). Index phụ lưu giá trị cột cùng **khóa chính**, rồi dùng khóa đó tra ngược lại bảng. Vì vậy khóa chính ngắn và tăng dần có lợi cho mọi index khác.

**Thứ tự cột trong index ghép:** cột so bằng trước, rồi cột sắp xếp, cuối cùng là cột lọc theo khoảng. Index `(a, b, c)` phục vụ điều kiện trên `a`, `a,b` hoặc `a,b,c`, và thường không giúp được điều kiện chỉ có `b`.

```sql
CREATE INDEX idx_orders_customer_status_created
    ON orders (customer_id, status, created_at);

EXPLAIN ANALYZE
SELECT id, total, created_at FROM orders
WHERE customer_id = 42 AND status = 'paid'
ORDER BY created_at DESC LIMIT 20;
```

Kết quả chạy thử trên MySQL 8.0.46 với 200.000 dòng:

| | Trước khi có index | Sau khi có index |
|---|---|---|
| Kế hoạch | Table scan, filter, sort | Index lookup (reverse), không sort |
| Số dòng đọc | 200.000 | 20 |
| Thời gian | khoảng 64 ms | khoảng 0,1 ms |

Đổi sang `status IN ('paid', 'pending')` thì bước `Sort` xuất hiện lại, vì dữ liệu chỉ có thứ tự trong từng giá trị `status`.

**Đọc `EXPLAIN ANALYZE`** từ trong ra ngoài. Tìm nơi `rows` thực tế lệch xa ước lượng, nơi `loops` lớn, và nơi đọc nhiều dòng nhưng giữ lại ít.

**Vì sao có index mà vẫn full scan:**
- Bọc hàm quanh cột: `DATE(created_at) = '2026-03-01'`. Đổi thành `created_at >= '2026-03-01' AND created_at < '2026-03-02'`.
- So cột chuỗi với số: `phone = 912345678` buộc MySQL đổi kiểu từng dòng.
- `LIKE '%abc'`, vì không biết tiền tố.
- Điều kiện khớp phần lớn bảng, khi đó quét cả bảng rẻ hơn.

**Phân trang sâu:** `OFFSET 200000` vẫn phải đi qua 200.000 mục trước đó. Dùng keyset với cột phụ để phá hòa:

```sql
SELECT id, created_at, total FROM orders
WHERE customer_id = 42 AND status = 'paid'
  AND (created_at < '2026-03-01 10:00:00'
       OR (created_at = '2026-03-01 10:00:00' AND id < 900))
ORDER BY created_at DESC, id DESC LIMIT 20;
```

Index không miễn phí. Mỗi index làm chậm thao tác ghi và chiếm bộ nhớ, nên hãy bỏ index trùng tiền tố.

**Luyện:** [043](https://giathanh.github.io/senior-interview-prep/#q43) · [044](https://giathanh.github.io/senior-interview-prep/#q44) · [045](https://giathanh.github.io/senior-interview-prep/#q45) · [047](https://giathanh.github.io/senior-interview-prep/#q47) · [232](https://giathanh.github.io/senior-interview-prep/#q232)

## 12. Transaction và ACID

- **Atomicity:** thành công hết hoặc không có gì.
- **Consistency:** ràng buộc vẫn đúng sau commit.
- **Isolation:** giao dịch đồng thời không thấy trạng thái dở dang, mức độ tùy isolation level.
- **Durability:** đã commit thì không mất khi sập máy.

Quy tắc thực hành:
1. Giữ transaction **ngắn**. Không gọi HTTP, không gửi mail bên trong.
2. Tác dụng phụ ngoài DB chạy **sau commit**, bằng `->afterCommit()` hoặc outbox.
3. `DB::transaction($callback, attempts: 3)` chạy lại **cả closure** khi gặp deadlock, nên closure không được có tác dụng phụ.
4. Transaction lồng nhau trong Laravel là savepoint. Chỉ lớp ngoài cùng mới commit thật.
5. Lệnh DDL trong MySQL tự commit ngầm. Đừng trộn `ALTER TABLE` vào transaction dữ liệu.

**Luyện:** [027](https://giathanh.github.io/senior-interview-prep/#q27) · [221](https://giathanh.github.io/senior-interview-prep/#q221) · [223](https://giathanh.github.io/senior-interview-prep/#q223)

## 13. Xác thực, phân quyền và bảo mật API

| Cơ chế | Hợp với | Cần lưu ý |
|---|---|---|
| Session cookie, Sanctum SPA | SPA cùng site với API | Cần chống CSRF, thu hồi dễ |
| Sanctum token | App mobile, tích hợp đơn giản | Token lưu dạng hash trong DB, thu hồi được |
| JWT | Nhiều service cần tự xác minh | Khó thu hồi. Để hạn ngắn kèm refresh token |
| OAuth 2.0 + PKCE | Bên thứ ba truy cập thay người dùng | OAuth là ủy quyền. Đăng nhập cần thêm OpenID Connect |

**Danh sách phòng thủ:**
- **SQL injection:** dùng tham số ràng buộc. Tên cột và chiều sắp xếp không bind được nên phải so với danh sách cho phép.
- **XSS:** escape theo ngữ cảnh khi **xuất ra**. `{!! !!}` và `v-html` chỉ dùng với HTML đã làm sạch.
- **CSRF:** cần khi trình duyệt tự gửi cookie. CORS **không** thay được CSRF, vì nó chỉ quyết định script ở origin khác có đọc được phản hồi không.
- **IDOR:** luôn lọc theo chủ sở hữu, ví dụ `$user->orders()->findOrFail($id)`, rồi mới xét policy.
- **Mật khẩu:** `Hash::make` (bcrypt hoặc Argon2id), giới hạn số lần thử theo cả tài khoản lẫn IP.
- **SSRF:** URL do người dùng nhập phải chặn IP nội bộ sau khi phân giải DNS và chặn chuyển hướng.
- **unserialize:** không bao giờ dùng với dữ liệu người dùng. Dùng JSON.

Xác minh webhook phải tính chữ ký trên **body thô** và so sánh với thời gian cố định:

```php
<?php
function verify_webhook(string $rawBody, string $timestamp, string $signature, string $secret): bool
{
    // Reject old deliveries to limit replay attacks.
    if (! ctype_digit($timestamp) || abs(time() - (int) $timestamp) > 300) {
        return false;
    }
    $expected = hash_hmac('sha256', $timestamp . '.' . $rawBody, $secret);

    return hash_equals($expected, $signature); // constant-time comparison
}

$t = (string) time();
$sig = hash_hmac('sha256', $t . '.{"id":1}', 'secret');
var_dump(verify_webhook('{"id":1}', $t, $sig, 'secret'));  // true
var_dump(verify_webhook('{"id": 1}', $t, $sig, 'secret')); // false: re-encoded body
```

**Luyện:** [058](https://giathanh.github.io/senior-interview-prep/#q58) · [059](https://giathanh.github.io/senior-interview-prep/#q59) · [060](https://giathanh.github.io/senior-interview-prep/#q60) · [061](https://giathanh.github.io/senior-interview-prep/#q61) · [062](https://giathanh.github.io/senior-interview-prep/#q62) · [063](https://giathanh.github.io/senior-interview-prep/#q63) · [064](https://giathanh.github.io/senior-interview-prep/#q64) · [211](https://giathanh.github.io/senior-interview-prep/#q211) · [215](https://giathanh.github.io/senior-interview-prep/#q215) · [216](https://giathanh.github.io/senior-interview-prep/#q216)

## 14. Kiểm thử

Chọn loại test theo **rủi ro** cần chặn:

| Loại | Chứng minh | Ví dụ với checkout |
|---|---|---|
| Unit | Quy tắc tính toán | Giảm giá, làm tròn thuế |
| Feature | HTTP, validate, quyền và DB phối hợp đúng | Tạo đơn trừ kho, người khác nhận 404 |
| Integration | Mã của mình chạy đúng với MySQL hoặc Redis thật | Khóa, unique index, JSON query |
| E2E | Luồng sống còn chạy trên trình duyệt | Thêm vào giỏ rồi thanh toán |

- Mock ở **ranh giới hệ thống** như cổng thanh toán. Mock chính lớp đang kiểm tra thì test chỉ xác nhận cách viết.
- `Queue::fake()` chứng minh job **đã được đẩy**, không chứng minh job chạy đúng. Cần test riêng gọi `handle()`.
- SQLite in-memory không có khóa dòng như InnoDB. Test đồng thời phải chạy trên MySQL.
- Test lúc xanh lúc đỏ thường do thời gian, thứ tự chạy hoặc dữ liệu dùng chung. Đóng băng thời gian bằng `$this->travelTo()`.

```php
public function test_user_cannot_read_another_users_order(): void
{
    $order = Order::factory()->create();

    $this->actingAs(User::factory()->create())
        ->getJson("/api/orders/{$order->id}")
        ->assertNotFound(); // 404 does not reveal that the order exists
}
```

**Luyện:** [081](https://giathanh.github.io/senior-interview-prep/#q81) · [082](https://giathanh.github.io/senior-interview-prep/#q82) · [083](https://giathanh.github.io/senior-interview-prep/#q83) · [084](https://giathanh.github.io/senior-interview-prep/#q84) · [086](https://giathanh.github.io/senior-interview-prep/#q86) · [087](https://giathanh.github.io/senior-interview-prep/#q87)

### Tự kiểm tra chặng 2

- [ ] Viết endpoint `POST /orders` có validate, phân quyền, resource và feature test.
- [ ] Cho một truy vấn chậm, đọc `EXPLAIN ANALYZE` và giải thích index bạn chọn theo thứ tự cột.
- [ ] Giải thích vì sao CORS không ngăn được CSRF.
- [ ] Nêu một chỗ bạn **không** áp dụng design pattern và lý do.

---

# Chặng 3. Nâng cao

## 15. Isolation level, khóa và deadlock

| Mức | Dirty read | Non-repeatable read | Phantom |
|---|---|---|---|
| READ COMMITTED | Không | Có thể | Có thể |
| REPEATABLE READ (mặc định của InnoDB) | Không | Không | Phần lớn bị chặn |
| SERIALIZABLE | Không | Không | Không |

Trong REPEATABLE READ, `SELECT` thường đọc từ **snapshot** tạo ở lần đọc đầu tiên. `UPDATE` và `SELECT ... FOR UPDATE` lại đọc **bản mới nhất đã commit**. Trộn hai kiểu đọc này trong một transaction là nguồn của nhiều lỗi khó hiểu.

**Lost update:** hai request cùng đọc tồn kho 1, cùng tính 1 − 1 rồi cùng ghi 0. Bán hai món dù chỉ có một. REPEATABLE READ của MySQL không chặn lỗi này.

| Cách xử lý | Khi nào chọn |
|---|---|
| `UPDATE ... SET stock = stock - 1 WHERE id = ? AND stock >= 1` rồi kiểm tra số dòng | Quy tắc nằm gọn trong một câu lệnh. Nên thử đầu tiên |
| Pessimistic: `SELECT ... FOR UPDATE` | Phải đọc, tính toán nhiều bước rồi ghi, xung đột thường xuyên |
| Optimistic: cột `version` | Xung đột hiếm, người dùng sửa form lâu |

**InnoDB khóa mục index chứ không khóa "dòng thỏa điều kiện".** `UPDATE` không có index phù hợp sẽ khóa gần như cả bảng. `FOR UPDATE` trên dòng **chưa tồn tại** giữ gap lock, và hai giao dịch cùng giữ gap rồi cùng `INSERT` sẽ deadlock.

**Giảm deadlock:** khóa theo thứ tự cố định (ví dụ ID tăng dần), giữ transaction ngắn, có index đúng, và **thử lại** vì deadlock không loại bỏ hết được. Xem lần gần nhất bằng `SHOW ENGINE INNODB STATUS`.

> **English:** "I'd start with a single atomic UPDATE that checks stock in the WHERE clause. If the rule needs several reads, I'd take row locks in a consistent order and retry on deadlock."

**Luyện:** [048](https://giathanh.github.io/senior-interview-prep/#q48) · [049](https://giathanh.github.io/senior-interview-prep/#q49) · [050](https://giathanh.github.io/senior-interview-prep/#q50) · [051](https://giathanh.github.io/senior-interview-prep/#q51) · [129](https://giathanh.github.io/senior-interview-prep/#q129)

## 16. Idempotency và chống bán vượt tồn

Client mất phản hồi sẽ gửi lại. Server cần nhận ra đó là **cùng một ý định**. Client sinh `Idempotency-Key`, server lưu key trong cùng transaction với đơn hàng, và unique index là chốt chặn cuối.

```php
final class PlaceOrder
{
    /** @param list<array{product_id: int, quantity: int}> $items */
    public function handle(User $user, string $idempotencyKey, array $items): Order
    {
        // Lock products in a stable order so two carts cannot deadlock each other.
        usort($items, fn (array $a, array $b) => $a['product_id'] <=> $b['product_id']);

        return DB::transaction(function () use ($user, $idempotencyKey, $items): Order {
            // Serialize checkouts of one user. The row exists, so no gap lock is taken.
            User::query()->whereKey($user->id)->lockForUpdate()->firstOrFail();

            $existing = Order::query()
                ->where('user_id', $user->id)
                ->where('idempotency_key', $idempotencyKey)
                ->first();
            if ($existing !== null) {
                return $existing; // same intent, same result
            }

            $total = 0;
            foreach ($items as $item) {
                // Atomic check-and-decrement: zero affected rows means out of stock.
                $affected = Product::query()
                    ->whereKey($item['product_id'])
                    ->where('stock', '>=', $item['quantity'])
                    ->decrement('stock', $item['quantity']);
                if ($affected === 0) {
                    throw new OutOfStock($item['product_id']);
                }
                // Never trust a price sent by the client.
                $price = Product::query()->whereKey($item['product_id'])->value('price');
                $total += $price * $item['quantity'];
            }

            $order = new Order();
            $order->forceFill([
                'user_id' => $user->id,
                'idempotency_key' => $idempotencyKey,
                'status' => 'pending',
                'total' => $total,
            ])->save();

            return $order;
        }, attempts: 3);
    }
}
```

Bảng `orders` cần `UNIQUE (user_id, idempotency_key)`. Ví dụ rút gọn phần lưu chi tiết đơn.

Phần người phỏng vấn thường hỏi tiếp:
- **Cùng key nhưng khác nội dung?** Lưu hash của body và trả `422` khi không khớp.
- **Giữ key bao lâu?** Lâu hơn cửa sổ retry của client, thường là 24 giờ trở lên.
- **Gọi cổng thanh toán ở đâu?** Ngoài transaction, và truyền key ổn định của lần thu tiền sang cổng.

**Luyện:** [056](https://giathanh.github.io/senior-interview-prep/#q56) · [127](https://giathanh.github.io/senior-interview-prep/#q127) · [028](https://giathanh.github.io/senior-interview-prep/#q28) · [063](https://giathanh.github.io/senior-interview-prep/#q63)

## 17. Queue, retry và outbox

Hàng đợi phổ biến bảo đảm **at-least-once**, nên job có thể chạy hai lần. Hãy viết mọi job sao cho chạy lại vẫn an toàn.

Ba con số phải khớp nhau trong Laravel:

```text
timeout của HTTP client  <  $timeout của job  <  retry_after của connection
```

Nếu `retry_after` ngắn hơn thời gian chạy thật, một worker khác nhận lại job khi job đầu **vẫn đang chạy**.

- `ShouldBeUnique` giảm job trùng trong hàng đợi. Nó không thay cho idempotency, vì khóa có thể hết hạn.
- Retry dùng backoff tăng dần kèm **jitter**. Lỗi vĩnh viễn như 422 phải `fail()` ngay.
- Payload chỉ nên chứa ID. Khi đổi cấu trúc job, worker mới phải đọc được payload cũ còn nằm trong hàng đợi.
- Cần nhận thông báo khi job vào `failed_jobs` và có quy trình chạy lại.

**Dual write:** commit DB xong nhưng tiến trình chết trước khi đẩy job thì sự kiện mất. `afterCommit` chỉ tránh việc job chạy **trước** commit, không cứu được trường hợp này. **Outbox** ghi sự kiện vào một bảng trong cùng transaction, rồi một tiến trình riêng đọc bảng và phát đi:

```php
DB::transaction(function () use ($order): void {
    $order->markPaid();
    DB::table('outbox')->insert([
        'id' => (string) Str::uuid7(),
        'type' => 'order.paid',
        'payload' => json_encode(['order_id' => $order->id], JSON_THROW_ON_ERROR),
        'created_at' => now(),
    ]);
});

// Relay process: several relays can run because locked rows are skipped.
// READ COMMITTED avoids gap locks that would block new inserts into the outbox.
DB::statement('SET TRANSACTION ISOLATION LEVEL READ COMMITTED');
DB::transaction(function () use ($publisher): void {
    $events = DB::table('outbox')->whereNull('published_at')
        ->orderBy('id')->limit(100)
        ->lock('for update skip locked')->get();

    foreach ($events as $event) {
        $publisher->publish($event->id, $event->type, $event->payload);
        DB::table('outbox')->where('id', $event->id)->update(['published_at' => now()]);
    }
});
```

Dòng `SET TRANSACTION` ở trên không thừa. Khi chạy thử trên MySQL 8.0.46 với mức REPEATABLE READ mặc định, relay giữ khóa khoảng trống làm lệnh `INSERT` vào outbox phải chờ, tức là chặn luôn luồng đặt hàng. Relay cũng là ngoại lệ có chủ đích của quy tắc không gọi mạng trong transaction, nên cần lô nhỏ và timeout ngắn.

Relay chết sau khi phát nhưng trước khi đánh dấu thì sự kiện được phát lại. Bên nhận phải lưu ID sự kiện đã xử lý (**inbox**) để bỏ qua bản trùng. Nhiều relay chạy song song cũng không giữ thứ tự toàn cục.

> **English:** "We can't get exactly-once delivery across systems, so I design for at-least-once delivery plus idempotent consumers."

**Luyện:** [027](https://giathanh.github.io/senior-interview-prep/#q27) · [028](https://giathanh.github.io/senior-interview-prep/#q28) · [029](https://giathanh.github.io/senior-interview-prep/#q29) · [094](https://giathanh.github.io/senior-interview-prep/#q94) · [107](https://giathanh.github.io/senior-interview-prep/#q107) · [189](https://giathanh.github.io/senior-interview-prep/#q189) · [190](https://giathanh.github.io/senior-interview-prep/#q190) · [220](https://giathanh.github.io/senior-interview-prep/#q220) · [224](https://giathanh.github.io/senior-interview-prep/#q224)

## 18. Cache và Redis

**Cache-aside:** đọc cache, trượt thì đọc DB rồi ghi cache. Khi dữ liệu đổi thì **xóa** key sau commit.

| Vấn đề | Chuyện gì xảy ra | Cách giảm |
|---|---|---|
| Stampede | Key nóng hết hạn, hàng nghìn request cùng vào DB | `Cache::flexible`, khóa khi dựng lại, TTL kèm jitter |
| Penetration | Liên tục hỏi ID không tồn tại | Cache cả kết quả rỗng với TTL ngắn, giới hạn tần suất |
| Avalanche | Nhiều key hết hạn cùng lúc | Rải TTL ngẫu nhiên |
| Dữ liệu cũ | Request đọc giá cũ từ DB, bị chậm, rồi ghi đè cache sau khi key đã bị xóa | TTL ngắn, gắn số phiên bản vào key |

```php
// Fresh for 60s. Between 60s and 300s: serve stale data, refresh after the response.
$products = Cache::flexible("catalog:{$categoryId}", [60, 300], fn () =>
    Product::where('category_id', $categoryId)->limit(50)->get()->toArray()
);
```

Key phải chứa **mọi thứ làm đổi kết quả**: tenant, ngôn ngữ, quyền, trang. Thiếu tenant là lộ dữ liệu.

**Chọn kiểu dữ liệu Redis:** string cho bộ đếm và object đã serialize, hash cho từng trường, set cho tập không trùng, sorted set cho bảng xếp hạng và sliding window, stream cho log sự kiện có consumer group.

**Tách mục đích:** cache cần `allkeys-lru` hoặc `allkeys-lfu` để tự đẩy key cũ. Queue và session cần `noeviction`, nếu không job có thể bị xóa âm thầm. Chính sách này đặt theo từng instance nên phải tách instance, không chỉ tách số database.

**Luyện:** [091](https://giathanh.github.io/senior-interview-prep/#q91) · [092](https://giathanh.github.io/senior-interview-prep/#q92) · [093](https://giathanh.github.io/senior-interview-prep/#q93) · [230](https://giathanh.github.io/senior-interview-prep/#q230) · [231](https://giathanh.github.io/senior-interview-prep/#q231)

## 19. Chịu lỗi khi gọi dịch vụ ngoài

Dịch vụ **chậm** nguy hiểm hơn dịch vụ chết. FPM có 50 worker, mỗi request chờ đối tác 30 giây, thì chưa tới 2 request mỗi giây là hết worker và cả site ngừng.

1. **Timeout** ngắn cho cả kết nối lẫn phản hồi. Không bao giờ để mặc định.
2. **Retry có chọn lọc:** chỉ với lỗi tạm thời và thao tác idempotent, có backoff và jitter, có tổng ngân sách thời gian.
3. **Circuit breaker:** lỗi quá ngưỡng thì trả lỗi ngay một lúc, sau đó thử lại vài request.
4. **Bulkhead:** hàng đợi hoặc pool riêng cho đối tác hay chậm.
5. **Degrade:** ẩn gợi ý sản phẩm thay vì làm hỏng cả trang.

```php
$response = Http::connectTimeout(1)
    ->timeout(3)
    ->withHeaders(['Idempotency-Key' => $shipment->uuid]) // stable across retries
    ->retry(
        times: [200, 500], // two retries, delays in ms; add jitter for large fleets
        when: fn (Throwable $e) => $e instanceof ConnectionException
            || ($e instanceof RequestException && $e->response->serverError()),
    )
    ->post($url, $payload)
    ->throw();
```

Nhiều tầng cùng retry 3 lần thì số request nhân lên theo cấp số nhân. Chỉ nên retry ở **một** tầng.

**Luyện:** [095](https://giathanh.github.io/senior-interview-prep/#q95) · [096](https://giathanh.github.io/senior-interview-prep/#q96) · [098](https://giathanh.github.io/senior-interview-prep/#q98)

## 20. Mở rộng hệ thống và chọn kiến trúc

**Tính từ con số.** 1 triệu người dùng mỗi ngày, mỗi người 20 request, là khoảng 230 request/giây trung bình. Cao điểm gấp 5 là khoảng 1.200. Mỗi request 100 ms thì cần khoảng 120 worker đang bận, theo định luật Little: `số đang xử lý = tốc độ đến × thời gian xử lý`.

**`pm.max_children`** bị chặn bởi hai phía: RAM dành cho PHP chia cho bộ nhớ mỗi worker, và tổng kết nối DB của mọi máy cộng queue worker phải nhỏ hơn `max_connections`. Thêm máy PHP khi DB đã nghẽn chỉ làm tình hình xấu hơn.

**Thứ tự mở rộng nên theo:**

1. Đo, rồi sửa truy vấn và N+1.
2. Cache và đưa việc nặng sang queue.
3. Tăng cỡ máy DB.
4. Read replica, chấp nhận replication lag. Vừa ghi xong thì đọc từ primary (`sticky` trong Laravel).
5. Partition hoặc archive dữ liệu cũ.
6. Sharding, khi lượng **ghi** hoặc dung lượng vượt một máy. Mất join và transaction xuyên shard.

**Monolith hay microservice:** mặc định chọn **modular monolith** với ranh giới module rõ. Tách service khi có lý do cụ thể: cần scale khác hẳn, nhịp phát hành khác, hoặc đội khác sở hữu. Cái giá là lỗi mạng, dữ liệu nhất quán sau cùng, tracing và vận hành.

**Saga** thay cho transaction phân tán: mỗi bước có hành động bù. Đã thu tiền mà hết hàng thì hoàn tiền. Bước bù cũng có thể lỗi, nên cần trạng thái rõ ràng, retry và đối soát.

> **English:** "I'd keep it a modular monolith until a module has a clear reason to be deployed or scaled on its own."

**Luyện:** [088](https://giathanh.github.io/senior-interview-prep/#q88) · [089](https://giathanh.github.io/senior-interview-prep/#q89) · [090](https://giathanh.github.io/senior-interview-prep/#q90) · [095](https://giathanh.github.io/senior-interview-prep/#q95) · [097](https://giathanh.github.io/senior-interview-prep/#q97) · [222](https://giathanh.github.io/senior-interview-prep/#q222) · [052](https://giathanh.github.io/senior-interview-prep/#q52)

## 21. Phát hành an toàn và quan sát hệ thống

**Expand and contract** để đổi schema không gián đoạn, vì trong lúc triển khai, mã cũ và mới chạy song song:

1. **Expand:** thêm cột mới, cho phép `NULL`.
2. Mã mới ghi cả hai cột, vẫn đọc cột cũ.
3. Backfill theo lô nhỏ, theo dõi replication lag.
4. Chuyển sang đọc cột mới.
5. **Contract:** xóa cột cũ ở lần phát hành sau, khi không còn mã nào dùng.

Rollback mã không rollback được dữ liệu. Vì vậy mỗi bước phải tương thích với bước ngay trước nó.

**Quan sát:** log có cấu trúc kèm request ID, metric theo bốn tín hiệu (độ trễ, lưu lượng, lỗi, mức bão hòa), trace xuyên dịch vụ. Cảnh báo theo **triệu chứng người dùng thấy** như tỷ lệ lỗi hoặc p95, không cảnh báo theo CPU đơn lẻ.

**Khi có sự cố:** giảm thiệt hại trước (rollback, tắt tính năng), tìm nguyên nhân sau, rồi viết postmortem không đổ lỗi kèm việc cần làm có người nhận.

SLO 99,9% trong 30 ngày cho phép khoảng 43 phút gián đoạn.

**Luyện:** [103](https://giathanh.github.io/senior-interview-prep/#q103) · [104](https://giathanh.github.io/senior-interview-prep/#q104) · [105](https://giathanh.github.io/senior-interview-prep/#q105) · [106](https://giathanh.github.io/senior-interview-prep/#q106) · [109](https://giathanh.github.io/senior-interview-prep/#q109) · [110](https://giathanh.github.io/senior-interview-prep/#q110) · [132](https://giathanh.github.io/senior-interview-prep/#q132) · [205](https://giathanh.github.io/senior-interview-prep/#q205)

### Tự kiểm tra chặng 3

- [ ] Vẽ dòng thời gian hai request mua món cuối cùng, chỉ ra chỗ sai và ba cách sửa.
- [ ] Giải thích vì sao outbox vẫn có thể phát trùng và bên nhận xử lý thế nào.
- [ ] Cho hệ thống 1.200 request/giây, ước lượng số worker và kết nối DB.
- [ ] Lập kế hoạch đổi tên một cột trong bảng 50 triệu dòng mà không dừng dịch vụ.
- [ ] Kể bằng tiếng Anh trong 2 phút một lần bạn làm API nhanh hơn, có số liệu trước và sau ([234](https://giathanh.github.io/senior-interview-prep/#q234)).

---

## Học tiếp

- Luyện hết nhóm [P0 trong bộ câu hỏi](https://giathanh.github.io/senior-interview-prep/#p0), rồi làm [đề SQL và giao dịch](https://giathanh.github.io/senior-interview-prep/#jd8) và [đề Laravel và API](https://giathanh.github.io/senior-interview-prep/#jd9).
- Dự án cũ dùng CakePHP: câu [032](https://giathanh.github.io/senior-interview-prep/#q32) đến [042](https://giathanh.github.io/senior-interview-prep/#q42). Node.js và NestJS: câu [139](https://giathanh.github.io/senior-interview-prep/#q139) đến [158](https://giathanh.github.io/senior-interview-prep/#q158).
- [Lộ trình System Design 6 tuần](https://giathanh.github.io/senior-interview-prep/#system-design) nối tiếp chặng 3.

**Nguồn:** [PHP Manual](https://www.php.net/manual/en/), [PHP 8.6 UPGRADING](https://github.com/php/php-src/blob/php-8.6.1/UPGRADING), [Laravel 13](https://laravel.com/docs/13.x/releases), [InnoDB locking](https://dev.mysql.com/doc/refman/8.4/en/innodb-locking.html), [EXPLAIN ANALYZE](https://dev.mysql.com/doc/refman/8.4/en/explain.html), [OWASP API Security Top 10](https://owasp.org/API-Security/editions/2023/en/0x11-t10/), [vòng đời MySQL](https://endoflife.date/mysql).

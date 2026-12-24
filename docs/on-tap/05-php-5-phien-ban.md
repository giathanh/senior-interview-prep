# PHP 5: Các phiên bản 7.4 đến 8.6 và nâng cấp

[Mục lục](README.md) · Trước: [PHP 4: Request, session, PDO và bảo mật ở mức ngôn ngữ](04-php-4-web-va-pdo.md) · Tiếp: [PHP 6: Bên trong PHP và production](06-php-6-ben-trong.md)

Câu "PHP 8 có gì mới" thường kèm "bạn đã dùng nó giải quyết việc gì". Hãy nhớ mỗi bản hai hoặc ba điểm và một ví dụ thật.

## 1. Bản đồ phiên bản

| Bản | Phát hành | Điểm chính |
|---|---|---|
| 7.4 | 11/2019 | Thuộc tính có kiểu, arrow function, `??=`, preloading |
| 8.0 | 11/2020 | Union type, `match`, named arguments, constructor promotion, `?->`, attribute, JIT |
| 8.1 | 11/2021 | Enum, readonly, Fiber, first-class callable, `never`, `new` trong giá trị mặc định |
| 8.2 | 12/2022 | Lớp readonly, `true`/`false`/`null` là kiểu độc lập, bỏ dần thuộc tính động |
| 8.3 | 11/2023 | Hằng số có kiểu, `#[\Override]`, `json_validate` |
| 8.4 | 11/2024 | Property hooks, asymmetric visibility, lazy object, `array_find` |
| 8.5 | 11/2025 | Pipe `\|>`, clone kèm sửa thuộc tính, `#[\NoDiscard]`, URI extension |
| 8.6 | 11/2026 | Partial function application, giá trị mặc định cho readonly, `Time\Duration`, session an toàn hơn |

Mỗi bản được sửa lỗi 2 năm và vá bảo mật thêm 2 năm, tính tới 31/12. Tại 12/2026: 8.2 hết hỗ trợ vào cuối tháng, 8.3 và 8.4 chỉ còn hoặc sắp chỉ còn vá bảo mật, 8.5 và 8.6 được hỗ trợ đầy đủ.

## 2. PHP 8.0 và 8.1

```php
<?php
// Union types, nullsafe, promotion, match, new in initializers
final class Notifier
{
    public function __construct(private readonly DateTimeZone $tz = new DateTimeZone('UTC')) {}
    public function format(int|string|null $value): string
    {
        return match (true) {
            is_int($value) => (new DateTimeImmutable("@$value"))->setTimezone($this->tz)->format('Y-m-d'),
            is_string($value) => $value,
            $value === null => 'n/a',
        };
    }
}
$n = new Notifier();
echo $n->format(0), ' ', $n->format(null), ' ', implode(',', array_map($n->format(...), [86400, 'x'])), PHP_EOL;
// 1970-01-01 n/a 1970-01-02,x
```

**Thay đổi hành vi hay gây lỗi khi lên 8:**
- So sánh số với chuỗi: `0 == "foo"` thành `false`.
- Nhiều cảnh báo thành ngoại lệ: chia cho 0, gọi hàm sai kiểu, truy cập thuộc tính của `null` khi ghi.
- Truyền `null` vào tham số không nullable của hàm có sẵn bị deprecated từ 8.1: `strlen(null)`.
- `resource` dần thành object: `curl_init()` trả `CurlHandle`, nên `is_resource()` trả `false`.

## 3. PHP 8.2 và 8.3

```php
<?php
#[AllowDynamicProperties]
class Legacy {}
$l = new Legacy();
$l->anything = 1; // allowed only because of the attribute, deprecated otherwise

abstract class Handler { public function handle(): string { return 'base'; } }
final class MailHandler extends Handler
{
    #[\Override] // compile error if the parent method is renamed or removed
    public function handle(): string { return 'mail'; }
}
echo (new MailHandler())->handle(), PHP_EOL;     // mail
var_dump(json_validate('{"a":1}'), json_validate('{a}')); // true false

function mask(#[\SensitiveParameter] string $password): never { throw new RuntimeException('failed'); }
try { mask('hunter2'); } catch (RuntimeException $e) {
    var_dump(str_contains($e->getTraceAsString(), 'hunter2')); // false, hidden from stack traces
}
```

**Thuộc tính động** bị deprecated ở 8.2 và dự kiến thành lỗi ở PHP 9. Đây là phần tốn công nhất với mã cũ. Khai báo thuộc tính rõ ràng, chỉ thêm `#[AllowDynamicProperties]` như bước tạm.

## 4. PHP 8.4

```php
<?php
// requires PHP 8.4
$orders = [['id' => 1, 'paid' => false], ['id' => 2, 'paid' => true]];
echo array_find($orders, fn (array $o): bool => $o['paid'])['id'], PHP_EOL; // 2
var_dump(array_any($orders, fn (array $o): bool => $o['paid']));            // true
var_dump(array_all($orders, fn (array $o): bool => $o['paid']));            // false

echo new DateTimeImmutable('2026-01-01')->format('d/m/Y'), PHP_EOL; // no extra parentheses needed

final class Report { public int $rows = 0; public function __construct() { echo 'built ', PHP_EOL; $this->rows = 10; } }
$lazy = new ReflectionClass(Report::class)->newLazyGhost(fn (Report $r) => $r->__construct());
echo 'not yet ', PHP_EOL;
echo $lazy->rows, PHP_EOL; // prints "built" first, then 10
```

- **Lazy object** cho ORM và container hoãn việc tạo object nặng.
- Tham số `Foo $x = null` ngầm nullable bị deprecated. Viết `?Foo $x = null`.
- `#[\Deprecated]` đánh dấu API của chính bạn.
- Cost mặc định của bcrypt tăng từ 10 lên 12, nên đăng nhập tốn CPU hơn. Đo trước khi lên bản.

## 5. PHP 8.5

```php
<?php
// requires PHP 8.5
$slug = '  Hello, PHP World '
    |> trim(...)
    |> strtolower(...)
    |> (fn (string $s): string => preg_replace('/[^a-z0-9]+/', '-', $s));
echo $slug, PHP_EOL; // hello-php-world

final readonly class Address
{
    public function __construct(public string $city, public string $zip) {}
    public function withCity(string $city): self { return clone($this, ['city' => $city]); }
}
echo (new Address('Hue', '49000'))->withCity('Hanoi')->city, PHP_EOL; // Hanoi

echo array_first([5, 6, 7]), array_last([5, 6, 7]), PHP_EOL; // 57

#[\NoDiscard('the result says whether the lock was acquired')]
function acquire(): bool { return true; }
$ok = acquire();   // calling it without using the result raises a warning
(void) acquire();  // explicit opt-out

$uri = new Uri\Rfc3986\Uri('https://example.com/a?b=1');
echo $uri->getHost(), PHP_EOL; // example.com
```

Mỗi hàm bên phải `|>` nhận **đúng một đối số**. Arrow function trong chuỗi pipe phải bọc ngoặc. Lỗi fatal có backtrace từ 8.5, giúp chẩn đoán hết thời gian chạy.

## 6. PHP 8.6

```php
<?php
// requires PHP 8.6
$replaceSpaces = str_replace(' ', '-', ?);    // partial application: ? is filled later
echo $replaceSpaces('a b c'), PHP_EOL;        // a-b-c
echo 'x y' |> str_replace(' ', '_', ?), PHP_EOL; // x_y

final class Job
{
    public readonly int $tries = 3;           // readonly with a default value
}
echo (new Job())->tries, PHP_EOL; // 3
```

Partial application bù đúng chỗ pipe còn thiếu: hàm nhiều tham số. Đây là bản mới phát hành tháng 11/2026, nên khi phỏng vấn hãy nói rõ bạn đã đọc hay đã dùng thật.

**Khi nâng lên 8.6**, kiểm tra mặc định mới của session cookie (xem [PHP 4, mục 2](04-php-4-web-va-pdo.md#2-session)).

## 7. Quy trình nâng cấp

1. Kiểm kê: phiên bản, extension, gói Composer. `composer why-not php 8.4`.
2. Bảo đảm có test cho luồng chính. Chưa có thì viết smoke test trước.
3. Bật ghi log deprecated ở staging, gom theo loại.
4. PHPStan với `phpVersion` đích, và Rector để sửa hàng loạt. Tách PR máy sửa khỏi PR người sửa.
5. Cập nhật gói từng cụm.
6. CI chạy ma trận phiên bản cũ và mới trong thời gian chuyển.
7. Canary một máy, so tỷ lệ lỗi, độ trễ, bộ nhớ.
8. Giữ đường lùi: mã phải chạy được trên **cả hai** phiên bản tới khi xong. Chỉ dùng cú pháp mới sau đó.

Đi từng minor một dễ khoanh vùng hơn nhảy từ 7.4 lên 8.4, dù có thể gộp phát hành.

**Rủi ro riêng:** session hoặc cache chứa object đã serialize từ bản cũ, khác biệt sắp xếp, định dạng số thực, và extension chưa có bản tương thích.

**Luyện:** [012](https://giathanh.github.io/senior-interview-prep/#q12) · [212](https://giathanh.github.io/senior-interview-prep/#q212)

## 8. Hỏi nhanh

**PHP 8 nhanh hơn vì JIT?** Phần lớn ứng dụng web nhanh hơn nhờ cải tiến engine và OPcache. JIT chủ yếu lợi cho tính toán nặng.

**Fiber có phải async/await?** Không. Nó là coroutine cấp thấp để thư viện xây async, tự nó không có event loop.

**Attribute khác annotation trong docblock?** Attribute là cú pháp thật, được phân tích và kiểm tra lớp. Docblock chỉ là chuỗi.

**Khi nào chưa nên lên bản mới?** Extension thương mại hoặc gói quan trọng chưa hỗ trợ. Chờ vài bản vá đầu với hệ thống lớn là hợp lý, nhưng phải có ngày cụ thể.

---

[Mục lục](README.md) · Trước: [PHP 4: Request, session, PDO và bảo mật ở mức ngôn ngữ](04-php-4-web-va-pdo.md) · Tiếp: [PHP 6: Bên trong PHP và production](06-php-6-ben-trong.md)

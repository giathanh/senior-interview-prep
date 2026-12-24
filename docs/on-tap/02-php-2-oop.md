# PHP 2: Lập trình hướng đối tượng

[Mục lục](README.md) · Trước: [PHP 1: Cú pháp, kiểu, chuỗi và mảng](01-php-1-cu-phap.md) · Tiếp: [PHP 3: Lỗi, file, dòng lệnh và gọi mạng](03-php-3-loi-va-io.md)

Chương này nói về **cơ chế của ngôn ngữ**. Cách tổ chức mã nằm ở [Kiến trúc mã](08-kien-truc-ma.md).

## 1. Lớp, thuộc tính và khởi tạo

```php
<?php
final class Invoice
{
    private const float VAT = 0.1; // typed constant, PHP 8.3+
    private ?string $cached = null;

    public function __construct(
        public readonly int $id,
        private int $net,
    ) {
        $net >= 0 || throw new InvalidArgumentException('Net amount cannot be negative');
    }

    /** Named constructor: says where the data comes from. */
    public static function fromArray(array $row): self
    {
        return new self((int) $row['id'], (int) $row['net']);
    }

    public function total(): int { return (int) round($this->net * (1 + self::VAT)); }
}
$invoice = Invoice::fromArray(['id' => '7', 'net' => '1000']);
echo $invoice->id, ' ', $invoice->total(), PHP_EOL; // 7 1100
```

- Thuộc tính có kiểu mà chưa gán ở trạng thái **uninitialized**, đọc sẽ ném `Error`. Khác với `null`.
- Object phải hợp lệ ngay sau constructor. Không để `setX()` bắt buộc gọi thêm.
- **Named constructor** thay cho nhiều constructor, vì PHP không có overload.

## 2. Phạm vi truy cập

| | Trong lớp | Lớp con | Bên ngoài |
|---|---|---|---|
| `public` | Có | Có | Có |
| `protected` | Có | Có | Không |
| `private` | Có | Không | Không |

`private` tính theo **lớp**, không theo object. Hai object cùng lớp đọc được thuộc tính private của nhau, hữu ích khi viết `equals()`.

Lớp con khai báo lại thuộc tính `private` trùng tên với cha là tạo **thuộc tính khác**. Phương thức của cha vẫn dùng bản của cha:

```php
<?php
class ParentClass {
    private string $name = 'parent';
    public function show(): string { return $this->name; }
}
class ChildClass extends ParentClass { public string $name = 'child'; }
echo (new ChildClass())->show(), PHP_EOL; // parent
```

## 3. Interface, abstract class và trait

| | Interface | Abstract class | Trait |
|---|---|---|---|
| Tạo ra kiểu | Có | Có | **Không** |
| Có state | Không, chỉ hằng số (và khai báo thuộc tính từ 8.4) | Có | Có |
| Số lượng | Nhiều | Một | Nhiều |
| Dùng khi | Hợp đồng | Khung chung cho lớp cùng họ | Chia sẻ mã kỹ thuật |

**Thứ tự ưu tiên:** phương thức của lớp hiện tại → trait → lớp cha.

```php
<?php
trait LogsToFile { public function log(string $m): string { return "file:$m"; } }
trait LogsToDb   { public function log(string $m): string { return "db:$m"; } }

final class Importer
{
    use LogsToFile, LogsToDb {
        LogsToFile::log insteadof LogsToDb; // resolve the conflict explicitly
        LogsToDb::log as protected logToDb; // keep the other under a new name
    }
    public function both(string $m): string { return $this->log($m) . ' ' . $this->logToDb($m); }
}
echo (new Importer())->both('hi'), PHP_EOL; // file:hi db:hi
```

- Thuộc tính `static` trong trait **tách riêng** cho từng lớp dùng trait.
- Trait yêu cầu lớp dùng nó có gì đó thì khai báo `abstract` trong trait.
- Trait chứa nghiệp vụ là dấu hiệu nên tách thành lớp và tiêm vào.

**Luyện:** [005](https://giathanh.github.io/senior-interview-prep/#q5)

## 4. `self`, `static`, `parent` và late static binding

```php
<?php
abstract class Shape
{
    public static function create(mixed ...$args): static { return new static(...$args); }
    public function withLabel(string $label): static
    {
        $copy = clone $this;
        $copy->label = $label;
        return $copy;
    }
    protected string $label = '';
    public function label(): string { return static::class . ':' . $this->label; }
}
final class Circle extends Shape { public function __construct(public readonly float $r) {} }

echo Circle::create(2.0)->withLabel('small')->label(), PHP_EOL; // Circle:small
```

Kiểu trả về `static` đúng cho factory và fluent interface có kế thừa. `new static()` nguy hiểm nếu lớp con đổi constructor. Đánh dấu lớp `final` thì dùng `self`.

**Luyện:** [213](https://giathanh.github.io/senior-interview-prep/#q213)

## 5. Magic method

| Method | Gọi khi | Lưu ý |
|---|---|---|
| `__construct`, `__destruct` | Tạo, hủy | Destructor không nên ném lỗi hoặc làm I/O quan trọng |
| `__get`, `__set`, `__isset`, `__unset` | Truy cập thuộc tính không thấy được | Thiếu `__isset` thì `??` và `isset` sai |
| `__call`, `__callStatic` | Gọi phương thức không có | Che lỗi gõ sai |
| `__toString` | Ép thành chuỗi | Tự cài `Stringable` |
| `__invoke` | Gọi object như hàm | Hợp với controller một hành động |
| `__clone` | Sau khi sao chép | Sao chép sâu |
| `__serialize`, `__unserialize` | Serialize | Thay cho `__sleep`, `__wakeup` |
| `__debugInfo` | `var_dump` | Che dữ liệu nhạy cảm |
| `__set_state` | `var_export` | Hiếm dùng |

```php
<?php
final class Settings
{
    public function __construct(private array $data) {}
    public function __get(string $name): mixed
    {
        // Fail loudly: silently returning null hides typos.
        return array_key_exists($name, $this->data)
            ? $this->data[$name]
            : throw new OutOfBoundsException("Unknown setting: $name");
    }
    public function __isset(string $name): bool { return isset($this->data[$name]); }
}
$s = new Settings(['theme' => 'dark']);
echo $s->theme, ' ', $s->missing ?? 'default', PHP_EOL; // dark default
```

`??` gọi `__isset` trước. Không có `__isset` thì `$s->theme ?? 'default'` luôn trả `default`.

## 6. Bất biến, clone và so sánh

- `readonly` gán được **một lần**, từ bên trong lớp. Object nằm trong thuộc tính readonly vẫn sửa được.
- `clone` sao chép nông. Object con phải tự clone trong `__clone`.

```php
<?php
final class Cart
{
    /** @var list<stdClass> */
    public array $lines = [];
    public function __clone()
    {
        $this->lines = array_map(static fn (stdClass $l): stdClass => clone $l, $this->lines);
    }
}
$a = new Cart();
$a->lines[] = (object) ['qty' => 1];
$b = clone $a;
$b->lines[0]->qty = 5;
echo $a->lines[0]->qty, PHP_EOL; // 1, thanks to __clone

$x = new DateTimeImmutable('2026-01-01');
$y = new DateTimeImmutable('2026-01-01');
var_dump($x == $y, $x === $y); // true false
```

**Mẫu `withX()`** trả bản sao đã đổi, là cách làm việc của PSR-7 và `DateTimeImmutable`. Lỗi hay gặp là quên dùng giá trị trả về.

## 7. Enum

```php
<?php
interface HasLabel { public function label(): string; }

enum PaymentMethod: string implements HasLabel
{
    case Card = 'card';
    case BankTransfer = 'bank';
    case Cod = 'cod';

    public const self DEFAULT = self::Cod;

    public function label(): string
    {
        return match ($this) {
            self::Card => 'Credit card',
            self::BankTransfer => 'Bank transfer',
            self::Cod => 'Cash on delivery',
        };
    }

    /** @return list<self> */
    public static function online(): array
    {
        return array_values(array_filter(self::cases(), static fn (self $m): bool => $m !== self::Cod));
    }
}
echo PaymentMethod::from('bank')->label(), PHP_EOL;       // Bank transfer
var_dump(PaymentMethod::tryFrom('crypto'));               // NULL
echo count(PaymentMethod::online()), ' ', PaymentMethod::DEFAULT->name, PHP_EOL; // 2 Cod
```

- Mỗi case là một object duy nhất, so bằng `===`. Không `new`, không có state.
- `from` ném `ValueError`, `tryFrom` trả `null`. Với dữ liệu ngoài, chọn `tryFrom` hoặc rule validate.
- Pure enum không có giá trị, nên không lưu DB trực tiếp được.
- Thêm case mới: `match` không có `default` sẽ báo lỗi ở chỗ quên xử lý. Đó là lợi ích, đừng thêm `default` cho có.

**Luyện:** [004](https://giathanh.github.io/senior-interview-prep/#q4)

## 8. Property hooks và asymmetric visibility (PHP 8.4)

```php
<?php
// requires PHP 8.4
final class Customer
{
    // Readable everywhere, writable only inside the class
    public private(set) int $points = 0;

    public string $email {
        set(string $value) {
            filter_var($value, FILTER_VALIDATE_EMAIL) || throw new InvalidArgumentException('Invalid email');
            $this->email = strtolower($value); // writes the backing value
        }
    }

    // Virtual property: computed, no storage
    public string $domain { get => substr(strrchr($this->email, '@'), 1); }

    public function __construct(string $email) { $this->email = $email; }
    public function earn(int $points): void { $this->points += $points; }
}
$c = new Customer('An@Example.com');
$c->earn(5);
echo $c->email, ' ', $c->domain, ' ', $c->points, PHP_EOL; // an@example.com example.com 5
try { $c->points = 100; } catch (Error $e) { echo get_class($e), PHP_EOL; } // Error
```

Lợi ích thật: bắt đầu bằng thuộc tính công khai đơn giản, sau này thêm quy tắc mà **không đổi API**. Đừng đặt truy vấn DB trong hook, vì người đọc nghĩ đó là phép đọc rẻ.

## 9. Interface có sẵn nên biết

| Interface | Cho phép |
|---|---|
| `Countable` | `count($obj)` |
| `IteratorAggregate`, `Iterator` | `foreach` |
| `ArrayAccess` | `$obj['key']` |
| `JsonSerializable` | Kiểm soát `json_encode` |
| `Stringable` | Dùng như chuỗi |
| `UnitEnum`, `BackedEnum` | Nhận mọi enum |

```php
<?php
/** @implements IteratorAggregate<int, int> */
final class IdSet implements Countable, IteratorAggregate, JsonSerializable
{
    /** @var array<int, true> */
    private array $ids = [];
    public function __construct(int ...$ids) { foreach ($ids as $id) $this->ids[$id] = true; }
    public function count(): int { return count($this->ids); }
    public function getIterator(): Generator { foreach ($this->ids as $id => $_) yield $id; }
    public function jsonSerialize(): array { return array_keys($this->ids); }
}
$set = new IdSet(3, 1, 3);
echo count($set), ' ', json_encode($set), PHP_EOL; // 2 [3,1]
```

## 10. Attribute và Reflection

Attribute là metadata có cấu trúc, đọc bằng Reflection. Bản thân nó **không làm gì** nếu không có mã đọc.

```php
<?php
#[Attribute(Attribute::TARGET_PROPERTY)]
final readonly class MaxLength { public function __construct(public int $max) {} }

final class ProfileInput
{
    #[MaxLength(5)] public string $nickname = 'too long';
    #[MaxLength(50)] public string $city = 'Hanoi';
}

/** @return list<string> */
function validate(object $input): array
{
    $errors = [];
    foreach ((new ReflectionObject($input))->getProperties() as $property) {
        foreach ($property->getAttributes(MaxLength::class) as $attribute) {
            $rule = $attribute->newInstance(); // the attribute class is built only here
            if (mb_strlen($property->getValue($input)) > $rule->max) {
                $errors[] = "{$property->name} exceeds {$rule->max}";
            }
        }
    }
    return $errors;
}
echo implode(';', validate(new ProfileInput())), PHP_EOL; // nickname exceeds 5
```

Container tự tiêm phụ thuộc cũng dựa trên cơ chế này. Một container tối giản:

```php
<?php
final class MiniContainer
{
    /** @var array<string, Closure> */
    private array $bindings = [];
    private array $resolving = [];

    public function bind(string $id, Closure $factory): void { $this->bindings[$id] = $factory; }

    public function get(string $id): object
    {
        if (isset($this->bindings[$id])) return ($this->bindings[$id])($this);
        if (isset($this->resolving[$id])) throw new LogicException("Circular dependency: $id");

        $this->resolving[$id] = true;
        try {
            $class = new ReflectionClass($id);
            $class->isInstantiable() || throw new LogicException("Cannot build $id, bind it first");
            $args = [];
            foreach ($class->getConstructor()?->getParameters() ?? [] as $param) {
                $type = $param->getType();
                $args[] = match (true) {
                    $type instanceof ReflectionNamedType && ! $type->isBuiltin() => $this->get($type->getName()),
                    $param->isDefaultValueAvailable() => $param->getDefaultValue(),
                    default => throw new LogicException("Unresolvable \${$param->getName()} in $id"),
                };
            }
            return $class->newInstanceArgs($args);
        } finally {
            unset($this->resolving[$id]);
        }
    }
}
interface Clock { public function now(): string; }
final class FixedClock implements Clock { public function now(): string { return '10:00'; } }
final class Greeter { public function __construct(private Clock $clock, private string $name = 'An') {}
    public function hi(): string { return "{$this->name} {$this->clock->now()}"; } }

$container = new MiniContainer();
$container->bind(Clock::class, fn (): Clock => new FixedClock());
echo $container->get(Greeter::class)->hi(), PHP_EOL; // An 10:00
```

Viết được container này là cách tốt nhất để trả lời câu "Laravel container hoạt động thế nào".

**Luyện:** [014](https://giathanh.github.io/senior-interview-prep/#q14)

## 11. Autoload và namespace

- `spl_autoload_register` nhận tên lớp và nạp file. **PSR-4** ánh xạ tiền tố namespace sang thư mục.
- Lỗi "Class not found" chỉ trên server Linux thường do **hoa thường** của tên file, vì macOS không phân biệt.
- `Foo::class` không nạp lớp, chỉ tạo chuỗi tên đầy đủ.
- Hàm toàn cục trong namespace: PHP tìm trong namespace trước rồi mới ra ngoài.

**Luyện:** [010](https://giathanh.github.io/senior-interview-prep/#q10)

## 12. Hỏi nhanh

**Có đa kế thừa không?** Không. Dùng nhiều interface, composition và trait.

**Constructor của cha có tự chạy không?** Chỉ khi lớp con không khai báo constructor. Khai báo thì phải gọi `parent::__construct()`.

**Interface có constructor được không?** Được nhưng không nên, vì khóa cách tạo object.

**`final` để làm gì?** Chặn kế thừa ngoài ý muốn. Nhiều đội đặt `final` mặc định, mở ra khi cần.

**`instanceof` với chuỗi?** Vế phải có thể là biến chứa tên lớp. Lớp không tồn tại thì trả `false`, không báo lỗi.

**Anonymous class dùng khi nào?** Fake trong test hoặc cài interface một lần. Migration của Laravel dùng nó để tránh trùng tên lớp.

---

[Mục lục](README.md) · Trước: [PHP 1: Cú pháp, kiểu, chuỗi và mảng](01-php-1-cu-phap.md) · Tiếp: [PHP 3: Lỗi, file, dòng lệnh và gọi mạng](03-php-3-loi-va-io.md)

# PHP 1: Cú pháp, kiểu, chuỗi và mảng

[Mục lục](README.md) · Tiếp: [PHP 2: Lập trình hướng đối tượng](02-php-2-oop.md)

Phần nền mà senior vẫn bị hỏi, thường dưới dạng "đoạn này in ra gì". Hãy đoán kết quả trước khi đọc comment.

## 1. Kiểu và ép kiểu

PHP có các kiểu vô hướng `int`, `float`, `string`, `bool`, kiểu ghép `array`, `object`, `callable`, `iterable`, cùng `null` và `resource`.

**Giá trị falsy:** `false`, `0`, `0.0`, `-0.0`, `""`, `"0"`, `[]`, `null`. Mọi thứ khác là truthy, kể cả `"0.0"`, `" "` và `"false"`.

```php
<?php
var_dump((bool) "0", (bool) "0.0", (bool) [], (bool) [0]); // false true false true
var_dump((int) "12abc", (int) "abc", (int) 3.99, (int) "1e3"); // 12 0 3 1000
var_dump("5" + "5.5", "5" . "5");      // float(10.5) string "55"
var_dump(7 / 2, 6 / 2, intdiv(7, 2), -7 % 3); // 3.5 int(3) 3 -1
var_dump(PHP_INT_MAX + 1);             // float: silent overflow
var_dump("abc" <=> "abd", [1, 2] == [2 => 1]); // -1 false
```

- `"5 apples" + 1` cho `6` kèm cảnh báo. `"apples" + 1` ném `TypeError`.
- Dấu của `%` theo số bị chia. Dùng `fmod` cho số thực.
- Tràn số nguyên âm thầm thành `float` và mất chính xác. Số lớn hơn thì dùng `bcmath` hoặc `gmp`.

**`strict_types`** chỉ ảnh hưởng tham số và giá trị trả về kiểu vô hướng, tại file **chứa lời gọi**. Nó không đổi cách `==` hay toán tử `.` hoạt động.

```php
<?php
declare(strict_types=1);
function half(float $n): float { return $n / 2; }
var_dump(half(5)); // 2.5: int to float is the only allowed widening
try {
    half("5");
} catch (TypeError $e) {
    echo get_class($e), PHP_EOL; // TypeError
}
```

**Luyện:** [001](https://giathanh.github.io/senior-interview-prep/#q1) · [002](https://giathanh.github.io/senior-interview-prep/#q2)

## 2. Toán tử hay nhầm

| Toán tử | Ghi nhớ |
|---|---|
| `??` | Chỉ thay khi `null` hoặc chưa tồn tại, không báo lỗi |
| `?:` | Thay với mọi giá trị falsy, báo cảnh báo nếu biến chưa tồn tại |
| `?->` | Dừng cả chuỗi phía sau khi gặp `null`. Không dùng để gán |
| `<=>` | Trả -1, 0, 1, dùng trong `usort` |
| `and`, `or` | Ưu tiên **thấp hơn** `=`. Đừng dùng |
| `.` và `+` | Từ PHP 8, `+` và `-` tính trước `.` |
| `**` | Kết hợp phải: `2 ** 3 ** 2` là 512, và `-3 ** 2` là -9 |

```php
<?php
$result = true and false;
var_dump($result);              // true: parsed as ($result = true) and false
$qty = 0;
var_dump($qty ?: 10, $qty ?? 10); // 10 0
echo "Sum: " . 1 + 2 . "\n";    // see the note below
```

Dòng cuối: từ PHP 8, `+` tính trước nên biểu thức thành `"Sum: " . (1 + 2) . "\n"`, in `Sum: 3`. Ở PHP 7, kết quả khác hẳn. Luôn thêm ngoặc.

## 3. Điều khiển luồng

- `switch` so bằng `==` và chạy tràn khi thiếu `break`. `match` so bằng `===`, trả giá trị, ném `UnhandledMatchError` khi không khớp.
- `match (true)` thay cho chuỗi `if/elseif` tính khoảng giá trị.
- `break 2` và `continue 2` thoát hai vòng lặp. Trong `switch`, `continue` hoạt động như `break`.

```php
<?php
function shipping(int $grams): int
{
    return match (true) {
        $grams <= 0 => throw new InvalidArgumentException('Weight must be positive'),
        $grams <= 500 => 15_000,
        $grams <= 2_000 => 25_000,
        default => 25_000 + 5_000 * (int) ceil(($grams - 2_000) / 1_000),
    };
}
echo shipping(500), ' ', shipping(3_500), PHP_EOL; // 15000 35000
```

## 4. Hàm, phạm vi và tham số

- Biến trong hàm **không** thấy biến ngoài. `global` và `static` là ngoại lệ, và `static` giữ giá trị giữa các lần gọi trong cùng tiến trình.
- Tham số biến thiên `...$args`, trải mảng `f(...$array)`, kể cả mảng khóa chuỗi thành **named arguments**.
- Named arguments biến tên tham số thành API công khai. Đổi tên là phá vỡ bên gọi.
- Truyền tham chiếu `&$x` hiếm khi cần. Object đã truyền handle, còn mảng có copy-on-write.

```php
<?php
function counter(): int { static $n = 0; return ++$n; }
counter(); counter();
echo counter(), PHP_EOL; // 3

function connect(string $host, int $port = 3306, bool $tls = false): string
{
    return "$host:$port" . ($tls ? '+tls' : '');
}
echo connect('db', tls: true), PHP_EOL;                    // db:3306+tls
echo connect(...['port' => 3307, 'host' => 'db']), PHP_EOL; // db:3307

$factor = 3;
$byValue = fn (int $x): int => $x * $factor;
$factor = 100;
echo $byValue(2), PHP_EOL; // 6: arrow functions capture by value at creation
```

## 5. Chuỗi

| Cú pháp | Nội suy biến | Dùng cho |
|---|---|---|
| `'...'` | Không | Chuỗi thường |
| `"..."` | Có, cả `\n` | Chuỗi có biến |
| `<<<SQL ... SQL` | Có | Nhiều dòng |
| `<<<'SQL' ... SQL` | Không | Nhiều dòng nguyên văn |

Các hàm nên thuộc: `str_contains`, `str_starts_with`, `str_ends_with`, `explode`, `implode`, `sprintf`, `trim`, `substr`, `str_replace`, `strtr`, `number_format`, `wordwrap`, `nl2br`, và bản `mb_*` cho Unicode.

**Bẫy:** `strpos` trả `0` khi tìm thấy ở đầu, nên phải so `!== false`. `trim($s, 'abc')` xóa **từng ký tự** trong danh sách, không xóa chuỗi `abc`. `str_replace` với mảng thay **lần lượt**, nên kết quả trước có thể bị thay tiếp, còn `strtr` với mảng thì không.

```php
<?php
var_dump(strpos('order', 'o') == false);                  // true, the classic bug
echo rtrim('photo.jpg', '.jpg'), PHP_EOL;                 // photo
echo rtrim('dog.jpg', '.jpg'), PHP_EOL;                   // do: the g was eaten too
echo str_replace(['a', 'b'], ['b', 'c'], 'ab'), PHP_EOL;  // cc
echo strtr('ab', ['a' => 'b', 'b' => 'c']), PHP_EOL;      // bc
echo sprintf('%05d|%.2f|%-6s|%s', 42, 3.14159, 'ab', 'x'), PHP_EOL; // 00042|3.14|ab    |x
```

## 6. Biểu thức chính quy

```php
<?php
$log = '2026-03-01 10:15:00 ERROR [req-8f2] Payment timeout';
$pattern = '/^(?<date>\S+ \S+) (?<level>[A-Z]+) \[(?<id>[^\]]+)\] (?<message>.+)$/';
if (preg_match($pattern, $log, $m) === 1) {
    echo $m['level'], ' ', $m['id'], PHP_EOL; // ERROR req-8f2
}
echo preg_replace_callback('/\b\d{12,19}\b/', // mask card-like numbers
    static fn (array $m): string => str_repeat('*', strlen($m[0]) - 4) . substr($m[0], -4),
    'card 4111111111111111 ok'), PHP_EOL; // card ************1111 ok
```

- `preg_match` trả `1`, `0` hoặc `false` khi lỗi. So bằng `=== 1`.
- Cờ `u` cho UTF-8, `i` không phân biệt hoa thường, `m` cho `^` và `$` theo dòng, `s` cho `.` khớp xuống dòng, `x` để viết có khoảng trắng.
- Đưa dữ liệu người dùng vào pattern phải qua `preg_quote($text, '/')`.
- **ReDoS:** `/^(a+)+$/` có thể lùi theo hàm mũ. PHP có `pcre.backtrack_limit` nên hàm trả `false`. Quên kiểm tra là coi như không khớp.
- `$` khớp cả trước ký tự xuống dòng cuối. Khi kiểm tra đầu vào, dùng `\z` hoặc cờ `D`.

## 7. Mảng: bộ hàm phải thuộc

| Nhóm | Hàm |
|---|---|
| Biến đổi | `array_map`, `array_filter`, `array_reduce`, `array_walk` |
| Lấy ra | `array_column`, `array_keys`, `array_values`, `array_slice`, `array_key_first`, `array_key_last` |
| Tìm (8.4) | `array_find`, `array_find_key`, `array_any`, `array_all` |
| Đầu và cuối (8.5) | `array_first`, `array_last` |
| So sánh | `array_diff`, `array_diff_key`, `array_intersect`, `array_intersect_key` |
| Ghép | `array_merge`, `+`, `array_replace`, `array_combine`, `array_fill_keys` |
| Nhóm | `array_chunk`, `array_unique`, `array_count_values`, `array_flip` |

```php
<?php
$orders = [
    ['id' => 1, 'user' => 'an', 'total' => 300],
    ['id' => 2, 'user' => 'binh', 'total' => 100],
    ['id' => 3, 'user' => 'an', 'total' => 50],
];

$byId = array_column($orders, null, 'id');        // index rows by id
$totals = array_column($orders, 'total', 'id');   // [1 => 300, 2 => 100, 3 => 50]
echo $byId[2]['user'], ' ', array_sum($totals), PHP_EOL; // binh 450

// Group and sum in one pass
$perUser = [];
foreach ($orders as ['user' => $user, 'total' => $total]) {
    $perUser[$user] = ($perUser[$user] ?? 0) + $total;
}
arsort($perUser);
echo json_encode($perUser), PHP_EOL; // {"an":350,"binh":100}

// Multi-column sort: user ascending, then total descending
usort($orders, fn (array $a, array $b): int =>
    [$a['user'], $b['total']] <=> [$b['user'], $a['total']]);
echo implode(',', array_column($orders, 'id')), PHP_EOL; // 1,3,2
```

**Khác biệt hay bị hỏi:**
- `array_map` với `null` là zip: `array_map(null, $a, $b)`. `array_map` trên một mảng giữ khóa chuỗi, trên nhiều mảng thì không.
- `array_filter` không callback bỏ mọi giá trị falsy, kể cả `0` và `"0"`.
- `sort` bỏ khóa. `asort` giữ khóa theo giá trị. `ksort` theo khóa. Từ PHP 8, sắp xếp ổn định.
- Hàm so sánh trong `usort` phải trả **số nguyên**. Trả `bool` là sai và đã bị deprecated.
- `array_unique` so theo dạng chuỗi, nên `1` và `"1"` coi là trùng.
- `array_merge` trong vòng lặp là O(n²). Gom lại rồi gọi một lần `array_merge(...$parts)`.
- Trải mảng `[...$a, ...$b]` hoạt động như `array_merge`, kể cả với khóa chuỗi từ 8.1.

**Destructuring:** `[$a, , $c] = $list`, `['id' => $id] = $row`, hoán đổi `[$a, $b] = [$b, $a]`.

## 8. Tham chiếu

Tham chiếu trong PHP là **hai tên cho một ô**, không phải con trỏ.

```php
<?php
$config = ['a' => ['x' => 1]];
$ref = &$config['a']['x'];
$copy = $config;       // the referenced slot is shared by the copy
$ref = 99;
echo $copy['a']['x'], PHP_EOL; // 99, although $copy looks independent
```

`$copy` bị đổi dù trông như đã sao chép. Vì vậy tránh lưu tham chiếu trong mảng.

Trường hợp hợp lý để dùng tham chiếu: hàm có sẵn như `preg_match($p, $s, $matches)`, `sort($a)`, hoặc dựng cây trong một lượt:

```php
<?php
$rows = [['id' => 1, 'parent' => null], ['id' => 2, 'parent' => 1], ['id' => 3, 'parent' => 2]];
$nodes = $tree = [];
foreach ($rows as $row) {
    $nodes[$row['id']] = $row + ['children' => []];
}
foreach ($nodes as $id => &$node) {
    if ($node['parent'] === null) {
        $tree[] = &$node;
    } else {
        $nodes[$node['parent']]['children'][] = &$node;
    }
}
unset($node); // break the last reference
echo $tree[0]['children'][0]['children'][0]['id'], PHP_EOL; // 3
```

**Luyện:** [006](https://giathanh.github.io/senior-interview-prep/#q6)

## 9. Generator và iterator

```php
<?php
function take(iterable $items, int $n): Generator
{
    if ($n <= 0) return;
    foreach ($items as $key => $item) {
        yield $key => $item;
        if (--$n === 0) return;
    }
}
function naturals(): Generator { for ($i = 1; ; $i++) yield $i; } // infinite, still safe
function squares(iterable $items): Generator { foreach ($items as $i) yield $i ** 2; }

echo implode(',', iterator_to_array(take(squares(naturals()), 5), false)), PHP_EOL; // 1,4,9,16,25
```

- Generator chỉ duyệt **một lần**. Duyệt lại ném ngoại lệ.
- `iterator_to_array` mặc định giữ khóa, nên `yield from` nhiều nguồn dễ ghi đè nhau. Truyền `false`.
- `IteratorAggregate` đơn giản hơn `Iterator`: chỉ cần `getIterator()` và có thể `yield` bên trong.

**Luyện:** [008](https://giathanh.github.io/senior-interview-prep/#q8)

## 10. Hỏi nhanh

**`isset($a, $b)`?** Đúng khi **tất cả** đều tồn tại và khác `null`.

**`unset` trên phần tử mảng có đánh lại khóa không?** Không. Dùng `array_values`, hoặc `array_splice`.

**`echo` khác `print`?** `print` trả về 1 và nhận một đối số. Không có khác biệt đáng kể về tốc độ.

**`const` khác `define`?** `const` xử lý lúc biên dịch, dùng được trong lớp. `define` chạy lúc thực thi, đặt được tên động.

**`list` có lấy mảng thiếu phần tử được không?** Được, trả `null` kèm cảnh báo.

**`===` giữa hai mảng?** Cùng cặp khóa và giá trị, cùng **thứ tự**, cùng kiểu. `==` không xét thứ tự.

---

[Mục lục](README.md) · Tiếp: [PHP 2: Lập trình hướng đối tượng](02-php-2-oop.md)

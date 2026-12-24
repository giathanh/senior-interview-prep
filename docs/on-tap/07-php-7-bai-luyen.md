# PHP 7: Bài luyện và câu hỏi phỏng vấn

[Mục lục](README.md) · Trước: [PHP 6: Bên trong PHP và production](06-php-6-ben-trong.md) · Tiếp: [OOP, design pattern và kiến trúc mã](08-kien-truc-ma.md)

Làm trên giấy hoặc editor không gợi ý trước, rồi so với lời giải. Bấm giờ như ghi ở từng bài.

## 1. Đoán kết quả

Che phần đáp án và trả lời từng dòng, kèm lý do.

```php
<?php
// 1
$a = ['x' => ['y' => 1]];
echo $a['x']['z'] ?? $a['q']['w'] ?? 'none', PHP_EOL;
// 2
$i = 5;
echo $i++ + ++$i, PHP_EOL;
// 3
echo str_repeat('ab', 2) . 1 + 1 <=> 3 ? 'T' : 'F', PHP_EOL === "\n" ? "\n" : '';
```

Đoạn thứ ba cố tình viết khó đọc. Trên PHP 8, `+` tính trước `.`, nên vế trái là chuỗi `"abab2"`, so với `3` theo dạng chuỗi được `1`, là truthy.

**Đáp án:** `none` · `12` (5 rồi 7, và không nên viết như vậy) · `T`.

```php
<?php
function add(array $list, int $v): array { $list[] = $v; return $list; }
$x = [1];
add($x, 2);
echo count($x), PHP_EOL;                       // 1: arrays are values

class Box { public array $items = []; }
function fill(Box $b): void { $b->items[] = 1; }
$box = new Box();
fill($box);
echo count($box->items), PHP_EOL;              // 1: the object handle is shared

$fns = [];
for ($i = 0; $i < 3; $i++) $fns[] = function () use (&$i) { return $i; };
echo implode(',', array_map(fn ($f) => $f(), $fns)), PHP_EOL; // 3,3,3: one shared reference

echo json_encode([1 => 'a', 2 => 'b']), json_encode(['a', 'b']), PHP_EOL; // {"1":"a","2":"b"}["a","b"]
var_dump(null ?? false ?: 'z');                // string "z"
var_dump(array_search('1', [0, 1, '1']));      // int(1): loose comparison
```

## 2. Tìm lỗi trong mã

**Đoạn A.** Cập nhật điểm thưởng:

```php
public function redeem(int $userId, int $points)
{
    $user = User::find($userId);
    if ($user->points >= $points) {
        $user->points = $user->points - $points;
        $user->save();
        Mail::to($user)->send(new Redeemed($points));
        return true;
    }
}
```

Các lỗi nên chỉ ra, theo mức nghiêm trọng:
1. **Race condition:** hai request cùng đọc rồi cùng trừ. Dùng cập nhật có điều kiện trong transaction.
2. `$points` âm làm **tăng** điểm. Thiếu kiểm tra đầu vào.
3. `find` trả `null` gây lỗi. `$userId` lấy từ đâu, có kiểm tra quyền không?
4. Gửi mail đồng bộ: SMTP lỗi thì người dùng thấy lỗi dù điểm đã trừ. Đưa vào queue sau commit.
5. Không có lịch sử giao dịch điểm để đối soát.
6. Thiếu kiểu trả về, nhánh `else` trả `null`.

**Đoạn B.** Tải file:

```php
$file = $_GET['file'];
header('Content-Type: application/pdf');
readfile('/var/app/invoices/' . $file);
```

Path traversal (`../../.env`), không kiểm tra quyền sở hữu, không xử lý file thiếu. Sửa: nhận ID, tra bảng theo người dùng, lấy đường dẫn từ DB, trả qua `X-Accel-Redirect`.

**Đoạn C.** Đăng nhập:

```php
$user = $db->query("SELECT * FROM users WHERE email = '$email'")->fetch();
if ($user && md5($password) == $user['password']) {
    $_SESSION['user'] = $user;
}
```

SQL injection, `md5`, so sánh `==` (hai hash dạng `0e...` được coi là bằng nhau), không đổi session ID, lưu cả hash vào session, không giới hạn số lần thử.

**Luyện:** [126](https://giathanh.github.io/senior-interview-prep/#q126) · [202](https://giathanh.github.io/senior-interview-prep/#q202)

## 3. Bài lập trình

**Bài 1 · 10 phút.** Kiểm tra dấu ngoặc cân bằng.

```php
<?php
function is_balanced(string $s): bool
{
    $pairs = [')' => '(', ']' => '[', '}' => '{'];
    $stack = [];
    foreach (str_split($s) as $char) {
        if (in_array($char, $pairs, true)) {
            $stack[] = $char;
        } elseif (isset($pairs[$char]) && array_pop($stack) !== $pairs[$char]) {
            return false;
        }
    }
    return $stack === [];
}
var_dump(is_balanced('{[()]}'), is_balanced('(]'), is_balanced('((')); // true false false
```

**Bài 2 · 15 phút.** Làm phẳng mảng lồng thành khóa có dấu chấm, và ngược lại.

```php
<?php
/** @return array<string, mixed> */
function dot(array $data, string $prefix = ''): array
{
    $flat = [];
    foreach ($data as $key => $value) {
        if (is_array($value) && $value !== []) {
            $flat += dot($value, "$prefix$key.");
        } else {
            $flat["$prefix$key"] = $value;
        }
    }
    return $flat;
}

function undot(array $flat): array
{
    $data = [];
    foreach ($flat as $path => $value) {
        $cursor = &$data;
        foreach (explode('.', (string) $path) as $segment) {
            $cursor[$segment] ??= [];
            $cursor = &$cursor[$segment];
        }
        $cursor = $value;
        unset($cursor); // detach before the next path
    }
    return $data;
}
$config = ['db' => ['host' => 'x', 'ports' => [1, 2]], 'debug' => false];
echo json_encode(dot($config)), PHP_EOL; // {"db.host":"x","db.ports.0":1,"db.ports.1":2,"debug":false}
var_dump(undot(dot($config)) === $config); // true
```

**Bài 3 · 20 phút.** LRU cache O(1). Mảng PHP giữ thứ tự chèn nên không cần danh sách liên kết.

```php
<?php
final class LruCache
{
    /** @var array<string, mixed> oldest first */
    private array $items = [];
    public function __construct(private readonly int $capacity) {}

    public function get(string $key, mixed $default = null): mixed
    {
        if (! array_key_exists($key, $this->items)) return $default;
        $value = $this->items[$key];
        unset($this->items[$key]);
        return $this->items[$key] = $value; // re-insert as the most recent
    }

    public function put(string $key, mixed $value): void
    {
        unset($this->items[$key]);
        $this->items[$key] = $value;
        if (count($this->items) > $this->capacity) {
            unset($this->items[array_key_first($this->items)]);
        }
    }
}
$c = new LruCache(2);
$c->put('a', 1); $c->put('b', 2); $c->get('a'); $c->put('c', 3);
var_dump($c->get('b'), $c->get('a')); // NULL int(1)
```

**Bài 4 · 20 phút.** Token bucket cho rate limit, đồng hồ tiêm vào để test được.

```php
<?php
final class TokenBucket
{
    private float $tokens;
    private float $updatedAt;

    /** @param Closure(): float $clock seconds */
    public function __construct(private readonly int $capacity, private readonly float $perSecond, private readonly Closure $clock)
    {
        $this->tokens = $capacity;
        $this->updatedAt = $clock();
    }

    public function allow(int $cost = 1): bool
    {
        $now = ($this->clock)();
        $this->tokens = min($this->capacity, $this->tokens + ($now - $this->updatedAt) * $this->perSecond);
        $this->updatedAt = $now;
        if ($this->tokens < $cost) return false;
        $this->tokens -= $cost;
        return true;
    }
}
$time = 0.0;
$bucket = new TokenBucket(2, 1.0, function () use (&$time): float { return $time; });
$r = [$bucket->allow(), $bucket->allow(), $bucket->allow()];
$time = 1.0;
$r[] = $bucket->allow();
echo json_encode($r), PHP_EOL; // [true,true,false,true]
```

Câu hỏi tiếp: chạy nhiều máy thì sao? Đưa trạng thái vào Redis và tính trong Lua để nguyên tử.

**Bài 5 · 25 phút.** Tính giá giỏ hàng: giảm theo phần trăm, giảm cố định, không âm, chia giảm giá về từng dòng mà không lệch tổng. Gợi ý: chia theo tỷ lệ, làm tròn xuống, rồi phát phần dư cho các dòng có phần lẻ lớn nhất.

```php
<?php
/**
 * Largest remainder method: shares always add up to the discount.
 * @param list<int> $lines @return list<int>
 */
function spread_discount(array $lines, int $discount): array
{
    $total = array_sum($lines);
    if ($total === 0) return array_fill(0, count($lines), 0);
    $discount = max(0, min($discount, $total));

    $shares = $remainders = [];
    foreach ($lines as $i => $line) {
        $shares[$i] = intdiv($line * $discount, $total);
        $remainders[$i] = ($line * $discount) % $total;
    }
    arsort($remainders);
    $left = $discount - array_sum($shares);
    foreach (array_slice(array_keys($remainders), 0, $left) as $i) $shares[$i]++;
    return $shares;
}
echo implode(',', spread_discount([100, 100, 100], 100)), ' ', array_sum(spread_discount([333, 334, 1], 57)), PHP_EOL;
// 34,33,33 57
```

**Luyện:** [122](https://giathanh.github.io/senior-interview-prep/#q122) · [123](https://giathanh.github.io/senior-interview-prep/#q123) · [124](https://giathanh.github.io/senior-interview-prep/#q124) · [126](https://giathanh.github.io/senior-interview-prep/#q126) · [127](https://giathanh.github.io/senior-interview-prep/#q127)

## 4. Bộ câu hỏi miệng

Trả lời mỗi câu trong 60–90 giây: định nghĩa, ví dụ bạn đã làm, cái giá.

**Nền tảng**

1. Mảng truyền vào hàm có bị sao chép không? Khi nào?
2. Vì sao `0 == "a"` đổi kết quả từ PHP 8?
3. `readonly` khác `private(set)` ở đâu?
4. Generator tiết kiệm bộ nhớ thế nào, và khi nào nó **không** giúp?
5. Vì sao trait không thay được interface?

**Vận hành**

6. FPM báo `server reached pm.max_children`. Bạn làm gì trước khi tăng số này?
7. Deploy xong vài request vẫn chạy mã cũ. Vì sao?
8. Worker tăng 2 MB mỗi job. Tìm ở đâu?
9. Vì sao `max_execution_time=30` mà request vẫn treo 5 phút?
10. Một request lỗi trắng trang, không có log. Kiểm tra gì?

**Thiết kế**

11. Khi nào dùng ngoại lệ, khi nào trả kết quả?
12. DTO, value object và entity khác nhau thế nào?
13. Bạn đưa kiểu vào dự án PHP 7 không có kiểu ra sao?

**Gợi ý ngắn:** 4: không giúp khi phải sắp xếp hoặc cần toàn bộ dữ liệu, và khi driver DB đã đệm hết kết quả. 6: xem slowlog, API ngoài và khóa session, rồi tính RAM. 7: OPcache chưa reset, symlink và `realpath` cache, worker chưa restart. 9: thời gian chờ I/O không được tính trên Linux, cần `request_terminate_timeout`. 10: log của FPM và Nginx, `memory_limit`, lỗi ghi log do quyền thư mục, tiến trình bị hệ điều hành dừng.

> **English:** "Arrays are copy-on-write values, objects are passed by handle. So a function can change my object, but not my array."

---

[Mục lục](README.md) · Trước: [PHP 6: Bên trong PHP và production](06-php-6-ben-trong.md) · Tiếp: [OOP, design pattern và kiến trúc mã](08-kien-truc-ma.md)

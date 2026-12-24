# PHP 6: Bên trong PHP và production

[Mục lục](README.md) · Trước: [PHP 5: Các phiên bản 7.4 đến 8.6 và nâng cấp](05-php-5-phien-ban.md) · Tiếp: [PHP 7: Bài luyện và câu hỏi phỏng vấn](07-php-7-bai-luyen.md)

Chương này đi sâu hơn [bản tổng quan backend, mục 1–7](backend.md#1-kiểu-dữ-liệu-và-so-sánh-trong-php). Mục tiêu là giải thích được **vì sao** PHP hành xử như vậy, không chỉ nhớ kết quả.

## 1. Từ mã nguồn tới kết quả

```text
source → lexer (tokens) → parser (AST) → compiler (opcodes) → Zend VM thực thi
                                              ↑ OPcache lưu ở đây, bỏ qua ba bước trước
```

- **OPcache** giữ opcode trong bộ nhớ chia sẻ của mọi worker FPM. Production thường đặt `opcache.validate_timestamps=0` để không kiểm tra file đổi, đổi lại **phải reload FPM khi deploy**.
- **Preloading** nạp sẵn một nhóm lớp khi FPM khởi động. Lợi ích nhỏ với ứng dụng web thông thường và cần restart khi đổi mã.
- **JIT** biên dịch opcode thành mã máy. Có lợi cho tính toán thuần như xử lý ảnh, gần như không đáng kể với ứng dụng web vì thời gian chủ yếu nằm ở DB và mạng.

Các chỉ số OPcache cần theo dõi: tỷ lệ hit, bộ nhớ còn trống, `opcache.max_accelerated_files` so với số file thật. Cache đầy sẽ khiến PHP biên dịch lại liên tục.

## 2. Bộ nhớ: zval, refcount và garbage collector

Mỗi biến trỏ tới một **zval**. Giá trị nhỏ như int, float, bool nằm ngay trong zval. String, array, object nằm trên heap và có **refcount**.

- Gán biến chỉ tăng refcount. Khi ghi vào mảng có refcount lớn hơn 1, PHP mới tách bản sao (**copy-on-write**).
- Refcount về 0 thì giải phóng **ngay**. Vì vậy destructor chạy tại thời điểm đoán được, khác với Java hoặc JavaScript.
- Hai object trỏ vào nhau có refcount không bao giờ về 0. **Cycle collector** quét nhóm này khi bộ đệm đạt ngưỡng (mặc định 10.001 gốc), hoặc khi gọi `gc_collect_cycles()`.

```php
<?php
$a = range(1, 100000);
$before = memory_get_usage();
$b = $a;                              // no copy yet, refcount is 2
$afterAssign = memory_get_usage() - $before;
$b[] = 1;                             // write triggers the separation
$afterWrite = memory_get_usage() - $before;
var_dump($afterAssign < 1000, $afterWrite > 1_000_000); // true, true
```

**WeakMap** giữ dữ liệu phụ cho object mà không ngăn object bị giải phóng. Hợp để làm cache trong worker sống lâu:

```php
<?php
final class SlugCache
{
    private WeakMap $cache;

    public function __construct() { $this->cache = new WeakMap(); }

    public function for(object $entity, callable $build): string
    {
        return $this->cache[$entity] ??= $build($entity);
    }

    public function size(): int { return count($this->cache); }
}

$cache = new SlugCache();
$post = (object) ['title' => 'Hello'];
$cache->for($post, fn (object $p) => strtolower($p->title));
echo $cache->size(); // 1
unset($post);
echo $cache->size(), PHP_EOL; // 0, the entry vanished with its key
```

**Rò bộ nhớ trong worker** thường đến từ mảng static tăng mãi, listener đăng ký lặp lại, query log đang bật, hoặc singleton giữ entity. `--max-jobs` và `--max-time` giảm hậu quả, không chữa nguyên nhân.

**Luyện:** [006](https://giathanh.github.io/senior-interview-prep/#q6) · [220](https://giathanh.github.io/senior-interview-prep/#q220)

## 3. Mảng là hash map có thứ tự

Mảng PHP vừa là danh sách vừa là từ điển, giữ **thứ tự chèn**. Mảng có khóa 0..n-1 liên tục được lưu dạng gọn (packed), tốn ít bộ nhớ hơn.

| Thao tác | Độ phức tạp |
|---|---|
| Đọc theo khóa, `isset($map[$k])`, thêm vào cuối | O(1) trung bình |
| `in_array`, `array_search` | O(n) |
| `array_shift`, `array_unshift` | O(n), vì đánh lại khóa |
| `sort` | O(n log n) |

Kiểm tra trùng trong vòng lặp thì đổi `in_array` sang khóa của mảng:

```php
<?php
/** @param list<int> $ids @return list<int> */
function first_duplicates(array $ids): array
{
    $seen = $duplicates = [];
    foreach ($ids as $id) {
        if (isset($seen[$id])) {
            $duplicates[$id] = true; // the key acts as a set
        }
        $seen[$id] = true;
    }
    return array_keys($duplicates);
}
echo implode(',', first_duplicates([3, 1, 3, 2, 1, 3])), PHP_EOL; // 3,1
```

**Khóa bị ép kiểu:** `"1"`, `1`, `true` và `1.7` đều thành khóa `1` (với `1.7`, PHP 8.1 trở lên báo deprecated). Khóa `"01"` vẫn là chuỗi. Trong hàng đợi lớn, dùng `SplQueue`; cần lấy phần tử nhỏ nhất liên tục thì dùng `SplPriorityQueue` hoặc `SplMinHeap`.

## 4. Chuỗi, Unicode và tiếng Việt

String của PHP là **dãy byte**. `strlen('Việt')` là 6 vì `ệ` chiếm 3 byte trong UTF-8.

```php
<?php
var_dump(strlen('Việt'));               // 6 bytes
var_dump(mb_strlen('Việt'));            // 4 code points
var_dump(strtoupper('việt') === 'VIỆT'); // false, only ASCII is changed
var_dump(mb_strtoupper('việt'));        // VIỆT

// The same text can be stored composed (NFC) or decomposed (NFD).
$nfd = Normalizer::normalize('ệ', Normalizer::FORM_D);
var_dump($nfd === 'ệ', Normalizer::normalize($nfd, Normalizer::FORM_C) === 'ệ'); // false, true
```

- macOS và một số bộ gõ sinh ra dạng NFD. Chuẩn hóa NFC trước khi lưu hoặc so sánh, nếu không tìm kiếm sẽ trượt.
- Cắt chuỗi hiển thị bằng `mb_substr`, hoặc `grapheme_substr` khi có emoji ghép.
- Regex với tiếng Việt cần cờ `u`: `/^\p{L}+$/u`.
- MySQL cần `utf8mb4`. `utf8` cũ chỉ chứa 3 byte nên hỏng với emoji.

## 5. Hàm, closure và callable

- `fn` tự bắt biến ngoài theo **giá trị**. `function () use (&$x)` bắt theo tham chiếu.
- `static fn` không giữ `$this`, tránh giữ object sống lâu trong worker.
- First-class callable `strlen(...)` và `$this->map(...)` tạo closure có kiểu, công cụ phân tích hiểu được, tốt hơn chuỗi `'strlen'`.
- Tham số mặc định được tính lại ở **mỗi lần gọi**, không dùng chung như Python.

```php
<?php
$slugify = static fn (string $s): string => trim(preg_replace('/[^a-z0-9]+/', '-', strtolower($s)), '-');
$pipeline = [trim(...), $slugify];
echo array_reduce($pipeline, static fn (string $v, callable $f) => $f($v), '  Hello, PHP World ');
echo PHP_EOL; // hello-php-world
```

## 6. Kiểu: variance, union và generics qua PHPDoc

- Kiểu trả về được **thu hẹp** ở lớp con (covariant). Kiểu tham số được **mở rộng** (contravariant). Đây là nguyên tắc Liskov được kiểm tra bằng máy.
- `?Foo` là `Foo|null`. `never` cho hàm luôn ném lỗi hoặc thoát. `mixed` nghĩa là chưa biết.
- PHP không có generics khi chạy. PHPStan và Psalm hiểu `list<Order>`, `array<string, int>`, `@template T`.

```php
<?php
/** @template T of object */
final class TypedCollection
{
    /** @var list<T> */
    private array $items = [];

    /** @param class-string<T> $type */
    public function __construct(private readonly string $type) {}

    /** @param T $item */
    public function add(object $item): void
    {
        // PHPDoc is erased at runtime, so untrusted input still needs this check.
        $item instanceof $this->type || throw new InvalidArgumentException("Expected {$this->type}");
        $this->items[] = $item;
    }

    /** @return list<T> */
    public function all(): array { return $this->items; }
}
$dates = new TypedCollection(DateTimeInterface::class);
$dates->add(new DateTimeImmutable('2026-01-01'));
try { $dates->add(new stdClass()); } catch (InvalidArgumentException $e) { echo $e->getMessage(), PHP_EOL; }
```

## 7. Ngày giờ

1. Lưu **thời điểm** (đã tạo lúc nào) theo UTC.
2. Lưu **lịch hẹn tương lai** theo giờ địa phương kèm tên múi giờ như `Asia/Ho_Chi_Minh`, vì luật giờ mùa hè có thể đổi.
3. Dùng `DateTimeImmutable`. `DateTime` tự sửa chính nó khi `modify`, là nguồn lỗi kinh điển.
4. Khoảng ngày dùng nửa mở: `>= start` và `< end`.

```php
<?php
$tz = new DateTimeZone('Asia/Ho_Chi_Minh');
$start = new DateTimeImmutable('2026-03-01 00:00', $tz);
$end = $start->modify('+1 day');
$utc = new DateTimeZone('UTC');
echo $start->setTimezone($utc)->format('Y-m-d H:i'), ' → ', $end->setTimezone($utc)->format('Y-m-d H:i'), PHP_EOL;
// 2026-02-28 17:00 → 2026-03-01 17:00

// Month arithmetic overflows silently.
echo (new DateTimeImmutable('2026-01-31'))->modify('+1 month')->format('Y-m-d'), PHP_EOL; // 2026-03-03
```

**Luyện:** [214](https://giathanh.github.io/senior-interview-prep/#q214)

## 8. PHP-FPM, worker sống lâu và Fiber

| Mô hình | Trạng thái giữa các request | Khi nào chọn |
|---|---|---|
| PHP-FPM | Không có | Mặc định, an toàn nhất |
| Octane (Swoole, FrankenPHP, RoadRunner) | Còn trong tiến trình | Thời gian khởi động framework chiếm phần lớn độ trễ và đội kiểm soát được state |
| Queue worker, daemon | Còn trong tiến trình | Xử lý nền |

**Cấu hình FPM:**
- `pm = static` cho máy chỉ chạy PHP và tải đều. `dynamic` khi chia máy với dịch vụ khác. `ondemand` cho site ít truy cập.
- `pm.max_requests` khởi động lại worker sau N request, hạn chế rò bộ nhớ của extension.
- `request_terminate_timeout` là chốt cuối cho request treo. `max_execution_time` trên Linux **không tính** thời gian chờ DB hoặc mạng.
- `slowlog` cùng `request_slowlog_timeout` ghi stack trace của request chậm. Đây là công cụ đầu tiên khi FPM hết worker mà CPU thấp.

**Fiber** (8.1) cho phép tạm dừng và chạy tiếp một hàm. Bản thân Fiber không làm I/O thành bất đồng bộ. Cần thư viện có event loop như Revolt hoặc AMPHP. PDO vẫn chặn cả tiến trình. Với vài lời gọi HTTP song song, `Http::pool()` của Laravel đơn giản hơn.

**Session khóa request:** handler dạng file khóa file session tới khi request xong, nên các request cùng phiên chạy lần lượt. Gọi `session_write_close()` sớm, hoặc dùng API không session.

**Luyện:** [011](https://giathanh.github.io/senior-interview-prep/#q11) · [233](https://giathanh.github.io/senior-interview-prep/#q233)

## 9. Composer và chất lượng dự án

- `^1.4` là `>=1.4 <2.0`. `~1.4.2` là `>=1.4.2 <1.5`. Với bản `0.x`, `^0.3` chỉ cho `<0.4`.
- Production: `composer install --no-dev --classmap-authoritative`, chỉ khi không sinh lớp lúc chạy.
- `composer audit` trong CI để bắt gói có lỗ hổng. `composer why-not php 8.4` tìm gói chặn nâng cấp.
- Extension PHP là phụ thuộc thật, nên khai báo `ext-intl`, `ext-redis` trong `require`.

**Nâng cấp phiên bản PHP** ở dự án cũ: thêm test cho luồng ra tiền, chạy PHPStan và Rector, chạy CI song song hai phiên bản, sửa deprecation trước, rồi canary một máy. Mỗi bản PHP được hỗ trợ đầy đủ 2 năm và vá bảo mật thêm 2 năm.

**Luyện:** [009](https://giathanh.github.io/senior-interview-prep/#q9) · [012](https://giathanh.github.io/senior-interview-prep/#q12) · [212](https://giathanh.github.io/senior-interview-prep/#q212)

## 10. Câu hỏi đào sâu

**`==` giữa hai object so gì?** Cùng lớp và các thuộc tính bằng nhau theo `==`. `===` là cùng một instance.

**`clone` sao chép tới đâu?** Bản nông. Object lồng bên trong vẫn dùng chung, muốn tách phải viết `__clone`.

**Vì sao không dùng `rand()` tạo token?** Đoán được. Dùng `random_bytes` hoặc `random_int`.

**`include` khác `require`?** `include` thiếu file chỉ cảnh báo, `require` dừng chương trình. `_once` chỉ nạp một lần.

**`yield from` để làm gì?** Ủy quyền cho generator hoặc iterable khác, nhận cả giá trị `return` của nó. Lưu ý khóa có thể trùng khi gọi `iterator_to_array`.

**Magic method có hại gì?** `__get` và `__call` che lỗi gõ sai, chậm hơn và làm công cụ phân tích mù. Chỉ dùng ở ranh giới framework.

**PHP có đa luồng không?** Mô hình phổ biến là đa tiến trình. Song song hóa bằng nhiều worker, `pcntl_fork` trong CLI hoặc hàng đợi.

**Luyện thêm:** [001](https://giathanh.github.io/senior-interview-prep/#q1) · [002](https://giathanh.github.io/senior-interview-prep/#q2) · [003](https://giathanh.github.io/senior-interview-prep/#q3) · [004](https://giathanh.github.io/senior-interview-prep/#q4) · [005](https://giathanh.github.io/senior-interview-prep/#q5) · [007](https://giathanh.github.io/senior-interview-prep/#q7) · [008](https://giathanh.github.io/senior-interview-prep/#q8) · [010](https://giathanh.github.io/senior-interview-prep/#q10)

---

[Mục lục](README.md) · Trước: [PHP 5: Các phiên bản 7.4 đến 8.6 và nâng cấp](05-php-5-phien-ban.md) · Tiếp: [PHP 7: Bài luyện và câu hỏi phỏng vấn](07-php-7-bai-luyen.md)

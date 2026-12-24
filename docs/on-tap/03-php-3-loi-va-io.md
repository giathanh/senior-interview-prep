# PHP 3: Lỗi, file, dòng lệnh và gọi mạng

[Mục lục](README.md) · Trước: [PHP 2: Lập trình hướng đối tượng](02-php-2-oop.md) · Tiếp: [PHP 4: Request, session, PDO và bảo mật ở mức ngôn ngữ](04-php-4-web-va-pdo.md)

## 1. Hệ thống lỗi

Có hai cơ chế song song: **lỗi kiểu cũ** (warning, notice, deprecated) đi qua error handler, và **Throwable** đi qua `try/catch`.

```text
Throwable
├── Error            lỗi lập trình: TypeError, ValueError, ArgumentCountError,
│                    ArithmeticError → DivisionByZeroError, UnhandledMatchError
└── Exception        tình huống ứng dụng
    ├── ErrorException
    ├── JsonException
    ├── LogicException    → InvalidArgumentException, DomainException, OutOfRangeException
    └── RuntimeException  → OutOfBoundsException, UnexpectedValueException, PDOException
```

- `LogicException`: lỗi trong mã, sửa bằng cách sửa mã. `RuntimeException`: chỉ xảy ra lúc chạy.
- Framework hiện đại đổi warning thành `ErrorException`, nên đọc khóa mảng không tồn tại là ném lỗi trong Laravel nhưng chỉ cảnh báo ở PHP thuần.

```php
<?php
set_error_handler(static function (int $level, string $message, string $file, int $line): bool {
    if (! (error_reporting() & $level)) return false; // respect @ and the configured level
    throw new ErrorException($message, 0, $level, $file, $line);
});
try {
    $row = [];
    echo $row['missing'];
} catch (ErrorException $e) {
    echo $e->getMessage(), PHP_EOL; // Undefined array key "missing"
} finally {
    restore_error_handler();
}
```

**Production:** `display_errors=0`, `log_errors=1`, `error_reporting=E_ALL`. Ẩn lỗi khỏi người dùng, không ẩn khỏi log.

**Lỗi fatal** như hết bộ nhớ không bắt được bằng `try/catch`. Ghi nhận bằng `register_shutdown_function` và `error_get_last()`.

## 2. Thiết kế ngoại lệ

```php
<?php
abstract class CheckoutException extends RuntimeException {}

final class OutOfStock extends CheckoutException
{
    public function __construct(public readonly int $productId, public readonly int $available, ?Throwable $previous = null)
    {
        parent::__construct("Product {$productId} has only {$available} left", previous: $previous);
    }
}

function risky(): string
{
    try {
        throw new OutOfStock(5, 2);
    } catch (OutOfStock $e) {
        return "caught {$e->productId}";
    } finally {
        echo 'finally runs before the return value is delivered', PHP_EOL;
    }
}
echo risky(), PHP_EOL;
```

- Ngoại lệ mang **dữ liệu có cấu trúc** để tầng HTTP dựng phản hồi, không phải phân tích chuỗi.
- `return` trong `finally` **ghi đè** cả giá trị trả về lẫn ngoại lệ đang bay. Đừng làm.
- Kết quả dự kiến được như "không tìm thấy" có thể trả `null` hoặc object kết quả. Ngoại lệ cho việc phá vỡ luồng.
- Không nuốt lỗi bằng `catch` rỗng, và không vừa ghi log vừa ném tiếp ở mọi tầng, vì một lỗi thành năm dòng log.

**Luyện:** [007](https://giathanh.github.io/senior-interview-prep/#q7)

## 3. File và stream

Stream là giao diện chung cho file, HTTP, bộ nhớ, nén. Xử lý từng phần giúp bộ nhớ không phụ thuộc kích thước file.

```php
<?php
$path = tempnam(sys_get_temp_dir(), 'csv');
$out = fopen($path, 'wb');
foreach ([['id', 'name'], [1, 'Trà "Ô long"'], [2, "Two\nlines"]] as $row) {
    fputcsv($out, $row, escape: ''); // RFC 4180 quoting, no legacy backslash escape
}
fclose($out);

/** @return Generator<int, array<string, string>> */
function csv_rows(string $path): Generator
{
    $in = fopen($path, 'rb') ?: throw new RuntimeException("Cannot open $path");
    try {
        $header = fgetcsv($in, escape: '') ?: throw new UnexpectedValueException('Empty file');
        for ($line = 2; ($row = fgetcsv($in, escape: '')) !== false; $line++) {
            if (count($row) !== count($header)) throw new UnexpectedValueException("Bad row near $line");
            yield array_combine($header, $row);
        }
    } finally {
        fclose($in);
    }
}
foreach (csv_rows($path) as $row) echo json_encode($row, JSON_UNESCAPED_UNICODE), PHP_EOL;
unlink($path);
// {"id":"1","name":"Trà \"Ô long\""}
// {"id":"2","name":"Two\nlines"}
```

- `php://temp` giữ trong RAM tới 2 MB rồi chuyển ra đĩa. `php://output` ghi thẳng ra phản hồi. `php://input` là body thô.
- **Ghi file an toàn:** ghi ra file tạm **cùng ổ đĩa** rồi `rename()`. Người đọc chỉ thấy bản cũ hoặc bản mới, không thấy bản dở.
- `flock` khóa theo hợp tác, chỉ có tác dụng với chương trình cũng gọi `flock`.
- CSV mở bằng Excel: thêm BOM để đọc đúng tiếng Việt. Ô bắt đầu bằng `=`, `+`, `-`, `@` có thể thành công thức, nên thêm dấu nháy đơn phía trước (**CSV injection**).
- File lớn cho người dùng tải: để Nginx gửi bằng `X-Accel-Redirect`, hoặc dùng presigned URL.

**Luyện:** [008](https://giathanh.github.io/senior-interview-prep/#q8) · [098](https://giathanh.github.io/senior-interview-prep/#q98)

## 4. JSON và XML

```php
<?php
$json = json_encode(['name' => 'Trà', 'price' => 10.0, 'tags' => []],
    JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE | JSON_PRESERVE_ZERO_FRACTION);
echo $json, PHP_EOL; // {"name":"Trà","price":10.0,"tags":[]}

$data = json_decode('{"id":12345678901234567890}', true, 512, JSON_THROW_ON_ERROR | JSON_BIGINT_AS_STRING);
var_dump($data['id']); // string, precision kept

try {
    json_decode('{bad', flags: JSON_THROW_ON_ERROR);
} catch (JsonException) {
    echo 'invalid json', PHP_EOL;
}
```

- Không có `JSON_THROW_ON_ERROR` thì lỗi trả `null`, trùng với JSON `null` hợp lệ.
- Mảng rỗng luôn thành `[]`. Client chờ object thì ép `(object) []`.
- **XML:** file lớn dùng `XMLReader`. Không bật `LIBXML_NOENT` với dữ liệu ngoài, vì mở đường cho **XXE**.

## 5. HTTP client và gọi song song

cURL cần đặt tối thiểu: `CURLOPT_CONNECTTIMEOUT`, `CURLOPT_TIMEOUT`, `CURLOPT_RETURNTRANSFER`. Mặc định cURL không giới hạn tổng thời gian. Không bao giờ tắt `CURLOPT_SSL_VERIFYPEER`.

Ba lời gọi 200 ms chạy lần lượt tốn 600 ms, chạy song song bằng `curl_multi`, Guzzle pool hoặc `Http::pool()` tốn khoảng 200 ms. Mỗi phản hồi vẫn cần xử lý lỗi riêng.

Phân biệt ba loại lỗi: không kết nối được, hết giờ (**không rõ kết quả**), và có phản hồi nhưng mã lỗi.

**Luyện:** [096](https://giathanh.github.io/senior-interview-prep/#q96)

## 6. Chương trình dòng lệnh và daemon

```php
<?php
// Graceful worker loop: finish the current job, then stop.
pcntl_async_signals(true);
$running = true;
pcntl_signal(SIGTERM, function () use (&$running): void { $running = false; });

$done = 0;
while ($running && $done < 100) {
    $done++;                                     // process one job here
    if ($done === 3) posix_kill(getmypid(), SIGTERM); // simulate a deploy
}
echo "stopped after {$done} jobs", PHP_EOL; // stopped after 3 jobs
```

- Mã thoát `0` là thành công, khác `0` là lỗi. CI và cron dựa vào đây.
- Ghi kết quả ra `STDOUT`, ghi lỗi và tiến độ ra `STDERR`.
- CLI mặc định không giới hạn thời gian, `php.ini` có thể khác với FPM. Kiểm tra bằng `php --ini`.
- Kết nối DB bị đóng khi nhàn rỗi lâu ("server has gone away"), nên worker phải kết nối lại.
- Chạy lệnh ngoài: truyền **mảng** cho `proc_open` hoặc Symfony Process để không qua shell. Bắt buộc dùng chuỗi thì `escapeshellarg` từng đối số.
- Không cho hai bản cron chạy đè: `flock -n` ngoài shell, hoặc khóa trong Redis/DB.

**Luyện:** [031](https://giathanh.github.io/senior-interview-prep/#q31) · [220](https://giathanh.github.io/senior-interview-prep/#q220)

## 7. Output buffering

`ob_start()` gom đầu ra vào bộ đệm. Hiểu nó để gỡ lỗi "headers already sent": đã có ký tự gửi đi trước `header()`, thường do khoảng trắng trước `<?php`, BOM hoặc `echo` gỡ lỗi. File chỉ chứa PHP nên bỏ thẻ đóng `?>`.

Stream phản hồi dài phải tắt các tầng đệm: `ob_end_flush`, `flush`, và `X-Accel-Buffering: no` với Nginx.

## 8. Gỡ lỗi và đo

- **Xdebug:** bước từng dòng, stack trace, độ phủ. Không cài ở production vì chậm.
- **Profiler:** Xdebug hoặc SPX ở local. Công cụ lấy mẫu như Excimer hoặc APM ở production.
- `hrtime(true)` để đo khoảng thời gian, vì `microtime` có thể nhảy khi đồng bộ giờ.
- `memory_get_peak_usage(true)` cho bộ nhớ thật đã xin từ hệ điều hành.
- Tiến trình treo: `strace -p PID` xem đang chờ lời gọi hệ thống nào, `slowlog` của FPM xem đang ở dòng nào.

**Luyện:** [011](https://giathanh.github.io/senior-interview-prep/#q11)

## 9. Hỏi nhanh

**`@` có hại gì?** Che lỗi thật và vẫn gọi error handler. Kiểm tra giá trị trả về thay cho nó.

**`die` trong thư viện?** Không. Bên gọi không xử lý được và không test được.

**Tăng `memory_limit` khi hết bộ nhớ?** Chỉ là tạm. Tìm chỗ nạp cả tập dữ liệu, chuyển sang generator hoặc xử lý theo lô.

**`file_get_contents` cho URL?** Được, nhưng mặc định khó kiểm soát timeout và lỗi HTTP. Dùng HTTP client.

---

[Mục lục](README.md) · Trước: [PHP 2: Lập trình hướng đối tượng](02-php-2-oop.md) · Tiếp: [PHP 4: Request, session, PDO và bảo mật ở mức ngôn ngữ](04-php-4-web-va-pdo.md)

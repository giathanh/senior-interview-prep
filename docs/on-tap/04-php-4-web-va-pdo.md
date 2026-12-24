# PHP 4: Request, session, PDO và bảo mật ở mức ngôn ngữ

[Mục lục](README.md) · Trước: [PHP 3: Lỗi, file, dòng lệnh và gọi mạng](03-php-3-loi-va-io.md) · Tiếp: [PHP 5: Các phiên bản 7.4 đến 8.6 và nâng cấp](05-php-5-phien-ban.md)

Framework che phần này đi. Người phỏng vấn hỏi để biết bạn có hiểu bên dưới không.

## 1. Request và response thuần

| Biến | Nội dung |
|---|---|
| `$_GET`, `$_POST` | Query string, body dạng form |
| `$_FILES` | File tải lên |
| `$_COOKIE`, `$_SESSION` | Cookie, session |
| `$_SERVER` | Header, phương thức, IP |
| `php://input` | Body thô, cần cho JSON |

- `$_POST` chỉ có dữ liệu với `application/x-www-form-urlencoded` và `multipart/form-data`. JSON phải tự đọc.
- `PUT` và `PATCH` dạng multipart không tự đổ vào `$_POST`. Từ 8.4 có `request_parse_body()`.
- Header do client gửi nằm ở `HTTP_*` và **giả được**. `X-Forwarded-For` chỉ tin khi request đến từ proxy của mình (trusted proxies).
- `max_input_vars` mặc định 1000. Form quá lớn bị **cắt âm thầm** kèm cảnh báo.

**PSR-7** là interface cho message, bất biến. **PSR-15** cho middleware và handler. **PSR-3** log, **PSR-6/16** cache, **PSR-11** container, **PSR-18** HTTP client, **PSR-20** đồng hồ.

Pipeline middleware tối giản:

```php
<?php
/** @param list<callable(string, callable): string> $layers */
function pipeline(array $layers, callable $core): callable
{
    // Build from the inside out so the first layer ends up outermost.
    return array_reduce(
        array_reverse($layers),
        static fn (callable $next, callable $layer): callable =>
            static fn (string $request): string => $layer($request, $next),
        $core,
    );
}
$log = static fn (string $r, callable $next): string => 'log(' . $next($r) . ')';
$auth = static fn (string $r, callable $next): string => $r === 'guest' ? '401' : 'auth(' . $next($r) . ')';

$app = pipeline([$log, $auth], static fn (string $r): string => "hello $r");
echo $app('an'), ' ', $app('guest'), PHP_EOL; // log(auth(hello an)) log(401)
```

**Luyện:** [010](https://giathanh.github.io/senior-interview-prep/#q10) · [019](https://giathanh.github.io/senior-interview-prep/#q19)

## 2. Session

1. `session_start()` đọc cookie `PHPSESSID`, nạp dữ liệu qua save handler và **khóa** nó.
2. Cuối request, dữ liệu được ghi lại và nhả khóa.

- Khóa khiến các request cùng phiên chạy tuần tự. Gọi `session_write_close()` ngay sau khi ghi xong.
- Handler Redis trong ứng dụng thuần có thể **không khóa**, khi đó hai request ghi đè nhau. Laravel mặc định cũng không khóa session.
- Sau đăng nhập phải `session_regenerate_id(true)` để chống session fixation.
- Nhiều máy chủ thì chuyển session sang Redis hoặc DB, không dùng file cục bộ.

**PHP 8.6 đổi mặc định an toàn hơn:** `session.use_strict_mode=1`, `session.cookie_httponly=1`, `session.cookie_samesite=Lax`. Ứng dụng nhận POST từ site khác có kèm session, như trang trả về từ cổng thanh toán, phải kiểm tra lại khi nâng cấp.

**Luyện:** [233](https://giathanh.github.io/senior-interview-prep/#q233) · [058](https://giathanh.github.io/senior-interview-prep/#q58)

## 3. PDO

```php
<?php
$pdo = new PDO('sqlite::memory:', options: [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,      // default since PHP 8
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES => false,
]);
$pdo->exec('CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, price INT)');

$insert = $pdo->prepare('INSERT INTO products (name, price) VALUES (:name, :price)');
foreach ([['Tea', 30], ['Coffee', 50], ["O'Brien mug", 90]] as [$name, $price]) {
    $insert->execute(['name' => $name, 'price' => $price]); // parsed once, executed many times
}

// A list needs one placeholder per value.
$ids = [1, 3];
$marks = implode(',', array_fill(0, count($ids), '?'));
$select = $pdo->prepare("SELECT id, name FROM products WHERE id IN ($marks) ORDER BY id");
$select->execute($ids);
echo json_encode($select->fetchAll(PDO::FETCH_KEY_PAIR)), PHP_EOL; // {"1":"Tea","3":"O'Brien mug"}
```

**Emulated và native prepare (MySQL):**

| | Emulated (mặc định của PDO MySQL) | Native |
|---|---|---|
| Ai ghép tham số | PHP, có escape | Server nhận câu lệnh và dữ liệu riêng |
| Số lượt mạng | 1 | 2 cho lần đầu |
| `LIMIT ?` | Phải bind kiểu `PARAM_INT` | Hoạt động với số |
| Nhiều câu lệnh trong một chuỗi | Có thể | Không |

Cả hai đều chống injection nếu charset đặt đúng trong DSN (`charset=utf8mb4`). Laravel tắt emulate mặc định.

- Danh sách `IN` rỗng tạo SQL sai cú pháp. Xử lý riêng trước.
- **Buffered query** mặc định nạp hết kết quả vào RAM của PHP. Đặt `MYSQL_ATTR_USE_BUFFERED_QUERY=false` để đọc dần, nhưng không chạy được truy vấn khác trên cùng kết nối cho tới khi đọc xong.
- **Persistent connection** giữ kết nối qua các request. Trạng thái như biến session hoặc transaction dở có thể còn lại. Chỉ dùng khi đã đo và hiểu rủi ro.

**Transaction bằng PDO:**

```php
<?php
/**
 * @template T
 * @param callable(PDO): T $work
 * @return T
 */
function transactional(PDO $pdo, callable $work, int $attempts = 3): mixed
{
    for ($attempt = 1; ; $attempt++) {
        $pdo->beginTransaction();
        try {
            $result = $work($pdo);
            $pdo->commit();
            return $result;
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            // 40001: serialization failure or MySQL deadlock, safe to run again
            $retryable = $e instanceof PDOException && ($e->errorInfo[0] ?? '') === '40001';
            if (! $retryable || $attempt >= $attempts) throw $e;
            usleep(random_int(5_000, 20_000) * $attempt);
        }
    }
}
$db = new PDO('sqlite::memory:');
$db->exec('CREATE TABLE t (v INT)');
$tries = 0;
transactional($db, function (PDO $p) use (&$tries): void {
    $p->exec('INSERT INTO t VALUES (1)');
    if (++$tries < 3) {
        $e = new PDOException('simulated deadlock');
        $e->errorInfo = ['40001', 1213, 'Deadlock'];
        throw $e;
    }
});
echo $tries, ' tries, rows: ', $db->query('SELECT COUNT(*) FROM t')->fetchColumn(), PHP_EOL; // 3 tries, rows: 1
```

**Luyện:** [051](https://giathanh.github.io/senior-interview-prep/#q51) · [061](https://giathanh.github.io/senior-interview-prep/#q61) · [221](https://giathanh.github.io/senior-interview-prep/#q221)

## 4. Mật khẩu, ngẫu nhiên và mã hóa

```php
<?php
$hash = password_hash('s3cret', PASSWORD_DEFAULT, ['cost' => 10]);
var_dump(password_verify('s3cret', $hash));                             // true
var_dump(password_needs_rehash($hash, PASSWORD_DEFAULT, ['cost' => 12])); // true, upgrade at next login

$key = sodium_crypto_secretbox_keygen();
$nonce = random_bytes(SODIUM_CRYPTO_SECRETBOX_NONCEBYTES); // never reuse with the same key
$cipher = sodium_crypto_secretbox('0912345678', $nonce, $key);
var_dump(sodium_crypto_secretbox_open($cipher, $nonce, $key) === '0912345678'); // true
$cipher[0] = $cipher[0] ^ "\x01";
var_dump(sodium_crypto_secretbox_open($cipher, $nonce, $key)); // false: tampering detected
```

- Không dùng `md5`, `sha1` cho mật khẩu: quá nhanh nên dễ dò.
- `password_verify` đã so sánh với thời gian cố định và đọc thuật toán từ chính hash.
- Token: `bin2hex(random_bytes(32))`. Trong DB chỉ lưu `hash('sha256', $token)`.
- `uniqid`, `mt_rand`, `rand` đoán được, không dùng cho bảo mật.

**Luyện:** [211](https://giathanh.github.io/senior-interview-prep/#q211)

## 5. Kiểm tra dữ liệu

```php
<?php
var_dump(filter_var('42', FILTER_VALIDATE_INT, ['options' => ['min_range' => 1, 'max_range' => 100]])); // int(42)
var_dump(filter_var('4.2', FILTER_VALIDATE_INT));                                   // false
var_dump(filter_var('off', FILTER_VALIDATE_BOOL, FILTER_NULL_ON_FAILURE));          // false
var_dump(filter_var('maybe', FILTER_VALIDATE_BOOL, FILTER_NULL_ON_FAILURE));        // NULL
var_dump(filter_var('javascript://x%0Aalert(1)', FILTER_VALIDATE_URL) !== false);   // true: scheme is not checked
```

**Kiểm tra (validate)** từ chối dữ liệu sai. **Làm sạch (sanitize)** sửa dữ liệu. **Escape** đổi dạng khi xuất. Ba việc ở ba nơi khác nhau. `htmlspecialchars($s, ENT_QUOTES, 'UTF-8')` khi xuất HTML, không gọi lúc lưu DB.

## 6. Upload

`$_FILES['f']['type']` và tên file do client gửi, **không tin được**. Kiểm tra `error`, `is_uploaded_file`, nội dung bằng `finfo`, rồi `move_uploaded_file` với tên tự sinh.

Ba giới hạn phải khớp: `upload_max_filesize` < `post_max_size` ≤ `client_max_body_size` của Nginx. Vượt `post_max_size` thì `$_POST` và `$_FILES` **đều rỗng**, dễ nhầm là người dùng gửi form trống.

**Luyện:** [064](https://giathanh.github.io/senior-interview-prep/#q64)

## 7. Cấu hình php.ini đáng nhớ

| Chỉ thị | Gợi ý production |
|---|---|
| `display_errors` | `Off` |
| `expose_php` | `Off` |
| `memory_limit` | 128–256 MB cho web, khớp với cách tính `max_children` |
| `max_execution_time` | 30 giây hoặc ít hơn |
| `opcache.enable` | `1`, và `validate_timestamps=0` khi deploy có reload |
| `realpath_cache_size` | Tăng với dự án nhiều file |
| `date.timezone` | `UTC` |

Chỉ thị `PHP_INI_SYSTEM` không đổi được bằng `ini_set`.

## 8. Hỏi nhanh

**CGI, FastCGI, FPM, mod_php?** CGI tạo tiến trình cho mỗi request. FastCGI giữ tiến trình sống. FPM là bộ quản lý FastCGI. mod_php chạy trong Apache, buộc dùng prefork.

**Nginx và FPM nói chuyện bằng gì?** FastCGI qua Unix socket (cùng máy, ít chi phí hơn) hoặc TCP (khác máy hoặc container).

**Có cần đóng kết nối PDO?** Hết request thì tự đóng. Worker sống lâu thì nên chủ động gán `null`.

**Cookie và session khác gì?** Cookie nằm ở trình duyệt, người dùng đọc và sửa được. Session nằm ở server, cookie chỉ giữ ID.

**`SameSite=None` cần gì?** Phải kèm `Secure`.

---

[Mục lục](README.md) · Trước: [PHP 3: Lỗi, file, dòng lệnh và gọi mạng](03-php-3-loi-va-io.md) · Tiếp: [PHP 5: Các phiên bản 7.4 đến 8.6 và nâng cấp](05-php-5-phien-ban.md)

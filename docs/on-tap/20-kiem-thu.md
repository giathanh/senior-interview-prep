# Kiểm thử và chất lượng mã backend

[Mục lục](README.md) · Trước: [Redis, hàng đợi và hệ phân tán](19-redis-queue-phan-tan.md) · Tiếp: [Node.js và NestJS cho backend](21-nodejs.md)

Bổ sung cho [backend, mục 14](backend.md#14-kiểm-thử).

## 1. Test để làm gì

Test tốt có bốn tính chất: bắt được lỗi thật, không vỡ khi refactor, chạy nhanh, dễ đọc khi đỏ. Tăng tính chất này thường giảm tính chất khác, nên chọn theo rủi ro.

**Độ phủ** cho biết chỗ **chưa** được chạy, không chứng minh chỗ đã chạy là đúng. Mã ra tiền cần xét thêm **mutation testing** (Infection): sửa lén mã xem test có đỏ không.

## 2. Test double

| Loại | Làm gì |
|---|---|
| Dummy | Lấp chỗ tham số, không dùng tới |
| Stub | Trả giá trị định sẵn |
| Fake | Cài đặt thật nhưng đơn giản, như kho trong bộ nhớ |
| Spy | Ghi lại lời gọi để kiểm tra sau |
| Mock | Đặt kỳ vọng trước, sai là đỏ |

Ưu tiên **fake** cho ranh giới hệ thống. Mock nhiều lời gọi nội bộ khiến test vỡ khi refactor dù hành vi không đổi.

```php
<?php
interface PaymentGateway { public function charge(string $key, int $amount): string; }

/** Behaves like the real gateway: the same key never charges twice. */
final class FakeGateway implements PaymentGateway
{
    /** @var array<string, array{id: string, amount: int}> */
    private array $charges = [];
    private ?Throwable $nextError = null;

    public function failNextWith(Throwable $e): void { $this->nextError = $e; }

    public function charge(string $key, int $amount): string
    {
        if ($error = $this->nextError) {
            $this->nextError = null;
            throw $error;
        }
        $this->charges[$key] ??= ['id' => 'ch_' . (count($this->charges) + 1), 'amount' => $amount];
        return $this->charges[$key]['id'];
    }

    public function totalCharged(): int { return array_sum(array_column($this->charges, 'amount')); }
}

$gateway = new FakeGateway();
$gateway->charge('order-1', 500);
$gateway->charge('order-1', 500); // a retry
echo $gateway->totalCharged(), PHP_EOL; // 500
```

Fake có thể lệch với dịch vụ thật. Viết **contract test** chạy cùng bộ kiểm tra cho cả fake lẫn sandbox.

**Luyện:** [082](https://giathanh.github.io/senior-interview-prep/#q82) · [083](https://giathanh.github.io/senior-interview-prep/#q83)

## 3. Test Laravel thực tế

```php
public function test_checkout_is_idempotent_and_reserves_stock(): void
{
    $user = User::factory()->create();
    $product = Product::factory()->create(['stock' => 5, 'price' => 100]);
    $payload = ['items' => [['product_id' => $product->id, 'quantity' => 2]]];
    $headers = ['Idempotency-Key' => (string) Str::uuid()];

    $first = $this->actingAs($user)->postJson('/api/orders', $payload, $headers)->assertCreated();
    $second = $this->postJson('/api/orders', $payload, $headers)->assertCreated();

    // Assert outcomes that matter to the business, not internal calls.
    $this->assertSame($first->json('data.id'), $second->json('data.id'));
    $this->assertDatabaseCount('orders', 1);
    $this->assertSame(3, $product->refresh()->stock);
}
```

- `RefreshDatabase` bọc mỗi test trong transaction rồi rollback. Test khóa đồng thời hoặc `afterCommit` cần cách khác như `DatabaseMigrations`.
- Factory có state đặt tên nghiệp vụ: `Order::factory()->paid()`.
- `Http::preventStrayRequests()` ở lớp test gốc để không gọi nhầm mạng thật.
- Chặn N+1 bằng `$this->expectsDatabaseQueryCount(n)` ở endpoint quan trọng.
- Dùng **cùng loại DB với production**. SQLite khác MySQL ở khóa, collation, JSON, độ nghiêm ngặt của kiểu.

## 4. Test điều khó

| Tình huống | Cách |
|---|---|
| Thời gian | `$this->travelTo(...)`, hoặc tiêm `ClockInterface` |
| Ngẫu nhiên | Tiêm bộ sinh số, kiểm tra tính chất thay vì giá trị |
| Đồng thời | Nhiều tiến trình thật, kiểm tra bất biến cuối cùng như `stock >= 0` |
| Job chạy hai lần | Gọi `handle()` hai lần rồi so trạng thái |
| Lỗi giữa chừng | Fake ném lỗi sau bước N, kiểm tra trạng thái và retry |
| Migration | Chạy lên và xuống với dữ liệu mẫu trong CI |
| Mã cũ không test được | Characterization test ở mức HTTP trước |

**Property-based testing:** kiểm tra tính chất với nhiều dữ liệu sinh ra, ví dụ "tổng các phần chia luôn bằng số tiền gốc":

```php
<?php
/** Splits an amount without losing a unit. @return list<int> */
function allocate(int $amount, int $parts): array
{
    $base = intdiv($amount, $parts);
    $rest = $amount % $parts;
    return array_map(static fn (int $i): int => $base + ($i < $rest ? 1 : 0), range(0, $parts - 1));
}

for ($i = 0; $i < 500; $i++) {
    $amount = random_int(0, 1_000_000);
    $shares = allocate($amount, random_int(1, 50));
    if (array_sum($shares) !== $amount || max($shares) - min($shares) > 1) {
        throw new LogicException("Broken for {$amount}");
    }
}
echo implode(',', allocate(100, 3)), PHP_EOL; // 34,33,33
```

**Luyện:** [081](https://giathanh.github.io/senior-interview-prep/#q81) · [084](https://giathanh.github.io/senior-interview-prep/#q84)

## 5. TDD, khi nào dùng

Hợp khi quy tắc rõ và nhiều nhánh như tính phí, trạng thái đơn, hoặc khi **sửa lỗi** (viết test tái hiện trước). Ít hợp khi đang dò thiết kế hoặc giao diện. Điều cần giữ là đã thấy test đỏ đúng lý do trước khi xanh.

## 6. Phân tích tĩnh và định dạng

- **PHPStan/Larastan** tăng mức dần. Dự án cũ dùng **baseline** để chỉ chặn lỗi mới, rồi giảm baseline mỗi sprint.
- **Rector** nâng cú pháp tự động, chạy trong PR riêng.
- **Pint** hoặc PHP-CS-Fixer để không tranh luận về định dạng khi review.
- Quy tắc phụ thuộc giữa module bằng Deptrac hoặc arch test.

**Luyện:** [086](https://giathanh.github.io/senior-interview-prep/#q86)

## 7. Test tải và hiệu năng

| Loại | Trả lời |
|---|---|
| Load | Chịu được tải dự kiến không? |
| Stress | Gãy ở đâu và gãy thế nào? |
| Spike | Tăng đột ngột thì sao? |
| Soak | Chạy nhiều giờ có rò bộ nhớ không? |

Dùng k6 hoặc tương đương với dữ liệu cỡ production. Đặt ngưỡng trước, ví dụ p95 dưới 300 ms và lỗi dưới 0,1%. Công cụ chờ phản hồi rồi mới gửi tiếp sẽ che bớt độ trễ thật khi server nghẽn, nên chọn chế độ **tốc độ đến cố định**.

## 8. Code review

Thứ tự đọc: mục đích → tính đúng và trường hợp biên → an toàn dữ liệu, bảo mật → khả năng vận hành → dễ đọc. Định dạng để máy lo.

- Phân biệt **bắt buộc sửa** và **gợi ý**.
- Hỏi thay vì phán: "Nếu hai request cùng tới thì đoạn này ra sao?"
- PR nhỏ, một mục đích. PR 900 dòng thì đề nghị tách, riêng bản vá gấp đi trước.
- Với migration và job: hỏi về rollback, mã cũ và mới chạy song song.

**Luyện:** [087](https://giathanh.github.io/senior-interview-prep/#q87) · [202](https://giathanh.github.io/senior-interview-prep/#q202) · [204](https://giathanh.github.io/senior-interview-prep/#q204) · [208](https://giathanh.github.io/senior-interview-prep/#q208)

## 9. Câu hỏi đào sâu

**Dự án không có test thì bắt đầu ở đâu?** Smoke test cho luồng ra tiền, rồi test cho mỗi lỗi được sửa và mỗi phần sắp đổi. Không đặt mục tiêu phủ 80% ngay.

**Test chạy 40 phút thì làm gì?** Chạy song song, đo test chậm nhất, chuyển bớt E2E xuống tầng thấp, chọn test theo thay đổi ở PR và chạy đủ trước khi phát hành.

**Test private method không?** Không. Kiểm tra qua hành vi công khai. Muốn test riêng thì đó là dấu hiệu nên tách lớp.

**Flaky test xử lý sao?** Coi là lỗi: tái hiện bằng cách chạy lặp và đổi thứ tự, tìm nguyên nhân. Chạy lại tới khi xanh là che lỗi.

> **English:** "I mock at the system boundary, and I run a contract test so my fake can't drift from the real service."

---

[Mục lục](README.md) · Trước: [Redis, hàng đợi và hệ phân tán](19-redis-queue-phan-tan.md) · Tiếp: [Node.js và NestJS cho backend](21-nodejs.md)

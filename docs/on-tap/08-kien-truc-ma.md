# OOP, design pattern và kiến trúc mã

[Mục lục](README.md) · Trước: [PHP 7: Bài luyện và câu hỏi phỏng vấn](07-php-7-bai-luyen.md) · Tiếp: [Laravel 1: Route, controller, validation, phân quyền](09-laravel-1-http.md)

Senior được đánh giá ở việc chọn mức cấu trúc **vừa đủ**. Mỗi mẫu dưới đây đều kèm lúc không nên dùng.

## 1. Bốn tính chất OOP nói theo cách có ích

- **Encapsulation:** object tự bảo vệ quy tắc của mình. `$order->cancel()` kiểm tra trạng thái, thay cho `$order->status = 'cancelled'` ở mười nơi.
- **Abstraction:** bên gọi biết *làm gì*, không cần biết *làm thế nào*.
- **Inheritance:** chia sẻ kiểu và hành vi. Ràng buộc chặt, nên dùng ít.
- **Polymorphism:** thay chuỗi `if` theo loại bằng nhiều lớp cùng interface.

**Anemic model** chỉ có getter và setter, còn quy tắc rải ở service. Chấp nhận được với CRUD. Khi quy tắc nhiều, hãy đưa hành vi về nơi giữ dữ liệu.

## 2. Coupling và cohesion

Phần lớn nguyên tắc thiết kế quy về hai câu hỏi:
- **Cohesion:** những thứ đổi cùng nhau có nằm cùng chỗ không?
- **Coupling:** sửa A thì có buộc phải sửa B không?

DRY nói về **kiến thức**, không phải về dòng mã giống nhau. Hai đoạn giống nhau nhưng đổi vì lý do khác nhau thì để riêng. Trừu tượng sai tốn kém hơn lặp mã.

## 3. Nhóm pattern hay gặp

| Pattern | Vấn đề giải quyết | Trong Laravel | Không dùng khi |
|---|---|---|---|
| Strategy | Nhiều thuật toán thay nhau | Driver của Cache, Queue | Chỉ có một cách |
| Factory, Manager | Chọn lớp theo cấu hình | `Cache::store()` | `new` là đủ |
| Adapter | Giao diện ngoài không khớp | Flysystem | Bạn sở hữu cả hai phía |
| Decorator | Thêm hành vi, giữ interface | Lớp bọc cache quanh repository | Một chỗ gọi duy nhất |
| Chain of responsibility | Chuỗi bước có thể dừng | Middleware, `Pipeline` | Thứ tự các bước ngầm định khó hiểu |
| Observer | Nhiều bên phản ứng một sự kiện | Event và listener | Bước đó **bắt buộc** phải thành công |
| Template method | Khung cố định, bước thay đổi | Lớp `Command` | Có thể dùng composition |
| Specification | Kết hợp điều kiện nghiệp vụ | Query scope | Điều kiện đơn giản |
| Null object | Bỏ kiểm tra `null` lặp lại | `withDefault()` ở quan hệ | Thiếu dữ liệu là lỗi thật |
| Facade (GoF) | Một cửa cho hệ thống con phức tạp | Khác Facade của Laravel, vốn là proxy tĩnh tới container | |

Ví dụ kết hợp Strategy, registry và Decorator:

```php
<?php
declare(strict_types=1);

interface ShippingCarrier
{
    public function code(): string;
    public function quote(int $grams): int;
}

final class FlatRate implements ShippingCarrier
{
    public function code(): string { return 'flat'; }
    public function quote(int $grams): int { return 30_000; }
}

final class ByWeight implements ShippingCarrier
{
    public function code(): string { return 'weight'; }
    public function quote(int $grams): int { return 15_000 + 5_000 * (int) ceil($grams / 500); }
}

/** Decorator: adds behaviour without touching any carrier. */
final class FreeAbove implements ShippingCarrier
{
    public function __construct(private ShippingCarrier $inner, private int $freeFromGrams) {}
    public function code(): string { return $this->inner->code(); }
    public function quote(int $grams): int
    {
        return $grams >= $this->freeFromGrams ? 0 : $this->inner->quote($grams);
    }
}

final class CarrierRegistry
{
    /** @var array<string, ShippingCarrier> */
    private array $carriers = [];

    public function __construct(ShippingCarrier ...$carriers)
    {
        foreach ($carriers as $carrier) {
            $this->carriers[$carrier->code()] = $carrier;
        }
    }

    public function get(string $code): ShippingCarrier
    {
        return $this->carriers[$code] ?? throw new DomainException("Unknown carrier: {$code}");
    }
}

$registry = new CarrierRegistry(new FlatRate(), new FreeAbove(new ByWeight(), 10_000));
echo $registry->get('weight')->quote(1200), ' ', $registry->get('weight')->quote(12_000), PHP_EOL; // 30000 0
```

Thêm hãng mới chỉ cần thêm lớp và đăng ký. Test hợp đồng chung chạy cho mọi `ShippingCarrier` để bảo đảm lớp nào cũng thay được cho nhau.

**Luyện:** [013](https://giathanh.github.io/senior-interview-prep/#q13) · [014](https://giathanh.github.io/senior-interview-prep/#q14) · [015](https://giathanh.github.io/senior-interview-prep/#q15)

## 4. Phân tầng: từ MVC tới hexagonal

| Mức | Cấu trúc | Phù hợp |
|---|---|---|
| 1 | Controller + Eloquent | CRUD, trang quản trị nhỏ |
| 2 | Controller → Action → Eloquent | Phần lớn dự án Laravel |
| 3 | Module có API công khai, Action, sự kiện nội bộ | Nhiều đội hoặc nghiệp vụ lớn |
| 4 | Hexagonal: domain không biết framework, giao tiếp qua port và adapter | Quy tắc phức tạp, sống lâu, nhiều kênh vào |

**Hexagonal** đảo chiều phụ thuộc: domain định nghĩa interface `PaymentGateway` (port), hạ tầng cài `StripeGateway` (adapter). Lợi ích là test quy tắc không cần DB. Cái giá là phải ánh xạ qua lại giữa entity và Eloquent. Với CRUD, cái giá đó không đáng.

**Quy tắc phụ thuộc** phải kiểm tra tự động bằng Deptrac, PHPStan hoặc `arch()` của Pest. Chỉ ghi trong wiki thì sẽ bị phá.

## 5. DDD phần dùng được ngay

- **Ubiquitous language:** tên lớp dùng đúng từ của nghiệp vụ. Kế toán nói "ghi nhận công nợ" thì không đặt là `updateData`.
- **Bounded context:** "sản phẩm" của kho và của marketing là hai mô hình khác nhau. Đừng cố làm một lớp `Product` 80 cột cho cả hai.
- **Value object:** bất biến, so bằng giá trị, tự kiểm tra hợp lệ. Ví dụ `Money`, `Email`, `DateRange`.
- **Entity:** có danh tính xuyên suốt vòng đời.
- **Aggregate:** nhóm object phải nhất quán **cùng lúc**, sửa qua một gốc và lưu trong một transaction. Giữ aggregate nhỏ. Aggregate khác thì tham chiếu bằng ID.
- **Domain event:** việc đã xảy ra, đặt tên quá khứ như `OrderPaid`.

Dấu hiệu aggregate quá lớn: hai người sửa hai phần không liên quan mà vẫn xung đột khóa.

## 6. CQRS và event sourcing

**CQRS** tách mô hình đọc và ghi. Dạng nhẹ rất phổ biến: ghi qua Action và model, đọc bằng query riêng trả DTO cho màn hình báo cáo. Dạng nặng có hai kho dữ liệu và chấp nhận trễ.

**Event sourcing** lưu chuỗi sự kiện làm nguồn sự thật, trạng thái là kết quả phát lại. Hợp khi cần lịch sử đầy đủ như sổ cái. Cái giá: đổi cấu trúc sự kiện cũ, xóa dữ liệu cá nhân, dựng lại projection. Thường một bảng audit log là đủ.

Ngay cả khi không dùng event sourcing, **sổ cái append-only** vẫn là cách đúng cho tiền: không sửa số dư trực tiếp mà thêm bút toán, bút toán sai thì thêm bút toán đảo.

## 7. Sự kiện: đồng bộ hay bất đồng bộ

- Bước bắt buộc (trừ kho) gọi **trực tiếp** trong action. Đọc mã là thấy.
- Phản ứng phụ (gửi mail, cập nhật báo cáo) dùng event, chạy queue **sau commit**.
- Observer của Eloquent làm luồng khó lần theo và không chạy với cập nhật hàng loạt. Dùng ít, chỉ cho việc kỹ thuật.

**Luyện:** [016](https://giathanh.github.io/senior-interview-prep/#q16) · [018](https://giathanh.github.io/senior-interview-prep/#q18) · [178](https://giathanh.github.io/senior-interview-prep/#q178)

## 8. Refactor mã cũ

1. **Khóa hành vi hiện tại** bằng characterization test, kể cả hành vi trông có vẻ sai.
2. Tìm **seam**, nơi thay được phụ thuộc mà không sửa nhiều: tham số, constructor, interface bọc lớp tĩnh.
3. Tách từng bước nhỏ, mỗi bước phát hành được. Không trộn refactor và đổi hành vi trong một PR.
4. Hệ thống lớn dùng **strangler fig**: proxy chuyển dần từng route sang phần mới, phần cũ teo lại.
5. Khi thay thuật toán quan trọng, chạy song song, so kết quả rồi mới chuyển.

**Viết lại từ đầu** hiếm khi thắng, vì mã cũ chứa nhiều quy tắc không ai ghi lại. Chỉ chọn khi phạm vi nhỏ, hoặc nền tảng không còn được hỗ trợ và không có đường nâng cấp.

**Code smell đáng nhắc:** hàm nhận cờ boolean đổi hành vi, mảng tham số không kiểu, primitive obsession, feature envy (hàm toàn dùng dữ liệu của lớp khác), shotgun surgery (một thay đổi sửa mười file).

**Luyện:** [017](https://giathanh.github.io/senior-interview-prep/#q17) · [126](https://giathanh.github.io/senior-interview-prep/#q126) · [167](https://giathanh.github.io/senior-interview-prep/#q167)

## 9. Câu hỏi đào sâu

**Composition hơn inheritance vì sao?** Kế thừa cố định lúc viết mã và lộ chi tiết lớp cha. Composition đổi được lúc chạy và test từng phần.

**Singleton có xấu không?** Pattern singleton dùng `getInstance()` là trạng thái toàn cục. Để container quản lý một instance thì ổn, vì lớp vẫn nhận phụ thuộc qua constructor.

**Interface cho mọi service?** Không. Tạo khi có hai cách cài, khi vượt ranh giới hệ thống, hoặc khi cần đảo chiều phụ thuộc giữa module.

**Service class phình to thì sao?** Tách theo use case. Mỗi action một phương thức công khai, tên là động từ.

**Transaction mở ở đâu?** Ở tầng use case, nơi biết trọn phạm vi công việc. Không mở trong repository hay controller.

> **English:** "I choose the simplest structure that keeps the rules testable. I add a layer when I can name the change it protects us from."

---

[Mục lục](README.md) · Trước: [PHP 7: Bài luyện và câu hỏi phỏng vấn](07-php-7-bai-luyen.md) · Tiếp: [Laravel 1: Route, controller, validation, phân quyền](09-laravel-1-http.md)

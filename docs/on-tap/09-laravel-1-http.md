# Laravel 1: Route, controller, validation, phân quyền

[Mục lục](README.md) · Trước: [OOP, design pattern và kiến trúc mã](08-kien-truc-ma.md) · Tiếp: [Laravel 2: Eloquent và migration](10-laravel-2-eloquent.md)

Từ request tới response. Phần cơ chế container và nội dung nâng cao nằm ở [Laravel 4](12-laravel-4-chuyen-sau.md). Ví dụ theo Laravel 13.

## 1. Cấu trúc ứng dụng từ Laravel 11

```php
// bootstrap/app.php
return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->statefulApi();                       // Sanctum cookie auth for the SPA
        $middleware->trustProxies(at: ['10.0.0.0/8']);    // believe X-Forwarded-* only from here
        $middleware->alias(['tenant' => SetTenant::class]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->render(fn (OutOfStock $e, Request $request) => response()->json([
            'type' => 'out-of-stock',
            'product_id' => $e->productId,
        ], 409));
    })
    ->create();
```

`routes/api.php` không có sẵn, tạo bằng `php artisan install:api`.

**Luyện:** [019](https://giathanh.github.io/senior-interview-prep/#q19) · [219](https://giathanh.github.io/senior-interview-prep/#q219)

## 2. Route

```php
Route::middleware(['auth:sanctum', 'throttle:api'])->prefix('v1')->group(function (): void {
    Route::apiResource('orders', OrderController::class)->only(['index', 'store', 'show']);
    Route::post('orders/{order}/cancel', CancelOrderController::class)->name('orders.cancel');

    // {item} must belong to {order}, otherwise 404
    Route::get('orders/{order}/items/{item}', [OrderItemController::class, 'show'])->scopeBindings();
});
```

- Route khai báo **trước** được khớp trước. `/orders/export` phải đứng trước `/orders/{order}`.
- Binding theo cột khác: `{post:slug}`. Ghi đè `getRouteKeyName()` khi muốn áp dụng toàn cục.
- `route:cache` yêu cầu không có closure không serialize được, và phải chạy lại khi đổi route.
- **Signed URL** cho link hủy đăng ký hoặc tải file có hạn: `URL::temporarySignedRoute(...)` cùng middleware `signed`.
- Controller một hành động dùng `__invoke`, tên là động từ.

## 3. Throttle

```php
// AppServiceProvider::boot()
RateLimiter::for('login', fn (Request $request) => [
    Limit::perMinute(5)->by(Str::lower((string) $request->input('email')).'|'.$request->ip()),
    Limit::perMinute(30)->by($request->ip()), // one IP trying many accounts
]);
```

Phía sau proxy mà không cấu hình `trustProxies` thì `$request->ip()` là IP của load balancer, nên **mọi người dùng chung một giới hạn**.

**Luyện:** [093](https://giathanh.github.io/senior-interview-prep/#q93) · [211](https://giathanh.github.io/senior-interview-prep/#q211)

## 4. Form Request đầy đủ

```php
final class UpdateProfileRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('update', $this->route('user'));
    }

    protected function prepareForValidation(): void
    {
        if ($this->has('email')) {
            $this->merge(['email' => Str::lower(trim((string) $this->input('email')))]);
        }
    }

    public function rules(): array
    {
        return [
            'email' => ['sometimes', 'required', 'email', 'max:191',
                Rule::unique('users')->ignore($this->route('user'))], // pass the model, never user input
            'nickname' => ['sometimes', 'nullable', 'string', 'max:50'],
            'contact_method' => ['sometimes', Rule::in(['email', 'phone'])],
            'phone' => ['required_if:contact_method,phone', 'string', 'max:20'],
        ];
    }

    /** Rules that need several fields at once. */
    public function after(): array
    {
        return [function (Validator $validator): void {
            if ($this->input('nickname') !== null && $this->input('nickname') === $this->input('email')) {
                $validator->errors()->add('nickname', 'Nickname must differ from the email.');
            }
        }];
    }
}
```

- Thứ tự: `prepareForValidation` → `authorize` → `rules` → `after`.
- Middleware `ConvertEmptyStringsToNull` đổi `""` thành `null`, nên trường cho phép trống cần `nullable`.
- `validated()` chỉ trả trường có rule. Với mảng lồng, khai báo từng khóa con để khóa lạ không lọt.
- `Rule::unique(...)->ignore($request->id)` với ID từ người dùng là lỗ hổng, vì họ chọn được bản ghi để bỏ qua.

**Luyện:** [003](https://giathanh.github.io/senior-interview-prep/#q3) · [025](https://giathanh.github.io/senior-interview-prep/#q25)

## 5. Controller mỏng, action rõ

| Tầng | Trách nhiệm | Không làm |
|---|---|---|
| Form Request | Hình dạng dữ liệu, quyền thô | Quy tắc cần khóa DB |
| Controller | Chuyển HTTP sang lời gọi | Tính toán nghiệp vụ |
| Action | Quy tắc, transaction | Biết về HTTP |
| Job, listener | Việc phụ sau commit | Bước bắt buộc |
| Resource | Hình dạng phản hồi | Truy vấn thêm |

Action không nhận `Request`. Nhờ vậy lệnh Artisan, job và Filament gọi lại được.

**Luyện:** [017](https://giathanh.github.io/senior-interview-prep/#q17) · [022](https://giathanh.github.io/senior-interview-prep/#q22) · [178](https://giathanh.github.io/senior-interview-prep/#q178)

## 6. Xác thực

| Guard | Cách hoạt động |
|---|---|
| `web` (session) | Cookie phiên, dùng cho Blade, Inertia và SPA cùng site |
| `sanctum` | Ưu tiên cookie phiên với SPA, không có thì đọc bearer token |

**SPA với Sanctum:** domain phải nằm trong `SANCTUM_STATEFUL_DOMAINS`, `SESSION_DOMAIN` bao được cả hai subdomain, CORS bật `supports_credentials`, frontend gửi kèm cookie. Bốn thứ này thiếu một là gặp 401 hoặc 419.

**Token cho mobile:**

```php
$token = $user->createToken(
    name: $request->validated('device_name'),
    abilities: ['orders:read', 'orders:create'],
    expiresAt: now()->addDays(30),
);
return ['token' => $token->plainTextToken]; // shown once, only the hash is stored
```

**Ability của token** giới hạn token đó làm được gì. Vẫn phải kiểm tra policy, vì quyền thực tế là phần giao của hai bên.

**Passport** khi cần làm máy chủ OAuth2 cho bên thứ ba. Phần lớn ứng dụng không cần.

**Luyện:** [058](https://giathanh.github.io/senior-interview-prep/#q58) · [059](https://giathanh.github.io/senior-interview-prep/#q59) · [060](https://giathanh.github.io/senior-interview-prep/#q60)

## 7. Phân quyền

```php
final class OrderPolicy
{
    /** null falls through to the specific check, true would skip every rule below. */
    public function before(User $user, string $ability): ?bool
    {
        return $user->isSuspended() ? false : null;
    }

    public function view(User $user, Order $order): Response
    {
        return $user->id === $order->user_id
            ? Response::allow()
            : Response::denyAsNotFound(); // 404: do not reveal that the order exists
    }

    public function cancel(User $user, Order $order): bool
    {
        return $user->id === $order->user_id && $order->status === OrderStatus::Pending;
    }
}
```

Khi `status` được cast sang enum thì phải so với enum. So với chuỗi `'pending'` bằng `===` luôn sai mà không báo lỗi.

Quy tắc trạng thái trong policy chỉ để ẩn nút và chặn sớm. Action vẫn phải kiểm tra lại **dưới khóa**, vì trạng thái có thể đổi ngay sau khi policy chạy.

Danh sách không dùng policy từng dòng. Hãy lọc ngay trong truy vấn, ví dụ `$user->orders()`.

**Luyện:** [062](https://giathanh.github.io/senior-interview-prep/#q62) · [078](https://giathanh.github.io/senior-interview-prep/#q78)

## 8. Phản hồi và lỗi

- `abort(404)`, `abort_if`, `abort_unless` cho lỗi HTTP đơn giản. Lỗi nghiệp vụ ném ngoại lệ riêng, ánh xạ ở một chỗ.
- `APP_DEBUG=true` ở production làm lộ biến môi trường và câu SQL.
- `report()` ghi nhận mà vẫn chạy tiếp. `dontReport` cho lỗi nghiệp vụ bình thường, để log không nhiễu.
- `response()->streamDownload(...)` cho file sinh ra trong lúc gửi.
- `Context::add('tenant_id', ...)` gắn vào mọi dòng log sau đó và theo cả vào job.

**Luyện:** [057](https://giathanh.github.io/senior-interview-prep/#q57) · [218](https://giathanh.github.io/senior-interview-prep/#q218)

## 9. Blade, Inertia và Livewire

| | Hợp với |
|---|---|
| Blade | Trang nội dung, email, quản trị đơn giản |
| Livewire | Đội PHP, tương tác vừa phải. Mỗi tương tác là một request |
| Inertia + Vue | Trải nghiệm SPA, route và quyền ở Laravel, không cần API riêng |
| API + SPA riêng | Có app mobile hoặc nhiều client |

`{{ }}` escape, `{!! !!}` không. `@json` hoặc `Js::from()` khi đưa dữ liệu vào script. Prop của Inertia nằm nguyên trong HTML, nên **chỉ trả trường cần thiết**. View composer giúp dùng chung dữ liệu, nhưng dễ sinh truy vấn ẩn.

## 10. Hỏi nhanh

**`Route::resource` khác `apiResource`?** `apiResource` bỏ `create` và `edit`, vì đó là trang form.

**Middleware nhóm hay controller?** Khai báo ở route để nhìn một chỗ là thấy hết.

**Vì sao gặp 419?** Token CSRF hết hạn hoặc thiếu, session không lưu được, hoặc sai domain cookie.

**Trả 403 hay 404 với tài nguyên người khác?** 404 nếu sự tồn tại cũng là thông tin nhạy cảm. Quan trọng là thống nhất.

**Validation nặng truy vấn DB đặt ở đâu?** Rule cho phản hồi thân thiện, ràng buộc DB và kiểm tra trong transaction cho tính đúng.

---

[Mục lục](README.md) · Trước: [OOP, design pattern và kiến trúc mã](08-kien-truc-ma.md) · Tiếp: [Laravel 2: Eloquent và migration](10-laravel-2-eloquent.md)

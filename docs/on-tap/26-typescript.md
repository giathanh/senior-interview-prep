# TypeScript cho senior

[Mục lục](README.md) · Trước: [JavaScript 3: Bất đồng bộ và bài viết tay](25-js-3-bai-luyen.md) · Tiếp: [Vue, phần 1: Component từ đầu](27-vue-1-component.md)

Bổ sung cho [frontend, mục 8](frontend.md#8-typescript-trong-thực-tế). Dùng chung cho Vue và Node.js.

## 1. Hệ thống kiểu cấu trúc

TypeScript so **hình dạng**, không so tên. Hai kiểu có cùng trường thì thay nhau được, nên `UserId` và `OrderId` đều là `number` vẫn truyền nhầm. **Branded type** chặn việc này:

```ts
declare const brand: unique symbol
type Brand<T, Name extends string> = T & { readonly [brand]: Name }

export type UserId = Brand<number, 'UserId'>
export type OrderId = Brand<number, 'OrderId'>
export const asOrderId = (id: number) => id as OrderId

export function cancelOrder(id: OrderId): string {
  return `cancel ${id}`
}
cancelOrder(asOrderId(5))
// @ts-expect-error a plain number is not an OrderId
cancelOrder(5)
```

**Excess property check** chỉ áp dụng cho object literal viết trực tiếp. Gán qua biến trung gian thì trường thừa được bỏ qua.

## 2. `any`, `unknown`, `never`

- `any` tắt kiểm tra và **lây lan**. `unknown` buộc thu hẹp trước khi dùng.
- `never` là tập rỗng: hàm không trả về, nhánh không thể xảy ra.
- `catch (e)` nên coi là `unknown`. Bật `useUnknownInCatchVariables` (có trong `strict`).

## 3. Thu hẹp kiểu

`typeof`, `instanceof`, `in`, so sánh bằng, discriminated union, và guard tự viết:

```ts
export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export interface Product { id: number; name: string; price: number | null }

// Boundary parser: the rest of the app can trust Product.
export function parseProduct(input: unknown): Product {
  if (
    !isRecord(input) ||
    typeof input.id !== 'number' ||
    typeof input.name !== 'string' ||
    !(input.price === null || typeof input.price === 'number')
  ) {
    throw new TypeError('Invalid product payload')
  }
  return { id: input.id, name: input.name, price: input.price }
}
```

Guard `value is X` là lời hứa của bạn. Viết sai thì compiler tin theo. Dự án lớn nên dùng thư viện schema như Zod hoặc Valibot, sinh kiểu từ schema để chỉ có một nguồn.

**Luyện:** [068](https://giathanh.github.io/senior-interview-prep/#q68)

## 4. Generics

Dùng generic khi có **quan hệ** giữa các kiểu. Tham số kiểu chỉ xuất hiện một lần thường là thừa.

```ts
export function pluck<T, K extends keyof T>(items: readonly T[], key: K): T[K][] {
  return items.map((item) => item[key])
}

export function indexBy<T, K extends PropertyKey>(items: readonly T[], keyOf: (item: T) => K): Map<K, T> {
  return new Map(items.map((item) => [keyOf(item), item]))
}

const names: string[] = pluck([{ id: 1, name: 'An' }], 'name')
export { names }
```

Từ khóa `const` ở tham số kiểu giữ literal: `function route<const T extends string>(path: T)`.

**Luyện:** [146](https://giathanh.github.io/senior-interview-prep/#q146) · [150](https://giathanh.github.io/senior-interview-prep/#q150)

## 5. Kiểu biến đổi

```ts
// Mapped type with key remapping
type Getters<T> = { [K in keyof T & string as `get${Capitalize<K>}`]: () => T[K] }

// Conditional type with infer
type ItemOf<T> = T extends readonly (infer U)[] ? U : never

// Extract route params from a literal path
type Params<P extends string> =
  P extends `${string}:${infer Name}/${infer Rest}` ? Name | Params<`/${Rest}`>
  : P extends `${string}:${infer Name}` ? Name
  : never

export function buildPath<P extends string>(path: P, params: Record<Params<P>, string | number>): string {
  return path.replace(/:(\w+)/g, (_, key: string) =>
    encodeURIComponent(String((params as Record<string, string | number>)[key])))
}

buildPath('/users/:userId/orders/:orderId', { userId: 1, orderId: 2 })
// @ts-expect-error orderId is missing
buildPath('/users/:userId/orders/:orderId', { userId: 1 })

export type Demo = [Getters<{ name: string }>, ItemOf<string[]>]
```

- Conditional type **phân phối** trên union khi tham số đứng trần. Bọc `[T] extends [U]` để tắt.
- `Omit` không phân phối trên union và không báo lỗi khi gõ sai khóa.
- Kiểu quá thông minh làm chậm editor và khó đọc lỗi. Trong mã ứng dụng, viết rõ ràng tốt hơn.

## 6. Mô hình hóa nghiệp vụ

**Làm trạng thái sai không viết ra được:**

```ts
type Order =
  | { status: 'draft' }
  | { status: 'paid'; paidAt: string; paymentId: string }
  | { status: 'refunded'; paidAt: string; paymentId: string; refundId: string }

type Status = Order['status']

// Adding a status forces this table to be updated.
const labels = {
  draft: 'Draft',
  paid: 'Paid',
  refunded: 'Refunded',
} satisfies Record<Status, string>

export function receipt(order: Order): string {
  if (order.status === 'draft') return labels.draft
  return `${labels[order.status]} (${order.paymentId})` // safe: draft is excluded
}
```

**PATCH ba trạng thái:** thuộc tính vắng mặt là không đổi, `null` là xóa, giá trị là cập nhật. Bật `exactOptionalPropertyTypes` để phân biệt vắng mặt với `undefined`:

```ts
export interface ProfilePatch {
  nickname?: string | null
  bio?: string | null
}
export const clearNickname: ProfilePatch = { nickname: null }
```

**Enum hay union?** `enum` sinh mã lúc chạy và không dùng được khi công cụ chỉ xóa kiểu (`erasableSyntaxOnly`). Mặc định chọn union literal hoặc `as const`.

**Luyện:** [145](https://giathanh.github.io/senior-interview-prep/#q145) · [147](https://giathanh.github.io/senior-interview-prep/#q147) · [148](https://giathanh.github.io/senior-interview-prep/#q148)

## 7. Variance và những chỗ không an toàn

- Mảng là covariant nên không an toàn: gán `Dog[]` vào `Animal[]` rồi `push` một con mèo vẫn biên dịch. Nhận tham số dạng `readonly T[]`.
- `strictFunctionTypes` kiểm tra tham số hàm theo contravariant, nhưng **không** áp dụng cho cú pháp phương thức `m(x: T): void`.
- `Record<string, Product>` nói mọi khóa đều có. Bật `noUncheckedIndexedAccess` hoặc dùng `Map`.
- `as` và `!` là chỗ bạn nhận trách nhiệm thay compiler. Review nên hỏi lý do.

**Luyện:** [149](https://giathanh.github.io/senior-interview-prep/#q149)

## 8. Cấu hình dự án

| Tùy chọn | Lý do |
|---|---|
| `strict` | Nền tối thiểu |
| `noUncheckedIndexedAccess` | Bắt lỗi truy cập mảng và bảng tra |
| `exactOptionalPropertyTypes` | Phân biệt vắng mặt và `undefined` |
| `verbatimModuleSyntax` | Buộc `import type`, tránh import thừa |
| `isolatedModules` | Hợp với công cụ biên dịch từng file |
| `moduleResolution: bundler` | Dự án dùng Vite |

Vite **không kiểm tra kiểu**, chỉ xóa kiểu. CI phải chạy riêng `vue-tsc --noEmit`.

**Đưa TypeScript vào dự án cũ:** bật `allowJs`, thêm kiểu ở ranh giới API trước, chuyển từng thư mục, chặn `any` mới bằng lint, rồi bật dần các cờ chặt.

**Kiểu của API:** sinh từ OpenAPI trong CI. Schema đổi mà frontend chưa theo thì build đỏ, thay vì lỗi ở production.

## 9. TypeScript trong Vue

```ts
import { inject, provide, type InjectionKey, type Ref } from 'vue'

export interface TableContext { selected: Ref<number[]>; toggle(id: number): void }
const key: InjectionKey<TableContext> = Symbol('table')

export const provideTable = (context: TableContext) => provide(key, context)

export function useTable(): TableContext {
  const context = inject(key, null)
  // Fail loudly instead of returning undefined deep inside a child.
  if (context === null) throw new Error('useTable must be used inside <DataTable>')
  return context
}
```

Component generic dùng `<script setup lang="ts" generic="T extends { id: number }">`, để bảng dùng chung vẫn giữ kiểu của dòng trong slot.

## 10. Câu hỏi đào sâu

**`interface` hay `type`?** `interface` gộp khai báo và mở rộng được, hợp API công khai. `type` làm được union và biến đổi. Chọn một mặc định cho cả đội.

**`object`, `{}`, `Record<string, unknown>`?** `{}` nhận mọi thứ trừ `null` và `undefined`. `object` là không phải nguyên thủy. Với object tùy ý, dùng `Record<string, unknown>`.

**Vì sao `Object.keys` trả `string[]`?** Kiểu cấu trúc cho phép object có thêm khóa mà compiler không biết.

**Overload hay union?** Ưu tiên union hoặc generic. Overload khi kiểu trả về phụ thuộc rõ vào kiểu đầu vào.

**TypeScript bắt được lỗi logic không?** Không. Nó giảm nhóm lỗi hình dạng dữ liệu, vẫn cần test.

---

[Mục lục](README.md) · Trước: [JavaScript 3: Bất đồng bộ và bài viết tay](25-js-3-bai-luyen.md) · Tiếp: [Vue, phần 1: Component từ đầu](27-vue-1-component.md)

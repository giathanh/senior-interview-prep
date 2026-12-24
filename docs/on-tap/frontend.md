# Frontend: từ cơ bản tới nâng cao

Tài liệu cho vị trí Senior PHP và Vue thiên về backend, nên phần lớn thời lượng dành cho JavaScript, TypeScript và Vue 3. Phần backend nằm ở [backend.md](backend.md).

**Cách học một mục:** đọc phần giải thích, đoán kết quả ví dụ trước khi xem comment, rồi trả lời thành tiếng các câu ở dòng **Luyện** trước khi mở lời giải. Các số ở dòng đó dẫn tới bộ câu hỏi có sẵn.

**Đào sâu theo chương** ([mục lục và thứ tự ưu tiên](README.md)):

- HTML và CSS: [HTML, CSS và khả năng tiếp cận](22-html-css.md)
- JavaScript: [Nền tảng](23-js-1-nen-tang.md) · [Chuyên sâu](24-js-2-chuyen-sau.md) · [Bất đồng bộ và bài viết tay](25-js-3-bai-luyen.md)
- TypeScript: [TypeScript cho senior](26-typescript.md)
- Vue: [Component từ đầu](27-vue-1-component.md) · [Chuyên sâu](28-vue-2-chuyen-sau.md) · [Form, bảng và màn hình thật](29-vue-3-form-bang.md) · [Test, Nuxt và nâng cấp dự án cũ](30-vue-4-test-nuxt.md)
- Trình duyệt và kiến trúc: [Trình duyệt, hiệu năng và bảo mật frontend](31-trinh-duyet-hieu-nang.md) · [Kiến trúc, công cụ và kiểm thử frontend](32-kien-truc-frontend.md)

| Chặng | Mục | Học xong bạn làm được |
|---|---|---|
| [1. Cơ bản](#chặng-1-cơ-bản) | 1–6 | Giải thích được HTML, CSS, JavaScript và viết component Vue đúng luồng dữ liệu |
| [2. Trung cấp](#chặng-2-trung-cấp) | 7–13 | Tự làm một màn hình quản trị có gọi API, state, form và test |
| [3. Nâng cao](#chặng-3-nâng-cao) | 14–19 | Chẩn đoán lỗi reactivity, hiệu năng, SSR và chọn kiến trúc frontend |

Phiên bản tại ngày 24/12/2026: Vue 3.5 là bản ổn định trên npm (`latest` là 3.5.48), Vue 3.6 còn ở giai đoạn release candidate. Các bản khác: Vue Router 5, Pinia 4, Vite 8, TypeScript 7.

---

# Chặng 1. Cơ bản

## 1. HTML ngữ nghĩa và khả năng tiếp cận

Dùng đúng thẻ thì được sẵn hành vi bàn phím, focus và thông tin cho trình đọc màn hình. `<div @click>` không có thứ nào trong số đó.

- Hành động dùng `<button>`, điều hướng dùng `<a href>`.
- Mỗi ô nhập có `<label for>`. Placeholder không thay được label.
- Nút trong form mặc định là `type="submit"`. Nút phụ phải ghi `type="button"`.
- Lỗi của ô nhập nối bằng `aria-describedby` kèm `aria-invalid="true"`.
- Modal: đưa focus vào khi mở, giữ focus bên trong, đóng bằng `Esc`, trả focus về nút đã mở. Thẻ `<dialog>` với `showModal()` lo sẵn phần lớn việc này.
- Chỉ thêm ARIA khi HTML không có thẻ phù hợp.

**Luyện:** [079](https://giathanh.github.io/senior-interview-prep/#q79)

## 2. CSS cốt lõi

**Box model:** với `box-sizing: border-box`, `width` đã gồm padding và border. Hầu hết dự án đặt mặc định này cho mọi phần tử.

**Thứ tự ưu tiên** khi nhiều rule cùng áp vào một phần tử: `!important` và nguồn gốc, rồi `@layer`, rồi specificity, cuối cùng là rule đứng sau. Specificity so theo bộ ba `(id, class, thẻ)`, nên một `#id` luôn thắng mọi số lượng class.

**Flexbox hay Grid:** Flexbox cho một chiều như thanh công cụ. Grid cho hai chiều như bố cục trang, hoặc lưới tự co:

```css
.products {
  display: grid;
  /* As many 240px+ columns as fit, no media query needed */
  grid-template-columns: repeat(auto-fill, minmax(min(240px, 100%), 1fr));
  gap: 1rem;
}
.toolbar > .title {
  min-width: 0; /* flex items refuse to shrink below content by default */
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
```

**`z-index` không ăn** thường do phần tử nằm trong **stacking context** của cha. `transform`, `opacity` dưới 1, `filter` hoặc `position` kèm `z-index` ở cha đều tạo context mới. Trong Vue, `<Teleport to="body">` đưa modal ra khỏi context đó.

## 3. JavaScript: giá trị, scope và closure

```js
console.log(0 == '');            // true
console.log(null == undefined);  // true
console.log(NaN === NaN);        // false, use Number.isNaN()
console.log(typeof null);        // 'object', a historical bug
console.log([10, 9, 1].sort());  // [ 1, 10, 9 ], sorted as strings by default
```

- `??` chỉ thay khi `null` hoặc `undefined`. `||` thay cả `0`, `''` và `false`. Với số lượng hoặc giá, dùng `??`.
- `const` chặn gán lại biến, không làm object bất biến.
- `let` và `const` có phạm vi khối và **temporal dead zone**: đọc trước dòng khai báo sẽ ném `ReferenceError`.

**Closure** là hàm giữ quyền truy cập các biến ở nơi nó được **tạo ra**. Debounce là ví dụ thực tế nhất:

```js
function debounce(fn, delay) {
  let timer; // private state kept alive by the closure
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

for (var i = 0; i < 3; i++) setTimeout(() => console.log('var', i)); // 3 3 3
for (let j = 0; j < 3; j++) setTimeout(() => console.log('let', j)); // 0 1 2
```

**`this`** phụ thuộc cách **gọi**: `obj.fn()` cho `obj`, gọi trần `fn()` cho `undefined` trong strict mode. Arrow function không có `this` riêng mà lấy từ bên ngoài. Truyền `obj.fn` làm callback là mất `this`.

**Prototype:** đọc thuộc tính không thấy trên object thì tìm dần lên chuỗi prototype. `class` là cú pháp gọn trên cơ chế này.

## 4. Object, mảng và tính bất biến

```js
const order = { id: 1, customer: { name: 'An' } };
const copy = { ...order };
copy.customer.name = 'Binh';
console.log(order.customer.name); // 'Binh', spread is a shallow copy

const deep = structuredClone(order); // handles Date, Map and cycles, not functions

const prices = [30, 10, 20];
console.log(prices.toSorted((a, b) => a - b)); // [ 10, 20, 30 ]
console.log(prices);                           // [ 30, 10, 20 ], unchanged
```

`sort`, `reverse` và `splice` sửa mảng gốc. Các bản `toSorted`, `toReversed`, `toSpliced` và `with` trả mảng mới. Trong Vue, gọi `props.items.sort()` là sửa dữ liệu của component cha.

Tra cứu nhiều lần thì chuyển mảng thành `Map` một lần thay vì gọi `find` trong vòng lặp:

```js
const users = [{ id: 1, name: 'An' }, { id: 2, name: 'Binh' }];
const orders = [{ id: 9, userId: 2 }];

const userById = new Map(users.map((u) => [u.id, u])); // O(n) once
const rows = orders.map((o) => ({ ...o, userName: userById.get(o.userId)?.name }));
console.log(rows); // [ { id: 9, userId: 2, userName: 'Binh' } ]
```

## 5. DOM và sự kiện

Sự kiện đi xuống (**capture**), tới phần tử đích, rồi nổi lên (**bubble**). Event delegation gắn một listener ở cha rồi dùng `event.target.closest('[data-id]')`, hợp với danh sách dài.

- `preventDefault()` chặn hành vi mặc định như submit form. `stopPropagation()` chặn lan truyền. Hai việc khác nhau.
- `textContent` an toàn với dữ liệu người dùng, `innerHTML` thì không.
- Trong Vue, viết `@submit.prevent`, `@click.stop`, `@keydown.esc`.

## 6. Vue 3 cơ bản

Vue theo **luồng dữ liệu một chiều**: props đi xuống, event đi lên. Component con không sửa props.

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'

interface Item { id: number; name: string; price: number; qty: number }

const props = defineProps<{ items: Item[] }>()
const emit = defineEmits<{ remove: [id: number] }>()

const keyword = ref('')

// Derived data belongs in computed, not in another ref kept in sync by hand.
const visible = computed(() =>
  props.items.filter((i) => i.name.toLowerCase().includes(keyword.value.toLowerCase())),
)
const total = computed(() => visible.value.reduce((sum, i) => sum + i.price * i.qty, 0))
</script>

<template>
  <label for="keyword">Search</label>
  <input id="keyword" v-model="keyword" />
  <ul>
    <!-- Stable id, never the array index -->
    <li v-for="item in visible" :key="item.id">
      {{ item.name }}
      <button type="button" @click="emit('remove', item.id)">Remove</button>
    </li>
  </ul>
  <p>Total: {{ total }}</p>
</template>
```

**`ref` và `reactive`:** mặc định dùng `ref` cho mọi thứ. `reactive` mất kết nối khi destructure hoặc khi gán cả object mới, và không nhận giá trị nguyên thủy.

**`computed`, `watch`, `watchEffect`:**
- Tính giá trị từ state khác: `computed`. Có cache và không được có tác dụng phụ.
- Tác dụng phụ khi **một nguồn cụ thể** đổi, cần giá trị cũ: `watch`.
- Tác dụng phụ dùng nhiều nguồn, chạy ngay lần đầu: `watchEffect`.

**`:key`:** Vue dùng key để ghép node cũ với dữ liệu mới. Dùng index làm key rồi sắp xếp hoặc xóa giữa danh sách thì trạng thái ô nhập dính sang dòng khác.

**`v-if` hay `v-show`:** `v-if` tạo và hủy, `v-show` chỉ đổi `display`. Bật tắt liên tục thì dùng `v-show`.

**Luyện:** [069](https://giathanh.github.io/senior-interview-prep/#q69) · [070](https://giathanh.github.io/senior-interview-prep/#q70) · [072](https://giathanh.github.io/senior-interview-prep/#q72) · [074](https://giathanh.github.io/senior-interview-prep/#q74)

### Tự kiểm tra chặng 1

- [ ] Giải thích closure bằng `debounce`, không nhìn mã.
- [ ] Nói ba lý do khiến `z-index: 9999` vẫn bị che.
- [ ] Viết danh sách có tìm kiếm và tổng tiền mà không dùng `watch`.
- [ ] Chỉ ra lỗi khi gọi `props.items.sort()` trong `computed`.

---

# Chặng 2. Trung cấp

## 7. Event loop và bất đồng bộ

JavaScript chạy trên một luồng. Mỗi vòng: chạy hết một **task**, rồi chạy **toàn bộ microtask**, rồi trình duyệt mới có cơ hội vẽ.

```js
console.log('A');
setTimeout(() => console.log('B'));                   // task
Promise.resolve().then(() => console.log('C'));       // microtask
(async () => { console.log('D'); await null; console.log('E'); })();
console.log('F');
// A D F C E B
```

Phần thân hàm `async` chạy đồng bộ tới `await` đầu tiên, phần sau đó là microtask. Việc tính toán nặng chặn cả giao diện, dù có đặt trong `async`. Hãy chia nhỏ hoặc đưa sang Web Worker.

| Hàm | Trả về khi | Dùng khi |
|---|---|---|
| `Promise.all` | Tất cả thành công, hoặc một cái lỗi | Mọi kết quả đều bắt buộc |
| `Promise.allSettled` | Tất cả kết thúc | Hiện được phần nào hay phần đó |
| `Promise.race` | Cái đầu tiên kết thúc | Tự làm timeout |
| `Promise.any` | Cái đầu tiên thành công | Nhiều nguồn dự phòng |

`await` trong vòng `for` chạy tuần tự. Các request độc lập thì tạo promise trước rồi `Promise.all`.

**`fetch` không ném lỗi với 404 hay 500**, chỉ ném khi lỗi mạng hoặc bị hủy:

```ts
export class HttpError extends Error {
  constructor(readonly status: number, readonly body: unknown) {
    super(`HTTP ${status}`)
  }
}

export async function getJson(url: string, signal?: AbortSignal): Promise<unknown> {
  // Abort when either the caller cancels or 8 seconds pass.
  const timeout = AbortSignal.timeout(8000)
  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  })
  const body: unknown = await response.json().catch(() => null)
  if (!response.ok) throw new HttpError(response.status, body)
  return body
}
```

**Luyện:** [066](https://giathanh.github.io/senior-interview-prep/#q66) · [067](https://giathanh.github.io/senior-interview-prep/#q67) · [142](https://giathanh.github.io/senior-interview-prep/#q142)

## 8. TypeScript trong thực tế

TypeScript kiểm tra lúc biên dịch rồi **xóa kiểu**. Dữ liệu từ API không được kiểm tra gì cả, nên `as Order` chỉ là lời hứa. Ở ranh giới hệ thống, nhận `unknown` rồi xác minh bằng type guard hoặc thư viện schema.

**Discriminated union** giúp trạng thái sai không biểu diễn được:

```ts
type RemoteData<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; message: string }

export function describe(state: RemoteData<string[]>): string {
  switch (state.status) {
    case 'idle': return 'Not started'
    case 'loading': return 'Loading'
    case 'success': return `${state.data.length} rows` // data exists only here
    case 'error': return state.message
    default: {
      // Compile error here if a new status is added but not handled.
      const unreachable: never = state
      return unreachable
    }
  }
}
```

Cách này tốt hơn ba biến `isLoading`, `error`, `data` rời nhau, vì ba biến cho phép vừa loading vừa có lỗi.

- `unknown` an toàn hơn `any`, vì buộc phải thu hẹp kiểu trước khi dùng.
- `satisfies` kiểm tra cấu hình mà vẫn giữ kiểu cụ thể.
- Bật `strict`, và cân nhắc `noUncheckedIndexedAccess` để `arr[0]` có thể là `undefined`.
- Utility type hay dùng: `Pick`, `Omit`, `Partial`, `Record`, `ReturnType`, `Awaited`.
- Sinh kiểu từ OpenAPI của backend để hai phía không lệch nhau.

**Luyện:** [068](https://giathanh.github.io/senior-interview-prep/#q68) · [145](https://giathanh.github.io/senior-interview-prep/#q145) · [146](https://giathanh.github.io/senior-interview-prep/#q146) · [147](https://giathanh.github.io/senior-interview-prep/#q147) · [148](https://giathanh.github.io/senior-interview-prep/#q148) · [149](https://giathanh.github.io/senior-interview-prep/#q149)

## 9. Vòng đời và composable

`setup` chạy trước khi có DOM. `onMounted` có DOM. `onUnmounted` dọn timer, listener, kết nối. Vue gom các thay đổi và cập nhật DOM ở tick sau, nên cần `await nextTick()` nếu muốn đọc DOM ngay sau khi đổi state.

**Composable** đóng gói **logic có state**. Quy ước: tên bắt đầu bằng `use`, nhận giá trị hoặc ref hoặc getter, trả object gồm các ref, tự dọn dẹp.

Bài kinh điển là tìm kiếm bị kết quả cũ ghi đè. Cần đủ ba phần: debounce, hủy request cũ và bỏ qua phản hồi muộn.

```ts
import { onWatcherCleanup, ref, toValue, watch, type MaybeRefOrGetter } from 'vue'

export function useSearch<T>(
  keyword: MaybeRefOrGetter<string>,
  fetcher: (q: string, signal: AbortSignal) => Promise<T[]>,
  delay = 300,
) {
  const results = ref<T[]>([])
  const loading = ref(false)
  const error = ref<unknown>(null)

  watch(
    () => toValue(keyword).trim(),
    (q) => {
      const controller = new AbortController()
      const timer = setTimeout(run, delay)

      // Runs before the next keyword is handled and when the component unmounts.
      onWatcherCleanup(() => {
        clearTimeout(timer)
        controller.abort()
      })

      error.value = null
      loading.value = q !== ''
      if (q === '') {
        clearTimeout(timer)
        results.value = []
      }

      async function run() {
        try {
          const data = await fetcher(q, controller.signal)
          if (!controller.signal.aborted) results.value = data
        } catch (e) {
          if (!controller.signal.aborted) error.value = e
        } finally {
          // A stale request must not switch off the spinner of a newer one.
          if (!controller.signal.aborted) loading.value = false
        }
      }
    },
    { immediate: true },
  )

  return { results, loading, error }
}
```

`onWatcherCleanup` có từ Vue 3.5 và phải gọi **đồng bộ**, trước `await` đầu tiên. Bản cũ hơn dùng tham số thứ ba `onCleanup` của `watch`.

**Luyện:** [071](https://giathanh.github.io/senior-interview-prep/#q71) · [075](https://giathanh.github.io/senior-interview-prep/#q75) · [128](https://giathanh.github.io/senior-interview-prep/#q128)

## 10. Giao tiếp giữa component

| Nhu cầu | Cách dùng |
|---|---|
| Cha và con trực tiếp | props và emits |
| Ô nhập tự viết | `defineModel()` |
| Cha quyết định phần hiển thị | slot, scoped slot |
| Truyền sâu trong một nhánh | `provide` và `inject` với key có kiểu |
| Nhiều trang cùng dùng | Pinia |

```vue
<script setup lang="ts">
// Parent usage: <QuantityInput v-model="qty" :max="10" />
const model = defineModel<number>({ required: true })
const { max = 99 } = defineProps<{ max?: number }>()

function change(step: number) {
  model.value = Math.min(max, Math.max(1, model.value + step))
}
</script>

<template>
  <button type="button" aria-label="Decrease" @click="change(-1)">-</button>
  <output>{{ model }}</output>
  <button type="button" aria-label="Increase" @click="change(1)">+</button>
</template>
```

Từ Vue 3.5, destructure `defineProps` vẫn giữ reactivity. Tuy vậy `watch(max, ...)` không chạy được, phải viết `watch(() => max, ...)`.

**Luyện:** [072](https://giathanh.github.io/senior-interview-prep/#q72)

## 11. Router và Pinia

**Đặt state ở đâu, xét theo thứ tự:**

1. Có tính ra được từ state khác không? Dùng `computed`.
2. Có cần chia sẻ link hoặc bấm Back không? Đặt trên **URL**, ví dụ bộ lọc và trang.
3. Là dữ liệu của server? Dùng lớp server state như TanStack Query, để có cache, chống gọi trùng và làm mới.
4. Chỉ một component dùng? Dùng `ref` cục bộ.
5. Nhiều trang cùng sửa? Lúc này mới dùng **Pinia**.

```ts
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

export const useCartStore = defineStore('cart', () => {
  const quantities = ref<Record<number, number>>({})
  const count = computed(() =>
    Object.values(quantities.value).reduce((sum, n) => sum + n, 0),
  )

  function add(productId: number, qty = 1) {
    quantities.value[productId] = (quantities.value[productId] ?? 0) + qty
  }

  return { quantities, count, add }
})
```

Destructure trực tiếp từ store sẽ mất reactivity ở state và getter. Dùng `storeToRefs(store)`, còn action thì lấy trực tiếp được.

**Router guard chỉ là trải nghiệm người dùng.** Người dùng sửa được mọi thứ trong trình duyệt, nên API phải tự kiểm tra quyền ở từng request. Lazy load theo route bằng `component: () => import('./Admin.vue')`.

Đổi `/orders/1` sang `/orders/2` thì Vue **dùng lại** component, nên `onMounted` không chạy lại. Hãy `watch(() => route.params.id, ...)` hoặc đặt `:key`.

**Luyện:** [073](https://giathanh.github.io/senior-interview-prep/#q73) · [078](https://giathanh.github.io/senior-interview-prep/#q78)

## 12. Bảo mật phía trình duyệt

- **XSS:** `{{ }}` tự escape. Rủi ro còn ở `v-html`, ở `:href` nhận `javascript:` từ người dùng, và ở thư viện chèn HTML. Làm sạch bằng DOMPurify, thêm Content-Security-Policy.
- **Token đặt ở đâu:** script đọc được `localStorage`, nên một lỗ hổng XSS là mất token. Với SPA cùng site, dùng cookie `HttpOnly; Secure; SameSite=Lax` cùng cơ chế CSRF của Sanctum. `HttpOnly` không ngăn script gửi request thay người dùng, nên vẫn phải chống XSS.
- **CORS** do trình duyệt thực thi. Nó không chặn `curl`, không thay cho xác thực.
- **Biến `VITE_*`** nằm trong bundle và ai cũng đọc được. Không đặt secret ở đó.

**Luyện:** [060](https://giathanh.github.io/senior-interview-prep/#q60) · [061](https://giathanh.github.io/senior-interview-prep/#q61)

## 13. Kiểm thử giao diện

Kiểm tra điều **người dùng thấy và làm**, không kiểm tra tên biến nội bộ.

- **Vitest + Vue Test Utils:** logic composable và component.
- **MSW:** giả lập ở tầng mạng, nên mã gọi API vẫn chạy thật.
- **Playwright:** vài luồng quan trọng trên trình duyệt thật.

```ts
import { flushPromises, mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import ItemList from './ItemList.vue'

test('emits remove with the item id', async () => {
  const wrapper = mount(ItemList, {
    props: { items: [{ id: 7, name: 'Tea', price: 10, qty: 2 }] },
  })
  expect(wrapper.text()).toContain('Total: 20')

  await wrapper.get('button').trigger('click')
  await flushPromises()

  expect(wrapper.emitted('remove')).toEqual([[7]])
})
```

Luôn test đủ bốn trạng thái: đang tải, rỗng, lỗi và có dữ liệu. Ba trạng thái đầu hay bị bỏ quên nhất.

**Luyện:** [085](https://giathanh.github.io/senior-interview-prep/#q85)

### Tự kiểm tra chặng 2

- [ ] Viết `useSearch` trong 30 phút và test trường hợp phản hồi về ngược thứ tự.
- [ ] Đoán đúng thứ tự in của một đoạn có `setTimeout`, `Promise` và `async`.
- [ ] Giải thích vì sao bộ lọc nên nằm trên URL thay vì Pinia.
- [ ] Trả lời câu "lưu token ở đâu" kèm rủi ro còn lại của mỗi cách.

---

# Chặng 3. Nâng cao

## 14. Reactivity hoạt động thế nào

`reactive` bọc object bằng `Proxy`. Khi **đọc** (`get`), Vue ghi nhận effect đang chạy phụ thuộc vào khóa đó (**track**). Khi **ghi** (`set`), Vue báo cho các effect liên quan (**trigger**). `ref` làm việc tương tự qua getter và setter của `.value`, nên gọi được với giá trị nguyên thủy.

Bản rút gọn dưới đây đủ để giải thích trên bảng:

```js
let activeEffect = null;
const deps = new WeakMap(); // target -> Map(key -> Set(effects))

function reactive(target) {
  return new Proxy(target, {
    get(obj, key, receiver) {
      if (activeEffect) {
        if (!deps.has(obj)) deps.set(obj, new Map());
        const byKey = deps.get(obj);
        if (!byKey.has(key)) byKey.set(key, new Set());
        byKey.get(key).add(activeEffect); // track
      }
      return Reflect.get(obj, key, receiver);
    },
    set(obj, key, value, receiver) {
      const changed = obj[key] !== value;
      const ok = Reflect.set(obj, key, value, receiver);
      if (changed) deps.get(obj)?.get(key)?.forEach((run) => run()); // trigger
      return ok;
    },
  });
}

function effect(fn) {
  activeEffect = fn;
  fn(); // reading properties here registers the dependencies
  activeEffect = null;
}

const state = reactive({ count: 0 });
effect(() => console.log('count is', state.count)); // count is 0
state.count++;                                      // count is 1
```

Từ cơ chế này suy ra được các lỗi thường gặp:
- **Destructure mất reactivity** vì chỉ còn lại giá trị, không còn lần đọc qua Proxy.
- **Phụ thuộc đọc sau `await`** trong `watchEffect` không được theo dõi, vì lúc đó effect đã chạy xong phần đồng bộ.
- **`computed` không cập nhật** nếu đọc nguồn không reactive như `Date.now()` hoặc `localStorage`.
- **Dữ liệu lớn chỉ đọc** nên dùng `shallowRef`, để Vue không bọc từng object. Khi đổi thì gán cả giá trị mới.

Vue 3.6 viết lại lõi reactivity và thêm **Vapor Mode**, chế độ biên dịch bỏ virtual DOM, chọn theo từng component. Nó chưa phát hành ổn định, nên khi phỏng vấn chỉ cần biết mục đích và nói rõ trạng thái này.

> **English:** "Vue tracks which effects read a property and re-runs only those when it changes. That's why destructuring a reactive object breaks the link."

**Luyện:** [069](https://giathanh.github.io/senior-interview-prep/#q69) · [070](https://giathanh.github.io/senior-interview-prep/#q70)

## 15. Hiệu năng

Đo trước khi sửa. Ngưỡng tốt của **Core Web Vitals**, xét ở phân vị 75 của người dùng thật:

| Chỉ số | Đo gì | Ngưỡng tốt | Cách cải thiện chính |
|---|---|---|---|
| LCP | Nội dung lớn nhất hiện ra | ≤ 2,5 giây | Giảm TTFB, ưu tiên ảnh chính, không lazy load ảnh đó |
| INP | Phản hồi thao tác | ≤ 200 ms | Chia nhỏ tác vụ dài, giảm việc render |
| CLS | Bố cục nhảy | ≤ 0,1 | Đặt trước `width` và `height` cho ảnh, quảng cáo |

**Tải trang:** tách mã theo route, bỏ thư viện nặng, dùng ảnh AVIF hoặc WebP với `srcset`. File có hash trong tên đặt `Cache-Control: public, max-age=31536000, immutable`, còn `index.html` đặt `no-cache`.

**Render trong Vue:**
- Bảng 10.000 dòng: phân trang ở server trước, nếu vẫn cần hiện hết thì dùng virtual list.
- Giữ props ổn định. Truyền `:active="item.id === activeId"` thay cho `:active-id="activeId"`, để chỉ hai dòng render lại thay vì toàn bộ.
- `shallowRef` cho dữ liệu lớn, `v-memo` cho danh sách nóng khi đã đo thấy cần.
- Tìm nguyên nhân bằng Vue DevTools và tab Performance.

**Rò bộ nhớ** hay đến từ listener trên `window`, `setInterval`, WebSocket hoặc thư viện biểu đồ không được hủy trong `onUnmounted`.

**Sau khi deploy**, người đang mở tab cũ có thể gặp lỗi tải chunk vì file cũ đã bị xóa. Giữ asset cũ thêm một thời gian và bắt sự kiện `vite:preloadError` để tải lại trang.

**Luyện:** [076](https://giathanh.github.io/senior-interview-prep/#q76) · [217](https://giathanh.github.io/senior-interview-prep/#q217)

## 16. SPA, SSR và SSG

| | HTML đầu tiên | Hợp với | Cái giá |
|---|---|---|---|
| SPA | Gần như rỗng | Trang quản trị, sau đăng nhập | SEO và LCP kém hơn |
| SSR | Đầy đủ, dựng theo request | Trang sản phẩm cần SEO, dữ liệu đổi liên tục | Phải vận hành server, cache khó hơn |
| SSG | Đầy đủ, dựng lúc build | Tài liệu, trang giới thiệu | Phải build lại khi đổi nội dung |

**Hydration** gắn sự kiện và state vào HTML có sẵn. HTML hai phía phải giống nhau. Nguyên nhân lệch thường gặp: `new Date()`, múi giờ, `Math.random()`, đọc `window` khi render, HTML lồng sai.

**Lỗi nghiêm trọng nhất của SSR** là state dùng chung giữa các request. Biến `ref` ở cấp module sống suốt đời tiến trình Node, nên người dùng B có thể thấy dữ liệu của A. Tạo app, router và Pinia mới cho **mỗi request**. Đây cùng loại lỗi với `singleton` trong Laravel Octane.

CDN cũng không được cache chung trang có dữ liệu cá nhân. Hãy cache phần công khai rồi tải phần riêng ở client.

**Luyện:** [077](https://giathanh.github.io/senior-interview-prep/#q77) · [166](https://giathanh.github.io/senior-interview-prep/#q166) · [021](https://giathanh.github.io/senior-interview-prep/#q21)

## 17. Kiến trúc frontend

**Tổ chức theo tính năng** thay vì theo loại file khi dự án lớn lên:

```text
src/
  features/orders/     # api.ts, types.ts, useOrders.ts, OrderTable.vue, OrderPage.vue
  features/customers/
  shared/ui/           # buttons, modal, no business knowledge
  shared/http/         # fetch wrapper, error mapping
```

Tính năng này không import vào ruột tính năng khác. Kiểm tra bằng lint thay vì nhắc nhau khi review.

- Ánh xạ JSON của API sang kiểu nội bộ ở **một nơi** (`api.ts`), để backend đổi tên trường thì chỉ sửa một chỗ.
- Lỗi `422` hiện cạnh ô nhập, `401` đưa về đăng nhập, `403` báo không có quyền, `5xx` cho thử lại.
- Form gửi hai lần: khóa nút **và** gửi `Idempotency-Key`. Chỉ khóa nút là chưa đủ ([backend, mục 16](backend.md#16-idempotency-và-chống-bán-vượt-tồn)).
- **Optimistic update** hợp với thao tác dễ hoàn tác như thích hoặc đổi thứ tự. Không dùng cho thanh toán.
- Micro-frontend chỉ đáng khi nhiều đội cần phát hành độc lập.

**Luyện:** [056](https://giathanh.github.io/senior-interview-prep/#q56) · [073](https://giathanh.github.io/senior-interview-prep/#q73) · [226](https://giathanh.github.io/senior-interview-prep/#q226)

## 18. Nâng cấp Vue 2 lên Vue 3

1. Thống kê thư viện chưa hỗ trợ Vue 3, vì đây thường là phần chặn tiến độ.
2. Viết test E2E cho các luồng chính trước khi đổi.
3. Lên Vue 2.7 để dùng Composition API và chuyển dần mixin thành composable.
4. Chuyển build sang Vite, rồi lên Vue 3. `@vue/compat` giúp chạy tạm khi ứng dụng lớn.
5. Đổi Vuex sang Pinia theo từng module.

Thay đổi dễ gây lỗi âm thầm: `v-model` dùng `modelValue` và `update:modelValue`, bỏ filter, bỏ `$on` và `$off`, `v-if` ưu tiên hơn `v-for`, `watch` trên mảng cần `deep` nếu muốn bắt thay đổi bên trong.

**Luyện:** [080](https://giathanh.github.io/senior-interview-prep/#q80) · [017](https://giathanh.github.io/senior-interview-prep/#q17)

## 19. React cho người dùng Vue

Vị trí này thiên về Vue nên chỉ cần nắm khác biệt về mô hình:

| | Vue 3 | React |
|---|---|---|
| Component chạy lại | `setup` chạy một lần, chỉ phần render chạy lại | Cả hàm chạy lại mỗi lần render |
| State | Sửa trực tiếp qua Proxy | Bất biến, thay bằng giá trị mới |
| Phụ thuộc | Tự theo dõi | Khai báo trong mảng dependency |
| Lỗi hay gặp | Mất reactivity khi destructure | Stale closure, thiếu dependency |

> **English:** "In Vue, setup runs once and dependencies are tracked for me. In React, the whole function re-runs, so I think in snapshots and declare dependencies explicitly."

**Luyện:** [159](https://giathanh.github.io/senior-interview-prep/#q159) · [160](https://giathanh.github.io/senior-interview-prep/#q160) · [161](https://giathanh.github.io/senior-interview-prep/#q161) · [163](https://giathanh.github.io/senior-interview-prep/#q163)

### Tự kiểm tra chặng 3

- [ ] Viết lại `reactive` và `effect` rút gọn trên giấy, rồi dùng nó giải thích hai lỗi mất reactivity.
- [ ] Trang danh sách có INP 600 ms. Nêu các bước đo và ba giả thuyết theo thứ tự kiểm tra.
- [ ] Giải thích vì sao store ở cấp module gây lộ dữ liệu khi SSR.
- [ ] Chọn SPA, SSR hay SSG cho ba loại trang của một shop và bảo vệ lựa chọn.

---

## Học tiếp

- Sáu câu Vue cốt lõi thuộc nhóm P1: [069](https://giathanh.github.io/senior-interview-prep/#q69) · [070](https://giathanh.github.io/senior-interview-prep/#q70) · [071](https://giathanh.github.io/senior-interview-prep/#q71) · [072](https://giathanh.github.io/senior-interview-prep/#q72) · [073](https://giathanh.github.io/senior-interview-prep/#q73) · [128](https://giathanh.github.io/senior-interview-prep/#q128). Câu [078](https://giathanh.github.io/senior-interview-prep/#q78) thuộc P0.
- Toàn bộ câu [JavaScript và Vue.js](https://giathanh.github.io/senior-interview-prep/#s7), [Node.js và TypeScript](https://giathanh.github.io/senior-interview-prep/#s14), [ReactJS](https://giathanh.github.io/senior-interview-prep/#s15).

**Nguồn:** [Vue: Reactivity in Depth](https://vuejs.org/guide/extras/reactivity-in-depth.html), [Vue: Watchers](https://vuejs.org/guide/essentials/watchers.html), [Vue 3 Migration Guide](https://v3-migration.vuejs.org/), [Pinia](https://pinia.vuejs.org/core-concepts/), [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/2/narrowing.html), [MDN: event loop](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model), [web.dev: Web Vitals](https://web.dev/articles/vitals), [Vite: load error handling](https://vite.dev/guide/build.html#load-error-handling).

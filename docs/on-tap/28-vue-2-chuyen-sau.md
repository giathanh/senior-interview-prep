# Vue, phần 2: Chuyên sâu

[Mục lục](README.md) · Trước: [Vue, phần 1: Component từ đầu](27-vue-1-component.md) · Tiếp: [Vue, phần 3: Form, bảng và màn hình thật](29-vue-3-form-bang.md)

Bổ sung cho [frontend, mục 6, 9–11 và 14](frontend.md#14-reactivity-hoạt-động-thế-nào). Ví dụ theo Vue 3.5.

## 1. Từ template tới DOM

```text
template → compile → render function → vnode → patch (diff) → DOM
                          ↑ chạy lại khi dependency đổi
```

- Trình biên dịch gắn **patch flag** cho phần động, nên chỉ so phần có thể đổi. Phần tĩnh được nâng ra ngoài. Đây là lợi thế của template so với render function viết tay.
- Mỗi component là một effect render. State đổi thì component **đọc** state đó render lại.
- Cập nhật được gom trong một microtask. Đổi state 100 lần trong một hàm chỉ render một lần.
- Component con render lại khi props hoặc slot động của nó đổi, không phải cứ cha render là con render.

**Thuật toán diff danh sách có key:** khớp đầu và cuối, rồi dùng dãy con tăng dài nhất để di chuyển ít node nhất. Vì vậy key phải ổn định và duy nhất.

**Luyện:** [074](https://giathanh.github.io/senior-interview-prep/#q74)

## 2. Reactivity, những chỗ hay sai

```ts
import { computed, isRef, reactive, readonly, ref, shallowRef, toRef, toRefs, triggerRef } from 'vue'

const state = reactive({ user: { name: 'An' }, tags: ['a'] })

const { user } = state            // still reactive: user is a nested proxy
const { tags } = toRefs(state)    // ref linked to state.tags
const name = toRef(() => state.user.name) // read-only getter ref

const count = ref(1)
const box = reactive({ count })   // refs are unwrapped inside reactive objects
const list = reactive([count])    // but NOT inside arrays
console.log(box.count, isRef(list[0])) // 1 true

const rows = shallowRef([{ id: 1 }])
rows.value.push({ id: 2 })        // no update: only .value replacement is tracked
rows.value = [...rows.value]      // update
triggerRef(rows)                  // or force it after an in-place change

const total = computed(() => rows.value.length)
const publicState = readonly(state) // consumers cannot mutate it
export { user, tags, name, total, publicState }
```

- **So sánh định danh:** `reactive(obj) !== obj`. Trộn object gốc và proxy làm `includes` hoặc `===` sai. Dùng một phía, hoặc `toRaw`.
- Object của thư viện như biểu đồ hoặc bản đồ nên `markRaw` hoặc `shallowRef`, vì Proxy có thể làm hỏng trường private bên trong.
- `computed` lười và có cache. Từ Vue 3.4, nếu kết quả mới bằng kết quả cũ thì các effect phía sau không chạy lại. Trả object mới mỗi lần là mất lợi ích này.
- Không sửa state trong `computed`. `.sort()` và `.reverse()` cũng là sửa.
- `computed` có `set` hợp cho việc chuyển đổi hai chiều, ví dụ hiển thị phần trăm.

**Luyện:** [069](https://giathanh.github.io/senior-interview-prep/#q69) · [070](https://giathanh.github.io/senior-interview-prep/#q70)

## 3. Watch

| Tùy chọn | Khi nào |
|---|---|
| `immediate` | Cần chạy ngay lần đầu |
| `once` | Chỉ một lần |
| `deep` | Theo dõi thay đổi lồng bên trong. Tốn kém với object lớn. Từ 3.5 nhận số tầng |
| `flush: 'post'` | Cần đọc DOM đã cập nhật |
| `flush: 'sync'` | Hiếm, chạy với từng thay đổi |

- Watch getter trả về object chỉ chạy khi **đổi sang object khác**, trừ khi có `deep`.
- Với `reactive` theo dõi trực tiếp, giá trị cũ và mới là cùng một object. Cần so sánh thì theo dõi getter trả bản sao.
- Chuỗi watch gọi nhau (A đổi B, B đổi C) khó lần theo. Thay bằng `computed` hoặc một hàm xử lý sự kiện rõ ràng.
- Quy tắc chọn: tính toán thì `computed`, phản ứng với **hành động người dùng** thì viết trong handler, đồng bộ với hệ thống ngoài thì `watch`.

## 4. Vòng đời

| Hook | Dùng để |
|---|---|
| `setup` | Khai báo state, composable. Chạy cả trên server |
| `onMounted` | DOM, thư viện ngoài. Không chạy khi SSR |
| `onUpdated` | Hiếm khi cần, dễ lặp vô hạn |
| `onBeforeUnmount`, `onUnmounted` | Dọn dẹp |
| `onActivated`, `onDeactivated` | Khi nằm trong `<KeepAlive>` |
| `onErrorCaptured` | Chặn lỗi từ cây con |

- Thứ tự mount: cha `setup` → con `setup` → con `mounted` → cha `mounted`.
- Hook phải đăng ký **đồng bộ** trong `setup`. Sau `await` trong hàm thường, Vue không còn biết component hiện tại. `<script setup>` với top-level `await` được compiler xử lý, nhưng component thành async và cần `<Suspense>`.
- `<KeepAlive>` giữ state khi chuyển tab, đặt `max` để không giữ mãi. Timer trong component đang ẩn vẫn chạy, nên dừng ở `onDeactivated`.

**Luyện:** [075](https://giathanh.github.io/senior-interview-prep/#q75)

## 5. Composable chất lượng

```ts
import { onScopeDispose, readonly, ref, toValue, watchEffect, type MaybeRefOrGetter } from 'vue'

/** Subscribes to a DOM event and always cleans up. */
export function useEventListener<K extends keyof WindowEventMap>(
  type: K,
  handler: (event: WindowEventMap[K]) => void,
) {
  window.addEventListener(type, handler)
  onScopeDispose(() => window.removeEventListener(type, handler))
}

export function useCountdown(seconds: MaybeRefOrGetter<number>) {
  const left = ref(0)
  watchEffect((onCleanup) => {
    left.value = toValue(seconds) // re-runs only when the source changes
    const timer = setInterval(() => {
      if (left.value > 0) left.value--
      if (left.value === 0) clearInterval(timer)
    }, 1000)
    onCleanup(() => clearInterval(timer))
  })
  return { left: readonly(left) }
}
```

Trong `watchEffect` trên, `left.value` chỉ được **ghi** ở phần đồng bộ, còn việc đọc nằm trong callback của timer, nên effect không tự kích hoạt chính nó.

- Nhận `MaybeRefOrGetter` và đọc bằng `toValue`, để dùng được với giá trị, ref và props.
- Trả object thường chứa ref, để destructure an toàn. State chỉ đọc bọc `readonly`.
- Gọi cùng composable ở hai component là **hai state riêng**. Muốn dùng chung thì đưa state ra ngoài hàm (chỉ an toàn ở SPA) hoặc dùng Pinia.
- Dùng VueUse trước khi tự viết, nhưng phải giải thích được bên trong.

**Composable so với mixin:** nguồn gốc rõ ràng, không đụng tên, có kiểu, nhận tham số.

**Luyện:** [071](https://giathanh.github.io/senior-interview-prep/#q71) · [128](https://giathanh.github.io/senior-interview-prep/#q128)

## 6. Thiết kế component

**Props càng nhiều boolean càng khó dùng.** `<Modal hasFooter hasClose isLarge>` có 8 tổ hợp. Dùng slot để người gọi tự ghép.

**Generic component với scoped slot:**

```vue
<script setup lang="ts" generic="T extends { id: number }">
defineProps<{ rows: T[]; loading?: boolean }>()
defineSlots<{
  row(props: { row: T; index: number }): unknown
  empty?(): unknown
}>()
</script>

<template>
  <p v-if="loading" role="status">Loading</p>
  <slot v-else-if="rows.length === 0" name="empty">No data</slot>
  <ul v-else>
    <li v-for="(row, index) in rows" :key="row.id">
      <slot name="row" :row="row" :index="index" />
    </li>
  </ul>
</template>
```

- **Fallthrough attributes:** `class`, `style`, listener rơi xuống phần tử gốc. Component có nhiều gốc phải tự gắn `v-bind="$attrs"`. Đặt `inheritAttrs: false` khi muốn gắn vào ô nhập bên trong.
- `defineExpose` cho lệnh mệnh lệnh như `focus()`. Không dùng để cha đọc state của con.
- `v-model` với bộ lọc: `const [model, modifiers] = defineModel({ set(v) { return modifiers.trim ? v.trim() : v } })`.
- **Presentational và container:** component hiển thị nhận props và phát event, trang lo gọi API.
- Prop nhận object rồi sửa trường bên trong vẫn là sửa state của cha. Vue không cảnh báo được trường hợp này.

**Luyện:** [072](https://giathanh.github.io/senior-interview-prep/#q72)

## 7. Pinia

- Store chia theo **nghiệp vụ**, không theo trang.
- Setup store phải `return` mọi state, nếu không SSR và devtools thiếu dữ liệu.
- Store gọi store khác: gọi `useOther()` bên trong action hoặc getter, tránh vòng lặp khi khởi tạo.
- Đăng xuất phải reset mọi store. Setup store không có sẵn `$reset`, cần tự viết hoặc dùng plugin.
- Gọi `useStore()` ngoài component như trong router guard thì gọi **bên trong** hàm guard, sau khi `app.use(pinia)`.
- Lưu xuống `localStorage`: chọn trường, có phiên bản, không lưu token hay dữ liệu cá nhân.

**Pinia so với TanStack Query:** dữ liệu server có vòng đời riêng (cũ, đang tải, lỗi, làm mới). Để trong Pinia thì phải tự viết lại phần đó.

```ts
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { computed, type Ref } from 'vue'

export interface OrderRow { id: number; status: string }
declare const api: {
  list(page: number, signal: AbortSignal): Promise<OrderRow[]>
  cancel(id: number): Promise<void>
}

export function useOrders(page: Ref<number>) {
  return useQuery({
    queryKey: computed(() => ['orders', { page: page.value }]), // refetches when page changes
    queryFn: ({ signal }) => api.list(page.value, signal),
    staleTime: 30_000,
    placeholderData: keepPreviousData, // no flicker while paging
  })
}

export function useCancelOrder() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => api.cancel(id),
    onSettled: () => client.invalidateQueries({ queryKey: ['orders'] }),
  })
}
```

**Luyện:** [073](https://giathanh.github.io/senior-interview-prep/#q73)

## 8. Vue Router

- Guard trả về giá trị: `false` để hủy, route để chuyển hướng, không trả gì để đi tiếp. Tránh chuyển hướng vòng tròn tới trang đăng nhập.
- Thứ tự: `beforeRouteLeave` → `beforeEach` → `beforeRouteUpdate` → `beforeEnter` → tải component → `beforeRouteEnter` → `beforeResolve` → `afterEach`.
- `meta: { requiresAuth: true }` gộp từ route cha. Khai báo kiểu cho `RouteMeta`.
- Query string là **dữ liệu ngoài**: kiểu `string | null | mảng`, phải parse và đặt mặc định.

```ts
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

/** Keeps the current page in the URL so links, reload and Back all work. */
export function usePageQuery() {
  const route = useRoute()
  const router = useRouter()
  return computed<number>({
    get() {
      const raw = Number(route.query.page)
      return Number.isInteger(raw) && raw > 0 ? raw : 1
    },
    set(page) {
      void router.push({ query: { ...route.query, page: page === 1 ? undefined : String(page) } })
    },
  })
}
```

**Luyện:** [078](https://giathanh.github.io/senior-interview-prep/#q78)

## 9. Hiệu năng render

1. Đo bằng Vue DevTools: component nào render, vì sao.
2. Giữ props ổn định. Object hoặc hàm tạo mới ngay trong template làm con render lại.
3. Đưa state xuống gần nơi dùng, để trang lớn không render theo ô nhập.
4. `shallowRef` cho dữ liệu lớn chỉ đọc.
5. Virtual list khi có hàng nghìn node.
6. `v-once` cho nội dung không đổi, `v-memo` cho danh sách nóng đã đo.
7. `defineAsyncComponent` cho phần nặng ít dùng, kèm trạng thái tải và lỗi.

**Luyện:** [076](https://giathanh.github.io/senior-interview-prep/#q76)

## 10. Xử lý lỗi

- `app.config.errorHandler` gửi lỗi về hệ thống theo dõi, kèm source map tải lên riêng.
- `onErrorCaptured` dựng **error boundary**, để một widget hỏng không làm trắng trang.
- Lỗi trong `setTimeout` hoặc Promise không được chờ sẽ không tới `errorHandler`. Bắt thêm `window` `error` và `unhandledrejection`.

```vue
<script setup lang="ts">
import { onErrorCaptured, ref } from 'vue'

const error = ref<Error | null>(null)
onErrorCaptured((err) => {
  error.value = err instanceof Error ? err : new Error(String(err))
  return false // handled here, do not propagate further
})
</script>

<template>
  <div v-if="error" role="alert">
    Something went wrong. <button type="button" @click="error = null">Try again</button>
  </div>
  <slot v-else />
</template>
```

Trả `false` cũng chặn `errorHandler` toàn cục, nên hãy tự gửi báo cáo trong hook.

## 11. Tính năng khác cần biết

| Tính năng | Ghi nhớ |
|---|---|
| `<Teleport>` | Đưa DOM ra chỗ khác, vẫn thuộc cây component về props và `inject` |
| `<Transition>`, `<TransitionGroup>` | Lớp `enter-from`, `enter-active`, `enter-to`. Cần key khi đổi nội dung |
| `<Suspense>` | Chờ component async. Vẫn được đánh dấu thử nghiệm |
| Custom directive | Chỉ cho thao tác DOM cấp thấp như `v-focus` |
| `useTemplateRef()` | Từ 3.5, thay cho ref trùng tên |
| `useId()` | Từ 3.5, ID ổn định giữa server và client cho label |
| Plugin | `app.use()`, đăng ký qua `provide` thay cho biến toàn cục |

## 12. Options API và Composition API

Cả hai dùng chung lõi reactivity. Composition API gom mã theo **mối quan tâm**, có kiểu tốt hơn và tái dùng qua composable. Options API vẫn được hỗ trợ. Dự án cũ không cần viết lại hàng loạt: component mới dùng Composition API, component cũ chuyển khi sửa lớn.

**Luyện:** [080](https://giathanh.github.io/senior-interview-prep/#q80)

## 13. Câu hỏi đào sâu

**Vì sao `data` trong Options API phải là hàm?** Để mỗi instance có object riêng.

**`v-model` là gì ở mức thấp?** Trên component: `:modelValue` cộng `@update:modelValue`. Trên input: gắn `value` và sự kiện tương ứng với loại ô.

**`nextTick` chờ cái gì?** Chờ hàng đợi cập nhật DOM hiện tại chạy xong, không chờ trình duyệt vẽ.

**`v-if` và `v-for` cùng phần tử?** `v-if` được tính trước nên không thấy biến của `v-for`. Lọc bằng `computed` hoặc bọc `<template v-for>`.

**`provide` có reactive không?** Có nếu cung cấp ref hoặc reactive. Nên kèm hàm sửa và bọc `readonly`.

**Vue so với React ở điểm nào khi chọn?** Năng lực đội và hệ sinh thái đang có quyết định nhiều hơn hiệu năng.

> **English:** "I use computed for anything I can derive, and I keep watchers for syncing with things outside Vue."

---

[Mục lục](README.md) · Trước: [Vue, phần 1: Component từ đầu](27-vue-1-component.md) · Tiếp: [Vue, phần 3: Form, bảng và màn hình thật](29-vue-3-form-bang.md)

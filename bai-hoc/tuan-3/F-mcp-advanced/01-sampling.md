# W3-F01 · Sampling: server nhờ client gọi model (Sampling)

> **Khoá:** Model Context Protocol: Advanced topics · **Bài gốc:** Sampling ([link](https://academy.claude.com/courses/model-context-protocol-advanced-topics/sampling)) · **Đọc:** ~5 phút

## Bạn sẽ học được gì

- Giải thích sampling là gì và vì sao một MCP server lại cần nhờ client gọi model.
- So sánh server tự gọi Claude với sampling qua client; mô tả luồng và biện pháp an toàn.
- Biết trạng thái hiện tại: sampling đã bị đánh dấu lỗi thời (deprecated) từ giao thức `2026-07-28`.

## Nội dung chính

### Vấn đề: server cần model nhưng không muốn trả tiền

Giả sử MCP server công khai của bạn có tool `research`: tìm nguồn trên web rồi tóm tắt. Bước tóm tắt cần một model. Nếu server tự gọi Claude API, nó phải giữ API key và trả tiền token cho **mọi người dùng**. Với server ai cũng kết nối được, đó là rủi ro chi phí lớn.

### Giải pháp: sampling

Sampling cho phép server gửi ngược một yêu cầu tới client: "hãy gọi model hộ tôi với các tin nhắn này". Phương thức JSON-RPC là `sampling/createMessage`, chiều **server → client**, ngược với `tools/call`.

Client vốn đã kết nối tới model. Nó gọi model bằng API key của mình rồi trả kết quả về server.

| | Server tự gọi Claude | Sampling qua client |
|---|---|---|
| API key | Server giữ | Client giữ |
| Ai trả tiền token | Chủ server | Người dùng client |
| Độ phức tạp phía client | Không thêm gì | Phải cài callback xử lý |
| Hợp với | Server nội bộ, server bạn kiểm soát | Server công khai |

### Luồng một lần sampling

1. Claude yêu cầu gọi tool `research`, client gửi `tools/call` tới server.
2. Server làm phần việc của mình: tìm nguồn, gom nội dung.
3. Server dựng prompt ("Tóm tắt các nguồn sau…") và gửi `sampling/createMessage` tới client, kèm `max_tokens` và có thể kèm system prompt.
4. Client chạy hàm callback sampling: gọi Claude, nhận văn bản.
5. Client trả `CreateMessageResult` (vai `assistant`, nội dung, tên model) về server.
6. Server đưa văn bản tóm tắt vào kết quả tool và trả về cho client.

Bước 4 là một lần gọi model **riêng**, tách khỏi hội thoại chính.

### An toàn: con người phải kiểm soát được

Callback chấp nhận mọi yêu cầu sẽ tiêu tiền của người dùng cho bất kỳ server nào, kể cả server độc hại. Đặc tả MCP khuyến nghị:

- Luôn có **con người trong vòng lặp** (human in the loop) có quyền từ chối yêu cầu sampling.
- Cho xem và sửa prompt trước khi gửi; giới hạn tần suất yêu cầu từ mỗi server.

Client phải khai báo khả năng (capability) `sampling` thì server mới được gửi; trong SDK Python, đăng ký `sampling_callback` chính là khai báo.

### Trạng thái hiện tại: đã deprecated

Đặc tả MCP `2026-07-28` đánh dấu sampling là deprecated (cùng với roots và logging qua giao thức):

- Tính năng **vẫn chạy**, nằm trong đặc tả ít nhất 12 tháng nữa.
- Thiết kế mới **không nên dựa vào** sampling; khuyến nghị server gọi thẳng API của nhà cung cấp model.
- Ở bản `2026-07-28`, yêu cầu sampling không còn là request độc lập: server trả `InputRequiredResult`, client xử lý rồi gửi lại request gốc kèm câu trả lời (multi-round-trip). SDK Python bản 2 tự lo vòng lặp này, vẫn dùng `sampling_callback`.

Bài giảng đã tự ghi chú thay đổi này và dùng SDK Python bản 1.

## Lưu ý

- Câu bẫy: "sampling là khi client nhờ server gọi model". Ngược lại: **server nhờ client**.
- Sampling không làm server có quyền truy cập cuộc hội thoại chính. Server chỉ thấy những tin nhắn nó tự gửi đi và câu trả lời nhận về.
- Đề hỏi "server công khai muốn dùng LLM mà không chịu chi phí" thì đáp án theo bài giảng là sampling; đề hỏi thiết kế mới theo đặc tả hiện hành thì nhớ sampling đã deprecated.

## Tự kiểm tra

1. Trong sampling, yêu cầu `sampling/createMessage` đi theo chiều nào?
   - A. Client → server
   - B. Server → client
   - C. Claude → server
   - D. Server → Anthropic API trực tiếp
2. Lợi ích chính của sampling với một MCP server công khai là gì?
   - A. Server chạy nhanh hơn.
   - B. Server không cần giữ API key và không trả tiền token cho người dùng.
   - C. Server đọc được toàn bộ hội thoại của người dùng.
   - D. Không cần client nữa.
3. Theo đặc tả `2026-07-28`, phát biểu nào đúng về sampling?
   - A. Đã bị gỡ hoàn toàn, gọi sẽ lỗi.
   - B. Deprecated: vẫn chạy ít nhất 12 tháng, nhưng thiết kế mới nên gọi thẳng API của nhà cung cấp model.
   - C. Được khuyến khích dùng thay cho tool.
   - D. Chỉ chạy qua HTTP.

<details>
<summary>Đáp án</summary>

1. B: server gửi yêu cầu ngược về client, client gọi model hộ.
2. B: chi phí và API key nằm ở phía client.
3. B: deprecated nghĩa là còn chạy nhưng không nên xây thiết kế mới dựa trên nó.

</details>

## Nguồn

- [Sampling](https://academy.claude.com/courses/model-context-protocol-advanced-topics/sampling)
- [Đặc tả MCP: Sampling](https://modelcontextprotocol.io/specification/2026-07-28/client/sampling)
- [Đặc tả MCP: Deprecated features](https://modelcontextprotocol.io/specification/2026-07-28/deprecated)

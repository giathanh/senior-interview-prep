# W1-B5-04 · Luồng RAG hoàn chỉnh (The full RAG flow)

> **Khoá:** Building with the Claude API · **Bài gốc:** The full RAG flow ([link](https://academy.claude.com/courses/building-with-the-claude-api)) · **Đọc:** ~4 phút

## Bạn sẽ học được gì

- Mô tả trọn vẹn hai giai đoạn ngoại tuyến và trực tuyến của luồng RAG (truy xuất rồi sinh).
- Hiểu vai trò của vector store (kho lưu trữ vector), metadata (siêu dữ liệu) và tham số `top-K`.
- Chọn đúng cách đưa đoạn truy xuất vào prompt (nội dung gửi cho model).

## Nội dung chính

### Giai đoạn ngoại tuyến: Lập chỉ mục (Indexing)

Chạy trước khi phục vụ người dùng, hoặc chạy định kỳ khi tài liệu thay đổi:

1. **Làm sạch:** Trích văn bản từ PDF, Markdown hay cơ sở dữ liệu, bỏ phần nhiễu (menu, chân trang).
2. **Chia đoạn (chunking):** Cắt tài liệu thành đoạn vừa phải có chồng lấp hợp lý.
3. **Tạo embedding (vector ngữ nghĩa):** Chuyển từng đoạn thành vector bằng nhà cung cấp như Voyage AI (`input_type="document"`).
4. **Lưu vào vector store (kho lưu trữ vector):** Lưu `(text, vector, metadata)` gồm nguồn, ngày cập nhật, quyền truy cập để lọc và trích dẫn.

### Giai đoạn trực tuyến: Truy xuất và sinh câu trả lời

Khi người dùng hỏi, hệ thống chạy bốn bước theo thời gian thực:

1. **Nhúng câu hỏi:** Dùng đúng model embedding ban đầu với `input_type="query"`.
2. **Tìm lân cận gần nhất (nearest neighbor search):** Tính độ tương đồng, kết hợp lọc metadata (ví dụ theo phòng ban) để lấy `top-K` đoạn gần nhất.
3. **Lắp ráp prompt:** Đặt các đoạn trong thẻ XML (như `<context>`) hoặc khối `search_result` của Claude API để tách biệt dữ liệu tham khảo với chỉ dẫn.
4. **Sinh câu trả lời:** Gửi prompt tới Claude (`claude-opus-5-5`) và yêu cầu chỉ trả lời dựa trên ngữ cảnh cung cấp.

### Chọn kho vector và `top-K`

| Loại kho vector | Phù hợp khi | Ưu điểm | Hạn chế |
|---|---|---|---|
| Bộ nhớ (NumPy / Python) | Thử nghiệm nhỏ, vài nghìn đoạn | Không cần hạ tầng ngoài, dễ gỡ lỗi | Chậm khi lớn, mất khi tắt tiến trình |
| Mở rộng DB có sẵn (pgvector) | Đã dùng PostgreSQL, quy mô vừa | Tận dụng quyền, sao lưu và lọc SQL | Cần tối ưu chỉ mục ở quy mô lớn |
| Vector DB chuyên dụng (Pinecone, Qdrant) | Quy mô lớn, tải truy vấn cao | Tìm xấp xỉ (ANN) nhanh, lọc mạnh | Thêm hạ tầng và chi phí dịch vụ |

`top-K` là sự đánh đổi: `K` quá nhỏ dễ sót sự thật; `K` quá lớn tốn token (đơn vị văn bản model xử lý) và gây nhiễu context window (cửa sổ ngữ cảnh). Thực nghiệm của Anthropic thường chọn khoảng 5–20 đoạn cuối (hoặc lấy rộng hơn rồi xếp hạng lại).

## Lưu ý

- **Đồng bộ khi tài liệu đổi:** Sửa hoặc xoá tài liệu gốc phải cập nhật kho vector để tránh Claude trả lời theo dữ liệu cũ.
- **Lọc quyền ngay lúc truy xuất:** Gắn metadata phân quyền và lọc ở tầng kho vector, tránh rò rỉ dữ liệu nhạy cảm.
- **Phòng prompt injection (chèn lệnh độc hại):** Bọc đoạn truy xuất bằng thẻ XML hoặc `search_result` và nhắc trong system prompt (chỉ dẫn chung) chỉ xem đó là dữ liệu.

## Tự kiểm tra

1. Bước nào thuộc giai đoạn ngoại tuyến (lập chỉ mục) trong RAG?
   - A. Nhúng câu hỏi người dùng theo thời gian thực.
   - B. Chia đoạn tài liệu, tạo embedding và lưu vào vector store.
   - C. Gọi `claude-opus-5-5` sinh câu trả lời.
   - D. Truyền phản hồi dạng streaming.

2. Vì sao cần lưu metadata cùng mỗi vector?
   - A. Để tăng số chiều của embedding.
   - B. Để lọc theo quyền, phạm vi trước khi đưa vào prompt và trích dẫn nguồn.
   - C. Vì Claude chỉ nhận dữ liệu dạng JSON.
   - D. Để thay thế phép đo cosine similarity.

3. Đặt `top-K` quá lớn thường gây tác động nào?
   - A. Vector store tự xoá tài liệu cũ.
   - B. Tốn thêm token và đưa nhiều đoạn nhiễu vào context window.
   - C. Tắt system prompt của request.
   - D. Chuyển tìm kiếm ngữ nghĩa sang tìm từ khoá.

<details>
<summary>Đáp án</summary>

1. B: Chuẩn bị đoạn, tạo vector và lưu kho thực hiện trước để giảm độ trễ lúc truy vấn.
2. B: Metadata hỗ trợ lọc bảo mật/thời gian và giúp truy vết nguồn cho người dùng.
3. B: Đưa quá nhiều đoạn ít liên quan làm tốn chi phí và giảm độ tập trung của model.

</details>

## Nguồn

- [Building with the Claude API](https://academy.claude.com/courses/building-with-the-claude-api)
- [Contextual Retrieval — Anthropic Research](https://www.anthropic.com/research/contextual-retrieval)
- [RAG using Pinecone — Claude Cookbook](https://platform.claude.com/cookbook/third-party-pinecone-rag-using-pinecone)
- [Search results — Claude Docs](https://platform.claude.com/docs/en/build-with-claude/search-results)
- Viết dựa trên tài liệu chính thức, không xem được nội dung bài giảng.

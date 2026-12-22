// Khóa là mã câu hỏi hoặc bài học trên trang. Các lựa chọn được xáo khi bắt đầu.
// Thứ tự gồm câu hỏi, đáp án đúng, ba đáp án nhiễu và lời giải.
const quizData = {
  // s16 · AI-assisted Development
  "q207": [
    "Khi ticket và mã hiện tại mâu thuẫn về ngưỡng miễn phí, bạn cần xác nhận điều gì trước?",
    "Xác nhận quy tắc nghiệp vụ với người phụ trách và ghi lại ví dụ ở đúng ngưỡng",
    "Lấy hành vi hiện tại làm đáp án chuẩn cho toàn bộ test mới",
    "Để AI chọn cách hiểu phổ biến nhất trong các cửa hàng khác",
    "Chấp nhận cách hiểu làm ít test hiện tại thất bại nhất",
    "Cả mã và test cũ đều có thể đang thể hiện cùng một lỗi. Ví dụ đã được xác nhận cho biết kết quả mong đợi độc lập với cách triển khai."
  ],
  "q208": [
    "AI sửa logic hoàn phí. Phép thử nào cho thấy test hồi quy phát hiện được lỗi ban đầu?",
    "Chạy cùng test trên mã cũ và mã mới, kiểm tra chỗ thất bại và số tiền mong đợi",
    "Chạy bộ test mới hai lần để xác nhận kết quả ổn định",
    "Đo độ phủ dòng của hàm hoàn phí sau thay đổi",
    "Yêu cầu một phiên AI khác nhận xét tên và cấu trúc test",
    "Test phải phân biệt được hai hành vi tại đúng điều kiện nghiệp vụ. Độ phủ hay kết quả ổn định tự chúng chưa kiểm chứng được điều đó."
  ],
  "q209": [
    "Bạn cần AI lần theo một request lỗi qua nhiều dòng log. Nên cung cấp dữ liệu nào?",
    "Log mẫu giữ tương quan giữa sự kiện, đã thay định danh và bỏ thông tin xác thực",
    "Ảnh chụp nguyên log trong một cuộc trò chuyện mới",
    "Log đã đổi tên khách hàng nhưng giữ nguyên header xác thực",
    "Log được xáo thứ tự dòng và thay mỗi request ID bằng cùng một giá trị",
    "Định danh giả nhất quán giúp theo dõi từng request. Thứ tự sự kiện và mã lỗi giữ lại các dấu hiệu cần cho việc chẩn đoán."
  ],
  "q210": [
    "Chỉ số nào giúp quyết định có nên tiếp tục dùng AI để viết test cho nhóm?",
    "Tổng thời gian viết và review trên ticket tương đương, kèm chất lượng kiểm tra hành vi",
    "Số dòng test sinh được mỗi giờ trên mọi loại ticket",
    "Tỷ lệ gợi ý được lập trình viên chấp nhận ngay lần đầu",
    "Số lần pipeline báo xanh trên nhánh của từng người",
    "Chi phí có thể chuyển từ người viết sang người review. So sánh công việc tương đương và xem test bắt được lỗi gì giúp đánh giá cả tốc độ lẫn chất lượng."
  ],
  // s1
  "q1": [
    "File A không bật strict_types, gọi calcTotal('12') từ file B. File B bật strict_types và khai báo calcTotal(int $qty). PHP xử lý thế nào?",
    "PHP ép '12' thành số 12 theo chế độ của file A",
    "PHP ném TypeError vì chế độ strict_types áp dụng theo file định nghĩa hàm mục tiêu",
    "PHP ném TypeError vì strict_types có hiệu lực toàn cục cho cả request sau khi nạp",
    "PHP ép '12' thành số 12 vì tham số scalar luôn tự ép kiểu khi gọi chéo hai file",
    "Với tham số scalar của hàm PHP người dùng định nghĩa, file thực hiện lời gọi quyết định chế độ ép kiểu. Vì File A không bật strict_types, chuỗi '12' được chuyển thành int khi vào hàm ở File B, dù vẫn cần kiểm tra miền giá trị đầu vào."
  ],
  "q2": [
    "Một đoạn mã PHP dùng toán tử == để kiểm tra mã giảm giá với false và dùng strpos($code, 'VIP') == false để tìm tiền tố. Lỗi nghiệp vụ nào dễ xảy ra?",
    "Chuỗi '0' bị coi là bằng false khi so sánh lỏng và vị trí 0 của strpos bị hiểu nhầm là không tìm thấy",
    "Chuỗi '0' chỉ bằng null khi so sánh lỏng còn hàm strpos luôn trả về -1 khi không tìm thấy chuỗi con",
    "Toán tử == ném TypeError khi so sánh chuỗi với boolean còn hàm strpos trả về 0 khi không khớp tiền tố",
    "Chuỗi rỗng chỉ bằng false ở chế độ strict còn strpos trả về true hoặc false nên không bao giờ trả về 0",
    "So sánh lỏng bằng == thực hiện ép kiểu ngầm khiến '0' bằng false, đồng thời kết quả vị trí 0 khi chuỗi con nằm ở đầu cũng bị đánh đồng với false. Cần dùng === sau khi chuẩn hóa, bật cờ strict cho in_array và kiểm tra strpos bằng !== false."
  ],
  "q3": [
    "Khi xử lý API PATCH cập nhật hồ sơ cho phép gửi bio: null để xóa dữ liệu hoặc bỏ qua bio để giữ nguyên và cho phép age: 0, hàm nào phân biệt được trường bị bỏ qua với trường chủ động gửi null?",
    "array_key_exists trả về true khi khóa tồn tại kể cả giá trị null, giúp tách bạch với trường bị bỏ qua",
    "isset trả về true khi khóa tồn tại và mang giá trị null, chỉ trả về false khi khóa vắng mặt hoàn toàn",
    "empty trả về false với giá trị 0 và chuỗi '0', chỉ trả về true khi gặp null hoặc khóa không tồn tại",
    "isset trả về false với cả số 0 và null, còn array_key_exists trả về false nếu giá trị là chuỗi rỗng",
    "isset trả về false cho cả khóa thiếu lẫn giá trị null, trong khi empty còn coi 0 và '0' là rỗng. Dùng array_key_exists trên mảng payload đã giải mã giúp phân biệt chính xác trường bị bỏ qua với trường được đặt thành null."
  ],
  "q4": [
    "Một dự án dùng readonly class OrderDTO có thuộc tính public Customer $customer để truyền dữ liệu qua biên ứng dụng. Nhận định nào đúng về tính bất biến của DTO này?",
    "Không thể gán lại thuộc tính customer của DTO, nhưng thuộc tính bên trong đối tượng Customer vẫn sửa được",
    "Toàn bộ thuộc tính lồng bên trong đối tượng Customer tự động bị đóng băng và không thể thay đổi sau khởi tạo",
    "Thuộc tính của lớp readonly vẫn cho phép gán lại một lần nữa bên trong các phương thức nội bộ của chính DTO",
    "Khai báo readonly class chỉ hỗ trợ kiểu nguyên thủy và enum, không cho phép chứa thuộc tính kiểu đối tượng",
    "Từ khóa readonly chỉ ngăn việc gán lại tham chiếu thuộc tính sau khi khởi tạo, không khóa trạng thái bên trong đối tượng được trỏ tới. Khi dùng DTO kết hợp enum và readonly, cần kiểm tra phiên bản PHP tối thiểu và giữ các đối tượng con ở dạng bất biến nếu cần."
  ],
  "q5": [
    "Hệ thống tích hợp nhiều cổng thanh toán như VNPay, Momo, Stripe có bước ký dữ liệu giống nhau nhưng khác API gọi đi. Thiết kế nào tối ưu để dễ hoán đổi và kiểm thử đơn vị?",
    "Inject interface cổng thanh toán vào service nghiệp vụ và tách phần ký dữ liệu thành lớp riêng để test độc lập",
    "Đưa toàn bộ hàm gọi HTTP của từng cổng vào trait dùng chung rồi nạp trực tiếp trait tương ứng vào trong service",
    "Tạo một abstract class chứa sẵn cấu hình mặc định rồi để service nghiệp vụ kế thừa trực tiếp từ lớp cổng cụ thể",
    "Khai báo các phương thức có thân hàm sẵn trong interface để ép mọi cổng thanh toán dùng chung một cách ký dữ liệu",
    "Interface định nghĩa hợp đồng để dễ hoán đổi và mock, abstract class chia sẻ hành vi trạng thái qua kế thừa còn trait chỉ dùng tái sử dụng mã ngang hàng. Với nhiều cổng thanh toán, inject interface và tách phần dùng chung ra lớp độc lập giúp kiểm thử riêng rẽ và sạch sẽ."
  ],
  "q6": [
    "Một hàm nhận $items = [1, 2] và đối tượng $cart theo giá trị. Trong hàm, lập trình viên gán $items[0] = 3 rồi đổi $cart->total thành 0. Dữ liệu bên ngoài thay đổi thế nào?",
    "Mảng gốc không đổi do cơ chế copy-on-write, còn đối tượng gốc bị đổi thuộc tính vì cùng trỏ một instance",
    "Cả mảng gốc và đối tượng gốc đều không đổi vì PHP mặc định sao chép sâu mọi biến khi truyền vào trong hàm",
    "Mảng gốc bị đổi theo hàm, còn đối tượng gốc giữ nguyên vì biến đối tượng được sao chép nông khi truyền vào",
    "Cả mảng gốc và đối tượng gốc đều bị đổi theo vì PHP luôn truyền mọi kiểu dữ liệu phức hợp bằng tham chiếu",
    "Gán vào phần tử scalar thông thường chỉ đổi bản sao trong hàm. Nếu phần tử là tham chiếu như trong [&$x], phép gán có thể đổi cả biến bên ngoài. Với object, hai biến cùng trỏ tới một instance nên thay đổi thuộc tính được cả hai bên nhìn thấy."
  ],
  "q7": [
    "Một worker PHP bọc khối try-catch(Exception $e) ở vòng lặp xử lý job, nhưng vẫn bị sập khi dữ liệu lỗi gây ra TypeError. Nguyên nhân kỹ thuật nào dẫn đến việc không bắt được lỗi này?",
    "TypeError kế thừa lớp Error triển khai giao diện Throwable, không nằm dưới nhánh kế thừa của Exception",
    "PHP không cho phép bắt TypeError bằng try-catch mà bắt buộc phải đăng ký hàm set_error_handler toàn cục",
    "TypeError thuộc nhóm RuntimeException nhưng bị bỏ qua nếu không khai báo khối catch có sử dụng từ khóa finally",
    "Khối catch(Exception $e) chỉ bắt được các ngoại lệ do lập trình viên tự ném thủ công bằng từ khóa throw",
    "Throwable là giao diện gốc bao gồm cả Error và Exception nhưng hai nhánh này tách biệt nhau. Trong thực tế nên bắt ngoại lệ cụ thể ở nơi có thể phục hồi, bắt Throwable ở biên thực thi để ghi log lỗi bất ngờ một lần và dọn tài nguyên trong finally."
  ],
  "q8": [
    "Worker giới hạn RAM 256 MB cần nhập CSV 5 triệu bản ghi. Dữ liệu và checkpoint nằm trong cùng DB. Cách nào cho phép chạy tiếp sau sự cố mà không ghi trùng hoặc bỏ sót bản ghi?",
    "Đọc bằng fgetcsv và generator, ghi từng lô cùng checkpoint trong một transaction cho mỗi lô",
    "Đọc bằng fgetcsv, commit dữ liệu từng lô rồi ghi checkpoint riêng, chạy lại từ checkpoint mà không kiểm tra trùng",
    "Đọc bằng generator, commit checkpoint trước mỗi lần ghi lô tương ứng để tránh đọc lại lô sau khi khởi động lại",
    "Nạp cả tệp bằng file(), chia bằng array_chunk rồi ghi dữ liệu và checkpoint cùng transaction cho từng lô",
    "Generator giúp giới hạn bộ nhớ theo kích thước bản ghi và lô. Nếu commit dữ liệu rồi mới lưu checkpoint, worker có thể chết giữa hai bước và nhập lại lô cũ. Khi lưu checkpoint ở kho khác, cần chống ghi trùng theo mã file và số thứ tự bản ghi."
  ],
  "q9": [
    "Một ứng dụng PHP đã commit tệp composer.lock lên Git. Trên pipeline CI để build bản chạy production, lệnh Composer nào cần dùng để đảm bảo phiên bản thư viện đồng nhất với môi trường phát triển?",
    "Chạy composer install để cài đúng các phiên bản gói đã được khóa cố định trong tệp composer.lock",
    "Chạy composer update để CI tự động giải lại các ràng buộc và cập nhật phiên bản mới nhất lên server",
    "Xóa tệp composer.lock trên CI trước khi chạy composer install để tránh xung đột với runtime đích",
    "Chạy composer update --no-dev vì lệnh composer install chỉ áp dụng cho môi trường máy cá nhân",
    "Khi đã commit composer.lock cho ứng dụng, composer install sẽ cài đặt chính xác cây phiên bản đã khóa, còn composer update sẽ giải lại ràng buộc và thay đổi lock file. Khi cần nâng cấp dependency thì mới cập nhật lock kèm kiểm tra extension trên runtime đích, audit và chạy test."
  ],
  "q10": [
    "Request PSR-7 đã có X-Request-Id là A. Middleware gọi $request->withHeader('X-Request-Id', 'B') rồi chuyển $request gốc cho handler. Handler đọc được gì?",
    "Giá trị A vì middleware bỏ qua message mới mà withHeader trả về",
    "Giá trị B vì withHeader ghi đè trực tiếp header cùng tên trên request gốc",
    "Cả A và B vì mỗi lần gọi withHeader sẽ nối thêm một giá trị vào request hiện tại",
    "Không còn header này vì withHeader xóa giá trị cũ trước khi tạo bản sao mới",
    "withHeader trả về HTTP message mới. Nếu bỏ qua kết quả, handler vẫn nhận request gốc với giá trị cũ hoặc không có header đó nếu ban đầu thiếu. Stream chứa body vẫn có thể thay đổi."
  ],
  "q11": [
    "Hệ thống báo lỗi 502 và PHP-FPM hết sạch worker dù CPU chỉ ở mức 10% và OPcache đã bật. Hướng chẩn đoán và xử lý đúng nhất là gì?",
    "Đo hàng đợi FPM, đọc slow log để tìm truy vấn SQL hoặc API ngoài bị chậm và cân chỉnh pm.max_children theo RAM",
    "Tắt OPcache vì bộ nhớ đệm biên dịch đang giữ khóa tiến trình khiến worker PHP-FPM bị treo dù CPU thấp",
    "Tăng pm.max_children lên mức tối đa có thể mà không cần quan tâm giới hạn RAM hay sức chịu của database",
    "Bật thêm OPcache JIT để tăng tốc CPU vì nguyên nhân hết worker luôn xuất phát từ việc biên dịch mã chậm",
    "OPcache chỉ giảm chi phí biên dịch lặp lại chứ không giải quyết được tình trạng worker bị giữ chân khi chờ I/O từ database hay API ngoài. Cần kiểm tra hàng đợi FPM, slow log và tính toán pm.max_children cân bằng giữa RAM thực tế với sức chịu tải của DB."
  ],
  "q12": [
    "Một dự án PHP 7.4 lớn có ít test tự động cần nâng cấp lên PHP 8.3 an toàn mà không làm gián đoạn hệ thống. Trình tự triển khai nào phù hợp nhất?",
    "Lập ma trận tương thích, dùng composer why-not, quét deprecated, thêm test luồng chính và chạy CI song song hai runtime",
    "Nâng thẳng phiên bản PHP trên server production rồi dựa vào hệ thống ghi log lỗi người dùng để vá mã dần",
    "Xóa toàn bộ ràng buộc phiên bản trong composer.json rồi chạy composer update để ép mọi thư viện lên PHP 8.3",
    "Đóng băng tính năng vài tháng để chuyển đổi toàn bộ mã nguồn cùng lúc mà không cần đường lùi khi triển khai",
    "Lập ma trận framework, extension, package cùng composer why-not giúp nhận diện sớm nút thắt tương thích trước khi sửa mã. Sau khi quét deprecated và bổ sung test cho luồng quan trọng, chạy CI trên cả hai runtime và triển khai từng phần có đường lùi giúp kiểm soát rủi ro."
  ],
  // s2
  "q13": [
    "Khi thiết kế tính năng thanh toán có nhiều cổng và có cổng không hỗ trợ hoàn tiền, cách áp dụng nguyên lý SOLID nào là chính xác nhất?",
    "Tách gửi mail khỏi tính phí, thêm cổng qua adapter, giữ hợp đồng lỗi đồng nhất, tách interface hoàn tiền và inject cổng",
    "Gộp mọi hàm thanh toán và hoàn tiền vào một interface lớn rồi cho cổng không hỗ trợ ném lỗi không triển khai",
    "Cho lớp checkout kế thừa trực tiếp cổng thanh toán mặc định và viết thêm nhánh điều kiện khi tích hợp cổng mới",
    "Tự khởi tạo trực tiếp từng lớp cổng thanh toán bên trong hàm xử lý đơn hàng và kiêm luôn việc gửi email hóa đơn",
    "Thiết kế đúng tách trách nhiệm gửi mail khỏi tính phí (S), mở rộng cổng qua adapter (O), giữ hợp đồng lỗi nhất quán (L), tách riêng năng lực hoàn tiền (I) và inject trừu tượng vào checkout (D). Nhờ đó mỗi thành phần dễ kiểm thử và thay đổi độc lập."
  ],
  "q14": [
    "Một service nghiệp vụ nhận ContainerInterface qua hàm tạo rồi bên trong các phương thức mới gọi $container->get(...) để lấy repository. Nhược điểm chính của kiểu service locator này so với dependency injection là gì?",
    "Che giấu các phụ thuộc thực sự tới tận runtime và gây khó khăn khi thay thế bằng fake trong kiểm thử",
    "Làm chương trình không thể khởi tạo singleton và gây rò rỉ bộ nhớ ngay tại thời điểm biên dịch mã nguồn",
    "Ngăn cản PHP sử dụng cơ chế tự động nạp lớp PSR-4 khi các dịch vụ nằm ở các namespace khác nhau",
    "Buộc mọi phụ thuộc lấy từ container phải được khai báo thành thuộc tính tĩnh trên toàn bộ lớp nghiệp vụ",
    "Constructor injection làm minh bạch ngay các phụ thuộc bắt buộc ở chữ ký hàm tạo và giúp truyền vào đối tượng giả lập dễ dàng. Ngược lại, gọi container bên trong nghiệp vụ giấu kín phụ thuộc tới tận lúc chạy, nên chỉ nên dùng container ở nơi lắp ghép ứng dụng."
  ],
  "q15": [
    "Hệ thống đã có lớp tính phí vận chuyển theo hợp đồng chung, nay cần bổ sung đo thời gian thực thi quanh lời gọi tính phí mà không sửa mã lớp gốc. Nên dùng design pattern nào?",
    "Dùng Decorator bọc lấy đối tượng tính phí cùng interface để đo thời gian trước và sau khi ủy quyền xử lý",
    "Dùng Adapter để đổi chữ ký phương thức của lớp tính phí hiện tại sang một hợp đồng hoàn toàn khác biệt",
    "Dùng Factory để tạo lại câu lệnh đo thời gian trực tiếp bên trong mã nguồn của lớp tính phí gốc",
    "Dùng Strategy để viết thành một thuật toán tính phí hoàn toàn mới thay thế cho toàn bộ logic tính phí cũ",
    "Decorator bọc một đối tượng tuân theo cùng interface để bổ sung hành vi phụ trợ như đo thời gian mà không sửa lớp gốc. Trong khi đó Strategy đổi thuật toán, Factory phụ trách khởi tạo còn Adapter chuyển đổi API nhà cung cấp về hợp đồng nội bộ."
  ],
  "q16": [
    "Một dự án Laravel nhỏ tạo lớp Repository cho mọi model Eloquent chỉ để bọc lại các lời gọi find, create, update đơn giản. Nhận định nào phản ánh đúng thực tế kỹ thuật?",
    "Chỉ chuyển tiếp CRUD sẽ tăng chi phí bảo trì. Chỉ nên dùng khi miền nghiệp vụ cần hợp đồng lưu độc lập ORM",
    "Bắt buộc phải tạo cho mọi model để tách hoàn toàn truy vấn báo cáo phức tạp khỏi bộ nhớ đệm của framework",
    "Giúp mọi truy vấn Eloquent tự động chuyển đổi sang cú pháp NoSQL mà không cần sửa lại tầng mô hình dữ liệu",
    "Tăng tốc độ thực thi SQL đáng kể vì Laravel tự động bỏ qua bước khởi tạo model khi gọi qua lớp repository",
    "Tạo repository chỉ để bọc CRUD làm tăng mã thừa và chi phí bảo trì mà không mang lại giá trị tách biệt. Với truy vấn báo cáo phức tạp nên dùng Query Object, còn Repository chỉ hữu ích khi domain cần hợp đồng lưu aggregate độc lập với ORM."
  ],
  "q17": [
    "Làm thế nào để tách một controller dài 800 dòng trên production thành cấu trúc gọn gàng mà đội ngũ vẫn phát hành tính năng đều đặn hằng tuần?",
    "Chốt hành vi bằng test, tách validation và một use case sang service có transaction rõ theo từng PR nhỏ",
    "Tạm dừng mọi hoạt động phát hành nhiều tuần để viết lại toàn bộ controller rồi hợp nhất một lần duy nhất",
    "Cắt ngẫu nhiên các đoạn mã sang nhiều trait riêng lẻ mà không cần viết test hay kiểm tra lại số lượng query",
    "Đẩy thẳng toàn bộ logic trong controller vào job chạy nền để thu gọn hàm xử lý HTTP trong một lần sửa",
    "Ghi nhận hành vi hiện tại bằng test rồi lần lượt tách validation, policy và từng use case vào service có transaction rõ giúp tránh hồi quy. Chia nhỏ PR và đối chiếu kết quả cùng số query trước sau từng bước giữ nhịp phát hành ổn định."
  ],
  "q18": [
    "Khi sự kiện OrderPaid xảy ra, hệ thống cần đảm bảo trạng thái đơn hợp lệ, đồng thời thực hiện gửi email, cộng điểm và đẩy webhook. Cách phân ranh giới xử lý nào đúng nhất?",
    "Giữ quy tắc đơn hợp lệ trong transaction đồng bộ, đẩy các phản ứng độc lập ra domain event kèm theo dõi lỗi và chống lặp",
    "Đẩy cả bước kiểm tra đơn hợp lệ lẫn gửi email sang domain event bất đồng bộ để rút ngắn thời gian phản hồi",
    "Gọi đồng bộ toàn bộ email và webhook đối tác ngay trong transaction để rollback đơn hàng nếu đối tác chậm phản hồi",
    "Chạy mọi phản ứng qua domain event bất đồng bộ và bỏ qua cơ chế chống xử lý lặp vì hàng đợi luôn chạy đúng một lần",
    "Các quy tắc bắt buộc để đơn hàng hợp lệ phải nằm trong transaction đồng bộ nhằm bảo toàn tính nhất quán dữ liệu. Những phản ứng phụ độc lập như gửi email hay webhook phù hợp phát qua domain event, đồng thời cần giám sát lỗi và chống xử lý trùng lặp khi chạy bất đồng bộ."
  ],
  // s3
  "q19": [
    "Trong Laravel, muốn gắn request ID trước khi định tuyến và đo thời gian xử lý cho tới khi phần phía sau trả về Response thì nên đặt logic ở đâu?",
    "Đặt trong global middleware, gắn ID trước khi gọi $next và đo thời gian quanh lời gọi đó",
    "Đặt trong phương thức register của service provider vì bước này chạy sau khi router đã gọi xong controller",
    "Đặt trong hàm khởi tạo của model chính vì Laravel nạp model trước khi thực thi tệp public/index.php",
    "Đặt trực tiếp trong tệp cấu hình route vì middleware chỉ chạy một chiều trước khi vào controller chứ không chạy ngược ra",
    "Đo quanh $next cho biết thời gian xử lý bên trong middleware. Phép đo bỏ qua bootstrap trước đó và thời gian gửi body cho client. Với streamed response, phần tạo nội dung có thể còn chưa chạy khi middleware nhận Response."
  ],
  "q20": [
    "Trong một Service Provider của Laravel, lập trình viên đăng ký macro cho một dịch vụ do provider khác cung cấp ngay trong phương thức register() khiến ứng dụng báo lỗi chưa tìm thấy binding. Cách khắc phục đúng là gì?",
    "Chỉ khai báo binding vào container trong register() và chuyển phần cấu hình macro sang phương thức boot()",
    "Giữ nguyên trong register() nhưng đặt thuộc tính $defer thành true để Laravel trì hoãn chạy sau các provider khác",
    "Chuyển toàn bộ khai báo binding sang boot() và bỏ trống phương thức register() ở tất cả các service provider",
    "Gọi thủ công phương thức boot() ngay đầu register() để ép hệ thống nạp trước toàn bộ các binding còn thiếu",
    "Phương thức register() chỉ dùng để khai báo binding vào container và chạy qua tất cả provider trước tiên. Phương thức boot() chạy sau khi giai đoạn đăng ký hoàn tất nên phù hợp để cấu hình macro hoặc khởi tạo phụ thuộc các dịch vụ đã được đăng ký."
  ],
  "q21": [
    "Khi chạy Laravel Octane với worker sống lâu, đăng ký dịch vụ lưu ngữ cảnh tenant bằng phương thức container nào để không rò rỉ dữ liệu giữa các request?",
    "Dùng scoped để container tự tạo mới instance theo từng vòng đời request hoặc job",
    "Dùng singleton để tái sử dụng một instance duy nhất cho toàn bộ tiến trình worker",
    "Dùng bindIf để giữ nguyên instance đầu tiên đã khởi tạo cho các request kế tiếp",
    "Dùng instance với đối tượng khởi tạo sẵn trong AppServiceProvider khi boot ứng dụng",
    "Trong worker sống lâu của Octane, singleton và instance tồn tại xuyên suốt vòng đời container nên sẽ giữ lại trạng thái cũ qua nhiều request. Phương thức scoped giữ một bản thể dùng chung trong phạm vi một request hoặc job rồi được làm mới khi kết thúc."
  ],
  "q22": [
    "Trong Laravel, nên phân chia trách nhiệm xác thực, phân quyền và kiểm tra dữ liệu cho endpoint cập nhật bài viết theo tenant như thế nào?",
    "Middleware xác thực, Form Request gọi Policy trong authorize() để xét quyền rồi kiểm tra dữ liệu đầu vào",
    "Policy kiểm tra xác thực phiên đăng nhập, Middleware kiểm tra dữ liệu đầu vào, Form Request truy vấn quyền sở hữu",
    "Form Request thực hiện xác thực token, Policy kiểm tra định dạng trường gửi lên, Middleware kiểm tra tenant của bản ghi",
    "Middleware xác nhận quyền sở hữu bản ghi trong route, Policy kiểm tra dữ liệu JSON, Form Request chỉ trả về mã trạng thái",
    "Middleware lọc các điều kiện HTTP chung trước khi vào controller, còn Form Request xác thực cấu trúc dữ liệu và ủy quyền qua authorize. Policy đảm nhận quy tắc nghiệp vụ trên tài nguyên cụ thể, giúp tách bạch trách nhiệm và dễ kiểm thử tình huống khác tenant."
  ],
  "q23": [
    "Một trang Laravel hiển thị 50 đơn hàng kèm thông tin khách hàng và danh sách mặt hàng nhưng phát sinh 101 truy vấn SQL, cách khắc phục chuẩn là gì?",
    "Dùng Order::with(['customer', 'items'])->paginate(50) để nạp sẵn quan hệ theo lô",
    "Dùng Order::lazy()->take(50) để trì hoãn tải quan hệ cho tới khi render ở view",
    "Dùng Order::all()->loadMissing(['customer', 'items']) rồi cắt mảng lấy 50 phần tử",
    "Dùng DB::disableQueryLog() trước khi gọi paginate(50) để giảm chi phí thực thi truy vấn",
    "Truy vấn gốc lấy 50 đơn rồi kích hoạt lazy loading thêm 2 truy vấn cho mỗi đơn tạo ra lỗi N+1 thành 101 truy vấn. Eager loading bằng with() gom các quan hệ thành vài truy vấn IN theo lô, hoặc dùng withCount() nếu giao diện chỉ cần số lượng."
  ],
  "q24": [
    "Trên một đơn hàng chứa cả mặt hàng hợp lệ lẫn mặt hàng đã hủy, cần vừa lọc các đơn có mặt hàng hợp lệ vừa chỉ nạp đúng các mặt hàng hợp lệ đó bằng Eloquent, chọn cách nào?",
    "Dùng withWhereHas('items', $filter) để vừa lọc đơn cha vừa ràng buộc quan hệ con được nạp",
    "Dùng whereHas('items', $filter)->with('items') để tự động áp dụng điều kiện lọc cho cả dữ liệu con",
    "Dùng with('items', $filter) để loại bỏ luôn những đơn hàng không có mặt hàng nào thỏa điều kiện",
    "Dùng has('items')->withCount('items') để lọc đơn hợp lệ và giới hạn tập mặt hàng trả về",
    "whereHas chỉ lọc bản ghi cha còn with nạp toàn bộ bản ghi con nếu không truyền ràng buộc riêng. Phương thức withWhereHas gộp cả hai bước bằng một closure chung, giúp điều kiện lọc cha và tập con nạp ra đồng nhất."
  ],
  "q25": [
    "Khi xử lý API tạo đơn hàng bằng Model::create() trong Laravel, biện pháp nào ngăn chặn triệt để lỗ hổng mass assignment như tự ý gán owner_id hoặc trạng thái đã thanh toán?",
    "Khai báo $fillable chặt chẽ, truyền $request->validated() và gán owner_id từ Auth::id() ở phía server",
    "Dùng $request->all() trực tiếp nhưng ẩn các cột nhạy cảm trong thuộc tính $hidden của model",
    "Đặt $guarded = [] trong model và chuyển sang dùng API Resource để lọc dữ liệu đầu vào từ client",
    "Chuyển toàn bộ cột nhạy cảm sang kiểu nullable rồi kiểm tra sự tồn tại bằng middleware trước khi lưu",
    "Mass assignment xảy ra khi dữ liệu chưa lọc từ request ghi đè lên các cột nội bộ, còn $hidden hay API Resource chỉ kiểm soát đầu ra. Kết hợp $fillable, validated() và gán các trường sở hữu từ phiên đăng nhập giúp chặn ghi ngoài ý muốn."
  ],
  "q26": [
    "Một job Laravel cần quét toàn bộ đơn hàng đang ở trạng thái pending để chuyển sang expired theo từng lô 500 bản ghi. Vì sao nên chọn chunkById thay vì chunk?",
    "Vì cập nhật cột đang lọc làm thay đổi tập kết quả khiến phân trang theo offset của chunk dễ bỏ sót bản ghi",
    "Vì chunkById tự động mở một transaction bọc toàn bộ các lô nên đảm bảo rollback khi gặp lỗi giữa chừng",
    "Vì chunk tải toàn bộ bảng vào bộ nhớ trước khi cắt lô còn chunkById chỉ giữ một bản ghi tại một thời điểm",
    "Vì chunkById bỏ qua kiểm tra khóa chính và không phát sinh mệnh đề ORDER BY trong câu lệnh SQL",
    "Khi cột nằm trong điều kiện WHERE bị sửa đổi trong lúc duyệt, phân trang bằng OFFSET của chunk sẽ dịch chuyển vị trí và làm sót các dòng kế tiếp. chunkById neo theo giá trị khóa chính tăng dần của lô trước nên không bị trượt dữ liệu."
  ],
  "q27": [
    "Trong Laravel, khi dispatch một job ngay bên trong DB::transaction(), worker đôi lúc báo lỗi không tìm thấy bản ghi vừa tạo. Giải pháp xử lý trực tiếp vấn đề này là gì?",
    "Gắn ->afterCommit() khi dispatch hoặc bật cấu hình after_commit để đợi giao dịch commit xong mới đẩy job",
    "Giảm thời gian chờ retry_after của queue xuống thấp hơn thời gian thực thi transaction của cơ sở dữ liệu",
    "Đặt DB::commit() ở đầu transaction rồi mới tạo bản ghi và gọi dispatchSync() ngay phía sau",
    "Bọc lệnh dispatch() vào khối try-catch riêng biệt để queue tự bỏ qua lỗi thiếu bản ghi ở lần chạy đầu",
    "Worker chạy ở tiến trình khác có thể nhận và xử lý job trước khi transaction kịp commit dữ liệu ra DB. Thiết lập afterCommit trì hoãn việc đẩy job vào hàng đợi tới khi commit thành công, và có thể kết hợp bảng outbox nếu cần chống mất sự kiện khi process sập."
  ],
  "q28": [
    "Một endpoint thanh toán dùng job triển khai ShouldBeUnique để tránh trừ tiền hai lần, tại sao cách này vẫn chưa đủ an toàn trong thực tế?",
    "Khóa chỉ giới hạn việc đưa job trùng vào queue trong thời gian giữ khóa, không bảo đảm giao dịch chỉ được thực hiện một lần",
    "Vì ShouldBeUnique chỉ hoạt động với driver sync tại local và bị bỏ qua hoàn toàn khi chạy worker Redis ở production",
    "Vì cache lock của ShouldBeUnique tự động xóa ngay trước khi job bắt đầu chạy nên hai worker vẫn chạy song song",
    "Vì giao diện ShouldBeUnique chỉ kiểm tra trùng lặp theo tên class job mà bỏ qua các tham số truyền vào constructor",
    "ShouldBeUnique giới hạn dispatch trùng. Worker vẫn có thể chạy lại khi cổng đã thu nhưng phản hồi bị mất. Phải lưu thành công mã lần thu trước khi gọi cổng. Nếu lưu provider_id thất bại, đối soát bằng khóa cũ và kiểm tra thời hạn giữ khóa trước khi retry."
  ],
  "q29": [
    "Một job Laravel trên hàng đợi Redis mất 90 giây để chạy nhưng liên tục bị đẩy lại và chạy lặp song song dù chưa báo lỗi, cần kiểm tra cấu hình nào trước tiên?",
    "Kiểm tra giá trị retry_after trong cấu hình queue Redis xem có đang nhỏ hơn $timeout của job hoặc timeout worker hay không",
    "Kiểm tra xem $tries trên job có đang đặt bằng 1 khiến Redis tự động nhân bản job sang worker dự phòng hay không",
    "Kiểm tra biến APP_DEBUG xem có đang bật true làm worker bỏ qua tín hiệu hoàn tất sau khi xử lý xong hay không",
    "Kiểm tra driver cache mặc định vì Redis queue chỉ giữ trạng thái hoàn tất của job thông qua bảng sessions trong DB",
    "Trên Redis, nếu thời gian chạy job vượt quá retry_after, hàng đợi coi job bị treo và cấp phát lại cho worker khác dù tiến trình cũ vẫn đang chạy. Cần đặt $timeout hiệu lực của job thấp hơn retry_after một khoảng an toàn và theo dõi failed jobs cùng backoff."
  ],
  "q30": [
    "Sau khi cập nhật giá trị biến trong file .env trên server production, ứng dụng Laravel vẫn đọc giá trị cũ dù đã tải lại trang. Nguyên nhân và cách xử lý đúng là gì?",
    "Do config đang được cache nên phải chạy lại config:cache trên môi trường đích và khởi động lại các worker sống lâu",
    "Do Laravel tự động ghi đè biến .env bằng file .env.example mỗi khi phát hiện thay đổi ở môi trường production",
    "Do hàm env() trong controller luôn lưu kết quả vào trình duyệt thông qua HTTP cache header trong 24 giờ",
    "Do Composer autoload cache giữ lại bản sao của file .env nên cần chạy composer dump-autoload để làm mới",
    "Khi cấu hình đã được cache, Laravel không nạp file .env lúc chạy mà đọc thẳng từ file cache, khiến các lệnh env() ngoài thư mục config trả về null hoặc giá trị cũ. Cần tái tạo config cache, đọc cấu hình qua config() và khởi động lại worker hay FPM."
  ],
  "q31": [
    "Ba máy cùng chạy Laravel Scheduler. Cách nào giới hạn mỗi lần kích hoạt ở một máy và tránh chạy chồng khi lượt trước chưa kết thúc?",
    "Kết hợp ->onOneServer() với cache driver dùng chung và ->withoutOverlapping() trên tác vụ đó",
    "Chỉ cần gắn ->runInBackground() để mỗi máy chủ tự điều phối luồng chạy độc lập qua tiến trình OS",
    "Dùng ->onOneServer() kết hợp với file cache cục bộ trên từng máy để giảm độ trễ khóa phân tán",
    "Cài cron job chỉ trỏ vào lệnh schedule:work trên cả ba máy để Laravel tự bầu chọn leader qua database",
    "onOneServer() dùng khóa trên cache tập trung (như Redis) để chỉ một máy giành quyền kích hoạt tác vụ ở mỗi phút, còn withoutOverlapping() chặn chu kỳ mới chạy đè lên chu kỳ trước chưa xong. Tác vụ vẫn cần thiết kế idempotent và có cảnh báo khi trễ lịch."
  ],
  // s4
  "q32": [
    "Trong kiến trúc ORM của CakePHP, trách nhiệm giữa lớp Table và lớp Entity được phân tách như thế nào?",
    "Table quản lý truy vấn, quan hệ và lưu trữ tập bản ghi. Entity đại diện một bản ghi, giữ dữ liệu, lỗi và theo dõi trường đã đổi",
    "Table đại diện cho một dòng dữ liệu đang chỉnh sửa. Entity chịu trách nhiệm mở kết nối SQL và định nghĩa các association",
    "Table chỉ dùng để kiểm tra validation tĩnh. Entity trực tiếp thực thi câu lệnh INSERT và UPDATE xuống cơ sở dữ liệu",
    "Table lưu giữ danh sách dirty fields của phiên làm việc. Entity quản lý các custom finder dùng chung cho toàn bộ bảng",
    "CakePHP tách biệt cấp bảng và cấp dòng: Table khai báo association, finder và thao tác persistence, còn Entity đóng gói trạng thái bản ghi đơn lẻ, thuộc tính ảo và trạng thái dirty. Cần tránh viết truy vấn ngầm bên trong getter của Entity để không gây lỗi N+1."
  ],
  "q33": [
    "Trong một ứng dụng CakePHP, khi cần tái sử dụng logic tính giá đơn hàng cho cả Controller lẫn lệnh chạy trên CLI, nên đặt mã nguồn ở đâu so với Behavior, Component và Helper?",
    "Tách nghiệp vụ dùng chung sang lớp Service độc lập thay vì đặt vào Component, Helper hay Middleware vốn gắn với vòng đời web",
    "Đặt vào Component vì Component hỗ trợ tiêm trực tiếp vào cả giao diện Console Command lẫn Controller",
    "Đặt vào Helper để chia sẻ chung giữa Template, Controller và các tiến trình xử lý nền trên CLI",
    "Đặt vào Middleware của lớp Application để mọi request HTTP và lệnh CLI đều đi qua cùng một bộ lọc",
    "Behavior gắn với Table, Component phục vụ Controller, Helper hỗ trợ View và Middleware bọc luồng HTTP nên đều không phù hợp làm nơi chứa nghiệp vụ dùng cho CLI. Đưa logic cốt lõi vào Service giúp dùng lại sạch sẽ ở cả web lẫn console."
  ],
  "q34": [
    "Khi viết truy vấn CakePHP cần lọc danh sách bài viết chỉ lấy những bài có ít nhất một bình luận đã duyệt, đồng thời giữ câu truy vấn gọn và không bị trùng lặp bản ghi bài viết, nên dùng gì?",
    "Dùng innerJoinWith('Comments', $filter) và distinct trên khóa chính khi chỉ chọn các cột của Articles",
    "Dùng contain('Comments', $filter) vì contain tự động chuyển thành INNER JOIN để loại bỏ bài viết không khớp",
    "Dùng leftJoinWith('Comments', $filter) để loại bỏ mọi bài viết không có bình luận nào thỏa điều kiện",
    "Dùng contain('Comments') kết hợp với select(['Articles.id']) để ORM tự động gộp nhóm kết quả trùng",
    "contain nạp dữ liệu quan hệ nhưng không lọc bản ghi gốc, còn matching tạo INNER JOIN dễ làm nhân bản dòng cha nếu có nhiều con khớp. Khi chỉ cần lọc mà không cần nạp dữ liệu con, innerJoinWith kết hợp distinct (nếu cần) sẽ tránh lặp và dư tải."
  ],
  "q35": [
    "Khi thiết kế quan hệ CakePHP cho tác giả, bài viết và thẻ với bảng nối articles_tags có chọn lọc ít cột khi truy vấn, điều nào cần lưu ý để ORM ghép dữ liệu chính xác?",
    "Khai báo Articles belongsTo Authors, Authors hasMany Articles, Articles belongsToMany Tags và giữ lại các cột khóa trong select()",
    "Khai báo Articles hasOne Authors, Authors belongsToMany Articles và loại bỏ toàn bộ khóa ngoại khỏi select() để giảm dung lượng",
    "Khai báo Tags hasMany Articles trực tiếp không cần bảng nối và chỉ cần đặt unique index trên cột tên thẻ",
    "Khai báo Articles belongsTo Tags rồi dùng patchEntity tự động sinh bảng nối lúc chạy truy vấn tìm kiếm",
    "Quan hệ 1-N dùng belongsTo/hasMany và N-N dùng belongsToMany qua bảng nối đặt unique trên cặp khóa ngoại. Khi giới hạn cột bằng select(), phải giữ lại khóa chính và khóa ngoại để ORM đối chiếu và ghép các entity liên quan."
  ],
  "q36": [
    "Trong CakePHP, tại sao một quy tắc như kiểm tra email duy nhất hoặc khóa ngoại tồn tại nên đặt trong buildRules thay vì chỉ dựa vào validationDefault?",
    "Vì validationDefault chỉ kiểm tra hình dạng dữ liệu đầu vào khi marshal, còn buildRules kiểm tra trạng thái nghiệp vụ trên DB lúc lưu",
    "Vì validationDefault không hỗ trợ chạy ở môi trường production nên chỉ buildRules mới thực sự chặn dữ liệu sai",
    "Vì buildRules tự động khóa toàn bộ bảng trong cơ sở dữ liệu trước khi thực thi truy vấn nên miễn nhiễm với race condition",
    "Vì validationDefault chạy sau khi câu lệnh SQL INSERT đã hoàn tất nên không thể ngăn cản bản ghi lỗi được tạo ra",
    "validationDefault xác thực cấu trúc và kiểu dữ liệu trước khi tạo entity, trong khi Application Rules (isUnique, existsIn) kiểm tra tính nhất quán với dữ liệu hiện có ngay trước bước save. Tuy nhiên vẫn cần ràng buộc UNIQUE/FOREIGN KEY ở DB để chống xung đột đồng thời."
  ],
  "q37": [
    "Sau khi gọi $article = $this->Articles->patchEntity($article, $data) trong CakePHP, điều gì thực sự xảy ra với cơ sở dữ liệu và cần làm gì tiếp theo?",
    "Chưa ghi vào DB. Hàm patchEntity() cập nhật entity trong bộ nhớ. Cần kiểm tra quyền và lỗi trước khi gọi save()",
    "patchEntity tự động mở transaction và lưu ngay bản ghi hợp lệ xuống DB nếu không có ngoại lệ nào được ném ra",
    "patchEntity bỏ qua cấu hình $_accessible mặc định nên chỉ cần gọi thêm refresh() để đồng bộ lại thay đổi vào DB",
    "patchEntity ghi đè trực tiếp các cột trong DB bằng câu lệnh UPDATE nhưng hoãn chạy validation tới khi gọi getErrors()",
    "patchEntity chỉ làm nhiệm vụ marshal dữ liệu vào entity theo whitelist $_accessible và associated kèm chạy validation mặc định. Lập trình viên vẫn phải kiểm tra quyền sở hữu tài nguyên trước khi sửa và gọi save() hoặc saveOrFail() để ghi xuống DB."
  ],
  "q38": [
    "Trong CakePHP, để lưu một đơn hàng cùng danh sách chi tiết đơn hàng sao cho nếu dòng chi tiết cuối cùng lỗi validation thì toàn bộ đơn hàng đều bị hủy, cần làm gì?",
    "Khai báo hasMany, kiểm tra lỗi cả đơn và chi tiết, lưu với associated và atomic trên cùng kết nối",
    "Gọi save() cho đơn hàng trước rồi dùng vòng lặp foreach gọi updateAll() cho từng dòng chi tiết bên ngoài transaction",
    "Truyền validate => false vào patchEntity để bỏ qua lỗi ở dòng chi tiết cuối cùng rồi tự xóa đơn hàng bằng tay nếu cần",
    "Bọc nhiều lời gọi save() trên các kết nối cơ sở dữ liệu khác nhau mà không cần ném ngoại lệ hay kiểm tra giá trị trả về",
    "Khi cấu hình associated hợp lệ trong lời gọi save(), CakePHP tự động thực thi toàn bộ trong một transaction trên cùng kết nối và hủy bỏ tất cả nếu một entity con thất bại. Với các thao tác độc lập, dùng connection->transactional() và ném ngoại lệ hoặc trả về false khi lỗi."
  ],
  "q39": [
    "Tại sao đội ngũ CakePHP thường ưu tiên viết custom finder như find('published') thay vì gắn bộ lọc vào callback beforeFind của Table cho các điều kiện nghiệp vụ thông thường?",
    "Vì custom finder thể hiện rõ ý định tại nơi gọi, còn beforeFind âm thầm áp điều kiện cho mọi truy vấn kể cả báo cáo và kiểm tra nội bộ",
    "Vì beforeFind chỉ hoạt động trên câu lệnh DELETE và bị CakePHP bỏ qua hoàn toàn đối với truy vấn SELECT",
    "Vì custom finder chạy trực tiếp ở tầng view template nên không cần đi qua lớp Table khi lấy dữ liệu hiển thị",
    "Vì beforeFind không thể nhận tham số từ bên ngoài còn custom finder luôn tự động cô lập dữ liệu theo từng tenant",
    "beforeFind can thiệp ngầm vào mọi câu truy vấn của Table, dễ gây sai lệch số liệu ở các màn hình thống kê, cron hoặc quan hệ phụ thuộc. Custom finder giúp bộ lọc tường minh và dễ tái sử dụng, dù với multi-tenant vẫn cần kiểm soát mọi đường đọc."
  ],
  "q40": [
    "Khi chạy $this->Users->updateAll(['status' => 'inactive'], ['last_login <' => $cutoff]) trong CakePHP, hệ quả nào dễ gây lỗi âm thầm nhất nếu không để ý?",
    "Các callback từng dòng như beforeSave và afterSave không chạy nên timestamp, audit log và xóa cache theo entity bị bỏ qua",
    "Lệnh updateAll tự động khởi tạo từng entity trong bộ nhớ để chạy validationDefault trước khi tạo câu lệnh UPDATE hàng loạt",
    "Lệnh updateAll chỉ cập nhật được tối đa 100 bản ghi đầu tiên thỏa điều kiện và âm thầm bỏ qua phần còn lại",
    "Lệnh updateAll tự động cập nhật luôn các bảng liên kết qua quan hệ hasMany mà không cần chỉ định điều kiện join",
    "updateAll phát sinh một câu lệnh UPDATE SQL trực tiếp nên không nạp entity và không kích hoạt các sự kiện beforeSave, afterSave hay Behavior như Timestamp. Nếu cần chạy quy tắc nghiệp vụ hoặc cập nhật audit theo từng bản ghi, phải xử lý theo lô qua save()."
  ],
  "q41": [
    "Khi xử lý API xem chi tiết và danh sách hóa đơn đa tổ chức, Authentication và Authorization nên phối hợp thế nào?",
    "Xác thực danh tính trước, sau đó kiểm tra policy theo tài nguyên và lọc query danh sách theo phạm vi được phép",
    "Kiểm tra policy phân quyền trên tài nguyên trước, nếu hợp lệ mới giải mã token để xác định danh tính",
    "Xác thực danh tính ở middleware, rồi tải toàn bộ hóa đơn từ database lên ứng dụng để lọc theo policy",
    "Chỉ cần xác thực token hợp lệ ở tầng gateway và tin tưởng hoàn toàn org_id do client gửi trong query string",
    "Authentication xác định danh tính người gọi trước khi Authorization kiểm tra policy trên từng tài nguyên cụ thể. Với danh sách, giới hạn phạm vi ngay trong truy vấn database giúp tránh rò rỉ dữ liệu và đảm bảo kiểm thử đủ cho khách, chủ sở hữu lẫn tổ chức khác."
  ],
  "q42": [
    "Trước khi nâng cấp một hệ thống CakePHP 3 đang chạy ổn định lên CakePHP 5, bước khởi đầu nào an toàn nhất?",
    "Kiểm kê PHP và plugin, viết integration test cho luồng chính rồi nâng từng major theo migration guide",
    "Đổi trực tiếp ràng buộc composer lên CakePHP 5, chạy update và sửa lỗi cú pháp phát sinh trong controller",
    "Nâng thẳng từ CakePHP 3 lên 5 để xử lý breaking changes một lần, bỏ qua trung gian CakePHP 4",
    "Giữ nguyên các lời gọi deprecated và nâng cấp phiên bản PHP trước rồi mới chạy kiểm thử thủ công",
    "Đi qua từng phiên bản major kết hợp xử lý cảnh báo deprecated giúp thu hẹp phạm vi thay đổi phá vỡ tương thích ở ORM, finder và middleware xác thực. Việc kiểm kê plugin cùng integration test cho route, form và CLI đảm bảo phát hiện hồi quy sớm."
  ],
  // s5
  "q43": [
    "Truy vấn lấy 20 đơn mới nhất có WHERE user_id = ? AND status = ? ORDER BY created_at DESC, id DESC LIMIT 20 nên đánh composite index nào?",
    "Index (user_id, status, created_at, id) để lọc bằng hai cột đầu và tận dụng thứ tự hai cột sau",
    "Index (created_at, id, user_id, status) để ưu tiên sắp xếp giảm dần trước khi lọc điều kiện bằng",
    "Index (user_id, created_at, status, id) để giữ các bản ghi cùng khách hàng liên tiếp theo thời gian",
    "Hai index đơn lẻ riêng biệt trên (user_id) và (status) kết hợp với index (created_at, id)",
    "Trong B-tree composite index, đặt các cột so sánh bằng ở đầu giúp khoanh vùng một dải liên tục mà hai cột sau đã được sắp sẵn theo (created_at, id). Nhờ đó engine đọc đúng 20 dòng cuối dải mà không cần bước sắp xếp bổ sung."
  ],
  "q44": [
    "Khi dùng EXPLAIN ANALYZE để chẩn đoán một truy vấn báo cáo chạy chậm, dấu hiệu nào chỉ ra nút thắt cần tối ưu nhất?",
    "Bước có số dòng thực đọc lớn hơn nhiều so với số dòng trả ra, ước tính sai lệch hoặc loops cao",
    "Bước có chi phí ước tính trên EXPLAIN cao nhất dù thời gian chạy thực tế và giá trị loops rất nhỏ",
    "Mọi bước quét tuần tự trên bảng danh mục chỉ vài chục dòng thay vì ép sử dụng Index Scan",
    "Bước có giá trị startup cost lớn hơn 0 dù số dòng đọc thực tế khớp hoàn toàn với ước tính",
    "EXPLAIN ANALYZE thực thi truy vấn thật nên phơi bày độ lệch giữa số dòng ước tính và thực tế, số vòng lặp và nơi đọc nhiều nhưng lọc bỏ gần hết. Vì chạy thật, nên thử nghiệm trên dữ liệu đại diện ở môi trường an toàn."
  ],
  "q45": [
    "Bảng orders đã có index trên created_at nhưng truy vấn WHERE DATE(created_at) = '2026-10-01' vẫn quét toàn bảng, cách sửa hiệu quả nhất là gì?",
    "Đổi điều kiện sang khoảng nửa mở created_at >= '2026-10-01' AND created_at < '2026-10-02' để giữ nguyên cột",
    "Tạo thêm một index B-tree thông thường nữa trên cột created_at với thứ tự sắp xếp giảm dần",
    "Dùng gợi ý FORCE INDEX(idx_created_at) trong khi vẫn giữ nguyên hàm DATE(created_at) ở mệnh đề WHERE",
    "Chuyển cột created_at sang kiểu VARCHAR để so sánh chuỗi bằng toán tử LIKE theo tiền tố ngày",
    "DATE(created_at) thường cản range scan trên index của cột gốc. MySQL vẫn có thể quét index nếu index chứa đủ cột cần đọc. Khoảng nửa mở cho phép tìm theo hai biên và bao phủ cả phần giây lẻ. Dùng EXPLAIN để kiểm tra kế hoạch thực tế."
  ],
  "q46": [
    "Khi LEFT JOIN bảng users với bảng orders để đếm số đơn hợp lệ của mọi user, viết WHERE orders.status = 'paid' gây ra hệ quả gì?",
    "Mất các user chưa có đơn hoặc không có đơn 'paid' vì mệnh đề WHERE loại bỏ dòng có cột phía phải NULL",
    "Giữ lại được mọi user nhưng COUNT(orders.id) luôn trả về 1 thay vì 0 với user chưa có đơn",
    "Câu truy vấn tự động biến thành CROSS JOIN làm mỗi user nhân bản với toàn bộ các đơn 'paid'",
    "Database báo lỗi cú pháp vì cột của bảng bên phải trong LEFT JOIN không được đặt ở mệnh đề WHERE",
    "LEFT JOIN điền NULL vào các cột bên phải khi không có dòng khớp, nhưng điều kiện WHERE được áp dụng sau bước join nên sẽ loại bỏ toàn bộ dòng NULL đó. Đưa điều kiện lọc bảng con vào mệnh đề ON và dùng COUNT(orders.id) sẽ giữ đủ user và trả về 0."
  ],
  "q47": [
    "API danh sách nhật ký 20 triệu dòng bị chậm rõ rệt khi người dùng lật tới trang 10000 bằng OFFSET, giải pháp nào xử lý triệt để nhất?",
    "Chuyển sang keyset pagination theo cặp (created_at, id) có index và lọc nhỏ hơn mốc cuối trang trước",
    "Tăng kích thước mỗi trang lên thật lớn để người dùng giảm số lần gửi yêu cầu nhảy đến trang sâu",
    "Dùng OFFSET kết hợp thêm ORDER BY RAND() để phân tán tải đọc dữ liệu qua nhiều vùng nhớ đệm",
    "Lưu toàn bộ 20 triệu bản ghi vào một khóa cache duy nhất rồi cắt mảng ở tầng ứng dụng theo số trang",
    "OFFSET lớn buộc database phải duyệt và bỏ qua toàn bộ các dòng đứng trước nên chi phí tăng theo độ sâu trang. Dùng cursor theo cặp (created_at, id) có index giúp truy cập thẳng sau mốc cuối, chấp nhận đánh đổi khả năng nhảy trang tùy ý."
  ],
  "q48": [
    "Trong MySQL InnoDB, giữa hai câu SELECT thông thường (non-locking) trong cùng một transaction, một phiên khác commit bản cập nhật dữ liệu. Kết quả khác nhau thế nào giữa READ COMMITTED và REPEATABLE READ?",
    "Ở READ COMMITTED câu SELECT sau thấy dữ liệu mới đã commit, còn REPEATABLE READ đọc theo snapshot từ lần đọc đầu",
    "Ở cả hai mức cô lập, câu SELECT thứ hai đều bị chặn chờ cho đến khi mọi phiên ghi khác kết thúc",
    "Ở REPEATABLE READ câu SELECT thứ hai thấy ngay dữ liệu chưa commit của phiên kia nếu có thay đổi",
    "Ở READ COMMITTED mọi câu SELECT đều tái sử dụng snapshot tạo ra từ thời điểm bắt đầu câu BEGIN",
    "Với consistent non-locking read trong InnoDB, READ COMMITTED tạo snapshot mới cho từng câu lệnh nên thấy ngay thay đổi đã commit từ phiên khác. REPEATABLE READ giữ nguyên snapshot từ lần đọc nhất quán đầu tiên trong transaction."
  ],
  "q49": [
    "Hai khách bấm mua sản phẩm chỉ còn tồn kho bằng 1 tại cùng một mili-giây. Cách cập nhật kho nào tránh âm kho đơn giản và an toàn trong một transaction?",
    "Chạy UPDATE products SET stock = stock - 1 WHERE id = ? AND stock > 0 và kiểm tra affected rows bằng 1",
    "Chạy SELECT stock trước ở tầng ứng dụng, nếu lớn hơn 0 mới gọi UPDATE trừ 1 theo id sản phẩm",
    "Đọc tồn kho lên cache Redis trước rồi cập nhật đè giá trị stock mới tính được xuống bảng products",
    "Giảm stock xuống giá trị âm trước để đơn hàng hoàn tất rồi chạy job định kỳ hủy các đơn vượt tồn",
    "Câu lệnh UPDATE kèm điều kiện stock > 0 thực hiện kiểm tra và trừ kho nguyên tử dưới row lock của database nên chỉ một giao dịch làm thay đổi đúng một dòng. Giao dịch còn lại nhận số dòng thay đổi bằng 0 và rollback toàn bộ luồng tạo đơn."
  ],
  "q50": [
    "Khi thiết kế luồng duyệt hồ sơ ít trùng lặp người sửa nhưng có bước gọi API bên ngoài khá lâu, chiến lược khóa nào phù hợp nhất?",
    "Dùng optimistic locking bằng cột version trong câu UPDATE và báo xung đột khi số dòng cập nhật bằng 0",
    "Mở transaction và dùng SELECT FOR UPDATE giữ khóa dòng trong suốt quá trình chờ API bên ngoài phản hồi",
    "Khóa toàn bộ bảng hồ sơ ở mức table lock trước khi render màn hình chỉnh sửa cho nhân viên",
    "Bỏ qua hoàn toàn cơ chế khóa và chỉ dùng câu UPDATE ghi đè theo giá trị mới nhất vừa gửi lên",
    "Optimistic locking kiểm tra và tăng cột version ngay trong câu UPDATE mà không giữ khóa database trong lúc chờ tác vụ mạng, rất hợp khi tranh chấp thấp. Ngược lại, SELECT FOR UPDATE chỉ nên giữ trong transaction ngắn khi tranh chấp cao."
  ],
  "q51": [
    "Hệ thống chuyển tiền thường xuyên bị deadlock khi giao dịch A khóa ví 1 rồi ví 2 trong khi giao dịch B khóa ngược lại, giải pháp căn bản nhất là gì?",
    "Chuẩn hóa thứ tự khóa tài nguyên theo ID tăng dần, giữ transaction ngắn và retry có giới hạn kèm jitter",
    "Tăng thời gian chờ lock_wait_timeout lên thật cao để cả hai giao dịch đều kiên nhẫn đợi nhau hoàn tất",
    "Đặt toàn bộ lệnh gửi email và gọi webhook bên ngoài vào giữa hai câu UPDATE trong cùng transaction",
    "Gỡ bỏ toàn bộ index phụ trên bảng ví để giảm số lượng bản ghi bị khóa trong quá trình chạy",
    "Truy cập tài nguyên theo một thứ tự nhất quán triệt tiêu vòng chờ chéo gây deadlock, đồng thời rút ngắn transaction và tách tác dụng phụ ra ngoài. Khi deadlock vẫn xảy ra do tranh chấp khác, retry toàn giao dịch có giới hạn kèm jitter giúp hệ thống tự phục hồi."
  ],
  "q52": [
    "Sau khi POST tạo đơn trả về 201 thành công, trình duyệt redirect ngay sang trang chi tiết và bị 404 dù DB đã ghi nhận. Nguyên nhân phổ biến nhất ở kiến trúc đọc-ghi tách biệt là gì?",
    "Request GET tiếp theo đọc từ replica đang bị replication lag nên chưa thấy dòng vừa ghi trên primary",
    "Cơ chế sticky của kết nối chỉ áp dụng cho câu lệnh UPDATE nên lệnh INSERT vẫn không được ghi xuống primary",
    "Database primary chưa lưu dữ liệu xuống đĩa sau khi trả mã 201 vì transaction vẫn đang chờ commit ngầm",
    "Mã trạng thái 201 chỉ báo hiệu hàng đợi đã nhận yêu cầu chứ controller chưa thực thi ghi vào database",
    "Kết nối sticky trong một request POST không tự động áp dụng sang request GET tiếp theo nên luồng đọc thường rơi vào read replica bị trễ. Với thao tác cần thấy ngay dữ liệu vừa ghi, cần định tuyến đọc từ primary."
  ],
  "q53": [
    "Trong mô hình sản phẩm và dòng đơn hàng (order_items), tại sao vẫn cần lưu dư cột unit_price trên order_items dù đã có khóa ngoại trỏ về bảng products?",
    "Để đóng băng mức giá lịch sử tại thời điểm mua khi giá sản phẩm gốc thay đổi về sau",
    "Để đạt chuẩn hóa dữ liệu mức 3NF và không bao giờ cần lưu trữ thông tin giá ở bảng products",
    "Vì database quan hệ không cho phép dùng khóa ngoại để JOIN lấy giá trực tiếp từ bảng products",
    "Để hệ thống tự động cập nhật lại giá trị các hóa đơn cũ mỗi khi quản trị viên sửa giá sản phẩm",
    "Dữ liệu gốc cần chuẩn hóa để tránh cập nhật lệch, nhưng bản ghi giao dịch cần lưu dư giá tại thời điểm mua nhằm bảo toàn lịch sử tài chính. Các dữ liệu tổng hợp lưu dư khác cũng cần xác định rõ độ trễ chấp nhận được và cách dựng lại."
  ],
  "q54": [
    "Một đơn hàng có 2 mặt hàng và 3 lần thanh toán. Khi JOIN trực tiếp orders với order_items và payments rồi SUM(payments.amount) thì tổng bị gấp đôi. Cách sửa nào chính xác?",
    "Tổng hợp (SUM) riêng từng bảng con theo order_id bằng subquery hoặc CTE rồi mới JOIN với orders",
    "Thay bằng SUM(DISTINCT payments.amount) để loại bỏ các dòng thanh toán bị lặp do phép JOIN sinh ra",
    "Đổi từ INNER JOIN sang LEFT JOIN giữa ba bảng để giữ nguyên số lượng dòng gốc của bảng orders",
    "Chia kết quả SUM(payments.amount) cho 2 ở câu SELECT vì trung bình mỗi đơn có hai mặt hàng",
    "JOIN trực tiếp hai quan hệ một-nhiều độc lập trên cùng bảng cha làm nhân số dòng theo tích Đề-các, khiến tổng bị cộng trùng. Dùng SUM(DISTINCT) dễ xóa nhầm hai khoản thanh toán hợp lệ có giá trị bằng nhau, nên cần tổng hợp từng bảng con theo order_id trước."
  ],
  // s6
  "q55": [
    "Trong thiết kế REST API, phát biểu nào mô tả đúng tính idempotent giữa PUT, PATCH và POST khi client tự động retry do mất mạng?",
    "PUT thay thế trạng thái đích nên idempotent, PATCH tùy phép cập nhật, còn POST cần cơ chế chống trùng",
    "Cả PUT, PATCH và POST đều mặc định idempotent ở tầng HTTP nên ứng dụng không cần kiểm tra lặp",
    "PATCH luôn idempotent trong mọi tình huống kể cả khi payload mô tả thao tác cộng thêm 100 vào số dư",
    "POST tạo đơn tự động idempotent nếu client đặt thêm mã UUID ngẫu nhiên mới cho mỗi lần retry",
    "PUT thay thế toàn bộ trạng thái tài nguyên đích nên lặp lại nhiều lần vẫn cho cùng kết quả, trong khi PATCH tùy thuộc phép sửa là gán tuyệt đối hay tăng giảm tương đối. POST tạo tài nguyên không idempotent sẵn nên cần cơ chế chống trùng riêng khi retry."
  ],
  "q56": [
    "Khi thiết kế Idempotency-Key cho API tạo đơn hàng, chuyện gì cần xảy ra nếu client gửi lại đúng key cũ nhưng thay đổi số tiền trong payload?",
    "Server phát hiện hash payload không khớp với bản đã lưu và trả về lỗi xung đột thay vì tạo đơn mới",
    "Server cập nhật lại đơn hàng đã tạo trước đó theo số tiền mới và trả về mã thành công 200",
    "Server tạo một đơn hàng mới hoàn toàn và ghi đè kết quả mới vào bản ghi Idempotency-Key cũ",
    "Server bỏ qua kiểm tra payload và trả thẳng kết quả của đơn hàng cũ để đảm bảo không tạo trùng",
    "Khóa unique theo tenant, người gọi, thao tác và key cần lưu kèm hash của payload để xác minh yêu cầu retry là giống hệt nhau. Nếu key trùng nhưng payload thay đổi, trả về lỗi xung đột giúp ngăn sai lệch dữ liệu do tái sử dụng nhầm key."
  ],
  "q57": [
    "Người dùng đã đăng nhập hợp lệ nhưng gọi API hủy một đơn hàng đang ở trạng thái đã giao hoàn tất (không được phép hủy ở trạng thái này). HTTP status code nào phù hợp nhất?",
    "409 Conflict để báo xung đột với trạng thái hiện tại của tài nguyên, kèm mã lỗi nội bộ và request ID",
    "401 Unauthorized vì người dùng không được phép thực hiện thao tác hủy trên đơn hàng đã giao",
    "429 Too Many Requests để chặn người dùng bấm gửi lệnh hủy trên một đơn hàng đã hoàn tất",
    "404 Not Found trong mọi trường hợp để ẩn việc đơn hàng này đã chuyển sang trạng thái hoàn tất",
    "401 dành cho lỗi xác thực, 403 cho thiếu quyền và 429 cho vượt hạn mức. Còn khi yêu cầu mâu thuẫn với trạng thái vòng đời hiện tại của tài nguyên thì 409 Conflict phản ánh đúng bản chất nhất."
  ],
  "q58": [
    "Khi xây dựng một ứng dụng SPA chạy cùng miền gốc (first-party) với backend Laravel, cơ chế xác thực nào an toàn và gọn nhất?",
    "Dùng session cookie qua Sanctum kết hợp bảo vệ CSRF thay vì lưu bearer token dài hạn trên trình duyệt",
    "Dùng luồng OAuth2 với màn hình cấp quyền bên thứ ba cho mỗi lần người dùng nội bộ đăng nhập",
    "Cấp Personal Access Token không giới hạn thời gian và lưu thẳng vào localStorage để gửi mọi request",
    "Tắt bảo vệ CSRF trên toàn bộ API vì trình duyệt khi gọi fetch với JSON không thể bị giả mạo",
    "SPA cùng miền gốc tận dụng session cookie qua Sanctum kết hợp bảo vệ CSRF để tránh lộ token trước XSS, đồng thời gọn nhẹ hơn các luồng ủy quyền phức tạp. OAuth2 và OIDC phù hợp hơn cho ủy quyền bên thứ ba hoặc đăng nhập liên kết."
  ],
  "q59": [
    "Khi người dùng bấm đăng xuất khỏi tất cả thiết bị trên hệ thống dùng JWT, vì sao chỉ xóa token ở phía trình duyệt là chưa đủ?",
    "Nếu API chỉ kiểm tra chữ ký và hạn dùng, access token cũ vẫn có thể dùng đến khi hết hạn",
    "Thuật toán ký JWT cho phép client tự động gia hạn trường exp sau khi đã xóa token khỏi localStorage",
    "JWT chỉ kiểm tra chữ ký lúc đăng nhập lần đầu nên các request sau vẫn đi qua bình thường dù hết hạn",
    "Thông tin issuer và audience trong JWT tự động giữ phiên sống ở server cho đến khi khởi động lại ứng dụng",
    "JWT xác thực không trạng thái nên token đã cấp vẫn dùng được cho đến lúc hết hạn nếu bị sao lưu trước khi người dùng thoát. Hệ thống cần access token ngắn hạn, thu hồi hoặc xoay refresh token và có cơ chế chặn token khi cần vô hiệu hóa ngay."
  ],
  "q60": [
    "Một backend bật CORS chỉ cho phép origin của frontend chính thức và dùng cookie phiên để xác thực. Vì sao hệ thống vẫn có thể bị tấn công CSRF?",
    "Trình duyệt vẫn có thể gửi yêu cầu đơn giản kèm cookie nếu chính sách cookie cho phép, dù mã phía gửi không đọc được phản hồi",
    "Vì trình duyệt chỉ kiểm tra header CORS đối với phương thức GET và bỏ qua hoàn toàn phương thức POST",
    "Vì mọi header CORS đều bị vô hiệu hóa khi kết nối sử dụng giao thức HTTPS có chứng chỉ hợp lệ",
    "Vì cấu hình SameSite=Strict tự động tắt cơ chế kiểm tra origin của CORS trên máy chủ API",
    "CORS kiểm soát quyền cho phép script khác origin đọc nội dung phản hồi chứ không ngăn được các yêu cầu đơn giản hoặc form tự động đính kèm cookie phiên gửi tới server. Với cookie tự gửi, cần bảo vệ thao tác thay đổi trạng thái bằng CSRF token, SameSite và kiểm tra origin."
  ],
  "q61": [
    "Endpoint danh sách sản phẩm nhận tham số sắp xếp từ URL và hiển thị mô tả do người dùng nhập trong template Vue. Cách phòng chống SQL injection và stored XSS đúng là gì?",
    "Bind tham số cho giá trị lọc, dùng allowlist cho tên cột sắp xếp, encode theo ngữ cảnh và không dùng v-html với HTML chưa làm sạch",
    "Dùng prepared statement cho cả tên cột sắp xếp, kết hợp Content Security Policy để thay thế bước làm sạch HTML trước v-html",
    "Chạy hàm strip_tags ở tầng controller khi nhận request đầu vào, rồi nối chuỗi trực tiếp tên cột đã escape bằng dấu nháy",
    "Lọc bỏ từ khóa SELECT và thẻ script bằng regex trước khi lưu vào database, đồng thời mã hóa Base64 toàn bộ chuỗi đầu ra",
    "Prepared statement chỉ bind giá trị chứ không bind được định danh cột hay hướng sắp xếp nên cần allowlist. Encode theo ngữ cảnh xuất hoặc làm sạch HTML giúp chặn XSS ngay cả với dữ liệu cũ đã lưu trong cơ sở dữ liệu, còn CSP chỉ đóng vai trò lớp phòng thủ bổ sung."
  ],
  "q62": [
    "Một hệ thống SaaS đa tenant dùng chung cơ sở dữ liệu phát hiện người dùng có thể tải hóa đơn của công ty khác khi đổi mã đơn trên URL xuất PDF. Cách chặn triệt để lỗ hổng này là gì?",
    "Lọc truy vấn theo tenant lấy từ danh tính đã xác thực và kiểm tra policy ở mọi endpoint, tác vụ export, file và job nền",
    "Ẩn mã đơn tăng dần bằng UUID ngẫu nhiên trên API và truyền tenant_id từ header do client gửi lên để lọc truy vấn",
    "Chỉ áp dụng middleware kiểm tra tenant ở các route giao diện web chính vì tác vụ export và job nền chạy nội bộ",
    "Chặn truy cập chéo ở lớp frontend router dựa trên vai trò hiện tại và mã hóa tham số ID đơn hàng trên thanh địa chỉ",
    "Giới hạn truy vấn theo tenant từ phiên xác thực kết hợp policy từng thao tác đảm bảo người dùng không thể truy cập bản ghi ngoài phạm vi dù biết ID hợp lệ. Việc áp dụng đồng bộ cho cả export, file đính kèm và job nền ngăn rò rỉ dữ liệu qua các luồng phụ ngoài API chính."
  ],
  "q63": [
    "Cổng thanh toán gửi webhook báo giao dịch thành công nhưng đôi lúc gửi lặp hoặc giao chậm khiến trạng thái đơn hàng bị cập nhật sai. Cách xử lý endpoint webhook an toàn nhất là gì?",
    "Xác minh chữ ký trên raw body, lưu sự kiện theo khóa duy nhất trước khi xác nhận rồi đối soát trạng thái",
    "Parse JSON body thành object rồi tuần tự hóa lại để kiểm tra chữ ký, sau đó xử lý xong logic đơn hàng mới trả mã 200 và lưu log",
    "Kiểm tra địa chỉ IP nguồn nằm trong dải của cổng thanh toán và lưu event ID vào bộ nhớ tạm trên từng tiến trình ứng dụng",
    "Dùng hàng đợi bất đồng bộ để nhận mọi request webhook trước, bỏ qua bước kiểm tra timestamp và chỉ cập nhật theo thứ tự nhận được",
    "Xác minh theo giao thức của cổng, kể cả timestamp nếu có. Với Eloquent, observer có thể hủy tạo bản ghi. Chỉ trả 2xx sau khi chắc chắn sự kiện đã được lưu hoặc đã tồn tại. Worker cần kiểm tra trạng thái nghiệp vụ vì các sự kiện có thể đến sai thứ tự."
  ],
  "q64": [
    "Ứng dụng cho phép người dùng tải lên hồ sơ CCCD riêng tư lên object storage và chỉ chủ hồ sơ hoặc nhân viên duyệt mới được xem. Thiết kế luồng upload và tải xuống nào an toàn?",
    "Kiểm tra kích thước và nội dung file, lưu bằng key ngẫu nhiên ở vùng cách ly chờ quét, xác thực quyền rồi mới cấp signed URL ngắn hạn",
    "Đổi phần mở rộng theo tên file gốc, lưu vào bucket công khai với đường dẫn khó đoán và ghi lại URL tải xuống để phục vụ kiểm toán",
    "Kiểm tra header Content-Type từ trình duyệt, lưu trực tiếp vào thư mục public của web server và cấp URL ký có hạn dùng một tuần",
    "Cho phép upload trực tiếp bằng tên file người dùng gửi lên, nén file trên server để bỏ qua bước quét mã độc và dùng chung URL ký cho cả nhóm",
    "Kiểm tra nội dung thực tế, tạo object key riêng và cách ly chờ quét giúp ngăn mã độc hoặc ghi đè file qua tên gốc. Khi đọc file riêng tư, hệ thống phải kiểm tra quyền trước khi sinh URL ký ngắn hạn và không ghi URL này vào log để tránh lộ quyền truy cập."
  ],
  "q65": [
    "API trả thông tin đơn hàng cần tách trường địa chỉ thành nhiều phần nhưng vẫn còn nhiều thiết bị mobile phiên bản cũ đang hoạt động ngoài thực tế. Nên triển khai thay đổi này thế nào?",
    "Thêm trường mới giữ nguyên trường cũ và kiểm thử hợp đồng. Nếu buộc đổi kiểu thì chạy song song phiên bản và đo lưu lượng trước khi tắt",
    "Đổi trực tiếp kiểu dữ liệu của trường địa chỉ sang object trên endpoint hiện tại và buộc người dùng cập nhật ứng dụng ngay từ màn hình khởi động",
    "Xóa trường cũ ngay khi phát hành bản cập nhật mới lên store vì các thiết bị di động sẽ tự động đồng bộ lại phiên bản ứng dụng trong vài giờ",
    "Giữ tên trường cũ nhưng đổi đơn vị và cấu trúc giá trị bên trong, đồng thời chỉ kiểm thử trên phiên bản mobile mới nhất trước khi triển khai",
    "Việc bổ sung trường mới mà giữ nguyên tên và ý nghĩa trường cũ giúp client cũ không bị lỗi phân tích dữ liệu. Khi bắt buộc phải thay đổi cấu trúc không tương thích, chạy song song hai phiên bản API và đo lưu lượng còn lại cho phép lên lịch ngừng hỗ trợ an toàn."
  ],
  // s7
  "q66": [
    "Trên trình duyệt, một hàm xử lý sự kiện click chạy vòng lặp tính toán 800ms trên main thread và đồng thời gọi nhiều Promise.then cùng setTimeout 0ms. Giao diện sẽ phản hồi như thế nào?",
    "Toàn bộ mã đồng bộ và microtask chạy xong trước khi trình duyệt render khung hình hoặc chạy setTimeout, nên UI bị đơ suốt lúc tính toán",
    "Trình duyệt tự động tạm dừng vòng lặp sau mỗi 16ms để cập nhật giao diện rồi mới chạy tiếp các callback trong hàng đợi microtask",
    "Các callback trong setTimeout 0ms được ưu tiên chạy xen kẽ giữa những lần Promise.then hoàn thành để tránh nghẽn luồng giao diện",
    "Nhờ Promise.then chạy bất đồng bộ trên luồng riêng nên vòng lặp đồng bộ không làm chậm thao tác cuộn trang hay vẽ lại giao diện",
    "JavaScript trên main thread thực thi đơn luồng nên mã đồng bộ chạy trọn vẹn rồi hàng đợi microtask được rút cạn trước khi sang timer hoặc chu kỳ render kế tiếp. Do đó tác vụ CPU dài sẽ chặn vẽ giao diện và cần được chia nhỏ hoặc đẩy sang Web Worker."
  ],
  "q67": [
    "Trang dashboard tổng hợp 6 widget dữ liệu độc lập qua API, yêu cầu hiển thị được các ô thành công dù có ô lỗi và không làm quá tải trình duyệt khi gọi hàng loạt. Nên dùng cơ chế nào?",
    "Dùng Promise.allSettled để chờ đủ kết quả thành công hoặc lỗi của từng ô, kết hợp giới hạn số request chạy đồng thời nếu danh sách lớn",
    "Dùng Promise.all vì ngay khi một widget lỗi nó sẽ tự động hủy toàn bộ request mạng đang chạy của các widget còn lại trên trang",
    "Dùng Promise.race để lấy dữ liệu của ô phản hồi nhanh nhất rồi mặc định hủy kết quả của các widget chậm hơn trên dashboard",
    "Dùng Promise.allSettled thay thế hoàn toàn nhu cầu giới hạn đồng thời vì phương thức này tự xếp hàng thực thi tuần tự từng request",
    "Promise.all reject ngay khi có một promise thất bại dù các tác vụ khác vẫn tiếp tục chạy ngầm, nên không giữ được dữ liệu phần còn lại cho dashboard. Promise.allSettled thu thập trạng thái từng phần tử nhưng vẫn cần giới hạn đồng thời khi số request lớn."
  ],
  "q68": [
    "Ứng dụng TypeScript ép kiểu trực tiếp response.json() thành interface User và lưu ba cờ isLoading, data, error rời rạc trong state. Thiết kế nào giúp tránh lỗi runtime và mâu thuẫn state?",
    "Nhận dữ liệu ngoài ở kiểu unknown rồi xác thực schema tại biên API, đồng thời dùng discriminated union cho trạng thái loading, success và error",
    "Khai báo kiểu trả về của hàm fetch là Promise chứa User với strict mode bật để trình biên dịch tự sinh mã kiểm tra cấu trúc JSON lúc chạy",
    "Dùng kiểu any cho response từ mạng rồi gắn dấu chấm than khẳng định khác null tại component để TypeScript bỏ qua cảnh báo thiếu trường",
    "Giữ nguyên interface User kèm toàn bộ thuộc tính tùy chọn để không lỗi biên dịch khi dữ liệu thiếu và giữ ba biến boolean tách biệt",
    "Kiểu TypeScript bị xóa hoàn toàn khi biên dịch sang JavaScript nên không kiểm tra được dữ liệu thực tế từ mạng gửi về. Đọc dữ liệu ở dạng unknown để xác thực schema tại ranh giới kết hợp discriminated union sẽ loại bỏ các tổ hợp trạng thái mâu thuẫn."
  ],
  "q69": [
    "Trong Vue 3 Composition API, một lập trình viên destructure thuộc tính count từ object tạo bởi reactive và nhận thấy UI lẫn watch không cập nhật khi count thay đổi. Nguyên nhân và cách sửa đúng là gì?",
    "Destructure thuộc tính primitive tách giá trị thô khỏi proxy làm mất reactivity. Cần dùng toRefs khi destructure hoặc truyền getter vào watch",
    "Hàm reactive chỉ tạo phản ứng cho thuộc tính cấp một của object khi khởi tạo, nên phải chuyển toàn bộ object sang ref mới theo dõi được",
    "Trong phần script phải truy cập trực tiếp count.value trên object tạo bởi reactive thì hệ thống theo dõi phụ thuộc mới ghi nhận thay đổi",
    "Có thể dùng spread operator trên object reactive để tạo biến mới giữ nguyên liên kết proxy mà không cần bất kỳ hàm hỗ trợ nào khác",
    "reactive bọc object bằng Proxy nên việc destructure trực tiếp một thuộc tính primitive chỉ sao chép giá trị tại thời điểm đó và ngắt liên kết theo dõi. Dùng toRefs để biến từng thuộc tính thành ref liên kết ngược về proxy hoặc dùng getter khi watch sẽ giữ nguyên tính phản ứng."
  ],
  "q70": [
    "Một component Vue 3 cần tính tổng tiền giỏ hàng hiển thị trên giao diện và gọi API ghi nhận sự kiện mỗi khi mã giảm giá thay đổi, kèm xử lý bất đồng bộ. Nên chọn API nào cho hai việc này?",
    "Dùng computed thuần khiết cho tổng tiền để tận dụng cache, và dùng watch chỉ rõ nguồn mã giảm giá để chạy side effect bất đồng bộ",
    "Dùng watchEffect cho tổng tiền giỏ hàng vì nó tự cache kết quả theo dependency, và dùng computed để gọi API khi mã giảm giá thay đổi",
    "Dùng watchEffect cho thao tác gọi API bất đồng bộ để tự động theo dõi mọi biến reactive được đọc cả trước lẫn sau lệnh await",
    "Dùng watch cho tổng tiền giỏ hàng để tránh tính lại mỗi lần render và dùng computed trả về Promise cho lời gọi API mã giảm giá",
    "computed phù hợp cho giá trị dẫn xuất thuần túy nhờ cơ chế cache chỉ tính lại khi dependency đổi. Với side effect bất đồng bộ cần biết chính xác nguồn kích hoạt, watch rõ ràng hơn watchEffect vì watchEffect chỉ tự động theo dõi truy cập đồng bộ trước await đầu tiên."
  ],
  "q71": [
    "Ô tìm kiếm gõ nhanh gửi liên tiếp các request, nhưng request đầu tiên trả về chậm hơn request sau nên ghi đè kết quả mới và tắt nhầm trạng thái loading. Giải pháp nào xử lý triệt để vấn đề này?",
    "Kết hợp debounce, hủy request cũ bằng AbortController trong onCleanup của watcher và kiểm tra số thứ tự trước khi cập nhật data, loading và error",
    "Chỉ cần thêm debounce 300ms cho input tìm kiếm vì việc giãn nhịp gõ đã đảm bảo mọi phản hồi từ server luôn quay về đúng thứ tự gửi đi",
    "Lưu kết quả vào mảng rồi lấy phần tử cuối cùng sau khi Promise hoàn thành, đồng thời đặt loading thành false trong khối finally của mọi request",
    "Chặn không cho người dùng nhập ký tự mới vào ô tìm kiếm cho đến khi request hiện tại kết thúc để tránh phát sinh nhiều lời gọi song song",
    "Debounce chỉ giảm số lượng request chứ không ngăn được phản hồi cũ đến trễ do độ trễ mạng biến thiên. Hủy request trước qua AbortController trong onCleanup kết hợp đối chiếu số thứ tự request giúp tránh ghi đè dữ liệu, loading và error bởi phản hồi lỗi thời."
  ],
  "q72": [
    "Cần xây dựng component hộp thoại chỉnh sửa hồ sơ trong Vue 3 hỗ trợ v-model từ cha, nhưng người dùng có thể nhấn nút Hủy để bỏ các thay đổi chưa lưu. Nên tổ chức luồng dữ liệu thế nào?",
    "Nhận dữ liệu qua props hoặc defineModel, sao chép sang bản nháp cục bộ để chỉnh sửa trong form và chỉ emit update:modelValue khi xác nhận lưu",
    "Gán trực tiếp các ô nhập bên trong form vào thuộc tính của prop truyền xuống để mọi thay đổi hiển thị ngay mà không cần phát sự kiện lên cha",
    "Phát sự kiện update:modelValue ngay trên từng phím gõ vào state của cha, rồi dựa vào Vue tự động hoàn tác prop khi hộp thoại đóng bằng nút Hủy",
    "Đọc giá trị qua thuộc tính value và phát sự kiện input theo mặc định của Vue 3, đồng thời sửa trực tiếp object modelValue theo tham chiếu",
    "Dữ liệu đi xuống qua props và cập nhật đi lên qua emit như update:modelValue hoặc defineModel từ Vue 3.4. Khi có nút Hủy cần phục hồi dữ liệu ban đầu, component nên chỉnh sửa trên bản nháp cục bộ và chỉ đồng bộ ra ngoài lúc xác nhận lưu."
  ],
  "q73": [
    "Trong ứng dụng Vue 3, một màn hình danh sách sản phẩm có bộ lọc tìm kiếm cần gửi link cho đồng nghiệp xem giống hệt, và form tạo đơn hàng nhiều bước chỉ dùng nội bộ trang đó. Cách phân bổ state nào hợp lý?",
    "Đặt tham số bộ lọc trên URL query, giữ trạng thái form cục bộ ở component hoặc composable, và chỉ đưa vào Pinia state dùng chung nhiều màn hình",
    "Đưa toàn bộ dữ liệu nhập của form và tham số bộ lọc danh sách vào Pinia store để dễ theo dõi tập trung mọi trạng thái trong công cụ DevTools",
    "Lưu state dùng chung nhiều màn hình bằng biến cục bộ trong composable thông thường rồi destructure trực tiếp state từ store Pinia khi sử dụng",
    "Giữ toàn bộ giỏ hàng và phiên đăng nhập dùng chung ở component gốc rồi truyền qua nhiều tầng props, còn trạng thái ô nhập form thì lưu vào Pinia",
    "Trạng thái tạm của form nên nằm tại component, logic tái sử dụng tách vào composable, còn bộ lọc cần chia sẻ hoặc giữ khi tải lại trang nên đưa lên URL. Pinia dành cho trạng thái dùng chung giữa nhiều màn hình và cần storeToRefs khi destructure state để giữ tính phản ứng."
  ],
  "q74": [
    "Danh sách câu hỏi có ô nhập ghi chú cục bộ trong mỗi component con, khi người dùng sắp xếp lại thứ tự danh sách thì ghi chú lại nằm sai sang dòng khác. Nguyên nhân và cách khắc phục là gì?",
    "Dùng chỉ số mảng làm key khiến Vue ghép và tái sử dụng instance component theo vị trí cũ. Cần thay key bằng ID ổn định và duy nhất của từng phần tử",
    "Do v-for không tự cập nhật lại mảng nguồn sau khi sắp xếp, nên phải bọc toàn bộ danh sách bằng key ngẫu nhiên sinh mới sau mỗi lần render lại",
    "Vue chỉ so sánh key trên các thẻ HTML gốc chứ không áp dụng cho component con, nên cần chuyển toàn bộ trạng thái ô nhập thành biến toàn cục",
    "Dùng hàm tạo số ngẫu nhiên hoặc chính giá trị nội dung đang nhập làm key cho vòng lặp để buộc component luôn đồng bộ theo đúng dữ liệu mới",
    "Khi key là chỉ số mảng, phần tử tại vị trí cũ vẫn mang cùng key sau khi sắp xếp nên Vue giữ nguyên instance tại chỗ và chỉ cập nhật props, khiến state nội bộ gắn nhầm dòng. Dùng ID ổn định và duy nhất giúp Vue di chuyển đúng instance kèm trạng thái theo dữ liệu."
  ],
  "q75": [
    "Component Vue mở modal và cần đo ngay chiều cao phần tử sau khi bật biến hiển thị, đồng thời có bộ đếm setInterval và nằm bên trong KeepAlive. Cần xử lý vòng đời ra sao?",
    "Đợi nextTick sau khi đổi state rồi mới đo chiều cao DOM, dọn timer trong onUnmounted và dùng thêm activated hoặc deactivated khi bọc KeepAlive",
    "Đo chiều cao DOM ngay sau dòng gán biến hiển thị vì Vue cập nhật DOM đồng bộ tức thì, và chỉ cần xóa timer trong onUnmounted cho mọi trường hợp",
    "Dùng setTimeout 0ms thay cho nextTick để đợi DOM sẵn sàng, đồng thời đặt logic dọn timer trong onBeforeUpdate để đảm bảo không rò rỉ bộ nhớ",
    "Dọn timer trong onMounted bằng hàm trả về tương tự useEffect, và bỏ qua KeepAlive vì component ẩn đi sẽ tự động hủy toàn bộ timer đang chạy",
    "Vue gom các thay đổi state và cập nhật DOM bất đồng bộ nên phải chờ nextTick mới đọc được kích thước DOM mới nhất. Timer cần dọn ở onUnmounted, nhưng với component được cache bởi KeepAlive thì phải xử lý thêm ở activated và deactivated vì nó không bị hủy khi ẩn."
  ],
  "q76": [
    "Trang quản trị hiển thị bảng 10.000 đơn hàng khiến trình duyệt đứng hình khi mở trang và giật mạnh mỗi lần gõ vào ô lọc dữ liệu. Quy trình tối ưu hiệu năng đúng đắn là gì?",
    "Đo profile render và network waterfall, chuyển lọc và phân trang sang server hoặc virtualize danh sách, ổn định props và tránh deep watcher lớn",
    "Thêm thuộc tính v-once cho toàn bộ 10.000 dòng trong DOM để Vue bỏ qua việc cập nhật lại và bật deep watcher để đồng bộ nhanh khi lọc dữ liệu",
    "Tải toàn bộ 10.000 bản ghi về trình duyệt qua một request lớn rồi dùng computed lồng nhiều vòng lặp để hiển thị tất cả cùng lúc không phân trang",
    "Bọc từng ô trong bảng bằng component động lồng nhau và tạo object style mới trong mỗi lần render để giảm số lượng nút DOM thực tế trên màn hình",
    "Cần đo đạc trước bằng profiler để xác định nghẽn ở mạng hay render, sau đó giảm số phần tử DOM thật bằng phân trang phía server hoặc virtualization. Giữ props ổn định và loại bỏ deep watcher trên mảng lớn giúp rút ngắn thời gian tương tác và giảm bộ nhớ."
  ],
  "q77": [
    "Hệ thống thương mại điện tử có trang blog ít thay đổi, trang chi tiết sản phẩm cập nhật tồn kho liên tục cần SEO, và trang quản trị sau đăng nhập. Nên chọn mô hình render và chiến lược cache nào?",
    "Dùng SSG cho blog, SSR cho trang sản phẩm động kèm đảm bảo hydration khớp và tách cache công khai khỏi dữ liệu cá nhân, còn quản trị dùng SPA",
    "Dùng SPA cho toàn bộ cả blog lẫn trang sản phẩm vì công cụ tìm kiếm hiện đại luôn chạy JavaScript tức thì và không cần lưu ý tải hay cache",
    "Dùng SSR cho cả trang quản trị nội bộ và cache chung toàn bộ HTML đầu ra của trang sản phẩm theo URL kể cả phần giỏ hàng cá nhân người dùng",
    "Dùng SSG cho trang tồn kho biến động từng phút và render dữ liệu ngẫu nhiên phía client trong lúc hydrate để rút ngắn thời gian build lại",
    "SSG tối ưu cho trang tĩnh ít đổi, SSR trả HTML đầy đủ cho nội dung động cần SEO nhưng tốn tải máy chủ và đòi hỏi DOM khớp khi hydration, còn SPA hợp với dashboard sau đăng nhập. Cache công khai phải tách khỏi dữ liệu cá nhân để tránh rò rỉ thông tin giữa người dùng."
  ],
  "q78": [
    "Ứng dụng SPA dùng Vue Router beforeEach chặn người dùng thường vào trang quản trị. Đánh giá nào đúng về tính bảo mật và các tình huống biên cần xử lý?",
    "Router guard chỉ hỗ trợ điều hướng. Backend phải kiểm tra quyền ở mọi API, xử lý 401 và 403 rõ ràng, tránh lặp redirect và xóa cache khi đăng xuất",
    "Router guard đủ bảo vệ chức năng quản trị nếu ẩn hết đường dẫn trong menu và kiểm tra cờ quyền quản trị lưu trong localStorage phía trình duyệt",
    "Chỉ cần xác thực quyền một lần ở màn hình đăng nhập rồi bỏ qua kiểm tra phân quyền trên từng endpoint API quản trị để giảm độ trễ xử lý hệ thống",
    "Khi API trả về mã 403 luôn chuyển hướng ngay về trang đăng nhập giống mã 401 và giữ lại cache store cũ để người dùng đăng nhập lại nhanh hơn",
    "Mã chạy trên trình duyệt có thể bị qua mặt nên Vue Router guard chỉ cải thiện luồng điều hướng chứ không thay thế phân quyền ở backend. Frontend cần phân biệt 401 và 403 để tránh vòng lặp chuyển hướng và dọn sạch cache tài khoản cũ khi đăng xuất."
  ],
  "q79": [
    "Component modal tự xây dựng bị phản ánh là người dùng bàn phím bấm Tab bị nhảy ra nền phía sau và sau khi đóng modal không biết con trỏ đang nằm ở đâu. Cần hoàn thiện và kiểm thử thế nào?",
    "Đặt nhãn truy cập được, đưa focus vào modal khi mở, giữ vòng Tab trong hộp thoại, hỗ trợ Escape, trả focus khi đóng và test trên trình duyệt thật",
    "Chỉ cần gắn thuộc tính tabindex âm lên mọi nút bên ngoài modal và dùng CSS ẩn phần nền bằng độ mờ bằng không là tự động khóa được phím Tab",
    "Chuyển focus vào thẻ body của tài liệu sau khi đóng modal để đặt lại vị trí cuộn trang và bỏ qua kiểm thử bàn phím vì unit test DOM ảo đã đủ",
    "Bỏ qua phím Escape và vòng lặp Tab nếu đã đặt aria-hidden lên chính thẻ modal, đồng thời chỉ kiểm tra bằng thao tác click chuột trong E2E test",
    "Modal đạt chuẩn truy cập cần có tên truy cập được, đưa focus vào bên trong khi mở, giữ Tab luân chuyển nội bộ, hỗ trợ đóng bằng Escape khi phù hợp và trả focus về phần tử mở nó. Kiểm thử thao tác phím trên trình duyệt thật giúp phát hiện lỗi mất focus mà DOM ảo dễ bỏ sót."
  ],
  "q80": [
    "Dự án lớn đang chạy Vue 2 cùng nhiều thư viện UI bên thứ ba, dùng filters và event bus toàn cục, cần nâng cấp lên Vue 3 với ít rủi ro gián đoạn nhất. Kế hoạch nào hợp lý?",
    "Kiểm kê plugin, router, store và thư viện UI. Rà soát v-model, filters, event bus và lifecycle. Dùng migration build chuyển từng phần có test bảo vệ",
    "Tăng trực tiếp phiên bản Vue lên 3 trong package.json cho toàn bộ dự án cùng lúc vì các thư viện Vue 2 và cú pháp filter cũ tự động tương thích ngược",
    "Viết lại toàn bộ ứng dụng từ đầu trên một nhánh riêng trong nhiều tháng mà không viết test hồi quy trước để tránh mất thời gian bảo trì mã cũ",
    "Giữ nguyên event bus qua new Vue và chỉ đổi tên hook beforeDestroy sang onMounted rồi triển khai ngay lên production không cần bước migration build",
    "Nâng cấp Vue 3 gặp rủi ro lớn từ sự không tương thích của hệ sinh thái plugin, router, store, thư viện UI và các thay đổi phá vỡ như v-model, filters bị loại bỏ hay event bus. Kiểm kê phụ thuộc trước, bổ sung test và dùng migration build để chuyển đổi từng bước giúp kiểm soát hồi quy."
  ],
  // s8
  "q81": [
    "Khi kiểm thử luồng checkout, cách phân bổ tầng test nào cân bằng tốt nhất giữa loại lỗi cần bắt và chi phí chạy?",
    "Unit cho tính giá, integration cho giao dịch DB, feature cho API và phân quyền, E2E cho luồng mua hàng chính",
    "Viết E2E phủ toàn bộ biến thể mã giảm giá và tồn kho vì trình duyệt thật phản ánh chính xác hành vi người dùng cuối",
    "Dùng unit test kèm mock repository cho cả checkout để CI chạy nhanh và hoàn toàn không phụ thuộc DB hay HTTP",
    "Đẩy mọi kiểm thử logic tính thuế, phân quyền và transaction xuống integration test với DB thật để tránh trùng lặp",
    "Unit test bao phủ các tổ hợp tính giá. Integration test kiểm tra SQL và transaction. Trong Laravel, postJson mô phỏng request qua HTTP kernel trong tiến trình test. Dùng E2E cho luồng mua chính qua trình duyệt và kiểm tra riêng cấu hình proxy khi cần."
  ],
  "q82": [
    "Trong kiểm thử nghiệp vụ tài chính hoặc đặt hàng, khi nào việc lạm dụng mock khiến bộ test mất giá trị phát hiện lỗi thực tế?",
    "Mock toàn bộ ORM hoặc repository khiến test chỉ xác nhận thứ tự gọi hàm mà bỏ sót lỗi SQL, khóa dòng và ràng buộc dữ liệu",
    "Fake cổng thanh toán bên thứ ba để mô phỏng phản hồi timeout hoặc lỗi 502 vì dữ liệu không đi qua mạng thật",
    "Dùng đồng hồ giả lập cố định thời gian khi test tính năng hết hạn mã giảm giá thay vì chờ thời gian thực trôi qua",
    "Bổ sung contract test định kỳ đối chiếu schema với sandbox đối tác vì test vẫn dựa trên kịch bản giả lập định sẵn",
    "Mock tầng truy cập dữ liệu làm mất hoàn toàn kiểm chứng truy vấn, khóa tương tranh và constraint ở engine DB thật. Ngược lại, fake dịch vụ ngoài kết hợp contract test giúp tái hiện lỗi mạng có kiểm soát."
  ],
  "q83": [
    "Trong Laravel, dùng Queue::fake() chứng minh được điều gì và có thể che khuất rủi ro nào nếu không bổ sung kiểm thử khác?",
    "Xác nhận ý định dispatch job và payload truyền vào, nhưng dễ bỏ sót lỗi serialize, retry và job vẫn được ghi nhận khi transaction rollback",
    "Chứng minh job đã thực thi thành công trên worker thật kèm cấu hình backoff, nhưng không kiểm tra được tên queue đã đẩy",
    "Đảm bảo payload job luôn tương thích khi chạy song song hai phiên bản code, chỉ thiếu kiểm tra quyền truy cập của người dùng",
    "Xác nhận transaction DB bên ngoài đã commit hoàn toàn trước khi worker nhận job, nhưng không đo được thời gian thực thi",
    "Queue::fake() chặn job trước khi tuần tự hóa và đẩy ra broker nên chỉ kiểm chứng được việc gọi dispatch. Bản fake cũng bỏ qua afterCommit nên vẫn báo đã đẩy job khi transaction rollback. Logic handle, retry và serialization cần test riêng, thêm một bài chạy qua worker thật."
  ],
  "q84": [
    "Khi bộ test trên CI thỉnh thoảng thất bại ngẫu nhiên lúc chạy song song, biện pháp xử lý gốc rễ nào là phù hợp nhất?",
    "Lưu seed, thứ tự chạy, cố định đồng hồ, cô lập DB và mô phỏng mạng. Thay sleep bằng chờ điều kiện",
    "Cấu hình pipeline tự động chạy lại test tối đa 3 lần khi thất bại và đánh dấu xanh nếu có ít nhất một lần chạy vượt qua",
    "Tăng thời gian sleep cố định lên gấp đôi ở các test bất đồng bộ để chắc chắn tiến trình nền kịp hoàn tất trước khi assert",
    "Tắt hoàn toàn cơ chế chạy song song trên CI để toàn bộ suite thực thi tuần tự trên cùng một database dùng chung cố định",
    "Test chập chờn thường do chia sẻ trạng thái DB, lệ thuộc thời gian thực, thứ tự ngẫu nhiên hoặc race condition khi chờ cố định. Lưu seed giúp tái hiện, còn cô lập dữ liệu, đóng băng clock và poll điều kiện giúp triệt tiêu nguyên nhân gốc."
  ],
  "q85": [
    "Khi kiểm thử một Vue component có gọi API bất đồng bộ lúc người dùng thao tác, cách viết test nào đảm bảo tin cậy nhất?",
    "Mount với Vue Test Utils, mô phỏng thao tác người dùng, chờ flushPromises rồi kiểm tra DOM và event cho cả pending, lỗi, rỗng và phản hồi trễ",
    "Gọi trực tiếp phương thức nội bộ trên instance component sau khi mount, bỏ qua DOM và chỉ kiểm tra biến state reactive sau một tick",
    "Chỉ viết test cho trạng thái thành công với dữ liệu đầy đủ vì các tình huống rỗng hoặc lỗi mạng đã được phía backend kiểm soát",
    "Chụp snapshot toàn bộ cây HTML ngay sau khi mount component mà không đợi Promise hoàn tất để tránh phụ thuộc bất đồng bộ",
    "Kiểm thử qua tương tác người dùng và DOM sau flushPromises phản ánh đúng trải nghiệm thực tế và tránh gắn chặt vào chi tiết nội bộ. Bao phủ đủ trạng thái chờ, rỗng, lỗi và phản hồi đến muộn ngăn giao diện hiển thị sai dữ liệu."
  ],
  "q86": [
    "Khi đưa PHPStan hoặc Psalm vào một dự án PHP legacy có hàng nghìn cảnh báo cũ, lộ trình áp dụng nào hiệu quả và bền vững nhất?",
    "Chọn mức phù hợp, xuất baseline cho lỗi cũ, chặn lỗi mới trên CI rồi bổ sung type DTO và giảm dần baseline theo từng module",
    "Bật ngay mức kiểm tra cao nhất và yêu cầu toàn đội dừng phát triển tính năng để sửa hết lỗi cũ trước khi cho phép merge PR",
    "Thêm cấu hình bỏ qua toàn bộ thư mục source cũ để CI xanh nhanh, chỉ chạy phân tích tĩnh trên những file controller mới tạo",
    "Chỉ chạy công cụ phân tích tĩnh ở mức thấp nhất trên máy cá nhân khi rảnh mà không tích hợp bước chặn lỗi vào pipeline CI",
    "Chốt baseline cho phép chặn ngay lỗi mới trên CI mà không làm đình trệ sản phẩm vì nợ kỹ thuật cũ. Khi chạm vào từng module, việc bổ sung kiểu cho collection và DTO giúp thu hẹp baseline an toàn theo thời gian."
  ],
  "q87": [
    "Khi review PR quan trọng và sau đó phát hiện một commit vừa đẩy lên nhánh chung gây lỗi production, cách xử lý nào chuẩn xác nhất?",
    "Ưu tiên tính đúng, quyền và khả năng khôi phục. Xác định commit bằng bisect rồi revert trên nhánh chung",
    "Review lỗi đặt tên biến và format trước khi đọc logic. Khi nhánh chung lỗi thì sửa lịch sử bằng rebase rồi force-push đè lên",
    "Review chỉ cần kiểm tra test tự động xanh là đạt. Khi có lỗi thì xóa tay đoạn code nghi ngờ và commit thẳng bỏ qua kiểm thử",
    "Review luôn yêu cầu tách toàn bộ migration ra ngoài PR. Khi có lỗi thì khôi phục ngay toàn bộ database về bản sao lưu cũ",
    "Lỗi logic, phân quyền, migration khóa bảng hay áp lực tải gây hậu quả lớn hơn nhiều so với style code vốn có formatter xử lý. Trên nhánh chung, git bisect khoanh vùng nhanh commit lỗi và revert giữ lịch sử sạch kèm kiểm tra tương thích dữ liệu."
  ],
  // s9
  "q88": [
    "Trong buổi phỏng vấn thiết kế hệ thống 45 phút, cách phân bổ thời gian và mở đầu nào thể hiện tư duy senior rõ nhất?",
    "Chốt phạm vi và giả định, ước lượng tải, phác thảo API và dữ liệu, đào sâu nút thắt rồi bàn về lỗi và chi phí",
    "Bắt đầu vẽ ngay kiến trúc microservice gồm Kafka, Redis và Kubernetes trong 5 phút đầu để chứng minh kinh nghiệm hạ tầng phân tán",
    "Dành 25 phút đầu thiết kế chi tiết từng bảng SQL và endpoint CRUD, phần cuối buổi mới hỏi về lưu lượng truy cập và SLA mục tiêu",
    "Giữ im lặng suy nghĩ 15 phút để chốt một phương án hoàn chỉnh duy nhất rồi trình bày, tránh đặt giả định ban đầu vì sợ thiếu chuẩn",
    "Làm rõ phạm vi, SLA và nêu rõ các giả định được phép điều chỉnh giúp tránh thiết kế lệch bài toán. Phân bổ thời gian hợp lý đảm bảo đi đủ sâu vào nút thắt kỹ thuật cũng như khả năng chịu lỗi và chi phí vận hành."
  ],
  "q89": [
    "Hệ thống có 1 triệu người dùng mỗi ngày, trung bình mỗi người gọi 20 request và giờ cao điểm gấp 8 lần bình quân. Cách ước lượng tải nào hợp lý?",
    "Khoảng 231 req/s trung bình, đỉnh 1.852 req/s. Đo tải trên từng máy theo tỷ lệ đọc và ghi thực tế",
    "Lấy 20 triệu request chia cho 86.400 giây ra khoảng 231 req/s rồi cấp phát đúng số máy cho mức trung bình này để tiết kiệm",
    "Nhân thẳng 1 triệu người dùng với 20 request để chuẩn bị hạ tầng chịu tải đồng thời 20 triệu req/s trong mọi khung giờ",
    "Tính mức đỉnh khoảng 1.852 req/s rồi mặc định mỗi máy chịu được 100 req/s để chốt cứng 19 máy chủ mà không cần benchmark",
    "20 triệu chia 86.400 giây cho khoảng 231 req/s trung bình và nhân hệ số đỉnh 8 ra xấp xỉ 1.852 req/s. Việc chọn số lượng máy chủ phải dựa trên tách tải đọc/ghi và đo benchmark thực tế mỗi instance vì chi phí từng loại request rất khác nhau."
  ],
  "q90": [
    "Khi đang vận hành một modular monolith có ranh giới module rõ ràng, thời điểm nào mới thực sự hợp lý để tách một module thành microservice riêng?",
    "Khi module cần triển khai, sở hữu hoặc scale độc lập và đội ngũ đủ năng lực vận hành chi phí mạng, dữ liệu phân tán và tracing",
    "Ngay từ lúc khởi tạo dự án hoặc khi codebase vượt ngưỡng vài chục nghìn dòng để đội ngũ quen dần với hệ thống phân tán",
    "Mỗi khi một truy vấn SQL chạy chậm do thiếu index, nhằm giảm tải CPU bằng cách chuyển lời gọi hàm nội bộ sang gọi qua HTTP",
    "Khi hai module thường xuyên cần cập nhật dữ liệu trong cùng một ACID transaction để giảm độ phức tạp ở tầng cơ sở dữ liệu",
    "Tách microservice làm phát sinh độ trễ mạng, giao dịch phân tán, distributed tracing và lỗi một phần. Chỉ nên tách khi nhu cầu độc lập về triển khai, sở hữu hoặc mở rộng mang lại giá trị lớn hơn chi phí vận hành."
  ],
  "q91": [
    "Khi áp dụng mẫu cache-aside với Redis cho danh mục sản phẩm đa ngôn ngữ và nhiều tenant, thiết kế nào tránh rò dữ liệu và sai lệch tốt nhất?",
    "Đọc cache trước, thiếu thì nạp từ DB với TTL. Tách khóa theo tenant, quyền, ngôn ngữ và làm mới khi dữ liệu đổi",
    "Dùng chung một key theo ID sản phẩm để tối đa hit rate, xóa cache ngay trước khi mở transaction DB để request sau đọc dữ liệu mới",
    "Lưu cache không đặt TTL để tiết kiệm truy vấn DB, đồng thời ghi đè thẳng giá trị mới vào Redis trước khi lệnh commit DB hoàn tất",
    "Khi cache miss thì đọc từ DB replica và lưu Redis vô thời hạn, bỏ qua bước làm mới sau cập nhật vì danh mục ít khi thay đổi",
    "Đưa tenant, ngôn ngữ và quyền vào key ngăn lộ hoặc trộn dữ liệu giữa các ngữ cảnh người dùng. Xóa hoặc đổi version key sau khi DB commit giảm sai lệch, nhưng vẫn cần xử lý race condition khi luồng đọc cũ ghi đè lại cache."
  ],
  "q92": [
    "Khi một cache key nóng đồng loạt hết hạn khiến hàng nghìn request cùng lúc đánh thẳng xuống DB, giải pháp phòng chống toàn diện nào hiệu quả nhất?",
    "Gộp yêu cầu nạp lại bằng khóa có hạn, phục vụ bản cũ trong ngưỡng cho phép và rải thời điểm hết hạn giữa các khóa",
    "Cấu hình thời gian sống của toàn bộ cache key giống hệt nhau là 3600 giây để dễ dự đoán chu kỳ làm mới dữ liệu trong hệ thống",
    "Khi cache miss thì giữ tất cả request chờ vô thời hạn đến khi DB trả về kết quả rồi ghi đè trực tiếp vào Redis không cần khóa",
    "Chuyển toàn bộ key nóng sang chế độ không hết hạn và bỏ qua kịch bản chịu tải trực tiếp xuống DB nếu Redis xảy ra sự cố",
    "Khóa có hạn giúp chỉ một request tái tạo dữ liệu trong khi các luồng khác nhận giá trị cũ trong ngưỡng an toàn, tránh quá tải DB. Rải jitter TTL ngăn nhiều key hết hạn cùng lúc, đồng thời cần theo dõi hit rate và tải khi Redis gặp sự cố."
  ],
  "q93": [
    "API chạy trên nhiều máy, cho phép một đợt tăng tải ngắn rồi nạp lại hạn mức đều theo thời gian. Cách nào tránh việc hai máy cùng cấp lượt cuối?",
    "Dùng token bucket theo tài khoản và route, kiểm tra và trừ token nguyên tử ở kho chung",
    "Mỗi máy dùng một token bucket với đủ hạn mức của tài khoản rồi đồng bộ số dư giữa các máy mỗi giây",
    "Dùng một bucket trên Redis, đọc số dư về ứng dụng để kiểm tra rồi gửi lệnh trừ token mà không xét lại số dư",
    "Dùng bộ đếm chung theo phút, cấp lại toàn bộ hạn mức khi sang phút tiếp theo và từ chối khi hết lượt",
    "Token bucket cho phép một đợt tăng tải ngắn theo số token tích lũy. Nếu tách bước kiểm tra và trừ token, hai máy có thể cùng cấp lượt cuối. Muốn giữ trần, phải tính số token được nạp, kiểm tra và trừ trong một thao tác nguyên tử ở kho chung."
  ],
  "q94": [
    "Dù hệ thống đã lưu nghiệp vụ và bản ghi outbox trong cùng một transaction DB, vì sao consumer vẫn có thể nhận sự kiện trùng và cách xử lý đúng là gì?",
    "Publisher có thể sập sau khi gửi nhưng trước khi đánh dấu. Consumer ghi ID duy nhất cùng giao dịch nghiệp vụ",
    "Vì outbox pattern chỉ đảm bảo tối đa một lần gửi, nên publisher cần xóa bản ghi outbox ngay trước khi đẩy message sang broker",
    "Do database tự nhân bản dòng trong bảng outbox khi nhiều transaction chạy song song, nên chỉ cần thêm khóa chính tự tăng là hết trùng",
    "Vì message broker không hỗ trợ định danh sự kiện, nên consumer buộc phải bỏ transaction DB và chỉ lọc trùng bằng bộ nhớ tạm",
    "Publisher có thể gửi lại sự kiện sau khi khởi động lại. Consumer lưu dấu nhận duy nhất theo consumer và event ID cùng transaction với cập nhật nghiệp vụ. Nếu observer hủy tạo, wasRecentlyCreated cũng bằng false. Kiểm tra exists trước khi phân loại trùng và chỉ xác nhận sau commit."
  ],
  "q95": [
    "Trong kiến trúc phân tách thanh toán và tồn kho, cách thiết kế nào xử lý chuẩn xác nhất tình huống khách đã trả tiền thành công nhưng kho vừa hết hàng?",
    "Dùng trạng thái đơn rõ, ưu tiên giữ kho có hạn trước khi thu tiền. Nếu đã thu thì tạo lệnh hoàn idempotent, theo dõi và có hàng đợi tay",
    "Mở một distributed two-phase commit khóa cả cổng thanh toán lẫn bảng tồn kho trong suốt thời gian chờ người dùng xác nhận OTP",
    "Khi kho báo hết thì xóa luôn bản ghi thanh toán trong DB nội bộ để tránh hiển thị đơn lỗi cho khách và không cần gọi API hoàn tiền",
    "Gọi API hoàn tiền một lần duy nhất ngay trong request checkout. Nếu cổng thanh toán timeout thì trả lỗi 500 và dừng xử lý hoàn toàn",
    "Giữ chỗ tồn kho có thời hạn trước khi thu tiền giúp giảm xung đột, nhưng vẫn cần saga bù trừ nếu thanh toán đã hoàn tất. Yêu cầu hoàn tiền phải có tính idempotent, được theo dõi tới khi xác nhận và chuyển sang hàng đợi xử lý thủ công nếu kẹt."
  ],
  "q96": [
    "Một dịch vụ đối tác bên ngoài bị chậm đột ngột khiến thread và kết nối của hệ thống chính cạn kiệt dần. Tập hợp cơ chế nào ngăn lỗi lan truyền hiệu quả nhất?",
    "Đặt ngân sách thời gian, chỉ thử lại thao tác an toàn với backoff và jitter, giới hạn đồng thời và dùng circuit breaker",
    "Tăng timeout kết nối lên 60 giây và retry ngay lập tức 5 lần liên tiếp cho mọi mã lỗi HTTP nhằm nâng tối đa tỷ lệ thành công",
    "Mở rộng không giới hạn connection pool và số worker nhận request mới để hàng đợi không bị từ chối khi đối tác phản hồi chậm",
    "Đặt vòng lặp retry vô hạn ở tầng đồng bộ và bỏ cấu hình timeout trên HTTP client để chờ đến khi dịch vụ ngoài hồi phục hẳn",
    "Giữ kết nối chờ quá lâu và retry dồn dập khi đối tác chậm sẽ làm cạn tài nguyên hệ thống gọi. Giới hạn timeout, backoff có jitter, kiểm soát đồng thời, circuit breaker ngắt sớm và giảm chức năng có kiểm soát giúp cô lập sự cố."
  ],
  "q97": [
    "Hệ thống database đã dùng read replica nhưng vẫn quá tải. Dấu hiệu nào cho thấy cần chuyển sang sharding thay vì tiếp tục thêm replica?",
    "Khi tải ghi hoặc dung lượng vượt giới hạn một máy chủ, dù phải đánh đổi độ phức tạp của shard key, truy vấn chéo và chuyển dữ liệu",
    "Khi hệ thống có phần lớn lưu lượng là đọc danh mục sản phẩm và chấp nhận được độ trễ đồng bộ khoảng vài trăm mili-giây giữa các node",
    "Khi một câu truy vấn JOIN nhiều bảng chạy chậm do thiếu index, vì tách bảng ra nhiều shard sẽ tăng tốc độ đọc ngay lập tức",
    "Khi muốn loại bỏ hoàn toàn độ trễ replication bằng cách chia nhỏ dữ liệu ra nhiều shard để mọi truy vấn liên bảng đều chạy nhanh hơn",
    "Read replica chỉ chia sẻ tải đọc chấp nhận trễ đồng bộ, còn toàn bộ lệnh ghi và dung lượng vẫn dồn vào một máy chính. Sharding phân chia tải ghi và lưu trữ theo shard key nhưng đòi hỏi tính kỹ lệch tải, truy vấn chéo shard và di chuyển dữ liệu."
  ],
  "q98": [
    "Thiết kế API xuất báo cáo hàng triệu dòng cho phép tải lại an toàn nhiều lần theo kiến trúc bất đồng bộ nên triển khai theo luồng nào?",
    "POST trả 202 và mã job, chốt mốc dữ liệu, đọc theo lô và ghi ra kho riêng. Cho tra trạng thái và kiểm tra quyền khi tải",
    "Dùng GET truy vấn trực tiếp toàn bộ bảng trong một transaction dài, nén file trên RAM máy chủ web rồi trả stream thẳng về trình duyệt",
    "Tạo job nền ghi file vào thư mục public trên web server để người dùng tải trực tiếp qua đường dẫn tĩnh vĩnh viễn không cần kiểm tra quyền",
    "Cho phép mỗi tenant tạo không giới hạn số job xuất báo cáo song song và lưu trữ file vĩnh viễn trên object storage để tra cứu lại sau",
    "Đọc và ghi theo lô giúp hạn chế RAM. Mốc max_id giới hạn phạm vi ID nhưng một bản ghi cũ vẫn có thể thay đổi giữa hai lô. Muốn báo cáo phản ánh đúng một thời điểm, cần snapshot hoặc dữ liệu có phiên bản. Kiểm tra quyền mỗi lần tải và xóa tệp hết hạn."
  ],
  // s10
  "q99": [
    "Sự khác biệt cốt lõi giữa Continuous Integration, Continuous Delivery và Continuous Deployment trong quy trình phát hành phần mềm là gì?",
    "CI tích hợp code thường xuyên kèm kiểm tra tự động. Delivery giữ bản sẵn sàng chờ duyệt production. Deployment tự đẩy thẳng khi đạt chuẩn",
    "CI chỉ chạy unit test trên máy lập trình viên. Delivery tự động đưa mọi commit lên production. Deployment cần bộ phận vận hành chạy tay",
    "Delivery và Deployment đều tự động phát hành lên production ngay sau khi merge, chỉ khác ở chỗ Deployment có chạy thêm bước smoke test",
    "CI là quá trình triển khai lên môi trường staging mỗi cuối tuần, còn Delivery là việc đóng gói container mà không cần chạy test tự động",
    "Ranh giới giữa Continuous Delivery và Continuous Deployment nằm ở bước duyệt thủ công trước khi đưa bản phát hành ra production. Cả hai đều dựa trên CI tích hợp liên tục kèm kiểm tra tự động để giữ phần mềm luôn sẵn sàng phát hành."
  ],
  "q100": [
    "Khi thiết kế pipeline CI/CD chuẩn cho dự án kết hợp Laravel và Vue từ lúc mở PR đến khi lên production, quy trình nào đảm bảo tính nhất quán tốt nhất?",
    "PR cài từ lockfile, lint, PHPStan, typecheck, test với DB và build. Sau merge đóng artifact theo SHA qua staging, smoke test lên production",
    "Trên PR chỉ chạy lint và unit test không cần DB. Sau khi merge thì SSH vào từng server production chạy composer update và npm install trực tiếp",
    "Build riêng hai artifact độc lập cho staging và production để mỗi môi trường tự tải lại các gói thư viện mới nhất từ internet lúc triển khai",
    "Bỏ qua PHPStan và typecheck ở bước PR để giảm thời gian chờ, chỉ chạy kiểm thử tích hợp thủ công sau khi đã đưa code xong lên production",
    "Cài dependency từ lockfile kèm lint, phân tích tĩnh và test với DB thật giúp chặn lỗi sớm ngay trên PR. Đóng gói một artifact gắn commit SHA để kiểm chứng trên staging rồi đưa chính artifact đó lên production giúp tránh sai lệch môi trường."
  ],
  "q101": [
    "Trong pipeline CI/CD cho ứng dụng Laravel và Vue, bước build tạo ra thư mục dist và file manifest để job deploy phía sau sử dụng, trong khi vendor được tải qua Composer. Cách cấu hình nào đảm bảo pipeline luôn chạy đúng?",
    "Lưu vendor bằng cache theo key từ composer.lock và phiên bản PHP, đồng thời xuất dist qua artifact cho job deploy",
    "Lưu cả vendor lẫn dist bằng cache để job deploy tải lại nhanh hơn ngay cả khi cache bị xóa giữa chừng",
    "Xuất vendor qua artifact sau mỗi lần chạy test, còn dist lưu vào cache theo tên nhánh để tránh ghi đè",
    "Dùng chung một cache key cố định cho cả vendor và dist để bỏ qua bước cài đặt khi có commit mới",
    "Cache chỉ mang tính tối ưu tốc độ dựa trên lockfile và runtime nên pipeline phải tự tải lại được khi cache trống. Ngược lại, artifact là sản phẩm đầu ra bắt buộc của job build để truyền tin cậy sang bước deploy phía sau."
  ],
  "q102": [
    "Khi đóng gói ứng dụng Laravel kết hợp Vue vào một Docker image đưa lên production, thiết kế Dockerfile nào đạt yêu cầu gọn nhẹ và an toàn?",
    "Tách stage Composer và Node, đưa mã ứng dụng, vendor production và assets vào image chạy với user thường",
    "Cài trực tiếp Node, Composer và extension trên image PHP nền tảng, sau đó chạy lệnh xóa node_modules và giữ quyền root để FPM lắng nghe cổng",
    "Copy toàn bộ mã nguồn gồm cả tệp .env vào image runtime, chạy build Vite lúc container khởi động và ghi log vào thư mục storage",
    "Đóng gói chung mã nguồn Vue và toàn bộ gói dev của Composer vào image cuối để tiện chạy migrate và debug trực tiếp trên container",
    "Multi-stage build loại bỏ công cụ biên dịch, Node và gói dev khỏi image cuối cùng để giảm kích thước và bề mặt tấn công. Loại bỏ .env khỏi build context, chạy user không phải root và ghi log ra stdout hoặc stderr giúp bảo mật và tương thích trình quản lý container."
  ],
  "q103": [
    "Ngay sau một đợt deploy, Nginx liên tục trả về lỗi 502 Bad Gateway khi gọi tới PHP-FPM. Bước kiểm tra đầu tiên và trình tự xử lý phù hợp là gì?",
    "Đọc error log của Nginx và kiểm tra thay đổi gần nhất, rồi xác minh tiến trình FPM, đường dẫn socket hoặc upstream và quyền truy cập",
    "Tăng ngay giá trị fastcgi_read_timeout và max_children trong cấu hình rồi khởi động lại đồng loạt cả Nginx lẫn PHP-FPM",
    "Bật slow log ở mức thấp nhất và nâng giới hạn bộ nhớ PHP lên gấp đôi trước khi kiểm tra trạng thái các tiến trình đang chạy",
    "Xóa toàn bộ opcache và đổi cấu hình kết nối từ Unix socket sang TCP localhost để bỏ qua kiểm tra phân quyền hệ thống tệp",
    "Lỗi 502 báo hiệu Nginx không giao tiếp được với upstream hoặc tiến trình FPM bị ngắt đột ngột, ví dụ do sai socket, thiếu quyền hoặc OOM kill. Kiểm tra error log, trạng thái tiến trình và thông số kết nối upstream giúp định vị đúng nguyên nhân trước khi điều chỉnh timeout hay số worker."
  ],
  "q104": [
    "Bạn cần đổi tên một cột đang được truy vấn liên tục trên bảng hàng chục triệu dòng mà không gây downtime cho phiên bản ứng dụng đang chạy. Quy trình an toàn nhất là gì?",
    "Thêm cột mới, ghi cả hai, điền dữ liệu cũ theo lô, chuyển đọc sang cột mới rồi bỏ cột cũ khi không còn phiên bản phụ thuộc",
    "Chạy trực tiếp lệnh ALTER TABLE RENAME COLUMN trong lúc deploy vì thao tác đổi tên chỉ cập nhật metadata nên không khóa bảng",
    "Tạo cột mới và chạy một câu UPDATE toàn bảng trong cùng transaction với migration để đảm bảo dữ liệu đồng bộ trước khi chuyển code",
    "Đổi code đọc từ cột mới trước bằng fallback COALESCE rồi mới thêm cột mới và xóa cột cũ ngay trong một bước triển khai kế tiếp",
    "Expand-and-contract giữ cho mã cũ và mới cùng hoạt động trong lúc đổi cột. Trước khi chạy ALTER TABLE trên production, thử DDL trên bản sao đủ lớn và kiểm tra thời gian chờ khóa metadata, kể cả khi dùng online DDL. Đối chiếu dữ liệu trước khi chuyển đọc. Chỉ xóa cột cũ sau khi hết thời hạn rollback và mọi tiến trình đã ngừng đọc, ghi cột đó."
  ],
  "q105": [
    "Sau khi chạy migration vừa chuyển đổi định dạng dữ liệu vừa thay đổi cấu trúc bảng, bản deploy mới phát sinh lỗi nghiêm trọng và cần quay lui. Đánh giá nào chính xác?",
    "Chỉ quay lui code là chưa đủ. Cần kiểm tra tính tương thích ngược của dữ liệu, job tồn trong queue và dùng kế hoạch phục hồi nếu biến đổi gây mất thông tin",
    "Chỉ cần chuyển traffic về artifact ứng dụng cũ vì migration xuống cấp của Laravel luôn khôi phục nguyên trạng dữ liệu trước khi nâng cấp",
    "Chạy ngay lệnh migrate:rollback song song với việc hạ phiên bản container để cấu trúc bảng và các job cũ tự động khớp lại với nhau",
    "Tắt tính năng mới qua feature flag là đủ an toàn cho mọi trường hợp kể cả khi migration đã gộp và ghi đè giá trị trên cột cũ",
    "Rollback code không tự hoàn tác các thay đổi schema hay dữ liệu đã bị biến đổi mất thông tin, đồng thời job đang đợi trong queue có thể mang payload của bản mới. Cần đánh giá khả năng đọc dữ liệu mới của bản cũ và chuẩn bị sẵn phương án khôi phục đã được kiểm chứng."
  ],
  "q106": [
    "Nhóm muốn đưa bản mới tới một nhóm nhỏ người dùng thật, so sánh tỷ lệ lỗi và độ trễ p95 với bản ổn định rồi mới quyết định mở rộng. Chiến lược triển khai nào phù hợp nhất?",
    "Canary deployment vì có thể chuyển một phần lưu lượng sang bản mới và theo dõi riêng hai chỉ số theo phiên bản",
    "Blue-green deployment vì chuyển toàn bộ lưu lượng tức thì sang môi trường mới trên cùng một cụm máy chủ không cần tài nguyên dự phòng",
    "Rolling update vì thay thế lần lượt từng instance nên không yêu cầu phiên bản cũ và phiên bản mới phải tương thích với nhau",
    "Recreate deployment vì dừng toàn bộ instance cũ rồi khởi tạo bản mới giúp dữ liệu độ trễ p95 không bị nhiễu bởi lưu lượng trộn lẫn",
    "Với canary, nhóm so sánh tỷ lệ lỗi và độ trễ p95 của hai phiên bản trong cùng khoảng thời gian. Chỉ tăng lưu lượng khi đã đủ mẫu và cả hai chỉ số đạt yêu cầu. Với blue-green, môi trường mới cần đủ năng lực nhận toàn bộ tải khi chuyển lưu lượng. Với rolling update, hai phiên bản phải tương thích trong thời gian thay dần các instance."
  ],
  "q107": [
    "Sau khi deploy bản sửa lỗi mới lên server dùng Supervisor chạy php artisan queue:work, các job mới được đẩy vào vẫn phát sinh lỗi y như code cũ. Nguyên nhân phổ biến và cách khắc phục đúng là gì?",
    "Tiến trình queue:work nạp sẵn mã nguồn vào bộ nhớ nên cần gửi tín hiệu queue:restart đúng cache scope để Supervisor khởi động lại worker hoặc thay container mới",
    "Supervisor tự động phát hiện thay đổi tệp PHP trên đĩa nhưng PHP opcache vẫn giữ bản cũ nên chỉ cần xóa opcache trên FPM là worker nhận code mới",
    "Lệnh queue:work mặc định tải lại toàn bộ framework cho mỗi job nên lỗi phát sinh do job đã xếp hàng trước khi deploy lưu sẵn toàn bộ mã nguồn hàm xử lý",
    "Cần đổi sang lệnh queue:listen trên production để worker luôn biên dịch lại mã nguồn sau mỗi giây mà không làm tăng chi phí CPU đáng kể",
    "Tiến trình queue:work chạy dài giữ trạng thái ứng dụng Laravel trong RAM nên không tự nhận code mới trên ổ đĩa. Gọi queue:restart ghi dấu thời gian vào cache để worker dừng êm sau job hiện tại và được Supervisor khởi động lại, hoặc thay mới container có graceful shutdown."
  ],
  "q108": [
    "Khi thiết kế luồng CI/CD từ GitHub Actions triển khai lên AWS cho cả staging và production, phương án quản lý quyền và biến bí mật nào an toàn nhất?",
    "Tách quyền tối thiểu theo môi trường. Dùng OIDC để nhận thông tin xác thực AWS tạm thời và nạp bí mật lúc chạy",
    "Tạo một IAM User có quyền quản trị chung cho cả staging và production rồi lưu Access Key vào biến toàn cục của repository để dùng lại giữa các bước",
    "Nạp toàn bộ chuỗi kết nối cơ sở dữ liệu và khóa API vào file cấu hình lúc build Vite và Docker image để container khởi động nhanh hơn ở runtime",
    "In giá trị secret đã che một nửa ra log CI để kiểm tra đúng môi trường trước khi deploy và chỉ xoay khóa định kỳ mỗi năm một lần",
    "Dùng OIDC cấp token ngắn hạn theo từng môi trường giúp loại bỏ rủi ro rò rỉ khóa tĩnh dài hạn. Nạp secret tại runtime và tách khỏi image hay bundle frontend ngăn lộ thông tin nhạy cảm, kết hợp xoay khóa và kiểm toán truy cập khi có nghi ngờ."
  ],
  "q109": [
    "Để phát hiện sớm suy giảm dịch vụ trước khi khách hàng phản ánh và rút ngắn thời gian điều tra, hệ thống quan sát (observability) nên được thiết lập ra sao?",
    "Giám sát chỉ số lưu lượng, lỗi, độ trễ p95/p99, tuổi job và tỷ lệ nghiệp vụ cốt lõi, liên kết log với trace qua request ID và cảnh báo theo tác động kèm runbook",
    "Chỉ đặt ngưỡng cảnh báo khi CPU và RAM vượt 90% trên máy chủ vì tài nguyên phần cứng ổn định đồng nghĩa trải nghiệm người dùng luôn bình thường",
    "Gửi cảnh báo tức thì cho mọi ngoại lệ ở mức INFO và WARNING vào kênh chung để kỹ sư trực phát hiện bất thường ngay khi có log phát sinh",
    "Lưu riêng rẽ log ứng dụng, số liệu hệ thống và dữ liệu nghiệp vụ mà không cần mã định danh tương quan nhằm giảm kích thước bản ghi trên production",
    "Theo dõi bộ chỉ số kỹ thuật như lưu lượng, lỗi, p95/p99, độ bão hòa và tuổi job cùng chỉ số nghiệp vụ như tỷ lệ checkout thành công giúp nhận diện lỗi thầm lặng. Liên kết log, metric, trace qua request ID và gắn hướng dẫn xử lý vào cảnh báo theo mức độ ảnh hưởng giúp tránh nhiễu và xử lý nhanh."
  ],
  "q110": [
    "Đội vận hành cam kết SLO 99,9% theo thời gian sẵn sàng trong cửa sổ 30 ngày. Điều này tương đương quỹ lỗi (error budget) bao nhiêu và cần lưu ý gì khi cài cảnh báo?",
    "43,2 phút trong 30 ngày. Cần xác định SLI, cửa sổ đo và tốc độ tiêu hao ngân sách lỗi để đặt cảnh báo",
    "Quỹ lỗi là 4,32 phút mỗi tháng và hệ thống chỉ kích hoạt cảnh báo sau khi đã tiêu hết hoàn toàn phần ngân sách lỗi đó",
    "Quỹ lỗi là 43,2 phút và hoàn toàn tương đương với tỷ lệ 99,9% số request thành công bất kể lưu lượng phân bố theo giờ cao điểm hay thấp điểm",
    "Quỹ lỗi là 432 phút trong 30 ngày vì phần nghìn giây xử lý chậm ở p99 được cộng dồn trực tiếp vào tổng thời gian ngừng hoạt động",
    "Trong 30 ngày tương đương 43.200 phút, mức 0,1% cho phép ứng với 43,2 phút không sẵn sàng nếu SLI đo theo thời gian, khác với SLI tính trên tổng số request hợp lệ. Khi thiết lập cảnh báo, cần định nghĩa rõ SLI, cửa sổ đo và ngưỡng burn rate để phát hiện sớm sự cố đang đốt ngân sách nhanh."
  ],
  // s11
  "q111": [
    "Khi thiết kế kiến trúc chuẩn trên AWS cho ứng dụng web tách biệt Vue SPA và Laravel API kèm xử lý tác vụ nền, cách bố trí dịch vụ nào hợp lý và cân bằng tốt chi phí vận hành?",
    "Phục vụ tệp tĩnh Vue từ S3 riêng tư qua CloudFront, đẩy API qua ALB vào ECS Fargate, dùng RDS, SQS với worker riêng và gom log/metric vào CloudWatch",
    "Cấp quyền đọc công khai cho toàn bộ bucket S3 chứa mã nguồn Vue và trỏ trực tiếp CloudFront vào container Nginx chạy chung cả frontend lẫn queue worker",
    "Chạy API, worker và Redis trên cùng một EC2 đơn lẻ sau Network Load Balancer để tận dụng bộ nhớ chia sẻ mà không cần tách SQS hay CloudWatch",
    "Đặt CloudFront phía trước cơ sở dữ liệu RDS để cache các truy vấn API động dài hạn và chạy lệnh queue:work qua cron trên Lambda mỗi phút",
    "Đưa tài nguyên tĩnh Vue lên S3 riêng tư sau CloudFront giảm tải cho máy chủ API, trong khi ALB điều phối lưu lượng vào ECS Fargate, RDS lưu dữ liệu bền vững và SQS tách tác vụ nền cho worker. Kiến trúc này có thể đơn giản hóa hoặc bỏ tầng cache khi lưu lượng thấp để tránh chi phí và độ phức tạp dư thừa."
  ],
  "q112": [
    "Cần triển khai một API Laravel ổn định với thời gian phản hồi thấp và không muốn đội ngũ phải tự vá lỗi hệ điều hành hay quản lý máy chủ EC2 bên dưới. Dịch vụ tính toán nào phù hợp nhất?",
    "ECS Fargate vì chạy được container đóng gói sẵn mà không phải quản lý hay vá lỗi OS của máy chủ, đồng thời tránh được giới hạn runtime và cold start kiểu Lambda",
    "AWS Lambda cho toàn bộ monolith Laravel vì hàm serverless luôn duy trì kết nối cơ sở dữ liệu bền vững và không bị giới hạn thời gian chạy hay bộ nhớ",
    "EC2 Auto Scaling vì AWS tự động cập nhật nhân hệ điều hành và runtime PHP bên trong máy ảo đang chạy mà không cần thao tác quản trị",
    "ECS trên EC2 với một máy chủ cố định vì mô hình này miễn phí lớp điều phối và tự động mở rộng dung lượng phần cứng mà không cần cấu hình cluster",
    "EC2 cho quyền kiểm soát toàn bộ máy ảo nhưng đòi hỏi tự quản trị và vá OS, còn Lambda tối ưu cho tác vụ ngắn theo sự kiện nhưng bị giới hạn thời gian thực thi và nhạy cảm cold start. ECS Fargate chạy container không cần quản lý hạ tầng máy chủ và phù hợp với dịch vụ web chạy liên tục."
  ],
  "q113": [
    "Trong AWS VPC, điểm khác biệt kỹ thuật xác định một subnet là public hay private và cách bố trí các thành phần web chuẩn xác là gì?",
    "Subnet công khai có tuyến trực tiếp đến Internet Gateway. Đặt ALB công khai trên nhiều AZ, ứng dụng và DB ở subnet riêng",
    "Dựa vào dải IP và tên subnet. Đặt cả ECS task lẫn RDS ở public subnet nhưng tắt IP công khai để tận dụng Internet Gateway kết nối vào DB",
    "Dựa vào cấu hình Security Group gắn trên subnet. Chỉ cần bật tự động gán IP công khai là mọi private subnet đều tự động thành public subnet",
    "Đặt cả ALB và RDS trong public subnet để giảm độ trễ mạng qua NAT Gateway, còn worker chạy ở private subnet hoàn toàn không có đường ra ngoài",
    "Subnet công khai có route trực tiếp tới Internet Gateway. Đích có thể là 0.0.0.0/0 hoặc một dải địa chỉ hẹp hơn. Khả năng truy cập từng tài nguyên còn phụ thuộc địa chỉ IP, security group và network ACL."
  ],
  "q114": [
    "Hệ thống đang dùng Amazon RDS Multi-AZ DB instance và lưu lượng đọc báo cáo tăng cao làm chậm truy vấn chính. Có thể cấu hình Laravel trỏ các truy vấn SELECT sang instance standby của Multi-AZ để giảm tải không?",
    "Không, standby của Multi-AZ DB instance chỉ dự phòng failover và không nhận kết nối đọc. Cần tạo Read Replica hoặc dùng Multi-AZ DB cluster có reader riêng",
    "Có, chỉ cần lấy endpoint của standby trong bảng điều khiển RDS và cấu hình mảng read của Laravel vì dữ liệu được nhân bản đồng bộ tức thì",
    "Có, RDS tự động cân bằng tải mọi kết nối chỉ đọc sang standby khi CPU của primary vượt ngưỡng mà ứng dụng không cần tách endpoint",
    "Không, vì Multi-AZ DB instance chỉ hỗ trợ sao lưu định kỳ ban đêm chứ không nhân bản dữ liệu theo thời gian thực sang vùng sẵn sàng khác",
    "Trên RDS Multi-AZ DB instance tiêu chuẩn, bản standby chỉ nhằm mục đích chịu lỗi và chuyển đổi dự phòng tự động nên không phục vụ lưu lượng đọc. Để chia tải đọc cần dùng Read Replica có thể có độ trễ đồng bộ hoặc mô hình Multi-AZ DB cluster có sẵn các node reader, đồng thời vẫn duy trì backup độc lập."
  ],
  "q115": [
    "Backend đã kiểm tra quyền, cấp presigned URL ngắn hạn cho một key cách ly và cấu hình CORS. S3 đã bật versioning. Làm sao để người dùng chỉ tải được đúng nội dung đã duyệt dù client PUT lại cùng key?",
    "Kiểm tra kích thước và nội dung của một VersionId cụ thể, lưu và phục vụ đúng VersionId đó",
    "Kiểm tra kích thước và nội dung của phiên bản mới nhất, lưu key và luôn phục vụ bản mới nhất theo key",
    "Kiểm tra object đã tồn tại, lưu VersionId và cho tải ngay nếu Content-Type trùng với giá trị đã ký",
    "Quét phiên bản đầu tiên, đợi URL hết hạn rồi công bố phiên bản mới nhất của key mà không kiểm tra lại",
    "URL ký có thể được dùng lại trước khi hết hạn. Chỉ kiểm tra sự tồn tại hoặc quét rồi đọc bản mới nhất theo key có thể khiến người dùng nhận nội dung khác bản đã duyệt. Nếu không bật versioning, có thể sao chép sang key riêng ngoài phạm vi ghi của URL và quét bản sao trước khi công bố."
  ],
  "q116": [
    "Khi sử dụng Amazon SQS Standard queue, một message có thể được giao hơn một lần hoặc bị xử lý dở dang khi worker đột ngột sập. Thiết kế worker nào xử lý đúng tình huống này?",
    "Chỉ xóa message sau khi ghi nhận kết quả bền vững, đặt visibility timeout phù hợp kết hợp gia hạn khi cần, xử lý idempotent theo khóa nghiệp vụ và định tuyến lỗi lặp sang DLQ",
    "Xóa message khỏi hàng đợi ngay khoảnh khắc worker vừa nhận được để đảm bảo không có worker nào khác xử lý trùng tác vụ đó",
    "Giảm visibility timeout xuống mức tối thiểu 5 giây để các worker khác lập tức nhận lại công việc mà không cần lưu khóa chống trùng",
    "Chặn mọi ngoại lệ và không cấu hình Dead Letter Queue nhằm giữ message xoay vòng vô hạn trong hàng đợi chính tới khi thành công",
    "SQS đảm bảo gửi ít nhất một lần nên worker phải đặt visibility timeout lớn hơn thời gian xử lý hoặc chủ động gia hạn, chỉ xóa sau khi lưu trạng thái bền vững và dùng khóa idempotency chống trùng. Các message thất bại liên tiếp cần đẩy vào DLQ để kiểm tra và phát lại sau khi sửa lỗi."
  ],
  "q117": [
    "Khi chạy ứng dụng Laravel trên ECS Fargate cần đọc ghi S3 và SQS, việc gán IAM Role cho task khác gì so với đặt IAM Access Key trong tệp .env, và phân biệt hai loại role của ECS thế nào?",
    "Task role cấp quyền tạm thời cho ứng dụng gọi S3 và SQS. Execution role cho phép ECS kéo image và ghi log",
    "Execution role cấp quyền S3 và SQS cho mã nguồn PHP bên trong container, còn task role chỉ dùng để ECS agent tải biến môi trường từ Secrets Manager",
    "Task role thực chất vẫn lưu ngầm cặp Access Key tĩnh vào biến môi trường của container nhưng được mã hóa cứng trong image thay vì ghi vào tệp .env",
    "Chỉ cần gắn một IAM Role duy nhất với quyền AdministratorAccess cho cả ECS agent lẫn ứng dụng vì môi trường container đã cách ly hoàn toàn mạng ngoài",
    "Dùng IAM role trên ECS giúp AWS SDK tự nhận thông tin xác thực tạm thời có vòng đời ngắn thay vì lưu khóa tĩnh dễ rò rỉ trong .env. Trong đó execution role dành cho hạ tầng ECS agent kéo image hoặc ghi log, còn task role dành cho chính mã nguồn ứng dụng thực thi theo quyền tối thiểu."
  ],
  "q118": [
    "Cần cấu hình Auto Scaling riêng biệt cho cụm ECS API và cụm ECS SQS worker. Lựa chọn bộ chỉ số kích hoạt và giới hạn an toàn nào là hợp lý nhất?",
    "Scale API theo số request mỗi target, CPU và độ trễ. Scale worker theo số backlog trên mỗi task và tuổi message, đồng thời chặn trần theo giới hạn kết nối DB và quota bên thứ ba",
    "Cấu hình cả API lẫn worker cùng scale duy nhất theo phần trăm RAM sử dụng và đặt max capacity không giới hạn để đảm bảo không bao giờ nghẽn hàng đợi",
    "Scale API theo tổng dung lượng ổ đĩa container và scale worker theo số request đi qua ALB nhằm giữ hai tầng luôn tăng giảm đồng bộ với nhau",
    "Chỉ dựa vào CPU trung bình của worker để tăng số lượng task SQS vì tác vụ đợi phản hồi HTTP hoặc I/O cơ sở dữ liệu luôn làm CPU đạt 100%",
    "API phản ánh tải qua lưu lượng request trên từng target, CPU và độ trễ thực tế, trong khi worker thường bị nghẽn I/O nên cần bám theo lượng tồn đọng backlog mỗi task và tuổi của message lâu nhất. Dù scale theo chỉ số nào vẫn phải đặt ngưỡng tối đa phù hợp với sức chịu đựng kết nối của DB và hạn mức API đối tác."
  ],
  "q119": [
    "Khi lập kế hoạch sao lưu cho cơ sở dữ liệu sản phẩm với yêu cầu mất dữ liệu tối đa 5 phút (RPO) và thời gian khôi phục dịch vụ dưới 30 phút (RTO), kiến trúc nào đáp ứng đúng mục tiêu?",
    "Bật Point-in-Time Recovery kết hợp snapshot định kỳ và phương án dự phòng phù hợp, đồng thời diễn tập khôi phục định kỳ để đo thời gian phục hồi thực tế",
    "Chỉ cần tạo bản snapshot tự động mỗi đêm một lần vì bản sao lưu hàng ngày luôn đảm bảo khôi phục toàn bộ dữ liệu phát sinh tới thời điểm sự cố",
    "Chỉ cần cấu hình Multi-AZ failover vì cơ chế chuyển vùng tự động thay thế hoàn toàn nhu cầu sao lưu dữ liệu và bảo vệ khỏi lỗi xóa nhầm bảng từ ứng dụng",
    "Lưu bản dump SQL lên cùng máy chủ chứa cơ sở dữ liệu hàng tuần và ước lượng thời gian khôi phục trên giấy dựa theo dung lượng ổ đĩa đang dùng",
    "RPO giới hạn độ trễ dữ liệu có thể mất nên đòi hỏi công nghệ như Point-in-Time Recovery thay vì chỉ chụp snapshot theo ngày, trong khi RTO quyết định tốc độ phục hồi nên cần cơ chế dự phòng tương xứng. Mọi mục tiêu RPO/RTO chỉ đáng tin cậy khi đã kiểm chứng qua diễn tập restore thực tế."
  ],
  "q120": [
    "Hóa đơn AWS tháng này bất ngờ tăng gấp đôi so với tháng trước dù lượng người dùng tăng nhẹ. Quy trình điều tra và tối ưu chi phí nào nên thực hiện đầu tiên?",
    "Dùng Cost Explorer phân rã chi phí theo dịch vụ, region và tag. Đối chiếu đợt deploy, lưu lượng NAT Gateway, thời hạn giữ log và tài nguyên nhàn rỗi trước khi mua gói cam kết",
    "Mua ngay Savings Plans hoặc Reserved Instances dài hạn cho toàn bộ mức chi tiêu hiện tại để giảm tức thì đơn giá theo giờ trước khi tìm nguyên nhân tăng tải",
    "Tắt đồng loạt tất cả các Read Replica và xóa toàn bộ snapshot cơ sở dữ liệu cũ để cắt nhanh phần chi phí lưu trữ mà không cần kiểm tra nguồn phát sinh",
    "Chỉ kiểm tra số lượng instance EC2 đang bật trong một region mặc định vì chi phí truyền dữ liệu qua NAT Gateway hay lưu log CloudWatch thường không đáng kể",
    "Phân tích Cost Explorer theo service, region và tag giúp khoanh vùng chính xác nguồn đội chi phí như lưu lượng NAT Gateway, log giữ quá lâu hoặc tài nguyên dư thừa sau deploy. Cần tối ưu lãng phí và tính chi phí mỗi đơn vị trước khi khóa ngân sách vào các gói cam kết dài hạn."
  ],
  "q121": [
    "Một kỹ sư PHP chuẩn bị ứng tuyển công việc mới tự hỏi khi nào nên đầu tư học sâu Kubernetes và Terraform thay vì chỉ dùng Docker Compose. Thời điểm nào là hợp lý nhất?",
    "Khi JD nêu yêu cầu cụ thể hoặc nhóm dự án chuẩn bị giao quyền trực tiếp quản lý hạ tầng production",
    "Ngay khi mới bắt đầu học viết Dockerfile vì mọi dự án PHP hiện đại đều bắt buộc chạy trên cụm Kubernetes",
    "Chỉ khi chuyển hẳn sang vai trò vận hành hệ thống toàn thời gian và ngừng tham gia phát triển mã nguồn",
    "Khi muốn thay thế hoàn toàn Composer bằng công cụ tự động hóa kiểm thử đơn vị ngay trên máy lập trình viên",
    "Học công cụ hạ tầng tốn nhiều công sức vận hành nên chỉ thực sự hiệu quả khi gắn với nhu cầu nhóm hoặc yêu cầu tuyển dụng rõ ràng. Khi đó mới có bối cảnh thực hành các khái niệm như state locking, drift hay readiness probe."
  ],
  // s12
  "q122": [
    "Trong bài toán tìm hai giá có tổng bằng ngân sách và trả về hai chỉ số khác nhau (ví dụ mảng [5, 5] với tổng 10), vì sao cần tra cứu target - x trong hash map trước khi lưu x?",
    "Để phần tử hiện tại không tự ghép cặp với chính nó nhưng vẫn ghép được với phần tử trùng giá trị đứng trước",
    "Để đảm bảo dung lượng bộ nhớ của hash map luôn nhỏ hơn một nửa kích thước mảng đầu vào trong mọi tình huống",
    "Để tự động sắp xếp cặp chỉ số kết quả theo thứ tự giảm dần mà không cần thêm bất kỳ phép so sánh nào",
    "Để tránh lỗi xung đột khóa khi mảng đầu vào có chứa số âm hoặc có giá trị bằng không tại chỉ số đầu tiên",
    "Nếu lưu x vào map trước khi tra cứu, trường hợp target bằng 2 lần x sẽ tự khớp với chính chỉ số đang duyệt. Kiểm tra trước khi lưu vừa ngăn trùng chỉ số vừa giữ được độ phức tạp trung bình O(n)."
  ],
  "q123": [
    "Các khoảng đặt phòng [start, end) có start < end và đã sắp theo start tăng dần. Điều kiện nào vừa cần vừa đủ để hai khoảng liên tiếp chồng nhau và cách gộp nào đúng?",
    "start kế tiếp nhỏ hơn end hiện tại, khi đó mở rộng end hiện tại thành giá trị lớn hơn giữa hai end",
    "start kế tiếp nhỏ hơn hoặc bằng end hiện tại, khi đó luôn gán lại end hiện tại bằng end kế tiếp",
    "end kế tiếp nhỏ hơn end hiện tại, khi đó gộp ngay hai khoảng mà không cần kiểm tra giá trị start",
    "start kế tiếp bằng đúng start hiện tại, còn trường hợp nhỏ hơn end hiện tại chỉ là hai khoảng kề nhau",
    "Với khoảng nửa mở [start, end), trường hợp start kế tiếp bằng end hiện tại chỉ là sát biên chứ không trùng. Dùng max giữa hai end giúp bao phủ đúng cả trường hợp khoảng sau nằm lọt trong khoảng trước."
  ],
  "q124": [
    "Khi dùng DFS kiểm tra đồ thị danh mục cha con có bị tham chiếu vòng hay không, vì sao cần ba trạng thái (chưa thăm, đang thăm, hoàn tất) thay vì chỉ dùng hai trạng thái đã thăm và chưa thăm?",
    "Vì chỉ khi gặp lại đỉnh đang trên đường đi đệ quy hiện tại mới là chu trình, còn gặp đỉnh hoàn tất chỉ là nhánh hội tụ",
    "Vì DFS trên đồ thị có hướng sẽ suy biến về độ phức tạp bậc hai nếu thiếu bước đánh dấu trạng thái hoàn tất",
    "Vì trạng thái hoàn tất giúp phát hiện ngay các danh mục gốc bị thiếu cha mà không cần duyệt qua mọi thành phần",
    "Vì cách dùng hai trạng thái không thể phát hiện được trường hợp một danh mục tự tham chiếu đến chính bản thân nó",
    "Trong đồ thị có hướng, nhiều nhánh hợp lệ có thể trỏ vào cùng một nút đã hoàn tất nên chỉ dùng hai trạng thái sẽ báo nhầm chu trình. Trạng thái đang thăm đại diện cho ngăn xếp đệ quy hiện hành, nên gặp lại nó chắc chắn là vòng lặp."
  ],
  "q125": [
    "Cần lấy mọi đơn thuộc ba mức tổng tiền cao nhất của từng khách hàng, giữ tất cả đơn đồng giá. Truy vấn nào đúng?",
    "Dùng DENSE_RANK() phân nhóm theo user_id và chỉ sắp xếp theo total DESC, sau đó lọc hạng <= 3 ở truy vấn ngoài",
    "Dùng ROW_NUMBER() phân nhóm theo user_id, sắp xếp theo total DESC rồi lọc trực tiếp điều kiện hạng ở WHERE",
    "Dùng hàm LAG() kết hợp GROUP BY user_id để đếm số đơn có tổng tiền lớn hơn mức giá cao thứ ba của mỗi khách",
    "Dùng RANK() sắp xếp toàn bảng theo total DESC không cần PARTITION BY user_id rồi giới hạn bằng LIMIT 3 bên ngoài",
    "DENSE_RANK() theo total trong từng nhóm khách gán cùng hạng cho các đơn bằng tiền và không nhảy hạng. Lọc hạng từ 1 đến 3 có thể trả về hơn ba đơn cho một khách."
  ],
  "q126": [
    "Khi refactor một hàm PHP cũ tính giá giỏ hàng có áp thuế, coupon giảm giá và nhiều loại tiền tệ, cách thiết kế nào giúp tránh sai số dấu phẩy động và dễ kiểm thử các ca biên?",
    "Chốt thứ tự áp thuế và giảm giá, tính bằng đơn vị tiền nhỏ nhất hoặc decimal, rồi tách từng quy tắc thành hàm thuần",
    "Dùng kiểu float cho toàn bộ phép tính trung gian rồi gọi hàm làm tròn một lần duy nhất ở bước xuất hóa đơn cuối cùng",
    "Quy đổi toàn bộ giá sản phẩm về cùng một ngoại tệ theo tỷ giá cứng trong mã nguồn rồi trừ mã giảm giá trước khi tính thuế",
    "Đặt cả câu truy vấn kiểm tra hạn sử dụng coupon vào trong vòng lặp cộng đơn giá sản phẩm để giảm số lượng hàm xử lý",
    "Số thực float dễ sinh sai số nhị phân khi cộng trừ thuế và chiết khấu, nên cần tính trên đơn vị tiền nhỏ nhất hoặc kiểu decimal. Tách quy tắc thành hàm thuần giúp kiểm soát chặt thứ tự tính và kiểm thử giỏ rỗng, coupon hết hạn hay giảm quá tổng."
  ],
  "q127": [
    "Khi xây dựng API POST /orders bằng Laravel hoặc CakePHP cho tình huống nhiều người cùng đặt món hàng cuối cùng và đề phòng gửi trùng request, thiết kế nào đảm bảo an toàn dữ liệu nhất?",
    "Dùng key chống trùng, bọc việc tạo đơn và trừ tồn có điều kiện trong transaction, trả 201 khi tạo xong hoặc 409 nếu hết hàng",
    "Chạy câu lệnh SELECT kiểm tra tồn kho trước, nếu đủ thì tạo đơn ở request chính rồi đẩy tác vụ trừ kho sang queue chạy sau",
    "Bỏ qua transaction cơ sở dữ liệu để tránh khóa bảng, chỉ trả về mã HTTP 200 kèm thông báo lỗi hết hàng trong nội dung JSON",
    "Chỉ tạo khóa duy nhất trên bảng orders mà không kèm điều kiện số lượng khi cập nhật bảng sản phẩm, trả mã 500 nếu âm kho",
    "Trừ tồn kho có điều kiện bên trong transaction ngăn chặn race condition làm âm số lượng khi nhiều request tranh chấp món cuối. Key chống trùng đảm bảo việc gửi lại request không tạo ra hai đơn hàng giống nhau."
  ],
  "q128": [
    "Trong useSearch, request A vẫn hoàn tất sau AB vì hàm tải bỏ qua AbortSignal. Cách nào giữ kết quả và trạng thái của AB?",
    "Đánh dấu lượt A hết hiệu lực trong cleanup rồi kiểm tra cờ trước mọi lần cập nhật state",
    "Tăng khoảng debounce lên gấp đôi rồi cho mọi request cập nhật state ngay khi nhận được phản hồi",
    "Chỉ gọi abort() trong cleanup, sau đó để callback của mỗi request tự cập nhật cả dữ liệu lẫn lỗi",
    "Kiểm tra hiệu lực khi ghi dữ liệu nhưng luôn ghi error trong catch và tắt loading trong finally",
    "Debounce giảm số lần gửi. Cleanup chạy trước lần thực thi tiếp theo của watcher, đánh dấu lượt cũ hết hiệu lực và yêu cầu hủy. Hai promise vẫn có thể hoàn tất ngược thứ tự. Cờ live ngăn lượt cũ ghi đè data, error và loading."
  ],
  "q129": [
    "Trong hệ thống bán vé, điều kiện nào bảo đảm một ghế chỉ được bán cho một đơn khi webhook của lượt giữ trước đến muộn?",
    "Chỉ chuyển held sang sold nếu đúng mã giữ, chưa hết hạn và cập nhật được đúng một dòng",
    "Chuyển held sang sold nếu đúng ghế và thời hạn giữ hiện tại còn hiệu lực, bỏ qua mã giữ trong webhook",
    "Đặt unique trên event ID rồi chuyển ghế sang sold theo mã ghế khi nhận bất kỳ giao dịch thành công nào",
    "Đọc trạng thái held trước khi gọi cổng rồi ghi sold theo mã ghế khi có kết quả, giữ nguyên quyết định ban đầu",
    "A đã trả tiền nhưng webhook đến sau khi B mua ghế. SQL có thể ngăn bán trùng dù cổng đã thu cả hai người. Nếu không đổi được dòng nào, đối chiếu giao dịch trước khi bỏ qua webhook trùng hoặc tạo lệnh hoàn có khóa chống lặp cho lượt đã mất ghế."
  ],
  // s13
  "q130": [
    "Ở đầu buổi phỏng vấn senior PHP với yêu cầu giới thiệu bản thân trong 90 giây, cách trình bày nào truyền tải hiệu quả nhất năng lực và độ phù hợp của ứng viên?",
    "Nêu thế mạnh PHP qua một dự án, quyết định của mình, kết quả đo được và liên hệ với vị trí ứng tuyển",
    "Liệt kê lần lượt từng công ty, tên dự án và toàn bộ danh sách công nghệ đã tiếp xúc từ thời sinh viên đến thời điểm hiện tại",
    "Tập trung kể chi tiết các sở thích cá nhân ngoài giờ làm việc và chỉ nhắc lướt qua tên ngôn ngữ lập trình dùng ở dự án gần nhất",
    "Trình bày chi tiết sơ đồ cơ sở dữ liệu của dự án cũ trong 5 phút đầu để chứng minh năng lực mà không liên hệ vị trí ứng tuyển",
    "Thời lượng 90 giây đòi hỏi chọn lọc đúng trọng tâm gồm chuyên môn cốt lõi, dấu ấn quyết định cá nhân và kết quả đo được. Việc kết nối kinh nghiệm đó với bài toán của công ty cho thấy sự chuẩn bị kỹ cho vai trò mới."
  ],
  "q131": [
    "Khi nhà tuyển dụng hỏi vì sao bạn nghỉ công việc trước và đang tìm kiếm cơ hội mới, cách trả lời nào giữ được sự chuyên nghiệp và tạo niềm tin?",
    "Nêu lý do thực tế ở mức phù hợp, việc đang làm trong giai đoạn chuyển tiếp và tiêu chí chọn công việc tiếp theo",
    "Kể tường tận mọi bất đồng cá nhân với quản lý trực tiếp cũ để chứng minh bản thân hoàn toàn không có lỗi khi rời công ty",
    "Trả lời ngắn gọn là chỉ muốn tìm nơi trả lương cao hơn đáng kể mà không đề cập đến định hướng chuyên môn hay tiêu chí công việc",
    "Bổ sung thêm một vài vai trò kiến trúc chưa từng trực tiếp đảm nhận để lý do chuyển việc nghe có vẻ hợp lý và thuyết phục hơn",
    "Trình bày trung thực có chừng mực kết hợp mục tiêu nghề nghiệp rõ ràng giúp nhà tuyển dụng đánh giá độ khớp lâu dài. Chia sẻ thêm hoạt động trau dồi trong giai đoạn chuyển tiếp cũng thể hiện tinh thần chủ động."
  ],
  "q132": [
    "Khi kể về một sự cố production bạn từng chịu trách nhiệm trong phỏng vấn hành vi, cách cấu trúc câu chuyện nào thể hiện rõ năng lực cấp senior?",
    "Kể theo STAR, tách rõ phần mình làm và nhóm, nêu cách giảm ảnh hưởng, cập nhật khách hàng, tìm nguyên nhân và kiểm tra phòng ngừa",
    "Nhấn mạnh lỗi cấu hình ban đầu do thành viên khác gây ra và khẳng định bản thân không liên quan đến nhánh mã nguồn phát sinh sự cố",
    "Kể nhanh việc khởi động lại máy chủ giúp hệ thống chạy lại bình thường mà bỏ qua bước điều tra gốc rễ và biện pháp ngăn tái diễn",
    "Gộp toàn bộ công sức khắc phục của cả đội vận hành thành hành động cá nhân để câu chuyện xử lý sự cố nghe có quy mô lớn hơn",
    "Khung STAR kết hợp việc tách bạch vai trò cá nhân giúp người phỏng vấn thấy rõ đóng góp thực chất của bạn. Đề cập đầy đủ từ giảm thiệt hại, giao tiếp đến kiểm chứng biện pháp phòng ngừa chứng tỏ tư duy làm chủ hệ thống."
  ],
  "q133": [
    "Khi được hỏi về lần từng phản đối một quyết định kỹ thuật của tech lead, cách ứng xử và diễn đạt nào cho thấy tư duy cộng tác tốt?",
    "Nêu mục tiêu, so sánh theo cùng tiêu chí, thử ở quy mô nhỏ rồi ghi nhận và cùng thực hiện quyết định chung",
    "Giữ im lặng hoàn toàn trong buổi thảo luận kỹ thuật để tránh va chạm, sau đó tự ý triển khai giải pháp của riêng mình vào nhánh code",
    "Bảo vệ quan điểm cá nhân đến cùng và từ chối tham gia triển khai nếu tech lead không thay đổi quyết định theo hướng bạn đề xuất",
    "Báo cáo thẳng lên quản lý cấp cao ngay khi thấy khác biệt quan điểm ban đầu mà chưa trao đổi kỹ thuật trực tiếp với tech lead",
    "Đặt các phương án lên cùng một hệ tiêu chí và dùng thử nghiệm nhỏ để kiểm chứng giúp phản biện mang tính xây dựng thay vì cảm tính. Ghi nhận quyết định và đồng lòng thực thi sau khi chốt giúp giữ nhịp độ của cả nhóm."
  ],
  "q134": [
    "Giữa dự án, bạn phát hiện khối lượng công việc hiện tại không thể hoàn thành kịp deadline mà vẫn đảm bảo chất lượng. Kỹ sư senior nên xử lý thế nào?",
    "Làm rõ phần bắt buộc và rủi ro, đề xuất giảm phạm vi hoặc đổi mốc rồi thống nhất sớm với các bên",
    "Bỏ qua toàn bộ bước viết kiểm thử tự động và đánh giá mã nguồn ở tuần cuối để cố gắng đưa kịp tính năng lên production đúng ngày hẹn",
    "Tự ý cắt giảm một số chức năng phức tạp mà không thông báo với product để giữ cho hệ thống vẫn hoàn thành kịp mốc thời gian cũ",
    "Đợi đến sát ngày phát hành mới báo cáo nguy cơ trễ hạn nhằm tránh gây áp lực tâm lý sớm cho đội ngũ quản lý trong quá trình làm việc",
    "Phát hiện và trao đổi sớm với các lựa chọn đánh đổi rõ ràng giúp product chủ động chốt lại tiêu chí phát hành an toàn. Giấu rủi ro hoặc tự ý cắt tính năng đều dẫn đến mất niềm tin và sự cố sau phát hành."
  ],
  "q135": [
    "Khi nhà tuyển dụng hỏi cách bạn đánh giá và kèm cặp lập trình viên junior, câu trả lời nào vừa thực tế vừa đảm bảo chuẩn mực nghề nghiệp?",
    "Nêu một kỹ năng cụ thể đã kèm qua pair và phản hồi trên PR, giao việc tăng dần và dấu hiệu tự làm được mà vẫn giữ riêng tư đồng nghiệp",
    "Nêu đích danh đồng nghiệp junior từng mắc nhiều lỗi sơ đẳng và kể lại cách bạn tự tay viết lại toàn bộ mã nguồn thay họ cho kịp tiến độ",
    "Giao ngay các phần lõi kiến trúc phức tạp nhất trong tuần đầu mà không hướng dẫn gì để buộc người mới tự xoay xở và trưởng thành nhanh",
    "Phê duyệt nhanh mọi pull request của junior trên hệ thống mà không góp ý chi tiết để giữ bầu không khí làm việc luôn thoải mái",
    "Kèm cặp hiệu quả thể hiện qua lộ trình nâng dần mức độ tự chủ cùng các phản hồi cụ thể trong quá trình làm việc chung. Việc không nêu danh tính thật của đồng nghiệp thể hiện sự tôn trọng và chuyên nghiệp."
  ],
  "q136": [
    "Để thuyết phục bộ phận product ưu tiên thời gian trả nợ kỹ thuật cho một module xuống cấp, cách tiếp cận nào có sức nặng nhất?",
    "Quy đổi nợ kỹ thuật thành chi phí, thời gian hoặc rủi ro và đề xuất một bước nhỏ có thể đo hiệu quả",
    "Đề nghị dừng toàn bộ tính năng kinh doanh trong một quý để viết lại cả hệ thống theo công nghệ mới mà không đưa ra chỉ số đo lường",
    "Chỉ giải thích về vẻ đẹp của mã nguồn sạch và nhấn mạnh rằng cấu trúc cũ đang khiến đội ngũ kỹ sư cảm thấy chán nản khi bảo trì",
    "Âm thầm cộng thêm thời gian viết lại toàn bộ module cũ vào ước lượng của các đầu việc tính năng nhỏ mà không bàn trước với product",
    "Ước lượng số giờ tiết kiệm mỗi tháng từ tần suất thay đổi và công sức giảm được mỗi lần. Nếu mức tiết kiệm bằng 0, không thể thu hồi chi phí bằng cách này. Có thể đề xuất thử ở phạm vi nhỏ để đo thêm tác động đến rủi ro hoặc tỷ lệ lỗi."
  ],
  "q137": [
    "Khi ứng tuyển vị trí có dùng AWS nhưng bạn mới chỉ thực hành qua bài lab cá nhân chứ chưa vận hành production thật, bạn nên trả lời thế nào?",
    "Tách rõ phần đã trực tiếp làm, phần từng quan sát và bài lab, liên hệ hạ tầng tương đương rồi nêu cách kiểm chứng và nhờ review lần đầu",
    "Khẳng định đã tự tay vận hành cụm AWS production nhiều năm vì các khái niệm máy chủ ảo và mạng trên nền tảng đám mây đều giống nhau",
    "Chỉ trả lời ngắn gọn là chưa từng sử dụng rồi dừng lại ngay vì cho rằng kinh nghiệm dựng bài lab cá nhân không có giá trị thực tế",
    "Liệt kê hàng loạt tên dịch vụ AWS vừa ghi nhớ đêm trước như một phần kiến trúc hệ thống bạn đã trực tiếp xây dựng tại công ty cũ",
    "Minh bạch ranh giới giữa thực hành lab và kinh nghiệm production giúp đánh giá đúng năng lực hiện tại. Liên hệ kiến thức triển khai tương đương cùng thái độ cẩn trọng nhờ review ở lần chạy thật đầu tiên cho thấy sự tin cậy."
  ],
  "q138": [
    "Cuối buổi phỏng vấn, khi nhà tuyển dụng mời đặt câu hỏi ngược lại, nhóm câu hỏi nào giúp bạn đánh giá thực chất môi trường kỹ thuật của đội ngũ?",
    "Hỏi kỳ vọng 90 ngày, phiên bản framework, quyền quyết định kiến trúc, quy trình review, tần suất deploy, lịch trực và ví dụ xử lý sự cố",
    "Chỉ hỏi về số ngày nghỉ phép hàng năm, trợ cấp ăn trưa tại văn phòng và thời gian thử việc kéo dài bao lâu trước khi kết thúc buổi nói chuyện",
    "Không đặt bất kỳ câu hỏi nào cho người phỏng vấn vì cho rằng mọi thông tin cần thiết đã được ghi đầy đủ trong bản mô tả công việc ban đầu",
    "Chỉ tập trung hỏi mức lương trần công ty có thể chi trả và chính sách xét tăng thu nhập định kỳ mà bỏ qua quy trình vận hành kỹ thuật",
    "Các câu hỏi về mục tiêu 90 ngày, tần suất phát hành và cách nhóm xử lý một sự cố gần đây phản ánh trung thực mức độ trưởng thành kỹ thuật. Điều này giúp ứng viên nhận biết rõ phạm vi tự chủ và văn hóa làm việc trước khi gia nhập."
  ],
  // s14
  "q139": [
    "API Node.js phản hồi chậm dù truy vấn DB nhanh. Nên kiểm tra giả thuyết event loop bị chặn như thế nào?",
    "So độ trễ event loop và p99 API theo tiến trình, đối chiếu CPU profile, GC và giới hạn CPU khi độ trễ tăng",
    "Tăng kích thước connection pool cơ sở dữ liệu lên gấp bốn lần và theo dõi dung lượng RAM trống để kiểm tra xem độ trễ API có giảm hay không",
    "Thêm từ khóa async vào toàn bộ các hàm xử lý nội bộ vì mọi hàm đánh dấu async đều tự động chạy trên luồng nền riêng biệt ngoài event loop",
    "Đặt bộ đếm thời gian console.time quanh các câu SQL rồi đối chiếu nhật ký của reverse proxy Nginx để tìm gói tin bị trễ ở tầng kết nối mạng",
    "Độ trễ event loop và p99 API cùng tăng là dấu hiệu cần điều tra. Đối chiếu CPU profile với thời gian GC và tình trạng bị giới hạn CPU. Sau đó thay đổi một yếu tố, chẳng hạn kích thước JSON, rồi đo lại ở cùng mức tải."
  ],
  "q140": [
    "Trong hệ thống Node.js, tình huống nào nên tách tác vụ sang một nhóm worker_threads thay vì xử lý trực tiếp trên event loop?",
    "Khi xử lý các phép tính JavaScript nặng CPU trên luồng chính. Còn truy vấn mạng bất đồng bộ chỉ cần giới hạn số yêu cầu đang chạy theo dịch vụ đích",
    "Khi ứng dụng cần gửi hàng nghìn truy vấn HTTP hoặc đọc cơ sở dữ liệu bất đồng bộ cùng lúc tới các hệ thống bên ngoài đang phản hồi chậm",
    "Khi muốn chia sẻ trực tiếp các kết nối TCP đang mở và biến cục bộ thông thường giữa các luồng mà không cần cơ chế truyền thông điệp",
    "Khi muốn giảm độ trễ cho mọi API CRUD thông thường bằng cách khởi tạo một worker thread mới cho từng request HTTP vừa đi vào máy chủ",
    "Event loop xử lý I/O mạng bất đồng bộ rất tốt nếu biết kiểm soát mức đồng thời phù hợp với dịch vụ đích. Ngược lại, các phép tính JavaScript tiêu tốn nhiều CPU sẽ làm treo toàn bộ tiến trình nếu không được chuyển sang nhóm worker."
  ],
  "q141": [
    "Khi xuất file báo cáo vài GB bằng Node.js stream nhưng ổ đĩa ghi chậm khiến RAM tăng liên tục, cơ chế backpressure giải quyết vấn đề như thế nào?",
    "Báo hiệu cho nguồn đọc tạm dừng hoặc giảm tốc khi bộ đệm đích đầy và nối qua pipeline để truyền điều tiết",
    "Tự động nén dữ liệu thành từng khối nhỏ hơn trên RAM trước khi đẩy xuống luồng ghi ra ổ đĩa",
    "Tăng giới hạn heap của tiến trình Node.js để giữ toàn bộ dữ liệu chờ ghi mà không làm nghẽn luồng",
    "Chuyển toàn bộ luồng đọc sang cơ chế đồng bộ để khóa tiến trình cho đến khi ổ đĩa ghi xong",
    "Backpressure cho phép luồng đích báo hiệu ngược lại để luồng nguồn tạm ngưng đọc khi bộ đệm nội bộ đầy. Dùng stream.pipeline giúp lan truyền tín hiệu điều tiết này qua các chặng và xử lý lỗi tập trung."
  ],
  "q142": [
    "Dùng Promise.race kèm bộ đếm timeout để ngắt lời gọi fetch đã ném lỗi quá hạn, nhưng server vẫn thấy kết nối HTTP tiếp tục chạy. Nguyên nhân và cách xử lý đúng là gì?",
    "Promise.race không hủy tác vụ. Truyền signal cho fetch rồi gọi abort() khi hết hạn",
    "Promise.race chỉ hủy khi dùng với Promise.allSettled. Cần bọc thêm try-catch quanh hàm gọi để đóng socket",
    "Bộ đếm timeout chạy trên microtask nên luôn trễ. Cần đặt timeout bằng setImmediate để ngắt kết nối ngay",
    "Fetch mặc định giữ kết nối mở ở tầng keep-alive. Cần tắt keep-alive bằng header để Promise.race tự hủy",
    "Promise.race chỉ giải quyết hoặc từ chối Promise trả về cho bên gọi chứ không tác động lên tác vụ I/O nền. Truyền AbortSignal vào fetch và gọi abort() khi hết giờ mới gửi tín hiệu hủy thực sự xuống tầng mạng."
  ],
  "q143": [
    "API Node.js xử lý hàng trăm request đồng thời qua nhiều bước await và cần gắn đúng request ID vào mọi dòng log mà không truyền tham số thủ công. Giải pháp chuẩn là gì?",
    "Dùng AsyncLocalStorage.run tạo ngữ cảnh riêng cho từng request rồi gọi getStore tại hàm ghi log",
    "Lưu request ID vào một biến cấp module rồi gán lại ở đầu mỗi middleware xử lý",
    "Gắn request ID vào process.env theo tên hàm để các bước await sau tự đọc lại giá trị",
    "Dùng WeakMap khóa theo hàm callback rồi truy xuất lại sau mỗi lần Promise được giải quyết",
    "AsyncLocalStorage.run cô lập ngữ cảnh bất đồng bộ theo chuỗi tác vụ con của từng request, nên các lần await xen kẽ không làm lẫn dữ liệu. Biến dùng chung ở cấp module sẽ bị request đến sau ghi đè ngay khi request trước nhường luồng tại await."
  ],
  "q144": [
    "Khi Kubernetes gửi tín hiệu SIGTERM để thay thế pod API Node.js đang xử lý đơn hàng, trình tự tắt an toàn là gì?",
    "Ngừng nhận traffic, chờ request đang chạy trong hạn cho phép, dành thời gian riêng để đóng pool DB",
    "Đóng pool DB ngay sau khi báo hết sẵn sàng, rồi đợi các request HTTP đang chạy xử lý xong trước khi thoát",
    "Ngừng nhận kết nối, đặt timer chỉ để đóng socket HTTP rồi chờ pool DB đóng xong mà không đặt thời hạn",
    "Gọi process.exit ngay khi nhận SIGTERM để bộ cân bằng tải chuyển các request đang xử lý sang pod mới",
    "Khi nhận SIGTERM, báo hết sẵn sàng và ngừng nhận kết nối mới. Giữ pool DB cho request đang chạy. Timer ép đóng kết nối HTTP chỉ giới hạn bước chờ HTTP, nên cần dành riêng thời gian đóng pool trong tổng thời gian nền tảng cho phép."
  ],
  "q145": [
    "Khi thêm trạng thái hoàn tiền mới vào quy trình thanh toán TypeScript, làm sao ép trình biên dịch báo lỗi ngay tại các hàm switch chưa xử lý trạng thái này?",
    "Dùng discriminated union cho trạng thái và gán biến ở nhánh default vào kiểu never để kiểm tra vét cạn",
    "Khai báo trạng thái bằng union chuỗi thường rồi kiểm tra bằng typeof ở nhánh default",
    "Dùng kiểu Record<string, unknown> cho trạng thái và bật cờ strictNullChecks trong tsconfig",
    "Ép kiểu biến trạng thái về any ở nhánh cuối của switch để trình biên dịch tự suy luận",
    "TypeScript thu hẹp kiểu của discriminated union qua từng nhánh case. Nếu mọi nhánh đã xử lý hết, biến ở nhánh default sẽ có kiểu never. Khi thêm trạng thái mới, kiểu còn sót không còn tương thích với never nên trình biên dịch báo lỗi ngay."
  ],
  "q146": [
    "Cần viết hàm getProp(obj, key) trong TypeScript nhận object bất kỳ và trả về giá trị đúng kiểu chính xác của trường đó thay vì union toàn bộ thuộc tính. Khai báo kiểu nào đúng?",
    "Dùng tham số kiểu K extends keyof T cho key và khai báo kiểu trả về là T[K]",
    "Khai báo key có kiểu keyof T và đặt kiểu trả về là T[keyof T] cho mọi lần gọi",
    "Khai báo key có kiểu string và dùng ReturnType<typeof obj> cho giá trị trả về",
    "Dùng K in keyof T làm tham số và khai báo giá trị trả về là Partial<T>",
    "Ràng buộc K extends keyof T giúp TypeScript giữ lại kiểu literal cụ thể của khóa truyền vào tại điểm gọi. Nhờ đó indexed access type T[K] suy ra đúng kiểu của riêng thuộc tính K thay vì union tất cả giá trị của T."
  ],
  "q147": [
    "Muốn TypeScript báo lỗi nếu object cấu hình route thiếu khóa bắt buộc nhưng vẫn giữ nguyên kiểu literal cụ thể của từng giá trị để tự suy luận, nên viết thế nào?",
    "Dùng toán tử satisfies theo interface hợp đồng và kết hợp as const nếu cần giữ literal bất biến",
    "Gán chú thích kiểu trực tiếp sau dấu hai chấm theo interface rồi ép thêm as unknown",
    "Dùng toán tử as để ép kiểu object cấu hình về interface hợp đồng ở cuối biểu thức",
    "Khai báo kiểu biến bằng Partial<Config> rồi dùng Object.freeze lúc chạy",
    "Toán tử satisfies xác thực cấu trúc theo kiểu hợp đồng mà không làm mở rộng kiểu suy ra của chính biểu thức gốc. Kết hợp thêm as const còn khóa các thuộc tính thành readonly và bảo toàn chính xác từng giá trị literal."
  ],
  "q148": [
    "Trong payload API PATCH viết bằng TypeScript, để phân biệt rạch ròi giữa không gửi trường, gửi null để xóa và gửi giá trị để cập nhật, cần thiết kế kiểu và cấu hình nào?",
    "Dùng dấu ? cho trường có thể bỏ qua, thêm | null để xóa và bật exactOptionalPropertyTypes cùng strict",
    "Dùng kiểu T | undefined cho trường muốn xóa và dùng chuỗi rỗng đại diện cho việc bỏ qua",
    "Chỉ cần bật strictNullChecks là TypeScript tự cấm truyền tường minh undefined vào trường tùy chọn",
    "Bọc payload trong Partial<T> và tắt strictFunctionTypes để cho phép truyền cả null lẫn undefined",
    "Thuộc tính tùy chọn biểu thị trường có thể vắng mặt, còn kiểu | null biểu thị lệnh xóa tường minh. Bật exactOptionalPropertyTypes cùng strict ngăn việc gán giá trị undefined tường minh ngoài hợp đồng cho trường tùy chọn."
  ],
  "q149": [
    "Khai báo kho hàng là Record<string, Product> nhưng khi đọc inventory[sku].price vẫn có thể lỗi runtime undefined mà TypeScript không cảnh báo. Làm sao khắc phục ở mức trình biên dịch?",
    "Bật cờ noUncheckedIndexedAccess cùng strict để kết quả tra cứu chỉ mục tự mang thêm undefined",
    "Đổi kiểu khai báo sang Map<string, Product> để TypeScript tự ném lỗi biên dịch nếu thiếu khóa",
    "Bật cờ strictPropertyInitialization để trình biên dịch kiểm tra mọi khóa string có thể tồn tại",
    "Dùng interface với index signature thay cho Record vì Record mặc định bỏ qua kiểm tra null",
    "Mặc định TypeScript giả định mọi khóa tra cứu trên Record<string, V> đều tồn tại giá trị V. Bật noUncheckedIndexedAccess cùng strict bổ sung undefined vào kiểu kết quả đọc theo chỉ mục, buộc nơi đọc phải kiểm tra trước khi dùng."
  ],
  "q150": [
    "Khi thiết kế hàm emit(eventName, payload) trong TypeScript để ngăn ghép nhầm tên sự kiện với sai kiểu payload ngay cả khi eventName là một biến dạng union, nên mô hình hóa tham số thế nào?",
    "Ánh xạ tên sự kiện sang payload qua một map type rồi tạo discriminated union các tuple đối số hợp lệ",
    "Khai báo eventName là keyof EventMap và payload là EventMap[keyof EventMap] làm hai tham số rời",
    "Dùng overload hàm tách riêng từng tên sự kiện nhưng vẫn nhận tham số thứ hai kiểu unknown",
    "Tạo generic K extends string cho eventName và suy ra payload bằng Record<K, object>",
    "Nếu tách rời keyof EventMap và EventMap[keyof EventMap], TypeScript mất liên kết giữa tên và payload khi truyền biến có kiểu union. Dùng tuple union ánh xạ theo từng khóa gắn chặt cặp đối số thành một đơn vị thống nhất."
  ],
  "q151": [
    "Controller NestJS gắn @Param('id', ParseIntPipe) id: number, nhưng trong AuthGuard đọc request.params.id vẫn là chuỗi string. Vì sao xảy ra hiện tượng này?",
    "Guard chạy trước pipe nên dữ liệu route param chưa được ParseIntPipe chuyển sang kiểu số",
    "ParseIntPipe chỉ biến đổi giá trị ở controller khi dùng chung với interceptor phản hồi",
    "Guard đọc dữ liệu từ ExecutionContext bản sao nên mọi thay đổi của pipe đều bị bỏ qua",
    "Kiểu number trong TypeScript chỉ áp dụng cho body DTO chứ không hỗ trợ tham số đường dẫn",
    "Theo vòng đời request của NestJS, guard thực thi trước pipe nên khi guard đọc tham số thì ParseIntPipe chưa chạy. Kiểu number trên tham số của handler chỉ mô tả giá trị mà handler nhận sau khi pipe chuyển đổi thành công."
  ],
  "q152": [
    "Trong NestJS, OrdersModule và BillingModule đều cần dùng chung một pool kết nối Redis duy nhất. Cách cấu hình DI nào tránh việc khởi tạo thành hai pool riêng biệt?",
    "Đăng ký provider tại một RedisModule, export token đó rồi import RedisModule vào cả hai module dùng",
    "Khai báo cùng một factory provider trong mảng providers của cả OrdersModule và BillingModule",
    "Dùng useClass trỏ tới cùng lớp RedisClient ở cả hai module để NestJS tự gộp thành singleton",
    "Đánh dấu lớp RedisClient với Scope.TRANSIENT để container chia sẻ chung instance qua nhiều module",
    "Đăng ký lại provider ở hai module khác nhau sẽ tạo ra hai instance riêng theo từng phạm vi module. Chỉ khi định nghĩa một lần ở module chung, export token rồi import module đó vào các nơi sử dụng thì tất cả mới dùng chung một singleton."
  ],
  "q153": [
    "Sau khi đổi một TenantContext provider sang Scope.REQUEST trong NestJS, hệ thống ghi nhận số lượng instance service và controller được khởi tạo tăng vọt theo mỗi request. Cơ chế nào gây ra điều này?",
    "Các lớp phụ thuộc trực tiếp hoặc gián tiếp vào TenantContext cũng chuyển sang phạm vi request",
    "NestJS tự động chuyển toàn bộ module chứa provider đó sang chế độ khởi tạo mới trên mỗi request",
    "Scope.REQUEST khiến container không giải phóng bộ nhớ sau khi request kết thúc nên instance tích tụ",
    "Khi có provider request-scoped, mọi controller trong ứng dụng đều bị tắt cơ chế singleton mặc định",
    "Trong cây phụ thuộc của NestJS, bất kỳ service hay controller nào phụ thuộc vào một provider có Scope.REQUEST cũng tự động trở thành request-scoped. Hệ quả là cả chuỗi lớp phụ thuộc phía trên đều có thể được khởi tạo lại cho từng request."
  ],
  "q154": [
    "OrdersService và BillingService trong NestJS đang phải dùng forwardRef vì gọi chéo lẫn nhau trong quy trình thanh toán. Giải pháp kiến trúc nào loại bỏ triệt để vòng phụ thuộc này?",
    "Tách luồng điều phối sang một CheckoutService riêng ở tầng trên để gọi tuần tự hai service nghiệp vụ",
    "Chuyển cả hai service sang Scope.REQUEST để NestJS trì hoãn việc giải quyết phụ thuộc lúc khởi động",
    "Đăng ký cả OrdersService và BillingService làm global module để bỏ qua bước kiểm tra vòng lặp",
    "Gộp toàn bộ logic của BillingService vào OrdersModule và tiêm thông qua tên token chuỗi",
    "Vòng phụ thuộc thường xuất phát từ việc hai service miền cùng ôm vai trò điều phối quy trình chung. Đưa trình tự checkout lên một CheckoutService điều phối giúp OrdersService và BillingService tách bạch và chỉ lo nghiệp vụ riêng."
  ],
  "q155": [
    "Trong NestJS, lines: LineDto[] đã có @IsArray() và @ArrayNotEmpty(). LineDto.quantity có @IsInt() và @Min(1). Khi dùng ValidationPipe, cần thêm gì để từ chối cả số lượng âm lẫn mảng lồng như [[]]?",
    "@Type(() => LineDto), @ValidateNested({ each: true }) và @IsObject({ each: true })",
    "@Type(() => LineDto) và @ValidateNested({ each: true }), giữ nguyên kiểm tra mảng ngoài",
    "@Type(() => LineDto) và @IsObject({ each: true }), bật transform để tự kiểm tra quantity",
    "@ValidateNested({ each: true }) và @ArrayNotEmpty(), chỉ dựa vào kiểu LineDto[] để tạo DTO",
    "@Type tạo LineDto cho dữ liệu nhận vào. @ValidateNested chạy các rule của LineDto và hỗ trợ cả mảng nhiều chiều. @IsObject({ each: true }) yêu cầu từng phần tử trực tiếp của lines là object, nên loại được cả trường hợp lines chứa một mảng rỗng."
  ],
  "q156": [
    "Một controller NestJS gắn metadata quyền mặc định ở cấp class, nhưng một route bên trong cần ghi đè bằng danh sách quyền riêng. Cách đọc Reflector nào trong guard bảo đảm quyền ở route được ưu tiên?",
    "Gọi reflector.getAllAndOverride với mảng đích truyền context.getHandler() trước context.getClass()",
    "Gọi reflector.getAllAndMerge với mảng đích truyền context.getClass() trước context.getHandler()",
    "Gọi reflector.get chỉ truyền context.getClass() vì NestJS tự gộp metadata của handler vào class",
    "Gọi reflector.getAllAndOverride với mảng đích truyền context.getClass() trước context.getHandler()",
    "getAllAndOverride trả về giá trị đầu tiên khác undefined theo thứ tự đã truyền. Khi handler đứng trước class, cả danh sách rỗng [] ở handler cũng ghi đè quyền mặc định. Guard cần quy định rõ cách xử lý trường hợp này."
  ],
  "q157": [
    "Interceptor đo thời gian xử lý trong NestJS ghi log ở callback tap(next) nên mọi request ném HttpException đều không có log thời gian. Cần đổi sang toán tử RxJS nào?",
    "Thay bằng toán tử finalize để chạy logic đo thời gian khi luồng hoàn tất, lỗi hoặc bị hủy",
    "Dùng toán tử map phía trước tap để chuyển ngoại lệ thành giá trị bình thường trước khi ghi log",
    "Đặt thêm một toán tử tap trước next.handle() để ghi nhận thời điểm kết thúc request",
    "Chuyển callback của tap sang hàm async để tự bắt mọi lỗi bất đồng bộ phát ra từ controller",
    "Callback next của tap chỉ chạy khi luồng phát ra giá trị thành công và sẽ bị bỏ qua nếu có lỗi xảy ra trước đó. Toán tử finalize luôn thực thi khi Observable hoàn tất, phát lỗi hoặc bị hủy đăng ký."
  ],
  "q158": [
    "Unit test gọi trực tiếp method của controller NestJS đều pass nhưng khi client gọi API thật lại trả về 400 Bad Request. Cách viết test nào phát hiện đúng lỗi ở tầng tích hợp?",
    "Khởi tạo app NestJS test, gửi HTTP thật qua routing, guard, pipe và dùng overrideProvider giả lập dịch vụ ngoài",
    "Tiêm trực tiếp DTO vào constructor của controller trong unit test rồi gọi lại hàm xử lý",
    "Dùng jest.spyOn thay thế phương thức validate của controller để ép trả về mã lỗi mong muốn",
    "Khởi tạo module với Test.createTestingModule rồi lấy instance service gọi thẳng vào database thật",
    "Gọi trực tiếp hàm controller bỏ qua hoàn toàn vòng đời HTTP của NestJS như routing, guard và ValidationPipe. Gửi HTTP vào ứng dụng đã khởi tạo kết hợp overrideProvider ở biên tích hợp giúp tái hiện đúng lỗi 400 mà vẫn cô lập được dịch vụ ngoài."
  ],
  // s15
  "q159": [
    "Trong React, người dùng bấm nút 'Thêm 2' gọi hai lần setCount(count + 1) liên tiếp trong cùng một handler nhưng số lượng giỏ hàng chỉ tăng 1. Vì sao và sửa thế nào?",
    "Hai lần đọc cùng snapshot. Dùng hai lần setCount(c => c + 1) để mỗi lần nhận giá trị mới nhất trong hàng đợi",
    "React tự động hủy lệnh gọi setState thứ hai nếu trùng tên hàm. Phải tách sang hai useEffect riêng",
    "State được cập nhật bất đồng bộ nhưng chỉ cho phép thay đổi một lần mỗi giây. Cần bọc trong setTimeout",
    "Giá trị count bị mất tham chiếu sau lệnh đầu. Phải lưu tạm vào biến let cục bộ rồi mới gọi setCount",
    "Mỗi lần render cung cấp một giá trị state cố định cho handler nên hai lệnh setCount(count + 1) đều yêu cầu thay bằng cùng một giá trị. Truyền updater function setCount(c => c + 1) giúp React tính toán nối tiếp trên giá trị mới nhất trong hàng đợi."
  ],
  "q160": [
    "Trong ứng dụng React, khi chọn sang khách hàng khác trên danh sách nhưng component form chi tiết vẫn giữ nguyên ghi chú đang gõ dở của người trước. Cách sửa chuẩn theo cơ chế React là gì?",
    "Gắn thuộc tính key={customer.id} vào component form để React hủy và khởi tạo lại state khi đổi khách hàng",
    "Đặt key={Math.random()} vào thẻ form để component luôn được dựng mới sau mỗi lần gõ phím",
    "Chuyển dữ liệu ghi chú từ useState sang biến ngoài component để giữ đồng bộ theo khách hàng",
    "Dùng useMemo bọc quanh component form với mảng phụ thuộc là toàn bộ danh sách khách hàng",
    "React giữ lại state nội bộ khi cùng loại component vẫn nằm ở cùng vị trí và có cùng key. Dùng ID ổn định của khách hàng làm key cho phần form cần đặt lại sẽ buộc React hủy bản cũ và khởi tạo state mới khi đổi khách hàng."
  ],
  "q161": [
    "Người dùng gõ tìm kiếm nhanh khiến phản hồi cũ trả về sau ghi đè kết quả mới trong useEffect. Cách xử lý race condition triệt để nhất là gì?",
    "Hủy request khi cleanup và kiểm tra lượt tìm còn hiệu lực trước khi cập nhật cả dữ liệu lẫn lỗi",
    "Dùng debounce 300ms cho từ khóa tìm kiếm để đảm bảo trình duyệt không bao giờ gửi hai request chồng chéo nhau",
    "Hủy request cũ trong cleanup của useEffect và bỏ qua không cần kiểm tra trạng thái nếu nhánh catch bắt được lỗi mạng",
    "Lưu kết quả vào ref thay vì state để React tự động bỏ qua các phản hồi đến muộn từ những lần gọi API trước đó",
    "Debounce chỉ giảm tần suất gửi nhưng không ngăn được phản hồi mạng đến lệch thứ tự. Kết hợp hủy request qua AbortController cùng cờ hiệu lực cho cả nhánh thành công và lỗi đảm bảo effect cũ không thể ghi đè UI."
  ],
  "q162": [
    "Khi bật React StrictMode ở môi trường phát triển, log server cho thấy client mở kết nối WebSocket hai lần lúc mount. Nguyên nhân và cách xác minh đúng là gì?",
    "StrictMode chạy thêm một chu kỳ thiết lập và dọn dẹp effect khi phát triển. Cần kiểm tra cleanup",
    "StrictMode tự động nhân đôi toàn bộ component tree khi render lần đầu. Cần dùng ref đánh dấu đã mount để bỏ qua hẳn hàm cleanup",
    "WebSocket trong trình duyệt tự kết nối lại khi StrictMode chặn kết nối đầu tiên. Cần tắt StrictMode khi phát triển để tránh lỗi kết nối kép",
    "Effect chạy hai lần do dependency array thiếu tham chiếu socket ổn định. Cần bọc hàm khởi tạo kết nối bằng useCallback để chạy đúng một lần",
    "Ở chế độ phát triển, StrictMode cố tình mount, unmount rồi remount effect nhằm phát hiện cleanup bị thiếu hoặc không đối xứng. Nếu cleanup đóng socket đúng cách, chỉ còn một kết nối hoạt động sau khi chu kỳ kiểm tra hoàn tất."
  ],
  "q163": [
    "Mỗi hàng của bảng đã bọc React.memo, nhưng khi chọn một hàng thì toàn bộ các hàng vẫn re-render. Nguyên nhân phổ biến nhất là gì?",
    "Bảng tạo inline callback trong vòng map hoặc truyền object style mới mỗi lần render, khiến phép so sánh Object.is của memo thấy props thay đổi",
    "React.memo chỉ kiểm tra nông state nội bộ của component con chứ không so sánh tham chiếu của các props được truyền xuống từ component cha",
    "Thay đổi state ở component bảng cha sẽ luôn ép toàn bộ component con bọc memo phải render lại bất kể các props có giống hệt nhau hay không",
    "Khi dùng thuộc tính key là ID ổn định của hàng, React bỏ qua bước so sánh nông của memo để đồng bộ lại thứ tự DOM trên toàn bộ bảng",
    "React.memo so sánh từng prop theo tham chiếu bằng Object.is. Nếu component cha tạo hàm hoặc object mới trong mỗi lần render, tham chiếu mới sẽ phá vỡ memoization dù dữ liệu hàng không đổi."
  ],
  "q164": [
    "Khi người dùng gõ vào ô tìm kiếm để lọc danh sách hàng nghìn phần tử, con trỏ nhập bị khựng. Cách áp dụng useDeferredValue đúng là gì?",
    "Giữ input nhận state trực tiếp để phản hồi tức thì, đồng thời truyền giá trị từ useDeferredValue xuống phần danh sách để React ưu tiên lần gõ mới",
    "Bọc trực tiếp value của thẻ input bằng useDeferredValue để trì hoãn việc cập nhật ký tự gõ cho tới khi bộ lọc danh sách chạy xong hoàn toàn",
    "Dùng useDeferredValue thay thế hoàn toàn cho kỹ thuật debounce nhằm ngăn component lọc tính toán lại mỗi khi người dùng thay đổi một ký tự",
    "Tách phần lọc danh sách sang Web Worker thông qua useDeferredValue vì hook này tự động đẩy quá trình render JSX nặng ra khỏi luồng chính",
    "Input cần state đồng bộ để không bị giật hoặc mất chữ khi gõ, còn danh sách nhận giá trị trì hoãn có thể bị ngắt giữa chừng khi có thao tác nhập mới. Hook useDeferredValue đánh dấu phần render nặng có thể bị ngắt chứ không tạo luồng phụ hay trì hoãn input."
  ],
  "q165": [
    "Khi tích hợp một external store vào React bằng useSyncExternalStore, yêu cầu nào ở getSnapshot giúp tránh lỗi vòng lặp render vô hạn?",
    "getSnapshot phải trả cùng giá trị theo Object.is khi store chưa đổi và snapshot mới khi dữ liệu thay đổi",
    "getSnapshot phải luôn tạo một bản sao nông mới của state để React dễ dàng phát hiện thay đổi và đồng bộ giao diện kịp thời với store",
    "Hàm subscribe cần gọi ngay callback thông báo một lần bên trong chính nó để khởi tạo dữ liệu ban đầu trước khi component được mount",
    "Phải truyền thêm mảng dependencies vào tham số thứ ba của useSyncExternalStore để giới hạn số lần gọi lại hàm getSnapshot khi render",
    "React dùng Object.is để so sánh kết quả giữa các lần gọi getSnapshot trong pha render và xác định store có đổi hay không. Nếu getSnapshot luôn trả về object hoặc mảng mới dù dữ liệu chưa đổi, React sẽ liên tục kích hoạt render lại."
  ],
  "q166": [
    "Trang chi tiết đơn hàng render bằng SSR báo lỗi hydration mismatch ngay tại chuỗi ngày giờ hiển thị. Bước chẩn đoán chính xác nhất là gì?",
    "Đối chiếu HTML server trả về với kết quả render đầu phía client xem cùng timestamp có bị format khác do lệch múi giờ hoặc locale hay không",
    "Kiểm tra lại xem API lấy chi tiết đơn hàng có bị gọi lặp lại phía client làm dữ liệu timestamp thay đổi trước khi trình duyệt kịp tải bundle JS",
    "Tăng thời gian cache của CDN cho HTML tĩnh để đảm bảo timestamp từ server không bị tính lại giữa hai yêu cầu liên tiếp từ phía trình duyệt",
    "Chuyển hàm format ngày giờ vào useMemo vì thiếu ghi nhớ tham chiếu giữa server và client sẽ làm các nút text trên DOM bị React tạo lại từ đầu",
    "Hydration yêu cầu HTML từ server và cây DOM render lần đầu ở client phải khớp nhau hoàn toàn. Một timestamp giống hệt nhau vẫn tạo ra chuỗi ngày giờ khác biệt nếu server dùng múi giờ hoặc locale khác với trình duyệt người dùng."
  ],
  // sd1
  "sd1-1": [
    "Trong phỏng vấn system design có đề bài rất rộng như thiết kế sàn thương mại điện tử, trình tự triển khai hợp lý nhất trong 40 phút là gì?",
    "Chốt một luồng chính, làm rõ quy mô và yêu cầu nhất quán cùng phạm vi loại trừ, vẽ luồng thành công qua API và DB trước khi tối ưu và xử lý lỗi",
    "Liệt kê ngay toàn bộ microservices, chọn loại database cho từng dịch vụ và tính chi tiết dung lượng lưu trữ của mọi bảng dữ liệu liên quan",
    "Thiết kế chi tiết cấu hình Kubernetes, CDN, hàng đợi Kafka và cơ chế shard dữ liệu ngay từ đầu để chứng minh hệ thống chịu tải rất lớn",
    "Vẽ toàn bộ màn hình giao diện người dùng và liệt kê đầy đủ mọi tính năng phụ như gợi ý AI, chat trực tiếp trước khi thiết kế luồng lõi",
    "Đề mở rộng dễ làm mất thời gian vào chi tiết thừa nếu không khoanh vùng ngay từ đầu. Đi từ phạm vi hẹp, luồng chuẩn qua API và kho dữ liệu rồi mới bồi đắp cache, queue và kịch bản lỗi giúp kiến trúc mạch lạc và bám sát yêu cầu."
  ],
  "sd1-2": [
    "Hệ thống có 10 triệu lượt đọc mỗi ngày, giờ cao điểm gấp 5 lần trung bình, mỗi phản hồi 20 kB (chưa tính header). Băng thông đọc lúc đỉnh xấp xỉ bao nhiêu?",
    "Khoảng 11,6 MB/s (gần 93 Mb/s), tính từ mức trung bình ~116 req/s nhân hệ số đỉnh 5 thành ~579 req/s rồi nhân 20 kB",
    "Khoảng 2,3 MB/s (gần 18,5 Mb/s), vì chỉ tính theo mức trung bình ~116 req/s nhân 20 kB mà bỏ qua hệ số đỉnh giờ cao điểm",
    "Khoảng 116 MB/s (gần 928 Mb/s), do quy đổi nhầm một ngày chỉ có 8.640 giây thay vì 86.400 giây khi tính QPS trung bình",
    "Khoảng 93 MB/s (gần 744 Mb/s), do nhân giá trị 11,6 MB/s với 8 khi chuyển đơn vị nhưng lại giữ nguyên đơn vị megabyte",
    "Lấy 10.000.000 chia 86.400 giây được ~115,7 req/s. Nhân hệ số đỉnh 5 cho ~579 req/s. Nhân với 20 kB ra ~11,58 MB/s, đổi sang bit (nhân 8) đạt gần 93 Mb/s."
  ],
  "sd1-3": [
    "Trong kiến trúc web đi qua CDN trước khi về hệ thống origin dùng load balancer L4 và L7, phát biểu nào mô tả đúng vai trò và an toàn cache?",
    "DNS trỏ về điểm biên CDN để trả cache hợp lệ. Miss mới về origin qua L4 chuyển tiếp tầng transport và L7 định tuyến theo HTTP path, đồng thời tách cache công khai khỏi dữ liệu cá nhân",
    "Load balancer L4 đứng trước DNS để định tuyến theo URL path vào điểm biên CDN, còn L7 chỉ chuyển tiếp gói TCP thô tới máy chủ web và cache chung mọi phản hồi cho tiết kiệm băng thông",
    "CDN tự động giải mã cookie phiên đăng nhập của ứng dụng để phân biệt từng người dùng nên có thể bật cache mặc định chung cho cả trang tài khoản cá nhân lẫn ảnh tĩnh công khai",
    "DNS trực tiếp phân phối từng HTTP request theo đường dẫn /api và /static tới máy chủ đích phía sau, giúp loại bỏ hoàn toàn nhu cầu sử dụng load balancer L7 ở tầng origin",
    "DNS chỉ phân giải tên miền tới CDN edge. Khi cache miss mới đi tiếp qua L4 (tầng mạng và transport) rồi tới L7 (tầng HTTP hiểu host và path). Luôn phải tách riêng cache nội dung công khai để tránh rò rỉ dữ liệu cá nhân qua CDN."
  ],
  "sd1-4": [
    "Khi thiết kế API xem danh sách đơn hàng cho ứng dụng mobile (dữ liệu thêm mới liên tục) và API giao tiếp giữa các dịch vụ nội bộ cần streaming kiểu mạnh, phương án nào hợp lý nhất?",
    "Dùng REST với cursor pagination (after, limit) cho mobile, cân nhắc gRPC/Protobuf cho dịch vụ nội bộ sau khi đánh giá chi phí vận hành hai giao thức",
    "Dùng offset/limit cho mobile để tránh bỏ sót đơn mới chèn vào đầu danh sách, đồng thời ép ứng dụng mobile gọi gRPC trực tiếp qua kết nối HTTP/1.1",
    "Thống nhất dùng REST truyền JSON qua cơ chế polling 1 giây một lần giữa các dịch vụ nội bộ vì gRPC không hỗ trợ định nghĩa hợp đồng kiểu rõ ràng",
    "Dùng cursor pagination cho cả hai phía nhưng mã hóa toàn bộ tham số truy vấn mobile bằng Protobuf nhị phân để giảm hoàn toàn chi phí bảo trì hệ thống",
    "Cursor ổn định giúp danh sách trên mobile không bị trùng hoặc nhảy dòng khi có đơn mới như offset pagination. gRPC phù hợp nội bộ khi cần hợp đồng kiểu rõ và streaming, nhưng phải cân nhắc chi phí vận hành hai giao thức, khả năng tương thích và công cụ quan sát."
  ],
  "sd1-5": [
    "Trong thiết kế URL Shortener cần chuyển hướng nhanh nhưng vẫn cho phép thu hồi hoặc sửa URL đích và đếm lượt click, lựa chọn nào đúng nhất?",
    "Dùng mã duy nhất, kiểm tra trạng thái và hạn dùng, trả 302 hoặc 307 với Cache-Control: no-store và ghi thống kê bất đồng bộ",
    "Trả HTTP 301 kèm Cache-Control tối đa để giảm tải tối đa cho server, đồng thời ghi đồng bộ lượt click vào DB chính trước khi trả về header Location cho trình duyệt",
    "Dùng mã ngẫu nhiên không cần unique index để tăng tốc độ ghi POST /links và chỉ kiểm tra trùng lặp bằng một câu lệnh SELECT ngay trước khi thực hiện INSERT",
    "Lưu toàn bộ bảng ánh xạ trong bộ nhớ cục bộ của tiến trình web server và không dùng cache phân tán hay DB bền vững để loại bỏ hoàn toàn độ trễ khi miss",
    "Chuyển hướng vĩnh viễn có thể được cache khiến lượt sau không qua máy chủ. Phản hồi tạm thời với no-store giúp máy chủ kiểm tra lại đích mỗi lần. Ghi thống kê bất đồng bộ giảm thời gian chờ."
  ],
  "sd1-6": [
    "Khi thiết kế dịch vụ Pastebin cho phép chia sẻ văn bản lớn có quyền truy cập và ngày hết hạn, thiết kế lưu trữ và bảo mật nào phù hợp nhất?",
    "Lưu metadata và hạn dùng ở DB, đưa nội dung vào object storage riêng tư, kiểm tra quyền mỗi lần cấp tải và trả dạng text thuần hoặc escape đúng ngữ cảnh",
    "Lưu trực tiếp toàn bộ nội dung văn bản lớn vào cột TEXT của DB quan hệ và nhúng thẳng chuỗi văn bản người dùng gửi lên vào thẻ HTML trang xem để giữ định dạng",
    "Đặt bucket object storage ở chế độ công khai để trình duyệt tải thẳng theo URL cố định, chỉ dọn file hết hạn bằng một tác vụ nền chạy định kỳ mỗi tuần một lần",
    "Lưu nội dung văn bản vào bộ nhớ Redis không đặt TTL và bỏ qua bước kiểm tra quyền truy cập ở tầng ứng dụng nếu người dùng đã biết được đường dẫn chia sẻ",
    "Tách metadata khỏi payload lớn giúp DB gọn và tận dụng object storage riêng tư. Kiểm tra quyền và hạn trước khi cấp quyền tải ngăn truy cập nội dung hết hạn, còn trả plain text hoặc escape giúp chặn lỗ hổng XSS khi hiển thị."
  ],
  // sd2
  "sd2-1": [
    "Một hệ thống có dữ liệu đơn hàng cần toàn vẹn giao dịch và dữ liệu log click lưu lượng cực lớn để tổng hợp. Cách chọn cơ sở dữ liệu nào hợp lý nhất?",
    "Dùng DB quan hệ cho đơn hàng cần ràng buộc và transaction. Chỉ tách log click sang kho chuyên biệt khi lưu lượng, chi phí hoặc mẫu truy vấn chứng minh cần thiết",
    "Luôn chọn NoSQL cho cả đơn hàng và log click vì tất cả hệ quản trị cơ sở dữ liệu quan hệ đều không thể hỗ trợ transaction đa bảng ở quy mô lớn",
    "Tách ngay thành nhiều loại DB khác nhau từ ngày đầu dự án bất kể lưu lượng nhỏ vì mọi hệ cơ sở dữ liệu NoSQL đều hoàn toàn không hỗ trợ giao dịch",
    "Gộp mọi log click thô vào cùng bảng chi tiết đơn hàng trên một DB quan hệ duy nhất và không bao giờ tách riêng ngay cả khi chi phí I/O tăng vọt",
    "Hệ quan hệ phù hợp dữ liệu có cấu trúc chặt, ràng buộc và transaction như đơn hàng, trong khi sự kiện click ghi nhiều đọc theo lô hợp với kho sự kiện hoặc log. Tuy nhiên, chỉ nên tách kho lưu trữ khi quy mô, chi phí hoặc nhu cầu truy vấn chứng minh rõ lợi ích."
  ],
  "sd2-2": [
    "Một kho dữ liệu dùng LSM-tree cho tốc độ ghi rất cao nhưng truy vấn đọc lịch sử lại chậm đi và đôi lúc không thấy bản ghi vừa tạo trên replica. Nguyên nhân là gì?",
    "Đọc trên LSM-tree có thể phải quét qua nhiều SSTable cộng thêm I/O từ compaction, còn read replica có thể bị trễ replication chưa nhận kịp dữ liệu mới",
    "LSM-tree luôn thực hiện cập nhật trực tiếp tại chỗ trên các trang B-tree cũ nên sinh ra phân mảnh ngẫu nhiên trên đĩa làm chậm mọi truy vấn đọc lịch sử",
    "Compaction trên LSM-tree chỉ kích hoạt khi có yêu cầu đọc từ replica và tự động khóa toàn bộ truy vấn ghi mới cho đến khi hoàn tất việc hợp nhất file",
    "Read replica đồng bộ dữ liệu theo thời gian thực không có độ trễ nhưng LSM-tree buộc mọi truy vấn đọc lịch sử phải đi ngược lại qua máy chủ ghi chính",
    "LSM-tree ghi nhanh nhờ gom vào bộ nhớ rồi flush tuần tự thành các file SSTable, nhưng khi đọc có thể phải kiểm tra nhiều file trong lúc compaction chiếm dụng I/O. Ngoài ra, replication bất đồng bộ khiến read replica có thể chưa kịp nhận bản ghi mới nhất."
  ],
  "sd2-3": [
    "Khi mở rộng cụm cache phân tán bằng cách thêm một node mới, consistent hashing kết hợp virtual nodes giải quyết được vấn đề gì và còn hạn chế nào?",
    "Giảm số key phải di chuyển so với hash modulo N và làm đều tải giữa các node, nhưng vẫn không tự giải quyết được tình trạng một key đơn lẻ quá nóng",
    "Loại bỏ hoàn toàn việc di chuyển dữ liệu (0 key bị chuyển) khi thêm node mới và tự động chia nhỏ một hot key thành nhiều phần trên các shard khác nhau",
    "Buộc toàn bộ dữ liệu hiện có phải băm lại theo công thức hash(key) mod N mới mỗi khi cụm mở rộng tăng từ N lên N+1 máy chủ lưu trữ",
    "Virtual nodes chỉ dùng để sao lưu dự phòng dữ liệu khi node thật gặp sự cố chứ không ảnh hưởng tới mức độ cân bằng phân bố key trên vòng băm",
    "Consistent hashing trên vòng băm giúp khi thêm node chỉ một phần khoảng key dịch chuyển thay vì xáo trộn phần lớn key như modulo N, còn virtual nodes giúp cân bằng phân bố. Dù vậy, mọi yêu cầu vào một hot key vẫn dồn về đúng node giữ key đó nên cần xử lý riêng."
  ],
  "sd2-4": [
    "Trong hệ thống bán vé hai vùng dữ liệu, đường truyền giữa hai vùng bị đứt nhưng còn duy nhất một ghế cuối. Thiết kế nào tuân theo đúng đánh đổi CAP và PACELC?",
    "Chặn thao tác đặt giữ ghế ở vùng không đạt quorum để bảo vệ tính nhất quán, vẫn cho xem danh sách tham khảo, và đánh đổi độ trễ lấy nhất quán lúc mạng bình thường",
    "Cho phép cả hai vùng cùng xác nhận bán ghế cuối độc lập để giữ 100% tính sẵn sàng rồi dùng bản ghi đến sau ghi đè lên bản ghi trước khi mạng thông trở lại",
    "Theo định lý CAP, khi kết nối mạng giữa hai vùng hoạt động bình thường hệ thống vẫn bắt buộc phải từ bỏ tính sẵn sàng hoàn toàn nếu muốn đạt độ trễ thấp",
    "PACELC khẳng định rằng một hệ thống phân tán luôn có thể đồng thời đạt cả nhất quán tuyến tính, sẵn sàng khi phân vùng mạng và độ trễ gần như bằng không",
    "Khi xảy ra phân vùng mạng, thao tác bán ghế cuối đòi hỏi nhất quán để tránh bán trùng nên phải chặn ghi ở phía thiếu quorum. Khi mạng bình thường, định lý PACELC chỉ ra hệ thống vẫn phải đánh đổi giữa độ trễ và tính nhất quán."
  ],
  "sd2-5": [
    "Khi dùng cache-aside hoặc write-through để lưu giá sản phẩm, ngoài việc cập nhật hay xóa cache sau commit DB, hệ thống còn phải xử lý rủi ro nào?",
    "Định rõ hành vi khi cache hoặc DB lỗi một phần, giới hạn độ cũ dữ liệu qua TTL và chống hiện tượng nhiều request cùng dựng lại một key khi miss",
    "Write-through tự động chống hoàn toàn hiện tượng cache stampede nên không cần cơ chế khóa hay TTL cho các key nóng khi hết hạn đồng loạt",
    "Trong cache-aside, luôn nên xóa cache trước khi mở transaction ghi DB để đảm bảo người dùng không bao giờ đọc phải giá cũ dù transaction bị rollback",
    "Chỉ cần đặt TTL bằng 24 giờ cho cache giá sản phẩm và bỏ qua cơ chế invalidation sau commit vì mọi thay đổi giá đều không cần đồng bộ ngay",
    "Xóa cache sau commit giảm nguy cơ dữ liệu cũ bị ghi ngược lại cache, nhưng hệ thống vẫn phải xử lý tình huống một phía lỗi, quy định độ cũ chấp nhận được và chống nhiều request cùng tái tạo một key khi miss."
  ],
  "sd2-6": [
    "Khi ôn tập phần lưu trữ của sách Designing Data-Intensive Applications (ấn bản đầu) ở các chương 2, 3, 5 và 6, cách học gắn với thực tế hiệu quả nhất là gì?",
    "Theo dõi một truy vấn thực tế từ mô hình dữ liệu và cấu trúc lưu trữ ở chương 2-3, rồi phân tích tác động khi thêm replication và partitioning ở chương 5-6",
    "Học thuộc lòng cấu hình mặc định của từng hãng cơ sở dữ liệu thương mại vì các chương này chỉ hướng dẫn cú pháp vận hành chi tiết trên từng hệ quản trị",
    "Bỏ qua chương 2 và 3 về mô hình dữ liệu và engine lưu trữ vì thiết kế replication và sharding ở chương 5-6 hoàn toàn không phụ thuộc vào cách đánh chỉ mục",
    "Chỉ đọc phần thuật toán đồng thuận phân tán ở chương 5-6 mà không cần vẽ luồng truy vấn qua chỉ mục hay đối chiếu tên chương nếu sử dụng ấn bản sách khác",
    "Chương 2 và 3 giải thích mô hình dữ liệu cùng engine lưu trữ, làm nền để vẽ cách DB tìm bản ghi cho một truy vấn dự án. Kết nối sang chương 5 và 6 giúp mô tả chính xác thay đổi khi thêm replica và phân mảnh dữ liệu."
  ],
  "sd2-7": [
    "Hai người dùng cùng bấm giữ một ghế cuối cùng của suất diễn. Thiết kế giữ chỗ và thanh toán nào vừa chặn bán trùng vừa không làm nghẽn kết nối DB?",
    "Cập nhật nguyên tử có điều kiện từ trống hoặc hết hạn sang đang giữ kèm mã giữ chỗ và thời hạn ngắn, đối chiếu lại mã và hạn đó lúc xác nhận thanh toán",
    "Mở một database transaction với khóa bi quan giữ chặt dòng ghế đó từ lúc người dùng bấm chọn cho tới khi họ nhập xong thông tin thẻ và hoàn tất thanh toán",
    "Kiểm tra trạng thái ghế bằng câu lệnh SELECT ở tầng ứng dụng, nếu thấy còn trống mới chạy câu lệnh UPDATE riêng biệt mà không cần kèm điều kiện trạng thái",
    "Cho phép cả hai yêu cầu giữ ghế thành công đẩy vào hàng đợi rồi chỉ kiểm tra xem ghế có bị đặt trùng hay không sau khi hệ thống đã trừ tiền thẻ của cả hai",
    "Giữ transaction DB trong lúc chờ người mua nhập thông tin sẽ làm nghẽn hệ thống. Cập nhật có điều kiện trên một dòng ghế duy nhất giúp phân định một người thắng với mã giữ riêng, còn khi xác nhận thanh toán đến trễ cần đối soát trước khi quyết định hoàn tiền."
  ],
  // sd3
  "sd3-1": [
    "Một topic Kafka có 6 partition đang được đọc bởi một consumer group chuẩn gồm 6 consumer. Vì sao tăng lên 12 consumer trong cùng group không làm tăng thông lượng?",
    "Mỗi partition chỉ gán cho một consumer trong nhóm tại một thời điểm nên ít nhất sáu consumer sẽ rảnh",
    "Kafka tự động giới hạn mỗi topic chỉ cho phép tối đa 6 kết nối mạng đọc đồng thời bất kể số lượng partition được cấu hình nhiều hơn con số đó",
    "Khi tăng lên 12 consumer, Kafka tự động nhân đôi mỗi message để gửi đồng thời cho 2 consumer khiến tốc độ xử lý tổng thể của cụm giảm đi một nửa",
    "Consumer group sẽ tự động chuyển sang chế độ đọc tuần tự trên một consumer duy nhất nếu số lượng consumer đăng ký vượt quá số lượng partition hiện có",
    "Trong mô hình consumer group chuẩn của Kafka, mỗi partition chỉ được một consumer trong nhóm xử lý tại một thời điểm nên số lượng partition chặn trên mức độ song song. Cần chọn key theo đối tượng cần giữ thứ tự và đo lag từng partition để phát hiện lệch tải."
  ],
  "sd3-2": [
    "Trong hệ thống message queue đảm bảo at-least-once, consumer vừa ghi thay đổi nghiệp vụ vào DB thì sập trước khi gửi ack. Giải pháp nào ngăn xử lý trùng lặp mà không làm mất tác vụ?",
    "Lưu event ID theo từng consumer trong cùng transaction ghi dữ liệu nghiệp vụ rồi bỏ qua nếu đã tồn tại",
    "Gửi xác nhận ack ngay khi nhận message từ broker rồi mới mở transaction ghi dữ liệu nghiệp vụ vào DB",
    "Lưu event ID vào bộ nhớ đệm cục bộ của consumer sau khi commit DB để lọc bỏ các message được giao lại",
    "Chuyển cấu hình broker sang at-most-once để đảm bảo mỗi message chỉ giao xuống consumer tối đa một lần",
    "Với at-least-once, broker sẽ giao lại message nếu consumer sập trước khi ack. Ghi nhận event ID trong cùng transaction nghiệp vụ giúp thao tác lũy đẳng nguyên tử, còn ack trước hoặc lưu trong RAM đều có nguy cơ mất tác vụ hoặc xử lý trùng khi khởi động lại."
  ],
  "sd3-3": [
    "Để API cho phép bùng phát tối đa 10 lượt gọi tức thời và hồi phục đều đặn 2 lượt mỗi giây với bộ nhớ tối thiểu, thuật toán và cách cập nhật nào phù hợp nhất?",
    "Dùng token bucket sức chứa 10, cập nhật nguyên tử min(10, số cũ + 2 × số giây trôi qua) rồi trừ 1 nếu đủ",
    "Dùng leaky bucket sức chứa 10, đưa mọi yêu cầu vào hàng đợi để xử lý cố định đúng 2 lượt trong mỗi giây",
    "Dùng sliding window log lưu toàn bộ timestamp các yêu cầu hợp lệ trong 5 giây gần nhất để kiểm tra hạn mức",
    "Dùng fixed window counter giới hạn 10 lượt mỗi 5 giây và đặt lại bộ đếm về 0 khi sang khung mới",
    "Token bucket chỉ lưu lượng token hiện có và mốc thời gian gần nhất nên tốn ít bộ nhớ và vẫn cho phép burst tức thời tới mức dung lượng. Tính bù token theo thời gian trôi qua và trừ đi phải thực hiện nguyên tử để tránh race condition khi có nhiều request đồng thời."
  ],
  "sd3-4": [
    "Khi dùng distributed lock có lease để điều phối ghi đơn hàng, worker giữ khóa bị treo tạm thời làm lease hết hạn và worker khác lấy được khóa. Cơ chế nào ngăn worker cũ ghi đè dữ liệu khi chạy lại?",
    "Gắn fencing token tăng dần khi cấp khóa và yêu cầu nơi lưu trữ từ chối mọi thao tác có token nhỏ hơn mức đã thấy",
    "Cho worker truy vấn lại dịch vụ điều phối để kiểm tra mình còn giữ khóa hay không ngay trước khi ghi xuống DB",
    "Tăng thời hạn lease lên thật lớn để vượt quá mọi khoảng dừng có thể xảy ra do thu gom rác hoặc nghẽn mạng",
    "Bọc lệnh ghi vào giao thức 2PC giữa các worker để đảm bảo hai tiến trình không thể chuẩn bị cùng một bản ghi",
    "Kiểm tra lại khóa từ phía worker vẫn tồn tại khoảng hở thời gian trước khi lệnh ghi tới được cơ sở dữ liệu. Chỉ khi nơi lưu trữ trực tiếp kiểm tra và bác bỏ fencing token cũ hơn mới chặn được worker tỉnh dậy từ trạng thái treo ghi đè dữ liệu."
  ],
  "sd3-5": [
    "Khi thiết kế luồng vừa cập nhật DB vừa phát sự kiện sang hệ thống khác, phương pháp phân tích nào giúp phát hiện chính xác các lỗi trạng thái bán phần?",
    "Lập bảng các mốc ghi DB, phát sự kiện và xác nhận, rồi giả lập tiến trình sập tại từng mốc để xét trạng thái sau chạy lại",
    "Tăng mức cô lập transaction của DB lên Serializable cho toàn bộ hàm xử lý để ngăn xung đột với tác vụ phát sự kiện",
    "Chạy kiểm thử tải với lưu lượng gấp đôi dự kiến trên staging để quan sát xem có sự kiện nào bị thất lạc hay không",
    "Đặt cả bước ghi DB và bước gửi thông điệp vào chung khối try-catch để hoàn tác dữ liệu nếu bước gọi broker gặp lỗi",
    "Lập bảng tuần tự các mốc ghi dữ liệu, phát sự kiện và xác nhận giúp chỉ rõ các điểm không thể gộp chung transaction. Giả lập sập tiến trình ngay tại từng khoảng chuyển tiếp sẽ bộc lộ rõ nguy cơ mất sự kiện hoặc phát trùng khi phục hồi."
  ],
  "sd3-6": [
    "Cụm API dùng bộ đếm chung. Cách nào giữ hạn mức nhất quán khi hoạt động bình thường và hạn chế quá tải nếu kho đếm gặp sự cố?",
    "Đặt kiểm tra ở gateway hoặc middleware, cập nhật nguyên tử theo tenant, route, user. Từ chối endpoint đắt và giới hạn cục bộ endpoint đọc công khai khi kho lỗi",
    "Đọc bộ đếm về ứng dụng để cộng rồi ghi đè lại kho tập trung. Khi kho đếm gặp sự cố thì cho qua toàn bộ yêu cầu để tránh gián đoạn dịch vụ",
    "Lưu bộ đếm hoàn toàn trong RAM riêng của từng API server để loại bỏ độ trễ mạng và tránh mọi rủi ro khi kho đếm tập trung ngừng hoạt động",
    "Chặn toàn bộ traffic vào cả endpoint đọc công khai lẫn endpoint ghi đắt tiền ngay khi mất kết nối tới kho đếm để bảo vệ tuyệt đối cho DB",
    "Kho trạng thái chung với thao tác nguyên tử giúp hạn mức nhất quán trên mọi API server. Khi kho đếm lỗi, việc phân hóa chính sách theo chi phí giúp chặn quá tải ở endpoint đắt mà vẫn duy trì lưu lượng đọc công khai ở mức thận trọng."
  ],
  "sd3-7": [
    "Trong dịch vụ gửi thông báo đa kênh gồm email, push và SMS, thiết kế nào tránh gửi trùng lặp khi thử lại và phản ánh đúng trạng thái giao nhận?",
    "Tạo tác vụ riêng theo kênh với ràng buộc duy nhất theo sự kiện, người nhận, kênh. Tách trạng thái nhà cung cấp tiếp nhận với người dùng đã nhận",
    "Gộp cả ba kênh vào một tác vụ duy nhất theo event ID để nếu một kênh thất bại thì toàn bộ tác vụ được đẩy vào hàng đợi thử lại cùng lúc",
    "Cập nhật trạng thái người dùng đã nhận thông báo ngay khi API của nhà cung cấp SMS hoặc email phản hồi mã thành công lúc tiếp nhận yêu cầu",
    "Bỏ qua kiểm tra tùy chọn người nhận và đẩy thẳng yêu cầu tới nhà cung cấp với tốc độ tối đa nhằm rút ngắn độ trễ gửi thông báo khẩn cấp",
    "Tách tác vụ theo kênh kèm khóa duy nhất giúp một kênh lỗi có thể retry hoặc chuyển sang DLQ mà không khiến các kênh khác gửi lặp. Đồng thời, phản hồi thành công từ nhà cung cấp mới xác nhận việc tiếp nhận xử lý chứ chưa đảm bảo thông báo tới tay người dùng."
  ],
  // sd4
  "sd4-1": [
    "Khi xây dựng News Feed cho mạng xã hội có cả người dùng thường lẫn tài khoản hàng triệu người theo dõi, thiết kế nào cân bằng hiệu năng đọc ghi và phân trang?",
    "Đẩy bài vào feed lúc ghi cho tài khoản thường, ghép lúc đọc cho tài khoản quá lớn, đồng thời lọc trùng, kiểm tra quyền hiện tại và phân trang bằng cursor thời gian cùng ID",
    "Đẩy ID bài viết vào feed của toàn bộ người theo dõi ngay lúc đăng cho mọi tài khoản, sau đó phân trang danh sách bằng cặp tham số offset và limit",
    "Luôn ghép bài viết lúc đọc từ bảng theo dõi cho mọi cấp độ tài khoản và chỉ dùng duy nhất dấu thời gian đăng bài làm cursor để lấy trang tiếp theo",
    "Sao chép sẵn toàn bộ nội dung bài viết vào feed người theo dõi lúc đăng để khi đọc có thể trả kết quả trực tiếp mà không cần kiểm tra lại quyền xem",
    "Kết hợp đẩy khi ghi và ghép khi đọc giúp tránh bùng nổ ghi từ người nổi tiếng mà vẫn giữ tốc độ đọc nhanh cho số đông. Kiểm tra quyền tại lúc đọc đảm bảo tính riêng tư hiện hành, còn cursor gồm thời gian và ID tránh trùng hoặc sót bài khi có bài đăng cùng thời điểm."
  ],
  "sd4-2": [
    "Trong ứng dụng chat, người nhận chuyển từ Wi-Fi sang mạng di động đúng lúc tin nhắn được gửi. Cơ chế nào đảm bảo tin nhắn không mất, không trùng và đúng thứ tự?",
    "Server lưu tin nhắn với client ID chống trùng và thứ tự theo hội thoại để thiết bị kết nối lại qua WebSocket đồng bộ từ mốc cuối đã nhận",
    "Dựa vào cơ chế truyền lại ở tầng TCP của kết nối WebSocket cũ để tự động khôi phục các gói tin sau khi thiết bị đổi sang địa chỉ IP mới",
    "Dựa vào trạng thái online từ heartbeat để server đẩy trực tiếp tin nhắn xuống client mà không cần lưu mốc đồng bộ trên cơ sở dữ liệu",
    "Để thiết bị gửi tự gắn mốc thời gian cục bộ làm thứ tự hiển thị và bỏ qua bước lưu trữ trên server khi người nhận vẫn còn báo đang online",
    "Khi đổi mạng, kết nối TCP cũ bị đứt nên thiết bị phải thiết lập WebSocket mới và đồng bộ lại từ mốc đã xác nhận gần nhất. Việc lưu tin trên server kèm client ID và thứ tự hội thoại giúp chống trùng lặp và đảm bảo đúng trình tự bất chấp độ trễ của trạng thái presence."
  ],
  "sd4-3": [
    "Trong hệ thống gọi xe, cách tiếp cận nào giúp chọn tài xế gần nhất sát thực tế giao thông và ngăn một tài xế bị ghép nhầm hai chuyến cùng lúc?",
    "Lọc ứng viên trong ô địa lý và các ô lân cận, loại bỏ vị trí quá cũ, xếp hạng theo ETA rồi dùng cập nhật có điều kiện khi gán chuyến",
    "Quét toàn bộ tài xế trong bán kính đường chim bay trên DB quan hệ, sắp xếp theo khoảng cách Euclid rồi cập nhật trực tiếp trạng thái chuyến đi",
    "Chỉ tìm ứng viên trong đúng một ô geohash chứa vị trí khách hàng để giảm tải truy vấn và ghi đè trạng thái tài xế ngay khi gửi lời mời",
    "Xếp hạng tài xế dựa trên tọa độ gần nhất bất kể thời điểm cập nhật và dùng khóa đọc trên bộ nhớ đệm của ứng dụng trước khi gán chuyến",
    "Truy vấn ô địa lý cùng các ô kế cận tránh bỏ sót tài xế ở rìa ô, trong khi lọc vị trí cũ và xếp hạng theo ETA phản ánh đúng thời gian di chuyển thực tế. Cập nhật có điều kiện ở tầng dữ liệu đảm bảo tính nguyên tử để một tài xế chỉ nhận được tối đa một chuyến đang chờ."
  ],
  "sd4-4": [
    "Để đồng bộ tệp dung lượng lớn khi đường truyền chập chờn mà không phải tải lại từ đầu sau mỗi lần ngắt kết nối, thiết kế nào đảm bảo toàn vẹn dữ liệu?",
    "Tách tệp thành các chunk có checksum, chỉ tải phần thiếu theo upload ID và công bố phiên bản mới bằng cập nhật có điều kiện sau khi kiểm tra đủ chunk",
    "Nén toàn bộ tệp thành một khối duy nhất để tải qua một request HTTP và ghi đè trực tiếp phiên bản cũ ngay khi dữ liệu bắt đầu truyền tới server",
    "Cập nhật phiên bản mới vào bảng metadata trước khi tải lên các đoạn tệp và bỏ qua bước kiểm tra checksum từng đoạn để tăng tốc độ đồng bộ",
    "Tích trữ toàn bộ dữ liệu tệp đang tải dở trong bộ nhớ RAM của một server ứng dụng cố định rồi mới ghi hàng loạt xuống kho lưu trữ khi kết thúc",
    "Chia tệp thành từng chunk có checksum cùng upload ID giúp client xác định chính xác phần còn thiếu để tải tiếp khi mạng phục hồi. Sau khi xác minh đủ chunk, việc cập nhật phiên bản có điều kiện ngăn người khác đọc phải tệp dang dở hoặc ghi đè xung đột."
  ],
  "sd4-5": [
    "Để video phát ổn định trên mạng di động có băng thông dao động mạnh mà không bị gián đoạn ngay khi vừa đăng tải, luồng xử lý nào phù hợp nhất?",
    "Tách tải lên khỏi phát lại để worker chuyển mã nhiều bitrate, cắt đoạn kèm manifest phát thích ứng qua CDN và công bố khi đủ tệp",
    "Lưu nguyên tệp video gốc từ người dùng và phân phối trực tiếp bằng một luồng tải tuần tự duy nhất từ máy chủ lưu trữ gốc",
    "Chuyển mã video sang một độ phân giải trung bình duy nhất rồi đẩy lên CDN để mọi thiết bị tải liên tục từ đầu đến cuối video",
    "Mở quyền xem công khai ngay khi vừa chuyển mã xong bản chất lượng cao nhất trong lúc các bản bitrate thấp hơn vẫn đang xếp hàng xử lý",
    "Chuyển mã đa mức bitrate thành các phân đoạn ngắn giúp trình phát tự chuyển chất lượng theo băng thông và bộ đệm thực tế thông qua CDN. Việc tách biệt xử lý và chỉ công bố khi có đủ các tệp cần thiết đảm bảo người xem không gặp lỗi phát lại trên mạng yếu."
  ],
  // sd5
  "sd5-1": [
    "Khi một dịch vụ phụ bị chậm kéo dài, tập hợp biện pháp nào giúp bảo vệ luồng thanh toán chính khỏi hiệu ứng sụp đổ dây chuyền?",
    "Đặt deadline cho từng bước, chỉ retry ở một tầng kèm jitter, giới hạn đồng thời, dùng circuit breaker và hoãn tác vụ ít quan trọng",
    "Bật retry tự động ở cả API gateway lẫn mọi microservice phía sau với thời gian chờ cố định để tăng tối đa tỷ lệ thành công",
    "Gỡ bỏ giới hạn timeout trên lời gọi tới dịch vụ phụ để luồng thanh toán kiên nhẫn chờ phản hồi thay vì báo lỗi cho khách",
    "Tăng kích thước thread pool và hàng đợi nội bộ lên mức tối đa nhằm giữ toàn bộ yêu cầu chờ cho tới khi dịch vụ phụ hết chậm",
    "Retry nhiều tầng hoặc thiếu jitter sẽ nhân bội tải lên dịch vụ đang suy yếu, còn chờ vô thời hạn sẽ làm cạn kết nối của luồng chính. Áp dụng deadline, giới hạn đồng thời, circuit breaker và giảm tải tác vụ phụ giúp cô lập sự cố và giữ checkout hoạt động."
  ],
  "sd5-2": [
    "Tỷ lệ lỗi hệ thống không tăng nhưng khách hàng báo thanh toán rất chậm. Cách điều tra nào xác định đúng điểm nghẽn mà không gây quá tải cho hệ thống giám sát?",
    "Tách p95, p99 theo route và phiên bản, đọc trace chậm để xem thời gian chờ pool DB, SQL, API đối tác rồi nối log qua request ID",
    "Theo dõi giá trị độ trễ trung bình toàn hệ thống và gắn request ID làm nhãn (label) trong metric để lọc riêng các giao dịch bị chậm",
    "Kiểm tra số lượng lỗi HTTP 5xx trên load balancer. Nếu tỷ lệ lỗi không đổi thì kết luận backend ổn định và tập trung kiểm tra trình duyệt",
    "Tắt distributed tracing để giảm chi phí thu thập và bật log toàn bộ nội dung gói tin cho mọi yêu cầu ở môi trường production",
    "Giá trị trung bình che giấu độ trễ đuôi, nên cần phân tích p95, p99 theo route kết hợp trace để thấy bước tốn thời gian như chờ pool DB hay API đối tác. Dùng request ID để tra cứu log thay vì đưa vào nhãn metric giúp tránh bùng nổ chuỗi thời gian."
  ],
  "sd5-3": [
    "Khi đánh giá phương án triển khai sang region thứ hai cho hệ thống quan trọng, bước quyết định và nguyên tắc vận hành nào cần đặt lên hàng đầu?",
    "Bắt đầu từ RTO, RPO, quy định di chuyển dữ liệu và chi phí để chọn mô hình. Quy định rõ quyền ghi khi đứt kết nối, khóa writer cũ và diễn tập",
    "Triển khai mặc định mô hình active-active cho mọi bảng dữ liệu ở hai region ngay từ đầu mà không cần đối chiếu RPO hay chi phí vận hành",
    "Cho phép cả hai region tiếp nhận lệnh ghi độc lập khi mất liên kết rồi tự động hợp nhất dữ liệu theo đồng hồ hệ thống khi mạng thông lại",
    "Chỉ thiết lập sao lưu định kỳ sang region phụ và giả định quy trình chuyển đổi dự phòng sẽ chạy đúng khi sự cố xảy ra mà không cần diễn tập",
    "Lựa chọn mô hình backup, standby hay active-active phải dựa trên RTO, RPO, tính pháp lý dữ liệu và ngân sách thực tế. Khi mất kết nối liên vùng, việc phân định rõ quyền ghi, khóa writer cũ và diễn tập trước là bắt buộc để tránh tình trạng split-brain."
  ],
  "sd5-4": [
    "Khi đọc bài viết kỹ thuật từ các công ty lớn để rút kinh nghiệm cho dự án của mình, cách tổng hợp và áp dụng nào thể hiện tư duy kiến trúc senior?",
    "Ghi lại quy mô, nút thắt, phương án cũ, lựa chọn mới và số đo sau thay đổi, rồi đối chiếu điều kiện dự án để loại bỏ kỹ thuật quá tốn chi phí",
    "Sao chép trọn vẹn kiến trúc mới nhất của công ty lớn vì giải pháp đã chạy ổn định ở quy mô hàng triệu người dùng luôn tốt hơn thiết kế hiện tại",
    "Chỉ lưu lại sơ đồ thành phần công nghệ mới để đề xuất áp dụng ngay mà không cần quan tâm đến nút thắt ban đầu hay số liệu đo đạc trước sau",
    "Áp dụng sớm mọi kỹ thuật tối ưu ở quy mô lớn ngay từ lúc dự án mới khởi động để tránh hoàn toàn nhu cầu nâng cấp kiến trúc trong tương lai",
    "Mỗi giải pháp trong bài blog kỹ thuật đều sinh ra để giải quyết một nút thắt ở quy mô đặc thù và đi kèm chi phí vận hành tương ứng. So sánh bối cảnh và số đo thực tế giúp chọn đúng thứ phù hợp, đồng thời tránh rước thêm độ phức tạp không cần thiết."
  ],
  "sd5-5": [
    "Trong bài toán thống kê top 10 quảng cáo được click nhiều nhất trong cửa sổ 5 phút theo thời gian sự kiện, thiết kế xử lý luồng nào đảm bảo kết quả chính xác?",
    "Phân vùng theo ad ID để gom đủ click của mỗi quảng cáo, chống trùng bằng event ID, đếm theo event time rồi gộp top 10 các phân vùng và xử lý sự kiện muộn",
    "Phân vùng sự kiện ngẫu nhiên theo round-robin để chia đều tải, sau đó lấy top 10 cục bộ của từng phân vùng và gộp trực tiếp làm kết quả chung",
    "Đếm toàn bộ click theo thời điểm máy chủ xử lý (processing time) và bỏ qua bước lọc trùng event ID để giữ độ trễ cập nhật bảng xếp hạng thấp nhất",
    "Loại bỏ hoàn toàn mọi click đến muộn hơn mốc thời gian hiện tại và chỉ tổng hợp kết quả một lần duy nhất vào cuối ngày thay vì theo cửa sổ 5 phút",
    "Phân vùng theo ad ID giúp mọi click của một quảng cáo dồn về cùng một nơi để khử trùng và đếm chính xác, nên việc gộp top 10 từ các phân vùng không bị sót ứng viên. Đếm theo event time kèm chính sách cho dữ liệu đến muộn đảm bảo số liệu đúng khi đường truyền trễ."
  ],
  "sd5-6": [
    "Để lập lịch hàng triệu job chạy đúng hạn mà không bị thực thi trùng lặp khi chạy nhiều scheduler node, cơ chế phối hợp nào đảm bảo an toàn và hiệu năng?",
    "Đánh index theo trạng thái và thời điểm chạy, dùng transaction ngắn nhận lô đến hạn kèm lease, đẩy qua outbox và worker xử lý lũy đẳng có thu hồi lease",
    "Giữ transaction DB mở xuyên suốt từ lúc scheduler lấy job cho tới khi worker thực thi xong hoàn toàn để khóa chặt bản ghi không cho node khác đọc",
    "Để mỗi scheduler định kỳ quét toàn bảng không cần index và đẩy trực tiếp job vào queue trong bộ nhớ mà không cần gắn lease hay bảng outbox",
    "Xóa vĩnh viễn bản ghi job khỏi DB ngay tại thời điểm scheduler đọc ra nhằm ngăn trùng lặp, bất kể worker phía sau có xử lý thành công hay không",
    "Index theo trạng thái và thời điểm chạy giúp truy vấn nhanh lô đến hạn, còn transaction ngắn gắn lease tránh khóa DB lâu trong lúc job đang chạy. Outbox kết hợp worker lũy đẳng và thu hồi lease quá hạn đảm bảo không chạy trùng mà vẫn phục hồi được khi worker sập."
  ],
  "sd5-7": [
    "Một lệnh thanh toán bị timeout kết nối sau khi ngân hàng đã trừ tiền của khách. Quy trình xử lý nào ngăn trừ tiền hai lần và giữ đúng số liệu tài chính?",
    "Giữ trạng thái chưa xác định cùng mã yêu cầu cũ để tra cứu hoặc đợi webhook xác minh, ghi sổ cái bằng khóa duy nhất và đối soát định kỳ",
    "Coi timeout là lỗi thất bại dứt khoát, lập tức sinh mã yêu cầu mới và gọi lại API trừ tiền ngân hàng để khách hàng hoàn tất đơn hàng ngay",
    "Mặc định đánh dấu thanh toán thành công và ghi nhận đã thu tiền vào sổ cái ngay khi hết thời gian chờ vì giả định ngân hàng đã xử lý xong",
    "Xóa bỏ giao dịch đang chờ khỏi cơ sở dữ liệu rồi yêu cầu khách hàng tạo lại giỏ hàng mới và thực hiện thanh toán lại từ bước đầu tiên",
    "Timeout chỉ phản ánh việc mất phản hồi chứ không khẳng định giao dịch thất bại nên không được tự ý mở yêu cầu trừ tiền mới. Giữ trạng thái chưa xác định với khóa yêu cầu cũ để đối chiếu qua tra cứu, webhook xác minh và khóa duy nhất trên sổ cái giúp tránh thu trùng."
  ],
  // sd6
  "sd6-1": [
    "Trong buổi phỏng vấn thử 45 phút thiết kế hệ thống rút gọn liên kết, bộ nội dung trọng tâm nào cần chốt và kiểm tra đầy đủ để bài trình bày đạt chuẩn senior?",
    "Chốt sớm tỷ lệ đọc/ghi, ước lượng tải, thiết kế schema kèm xử lý trùng mã, và giải thích rõ cơ chế cache, TTL cũng như liên kết bị thu hồi",
    "Dành phần lớn thời gian thiết kế giao diện quản trị và tối ưu thuật toán nén chuỗi URL gốc trước khi xem xét tỷ lệ truy cập đọc/ghi",
    "Dùng hàm băm ngắn không cần kiểm tra va chạm mã trong DB và lưu vĩnh viễn mọi liên kết mà không cần tính tới TTL hay thu hồi",
    "Bỏ qua tầng cache vì bảng ánh xạ URL chỉ có hai cột đơn giản nên truy vấn thẳng vào DB chính luôn đáp ứng đủ mọi mức tải đọc",
    "Rút gọn liên kết là hệ thống đọc nhiều hơn ghi rất lớn nên ước lượng tải sớm định hướng cho thiết kế cache và lưu trữ. Bên cạnh schema và xử lý va chạm mã, việc giải thích TTL cùng luồng thu hồi liên kết giúp bao quát trọn vẹn vòng đời vận hành thực tế."
  ],
  "sd6-2": [
    "Khi tự đánh giá bài thiết kế hệ thống bán vé trong tình huống hai người cùng chọn một ghế và thanh toán sát giờ hết hạn, ba tiêu chí nào là bắt buộc?",
    "Đảm bảo không bán trùng ghế, không thu tiền trùng lặp và có luồng xử lý rõ ràng cho khoản thanh toán đến muộn sau khi hết hạn giữ chỗ",
    "Tối ưu giao diện chọn ghế, cho phép giữ ghế vô thời hạn trong giỏ hàng và từ chối ghi nhận mọi khoản thanh toán gửi tới sát giờ hết hạn",
    "Cho phép nhiều người giữ chung một ghế ở bước thanh toán để ai trả nhanh hơn thì nhận vé và bỏ qua bước xử lý giao dịch thanh toán muộn",
    "Chỉ kiểm tra trạng thái ghế trống ở phía trình duyệt trước khi mở cổng thanh toán để giảm thiểu các truy vấn khóa dữ liệu trên server",
    "Tranh chấp chọn ghế và hết hạn giữ chỗ dễ gây bán đúp hoặc thu tiền khi ghế đã thuộc về người khác. Tự chấm theo ba tiêu chí không bán trùng, không thu trùng và có nhánh xử lý thanh toán muộn giúp đảm bảo tính nhất quán cho cả kho vé lẫn dòng tiền."
  ],
  "sd6-3": [
    "Trong hệ thống thông báo đa kênh, khi nhà cung cấp email gián đoạn 30 phút làm hàng chờ đầy dần, giải pháp nào giữ được SMS OTP gửi đi ổn định mà không gửi trùng?",
    "Tách hàng chờ riêng cho SMS theo mức độ ưu tiên kết hợp khóa idempotency ở phía consumer",
    "Dùng chung một hàng chờ FIFO cho mọi kênh rồi tăng số lượng worker đọc tin nhắn song song",
    "Chuyển toàn bộ thông báo email đang bị kẹt sang gửi qua kênh SMS dự phòng cho tới khi phục hồi",
    "Giảm thời gian chờ retry xuống dưới một giây để các worker nhanh chóng xả hết hàng chờ đầy",
    "Việc cô lập hàng chờ theo kênh và mức độ ưu tiên ngăn sự cố của email làm nghẽn luồng SMS quan trọng. Kết hợp idempotency key giúp xử lý lại khi gặp lỗi hoặc retry mà không phát sinh tin nhắn trùng lặp."
  ],
  "sd6-4": [
    "Khi cổng thanh toán gửi callback xác nhận thành công đến trước phản hồi khởi tạo giao dịch hoặc worker sập giữa chừng, cơ chế nào đảm bảo trạng thái đơn hàng luôn nhất quán?",
    "Dùng state machine kiểm soát chuyển trạng thái hợp lệ kết hợp khóa chống lặp và đối soát định kỳ",
    "Luôn ghi đè trạng thái mới nhất từ mỗi callback nhận được mà không cần kiểm tra trạng thái cũ",
    "Chặn toàn bộ callback từ cổng thanh toán cho tới khi luồng gọi API khởi tạo nhận được phản hồi",
    "Lưu trạng thái giao dịch tạm trên bộ nhớ của worker rồi đồng bộ một lần sau khi kết thúc phiên",
    "State machine ngăn việc chuyển ngược trạng thái khi thông điệp đến sai thứ tự, còn khóa chống lặp tránh xử lý trùng. Đối soát định kỳ giúp phát hiện và khôi phục các giao dịch treo do worker gặp sự cố hoặc mất phản hồi."
  ],
  "sd6-5": [
    "Sau bốn buổi phỏng vấn thử thiết kế hệ thống, bạn phát hiện đồng thời lỗi thiết kế gây sai dữ liệu khi retry và lỗi trình bày sơ đồ hơi nhanh. Bạn nên ưu tiên xử lý thế nào?",
    "Ghi lỗi theo dấu hiệu, nguyên nhân, bài luyện rồi ưu tiên sửa lỗi sai dữ liệu và tập nói lại trong 10 phút",
    "Tập trung luyện nói lại phần sơ đồ kiến trúc cho trôi chảy trước vì lỗi trình bày dễ bị trừ điểm ngay",
    "Bỏ qua việc xem lại các buổi cũ và làm ngay đề thiết kế hệ thống mới để tăng tốc độ phản xạ tổng thể",
    "Chỉ đọc lại tài liệu lý thuyết về giao dịch phân tán mà không cần diễn tập nói lại theo giới hạn thời gian",
    "Lỗi làm sai lệch dữ liệu là lỗ hổng nghiêm trọng về tính đúng đắn hệ thống nên cần xử lý trước lỗi giao tiếp. Phân tích theo ba cột dấu hiệu, nguyên nhân, bài luyện và nói lại trong 10 phút giúp kiểm chứng khả năng khắc phục thực chất."
  ],
  "sd6-6": [
    "Khi chuẩn bị câu chuyện về một quyết định kiến trúc có tranh luận cho vòng phỏng vấn senior, yếu tố nào bắt buộc phải có để tăng tính thuyết phục mà vẫn bảo mật?",
    "Nêu rõ bối cảnh, ràng buộc, phương án đã bỏ, kết quả kiểm chứng được và dùng sơ đồ ẩn thông tin nội bộ",
    "Trình bày chi tiết tên dịch vụ nội bộ, cấu hình hạ tầng thực tế và giữ nguyên số liệu doanh thu gốc",
    "Chỉ tập trung mô tả phương án cuối cùng được chọn và bỏ qua các phương án thay thế từng cân nhắc",
    "Nhấn mạnh nỗ lực chung của toàn bộ phòng ban thay vì tách bạch phần thiết kế do chính bạn đảm nhận",
    "Nhà tuyển dụng đánh giá tư duy đánh đổi thông qua bối cảnh, ràng buộc, lý do loại bỏ phương án khác và kết quả kiểm chứng được. Đồng thời, sơ đồ minh họa phải được trừu tượng hóa để không rò rỉ thông tin vận hành nội bộ."
  ],
  // cd0
  "cd0-1": [
    "Trước khi đóng lệ phí và chốt lịch cho một kỳ thi chứng chỉ chuyên môn, thí sinh cần thực hiện bước kiểm tra hành chính nào với đơn vị tổ chức?",
    "Đối chiếu đầy đủ điều kiện đăng ký, giấy tờ hợp lệ và tư cách dự thi với đơn vị tổ chức",
    "Luyện đề thi thử nhiều lần trước khi đọc quy chế xác minh danh tính của trung tâm khảo thí",
    "Nhờ quản lý trực tiếp ký xác nhận kinh nghiệm thay cho kiểm tra hồ sơ từ đơn vị tổ chức",
    "Đóng lệ phí giữ suất thi trước rồi mới rà soát xem bản thân có đủ điều kiện tiên quyết không",
    "Mỗi kỳ thi có quy định riêng về điều kiện tiên quyết, giấy tờ định danh và tư cách thí sinh. Đối chiếu trước với đơn vị tổ chức giúp tránh bị từ chối dự thi hoặc hủy kết quả sau khi hoàn thành bài thi."
  ],
  "cd0-2": [
    "Khi lập kế hoạch ôn tập cho kỳ thi chứng chỉ kỹ thuật sắp tới, việc đọc hướng dẫn thi chính thức và xác nhận tỷ trọng các phần mang lại lợi ích trực tiếp nào?",
    "Xác nhận rõ tỷ trọng điểm từng phần và cấu trúc đề để phân bổ thời gian ôn tập đúng trọng tâm",
    "Tìm bộ câu hỏi ghi nhớ từ các thí sinh khóa trước để học thuộc đáp án theo mẫu cố định",
    "Bỏ qua các phần nâng cao vì mặc định mọi chủ đề trong đề thi đều có tỷ trọng điểm bằng nhau",
    "Chỉ đọc tài liệu phát hành mới nhất mà không cần đối chiếu phạm vi nội dung của hướng dẫn thi",
    "Hướng dẫn thi chính thức nêu rõ phạm vi kiến thức, tỷ trọng điểm từng miền và hình thức đánh giá. Căn cứ vào đó giúp ưu tiên thời gian ôn tập vào các mảng trọng số cao thay vì học dàn trải hoặc lệch phạm vi."
  ],
  // cd1
  "cd1-1": [
    "Khi gọi API messages.create trên Claude Platform và nhận về danh sách các content block, ứng dụng nên đọc kết quả như thế nào để tránh lỗi runtime?",
    "Kiểm tra trường type của từng block trước khi đọc trường text hoặc dữ liệu tương ứng",
    "Lấy ngay phần tử đầu tiên trong danh sách content và đọc thuộc tính text trực tiếp",
    "Chuyển toàn bộ mảng content thành chuỗi văn bản thô rồi tách dữ liệu bằng biểu thức chính quy",
    "Bỏ qua tham số max_tokens khi gọi messages.create để API luôn trả về đúng một khối văn bản",
    "Phản hồi từ messages.create chứa mảng content block có thể gồm văn bản, yêu cầu gọi công cụ hoặc khối suy luận với cấu trúc khác nhau. Kiểm tra trường type trước khi truy xuất dữ liệu giúp ứng dụng xử lý an toàn mọi dạng phản hồi."
  ],
  "cd1-2": [
    "Vì sao chatbot dùng Messages API cần gửi lại ngữ cảnh liên quan khi người dùng đặt câu hỏi nối tiếp?",
    "Mỗi lần gọi độc lập nên ứng dụng cần cung cấp các lượt liên quan hoặc bản tóm tắt",
    "Máy chủ chỉ tự động lưu tối đa ba lượt gần nhất nếu client không truyền kèm mã phiên",
    "Mảng messages bắt buộc mở đầu bằng vai trò assistant để định hình ngữ cảnh cho lượt sau",
    "Việc đặt API key trong biến môi trường làm vô hiệu hóa bộ nhớ phiên trên máy chủ Claude",
    "API không tự nối lịch sử giữa những lần gọi độc lập. Ứng dụng chọn phần cần giữ để mô hình hiểu câu hỏi và tránh vượt giới hạn ngữ cảnh."
  ],
  "cd1-3": [
    "Khi phát triển chatbot có câu trả lời dài trên nền tảng Claude API, cơ chế streaming giải quyết trực tiếp vấn đề nào cho trải nghiệm người dùng?",
    "Hiển thị từng phần văn bản ngay khi mô hình sinh ra thay vì chờ xong toàn bộ câu trả lời",
    "Giảm một nửa số lượng token đầu ra bị tính phí so với cách gọi thông thường không stream",
    "Cho phép máy chủ Claude tự lưu lịch sử hội thoại để client không cần gửi lại tin nhắn cũ",
    "Tự động gộp nhiều câu hỏi của nhiều người dùng vào chung một yêu cầu để tránh giới hạn API",
    "Streaming truyền liên tục các đoạn dữ liệu nhỏ ngay khi mô hình vừa sinh token mới. Nhờ đó thời gian chờ phản hồi đầu tiên giảm đáng kể dù tổng thời gian hoàn thành cả câu trả lời gần như giữ nguyên."
  ],
  "cd1-4": [
    "Một hệ thống cần phân loại hàng chục nghìn tài liệu vào ban đêm với cùng một hướng dẫn hệ thống rất dài và không cần kết quả tức thì. Cách tối ưu chi phí tốt nhất trên Claude Platform là gì?",
    "So sánh chất lượng và chi phí theo token, kết hợp Batch API và cache tiền tố chung khi phù hợp",
    "Bật streaming đồng bộ với model mạnh nhất và gửi lặp lại toàn bộ hướng dẫn trong từng lượt gọi",
    "Tăng max_tokens lên mức tối đa và tách từng tài liệu thành nhiều câu đơn gọi tuần tự đồng bộ",
    "Lưu tạm toàn bộ hướng dẫn hệ thống vào biến môi trường rồi gọi messages.create theo từng dòng",
    "Batch giảm 50% giá và phù hợp cho tác vụ không cần kết quả ngay. Đọc tiền tố đã cache rẻ hơn nhiều so với input thường nhưng vẫn có phí, còn ghi cache đắt hơn input. Batch có thể chạy lâu hơn 5 phút nên dùng cache 1 giờ. Cần tính cả tỷ lệ tái sử dụng và chất lượng phân loại."
  ],
  // cd2
  "cd2-1": [
    "Khi định nghĩa danh sách tool cho Claude trong Messages API, thiết kế nào dễ khiến mô hình chọn nhầm tool nhất?",
    "Nhiều tool có chức năng chồng chéo và mô tả không nêu rõ khi nào nên dùng hoặc không nên dùng",
    "Mỗi tham số của tool đều có mô tả rõ kiểu dữ liệu, ràng buộc và ví dụ định dạng cụ thể",
    "Tên các tool được đặt phân biệt rành mạch theo từng động từ nghiệp vụ tách biệt hoàn toàn",
    "Mô tả tool trình bày ngắn gọn đầu vào, đầu ra kỳ vọng và phạm vi áp dụng của công cụ đó",
    "Mô hình dựa vào tên tool, mô tả chức năng và mô tả tham số để quyết định lựa chọn công cụ. Nếu nhiều tool trùng lặp chức năng hoặc thiếu ranh giới sử dụng rõ ràng, mô hình rất dễ gọi sai công cụ."
  ],
  "cd2-2": [
    "Trước khi tinh chỉnh một prompt trong sản phẩm thực tế, bước nào giúp bạn chứng minh khách quan rằng phiên bản prompt mới hoạt động tốt hơn bản cũ?",
    "Định nghĩa tiêu chí thành công đo lường được và kiểm thử đối chiếu trên một bộ test nhỏ cố định",
    "Chạy thử hai câu hỏi ngẫu nhiên rồi đánh giá bằng cảm quan xem văn phong có trôi chảy hơn không",
    "Thay đổi đồng thời cả prompt, phiên bản model và cấu trúc tool trong cùng một lần kiểm tra nhanh",
    "Bổ sung thêm nhiều chỉ dẫn chung chung vào prompt mà không cần lưu lại kết quả của phiên bản cũ",
    "Không có bộ đánh giá chuẩn hóa và tiêu chí đo lường cụ thể thì việc sửa prompt chỉ mang tính cảm tính và dễ gây lỗi hồi quy. Một tập eval nhỏ cho phép so sánh định lượng trước và sau mỗi lần chỉnh sửa."
  ],
  "cd2-3": [
    "Trong ứng dụng sử dụng 2 đến 3 tool và yêu cầu structured output từ LLM, khi một tool trả về lỗi hoặc kết quả không khớp schema, cách xử lý an toàn là gì?",
    "Kiểm tra dữ liệu theo schema trước khi lưu và trả về thông báo lỗi rõ ràng để xử lý an toàn",
    "Ghi trực tiếp chuỗi phản hồi của mô hình vào cơ sở dữ liệu mà không cần qua bước xác thực",
    "Bỏ qua ngoại lệ khi tool lỗi và trả về kết quả rỗng mặc định nhằm tránh dừng luồng chạy",
    "Tăng tham số temperature lên mức tối đa để mô hình tự sáng tạo lại cấu trúc JSON bị thiếu",
    "Kết quả từ tool bên ngoài và dữ liệu sinh bởi LLM đều có thể sai định dạng hoặc gặp lỗi tạm thời. Xác thực schema trước khi dùng. Khi tool lỗi, vẫn gửi `tool_result` kèm `is_error: true` và mô tả lỗi rõ ràng để mô hình thử lại đúng cách hoặc dừng an toàn."
  ],
  // cd3
  "cd3-1": [
    "Trong kiến trúc của Model Context Protocol (MCP), các thành phần Host, Client và Server kết nối và trao đổi dữ liệu với nhau theo mô hình nào?",
    "Host chứa các Client và mỗi Client giữ một kết nối tới một Server trao đổi qua JSON-RPC",
    "Mỗi MCP Server tự quản lý giao diện của Host và kết nối trực tiếp tới nhiều mô hình khác nhau",
    "Một Client duy nhất dùng chung một kênh phát sóng để gửi đồng thời lệnh tới mọi Server cùng lúc",
    "Host giao tiếp thẳng với cơ sở dữ liệu bằng truy vấn SQL thuần mà không cần lớp trung gian nào",
    "Trong kiến trúc MCP, ứng dụng AI đóng vai trò Host quản lý các Client, và mỗi Client duy trì kết nối một-một tới một Server cụ thể. Mọi thông điệp qua lại giữa Client và Server được chuẩn hóa bằng giao thức JSON-RPC."
  ],
  "cd3-2": [
    "Nhiều nhóm trong công ty muốn dùng chung một MCP server bọc REST API nội bộ, từ nhiều máy và nhiều ứng dụng khác nhau. Nên triển khai server này theo cách nào?",
    "Dùng Streamable HTTP, chạy thành một dịch vụ dùng chung và bật xác thực cho mọi client",
    "Dùng stdio rồi cho các máy khác kết nối vào tiến trình server đó qua mạng nội bộ",
    "Dùng transport HTTP+SSE cũ vì đây là lựa chọn được khuyến nghị cho server dùng chung",
    "Bỏ server, dán mô tả REST API vào system prompt để Claude tự gọi các endpoint",
    "stdio chạy server như một tiến trình con trên máy của client nên chỉ hợp với công cụ cục bộ của một người dùng. Server dùng chung cần Streamable HTTP kèm xác thực. Transport HTTP+SSE cũ đã bị deprecated, còn mô tả trong prompt không giúp Claude tự gọi được API."
  ],
  "cd3-3": [
    "Khi sử dụng Claude Code, vì sao nên giao nhiệm vụ tìm kiếm và phân tích mã nguồn lớn cho subagent khai báo trong thư mục .claude/agents/ thay vì thực hiện tất cả trên luồng chính?",
    "Subagent có ngữ cảnh riêng và có thể gửi lại kết quả ngắn gọn cho luồng chính",
    "Subagent không bị giới hạn độ dài ngữ cảnh và tự động ghi đè trực tiếp vào cấu hình hệ thống",
    "Tệp YAML trong .claude/agents/ cho phép subagent bỏ qua toàn bộ quy tắc cấp quyền của dự án",
    "Subagent chỉ chạy được khi vô hiệu hóa hết công cụ tìm kiếm tệp ở luồng làm việc chính",
    "Các bước đọc và tìm kiếm diễn ra trong ngữ cảnh riêng. Yêu cầu subagent chỉ báo cáo phát hiện cùng vị trí tệp giúp luồng chính giữ được thông tin cần thiết."
  ],
  "cd3-4": [
    "Khi xây dựng tính năng xử lý tài liệu có các bước trích xuất, kiểm tra định dạng và lưu trữ hoàn toàn cố định, nên chọn kiến trúc nào và vì sao?",
    "Chọn Workflow vì luồng điều phối định sẵn bằng code giúp kết quả ổn định, dễ đoán và dễ kiểm soát",
    "Chọn Agent tự chủ vì việc để LLM tự chọn lại thứ tự bước luôn giảm thời gian phản hồi nhanh nhất",
    "Chọn Agent tự chủ vì mô hình sẽ tự khắc phục mọi lỗi nghiệp vụ mà không cần mã kiểm tra đầu ra",
    "Chọn Workflow vì kiến trúc này cho phép LLM tự ý sinh thêm công cụ mới ngoài danh sách định nghĩa",
    "Workflow điều phối LLM và công cụ theo trình tự lập trình sẵn nên phù hợp với quy trình cố định cần độ tin cậy cao. Agent tự chủ linh hoạt hơn cho bài toán mở nhưng tốn chi phí hơn và khó dự đoán hơn."
  ],
  "cd3-5": [
    "Khi tự viết một MCP Server và kết nối từ ứng dụng agent, vì sao Client và Server phải thống nhất phiên bản giao thức và capabilities trước khi dùng tính năng?",
    "Để mỗi bên chỉ dùng tính năng phía kia hỗ trợ và báo lỗi rõ khi phiên bản không tương thích",
    "Để Server tải toàn bộ mã nguồn của ứng dụng Host về bộ nhớ cục bộ và tự biên dịch lại giao diện",
    "Để Client gửi toàn bộ lịch sử hội thoại từ các phiên trước lên Server nhằm đồng bộ hóa trạng thái",
    "Để Server bàn giao danh sách khóa bí mật nội bộ về cho Client lưu trữ suốt thời gian chạy",
    "Đến đặc tả 2025-11-25, việc này làm một lần qua bắt tay initialize. Từ bản 2026-07-28, Client gửi phiên bản và capabilities trong _meta của từng request và gọi server/discover để biết năng lực của Server. Cả hai cách đều nhằm tránh gọi tính năng mà phía kia không hỗ trợ."
  ],
  // cd4
  "cd4-1": [
    "Khi dùng Claude Code để điều tra một lỗi phức tạp trên kho mã nguồn lớn và muốn Claude chỉ đọc mã và đề xuất kế hoạch, chưa sửa tệp cho tới khi bạn duyệt xong hướng xử lý, nên bật chế độ quyền nào?",
    "Plan Mode để Claude Code thu thập ngữ cảnh và lập kế hoạch mà chưa thực thi sửa đổi tệp",
    "Chế độ accept edits để công cụ tự động áp dụng ngay mọi chỉnh sửa tệp sau mỗi bước phân tích",
    "Chế độ auto để bỏ qua bước xác nhận quyền và cho phép ghi tệp liên tục trong suốt phiên chạy",
    "Chế độ mặc định tắt quyền đọc mã nguồn để công cụ chỉ đưa ra phán đoán dựa trên tên thư mục",
    "Plan Mode giới hạn agent ở việc thu thập ngữ cảnh và đề xuất kế hoạch hành động mà chưa thực hiện chỉnh sửa lên mã nguồn. Điều này giúp lập trình viên kiểm tra và thống nhất giải pháp trước khi chuyển sang bước sửa tệp. Plan Mode chặn công cụ sửa file nhưng lệnh shell chạy lúc lập kế hoạch vẫn có thể đổi file, nên khi cần chặn cứng hãy thêm luật deny hoặc hook."
  ],
  "cd4-2": [
    "Khi đánh giá nhiều model bằng bộ eval cho hệ thống tự động phân loại yêu cầu khách hàng với ngưỡng chính xác tối thiểu 95%, tiêu chí chọn model tối ưu chi phí là gì?",
    "Chọn model đạt ngưỡng 95% có chi phí trung bình trên mỗi tác vụ hoàn thành là thấp nhất",
    "Chọn model có đơn giá mỗi token đầu vào rẻ nhất dù tỷ lệ hoàn thành đúng chỉ đạt dưới 80%",
    "Chọn model có giá mỗi request thấp nhất dù hệ thống phải gọi thử lại nhiều lần mới xong việc",
    "Chọn model có đơn giá cao nhất vì mặc định chi phí càng cao thì hiệu quả kinh tế càng tốt",
    "Ngưỡng chính xác tối thiểu được đặt dựa trên chi phí rủi ro của một lần trả lời sai, sau đó mới tối ưu ngân sách. Tính theo chi phí mỗi tác vụ hoàn thành phản ánh đúng tổng tiêu hao thực tế hơn so với giá đơn lẻ từng request."
  ],
  "cd4-3": [
    "Một agent lập trình đọc tài liệu từ kho mã bên ngoài và có quyền chạy lệnh shell. Biện pháp nào giảm rủi ro chỉ thị độc hại trong tài liệu khiến agent chạy lệnh ngoài ý muốn?",
    "Coi nội dung đọc được là dữ liệu không tin cậy, giữ bước duyệt lệnh shell và chặn lệnh nguy hiểm bằng luật deny",
    "Lưu khóa API trong biến môi trường thay vì tệp cấu hình để mô hình không đọc trực tiếp được chuỗi khóa",
    "Tăng độ dài ngữ cảnh hệ thống để chỉ thị gốc nằm ở đầu luôn ghi đè mọi văn bản đọc thêm về sau",
    "Tắt cơ chế ghi nhật ký hook để tiến trình chạy khép kín và không làm lộ tham số dòng lệnh",
    "Chỉ thị giả trong dữ liệu chỉ gây hại khi mô hình gọi tool. Luật deny và hook PreToolUse do người dùng cấu hình, chạy tất định, nên vẫn chặn được lệnh nguy hiểm kể cả khi mô hình bị lừa. Kết hợp thêm quyền tối thiểu, sandbox và bước người duyệt cho thao tác thay đổi hệ thống."
  ],
  "cd4-4": [
    "Một đề thi thử giả định cho phép quay lại câu đã đánh dấu và có 70 câu trong 120 phút. Cách phân bổ thời gian nào giúp dành được thời gian kiểm tra lại?",
    "Dành khoảng một phút rưỡi mỗi câu ở lượt đầu, đánh dấu câu khó để quay lại",
    "Dành nửa thời gian đầu cho hai mươi câu đầu tiên nhằm bảo đảm điểm tuyệt đối trước khi sang phần sau",
    "Chỉ chọn một đáp án cho mọi câu để rút ngắn thời gian đọc đề vì điểm chuẩn chỉ cần mức trung bình khá",
    "Dành hẳn năm đến mười phút cho mỗi câu khó ngay từ lượt đầu để tránh phải quay lại đọc lại đề bài",
    "Nếu dành một phút rưỡi cho mỗi câu, lượt đầu mất tối đa 105 phút và còn ít nhất 15 phút để rà soát. Đề thật có câu không tính điểm nhưng không cho biết là câu nào, nên vẫn phải làm hết."
  ],
  "cd4-5": [
    "Sau khi làm đề thi thử, kết quả cho thấy bạn đạt điểm cao ở phần thao tác công cụ nhưng hay sai ở nhóm câu về đánh giá chất lượng và bảo mật. Bước chuẩn bị nào hiệu quả nhất trước khi đăng ký thi thật?",
    "Tập trung ôn lại tiêu chí chấm điểm tự động và các kịch bản kiểm soát rủi ro bảo mật rồi kiểm chứng bằng một lượt làm lại",
    "Đăng ký thi ngay khi điểm tổng vừa chạm ngưỡng đỗ để giữ trí nhớ ngắn hạn về cấu trúc bộ đề vừa làm",
    "Ôn tăng cường thêm phần thao tác công cụ vốn đã làm tốt để lấy điểm bù cho các câu hỏi về bảo mật",
    "Học thuộc nguyên văn đáp án của đề thi thử vì đề thi thật luôn lặp lại đúng bộ câu hỏi và thứ tự lựa chọn",
    "Rà soát đúng mảng kiến thức bị hổng như eval và bảo mật giúp nâng khả năng xử lý các tình huống biến thể trong đề thật. Kiểm chứng lại sau khi ôn bảo đảm lỗ hổng đã được khắc phục thay vì trông chờ vào may mắn."
  ],
  // ci1
  "ci1-1": [
    "An đổi tham số hàm tính phí giao hàng trong khi Bình vẫn gọi hàm cũ ở luồng thanh toán. Test riêng hai nhánh đều đạt nhưng gộp vào nhánh chung thì lỗi. Khi nhánh chung bị lỗi sau tích hợp, nhóm nên làm gì trước?",
    "Ưu tiên sửa ngay hoặc hoàn tác thay đổi vừa gây lỗi trước khi cho phép gộp thêm mã mới vào nhánh chung",
    "Tiếp tục gộp thêm các nhánh tính năng khác đang chờ để dồn lại sửa một lần vào cuối ngày cho tiết kiệm lượt dựng",
    "Tạm tắt bài kiểm thử thanh toán trên nhánh chung để các thành viên khác vẫn có thể hợp nhất mã bình thường",
    "Giữ nguyên nhánh chung bị lỗi rồi yêu cầu từng người tự chạy lại bộ kiểm thử cục bộ trên máy cá nhân",
    "Tích hợp thường xuyên giúp phát hiện xung đột giữa các phần mã ngay khi gộp vào nhánh chung. Sửa hoặc hoàn tác ngay giúp khoanh vùng nguyên nhân trong một thay đổi nhỏ thay vì để lỗi chồng chéo."
  ],
  "ci1-2": [
    "Một đội kỹ thuật thiết lập pipeline tự động kiểm thử và đưa bản dựng lên staging, sau đó dừng chờ người trực bấm duyệt thủ công rồi mới tự chạy lệnh phát hành lên production. Quy trình này thuộc mô hình nào?",
    "Continuous Delivery vì bản dựng luôn sẵn sàng phát hành nhưng vẫn cần quyết định duyệt của con người trước khi ra production",
    "Continuous Deployment vì thao tác đẩy mã lên production sau khi bấm nút được thực hiện hoàn toàn bằng kịch bản tự động",
    "Continuous Integration thuần túy vì môi trường staging chỉ dùng để gộp mã và chạy kiểm thử đơn vị của lập trình viên",
    "Triển khai thủ công truyền thống vì quy trình vẫn phụ thuộc vào thao tác của người trực vận hành trong bước cuối",
    "Điểm phân biệt giữa Continuous Delivery và Continuous Deployment là có bước phê duyệt của con người trước khi lên production hay không. Dù lệnh phát hành chạy tự động sau khi duyệt, sự hiện diện của cổng duyệt thủ công xếp quy trình này vào Continuous Delivery."
  ],
  "ci1-3": [
    "Sau khi gộp PR, pipeline đã đóng gói ứng dụng, triển khai lên staging và chạy qua smoke test thành công rồi đưa lên production. Vì sao nhóm vẫn phải theo dõi tỉ lệ thanh toán thành công sau khi lệnh triển khai báo thành công?",
    "Lệnh triển khai hoàn tất chỉ xác nhận quy trình cấp phát chạy xong, không bảo đảm người dùng thật không gặp lỗi nghiệp vụ",
    "Mỗi môi trường production tự biên dịch lại mã nguồn nên kết quả thực thi khác hoàn toàn với gói đã chạy smoke test",
    "Smoke test trên staging chỉ kiểm tra cú pháp YAML của pipeline nên không đụng tới bất kỳ luồng xử lý đơn hàng nào",
    "Hệ thống triển khai tự động luôn bỏ qua các kiểm tra bắt buộc của PR ngay sau khi gói ứng dụng được tạo xong",
    "Lệnh triển khai thành công mới cho biết hạ tầng đã nhận bản mới chứ chưa phản ánh trải nghiệm thực tế của toàn bộ lưu lượng khách hàng. Theo dõi chỉ số nghiệp vụ sau phát hành giúp phát hiện sớm lỗi thanh toán mà kiểm thử nhanh không bao phủ hết."
  ],
  "ci1-4": [
    "Khi viết bộ kiểm thử đơn vị bằng PHPUnit cho lớp ShippingFee tính phí giao hàng theo đồng với quy tắc miễn phí từ một ngưỡng nhất định, cặp giá trị biên nào giúp phát hiện lỗi lệch điều kiện so sánh?",
    "Kiểm tra đồng thời đơn hàng bằng đúng ngưỡng miễn phí và đơn hàng thấp hơn ngưỡng đúng một đồng",
    "Chỉ kiểm tra một đơn hàng giá trị bằng không và một đơn hàng lớn gấp đôi ngưỡng miễn phí cho an toàn",
    "Dùng số thực thập phân cho đơn vị đồng và bỏ qua giá trị tại ngưỡng vì ít khách hàng đặt đúng mức đó",
    "Kiểm tra trực tiếp cơ sở dữ liệu sản phẩm thật thay vì truyền giá trị đầu vào cố định vào hàm tính phí",
    "Lỗi phổ biến nhất trong điều kiện ngưỡng là nhầm giữa dấu lớn hơn và lớn hơn hoặc bằng. Thử nghiệm đúng tại ngưỡng và thấp hơn ngưỡng một đơn vị đồng xác minh chính xác ranh giới miễn phí."
  ],
  // ci2
  "ci2-1": [
    "Trong một workflow GitHub Actions có job test và job package khai báo phụ thuộc needs: test, job package cần dùng lại tệp cấu hình vừa sinh ra ở job test. Thiết kế nào giúp job package nhận đúng tệp đó?",
    "Tải tệp lên làm artifact ở cuối job test rồi tải xuống lại trong một step của job package",
    "Đọc trực tiếp thư mục làm việc của job test từ job package vì toàn bộ các job luôn chia sẻ chung một ổ đĩa",
    "Đổi từ khóa needs thành chạy nối tiếp step để hai máy ảo tự đồng bộ toàn bộ tệp tạm qua bộ nhớ chung",
    "Chạy lại lệnh cài đặt mã nguồn trong job package để tự động sao chép kết quả đầu ra từ runner của job test",
    "Khai báo needs quy định thứ tự chạy. GitHub Actions có thể cấp runner khác cho job package, nên job này không thể giả định tệp của job test có sẵn trong thư mục làm việc. Job test tải tệp lên làm artifact, rồi job package tải đúng artifact của lần chạy đó."
  ],
  "ci2-2": [
    "Khi cấu hình workflow chạy php artisan test cho dự án Laravel trên mỗi pull request, cách xử lý cấu hình và phụ thuộc nào bảo đảm tính nhất quán và an toàn?",
    "Đưa composer.lock vào Git, giữ tệp môi trường thật ngoài Git và tạo cấu hình cùng khóa tạm từ tệp mẫu trên runner",
    "Đưa thẳng tệp môi trường chứa khóa ứng dụng lên Git và bỏ qua composer.lock để CI luôn tự lấy bản thư viện mới nhất",
    "Chỉ đưa composer.json lên Git và không cần sinh khóa ứng dụng vì runner tự động chia sẻ cấu hình với máy cá nhân",
    "Sao chép thư mục vendor lên Git để không cần chạy Composer và giữ nguyên tệp môi trường cục bộ của lập trình viên",
    "Tệp khóa phụ thuộc composer.lock bảo đảm runner cài đúng phiên bản thư viện như máy cá nhân, trong khi tệp môi trường thật chứa bí mật cần giữ ngoài kho mã. Sinh tệp tạm từ bản mẫu và tạo khóa thử nghiệm trên runner giúp bài test chạy độc lập và an toàn."
  ],
  "ci2-3": [
    "Một nhóm cần giữ thời gian phản hồi trên mỗi pull request thật nhanh nhưng vẫn phát hiện được cả lỗi logic biên lẫn lỗi đứt gãy luồng mua hàng chính. Chiến lược kết hợp kiểm thử nào phù hợp nhất?",
    "Chạy số lượng lớn unit test cho các trường hợp biên kèm một số ít luồng end-to-end trọng yếu, và tách nhóm chạy song song nếu dữ liệu độc lập",
    "Chuyển toàn bộ các trường hợp biên sang kiểm thử end-to-end trên trình duyệt để mô phỏng chính xác thao tác của mọi người dùng",
    "Chỉ chạy unit test trên pull request và loại bỏ hoàn toàn integration lẫn end-to-end test khỏi mọi giai đoạn của pipeline",
    "Gộp mọi bài kiểm thử vào một tiến trình tuần tự duy nhất để ép chúng dùng chung một trạng thái dữ liệu nhằm tăng tốc độ",
    "Unit test chạy rất nhanh nên phù hợp để bao phủ dày các trường hợp biên, còn một vài kịch bản end-to-end giúp kiểm chứng luồng nghiệp vụ xuyên suốt. Tách các nhóm có dữ liệu độc lập để chạy song song sẽ rút ngắn đáng kể thời gian chờ trên PR."
  ],
  "ci2-4": [
    "Cùng một commit trên CI lúc đạt lúc trượt. Hai test chạy song song, cùng ghi vào bảng đơn hàng trong một database và cùng tạo đơn mã 42. Ở lần trượt, log báo trùng khóa 42. Nguyên nhân và cách sửa là gì?",
    "Hai test tranh chấp cùng một khóa. Cấp mã đơn riêng cho từng test và dọn dữ liệu do chính test đó tạo",
    "Runner bị lệch múi giờ hệ thống. Cần đổi giờ máy chủ CI về cùng múi giờ với máy cá nhân của người viết test",
    "Phiên bản thư viện trên CI khác máy cá nhân. Cần xóa tệp khóa phụ thuộc để CI tự nâng cấp toàn bộ gói mới",
    "Thư mục làm việc không có tệp mã nguồn. Cần kiểm tra lại bước lấy mã và đường dẫn tương đối trong lệnh chạy",
    "Nếu đơn 42 của test thứ nhất vẫn còn trong bảng khi test thứ hai ghi, lần ghi sau sẽ bị từ chối vì trùng khóa. Dùng mã đơn riêng cho từng test hoặc tách database theo tiến trình sẽ tránh được tranh chấp này."
  ],
  // ci3
  "ci3-1": [
    "Trong pipeline CI/CD, phát biểu nào phân biệt đúng vai trò và thiết kế của artifact so với cache?",
    "Artifact lưu sản phẩm đầu ra như gói dựng để job sau dùng đúng bản đó, còn cache lưu thư viện tải sẵn với khóa gồm hệ điều hành, runtime và tệp khóa phụ thuộc",
    "Cache dùng để chuyển gói ứng dụng sang job triển khai cuối cùng, còn artifact chỉ dùng tăng tốc cài thư viện và có thể mất bất cứ lúc nào",
    "Khóa cache nên đặt cố định theo tên nhánh để mọi phiên bản PHP dùng chung thư mục thư viện và không cần bước cài đặt dự phòng",
    "Nếu cache bị trống hoặc hết hạn thì pipeline bắt buộc phải dừng lỗi thay vì tự tải lại thư viện từ đầu để bảo đảm tính toàn vẹn",
    "Artifact phục vụ truyền đầu ra chính xác giữa các job hoặc lưu kết quả kiểm thử, còn cache chỉ nhằm tăng tốc tái sử dụng dữ liệu có thể tái tạo. Vì tính chất phụ thuộc môi trường, khóa cache cần gắn với hệ điều hành, phiên bản runtime và hàm băm tệp khóa."
  ],
  "ci3-2": [
    "Để bảo đảm gói chạy trên production giống hệt bản đã kiểm chứng ở staging và có thể truy vết khi sự cố xảy ra, nhóm nên tham chiếu Docker image theo cách nào?",
    "Lưu digest sha256 của image đã qua staging để triển khai sang production, kèm ghi nhận mã commit và lần chạy CI tương ứng",
    "Dựng lại image mới ngay trước khi triển khai production từ nhánh chính gắn nhãn latest để luôn nhận bản vá thư viện mới nhất",
    "Chỉ dùng thẻ nhãn latest cho cả staging và production vì nhãn này luôn khóa cứng nội dung image không thể bị ghi đè",
    "Biên dịch lại mã nguồn trực tiếp bên trong container đang chạy trên production thay vì dùng image từ registry",
    "Thẻ nhãn như latest có thể bị đẩy đè bất kỳ lúc nào hoặc kéo theo thư viện mới nếu dựng lại, làm sai lệch bản đã kiểm thử. Dùng digest sha256 bất biến giúp bảo đảm hai môi trường chạy cùng một nội dung và dễ truy ngược về commit nguồn."
  ],
  "ci3-3": [
    "Khi chuyển từ khóa tĩnh dài hạn sang OpenID Connect (OIDC) để job triển khai truy cập cloud, điều kiện nào bảo đảm tính an toàn và đúng phạm vi cấp quyền?",
    "Bật quyền yêu cầu token OIDC cho job triển khai, cấu hình nhà cung cấp cloud ràng buộc đúng kho mã, nhánh hoặc môi trường và gán vai trò vừa đủ quyền",
    "Cấp quyền yêu cầu token OIDC cho cả job chạy kiểm thử PR từ nhánh ngoài để chia sẻ chung một vai trò quản trị toàn bộ cloud",
    "Lưu chuỗi token OIDC vào biến bí mật tĩnh trong cấu hình kho mã rồi xuất ra cache để tái sử dụng cho mọi lần triển khai",
    "Chỉ cần khai báo quyền ghi token trong tệp workflow là job tự động có toàn quyền triển khai lên mọi tài khoản cloud",
    "OIDC giúp job nhận thông tin xác thực tạm thời thay cho khóa tĩnh, nhưng mức an toàn phụ thuộc vào điều kiện tin cậy phía cloud như kho mã, nhánh hay môi trường được phép. Kết hợp quyền tối thiểu cho vai trò đích giúp job kiểm thử PR không chạm được tới hạ tầng production."
  ],
  "ci3-4": [
    "Trong bước phát hành gói ZIP, pipeline tính giá trị băm SHA-256 của tệp hiện tại rồi so sánh với giá trị băm lưu ngay cạnh tệp đó trên cùng thư mục có quyền ghi mở rộng. Vì sao cách kiểm tra này chưa đủ để chứng minh nguồn gốc gói?",
    "Vì nếu kẻ tấn công sửa cả tệp gói lẫn giá trị đối chiếu lưu cùng chỗ thì phép so sánh vẫn khớp dù gói không do pipeline tin cậy tạo ra",
    "Vì thuật toán SHA-256 chỉ kiểm tra được kích thước tệp nén chứ không phát hiện được khi nội dung bên trong bị chỉnh sửa",
    "Vì công cụ nén zip trên Linux và macOS luôn tạo ra kết quả băm khác nhau ngay cả khi nén cùng một tệp nguồn",
    "Vì giá trị băm SHA-256 chỉ có hiệu lực trên image Docker chứ không áp dụng được cho gói ứng dụng dạng tệp nén",
    "So sánh mã băm chỉ xác minh tính toàn vẹn so với giá trị tham chiếu chứ không chứng thực danh tính người tạo nếu giá trị đối chiếu cũng có thể bị thay đổi. Do đó cần lấy giá trị đối chiếu từ nguồn tin cậy tách biệt."
  ],
  // ci4
  "ci4-1": [
    "Một nhóm muốn đưa phiên bản mới cho khoảng năm phần trăm người dùng thật trước, so sánh tỉ lệ lỗi với nhóm vẫn dùng bản cũ rồi mới mở rộng dần. Họ cần chuẩn bị năng lực kỹ thuật gì để áp dụng chiến lược này?",
    "Cơ chế phân luồng một phần lưu lượng sang bản mới và hệ thống đo lường chỉ số tách biệt theo từng phiên bản",
    "Nhân đôi toàn bộ cụm máy chủ thành hai môi trường hoàn chỉnh để chuyển dứt điểm toàn bộ lưu lượng chỉ trong một bước",
    "Thay tuần tự từng cặp máy chủ và chỉ cần kiểm tra xem các máy còn lại có đủ tải chịu đựng trong lúc cập nhật hay không",
    "Ngắt hoàn toàn lưu lượng người dùng trong ít phút để cập nhật đồng bộ cả mã nguồn lẫn dữ liệu sang cấu trúc mới",
    "Chiến lược canary dựa trên việc điều hướng một tỉ lệ nhỏ lưu lượng vào phiên bản mới và đối chiếu kết quả thực tế với phiên bản cũ. Nếu thiếu khả năng phân luồng và đo lường riêng từng phiên bản, nhóm không thể đánh giá rủi ro trước khi mở rộng."
  ],
  "ci4-2": [
    "Khi triển khai thuật toán tính phí mới ẩn sau feature flag cho một phần khách hàng, biện pháp nào giúp tránh tình trạng cùng một khách thấy phí nhảy qua lại giữa các trang và không làm lệch đơn đã tạo?",
    "Phân nhóm ổn định theo mã khách hàng và lưu cố định mức phí đã chốt ngay trên đơn hàng, đồng thời kiểm thử cả hai trạng thái cờ",
    "Chia ngẫu nhiên lại theo từng yêu cầu HTTP và luôn tính lại mức phí theo trạng thái cờ hiện tại mỗi khi mở lại đơn cũ",
    "Chỉ viết kiểm thử cho trạng thái bật cờ vì trạng thái tắt cờ chỉ giữ lại logic cũ nên không cần kiểm chứng cùng mã mới",
    "Tắt feature flag ngay khi phát hiện sai lệch và bỏ qua các đơn đã thu sai trước đó vì hệ thống tự động hoàn tiền",
    "Phân nhóm nhất quán theo mã khách giữ trải nghiệm đồng nhất trong suốt phiên mua hàng, còn lưu mức phí trên đơn bảo vệ dữ liệu lịch sử khi bật tắt cờ. Tắt cờ chỉ chặn lỗi phát sinh thêm trên đơn mới nên các đơn đã thu sai vẫn cần đối soát."
  ],
  "ci4-3": [
    "Trong quy trình expand-migrate-contract để đổi tên cột fee sang shipping_fee mà không làm gián đoạn các máy cũ đang chạy song song, thứ tự thao tác nào là an toàn?",
    "Thêm cột nullable, ghi kép, backfill và đối chiếu trước khi chuyển đọc. Giữ ghi kép hết thời hạn rollback, sau đó ngừng dùng cột cũ ở mọi nơi rồi mới xóa",
    "Đổi tên trực tiếp cột fee thành shipping_fee trên cơ sở dữ liệu trước rồi triển khai rolling mã ứng dụng mới",
    "Thêm cột mới rồi chuyển ứng dụng sang đọc ngay cột mới trước khi các worker nền kịp nâng cấp sang cơ chế ghi kép",
    "Vừa triển khai mã đọc cột mới vừa xóa ngay cột fee trong cùng một lần phát hành để tránh phải bảo trì thao tác ghi kép",
    "Thêm shipping_fee cho phép NULL. Chờ mọi tiến trình ghi, kể cả worker, ghi cả hai cột trong cùng giao dịch rồi mới backfill theo lô. Khi dữ liệu đã khớp, chuyển đọc sang shipping_fee và tiếp tục ghi kép để có thể rollback. Hết thời hạn rollback, triển khai mã bỏ mọi tham chiếu tới fee. Xác nhận mọi tiến trình đã cập nhật rồi mới xóa fee trong đợt sau."
  ],
  "ci4-4": [
    "Sau khi phát hành bản B thì luồng thanh toán bị lỗi, nhưng quá trình chạy vừa làm thay đổi cấu trúc dữ liệu khiến bản ổn định A trước đó không còn tương thích để chạy lại. Hướng xử lý khôi phục nào phù hợp nhất?",
    "Tạm dừng mở rộng, cô lập chức năng gây lỗi rồi sửa tiến bằng bản vá C đã được kiểm thử thay vì ép quay lui về A",
    "Chuyển toàn bộ lưu lượng trở về bản A ngay lập tức để khôi phục dịch vụ trước rồi mới kiểm tra mức tương thích dữ liệu",
    "Tiếp tục mở rộng lưu lượng cho bản B để thu thập thêm dữ liệu lỗi đầy đủ trước khi cân nhắc bước can thiệp",
    "Xóa ngay dữ liệu mới phát sinh trong giao dịch thanh toán để ép hệ thống tương thích ngược với bản A",
    "Rollback về bản trước chỉ an toàn khi bản cũ vẫn đọc ghi được cấu trúc dữ liệu hiện tại. Khi dữ liệu đã thay đổi không thể đảo ngược, cần chặn tác động lỗi và đẩy bản sửa tiến đã kiểm thử để khôi phục ổn định."
  ],
  // ci5
  "ci5-1": [
    "Quy tắc dừng canary đặt ngưỡng chênh lệch tỉ lệ lỗi từ 1 điểm phần trăm trở lên sau tối thiểu 1000 yêu cầu mỗi nhóm. Quan sát ghi nhận bản mới lỗi 20 trên 1000 yêu cầu còn bản cũ lỗi 45 trên 9000 yêu cầu. Nhóm nên quyết định thế nào?",
    "Dừng mở rộng vì đã đủ mẫu và tỷ lệ lỗi tăng từ 0,5% lên 2%, chênh 1,5 điểm phần trăm",
    "Tiếp tục mở rộng canary vì tổng số ca lỗi tuyệt đối của bản mới là 20 vẫn ít hơn con số 45 của bản cũ",
    "Giữ nguyên phạm vi theo dõi thêm vì số lượng yêu cầu của bản mới mới đạt 1000 nên chưa đủ điều kiện đánh giá",
    "Mở rộng tiếp vì tỉ lệ lỗi 2% là mức chênh lệch tương đối nhỏ so với quy mô 9000 yêu cầu của nhóm đối chứng",
    "So sánh canary phải dựa trên tỉ lệ phần trăm thay vì số lượng tuyệt đối khi hai nhóm có quy mô lưu lượng khác nhau. Ở đây chênh lệch giữa 2% và 0,5% là 1,5 điểm phần trăm trên cỡ mẫu đủ điều kiện nên phải dừng triển khai."
  ],
  "ci5-2": [
    "Một job CI mất tổng cộng 9 phút cho mỗi PR, gồm 8 phút chờ cấp runner vào giờ cao điểm và 1 phút thực thi kiểm tra. Cách nào rút ngắn đáng kể thời gian chờ mà vẫn giữ đủ mọi kiểm tra?",
    "Hủy các lần chạy trùng khi đẩy commit mới và tăng năng lực runner để giảm thời gian xếp hàng",
    "Tối ưu mã kiểm thử và bật cache cục bộ để giảm thời gian thực thi từ một phút xuống bốn mươi giây",
    "Tách bước kiểm tra một phút thành nhiều job nhỏ chạy song song trên cùng hàng đợi runner quá tải",
    "Nén kỹ thư mục phụ thuộc hơn trước khi tải lên cache để tiết kiệm thời gian truyền tệp giữa các job",
    "Khi thời gian chờ máy chiếm phần lớn tổng thời lượng, tối ưu mã test hay chia thêm job trên hàng đợi quá tải không giải quyết đúng nút thắt. Cần đo tách biệt thời gian chờ máy và thời gian thực thi để xử lý việc xếp hàng và các lần chạy trùng."
  ],
  "ci5-3": [
    "Commit A chạy test chậm nên hoàn tất sau commit B, dù commit B mới hơn đã được triển khai lên production. Cơ chế nào ngăn bản A ghi đè làm tụt phiên bản production?",
    "Lấy khóa triển khai của production, so digest của gói sắp triển khai với digest đã chọn cho production và bỏ qua job nếu hai giá trị khác nhau",
    "Xếp hàng các job triển khai theo thứ tự hoàn thành test để chạy tuần tự mà không hủy bản cũ",
    "Tăng số lần tự động thử lại cho job của commit A để bảo đảm mọi bước triển khai đều chạy đủ",
    "Tạm khóa đẩy commit mới lên nhánh chính cho đến khi toàn bộ pipeline của commit trước kết thúc",
    "Sau khi A lấy được khóa, bản được chọn cho production vẫn là B, nên job của A dừng. Một commit C vừa lên main và còn chạy test cũng chưa thay đổi lựa chọn đó. Khi cần rollback có chủ đích, nhóm chọn lại digest của A cho production rồi triển khai qua cùng bước kiểm tra."
  ],
  "ci5-4": [
    "Nhóm hạ ngưỡng miễn phí giao hàng từ 500.000 xuống 400.000 đồng cho nhóm canary 5%. Trong 100 đơn thuộc nhóm canary đủ điều kiện miễn phí theo chính sách mới, có 3 đơn bị thu phí dù mọi yêu cầu HTTP đều trả về 200. Nhóm nên xử lý thế nào?",
    "Dừng mở rộng canary, chặn việc thu sai phí ở đơn mới và đối soát ba đơn đã thu sai",
    "Tăng tỉ lệ canary lên 25% để thu thập thêm mẫu đơn hàng nhằm xác định lỗi có tự hết hay không",
    "Giữ nguyên mức canary 5% vì mọi yêu cầu HTTP đều thành công và tỉ lệ sai lệch còn tương đối nhỏ",
    "Sửa trực tiếp công thức tính phí trên cụm canary đang chạy rồi cho mở rộng tiếp lên 100% lưu lượng",
    "HTTP 200 cho biết yêu cầu đã được xử lý thành công, nhưng số tiền thu trên ba đơn lại sai. Dừng mở rộng và cô lập luồng tính phí lỗi để tránh thu sai ở đơn mới. Đối chiếu phí đã thu với mức phí đã chốt cho từng đơn bị ảnh hưởng, xử lý khoản thu thừa và kiểm tra lại luồng thanh toán trước khi mở rộng."
  ],
  // Mobile · Tuần 1
  "mb1-1": [
    "Sau setState, số lượng đổi từ 9 thành 10, còn biểu tượng const giữ nguyên. Với cùng vị trí, kiểu và key, Flutter có thể làm gì?",
    "Cập nhật Element của phần số, bố trí lại khi cần và dùng lại instance của biểu tượng",
    "Tạo lại State của dòng vì độ dài chuỗi thay đổi, đồng thời giữ Element của phần số",
    "Giữ nguyên thuộc tính của widget số và chỉ yêu cầu RenderObject vẽ lại chuỗi mới",
    "Giữ Element của cả dòng nên có thể bỏ qua bố trí lại ngay cả khi kích thước chữ đổi",
    "Widget bất biến vẫn có thể được dùng lại. Cùng kiểu và key cho phép cập nhật Element tại vị trí tương ứng. Chi phí bố trí và vẽ phụ thuộc phần thực sự thay đổi."
  ],
  "mb1-2": [
    "ListView.builder chứa hai biến thể cùng mã sản phẩm. Cần giữ State của các dòng đang hiển thị khi đổi thứ tự. Cách nào phù hợp?",
    "Gắn key theo mã dòng ở lớp ngoài cùng và ánh xạ key tới chỉ số mới sau mỗi lần sắp xếp",
    "Gắn key theo chỉ số ở lớp ngoài cùng và ánh xạ chỉ số đó tới vị trí trước khi sắp xếp",
    "Gắn key theo mã sản phẩm ở lớp ngoài cùng và tìm dòng đầu tiên khớp mã trong danh sách mới",
    "Gắn key theo mã dòng bên trong Padding không có key và bật giữ sống cho các dòng đang nhập",
    "Key theo mã dòng phân biệt cả các biến thể. findChildIndexCallback giúp danh sách dựng lười tìm được vị trí mới. Giữ sống một dòng khi cuộn không giải quyết việc ghép dòng theo vị trí."
  ],
  "mb1-3": [
    "Cha thay Stream A bằng Stream B nhưng giữ nguyên kiểu và key của CartRow. Ai nên xử lý việc đổi nguồn nếu State tự quản lý subscription?",
    "Đổi đăng ký từ A sang B trong didUpdateWidget và hủy đăng ký còn lại trong dispose",
    "Trong build, nghe B nếu nó khác A và giữ cả hai đăng ký đến lúc dòng bị gỡ khỏi màn hình",
    "Trong didChangeDependencies, đổi nguồn khi InheritedWidget gần nhất thông báo thay đổi",
    "Trong deactivate, hủy A rồi đợi initState chạy lại khi cha truyền cấu hình B vào dòng",
    "Cấu hình widget thay đổi trên cùng State sẽ đi qua didUpdateWidget. initState chỉ chạy một lần và thay tham số từ cha không nhất thiết làm thay đổi InheritedWidget."
  ],
  "mb1-4": [
    "Trong cùng một Navigator, người dùng mở hộp thoại khi trang đang lưu. Chỉ được đóng trang chỉnh sửa nếu nó còn đứng đầu sau khi lưu. Nên làm gì?",
    "Sau await, kiểm tra context.mounted và route của trang còn isCurrent trước khi pop",
    "Sau await, kiểm tra context.mounted và Navigator.canPop trước khi gọi pop trên trang",
    "Lưu NavigatorState trước await, kiểm tra nó còn mounted rồi gọi pop khi lưu thành công",
    "Sau await, kiểm tra route của trang còn isActive rồi đóng route trên cùng của Navigator",
    "Trang dưới hộp thoại vẫn có thể mounted và active. canPop chỉ cho biết có thể lấy route ra khỏi ngăn xếp. isCurrent kiểm tra đúng route đang đứng đầu Navigator đó."
  ],
  // Mobile · Tuần 2
  "mb2-1": [
    "Hai tab cần hiển thị ngay danh sách hiện tại và theo dõi thay đổi sau đó. Nguồn nào đáp ứng cả hai yêu cầu?",
    "Kho cung cấp cho mỗi tab một luồng phát trạng thái hiện tại lúc đăng ký rồi phát các thay đổi",
    "Hai tab gọi listen lần lượt trên cùng một stream single-subscription để nhận dữ liệu giống nhau",
    "Cả hai nghe một broadcast stream chỉ phát khi ghi, kể cả khi lần ghi cuối xảy ra trước lúc mở tab",
    "Mỗi tab giữ một Future đã hoàn tất và chờ lại Future đó khi tab kia ghi dữ liệu vào kho",
    "Broadcast cho phép nhiều người nghe nhưng không tự phát lại giá trị cũ. Mỗi tab cần nhận cả trạng thái ban đầu và các cập nhật tiếp theo từ kho."
  ],
  "mb2-5": [
    "Trong một lần gọi đồng bộ, chương trình in A, đặt Timer.run in D, đặt scheduleMicrotask in C rồi in B. Thứ tự nào đúng?",
    "A B C D",
    "A C B D",
    "A B D C",
    "A D C B",
    "Đoạn đồng bộ in A và B trước. Dart xử lý microtask C trước khi chuyển sang sự kiện timer D dù timer được đăng ký trước."
  ],
  "mb2-2": [
    "Người dùng gõ “ca”, xóa ô rồi gõ lại “ca”. Yêu cầu đầu hoàn tất trong lúc lần cuối đang debounce. Cách nào loại được cả dữ liệu và lỗi cũ?",
    "Tăng phiên mỗi khi đầu vào đổi và so phiên trước mọi lần cập nhật dữ liệu, lỗi hoặc trạng thái tải",
    "So chuỗi đã gửi với chuỗi trong ô nhập ngay khi nhận phản hồi rồi cập nhật nếu hai chuỗi khớp",
    "Tăng phiên khi bắt đầu gửi HTTP và giữ nguyên phiên trong thời gian chờ debounce của từ khóa mới",
    "Hủy timer debounce khi từ khóa đổi và xóa danh sách ngay khi người dùng xóa nội dung ô nhập",
    "Hai lượt có thể cùng từ khóa. Tăng phiên ngay khi nhập làm phản hồi cũ mất hiệu lực cả trong lúc chờ debounce. Hủy timer không hủy yêu cầu đã gửi."
  ],
  "mb2-3": [
    "Đo trên Android cho thấy giải mã và tạo mô hình chiếm 180 ms trên UI isolate. Thử nghiệm nào trực tiếp tách phần CPU này khỏi UI?",
    "Đưa cả giải mã và tạo mô hình vào Isolate.run rồi đo lại thời gian khung hình và bộ nhớ",
    "Đưa cả giải mã và tạo mô hình vào Future.microtask rồi chờ kết quả bằng await trong State",
    "Đổi hàm giải mã thành async và gọi sau khi Future tải dữ liệu mạng đã hoàn tất",
    "Dùng FutureBuilder để hiển thị vòng quay rồi giải mã trong builder khi snapshot có dữ liệu",
    "async, microtask và FutureBuilder đều có thể chạy phần tính toán trên UI isolate. Isolate.run chạy callback ở isolate khác trên Android và iOS. Vẫn cần đo chi phí phát sinh."
  ],
  // Mobile · Tuần 3
  "mb3-5": [
    "Cả giỏ và thanh toán phải báo cùng phí ngay cả khi ngoại tuyến. Quy tắc có nhiều ngoại lệ theo khu vực. Nên đặt logic ở đâu?",
    "Dùng một hàm nghiệp vụ chung nhận giỏ và bảng phí đã lưu, kiểm thử độc lập với giao diện",
    "Cho mỗi ViewModel tính phí riêng dựa vào các trường từ API rồi so ảnh chụp hai màn hình",
    "Cho trang thanh toán lấy kết quả cuối từ State của trang giỏ qua GlobalKey mỗi khi mở",
    "Tính phí trong bộ giải mã phản hồi mạng và lưu kết quả cố định đến lần tải thành công kế tiếp",
    "Quy tắc chung có thể tính lại khi giỏ đổi ngoại tuyến và kiểm thử bằng dữ liệu mẫu. Repository cung cấp dữ liệu, còn máy chủ vẫn cần xác nhận giá cuối khi nhận đơn."
  ],
  "mb3-6": [
    "Ứng dụng đã dùng Provider. Khi sửa một dòng, mọi ảnh sản phẩm đều build lại do cả trang nghe giỏ hàng. Bước thử nào ít xáo trộn nhất?",
    "Thu hẹp vùng lắng nghe, chọn dữ liệu từng dòng và đo số lần build cùng thời gian khung hình",
    "Đổi sang một BLoC phát cả giỏ hàng và để widget gốc tiếp tục dựng lại tất cả các dòng",
    "Đặt một bản sao giỏ vào State từng dòng rồi đồng bộ các bản sao mỗi khi chuyển màn hình",
    "Thêm RepaintBoundary quanh ảnh nhưng giữ nguyên nơi đăng ký lắng nghe của toàn trang",
    "Vùng lắng nghe quyết định phần giao diện nhận cập nhật. RepaintBoundary có thể cô lập chi phí vẽ nhưng không chặn build do widget cha. Chuyển thư viện cũng không tự thu hẹp vùng nghe."
  ],
  "mb3-7": [
    "Một người đăng xuất rồi đăng nhập lại cùng tài khoản khi lần tải giỏ trước chưa xong. Cách nào ngăn dữ liệu cũ ghi vào phiên mới?",
    "Tạo repository theo phiên, kiểm tra mã phiên tại lúc ghi và bỏ kết quả từ phiên đã đóng",
    "Dùng một repository toàn ứng dụng và so mã tài khoản trong phản hồi với tài khoản hiện tại",
    "Tạo ViewModel mới cho màn hình rồi cho cả hai yêu cầu ghi vào cùng cache theo mã tài khoản",
    "Xóa cache khi đăng xuất và cho các yêu cầu đang chạy hoàn tất để làm nóng cache đăng nhập",
    "Mã tài khoản giống nhau ở hai lần đăng nhập. Tách phạm vi và kiểm tra mã phiên ngay tại nơi ghi giúp chặn cả phản hồi về muộn sau khi giao diện cũ đã được gỡ."
  ],
  "mb2-4": [
    "API cho đặt isFavorite nhưng không kiểm tra phiên bản. Mạng có thể đảo thứ tự hai lần ghi thành công từ cùng thiết bị. Cách nào giữ phản hồi UI tức thì và giá trị cuối trên server?",
    "Hiện ý định mới nhất, gửi tuần tự theo sản phẩm và gửi tiếp nếu giá trị đã xác nhận còn khác",
    "Gửi song song, đánh số từng lần bấm rồi chỉ áp dụng phản hồi có số lớn nhất lên giao diện",
    "Gửi song song, hủy chờ Future cũ ở máy khách mỗi khi người dùng chọn trạng thái mới",
    "Debounce các lần bấm trong 300 ms rồi gửi ngay cả khi yêu cầu trước vẫn đang được xử lý",
    "Bỏ qua phản hồi cũ chỉ bảo vệ UI. Nếu máy chủ áp dụng lần ghi cũ sau lần mới, dữ liệu vẫn sai. Tuần tự hóa các lần ghi thành công và gửi giá trị mong muốn cuối cùng giải quyết tình huống này."
  ],
  // Mobile · Tuần 4
  "mb4-5": [
    "Máy chủ thay refresh token sau mỗi lần dùng. Nhiều GET cùng phiên nhận 401 do token hết hạn, một phản hồi đến sau khi refresh thành công. Nên làm gì?",
    "So phiên bản, dùng token mới hoặc chờ chung một lần refresh rồi thử lại GET một lần",
    "Đưa từng 401 vào hàng đợi, mỗi lượt dùng refresh token hiện tại để xin một cặp mới rồi gửi lại GET",
    "Chờ chung một Future khi có refresh đang chạy và luôn refresh mới nếu Future vừa được dọn",
    "Hủy các GET đang chờ khi gặp 401 đầu tiên rồi đăng xuất nếu có thêm một 401 từ cùng token cũ",
    "Chia sẻ Future xử lý được các lượt trùng thời gian. So phiên bản token còn xử lý được 401 đến muộn khi Future cũ đã kết thúc. Cần giới hạn số lần thử lại."
  ],
  "mb4-6": [
    "Android cần giữ refresh token qua lần khởi động sau. Thiết kế nào bảo vệ cả dữ liệu lưu trữ lẫn báo cáo lỗi?",
    "Lưu bản mã trong vùng riêng, quản lý khóa bằng Keystore và lọc thông tin xác thực khỏi log",
    "Lưu token trong preferences riêng, tắt sao lưu và chỉ ghi header vào báo cáo khi gặp lỗi 401",
    "Mã hóa token bằng khóa chung đặt trong cấu hình build, xóa thông tin xác thực khỏi log mạng",
    "Giữ token trong cơ sở dữ liệu đã mã hóa rồi gửi toàn bộ HTTP request cho dịch vụ phân tích lỗi",
    "Keystore bảo vệ khóa mật mã. Ứng dụng có thể dùng khóa đó để bảo vệ token. Bản sao trong log hoặc báo cáo sự cố vẫn có thể làm lộ dữ liệu dù tệp cục bộ đã được mã hóa."
  ],
  "mb4-7": [
    "POST đặt hàng timeout. API không hỗ trợ chống trùng khi POST nhưng có thể tra cứu bằng mã giao dịch phía khách. Nên làm gì trước?",
    "Tra cứu theo mã giao dịch và tiếp tục đối soát nếu chưa rõ kết quả",
    "Đợi theo cấp số nhân rồi gửi lại cùng POST với mã giao dịch cũ để tránh hai đơn cùng lúc",
    "Đổi mã giao dịch và gửi lại POST sau khi thiết bị báo kết nối Internet đã hoạt động",
    "Hủy Future đang chờ, trả giỏ về trạng thái ban đầu rồi cho người dùng bấm đặt lại ngay",
    "Timeout không xác nhận máy chủ đã hủy thao tác. Khi API không cam kết chống trùng, đổi mã hay tăng thời gian nghỉ vẫn có nguy cơ tạo thêm đơn."
  ],
  "mb4-8": [
    "Đang chờ trang hai của bộ lọc A thì người dùng đổi sang B rồi quay lại A. Con trỏ cũ vẫn hợp lệ. Điều kiện nào bảo vệ danh sách hiện tại?",
    "Chỉ nối trang khi phiên truy vấn và con trỏ khớp với lượt tải đang chờ",
    "Chỉ ghép trang nếu chuỗi bộ lọc A và thứ tự sắp xếp trùng với lựa chọn trên màn hình",
    "Ghép mọi kết quả theo ID rồi sắp xếp lại phía ứng dụng theo thứ tự của bộ lọc mới nhất",
    "Dùng con trỏ của phản hồi về sau cùng vì máy chủ đã xác nhận con trỏ đó vẫn còn hiệu lực",
    "Hai lần chọn A là hai phiên dữ liệu có thể khác nhau. So cả phiên và con trỏ ngăn phản hồi cũ nối sai trang hoặc thay con trỏ của phiên mới."
  ],
  // Mobile · Tuần 5
  "mb5-1": [
    "Trang quét vẫn mounted bên dưới trang chi tiết. Khi ứng dụng trở lại resumed, điều kiện nào phù hợp để mở camera dành riêng cho trang quét?",
    "Kiểm tra ứng dụng, route và tab đều đang hoạt động, quyền còn hiệu lực và phiên cũ đã đóng",
    "Kiểm tra State của trang vẫn mounted và quyền đã được cấp lúc mở màn hình lần đầu",
    "Kiểm tra trang quét còn isActive trong Navigator và SDK đã trả kết quả của lần quét trước",
    "Chờ khung hình đầu tiên sau resumed rồi mở camera nếu trang chưa nhận sự kiện dispose",
    "Mounted và isActive có thể vẫn đúng cho trang bị che. Cần biết trang nào thực sự hiện ra, quyền hiện tại và trạng thái tài nguyên của SDK."
  ],
  "mb3-3": [
    "Ứng dụng đã xử lý chạm thông báo FCM từ nền bằng onMessageOpenedApp. Khi mở từ trạng thái tiến trình đã dừng, người dùng lại vào trang chủ. Nên bổ sung gì?",
    "Đọc getInitialMessage một lần và chuyển đích đến vào cùng bộ xử lý chờ phiên và điều hướng",
    "Đăng ký thêm onMessage trong trang chủ để phát lại lần chạm trước khi trang được dựng",
    "Dùng onBackgroundMessage để chuyển trang ngay khi thông báo được nhận trên thiết bị",
    "Đọc thông báo đến gần nhất trong cache mỗi lần resumed rồi mở đơn hàng được ghi trong đó",
    "Nhận thông báo và chạm thông báo là hai sự kiện khác nhau. getInitialMessage cung cấp thông báo đã mở ứng dụng từ trạng thái kết thúc. onMessageOpenedApp xử lý lần mở từ nền."
  ],
  "mb5-2": [
    "Yêu cầu sản phẩm là mở link chi tiết sau đăng nhập và bấm Quay lại phải thấy danh sách đơn của đúng tab. Cách nào đáp ứng?",
    "Lưu mã đơn đã kiểm tra, sau đăng nhập chọn đúng tab và dựng danh sách cùng trang chi tiết được phép xem",
    "Lưu URI gốc, sau đăng nhập đẩy chi tiết lên Navigator gốc phía trên màn hình đăng nhập hiện tại",
    "Chọn tab đang hoạt động trước đăng nhập, thay route hiện tại bằng chi tiết sau khi máy chủ xác nhận quyền",
    "Lưu mã đơn trong biến toàn cục rồi đẩy trang chi tiết mỗi lần tab Tài khoản được dựng lại",
    "Đích đến quyết định cả tab lẫn lịch sử điều hướng. Dựng đúng ngăn xếp tránh quay lại màn hình đăng nhập. Quyền xem đơn phải được xác minh khi phiên đã sẵn sàng."
  ],
  "mb3-4": [
    "SDK quét liên tục cần giải phóng camera khi người nghe cuối cùng rời đi. Thiết kế nào tạo ranh giới rõ để kiểm thử widget?",
    "Bọc EventChannel sau giao diện Dart và nối việc bắt đầu, hủy nghe ở native với vòng đời camera",
    "Bọc MethodChannel sau giao diện Dart rồi trả nhiều kết quả trên cùng callback của một lần gọi",
    "Đưa EventChannel vào widget và chỉ xóa StreamSubscription phía Dart khi SDK báo đã quét xong",
    "Cho widget gọi SDK qua kênh trong build, lưu camera dùng chung đến khi toàn ứng dụng thoát",
    "EventChannel phù hợp với chuỗi sự kiện. Mã native phải thực sự đóng camera khi hủy nghe. Giao diện Dart cho phép thay nguồn khi kiểm thử. Một lần gọi MethodChannel chỉ trả một kết quả."
  ],
  // Mobile · Tuần 6
  "mb3-1": [
    "Biểu mẫu chỉ lưu sau khi người dùng ngừng gõ 500 ms. Người dùng gõ liên tục 8 giây rồi tiến trình dừng. Nhận định nào đúng?",
    "Có thể mất cả 8 giây nếu timer liên tục bị đặt lại và chưa có mốc ghi nào khác",
    "Chỉ mất tối đa 500 ms vì debounce buộc lưu một lần sau mỗi khoảng thời gian đó",
    "Chỉ mất ký tự cuối vì sự kiện chuyển nền luôn cho phép hoàn tất lần ghi đang đợi",
    "Có thể lấy lại toàn bộ từ State cũ khi hệ điều hành dựng lại widget cùng kiểu và key",
    "Debounce chờ một khoảng yên lặng. Gõ liên tục có thể trì hoãn lần ghi đầu tiên. Cần thêm mốc ghi theo bước hoặc định kỳ, đồng thời phân biệt lúc lên lịch với lúc dữ liệu thực sự được lưu."
  ],
  "mb3-2": [
    "Máy chủ ghi xong ghi chú rồi gặp sự cố trước khi lưu kết quả chống trùng. Hai lần gửi lại cùng mã đến đồng thời. Thay đổi nào loại bỏ khoảng hở này cho các lần tạo sau?",
    "Đặt khóa duy nhất theo tài khoản và mã thao tác, ghi mã, ghi chú và kết quả trong một giao dịch",
    "Kiểm tra sự tồn tại của mã trước khi tạo, sau đó lưu mã và kết quả trong giao dịch riêng",
    "Lưu mã chống trùng trong cache trước khi tạo, coi mọi mã đã có là bằng chứng tạo thành công",
    "Giới hạn mỗi thiết bị chỉ có một luồng gửi và xóa thao tác cục bộ ngay khi nhận kết nối HTTP",
    "Ràng buộc duy nhất xử lý cạnh tranh. Một giao dịch bao trùm cả thay đổi nghiệp vụ và kết quả loại bỏ tình huống ghi chú đã tồn tại nhưng máy chủ chưa biết mã thao tác. Dữ liệu cũ đã gặp sự cố cần được đối soát riêng."
  ],
  "mb6-1": [
    "A xóa ghi chú phiên bản 7. B gửi sửa dựa trên phiên bản 7 và máy chủ báo xung đột do đã xóa. B vẫn được phép lưu nội dung riêng. Nên làm gì?",
    "Giữ bản sửa cục bộ, báo xung đột và cho người dùng chọn tạo bản sao với mã mới",
    "Gửi lại dưới dạng upsert cùng mã nếu thời gian sửa trên thiết bị B mới hơn lúc xóa",
    "Bỏ điều kiện phiên bản rồi gửi lại bản sửa vì máy chủ đã xác nhận không còn bản gốc",
    "Áp dụng dấu xóa ngay cho cả dữ liệu máy chủ lẫn mọi chỉnh sửa chưa gửi trên B",
    "Bản sửa được tạo trên dữ liệu cũ. Tự ghi lại cùng mã có thể đảo quyết định xóa của A. Tách bản sửa thành bản nháp cho phép người dùng quyết định mà vẫn bảo toàn lịch sử."
  ],
  "mb6-2": [
    "Một lô có 50 thao tác. Sau 17 xác nhận, hệ điều hành kết thúc lượt chạy nền. Cách nào giúp lượt sau tiếp tục an toàn?",
    "Lưu xác nhận từng thao tác và gửi lại mục chưa xác nhận với mã cũ khi có cơ hội chạy tiếp",
    "Lưu chỉ số phần tử cuối đã gửi qua mạng rồi tiếp tục từ vị trí kế tiếp dù chưa nhận kết quả",
    "Xóa cả lô khỏi đĩa trước khi gửi và giữ các mục chưa hoàn tất trong một isolate dài hạn",
    "Tạo mới mã cho phần còn lại của lô và đợi đúng mốc 15 phút kế tiếp để gửi bù",
    "Gửi đi chưa đồng nghĩa với được xác nhận. Tiến độ bền vững cùng mã thao tác ổn định cho phép tiếp tục sau gián đoạn, kể cả khi lần ghi cuối đã thành công nhưng mất phản hồi."
  ],
  // Mobile · Tuần 7
  "mb4-1": [
    "Trên máy 60 Hz, nhiều khung hình chậm có UI 5 ms và raster 24 ms. Thử nghiệm nào nên ưu tiên?",
    "Giữ dữ liệu và bố cục, giảm từng hiệu ứng vẽ phức tạp rồi đo lại raster trên cùng đoạn cuộn",
    "Chuyển giải mã JSON sang isolate mới và so thời gian tải API trước và sau khi thay đổi",
    "Tách nhỏ các widget nhận setState rồi dùng số lần build làm tiêu chí duy nhất để kết luận",
    "Chuyển sang máy 120 Hz và so số FPS trung bình giữa hai máy khi chạy cùng danh sách",
    "Raster vượt khoảng thời gian một nhịp màn hình trong mẫu đo, còn UI tương đối thấp. Thay từng yếu tố ảnh hưởng tới vẽ giúp kiểm tra giả thuyết mà không đổi điều kiện đo."
  ],
  "mb4-2": [
    "Ảnh ngang 4000 × 3000 phải phủ kín ô 100 × 100 điểm logic ở tỉ lệ 3 bằng BoxFit.cover. Chỉ đặt một chiều giải mã. Chọn kích thước nhỏ nhất trong các phương án vẫn tránh phóng lớn?",
    "cacheHeight bằng 300 pixel để ảnh giải mã có kích thước 400 × 300",
    "cacheWidth bằng 300 pixel để ảnh giải mã có kích thước 300 × 225",
    "cacheHeight bằng 400 pixel để ảnh giải mã có kích thước khoảng 533 × 400",
    "cacheWidth bằng 360 pixel để ảnh giải mã có kích thước 360 × 270",
    "Mỗi chiều phải đạt ít nhất 300 pixel khi phủ kín ô vuông. Chiều cao 300 là đủ với nguồn 4:3. Chiều cao 400 cũng đủ nhưng tốn thêm bộ nhớ. Ảnh gốc ở 4 byte mỗi điểm ảnh tốn khoảng 48 MB."
  ],
  "mb7-1": [
    "Sau 20 lần mở rồi đóng trang, 20 DetailState vẫn sống sau GC. Đường tham chiếu dẫn từ nguồn sự kiện toàn ứng dụng qua callback tới từng State. Sửa ở đâu?",
    "Hủy đăng ký của trang khi dispose và kiểm tra lại số State còn sống sau cùng kịch bản",
    "Bổ sung kiểm tra mounted trong callback để sự kiện không còn gọi setState sau khi đóng",
    "Đặt giới hạn bộ nhớ đệm ảnh thấp hơn để giảm tổng bộ nhớ tiến trình sau mỗi lần mở",
    "Gán UniqueKey mới cho trang mỗi lần mở để Flutter tạo State khác với lần mở trước",
    "Kiểm tra mounted ngăn cập nhật giao diện sau dispose nhưng callback vẫn có thể giữ State. Hủy đăng ký cắt đường tham chiếu từ nguồn sống lâu tới màn hình."
  ],
  "mb4-3": [
    "Nhóm cần xác minh hai lần chạm rất nhanh chỉ gọi repository một lần khi yêu cầu đầu còn treo. Bài kiểm thử nhỏ nhất đi qua đúng tương tác này là gì?",
    "Dựng trang bằng widget test, giữ Future của kho giả chưa hoàn tất, chạm hai lần và đếm lời gọi",
    "Gọi trực tiếp hàm gửi trong ViewModel hai lần bằng unit test rồi đếm số lần kho giả phản hồi",
    "Chạy luồng đặt đơn qua máy chủ thử nghiệm, mô phỏng timeout và đếm số đơn tạo trong cơ sở dữ liệu",
    "Dựng trang bằng widget test, chạm một lần rồi đối chiếu ảnh nút trước và sau khi bị vô hiệu hóa",
    "Widget test có thể tạo đúng hai lần chạm và quan sát số lần gọi ở ranh giới repository. Unit test bỏ qua liên kết nút. Đếm đơn phía máy chủ có thể che việc giao diện gọi hai lần nếu server đã chống trùng."
  ],
  // Mobile · Tuần 8
  "mb8-1": [
    "CI chọn đúng nhánh và tên tệp có chữ production nhưng bản cài vẫn gọi staging. Bước nào phát hiện trực tiếp lỗi này trước khi phát hành rộng?",
    "Cài bản từ kênh nội bộ, xác minh mã ứng dụng và kiểm tra máy chủ thực tế nhận yêu cầu thử",
    "Kiểm tra tên nhánh, tên workflow và giá trị biến môi trường trước khi chạy lệnh dựng ứng dụng",
    "Xác minh chữ ký, số bản dựng và mã băm khớp với tệp đã tải lên kho phân phối nội bộ",
    "Chạy unit test kiểm tra URL mặc định trong mã Dart bằng cấu hình giả lập của môi trường production",
    "Tên tệp và chữ ký không chứng minh cấu hình lúc chạy. Kiểm tra bản phân phối thực tế phát hiện cả trường hợp chọn sai cấu hình dịch vụ hoặc ghi đè URL sau khi dựng."
  ],
  "mb8-2": [
    "Sau cập nhật, thời gian đến khung hình đầu giữ nguyên nhưng người dùng phải chờ lâu mới bấm được. Phép đo nào sát triệu chứng nhất?",
    "Đo p95 đến lúc dùng được màn hình và xem dấu vết khởi tạo sau khung hình đầu",
    "So số phiên không crash và thời gian trung bình tới khung hình đầu của toàn bộ người dùng",
    "So tốc độ khung hình trung bình khi cuộn danh sách sau khi màn hình đã tương tác được",
    "Đo độ trễ API ở máy chủ theo ngày và so số lần khởi động của tất cả phiên bản đang chạy",
    "Khung hình đầu có thể chỉ là màn hình chờ. Đo đến khi tương tác được phản ánh cả công việc khởi tạo tiếp theo. Phân nhóm và dấu vết xử lý giúp xác định điểm chậm."
  ],
  "mb4-4": [
    "Sau khi dừng mở rộng phát hành, bạn thấy crash trong bước nâng cấp cơ sở dữ liệu từ v3 lên v6. Thử nghiệm nào có giá trị nhất?",
    "Tạo dữ liệu và thao tác chờ bằng v3, cài đè v6, ngắt khi chuyển đổi rồi thử mở lại với bản sửa",
    "Cài sạch v6, tạo cùng số bản ghi bằng API mới rồi kiểm tra khả năng khởi động khi mất mạng",
    "Chỉ nâng từ v5 lên v6 vì bước thay đổi lược đồ mới nhất là nơi xuất hiện dấu vết lỗi",
    "Tạo cơ sở dữ liệu bằng v6, hạ số phiên bản trong metadata xuống v3 rồi chạy lại ứng dụng",
    "Dữ liệu tạo bằng v3 mới tái hiện được lược đồ và các giả định cũ. Chỉ hạ số phiên bản không tái tạo cấu trúc cũ. Cần thử cả khả năng phục hồi và bảo toàn thao tác chưa gửi."
  ],
  "mb8-3": [
    "Bản mới đang phát hành từng phần tạo đơn trùng, dù crash không tăng. Có cờ tắt luồng mới và đường đặt hàng cũ vẫn an toàn. Ưu tiên gì?",
    "Dừng mở rộng, tắt luồng lỗi, đối soát đơn trùng và xác minh bản sửa trước khi tăng tiếp",
    "Tạm dừng cập nhật tự động và chờ thiết bị đã cài quay lại bản trước rồi mới đối soát đơn",
    "Giữ tỉ lệ phát hành hiện tại, tăng thời gian quan sát crash để có đủ dữ liệu trước khi tắt tính năng",
    "Phát hành bản sửa cho toàn bộ người dùng ngay khi unit test đạt rồi kiểm tra số đơn trùng sau",
    "Đơn trùng là lỗi nghiệp vụ có tác động thực dù ứng dụng không văng. Dừng mở rộng chỉ giới hạn một phần phạm vi. Cần xử lý thiết bị đã cài và những giao dịch đã bị ảnh hưởng."
  ],
  // Senior PHP theo JD
  "q167": [
    "Hai khoản tiền cùng có giá trị 100 nhưng khác mã tiền tệ. Quy tắc nào cần đặt trong Money?",
    "Kiểm tra mã trước khi cộng và giữ đơn vị nhỏ nhất",
    "Ép cả hai sang float trước phép cộng",
    "Bật strict_types cho hai số nguyên",
    "Dùng readonly cho trường amount",
    "Kiểu dữ liệu không thể tự phân biệt 100 JPY với 100 USD. Đối tượng tiền cần mang cả đơn vị và quy tắc tính."
  ],
  "q178": [
    "Admin và API đều duyệt cùng đơn. Đặt kiểm tra chuyển trạng thái ở đâu?",
    "Ca sử dụng chung với cập nhật có điều kiện",
    "Chỉ trong nút duyệt Filament",
    "Chỉ trong middleware của API",
    "Trong hai bản sao logic giao diện",
    "Luồng ghi chung bảo vệ quy tắc trên cả hai đường vào và có thể phát hiện lần duyệt đồng thời."
  ],
  "q183": [
    "Sau chuyển DB đã có đơn mới ở đích. Vì sao không thể chỉ đổi kết nối về nguồn?",
    "Nguồn có thể thiếu giao dịch phát sinh sau chuyển đổi",
    "Hai DB luôn có cùng sequence",
    "Đổi kết nối tự xóa mọi bản ghi ở đích",
    "Snapshot cũ tự nhận các thay đổi từ đích",
    "Cần đồng bộ ngược hoặc đối soát phần phát sinh trước khi quay lại để tránh bỏ sót đơn."
  ],
  "q185": [
    "Thuộc tính sản phẩm linh hoạt, tồn kho cần giao dịch nhất quán. Phương án khởi đầu ít chi phí vận hành?",
    "Giữ tồn kho quan hệ và thử cột JSON cho thuộc tính",
    "Tách hai DB ngay vì có dữ liệu linh hoạt",
    "Dùng cache làm nguồn duy nhất cho tồn kho",
    "Nhân đôi toàn bộ sản phẩm và cho ghi độc lập",
    "Một DB có thể đáp ứng cả hai yêu cầu. Cần chứng minh lợi ích trước khi thêm chi phí đồng bộ giữa các kho."
  ],
  "q189": [
    "Đối tác có thể đã tạo vận đơn nhưng worker mất phản hồi. Nên làm gì?",
    "Tra cứu theo mã ổn định hoặc dùng lại khóa đối tác hỗ trợ",
    "Đổi khóa sau mỗi timeout để tránh trùng khóa",
    "Đánh dấu chắc chắn thất bại và tạo đơn mới",
    "Xác nhận message rồi bỏ qua ca chưa rõ",
    "Timeout không chứng minh thao tác thất bại. Cần xác minh trạng thái hoặc có cơ chế chống trùng ở đối tác."
  ],
  "q190": [
    "Queue chậm, CPU thấp, API đối tác liên tục trả 429. Ưu tiên gì?",
    "Giới hạn đồng thời và lùi thời gian thử lại",
    "Tăng worker gấp mười ngay lập tức",
    "Thử lại liên tục không chờ",
    "Giảm timeout về gần 0 cho mọi request",
    "Hạn mức phía ngoài là nút thắt. Tăng nhu cầu có thể khiến hàng đợi chậm hơn."
  ],
  "q194": [
    "Làm sao giảm chênh lệch giữa ảnh Docker đã kiểm tra và ảnh triển khai?",
    "Kiểm tra khởi động ảnh phát hành và dùng cùng digest",
    "Build lại từ latest sau khi kiểm thử",
    "Dùng composer update riêng trên production",
    "Chỉ kiểm tra trên máy có đủ dependency phát triển",
    "Cùng digest xác định đúng nội dung ảnh. Smoke test ảnh phát hành phát hiện phụ thuộc dev bị thiếu."
  ],
  "q198": [
    "Đồng bộ 100.000 sản phẩm bị ngắt ở lô 60. Thiết kế nào hỗ trợ chạy tiếp an toàn?",
    "Checkpoint sau lô hoàn tất và upsert theo ID nguồn",
    "Tạo ID mới cho mọi dòng khi chạy lại",
    "Chỉ giữ vị trí trong bộ nhớ worker",
    "Đánh dấu hoàn thành trước khi lưu lô",
    "Checkpoint bền vững giới hạn phần cần làm lại. Khóa nguồn ổn định giúp tránh tạo bản sao."
  ],
  "q199": [
    "Hai ngôn ngữ dùng cùng URL và nhận nhầm nội dung qua CDN. Cần rà soát gì?",
    "Khóa cache theo ngôn ngữ tại CDN và ứng dụng",
    "Chỉ tăng TTL toàn trang",
    "Chỉ xóa cache trình duyệt của biên tập viên",
    "Dùng cùng bản HTML cho mọi ngữ cảnh",
    "Mỗi tầng dùng chung phải phân biệt biến thể ngôn ngữ hoặc bỏ qua cache cho nội dung đó."
  ],
  "q202": [
    "PR sửa lỗi thanh toán khẩn cấp kèm refactor lớn. Hướng review nào giảm rủi ro?",
    "Tách bản sửa nhỏ có test tái hiện rồi review refactor riêng",
    "Gộp toàn bộ vì cùng tác giả",
    "Hoãn mọi thay đổi đến khi refactor hoàn tất",
    "Chỉ đọc các dòng thay đổi định dạng",
    "Bản vá nhỏ giúp xác minh, triển khai và quay lui độc lập trong lúc vẫn kiểm soát chất lượng."
  ],
  "q203": [
    "Chưa có sandbox nhưng cần báo thời gian tích hợp. Cách trả lời hữu ích nhất?",
    "Đưa khoảng ước lượng, giả định và mốc xác minh lại",
    "Cam kết ngày cố định theo trường hợp tốt nhất",
    "Loại toàn bộ thời gian kiểm thử khỏi kế hoạch",
    "Chờ sandbox mà không phân tích phần đã biết",
    "Tách bất định khỏi công việc rõ ràng giúp PM quyết định phạm vi và quản lý rủi ro."
  ],
  "q204": [
    "AI đổi lưu từng model sang cập nhật hàng loạt. Test nào dễ phát hiện khác biệt nghiệp vụ?",
    "So sánh audit log, sự kiện và dữ liệu sau hai cách ghi",
    "Chỉ so thời gian trung bình",
    "Chỉ kiểm tra PHP không báo lỗi cú pháp",
    "Chỉ đếm số dòng trước cập nhật",
    "Cập nhật hàng loạt có thể bỏ qua sự kiện từng model. Số dòng đúng chưa chứng minh đầy đủ tác dụng phụ."
  ],
  "q205": [
    "A payment incident is under investigation. Which update is appropriate before reconciliation?",
    "We are checking for duplicates and will update you by 10:30 UTC.",
    "We can rule out duplicates because the server restarted.",
    "The database is definitely at fault because requests slowed down.",
    "All payments failed because some confirmations were late.",
    "Giới hạn phát biểu theo điều đã biết và cam kết thời điểm cập nhật. Chậm xác nhận chưa chứng minh mất hay trùng giao dịch."
  ],
  "q206": [
    "Khi kể về quyết định phải đảo ngược, bằng chứng nào thể hiện khả năng học hỏi rõ nhất?",
    "Nêu giả định cũ, số liệu làm đổi ý và cách điều chỉnh quy trình",
    "Chỉ liệt kê công nghệ thay thế",
    "Chỉ nêu thời gian đã dành cho dự án",
    "Nhấn mạnh mọi người từng đồng ý với mình",
    "Nêu tín hiệu thay đổi và hành động tiếp theo giúp người nghe đánh giá cách bạn quyết định dưới điều kiện bất định."
  ],
  // Bổ sung 211–229
  "q211": [
    "Một hệ thống cũ lưu mật khẩu bằng sha1 kèm salt. Cách chuyển đổi nào đúng?",
    "Dùng password_hash cho mật khẩu mới và băm lại bằng password_hash khi người dùng đăng nhập thành công",
    "Giải mã toàn bộ sha1 rồi băm lại bằng bcrypt trong một lần migration",
    "Giữ sha1 nhưng tăng độ dài salt lên 64 ký tự",
    "Mã hóa mật khẩu bằng AES với APP_KEY để có thể khôi phục khi cần",
    "Hàm băm một chiều không thể giải ngược. Cách thông thường là băm lại khi có mật khẩu gốc lúc đăng nhập, hoặc bọc sha1 cũ trong password_hash rồi xác minh theo hai bước. Mã hóa hai chiều cho phép ai có khóa đọc lại mọi mật khẩu."
  ],
  "q212": [
    "Biểu thức match ($status) { 1 => 'paid', default => 'other' } nhận $status là chuỗi \"1\". Kết quả là gì?",
    "Trả về 'other' vì match so sánh bằng === nên chuỗi \"1\" không khớp số 1",
    "Trả về 'paid' vì match ép kiểu giống switch",
    "Ném UnhandledMatchError vì giá trị là chuỗi",
    "Ném TypeError vì nhánh khai báo kiểu int",
    "match dùng so sánh chặt. Chuỗi \"1\" không bằng số 1 nên rơi vào default. Nếu không có default, match ném UnhandledMatchError."
  ],
  "q213": [
    "Lớp cha khai báo public static function create() { return new self(); }. Gọi Admin::create() với Admin kế thừa lớp cha thì nhận được gì?",
    "Một đối tượng của lớp cha vì self gắn với lớp nơi viết mã",
    "Một đối tượng Admin vì self luôn trỏ tới lớp được gọi",
    "Lỗi vì phương thức static không được tạo đối tượng",
    "Một đối tượng Admin nếu lớp Admin không khai báo constructor",
    "self được xác định tại nơi viết mã. Muốn nhận lớp được gọi lúc chạy phải dùng new static()."
  ],
  "q214": [
    "Cột paid_at lưu UTC. Cần doanh thu ngày 1/3 theo giờ Việt Nam. Khoảng truy vấn nào đúng?",
    "Từ 2026-02-28 17:00:00 đến trước 2026-03-01 17:00:00 theo UTC",
    "Từ 2026-03-01 00:00:00 đến 2026-03-01 23:59:59 theo UTC",
    "Dùng WHERE DATE(paid_at) = '2026-03-01'",
    "Từ 2026-03-01 07:00:00 đến trước 2026-03-02 07:00:00 theo UTC",
    "Giờ Việt Nam là UTC+7, nên 00:00 ngày 1/3 tương ứng 17:00 ngày 28/2 theo UTC. Khoảng nửa mở tránh bỏ sót phần giây cuối ngày và vẫn dùng được index."
  ],
  "q215": [
    "Một cookie cũ chứa dữ liệu serialize và được đọc bằng unserialize($_COOKIE['prefs']). Rủi ro chính là gì?",
    "Kẻ tấn công có thể dựng đối tượng của lớp có sẵn và kích hoạt magic method dẫn tới thực thi mã",
    "Cookie lớn hơn 4 KB sẽ làm unserialize trả về false",
    "Dữ liệu mất kiểu số nguyên sau khi giải mã",
    "Trình duyệt chặn cookie chứa dấu ngoặc nhọn",
    "unserialize có thể tạo đối tượng của bất kỳ lớp nào đã nạp hoặc autoload được. Chuỗi gadget từ thư viện có sẵn có thể ghi file hoặc chạy lệnh. Dùng JSON, hoặc ký dữ liệu và đặt allowed_classes."
  ],
  "q216": [
    "API nhận URL ảnh, kiểm tra host không phải \"localhost\" rồi tải bằng HTTP client có bật tự chuyển hướng. Lỗ hổng nào còn lại?",
    "Một URL công khai có thể chuyển hướng hoặc phân giải DNS tới IP nội bộ như 169.254.169.254",
    "Ảnh PNG có thể chứa mã JavaScript chạy trên máy chủ",
    "HTTP client sẽ gửi cookie phiên của người dùng tới URL đó",
    "Không còn lỗ hổng vì localhost đã bị chặn",
    "Chặn theo tên host không ngăn được tên miền trỏ về IP nội bộ hay chuyển hướng. Cần kiểm tra IP sau khi phân giải, kết nối đúng IP đó và kiểm tra lại mỗi lần chuyển hướng."
  ],
  "q217": [
    "Endpoint /api/me trả hồ sơ người dùng đi qua CDN. Header nào phù hợp?",
    "Cache-Control: private hoặc no-store để CDN không lưu phản hồi dùng chung",
    "Cache-Control: public, s-maxage=300 để giảm tải cho API",
    "Chỉ cần ETag vì CDN sẽ tự phân biệt người dùng",
    "Expires: 0 kèm Cache-Control: public",
    "Phản hồi riêng từng người không được nằm trong cache dùng chung. ETag chỉ giúp xác thực lại, không tách cache theo người dùng."
  ],
  "q218": [
    "Nhóm muốn tìm khách hàng theo số điện thoại nhưng cột phone đã dùng cast encrypted. Cách nào phù hợp?",
    "Thêm cột băm HMAC của số điện thoại đã chuẩn hóa và tìm theo cột đó",
    "Dùng WHERE phone LIKE '%0912%' trên cột đã mã hóa",
    "Mã hóa từ khóa tìm kiếm rồi so sánh bằng chuỗi vì kết quả mã hóa luôn giống nhau",
    "Bỏ mã hóa vì dữ liệu đã nằm trong DB riêng",
    "Mã hóa của Laravel dùng IV ngẫu nhiên nên cùng giá trị cho ra chuỗi khác nhau. Cột băm có khóa cho phép tìm chính xác mà không lưu giá trị gốc."
  ],
  "q219": [
    "Trong ứng dụng Laravel 12 tạo mới, bạn cần thêm middleware gắn request ID cho mọi request. Đặt ở đâu?",
    "Gọi $middleware->append() trong withMiddleware ở bootstrap/app.php",
    "Thêm vào mảng $middleware của app/Http/Kernel.php",
    "Đăng ký trong config/app.php ở khóa providers",
    "Gọi Route::middleware() trong từng controller",
    "Từ Laravel 11, skeleton mới không còn app/Http/Kernel.php. Middleware toàn cục được cấu hình trong bootstrap/app.php."
  ],
  "q220": [
    "Worker có --memory=512 nhưng container giới hạn 512 MB và hay bị dừng giữa job. Thay đổi nào hợp lý?",
    "Đặt --memory thấp hơn giới hạn container, thêm --max-jobs và tìm nguồn rò bộ nhớ",
    "Tăng --timeout để job có thêm thời gian hoàn tất",
    "Tắt --memory để worker không tự thoát",
    "Chạy nhiều tiến trình worker hơn trong cùng container",
    "--memory chỉ được kiểm tra giữa các job. Nếu ngưỡng bằng giới hạn container, hệ điều hành sẽ dừng tiến trình trước. Giới hạn số job và thời gian sống giúp giảm tác động trong lúc tìm nguyên nhân."
  ],
  "q221": [
    "Closure trong DB::transaction(fn, 3) gọi API thanh toán rồi ghi đơn. Lần đầu gặp deadlock. Điều gì có thể xảy ra?",
    "Closure chạy lại nên API thanh toán có thể bị gọi hai lần",
    "Laravel chỉ chạy lại câu SQL bị deadlock, API không bị gọi lại",
    "Laravel hoàn tác luôn cả lời gọi API thanh toán",
    "Tham số 3 là số giây chờ trước khi thử lại",
    "Laravel chạy lại toàn bộ closure khi gặp deadlock. Tác dụng phụ ngoài DB không được hoàn tác, nên phải đặt sau commit hoặc dùng khóa idempotency."
  ],
  "q222": [
    "4 máy, mỗi máy pm.max_children = 60, thêm 30 worker queue. MySQL để max_connections mặc định. Nhận định nào đúng?",
    "Có thể cần tới khoảng 270 kết nối, vượt mặc định 151, nên phải giảm tiến trình hoặc dùng pooler",
    "PHP tự dùng chung kết nối giữa các tiến trình nên chỉ cần khoảng 4 kết nối",
    "Bật PDO persistent sẽ giảm tổng số kết nối xuống còn một mỗi máy",
    "Chỉ worker queue mới mở kết nối DB, FPM thì không",
    "Mỗi tiến trình PHP giữ kết nối riêng: 4 × 60 + 30 = 270. Kết nối persistent vẫn gắn với từng tiến trình nên không giảm được tổng số."
  ],
  "q223": [
    "Bảng users dùng soft delete và có UNIQUE (email, deleted_at) trên MySQL. Điều gì xảy ra?",
    "Hai tài khoản đang hoạt động có thể trùng email vì NULL không bằng NULL trong ràng buộc unique",
    "Người dùng đã xóa không thể đăng ký lại bằng email cũ",
    "MySQL từ chối tạo index vì deleted_at có thể NULL",
    "Ràng buộc hoạt động đúng như unique trên email cho bản ghi chưa xóa",
    "Unique index cho phép nhiều dòng có NULL. Với hai dòng chưa xóa, deleted_at đều là NULL nên cặp giá trị không bị coi là trùng. Cần partial index hoặc cột sinh."
  ],
  "q224": [
    "Nhóm cần cho dịch vụ báo cáo mới đọc lại toàn bộ sự kiện đơn hàng của 7 ngày qua. Lựa chọn nào phù hợp nhất?",
    "Kafka với thời gian lưu đủ dài để consumer mới đọc lại từ offset cũ",
    "Redis queue mặc định của Laravel vì job được giữ lại sau khi xử lý",
    "SQS standard vì message tự phát lại sau visibility timeout",
    "RabbitMQ với một queue chung cho mọi consumer",
    "Kafka lưu log theo thời gian cấu hình, và mỗi consumer group giữ offset riêng. Hàng đợi tác vụ thường xóa message sau khi xử lý thành công."
  ],
  "q225": [
    "Vì sao WHERE name LIKE '%khoác%' thường không dùng được index B-tree trên name?",
    "Wildcard ở đầu khiến DB không biết bắt đầu từ vị trí nào trong thứ tự đã sắp của index",
    "B-tree không lưu được chuỗi có dấu tiếng Việt",
    "LIKE luôn phân biệt hoa thường nên bỏ qua index",
    "Index chỉ dùng được với cột số",
    "B-tree sắp theo tiền tố. LIKE 'khoác%' dùng được khoảng tiền tố, còn '%khoác%' phải kiểm tra từng dòng."
  ],
  "q226": [
    "Trình duyệt mất kết nối WebSocket 30 giây rồi kết nối lại. Cách nào giữ trạng thái đơn hiển thị đúng?",
    "Sau khi kết nối lại, gọi API lấy trạng thái hiện tại thay vì chỉ chờ sự kiện tiếp theo",
    "Tăng thời gian giữ kết nối của Reverb để không bao giờ mất message",
    "Lưu mọi sự kiện trong localStorage để phát lại phía client",
    "Chuyển kênh private sang public để kết nối lại nhanh hơn",
    "Broadcast không bảo đảm giao message lúc client mất kết nối. Trạng thái chuẩn nằm ở API, sự kiện chỉ báo cho client biết cần cập nhật."
  ],
  "q227": [
    "Form quản trị trong plugin đã kiểm tra nonce bằng check_admin_referer. Vì sao vẫn cần current_user_can?",
    "Nonce chỉ chống request giả mạo từ trang khác, không cho biết người dùng có quyền thực hiện thao tác",
    "Nonce hết hạn sau mỗi request nên không dùng được cho form",
    "current_user_can tự kiểm tra cả nonce nên chỉ cần một hàm",
    "Nonce chỉ hoạt động với REST API, không với form admin",
    "Một người dùng đã đăng nhập với quyền thấp vẫn có thể lấy nonce hợp lệ từ trang họ được xem. Kiểm tra quyền phải tách riêng khỏi chống CSRF."
  ],
  "q228": [
    "Trang chủ WordPress gọi WP_Query chỉ để lấy 12 ID sản phẩm, không cần phân trang. Thiết lập nào giảm tải DB?",
    "fields => ids và no_found_rows => true để không nạp toàn bộ post và bỏ truy vấn đếm tổng",
    "posts_per_page => -1 để lấy hết rồi cắt bằng PHP",
    "suppress_filters => true để tăng tốc truy vấn",
    "Chuyển sang get_posts vì hàm này luôn dùng object cache",
    "WP_Query mặc định nạp đối tượng post và đếm tổng số dòng phục vụ phân trang. Chỉ lấy ID và bỏ phần đếm giúp giảm truy vấn khi không cần."
  ],
  "q229": [
    "Script Doctrine gọi persist cho 100.000 entity và chỉ flush một lần ở cuối. Vấn đề chính là gì?",
    "Unit of work giữ toàn bộ entity nên bộ nhớ tăng và lần flush phải tính thay đổi trên tất cả",
    "Doctrine tự flush sau mỗi 20 lần persist nên dữ liệu bị ghi trùng",
    "persist ghi ngay xuống DB nên flush cuối là thừa",
    "Doctrine giới hạn mỗi transaction 1.000 dòng nên script sẽ lỗi",
    "persist chỉ đưa entity vào unit of work. Flush rồi clear theo lô giới hạn số entity được quản lý cùng lúc."
  ],
  "q230": [
    "Cache, session và queue dùng chung một Redis đặt allkeys-lru. Khi bộ nhớ đầy, rủi ro nào nghiêm trọng nhất?",
    "Redis có thể xóa cả danh sách job đang chờ mà không báo lỗi cho ứng dụng",
    "Redis từ chối mọi lệnh đọc cho đến khi được khởi động lại",
    "Chỉ key cache bị xóa vì queue nằm ở số DB khác trong cùng instance",
    "Redis tự chuyển job sang đĩa rồi nạp lại khi có bộ nhớ",
    "allkeys-lru xét mọi key trong instance, kể cả ở số DB khác. Nên tách instance cache khỏi instance queue và dùng noeviction cho queue."
  ],
  "q231": [
    "Cần lấy 10 người điểm cao nhất, điểm được cộng liên tục từ nhiều máy chủ. Cách dùng Redis nào phù hợp?",
    "Dùng sorted set, cộng điểm bằng ZINCRBY và đọc nhóm đầu theo thứ tự giảm dần",
    "Lưu mỗi người một string rồi dùng KEYS để lấy tất cả và sắp xếp trong PHP",
    "Lưu cả bảng xếp hạng thành một JSON, mỗi lần đọc ra, sửa rồi ghi lại",
    "Dùng HyperLogLog để cộng điểm và lấy 10 phần tử lớn nhất",
    "ZINCRBY nguyên tử và sorted set luôn giữ thứ tự. KEYS chặn luồng xử lý lệnh, ghi lại cả JSON làm mất cập nhật đồng thời, còn HyperLogLog chỉ đếm số phần tử khác nhau."
  ],
  "q232": [
    "Bảng InnoDB có nhiều index phụ và đang dùng UUIDv4 dạng CHAR(36) làm khóa chính. Vì sao index phụ lớn bất thường?",
    "Mỗi mục trong index phụ chứa kèm giá trị khóa chính, nên khóa dài làm mọi index phụ phình theo",
    "InnoDB lưu trọn dòng dữ liệu trong từng index phụ để tránh tra cứu lại",
    "CHAR(36) buộc MySQL chuyển index B-tree sang hash index",
    "UUIDv4 không được đánh index nên MySQL tạo thêm bản sao của bảng",
    "Index phụ trỏ tới dòng bằng giá trị khóa chính. BIGINT chỉ tốn 8 byte, BINARY(16) tốn 16 byte, còn CHAR(36) tốn 36 byte cho mỗi mục trong từng index."
  ],
  "q233": [
    "Bốn request AJAX của cùng một người dùng, mỗi request xử lý một giây, mất tổng cộng bốn giây trên PHP thuần dùng session file. Cách sửa nào đúng?",
    "Đọc dữ liệu phiên xong thì đóng session sớm bằng read_and_close hoặc session_write_close",
    "Tăng pm.max_children của PHP-FPM để có thêm worker xử lý song song",
    "Đổi session ID ở mỗi request để tránh dùng chung một file",
    "Tăng memory_limit vì session file được nạp vào bộ nhớ mỗi request",
    "Session file bị khóa từ session_start tới khi đóng, nên thêm worker chỉ làm tăng số tiến trình phải chờ. Đóng sớm cho phép các request còn lại chạy song song."
  ],
  "q234": [
    "Which answer best describes a performance improvement to an interviewer?",
    "p95 dropped from 2.4 s to 180 ms after I removed an N+1 query and added an index",
    "The API is increased performance very much because I have optimized it last year",
    "We used many best practices, so the system became faster and more stable",
    "I added Redis everywhere because caching always makes an API faster",
    "Câu trả lời tốt có số đo trước và sau, nguyên nhân cụ thể và việc bạn đã làm. Dùng thì quá khứ đơn cho việc đã kết thúc và tránh kết luận chung chung."
  ],
}

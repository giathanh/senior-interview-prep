// Mã câu gắn với tiến độ đã lưu. Tiền tố của các câu cũ có thể khác tuần hiện tại.
const mobileCourse = {
  id: 'mobile',
  name: 'Mobile',
  weeks: [
    {
      id: 'mb1', label: 'Tuần 1', title: 'Flutter và vòng đời widget',
      sub: 'Dùng màn hình giỏ hàng để giải thích Flutter giữ trạng thái ở đâu. Sau mỗi câu, thử trả lời phần Hỏi thêm trước khi mở gợi ý.',
      items: [
        {
          id: 'mb1-1', text: 'Widget, Element và RenderObject làm gì khi số lượng trong giỏ đổi từ 9 sang 10?',
          body: [
            'Widget là cấu hình bất biến. Element giữ vị trí trong cây và liên kết với State nếu đó là StatefulWidget. RenderObject đảm nhiệm bố trí và vẽ. Nhiều widget có thể cùng mô tả một phần giao diện mà chỉ một số trong đó tạo RenderObject.',
            '`setState` chạy hàm cập nhật rồi đánh dấu Element cần build lại. Ở vị trí tương ứng, Flutter có thể cập nhật Element nếu `runtimeType` và `key` khớp. Phần chữ có thể cần bố trí lại, còn biểu tượng `const` bên cạnh có thể dùng lại cùng một instance. Đừng suy từ số lần build ra số lần vẽ.'
          ],
          exercise: 'Hỏi thêm — Đặt `setState` ở đâu để số lượng trên một dòng và tổng tiền cuối trang cùng thay đổi?',
          hint: 'Nếu chỉ màn hình này dùng giỏ, giữ dữ liệu ở State chung gần nhất và truyền callback xuống dòng. Tính tổng từ các dòng sau khi cập nhật. Nếu nhiều màn hình dùng giỏ, cho chúng cùng đọc một nguồn dữ liệu.',
          source: ['Flutter · Element.rebuild', 'https://api.flutter.dev/flutter/widgets/Element/rebuild.html']
        },
        {
          id: 'mb1-2', text: 'Sắp xếp ListView.builder làm ô nhập nhảy sang sản phẩm khác. Giữ đúng nội dung đang gõ bằng cách nào?',
          body: [
            'Nếu các dòng cùng kiểu và thiếu key, Flutter có thể ghép theo vị trí. Khi B đổi chỗ với A, controller trong State của dòng đầu vẫn giữ nội dung của A. Đặt `ValueKey(line.id)` lên widget ngoài cùng mà builder trả về. Dùng mã dòng ổn định vì hai biến thể có thể cùng mã sản phẩm.',
            'Khi thứ tự thay đổi, cung cấp `findChildIndexCallback` để tìm vị trí mới từ key. Cập nhật bảng tra sau mỗi lần đổi danh sách, trả về `null` cho dòng đã xóa. Ví dụ dùng mã kiểu String. Lưu cả bản nháp cần giữ lâu trong mô hình giỏ vì dòng ngoài màn hình có thể bị hủy.'
          ],
          examples: [{label: 'Dart', code: `final indexById = {
  for (var i = 0; i < lines.length; i++) lines[i].id: i,
};
return ListView.builder(
  itemCount: lines.length,
  findChildIndexCallback: (key) =>
      key is ValueKey<String> ? indexById[key.value] : null,
  itemBuilder: (context, i) {
    final line = lines[i];
    return CartRow(key: ValueKey(line.id), line: line);
  },
);`}],
          exercise: 'Hỏi thêm — Nếu bọc từng dòng bằng Padding nhưng chỉ đặt key bên trong thì sao?',
          hint: 'Flutter so khớp các Padding cùng cấp trước. Key bên trong chỉ phân biệt các con của cùng một Padding. Chuyển key lên Padding để danh sách nhận diện đúng dòng.',
          source: ['Flutter · ListView.builder', 'https://api.flutter.dev/flutter/widgets/ListView/ListView.builder.html']
        },
        {
          id: 'mb1-3', text: 'Khi đổi giỏ hàng, vì sao màn hình vẫn nhận sự kiện từ giỏ cũ?',
          body: [
            'Khi widget cha truyền nguồn mới vào cùng State, `initState` không chạy lại. Đăng ký ở đó một lần, so sánh nguồn trong `didUpdateWidget` rồi hủy đăng ký cũ và nghe nguồn mới. Trong `dispose`, hủy đăng ký cuối cùng. Đóng nguồn là trách nhiệm của nơi tạo và sở hữu nó.',
            'Ví dụ nhận `Stream<int>` qua `widget.counts`. Nếu callback còn chờ một tác vụ bất đồng bộ, việc hủy đăng ký không dừng phần đã chạy. Sau khi chờ, kiểm tra cả `mounted` và số phiên đăng ký trước khi ghi kết quả.'
          ],
          examples: [{label: 'Dart', code: `late StreamSubscription<int> _sub;
int _count = 0;
void _listen() {
  _sub = widget.counts.listen((n) => setState(() => _count = n));
}
@override
void initState() {
  super.initState();
  _listen();
}
@override
void didUpdateWidget(covariant CartRow oldWidget) {
  super.didUpdateWidget(oldWidget);
  if (identical(oldWidget.counts, widget.counts)) return;
  _sub.cancel();
  _count = 0;
  _listen();
}
@override
void dispose() {
  _sub.cancel();
  super.dispose();
}`}],
          exercise: 'Hỏi thêm — Dùng hai StreamController để kiểm tra việc chuyển từ giỏ A sang B thế nào?',
          hint: 'Phát 1 từ A, dựng lại cùng kiểu và key với nguồn B, phát 2 từ B rồi 9 từ A. Sau khi xử lý các sự kiện, màn hình vẫn phải hiện 2. Gỡ widget và kiểm tra B không còn người nghe.',
          source: ['Flutter · didUpdateWidget', 'https://api.flutter.dev/flutter/widgets/State/didUpdateWidget.html']
        },
        {
          id: 'mb1-4', text: 'Người dùng rời màn hình trong lúc lưu. Khi nào có thể gọi Navigator sau await?',
          body: [
            'Sau khi lưu thành công, kiểm tra `context.mounted` trước khi dùng lại chính context đó. Nếu trang đã bị gỡ, bỏ qua điều hướng. Việc lưu vẫn có thể hoàn tất ở tầng dữ liệu.',
            'Một trang còn mounted có thể bị trang khác che. Nếu chỉ muốn đóng trang vừa gửi yêu cầu, kiểm tra route còn đứng đầu Navigator quản lý nó. Ví dụ dùng context của trang trong một Navigator và giả định hàm lưu ném lỗi nếu thất bại.'
          ],
          examples: [{label: 'Dart', code: `await cart.save();
if (!context.mounted) return;
if (ModalRoute.of(context)?.isCurrent == true) {
  Navigator.of(context).pop();
}`}],
          exercise: 'Hỏi thêm — Nếu hộp thoại mở trên Navigator gốc còn trang nằm trong Navigator của tab, `isCurrent` có đủ không?',
          hint: 'Route của trang có thể vẫn đứng đầu trong tab dù hộp thoại đang che ứng dụng. Nếu cần chờ hộp thoại đóng, phối hợp với nơi mở hộp thoại và kiểm tra lại trang sau khi chờ. Xác định rõ Navigator cần thao tác.',
          source: ['Flutter · Route.isCurrent', 'https://api.flutter.dev/flutter/widgets/Route/isCurrent.html']
        }
      ]
    },
    {
      id: 'mb2', label: 'Tuần 2', title: 'Dart và xử lý bất đồng bộ',
      sub: 'Theo dõi một lần tìm kiếm từ lúc gõ từ khóa đến khi sản phẩm hiện lên. Phân biệt thời gian chờ mạng với thời gian CPU xử lý dữ liệu.',
      items: [
        {
          id: 'mb2-1', text: 'Màn hình vừa đọc bộ nhớ đệm vừa kéo để làm mới. Khi nào dùng Future, khi nào dùng Stream?',
          body: [
            'Một `Future` hoàn tất một lần với giá trị hoặc lỗi. Dùng nó để báo kết quả lần làm mới. Một `Stream` có thể phát nhiều sự kiện theo thời gian. Cho giao diện theo dõi danh sách trong kho cục bộ, còn lần làm mới ghi dữ liệu mới vào kho. Khi mạng lỗi, giữ danh sách và cho thử lại.',
            'Một stream dạng single-subscription chỉ cho đăng ký một lần trong vòng đời của nó. Stream broadcast cho phép nhiều người nghe, nhưng người vào sau có thể bỏ lỡ dữ liệu trước đó. Nếu cần hiện ngay giá trị hiện tại, chọn nguồn có khả năng phát lại hoặc đọc ảnh chụp dữ liệu nhất quán khi đăng ký.'
          ],
          exercise: 'Hỏi thêm — Ai hủy đăng ký khi màn hình bị đóng?',
          hint: 'StreamBuilder quản lý đăng ký do nó tạo. Nếu ViewModel tự gọi listen thì ViewModel hủy đăng ký khi hết vòng đời. Màn hình không nên đóng một nguồn chung mà màn hình khác vẫn dùng.',
          source: ['Dart · Stream', 'https://api.dart.dev/dart-async/Stream-class.html']
        },
        {
          id: 'mb2-5', text: 'Vì sao chuyển một phép tính sang Future.microtask vẫn có thể làm giao diện khựng?',
          body: [
            'Trên cùng isolate, Dart chạy xong đoạn đồng bộ hiện tại rồi xử lý hàng đợi microtask trước sự kiện tiếp theo như timer. Trong ví dụ, dù timer được đặt trước, thứ tự in vẫn là A, B, C, D.',
            'Một microtask nặng vẫn chiếm isolate giao diện. Chuỗi microtask tự lên lịch liên tục còn có thể khiến các sự kiện khác chờ rất lâu. Với việc nhỏ có thể chia đợt và nhường cho hàng đợi sự kiện. Với tính toán lớn, đo xem có đáng chuyển sang isolate khác không.'
          ],
          examples: [{label: 'Dart', code: `import 'dart:async';
void main() {
  print('A');
  Timer.run(() => print('D'));
  scheduleMicrotask(() => print('C'));
  print('B');
}`}],
          exercise: 'Hỏi thêm — Nếu C tự lên lịch lại bằng `scheduleMicrotask` mãi thì D có chạy không?',
          hint: 'Chừng nào hàng đợi microtask chưa rỗng, timer vẫn phải đợi. Giới hạn số lần lặp và chủ động trả quyền xử lý cho vòng lặp sự kiện giữa các đợt.',
          source: ['Dart · scheduleMicrotask', 'https://api.dart.dev/dart-async/scheduleMicrotask.html']
        },
        {
          id: 'mb2-2', text: 'Làm sao ngăn kết quả tìm kiếm cũ ghi đè kết quả mới?',
          body: [
            'Người dùng gõ “ca” rồi “cam” nhưng yêu cầu đầu có thể hoàn tất sau. Tăng số phiên ngay khi đầu vào thay đổi, kể cả lúc xóa ô nhập. Mỗi yêu cầu chỉ được cập nhật dữ liệu, lỗi và trạng thái tải khi vẫn thuộc phiên hiện tại.',
            'Debounce giảm số lần gửi. Hủy yêu cầu cũ nếu thư viện hỗ trợ để tiết kiệm tài nguyên. Ví dụ trong State dùng một biến thể đơn giản, mỗi lần nhập gọi ngay `search` và mỗi hàm hiển thị kết quả đều kết thúc trạng thái tải.'
          ],
          examples: [{label: 'Dart', code: `int _version = 0;
Future<void> search(String query) async {
  final version = ++_version;
  if (query.isEmpty) {
    setState(clearResults);
    return;
  }
  setState(showLoading);
  try {
    final rows = await repository.search(query);
    if (!mounted || version != _version) return;
    setState(() => showResults(rows));
  } catch (error) {
    if (!mounted || version != _version) return;
    setState(() => showError(error));
  }
}`}],
          exercise: 'Hỏi thêm — Nếu “cam” thành công trước và “ca” báo lỗi sau thì giao diện phải ra sao?',
          hint: 'Giữ danh sách của “cam”, không hiện lỗi của “ca” và tắt vòng quay khi “cam” hoàn tất. Dùng hai Completer để thử cả thứ tự ngược lại, bảo đảm lỗi cũ không tắt vòng quay của lần mới.',
          source: ['Dart · Future', 'https://api.dart.dev/dart-async/Future-class.html']
        },
        {
          id: 'mb2-3', text: 'Đã dùng await khi tải JSON lớn, tại sao ứng dụng vẫn khựng?',
          body: [
            'Trong lúc đợi mạng, isolate giao diện có thể xử lý sự kiện khác. Khi có phản hồi, `jsonDecode` và việc tạo hàng nghìn đối tượng có thể chiếm CPU ngay trên isolate đó. Đo riêng lúc tải, giải mã, chuyển đổi mô hình và dựng danh sách trước khi kết luận.',
            'Nếu phép đo trên Android hoặc iOS cho thấy giải mã và tạo mô hình là phần nặng, thử `Isolate.run` cho cả hai. Chỉ truyền dữ liệu cần thiết và đo lại chi phí tạo isolate, bộ nhớ đỉnh và thời điểm hiện sản phẩm đầu tiên. Nếu chậm ở khâu dựng dòng, cần tối ưu phần giao diện.'
          ],
          examples: [{label: 'Dart', code: `Future<List<Product>> parseProducts(String body) {
  return Isolate.run(() {
    final rows = jsonDecode(body) as List<dynamic>;
    return rows.map((row) =>
        Product.fromJson(row as Map<String, dynamic>)).toList();
  });
}`}],
          exercise: 'Hỏi thêm — Nếu máy chủ hỗ trợ phân trang, bạn so sánh hai cách thế nào?',
          hint: 'Dùng cùng máy, dữ liệu và điều kiện mạng. So thời gian hiện trang đầu, số khung hình chậm, bộ nhớ đỉnh và tổng số yêu cầu. Phân trang giảm lượng dữ liệu ban đầu, còn isolate giúp tách chi phí CPU từng trang.',
          source: ['Flutter · Isolates', 'https://docs.flutter.dev/perf/isolates']
        }
      ]
    },
    {
      id: 'mb3', label: 'Tuần 3', title: 'Kiến trúc và quản lý trạng thái',
      sub: 'Lấy giỏ hàng dùng chung giữa nhiều màn hình làm ví dụ. Xác định nơi sở hữu dữ liệu, nơi xử lý nghiệp vụ và vòng đời của từng đối tượng.',
      items: [
        {
          id: 'mb3-5', text: 'Hai nhóm cùng phát triển giỏ hàng và thanh toán. Chia module thế nào để tính tiền nhất quán?',
          body: [
            'Chia theo tính năng, thống nhất mô hình giỏ và hợp đồng đọc, ghi. View hiển thị trạng thái và chuyển thao tác cho ViewModel. Repository quản lý dữ liệu giỏ, phối hợp API với kho cục bộ. Chỉ lớp giao tiếp API cần biết tên trường JSON.',
            'Nếu cả hai màn hình đều cần quy tắc tính phí phức tạp, tách thành hàm hoặc lớp nghiệp vụ dùng chung và kiểm thử trên cùng bộ dữ liệu. Với màn hình chỉ đọc, gọi repository từ ViewModel là đủ. Khi đặt hàng, máy chủ xác nhận giá cuối cùng và ứng dụng yêu cầu người dùng xác nhận lại nếu giá đổi.'
          ],
          examples: [{label: 'Dart', code: `abstract interface class CartRepository {
  Stream<Cart> watch();
  Future<void> setQuantity(String lineId, int quantity);
}`}],
          exercise: 'Hỏi thêm — API đổi đơn vị tiền từ đô la sang cent. Làm sao giới hạn ảnh hưởng?',
          hint: 'Chuyển đổi tại biên nhận dữ liệu theo hợp đồng phiên bản. Biểu diễn tiền bằng số nguyên kèm đơn vị rõ ràng trong ứng dụng. Kiểm thử cả phản hồi cũ, mới và quy tắc làm tròn bằng các mẫu đã biết kết quả.',
          source: ['Flutter · Guide to app architecture', 'https://docs.flutter.dev/app-architecture/guide']
        },
        {
          id: 'mb3-6', text: 'Khi nào dùng setState, Provider, Riverpod hoặc BLoC cho màn hình đặt hàng?',
          body: [
            'Giữ trạng thái mở bộ lọc bằng `setState` nếu chỉ một widget quan tâm. Khi nhiều màn hình cần giỏ, đặt nguồn dữ liệu ở phạm vi dùng chung. Provider có thể cấp một ChangeNotifier cho cây con. Riverpod cho phép khai báo quan hệ phụ thuộc giữa các provider và thay thế chúng khi kiểm thử.',
            'Nếu cần theo dõi sự kiện gửi đơn, chờ xác nhận và thử lại, BLoC giúp biểu diễn rõ sự kiện và trạng thái, đổi lại cần thêm mã. Chọn theo độ phức tạp, cách nhóm kiểm thử và công nghệ đang dùng. Dù chọn thư viện nào cũng cần quy định cách xử lý hai lần gửi đồng thời.'
          ],
          exercise: 'Hỏi thêm — Bấm tăng số lượng làm cả danh sách dựng lại. Có cần đổi thư viện ngay không?',
          hint: 'Đo số dòng được dựng và thời gian khung hình. Cho từng dòng chỉ theo dõi số lượng của mã tương ứng và phần tổng theo dõi tổng tiền. So lại trước khi cân nhắc chi phí chuyển thư viện.',
          source: ['Flutter · State management options', 'https://docs.flutter.dev/data-and-backend/state-mgmt/options']
        },
        {
          id: 'mb3-7', text: 'Đăng xuất A rồi vào B vẫn thấy giỏ của A. Bạn thiết kế vòng đời dependency ra sao?',
          body: [
            'Tách phạm vi ứng dụng, phiên đăng nhập và màn hình. Có thể dùng chung HTTP client nếu nó không giữ thông tin người dùng cũ. Tạo repository giỏ theo phiên, ViewModel theo màn hình và truyền dependency qua constructor để dễ thay bằng bản giả khi test.',
            'Khi đăng xuất, vô hiệu hóa phiên cũ trước, hủy đăng ký, dọn bộ nhớ đệm và đóng tài nguyên do phiên sở hữu. Tách dữ liệu bền vững theo tài khoản. Phản hồi đến muộn chỉ được ghi nếu vẫn thuộc phiên phát sinh yêu cầu.'
          ],
          examples: [{label: 'Dart', code: `class CartViewModel {
  CartViewModel(this.repository);
  final CartRepository repository;
  Stream<Cart> watchCart() => repository.watch();
}`}],
          exercise: 'Hỏi thêm — Chỉ kiểm tra userId có chặn được phản hồi của lần đăng nhập trước không?',
          hint: 'Không đủ khi A đăng xuất rồi vào lại chính tài khoản A. Gán mã mới cho mỗi phiên, so mã trước khi ghi. Kiểm thử bằng cách hoàn tất yêu cầu cũ sau khi phiên mới đã tải xong.',
          source: ['Flutter · Dependency injection', 'https://docs.flutter.dev/app-architecture/recommendations']
        },
        {
          id: 'mb2-4', text: 'Người dùng bấm thích rồi bỏ thích rất nhanh. Làm sao giữ các màn hình và máy chủ nhất quán?',
          body: [
            'Dùng một nguồn chung theo tài khoản và sản phẩm. Phân biệt giá trị máy chủ đã xác nhận, lựa chọn mới nhất và thao tác đang gửi. Hiện lựa chọn mới ngay. Để hai lần ghi không đảo thứ tự, chỉ gửi một yêu cầu cho mỗi sản phẩm tại một thời điểm. Gửi giá trị cụ thể như `isFavorite: false` thay cho lệnh đảo trạng thái.',
            'Khi có xác nhận, cập nhật mốc đã lưu rồi gửi tiếp nếu lựa chọn hiện tại khác mốc đó. Nếu bị từ chối rõ ràng, chỉ hoàn tác thao tác còn mới nhất. Timeout có thể xảy ra sau khi ghi thành công. Khi ấy giữ trạng thái chờ, đối soát theo mã thao tác hoặc dùng phiên bản máy chủ để chặn lần ghi cũ.'
          ],
          exercise: 'Hỏi thêm — Thích, bỏ thích rồi thích lại. Nếu lần đầu bị từ chối sau cú bấm thứ ba, giao diện làm gì?',
          hint: 'Giữ lựa chọn thích mới nhất, nhận diện thao tác bằng số thứ tự dù hai giá trị giống nhau. Nếu máy chủ vẫn ghi nhận chưa thích và lỗi cho phép thử lại, gửi lựa chọn mới nhất. Kiểm tra cả giá trị trên máy chủ sau khi tải lại.',
          source: ['Flutter · Optimistic state', 'https://docs.flutter.dev/app-architecture/design-patterns/optimistic-state']
        }
      ]
    },
    {
      id: 'mb4', label: 'Tuần 4', title: 'Mạng, xác thực và bảo mật',
      sub: 'Phân tích một phiên mua hàng khi token hết hạn, mạng chập chờn hoặc bộ lọc đổi giữa lúc tải trang. Nêu điều kiện an toàn trước mỗi lần gửi lại.',
      items: [
        {
          id: 'mb4-5', text: 'Năm yêu cầu cùng nhận 401. Làm sao chỉ làm mới token một lần?',
          body: [
            'Dựa vào mã lỗi của API để xác định access token đã hết hạn. Không phải mọi phản hồi 401 đều cần làm mới token. So phiên và phiên bản token của yêu cầu với hiện tại. Nếu cùng phiên đã có token mới, dùng nó. Nếu chưa, các yêu cầu cùng chờ một Future làm mới trong phạm vi phiên. Cách này tránh dùng lại refresh token cũ khi máy chủ đã cấp token thay thế.',
            'Loại chính yêu cầu refresh khỏi luồng xử lý 401. Lưu cặp token mới cùng nhau nếu phiên vẫn hợp lệ. Chỉ thử lại yêu cầu gốc một lần khi có thể gửi lại an toàn. Tách lỗi mất mạng khỏi trường hợp refresh token bị thu hồi. Ví dụ dùng một đối tượng riêng cho mỗi phiên trong cùng isolate.'
          ],
          examples: [{label: 'Dart', code: `class SessionRefresh {
  SessionRefresh(this.renewAndStore);
  final Future<String> Function() renewAndStore;
  Future<String>? _pending;
  Future<String> refresh() {
    return _pending ??= Future.sync(renewAndStore)
        .whenComplete(() { _pending = null; });
  }
}`}],
          exercise: 'Hỏi thêm — Nếu phản hồi 401 cuối cùng đến sau khi Future làm mới đã được dọn thì sao?',
          hint: 'So phiên bản token đã gửi với bản hiện có trước khi tạo Future. Nếu bản mới đã được lưu trong cùng phiên thì dùng nó. Nếu người dùng đã đổi phiên, bỏ yêu cầu cũ để tránh gửi dữ liệu của A bằng quyền của B.',
          source: ['OAuth 2.0 · Refresh token protection', 'https://www.rfc-editor.org/rfc/rfc9700.html#section-4.14']
        },
        {
          id: 'mb4-6', text: 'Ứng dụng cần giữ đăng nhập qua lần khởi động sau. Lưu token và dữ liệu nhạy cảm ở đâu?',
          body: [
            'Giảm dữ liệu phải giữ. Nếu luồng đăng nhập cho phép, giữ access token ngắn hạn trong bộ nhớ và lưu refresh token bằng cơ chế bảo vệ của nền tảng. Trên iOS dùng Keychain với điều kiện truy cập phù hợp. Trên Android có thể mã hóa token bằng khóa do Android Keystore quản lý và lưu bản mã trong vùng riêng của ứng dụng.',
            'Kiểm tra cách thư viện xử lý sao lưu, khôi phục và thiết bị đang khóa. Loại token, header xác thực và nội dung riêng tư khỏi log và báo cáo crash. Khi đăng xuất, xóa dữ liệu phiên, thu hồi token phía máy chủ khi có thể và ngăn tác vụ cũ ghi trở lại.'
          ],
          exercise: 'Hỏi thêm — Tại sao không nhúng khóa bí mật dùng chung của dịch vụ thanh toán vào bản release đã làm rối mã?',
          hint: 'Ứng dụng được phân phối tới thiết bị người dùng nên không thể bảo đảm giữ kín bí mật dùng chung. Để máy chủ giữ khóa và cấp cho ứng dụng quyền ngắn hạn, giới hạn theo phiên và thao tác cần thực hiện.',
          source: ['OWASP MASVS · Storage', 'https://mas.owasp.org/MASVS/controls/MASVS-STORAGE-1/']
        },
        {
          id: 'mb4-7', text: 'Mạng chập chờn khi đặt hàng. Yêu cầu nào có thể tự động gửi lại?',
          body: [
            'Phân loại theo tác động của thao tác và lỗi. Với GET gặp lỗi tạm thời, giới hạn số lần và tổng thời gian chờ, tăng dần khoảng nghỉ kèm độ ngẫu nhiên. Tôn trọng `Retry-After` nếu máy chủ trả 429. Nếu thời gian chờ vượt ngân sách, báo người dùng thử lại sau. Lỗi dữ liệu sai cần sửa đầu vào.',
            'POST tạo đơn bị timeout có thể đã thành công. Lưu mã thao tác trước khi gửi, chỉ gửi lại cùng nội dung và mã khi máy chủ hỗ trợ chống trùng. Nếu chưa có bảo đảm đó, tra cứu trạng thái đơn hoặc chuyển sang đối soát. Dùng một tầng chịu trách nhiệm thử lại để tránh nhân số yêu cầu.'
          ],
          exercise: 'Hỏi thêm — SDK và repository đều thử tối đa ba lần tính cả lần đầu. Một thao tác có thể gọi mạng bao nhiêu lần?',
          hint: 'Tối đa chín lần nếu mỗi lượt ở repository đều dùng hết ba lần của SDK. Đo số lần gửi thực tế theo mã thao tác và đặt giới hạn tại một nơi.',
          source: ['AWS · Timeouts, retries and backoff', 'https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/']
        },
        {
          id: 'mb4-8', text: 'Đang tải trang hai thì người dùng đổi bộ lọc. Làm sao tránh trộn sản phẩm giữa hai danh sách?',
          body: [
            'Gắn danh sách, con trỏ trang kế tiếp và trạng thái đang tải với cùng một truy vấn gồm tài khoản, bộ lọc và thứ tự sắp xếp. Khi truy vấn đổi, bắt đầu phiên mới từ trang đầu. Dùng con trỏ máy chủ trả về như một giá trị nguyên vẹn, giữ nguyên các điều kiện của truy vấn.',
            'Chặn hai lần tải đồng thời cho cùng con trỏ trong một phiên. Chỉ nối kết quả và cập nhật con trỏ khi phiên và con trỏ còn khớp. Nếu gặp lỗi, giữ trang cũ và cho thử lại tại vị trí đó. Loại trùng theo ID giúp tránh hiển thị lặp nhưng không khôi phục được bản ghi đã bị bỏ sót.'
          ],
          exercise: 'Hỏi thêm — Trang mới trả về ít phần tử hơn giới hạn nhưng vẫn có nextPageToken. Có nên dừng không?',
          hint: 'Nếu hợp đồng API báo hết bằng token trống, tiếp tục dùng token đã nhận. Số lượng trả về có thể thấp hơn giới hạn do lọc hoặc chi phí truy vấn. Dừng và báo lỗi nếu máy chủ lặp token không tiến triển.',
          source: ['Google AIP-158 · Pagination', 'https://google.aip.dev/158']
        }
      ]
    },
    {
      id: 'mb5', label: 'Tuần 5', title: 'Android, iOS và tích hợp Flutter',
      sub: 'Xét cùng một luồng khi ứng dụng đang mở, chạy nền hoặc phải khởi động lại. Chỉ rõ Flutter và từng nền tảng chịu trách nhiệm ở bước nào.',
      items: [
        {
          id: 'mb5-1', text: 'Màn hình quét mã mất tiêu điểm rồi hiện lại. Khi nào cần dừng và mở lại camera?',
          body: [
            'Theo dõi vòng đời ứng dụng bằng `AppLifecycleListener` và trạng thái hiển thị của route. Trên Android, Activity có thể đã nhận `onPause` khi Flutter ở trạng thái inactive. Trên iOS, mở Control Center cũng có thể làm ứng dụng inactive. Không suy ra tiến trình đã kết thúc từ một sự kiện này.',
            'Với màn hình quét chỉ hoạt động khi người dùng tương tác, tạm dừng lúc mất tiêu điểm. Chỉ mở lại nếu ứng dụng resumed, trang quét còn hiển thị và quyền camera còn hiệu lực. Tuần tự hóa việc đóng và mở, kiểm tra lại điều kiện sau khi chờ SDK. Dọn listener và camera khi gỡ màn hình.'
          ],
          exercise: 'Hỏi thêm — Tại sao chỉ nghe sự kiện resumed chưa đủ khi chuyển từ trang quét sang trang chi tiết?',
          hint: 'Hai route có thể đổi chỗ trong khi ứng dụng vẫn resumed. Theo dõi cả việc một route khác che trang quét, chẳng hạn bằng RouteAware. Với tab được giữ sống, cần biết thêm tab nào đang được chọn.',
          source: ['Flutter · AppLifecycleState', 'https://api.flutter.dev/flutter/dart-ui/AppLifecycleState.html']
        },
        {
          id: 'mb3-3', text: 'Chạm thông báo đơn hàng khi ứng dụng đang tắt. Làm sao mở đúng đơn một lần?',
          body: [
            'Với Firebase Cloud Messaging, dùng `getInitialMessage()` cho lần mở từ trạng thái đã kết thúc và `onMessageOpenedApp` khi trở lại từ nền. Đăng ký một lần và đưa cả hai về cùng bộ xử lý. Ví dụ giả định Firebase đã khởi tạo và hàm enqueue chỉ xếp đích đến vào hàng đợi.',
            'Kiểm tra loại sự kiện, mã đơn và lọc trùng theo mã sự kiện. Chờ khôi phục phiên và bộ điều hướng. Nếu cần đăng nhập, giữ đích đến. Tải đơn bằng tài khoản hiện tại, để máy chủ kiểm tra quyền và hiển thị trạng thái phù hợp khi không còn truy cập được.'
          ],
          examples: [{label: 'Dart', code: `// Khởi tạo một lần. Nơi sở hữu hủy subscription khi kết thúc.
final subscription = FirebaseMessaging.onMessageOpenedApp.listen(enqueue);
final initial = await FirebaseMessaging.instance.getInitialMessage();
if (initial != null) enqueue(initial);`}],
          exercise: 'Hỏi thêm — Thông báo đến lúc đăng nhập A, nhưng người dùng chuyển sang B trước khi chạm. Bạn kiểm thử gì?',
          hint: 'Kiểm tra B không thấy dữ liệu lưu của A dù chỉ trong lúc tải. Khi máy chủ từ chối, thông báo đơn không khả dụng và cho đổi tài khoản nếu phù hợp. Chạm lại cùng sự kiện không tạo thêm trang.',
          source: ['Firebase · Nhận thông báo trong Flutter', 'https://firebase.google.com/docs/cloud-messaging/flutter/receive-messages']
        },
        {
          id: 'mb5-2', text: 'Deep link trỏ tới đơn hàng trong tab Tài khoản nhưng người dùng chưa đăng nhập. Xử lý thế nào?',
          body: [
            'Phân tích URI thành đích có kiểu xác định. Chỉ chấp nhận giao thức, tên miền, đường dẫn và tham số ứng dụng hỗ trợ. Ví dụ chỉ nhận đường dẫn HTTPS tới một đơn có mã số. Dùng Android App Links và iOS Universal Links cho tên miền đã liên kết với ứng dụng.',
            'Lưu đích hợp lệ trong lúc đăng nhập. Khi có phiên, chọn tab Tài khoản, dựng ngăn xếp danh sách rồi chi tiết để thao tác quay lại có nghĩa. Kiểm tra quyền đọc đơn ở máy chủ, tiêu thụ đích một lần và xóa đích nếu hủy đăng nhập. Quy định cách xử lý nếu có link mới trong lúc chờ.'
          ],
          examples: [{label: 'Dart', code: `String? orderId(Uri uri) {
  if (uri.scheme != 'https' || uri.host != 'shop.example' ||
      uri.port != 443 || uri.userInfo.isNotEmpty ||
      uri.hasQuery || uri.hasFragment) return null;
  final parts = uri.pathSegments;
  if (parts.length != 2 || parts.first != 'orders') return null;
  return RegExp(r'^[0-9]+$').hasMatch(parts.last) ? parts.last : null;
}`}],
          exercise: 'Hỏi thêm — Nếu ứng dụng đang ở đúng trang đơn đó rồi thì sao?',
          hint: 'So đích đã chuẩn hóa với route và tài khoản hiện tại. Có thể làm mới dữ liệu tại chỗ. Kiểm thử cả khi mở từ đầu, đang dùng tab khác và khi nhận cùng link hai lần.',
          source: ['Flutter · Deep linking', 'https://docs.flutter.dev/ui/navigation/deep-linking']
        },
        {
          id: 'mb3-4', text: 'Tích hợp SDK quét mã chỉ có bản Kotlin và Swift vào Flutter thế nào?',
          body: [
            'Tạo giao diện Dart cho thao tác quét để widget test có thể dùng bản giả. Với một lần quét trả một kết quả, có thể dùng `MethodChannel`. Với chuỗi mã liên tục, dùng `EventChannel` và quản lý camera ở phía native khi bắt đầu hoặc kết thúc nghe. Cân nhắc Pigeon để sinh mã giao tiếp có kiểu khi hợp đồng lớn.',
            'Chuẩn hóa kết quả, hủy thao tác, từ chối quyền và lỗi SDK giữa hai nền tảng. Bảo đảm một lần gọi đơn chỉ hoàn tất một lần, kể cả khi vừa có mã vừa có sự kiện hủy. Thử trên máy thật khi đưa ứng dụng xuống nền hoặc thu hồi quyền.'
          ],
          examples: [{label: 'Dart', code: `abstract interface class Scanner {
  Stream<String> scanContinuously();
}
class NativeScanner implements Scanner {
  static const _codes = EventChannel('shop.example/scanner');
  late final _stream = _codes.receiveBroadcastStream().cast<String>();
  @override
  Stream<String> scanContinuously() => _stream;
}`}],
          exercise: 'Hỏi thêm — Người dùng chạm nút quét hai lần. Bên nào ngăn mở hai phiên camera?',
          hint: 'UI khóa nút khi đang mở. Tầng sở hữu camera phải từ chối hoặc hợp nhất yêu cầu trùng vì có thể có nhiều nơi gọi. Chỉ mở khóa sau khi phiên trước đã dọn tài nguyên, kể cả đường lỗi.',
          source: ['Flutter · Platform channels và Pigeon', 'https://docs.flutter.dev/platform-integration/platform-channels']
        }
      ]
    },
    {
      id: 'mb6', label: 'Tuần 6', title: 'Dữ liệu ngoại tuyến và đồng bộ',
      sub: 'Mô phỏng mất mạng, tắt tiến trình và chỉnh sửa từ hai thiết bị. Giải thích điều gì còn được lưu sau mỗi điểm gián đoạn.',
      items: [
        {
          id: 'mb3-1', text: 'Làm sao khôi phục bản nháp nếu hệ điều hành dừng ứng dụng chạy nền?',
          body: [
            'Hệ điều hành có thể dừng tiến trình trước khi ứng dụng nhận đủ sự kiện vòng đời. Lưu nháp bền vững khi nội dung thay đổi, gom các lần gõ gần nhau và ghi ngay ở mốc chuyển bước. Tuần tự hóa các lần ghi hoặc dùng số phiên để bản cũ không ghi đè bản mới.',
            'Tìm bản nháp theo tài khoản và mã biểu mẫu, so phiên bản gốc với máy chủ rồi cho tiếp tục hoặc xử lý xung đột. Bảo vệ dữ liệu nhạy cảm và đặt thời hạn giữ nháp. Chỉ xóa đúng phiên bản đã gửi thành công để giữ phần người dùng vừa sửa thêm.'
          ],
          exercise: 'Hỏi thêm — Nếu gom các lần gõ trong 500 ms, dữ liệu nào có thể mất khi tiến trình bị dừng?',
          hint: 'Mọi thay đổi sau lần ghi bền vững thành công gần nhất đều có thể mất. Với debounce đặt lại sau mỗi phím, khoảng này có thể dài hơn 500 ms nếu người dùng gõ liên tục. Thêm mốc ghi định kỳ nếu cần giới hạn rủi ro.',
          source: ['Flutter · AppLifecycleState', 'https://api.flutter.dev/flutter/dart-ui/AppLifecycleState.html']
        },
        {
          id: 'mb3-2', text: 'Đã tạo ghi chú ngoại tuyến nhưng mất phản hồi khi đồng bộ. Làm sao tránh ghi trùng?',
          body: [
            'Ghi nội dung và thao tác chờ gửi trong cùng giao dịch cục bộ. Nếu một bước lỗi, dừng và hoàn tác toàn bộ giao dịch. Mỗi thao tác có mã duy nhất được lưu qua các lần khởi động. Hiển thị ghi chú với trạng thái chờ. Khi mất phản hồi, gửi lại cùng mã và cùng nội dung, kể cả khi đã có chỉnh sửa mới nằm sau trong hàng đợi.',
            'Phía máy chủ, đặt ràng buộc duy nhất theo tài khoản và mã thao tác. Ghi nhận mã, tạo ghi chú và lưu kết quả trong cùng giao dịch. Nếu hai yêu cầu trùng đến đồng thời, chỉ một lần tạo được commit. Lượt còn lại đọc kết quả đã commit hoặc chờ thử lại. Từ chối dùng cùng mã cho nội dung khác.'
          ],
          examples: [{label: 'SQL', code: `-- SQLite phía thiết bị, dùng tham số đã liên kết
BEGIN;
INSERT OR ROLLBACK INTO notes (id, body) VALUES (:note_id, :body);
INSERT OR ROLLBACK INTO outbox (op_id, note_id, payload)
VALUES (:op_id, :note_id, :payload);
COMMIT;`}],
          exercise: 'Hỏi thêm — Nếu thiết bị có thể ngoại tuyến 30 ngày nhưng máy chủ chỉ nhớ mã thao tác trong 24 giờ thì sao?',
          hint: 'Yêu cầu cũ có thể tạo bản trùng khi mã hết hạn. Thống nhất thời hạn chống trùng với khoảng gửi lại, hoặc thêm mã ghi chú ổn định do client tạo và ràng buộc duy nhất ở máy chủ. Đối soát trước khi gửi lại thao tác quá hạn.',
          source: ['AWS · Making retries safe with idempotent APIs', 'https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/']
        },
        {
          id: 'mb6-1', text: 'Thiết bị A xóa ghi chú khi B đang sửa ngoại tuyến. Làm sao giữ phần sửa mà tránh làm sống lại bản đã xóa?',
          body: [
            'Khi tải ghi chú, lưu nội dung cùng phiên bản gốc. B gửi yêu cầu sửa có điều kiện, chẳng hạn `If-Match` với ETag mạnh của bản đã đọc. Máy chủ kiểm tra phiên bản và thực hiện thay đổi nguyên tử. Khi bản đã bị xóa, không tự chuyển yêu cầu sửa thành lệnh tạo mới.',
            'Giữ dấu xóa kèm phiên bản trong luồng đồng bộ đủ lâu để thiết bị khác nhận biết. B giữ bản sửa cục bộ ở trạng thái xung đột, giải thích việc xóa và cho phép lưu thành bản mới nếu còn quyền. Nếu quyền đã bị thu hồi, áp dụng chính sách dữ liệu của tài khoản trước khi cho xem hoặc xuất.'
          ],
          exercise: 'Hỏi thêm — B quay lại sau khi dấu xóa đã bị dọn. Có thể suy ra đã xóa chỉ vì thiếu ghi chú trong một trang kết quả không?',
          hint: 'Không. Một trang có thể thiếu dữ liệu do bộ lọc hoặc phân trang. Khi con trỏ đồng bộ hết hạn, tải lại tập dữ liệu có thẩm quyền, giữ riêng các thay đổi chờ gửi rồi đối chiếu theo ID và quyền hiện tại.',
          source: ['HTTP · If-Match', 'https://www.rfc-editor.org/rfc/rfc9110.html#section-13.1.1']
        },
        {
          id: 'mb6-2', text: 'Đội sản phẩm muốn đồng bộ mỗi 15 phút dù ứng dụng đã đóng. Bạn cam kết điều gì?',
          body: [
            'Phân biệt mục tiêu độ trễ với lịch thực thi do hệ điều hành quyết định. Android có WorkManager cho tác vụ bền vững với điều kiện như có mạng. iOS có BGAppRefreshTask cho lần làm mới ngắn và BGProcessingTask cho công việc phù hợp chạy lâu hơn. Thời điểm được chạy tùy hệ thống, pin và hành vi người dùng.',
            'Lưu hàng đợi trên đĩa, xử lý theo lô nhỏ và đánh dấu từng thao tác đã được xác nhận. Nếu hết thời gian, dừng an toàn và tiếp tục ở lượt sau. Đồng bộ thêm khi mở ứng dụng, cho người dùng chủ động thử lại. Theo dõi tuổi của thao tác chờ lâu nhất để biết độ trễ thực tế.'
          ],
          exercise: 'Hỏi thêm — Tác vụ nền và màn hình cùng gửi một lô khi mạng trở lại. Tránh xử lý trùng thế nào?',
          hint: 'Nhận quyền xử lý từng thao tác bằng cập nhật có điều kiện trong kho cục bộ, có hạn để phục hồi khi tiến trình dừng. Cả hai bên vẫn dùng chung mã chống trùng phía máy chủ vì có thể mất phản hồi sau khi ghi.',
          source: ['Android · WorkManager', 'https://developer.android.com/develop/background-work/background-tasks/persistent']
        }
      ]
    },
    {
      id: 'mb7', label: 'Tuần 7', title: 'Hiệu năng, bộ nhớ và kiểm thử',
      sub: 'Với mỗi tình huống, hãy nêu giả thuyết, cách đo và dấu hiệu cho thấy bản sửa có tác dụng. Dùng cùng thiết bị và dữ liệu để so sánh.',
      items: [
        {
          id: 'mb4-1', text: 'Danh sách cuộn giật trên Android tầm trung. Bạn bắt đầu từ đâu?',
          body: [
            'Chạy bản profile trên máy thật, lặp lại cùng thao tác cuộn và xem các khung hình chậm trong DevTools. Ở 60 Hz, mỗi nhịp màn hình cách nhau khoảng 16,7 ms. Ở 120 Hz còn 8,3 ms. Xem thời gian của UI và raster riêng vì chúng có thể xử lý các khung hình khác nhau song song.',
            'Nếu UI chậm, tìm phép tính lặp trong build, bố trí tốn chi phí hoặc quá nhiều dòng dựng cùng lúc. Nếu raster chậm, thử giảm hiệu ứng đổ bóng và lớp phủ phức tạp. Thay mỗi lần một yếu tố, đo lại tỉ lệ khung hình trễ và so cùng đoạn cuộn.'
          ],
          exercise: 'Hỏi thêm — Nếu chỉ giật lần cuộn đầu, tách tải ảnh khỏi chi phí vẽ thế nào?',
          hint: 'So ba lượt với cùng bố cục, lần đầu tải lạnh, lần sau dùng ảnh đã giải mã sẵn và lần khác thay bằng ô màu cùng kích thước. Đối chiếu mốc tải, giải mã, UI và raster. Lặp lại để tránh quy nhầm mọi chi phí khởi tạo cho mạng.',
          source: ['Flutter · UI performance', 'https://docs.flutter.dev/perf/ui-performance']
        },
        {
          id: 'mb4-2', text: 'Vì sao JPEG 300 KB có thể tốn 48 MB RAM? Chọn kích thước ảnh cho ô vuông thế nào?',
          body: [
            'Dung lượng tệp phản ánh mức nén. Ảnh 4000 × 3000 giải mã đủ cỡ ở 4 byte mỗi điểm ảnh cần 48 triệu byte, khoảng 48 MB, chưa kể bản sao và tài nguyên đồ họa. Giảm chất lượng JPEG có thể giảm lượng tải mà vẫn giữ nguyên số điểm ảnh cần giải mã.',
            'Ô vuông cạnh 100 điểm logic với tỉ lệ điểm ảnh 3 cần 300 × 300 pixel vật lý. Với ảnh ngang 4:3 và `BoxFit.cover`, chỉ đặt `cacheWidth: 300` cho ra khoảng 300 × 225 nên phải phóng lên. Thử `cacheHeight: 300` để có 400 × 300 rồi cắt hai bên, hoặc lấy ảnh vuông 300 × 300 từ máy chủ.'
          ],
          examples: [{label: 'Dart', code: `Image.network(
  url,
  width: 100,
  height: 100,
  fit: BoxFit.cover,
  cacheHeight: (100 * MediaQuery.devicePixelRatioOf(context)).ceil(),
)`}],
          exercise: 'Hỏi thêm — Khi người dùng mở toàn màn hình rồi phóng to, bạn tải bản lớn lúc nào?',
          hint: 'Hiện ảnh nhỏ ngay, tải ảnh vừa màn hình khi mở chi tiết và chỉ lấy mức phân giải cao hơn khi cần phóng to. Đo bộ nhớ đỉnh sau nhiều lần mở, đóng và cuộn, đồng thời kiểm tra độ nét trên máy thật.',
          source: ['Flutter · ResizeImagePolicy', 'https://api.flutter.dev/flutter/painting/ResizeImagePolicy.html']
        },
        {
          id: 'mb7-1', text: 'Đóng trang chi tiết nhiều lần mà bộ nhớ tăng. Làm sao chứng minh State bị giữ lại?',
          body: [
            'Làm nóng ứng dụng, lấy mốc trong DevTools Memory rồi lặp lại cùng chuỗi mở và đóng trang. Chờ hoạt ảnh, yêu cầu và công việc dọn dẹp kết thúc. So các ảnh chụp heap sau thu gom rác, tìm số instance còn sống của State và controller tăng theo số vòng.',
            'Lần theo đường tham chiếu từ đối tượng sống lâu tới State. Ví dụ một StreamSubscription giữ callback có tham chiếu tới màn hình. Hủy đăng ký và timer, giải phóng controller do màn hình sở hữu, chạy lại cùng kịch bản. Nếu heap Dart ổn định mà bộ nhớ tiến trình tăng, kiểm tra ảnh, bộ nhớ native và SDK.'
          ],
          exercise: 'Hỏi thêm — Một lần mở trang làm bộ nhớ tăng rồi ổn định sau mười vòng. Có đủ kết luận rò rỉ không?',
          hint: 'Chưa đủ. Bộ nhớ đệm có thể tăng đến ngưỡng rồi ổn định. Kiểm tra đối tượng nào còn sống, vì sao còn tham chiếu và liệu số lượng có vượt vòng đời dự kiến hay không. Một đối tượng bị giữ sai vẫn có thể là lỗi dù tổng bộ nhớ ổn định.',
          source: ['Flutter DevTools · Memory', 'https://docs.flutter.dev/tools/devtools/memory']
        },
        {
          id: 'mb4-3', text: 'Chia kiểm thử luồng đặt hàng giữa unit, widget và integration test thế nào?',
          body: [
            'Dùng unit test cho tổng tiền, mã giảm giá và điều kiện gửi lại. Trong widget test, giả lập kho dữ liệu và giữ yêu cầu đầu ở trạng thái chờ bằng Completer. Chạm hai lần, kiểm tra số lần gọi và phản hồi của nút. Ví dụ dùng FakeOrders đếm số lần gửi và trả về Future được truyền vào.',
            'Chạy integration test trên thiết bị với máy chủ thử nghiệm từ giỏ hàng đến xác nhận. Mô phỏng mất phản hồi sau khi máy chủ đã tạo đơn. Gửi lại cùng mã, đối chiếu mã đơn trả về và số đơn thực tế. Thêm trường hợp ứng dụng khởi động lại trước khi nhận kết quả.'
          ],
          examples: [{label: 'Dart', code: `testWidgets('Chạm hai lần chỉ gửi một yêu cầu', (tester) async {
  final pending = Completer<void>();
  final orders = FakeOrders(pending.future);
  await tester.pumpWidget(MaterialApp(home: Checkout(orders: orders)));
  final button = find.byKey(const ValueKey('submit'));
  await tester.tap(button);
  await tester.tap(button);
  await tester.pump();
  expect(orders.calls, 1);
  pending.complete();
  await tester.pumpAndSettle();
});`}],
          exercise: 'Hỏi thêm — Vì sao nút đã bị vô hiệu hóa chưa chứng minh chỉ có một đơn?',
          hint: 'Hai sự kiện có thể đến trước khung hình kế tiếp, hoặc tầng mạng gửi lại sau timeout. Thử cả hai lần chạm trước khi pump và sau khi nút đổi trạng thái. Tầng xử lý lệnh phải chặn gửi đồng thời và máy chủ phải chống tạo trùng.',
          source: ['Flutter · Testing overview', 'https://docs.flutter.dev/testing/overview']
        }
      ]
    },
    {
      id: 'mb8', label: 'Tuần 8', title: 'CI/CD, phát hành và sự cố thực tế',
      sub: 'Từ bản dựng trên CI đến thiết bị người dùng, xác định cách nhận diện bản lỗi, giới hạn ảnh hưởng và xác minh bản sửa.',
      items: [
        {
          id: 'mb8-1', text: 'Làm sao tránh phát hành nhầm bản staging hoặc ký sai ứng dụng Flutter?',
          body: [
            'Tách staging và production bằng product flavor trên Android, scheme và build configuration trên iOS. Ánh xạ từng môi trường tới mã ứng dụng, máy chủ và cấu hình dịch vụ đúng. Trên CI, chạy phân tích tĩnh và kiểm thử, sau đó dựng đúng biến thể từ commit đã duyệt. Ví dụ giả định dự án đã cấu hình flavor và cách ký cho cả hai nền tảng.',
            'Giới hạn quyền dùng khóa ký và thông tin tải bản dựng lên kho. Kiểm tra chính tệp đã tạo, gồm application ID hoặc bundle ID, số bản dựng, chữ ký và môi trường thực tế. Chạy thử qua kênh nội bộ rồi phát hành bản đã xác minh. Lưu mã commit và tệp ký hiệu gỡ lỗi tương ứng.'
          ],
          examples: [{label: 'Shell', code: `flutter analyze
flutter test
flutter build appbundle --release --flavor production
# Bước iOS chạy trên macOS với Xcode và cấu hình ký phù hợp.
flutter build ipa --release --flavor production`}],
          exercise: 'Hỏi thêm — Vì sao Android có thể thấy hai chứng thư khác nhau giữa tệp tải lên và ứng dụng cài từ Play?',
          hint: 'Khi dùng Play App Signing với hai khóa riêng, CI ký tệp tải lên bằng upload key, còn Google Play ký APK phân phối bằng app signing key. Đối chiếu chứng thư theo đúng giai đoạn, nhất là khi cấu hình dịch vụ phụ thuộc dấu vân tay chứng thư.',
          source: ['Flutter · Android flavors', 'https://docs.flutter.dev/deployment/flavors']
        },
        {
          id: 'mb8-2', text: 'Crash giảm nhưng người dùng vẫn phàn nàn ứng dụng treo lúc mở. Đọc số liệu nào?',
          body: [
            'Tách tiến trình bị văng, ứng dụng Android không phản hồi (ANR) và khởi động chậm. So tỉ lệ người dùng gặp từng lỗi với cùng cách tính trước và sau phát hành. Đo riêng thời gian đến khung hình đầu và thời gian đến khi người dùng thao tác được, tách khởi động nguội với mở lại.',
            'Phân nhóm theo bản dựng, hệ điều hành, dòng máy và cài mới hay nâng cấp. Xem trung vị (p50), ngưỡng thời gian mà 95% lượt mở đạt được (p95) và số mẫu. Đối chiếu dấu vết luồng chính với mốc mở cơ sở dữ liệu, khởi tạo SDK và tải dữ liệu. Giữ tệp ký hiệu đúng bản dựng để đọc stack trace. Kiểm tra cả số liệu từ nền tảng nếu ứng dụng lỗi trước khi gửi báo cáo.'
          ],
          exercise: 'Hỏi thêm — p50 không đổi nhưng p95 tăng gấp đôi. Làm sao kiểm tra tác động thật?',
          hint: 'Xem nhóm chậm nhất thuộc máy, hệ điều hành và đường khởi động nào. So cùng nhóm trước và sau với đủ mẫu để loại ảnh hưởng do cơ cấu người dùng thay đổi. Tái hiện trên máy đại diện và đo lại sau khi sửa.',
          source: ['Android · Android vitals', 'https://developer.android.com/topic/performance/vitals']
        },
        {
          id: 'mb4-4', text: 'Chỉ người nâng cấp từ bản cũ bị văng khi mở ứng dụng. Bạn xử lý ra sao?',
          body: [
            'Tạm dừng mở rộng phát hành nếu có thể. Phân nhóm theo phiên bản trước và sau nâng cấp, hệ điều hành và dấu vết lỗi. Nếu lỗi xảy ra lúc mở cơ sở dữ liệu, cài bản cũ, tạo dữ liệu thử đại diện gồm cả thay đổi chưa đồng bộ, rồi nâng cấp ngay trên thiết bị đó.',
            'Thử cả đường nâng cấp bỏ qua nhiều phiên bản và lần chuyển đổi bị gián đoạn. Dùng giao dịch khi có thể, chỉ tăng phiên bản lược đồ sau khi chuyển đổi thành công. Bản sửa phải nhận ra trạng thái dang dở và chạy tiếp an toàn. Đối chiếu nội dung, liên kết dữ liệu và hàng đợi trước, sau nâng cấp.'
          ],
          exercise: 'Hỏi thêm — Nếu ứng dụng gặp lỗi trước khi tải cấu hình từ xa, làm sao hỗ trợ người đã cài bản lỗi?',
          hint: 'Phát hành bản sửa có số bản dựng mới, kiểm thử cả nâng cấp từ bản lỗi và từ các bản cũ. Hướng dẫn cập nhật tại chỗ để giữ dữ liệu chưa gửi. Theo dõi tỉ lệ khởi động thành công của nhóm nâng cấp và kiểm tra đồng bộ sau phục hồi.',
          source: ['SQLite · Giao dịch', 'https://www.sqlite.org/lang_transaction.html']
        },
        {
          id: 'mb8-3', text: 'Phát hành từng phần phát hiện tỉ lệ đặt hàng thành công giảm. Khi nào dừng và khi nào mở rộng lại?',
          body: [
            'Trước khi triển khai, xác định chỉ số an toàn như crash, ANR và tỉ lệ đặt hàng thành công trên số lượt gửi hợp lệ. Theo dõi cả lỗi nghiệp vụ như tạo đơn trùng. So nhóm nhận bản mới với nhóm tương đồng còn dùng bản ổn định, xét số mẫu và độ trễ báo cáo. Với dấu hiệu mất dữ liệu, dừng mở rộng ngay để điều tra.',
            'Dừng phân phối thêm không tự gỡ bản đã cài. Nếu tính năng có cờ điều khiển từ xa và ứng dụng còn nhận được cấu hình, đưa luồng lỗi về đường xử lý an toàn. Đối soát đơn bị ảnh hưởng và phát hành bản sửa. Mở rộng lại từng bước khi số liệu của nhóm đã sửa phục hồi và các trường hợp lỗi đã được kiểm chứng.'
          ],
          exercise: 'Hỏi thêm — Đã tạm dừng phát hành theo giai đoạn trên App Store. Vì sao vẫn có người cài bản mới?',
          hint: 'Phát hành theo giai đoạn trên App Store điều tiết cập nhật tự động. Người dùng vẫn có thể cập nhật thủ công. Theo dõi số thiết bị thực sự chạy bản lỗi và giữ phương án giảm tác động cho nhóm này.',
          source: ['Apple · Phased release', 'https://developer.apple.com/help/app-store-connect/update-your-app/release-a-version-update-in-phases/']
        }
      ]
    }
  ]
}

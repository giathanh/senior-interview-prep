const mobileCourse = {
  id: 'mobile',
  name: 'Mobile',
  weeks: [
    {
      id: 'mb1', label: 'Tuần 1', title: 'Flutter và vòng đời widget',
      sub: 'Tự trả lời trước khi mở từng câu. Dùng một màn hình giỏ hàng để giải thích cách Flutter giữ trạng thái.',
      items: [
        {
          id: 'mb1-1', text: 'Widget, Element và RenderObject làm gì khi số lượng trong giỏ thay đổi?',
          body: [
            'Widget mô tả giao diện tại một thời điểm. Element giữ vị trí của widget trong cây và liên kết với State nếu đó là StatefulWidget. RenderObject đảm nhiệm các việc như bố trí và vẽ.',
            'Khi người dùng tăng số lượng, setState đánh dấu phần giao diện cần dựng lại. Flutter có thể dùng lại Element ở vị trí tương ứng nếu kiểu widget và key khớp. Khi chữ chuyển từ 9 sang 10, phần hiển thị số có thể cần tính lại kích thước.'
          ],
          exercise: 'Hỏi thêm — Bạn đặt setState ở đâu nếu cả số lượng trên một dòng và tổng tiền cuối trang đều cần cập nhật?',
          source: ['Flutter · Widget.canUpdate', 'https://api.flutter.dev/flutter/widgets/Widget/canUpdate.html']
        },
        {
          id: 'mb1-2', text: 'Vì sao ô nhập số lượng nhảy sang sản phẩm khác sau khi sắp xếp?',
          body: [
            'Nếu các dòng cùng kiểu và thiếu key, Flutter có thể ghép dòng theo vị trí. Khi B đổi chỗ với A, bộ điều khiển ô nhập trong State của dòng đầu vẫn giữ nội dung của A.',
            'Đặt `ValueKey(line.id)` trên widget ngoài cùng của mỗi dòng trong danh sách con. Dùng mã dòng ổn định vì hai biến thể của một sản phẩm có thể cùng mã sản phẩm. Lưu số lượng đã xác nhận trong giỏ để có thể dựng lại dòng sau khi cuộn.'
          ],
          exercise: 'Hỏi thêm — Nếu bọc mỗi dòng bằng Padding nhưng đặt key ở widget bên trong, Flutter sẽ so khớp những widget nào trước?'
        },
        {
          id: 'mb1-3', text: 'Khi đổi giỏ hàng, vì sao màn hình vẫn nhận sự kiện từ giỏ cũ?',
          body: [
            'Khi widget cha truyền giỏ mới vào cùng một State, initState chỉ chạy ở lần khởi tạo. Nếu chỉ đăng ký ở đó, màn hình vẫn nghe luồng cũ.',
            'Đăng ký trong initState. Trong didUpdateWidget, so sánh nguồn cũ với nguồn mới, hủy đăng ký cũ và nghe nguồn mới khi chúng khác nhau. Hủy đăng ký còn lại trong dispose. Nếu xử lý sự kiện có bước await, kiểm tra lại nguồn trước khi ghi kết quả.'
          ],
          exercise: 'Hỏi thêm — Bạn sẽ dùng hai StreamController để chứng minh sự kiện từ giỏ A bị bỏ qua sau khi chuyển sang B như thế nào?',
          source: ['Flutter · State', 'https://api.flutter.dev/flutter/widgets/State-class.html']
        },
        {
          id: 'mb1-4', text: 'Người dùng rời màn hình trong lúc lưu. Khi nào có thể gọi Navigator sau await?',
          body: [
            'Kiểm tra `context.mounted` sau khi chờ và trước khi dùng chính context đó. Nếu màn hình đã bị gỡ, bỏ qua thao tác điều hướng. Việc lưu có thể vẫn hoàn tất ở tầng dữ liệu.',
            'Một màn hình còn mounted vẫn có thể bị màn hình khác che. Nếu chỉ muốn đóng trang vừa gửi yêu cầu, kiểm tra route đó còn đang ở trên cùng trước khi pop.'
          ],
          examples: [{label: 'Dart', code: `await cart.save();
if (!context.mounted) return;
if (ModalRoute.of(context)?.isCurrent == true) {
  Navigator.of(context).pop();
}`}],
          exercise: 'Hỏi thêm — Nếu người dùng mở hộp thoại trong lúc lưu, một lệnh pop vô điều kiện có thể đóng nhầm phần nào?'
        }
      ]
    },
    {
      id: 'mb2', label: 'Tuần 2', title: 'Dart và quản lý trạng thái',
      sub: 'Theo dõi dữ liệu từ lúc người dùng nhập từ khóa đến khi kết quả xuất hiện trên màn hình.',
      items: [
        {
          id: 'mb2-1', text: 'Khi nào nên trả về Future, khi nào nên dùng Stream?',
          body: [
            'Future phù hợp với một kết quả hoặc lỗi, chẳng hạn tải một trang sản phẩm. Stream phù hợp với chuỗi sự kiện theo thời gian, chẳng hạn danh sách thay đổi sau mỗi lần kho dữ liệu cục bộ được cập nhật.',
            'Với màn hình vừa đọc bộ nhớ đệm vừa làm mới qua mạng, có thể dùng Stream để theo dõi dữ liệu cục bộ và Future để báo kết quả của lần làm mới. Khi mạng lỗi, giữ danh sách đang xem và cho phép thử lại.'
          ],
          exercise: 'Hỏi thêm — Phần nào sở hữu đăng ký Stream và khi nào cần hủy đăng ký đó?'
        },
        {
          id: 'mb2-2', text: 'Làm sao ngăn kết quả tìm kiếm cũ ghi đè kết quả mới?',
          body: [
            'Khi người dùng gõ “ca” rồi “cam”, yêu cầu đầu có thể hoàn tất sau. Tăng số phiên ngay khi từ khóa đổi, kể cả lúc xóa ô nhập. Mỗi yêu cầu giữ số phiên của mình và chỉ cập nhật dữ liệu, lỗi hay trạng thái tải nếu vẫn là phiên hiện tại.',
            'Debounce giúp giảm số lần gửi trong lúc gõ. Yêu cầu đã gửi vẫn có thể trả về muộn. Có thể hủy yêu cầu cũ nếu thư viện hỗ trợ để tiết kiệm băng thông.'
          ],
          exercise: 'Hỏi thêm — Cho “cam” thành công trước rồi cho “ca” báo lỗi. Bạn kỳ vọng danh sách, thông báo lỗi và vòng quay tải hiển thị ra sao?'
        },
        {
          id: 'mb2-3', text: 'Vì sao đã dùng await mà ứng dụng vẫn khựng khi đọc JSON lớn?',
          body: [
            'Trong lúc chờ mạng, Dart có thể xử lý sự kiện khác. Khi phản hồi tới, việc giải mã JSON và tạo hàng nghìn đối tượng đồng bộ vẫn chiếm thời gian trên isolate giao diện.',
            'Đo riêng thời gian tải, giải mã và dựng danh sách. Nếu giải mã chiếm phần lớn thời gian trên Android hoặc iOS, thử chuyển phần đó sang Isolate.run và đo lại cả chi phí khởi tạo lẫn truyền dữ liệu.'
          ],
          exercise: 'Hỏi thêm — Nếu máy chủ hỗ trợ phân trang, bạn sẽ so sánh hai cách theo thời gian hiển thị sản phẩm đầu tiên và mức dùng bộ nhớ thế nào?',
          source: ['Flutter · Isolates', 'https://docs.flutter.dev/perf/isolates']
        },
        {
          id: 'mb2-4', text: 'Trạng thái nào nên giữ trong widget và trạng thái nào cần chia sẻ?',
          body: [
            'Ô bộ lọc đang mở hay đóng chỉ ảnh hưởng một màn hình nên có thể để trong State. Danh sách sản phẩm yêu thích xuất hiện ở nhiều màn hình nên cần một nguồn dữ liệu chung theo tài khoản.',
            'Khi bấm tim, giao diện có thể cập nhật ngay và ghi nhận thao tác đang chờ. Nếu lưu lỗi, chỉ hoàn tác khi thao tác thất bại vẫn là thay đổi mới nhất của sản phẩm đó. Có thể thử quy tắc này độc lập với widget.'
          ],
          exercise: 'Hỏi thêm — Người dùng bấm thích, bỏ thích rồi thích lại. Phản hồi lỗi của lần đầu về cuối cùng sẽ tác động thế nào?'
        }
      ]
    },
    {
      id: 'mb3', label: 'Tuần 3', title: 'Android, iOS và dữ liệu ngoại tuyến',
      sub: 'Xử lý các tình huống khi ứng dụng bị đóng, mất mạng hoặc nhận dữ liệu từ hệ điều hành.',
      items: [
        {
          id: 'mb3-1', text: 'Làm sao khôi phục bản nháp nếu hệ điều hành dừng ứng dụng chạy nền?',
          body: [
            'Hệ điều hành có thể dừng tiến trình trước khi ứng dụng nhận đủ sự kiện vòng đời. Lưu nháp vào bộ nhớ bền vững khi nội dung thay đổi, gom các lần gõ gần nhau và ghi ngay tại các mốc quan trọng như chuyển bước.',
            'Khi khởi động lại, tìm bản nháp theo tài khoản và mã biểu mẫu. So phiên bản với dữ liệu trên máy chủ rồi cho người dùng tiếp tục hoặc xử lý xung đột. Xóa nháp sau khi xác nhận gửi thành công.'
          ],
          exercise: 'Hỏi thêm — Nếu gom các lần gõ trong 500 ms, dữ liệu nào có thể mất khi tiến trình bị dừng đột ngột?',
          source: ['Flutter · AppLifecycleState', 'https://api.flutter.dev/flutter/dart-ui/AppLifecycleState.html']
        },
        {
          id: 'mb3-2', text: 'Thiết kế đồng bộ ghi chú ngoại tuyến thế nào để tránh tạo bản trùng?',
          body: [
            'Ghi nội dung và thao tác chờ gửi trong cùng giao dịch cục bộ. Mỗi thao tác có mã duy nhất được lưu qua các lần khởi động. Hiển thị ghi chú ngay với trạng thái chờ đồng bộ.',
            'Nếu máy chủ đã ghi nhưng phản hồi thất lạc, gửi lại cùng mã. Máy chủ cần lưu mã cùng kết quả một cách nguyên tử để trả lại kết quả cũ. Với hai thiết bị cùng sửa một ghi chú, gửi kèm phiên bản gốc để phát hiện xung đột.'
          ],
          exercise: 'Hỏi thêm — Thiết bị A xóa ghi chú trong lúc B sửa ngoại tuyến. Bạn sẽ giữ phần sửa của B và thông báo xung đột ra sao?',
          source: ['Flutter · Offline-first', 'https://docs.flutter.dev/app-architecture/design-patterns/offline-first']
        },
        {
          id: 'mb3-3', text: 'Làm sao mở đúng đơn hàng từ thông báo khi ứng dụng đang tắt?',
          body: [
            'Đưa thông báo mở ứng dụng và thao tác chạm khi ứng dụng đang chạy về cùng một hàm xử lý. Hàm này đọc mã đơn, chờ khôi phục phiên và bộ điều hướng sẵn sàng, rồi mới mở trang chi tiết.',
            'Nếu cần đăng nhập, lưu đích đến để tiếp tục sau đó. Tải đơn theo tài khoản hiện tại và xử lý trường hợp đơn không còn truy cập được. Dùng mã sự kiện để tránh mở hai trang khi nhận cùng một lần chạm qua hai đường.'
          ],
          exercise: 'Hỏi thêm — Bạn kiểm thử những gì khi thông báo tới lúc đăng nhập tài khoản A nhưng người dùng chuyển sang B trước khi chạm?'
        },
        {
          id: 'mb3-4', text: 'Tích hợp SDK quét mã chỉ có bản Kotlin và Swift vào Flutter thế nào?',
          body: [
            'Định nghĩa giao diện Dart cho thao tác quét. Với một lần quét trả về một kết quả, dùng MethodChannel để gọi mã Android hoặc iOS. Với chuỗi kết quả liên tục, có thể dùng EventChannel và dừng camera khi ngừng nghe.',
            'Thống nhất cách biểu diễn kết quả, hủy thao tác, từ chối quyền và lỗi SDK ở cả hai nền tảng. Tách phần gọi SDK để widget test có thể giả lập từng trường hợp.'
          ],
          exercise: 'Hỏi thêm — Nếu người dùng chạm nút quét hai lần liên tiếp, bên nào chịu trách nhiệm ngăn mở hai phiên camera?',
          source: ['Flutter · Platform channels', 'https://docs.flutter.dev/platform-integration/platform-channels']
        }
      ]
    },
    {
      id: 'mb4', label: 'Tuần 4', title: 'Hiệu năng, kiểm thử và phát hành',
      sub: 'Với mỗi tình huống, hãy nêu giả thuyết, cách đo và dấu hiệu cho thấy bản sửa đã có tác dụng.',
      items: [
        {
          id: 'mb4-1', text: 'Danh sách cuộn giật trên máy Android tầm trung. Bạn bắt đầu từ đâu?',
          body: [
            'Chạy ở chế độ profile trên thiết bị thật, lặp lại cùng thao tác cuộn và xem các khung hình chậm trong DevTools. Ở 60 Hz, mỗi khung hình có khoảng 16,7 ms. Ở 120 Hz, khoảng thời gian này còn 8,3 ms.',
            'Nếu phần UI chậm, tìm phép tính lặp trong build hoặc quá nhiều dòng được dựng cùng lúc. Nếu phần raster chậm, thử giảm hiệu ứng đổ bóng hoặc lớp phủ phức tạp. Thay từng yếu tố rồi so tỉ lệ khung hình chậm trên cùng thiết bị.'
          ],
          exercise: 'Hỏi thêm — Nếu hiện tượng chỉ xảy ra lần cuộn đầu, bạn sẽ tách chi phí tải ảnh khỏi chi phí vẽ bằng cách nào?',
          source: ['Flutter · UI performance', 'https://docs.flutter.dev/perf/ui-performance']
        },
        {
          id: 'mb4-2', text: 'Vì sao ảnh JPEG chỉ vài trăm KB vẫn có thể làm ứng dụng hết bộ nhớ?',
          body: [
            'Dung lượng tệp là kích thước ảnh nén. Một ảnh 4000 × 3000 khi giải mã với 4 byte mỗi điểm ảnh cần khoảng 48 MB, chưa kể bản sao và tài nguyên đồ họa. Vài ảnh như vậy đã có thể gây áp lực bộ nhớ.',
            'Yêu cầu ảnh thu nhỏ từ máy chủ hoặc đặt cacheWidth phù hợp khi giải mã. Với ô rộng 100 điểm logic trên màn hình có tỉ lệ điểm ảnh 3, thử ảnh rộng 300 pixel. Đo bộ nhớ khi cuộn nhiều lần và kiểm tra độ nét.'
          ],
          exercise: 'Hỏi thêm — Khi mở ảnh toàn màn hình và cho phép phóng to, bạn sẽ tải bản lớn vào lúc nào?'
        },
        {
          id: 'mb4-3', text: 'Bạn chia kiểm thử cho luồng đặt hàng giữa unit, widget và integration test thế nào?',
          body: [
            'Dùng unit test cho tính tổng tiền, mã giảm giá và điều kiện gửi lại đơn. Với widget test, giả lập kho dữ liệu để giữ yêu cầu ở trạng thái đang chờ, chạm nút hai lần và kiểm tra số lần gọi.',
            'Chạy integration test trên thiết bị với môi trường thử nghiệm để kiểm tra luồng từ giỏ hàng đến xác nhận đơn. Mô phỏng mất phản hồi sau khi máy chủ đã tạo đơn và đối chiếu số đơn thực tế sau lần thử lại.'
          ],
          exercise: 'Hỏi thêm — Vì sao kiểm tra nút đã bị vô hiệu hóa vẫn chưa chứng minh máy chủ chỉ tạo một đơn?',
          source: ['Flutter · Testing overview', 'https://docs.flutter.dev/testing/overview']
        },
        {
          id: 'mb4-4', text: 'Sau khi phát hành, chỉ người nâng cấp từ bản cũ bị văng ứng dụng. Bạn xử lý ra sao?',
          body: [
            'Tạm dừng mở rộng bản phát hành nếu có thể. Phân nhóm lỗi theo phiên bản trước và sau nâng cấp, hệ điều hành và dấu vết lỗi. Nếu lỗi xảy ra lúc mở cơ sở dữ liệu, thử cài bản cũ, tạo dữ liệu rồi nâng cấp ngay trên thiết bị đó.',
            'Kiểm tra cả trường hợp bỏ qua nhiều phiên bản và lần chuyển đổi dữ liệu bị gián đoạn. Chuẩn bị bản sửa có thể chạy tiếp an toàn, giữ các thay đổi chưa đồng bộ và kiểm tra số bản ghi sau nâng cấp. Theo dõi tỉ lệ khởi động thành công riêng ở nhóm nâng cấp.'
          ],
          exercise: 'Hỏi thêm — Nếu ứng dụng gặp lỗi trước khi tải được cấu hình từ xa, bạn có thể hỗ trợ nhóm đã cài bản lỗi bằng cách nào?'
        }
      ]
    }
  ]
}

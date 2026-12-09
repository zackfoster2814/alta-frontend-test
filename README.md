# Live coding Test Alta Software

## Công nghệ

- React 19 + TypeScript
- Vite 8
- Tailwind CSS 4
- Oxlint

## Yêu cầu

- Node.js `20.19+` hoặc `22.12+`
- npm (đi kèm Node.js)

Kiểm tra phiên bản:

```bash
node -v
npm -v
```

## Cài đặt và khởi chạy

```bash
npm install
npm run dev
```

Mở địa chỉ in trong terminal, mặc định là http://localhost:5173.

## Phân tích và quyết định thiết kế

### Vấn đề phát hiện từ yêu cầu và thiết kế

- **Dữ liệu thay đổi khi đang phân trang:** nếu mỗi trang lấy dữ liệu ở một thời điểm khác nhau, một người có thể xuất hiện ở hai trang, bị mất, hoặc thứ tự bị lệch.
- **Xử lý đồng điểm:** đề không nói cách xếp hạng khi bằng điểm, và nhóm đồng hạng có thể nằm vắt qua ranh giới hai trang.
- **Số người tham gia thay đổi:** mockup cố định 10 trang, nhưng thực tế có thể từ 0 đến hàng nghìn người.
- **Hạng của tôi:** thường không nằm trong trang đang xem, nên phải tải và hiển thị độc lập.
- **Danh sách tháng:** mockup có 4 tab, nhưng số tháng sẽ tăng dần. Cần tab cuộn ngang kèm nút chuyển.
- **Thứ tự lưới 2 cột:** có thể đọc theo hàng hoặc theo cột. Trên mobile chuyển thành 1 cột.
- **Tự cập nhật bảng:** nếu bảng tự thay dữ liệu khi người dùng đang đọc, nội dung bị nhảy và khó hiểu.
- **Trạng thái thiếu trong mockup:** mockup không có loading, lỗi, rỗng.

### Giả định và quy tắc nghiệp vụ

- Xếp hạng theo điểm giảm dần, tính trên toàn bộ danh sách. Bằng điểm thì cùng hạng, hạng sau nhảy số (`1, 2, 2, 4`). Thứ tự hiển thị giữa những người đồng hạng tạm theo id.
- Chỉ tháng hiện tại (12/2026) có điểm thay đổi. Tháng đã qua đã chốt kết quả. Tháng tương lai chưa có dữ liệu.
- Mỗi trang 10 người. Mặc định mở tháng hiện tại.
- Người dùng hiện tại đã đăng nhập, nên hệ thống luôn biết "tôi" là ai.
- Hạng của tôi luôn là dữ liệu mới nhất.
- Điểm là số nguyên không âm.

### Duy trì nhất quán khi phân trang và cập nhật

- Mở một tháng thì tạo một **snapshot** (bản chụp toàn bộ bảng xếp hạng đã tính hạng tại thời điểm đó). Mọi trang đều đọc từ cùng snapshot, nên không có người bị trùng, bị mất hay lệch thứ tự giữa các trang.
- Ứng dụng kiểm tra định kỳ (15 giây) xem dữ liệu đã có phiên bản mới hơn snapshot chưa. Nếu có thì chỉ hiện dòng "Đã có dữ liệu mới · Cập nhật" ở vị trí cố định dưới bảng. Bảng đang xem không tự thay đổi, bố cục không bị nhảy.
- Người dùng bấm "Cập nhật" thì tạo snapshot mới và giữ nguyên trang đang xem. Nếu số trang ít đi thì lùi về trang cuối.
- Dưới bảng luôn ghi thời điểm của dữ liệu, để người dùng biết mình đang xem bản chụp lúc nào.
- Hạng của tôi đọc dữ liệu mới nhất, tách khỏi snapshot, và tự làm mới mỗi 10 giây ở tháng hiện tại.
- Khi chuyển tháng hoặc chuyển trang liên tục, mỗi request được gắn một mã. Kết quả của request cũ trả về muộn sẽ bị bỏ qua.

### Quyết định kỹ thuật và đánh đổi

| Quyết định                                               | Lý do                                                                            | Đánh đổi                                                                                 |
| -------------------------------------------------------- | -------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Phân trang theo snapshot                                 | Các trang luôn nhất quán với nhau                                                | Người dùng có thể đang xem dữ liệu cũ cho đến khi bấm cập nhật. Server phải lưu snapshot |
| Chỉ báo có dữ liệu mới, không tự thay                    | Không làm nhảy nội dung đang đọc                                                 | Cần một thao tác từ người dùng                                                           |
| Polling thay vì WebSocket                                | Đơn giản, đủ cho mock                                                            | Trễ tối đa 15 giây, tốn request khi không có thay đổi                                    |
| Xếp hạng ở phía API trên toàn danh sách                  | Đồng hạng ở ranh giới trang vẫn đúng. Client không phải tự tính                  | Client phụ thuộc hoàn toàn vào hạng API trả về                                           |
| Custom hooks + `useState`, không dùng React Query/Redux  | Ít phụ thuộc, dễ đọc với quy mô nhỏ, tránh rắc rối về logic xử lý khi dùng Redux | Phải tự xử lý request cũ, retry. Không có cache                                          |
| Skeleton cho lần tải đầu, làm mờ bảng cũ cho các lần sau | Tránh chớp màn hình và nhảy bố cục                                               | Trong lúc tải, người dùng vẫn thấy dữ liệu cũ (đã làm mờ)                                |
| Tailwind, không dùng thư viện UI                         | Bundle nhỏ, toàn quyền kiểm soát giao diện                                       | Tự làm các component cơ bản                                                              |

### Chưa xử lý và hướng cải thiện khi lên production

- **Lưu snapshot ở server:** cần thời hạn (TTL) và giới hạn bộ nhớ. Có thể thay bằng truy vấn theo mốc thời gian, hoặc phân trang bằng cursor `(điểm, id)` kèm phiên bản dữ liệu.
- **Realtime:** chuyển từ polling sang WebSocket. Dừng kiểm tra khi tab trình duyệt bị ẩn.
- **Hạng của tôi có thể lệch với bảng đang xem:** bảng là snapshot còn hạng của tôi là dữ liệu mới nhất. Có thể hiển thị cả hai, hoặc ghi rõ thời điểm.
- **Cache và retry:** dùng React Query để cache các trang đã xem, retry có backoff, gộp request trùng.
- **Hủy request:** dùng `AbortController` khi chuyển tháng hoặc trang. Thêm timeout.
- **Phân loại lỗi:** mạng, mất đăng nhập, lỗi server, offline. Hiện tại chỉ có một thông báo chung.
- **URL:** đồng bộ tháng và trang lên URL để chia sẻ link và dùng nút Back.
- **Chuyển tháng lúc 0h ngày 1:** cần quy ước múi giờ và cách xử lý khi trang đang mở.
- **Danh sách tháng:** đang cố định trong code, nên lấy từ API.
- **Test:** thêm unit test cho xếp hạng và phân trang, e2e cho luồng cập nhật.
- **Accessibility:** kiểm tra điều hướng bàn phím, thông báo dữ liệu mới.

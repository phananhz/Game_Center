# Bàn Chơi

Web game 2D nhẹ, bản đầu Uno với 1–3 bot (Dễ/Vừa/Khó). Cờ tỷ phú đã có bàn chữ nhật 40 ô, 1–3 bot và luật không thế chấp. Mở `/typhu.html` để chơi. Không có multiplayer hoặc đăng nhập trong bản này.

## Chạy trên máy

Yêu cầu Node.js 22 trở lên. Không cần cài package.

```powershell
npm start
npm test
```

Mở http://localhost:4185. Server local dùng cổng cố định 4185 và lắng nghe trên mọi địa chỉ mạng để điện thoại cùng Wi-Fi có thể truy cập qua IP máy tính. Ván tự lưu trên trình duyệt; không cần Supabase để chơi.

## Vercel và Supabase

1. Tạo project Supabase và chạy `supabase/schema.sql` trong SQL Editor.
2. Import repository vào Vercel. Chọn preset Other, bỏ Build Command và chọn Output Directory là `public`. Các Vercel Functions nằm trong `api/`.
3. Thêm `SUPABASE_URL` và `SUPABASE_SERVICE_ROLE_KEY` vào Environment Variables của Vercel rồi redeploy. Khóa service role chỉ nằm ở server, không đưa vào mã frontend.
4. Chơi một ván, nhấn Lưu cloud. Từ sảnh → Vào bàn chơi → Khôi phục bản cloud để kiểm tra.

Local: sao chép `.env.example` thành `.env`, điền biến rồi chạy lại server. Không commit `.env`.

Cloud dùng khóa ngẫu nhiên 256 bit lưu trên thiết bị, server chỉ lưu SHA-256 của khóa. Đây là bản lưu ẩn danh cho cùng trình duyệt, chưa đồng bộ đa thiết bị. Xóa dữ liệu trình duyệt sẽ mất khóa khôi phục. Không dùng kết quả phía client cho bảng xếp hạng. Trước khi mở rộng công khai cần bổ sung tài khoản, quota và rate limit. Không có tự động xóa bản lưu.

## Luật Uno

108 lá, mỗi người 7 lá. Không cộng dồn phạt; không khiếu nại +4; chỉ được +4 khi không có lá cùng màu. Rút một lá rồi đánh chính lá đó hoặc bỏ qua. Quên tích Hô UNO trước khi còn một lá bị rút hai. Đảo chiều với hai người tương đương cấm lượt. Hết bài là thắng, chưa tính điểm nhiều ván. Bot không đọc bài đối thủ.

## Lumia 520 / Windows Phone 8.1

Frontend không dùng framework, module, fetch, Promise hoặc cú pháp ES2015. Dùng ES5, XHR, ảnh dựng bằng CSS và lưu localStorage có xử lý lỗi. Chơi không cần đăng nhập. Không có service worker/offline install.

Chưa xác nhận tương thích trên Lumia thật. Cần kiểm tra URL HTTPS Vercel (TLS/chứng chỉ), bố cục, thao tác chạm, lượt bot, tải lại tiếp tục ván và lưu cloud trên IE Mobile 11. Giả lập desktop không thay thế kiểm thử thiết bị. Font/ký hiệu có thể khác giữa máy.


## Chức năng trong ván

- Tạm dừng/chơi tiếp; tự tạm dừng khi trang bị ẩn (nếu trình duyệt hỗ trợ sự kiện visibility).
- Gợi ý bằng viền trên lá bài, không tự đánh; xếp tay bài theo màu. Không cho xếp lại khi đang giữ lá vừa rút để bảo toàn luật.
- Chọn nhịp bot Chậm/Vừa/Nhanh, âm thanh tổng hợp tùy chọn (Web Audio, tắt mặc định). Trình duyệt không hỗ trợ âm thanh vẫn chơi được.
- Bot Khó dùng chiến thuật theo tay bài của chính bot và số lá công khai của đối thủ, không đọc bài ẩn. Đây là heuristic, không phải bot tối ưu được chứng minh.
- Hiệu ứng riêng cho Cấm lượt, phạt +2/+4, Đảo chiều, Đổi màu và UNO. Giảm hiệu ứng để tắt chuyển động nặng.
- Kết thúc ván có điểm từ các lá còn lại, chơi lại cùng thiết lập và thống kê trên thiết bị. Thống kê chỉ đếm ván đã kết thúc; bỏ dở không tính. Không có xếp hạng trực tuyến. Bản lưu hoàn thành được đánh dấu theo mã ván để tránh tính trùng khi tải lại.
- Bàn nền xanh tím, bài trên tay luôn sáng. Chỉ viền lá hợp lệ thay đổi theo lượt; không làm tối bài khi chờ bot.

## Siêu dễ
Chia 7 lá ngẫu nhiên cho tất cả như các mức khác. Bot thường rút dù có thể đánh, ít dùng lá tấn công, chọn màu ngẫu nhiên và đôi khi quên UNO. Bot vẫn có thể thắng; không có tỉ lệ thắng bảo đảm.

## Cờ tỷ phú
Bàn chữ nhật 40 ô, minh họa địa danh SVG tự tạo và avatar/cờ sở hữu. Có mua đất, thuê, đấu giá, xây/bán nhà, khách sạn, 32 thẻ, nhà tù, giao dịch nhiều tài sản/tiền/thẻ, phản đề nghị, xử lý nợ và phá sản. Không có thế chấp. Có chế độ tiêu chuẩn, giới hạn vòng/thời gian, luật tùy chọn và bốn mức bot.

Lưu ván riêng bằng `banchoi.typhu.v1`, kèm bản dự phòng, RNG và quyết định đang chờ. Cloud dùng cùng bảng SQL nhưng API `/api/typhu-save` và khóa thiết bị riêng. Để thử API local mới cần khởi động lại server. Chưa cấu hình Supabase thì chỉ lưu máy. Chưa xác nhận trên Lumia thật. Bảng giá là dữ liệu cân bằng riêng của game, không phải bản sao chính xác mọi phiên bản Monopoly.

Chế độ Vô hạn không giới hạn vòng/thời gian, kết thúc khi có người phá sản và so tổng tài sản của những người còn lại. Chế độ Mục tiêu tài sản kết thúc khi đạt ngưỡng tiền mặt + giá đất + giá xây công trình; chờ giải quyết hết khoản nợ/đấu giá/giao dịch đang dở trước khi công nhận thắng. Chọn mục tiêu lớn hơn tiền khởi đầu. Tiêu chuẩn vẫn chơi đến người cuối cùng.

## Giai đoạn quyết chiến

Khi còn 3 người: thuê ×2, tăng thêm ×0,5 mỗi 3 vòng; thuế 8% / 12% tiền mặt (không thấp hơn thuế gốc); thưởng Xuất phát tăng 15% so với mức gốc. Khi còn 2 người: thuê tối thiểu ×3, tăng thêm ×1 mỗi 2 vòng; thuế 12% / 18%; thưởng tăng 25% so với mức gốc. Hệ số thuê thay thế luật tăng thuê cũ, giữ mức đã tích lũy khi chuyển giai đoạn.

Có một vòng trọn vẹn chuẩn bị trước khi áp dụng (bắt đầu từ vòng hiện tại +2). Bàn bắt đầu với 2–3 người phát triển trong 5 vòng đầu, áp dụng từ vòng 6. Ván cũ đã qua vòng 5 khi khôi phục cũng có thời gian chuẩn bị. Thẻ phạt nộp ngân hàng và bảo trì tăng ×2 / ×3, thưởng và chuyển tiền giữa người chơi giữ nguyên. Trong quyết chiến, tiền nộp ngân hàng không vào quỹ đỗ xe; quỹ cũ vẫn được nhận. Tiến độ quyết chiến lưu cùng ván.

## Bot bảo vệ tài sản chiến lược

Bot không bán ô giúp bên mua hoàn thành nhóm hoặc phá nhóm hoàn chỉnh của mình chỉ vì giá tiền cao. Bên mua cần đổi tài sản giúp bot hoàn thành nhóm, hoặc gom ít nhất hai ga / đủ cặp dịch vụ (ga và dịch vụ không đủ để bù việc phá nhóm màu hoàn chỉnh). Bot so thay đổi thu nhập thuê và rủi ro tiền thuê của hai bên sau trao đổi; mức khó yêu cầu lợi thế cân bằng hơn. Định giá tiền mặt vẫn áp dụng sau khi đủ điều kiện chiến thuật.

Đề nghị mua/đổi đất bị bot từ chối sẽ khóa hỏi lại cùng ô với bot đó trong 3 vòng; gửi lại trong thời gian chờ không kéo dài hạn. Lịch sử lưu cùng ván. Đề nghị sai dữ liệu không gây khóa. Giao dịch đất đơn lẻ không ảnh hưởng nhóm vẫn có thể thanh toán bằng tiền. Phản đề nghị được kiểm tra lại theo tình trạng bàn cờ khi chấp nhận.

## Thị trường và đề nghị đổi đất chủ động

Bot ở cả bốn mức ưu tiên tìm giao dịch đổi một ô giúp cả hai bên hoàn thành nhóm. Chỉ đề nghị khi bot đủ tiền dự phòng và trao đổi có lợi; giao dịch giữa bot phải qua chính sách bảo vệ tài sản. Đề nghị gửi người chơi có giải thích nhóm màu mỗi bên sẽ hoàn thành, chờ chấp nhận và giữ giới hạn hỏi lại hiện có.

Sự kiện thị trường bắt đầu ở vòng 4, 8, 12...; báo trước một vòng và hiệu lực hai vòng. Luân phiên du lịch tăng 25% tiền thuê một nhóm đất và vật liệu giảm 20% giá xây nhà / khách sạn. Hệ số thuê áp dụng cùng quyết chiến; ga, dịch vụ và thuế không bị sự kiện du lịch ảnh hưởng. Giảm giá xây không thay đổi giá trị tài sản hay tiền bán công trình; đấu giá công trình khan hiếm vẫn theo giá đấu. Lịch sự kiện và thông báo lưu cùng ván, không bốc lại khi khôi phục. Ván cũ chưa có lịch bắt đầu từ kỳ tiếp theo để có thời gian báo trước.

## Bot Cực hạn

Chọn Cực hạn ở độ khó chung hoặc riêng từng bot. Đây là mức AI, dùng được với mọi chế độ kết thúc ván và được lưu/khôi phục cùng thiết lập. Bot dùng tiền vốn, xúc xắc và luật như người chơi; không xem RNG hoặc thứ tự thẻ để chọn nước đi.

So với Khó: dự báo xác suất đáp ô trong 3 lượt, dự phòng tiền theo nguy cơ thuê/thuế và thu nhập, định giá thêm khả năng xây khi hoàn thành nhóm và chặn nhóm đối thủ, yêu cầu lợi ích giao dịch chặt hơn. Bot so các chuỗi tối đa 4 lần xây bằng tìm kiếm giới hạn 6 nhánh tốt nhất mỗi tầng, rồi thực hiện từng hành động hợp lệ. Mô hình xác suất là xấp xỉ, chưa mô phỏng đầy đủ thẻ sự kiện và nhà tù; đây là heuristic mạnh hơn về chiều sâu tính toán, chưa có bằng chứng về tỉ lệ thắng vượt mức Khó trên mọi bản đồ.

## Bão hòa và sinh tồn

Trong Tiêu chuẩn / Vô hạn, nếu tất cả 28 tài sản (đất, ga, dịch vụ) có chủ và còn trên 3 người, báo bão hòa và cho một vòng đầy đủ chuẩn bị (bắt đầu vòng hiện tại +2). Thuê ×1,5, tăng thêm ×0,5 mỗi 3 vòng, không giới hạn trần. Lấy hệ số cao hơn với luật tăng thuê / quyết chiến, không nhân chồng; khi chuyển quyết chiến giữ mức đã tích lũy. Thưởng Xuất phát không giảm.

Sau 8 vòng bão hòa liên tiếp không ai phá sản: sinh tồn áp dụng thuế 8% / 12% tiền mặt, không thấp hơn thuế gốc; thẻ phạt ngân hàng và bảo trì ×2, tiền nộp ngân hàng không vào quỹ đỗ xe. Phá sản trước mốc này tính lại 8 vòng từ lần phá sản gần nhất; sinh tồn đã bắt đầu thì giữ cho đến quyết chiến. Thưởng giữa người chơi giữ nguyên. Bot ưu tiên trao đổi tối đa 2 ô mỗi bên giúp hoàn thành nhóm, vẫn giữ điều kiện lợi ích và chờ người chơi đồng ý.

Mốc bão hòa và sinh tồn lưu cùng ván; bán tài sản lại ngân hàng không đặt lại mốc. Ván cũ đã đủ điều kiện được báo trước khi áp dụng. Chế độ theo vòng, thời gian và mục tiêu tài sản không áp dụng cơ chế này và giữ nguyên điều kiện kết thúc.

## Ghi nhớ thống kê và cài đặt

Bốn chỉ số ở sảnh đếm chung Uno và Cờ tỷ phú: ván hoàn thành, ván thắng, tỉ lệ thắng và chuỗi thắng tốt nhất. Chỉ đếm ván đã kết thúc; mã ván ngăn tính trùng khi khôi phục local/cloud. Số liệu cũ của hai game được gộp một lần, giữ chuỗi thắng tốt nhất đã có; vì dữ liệu cũ không đủ thứ tự kết thúc giữa hai game, chuỗi hiện tại chung bắt đầu từ các ván hoàn thành sau nâng cấp. Không thêm danh sách ván gần đây.

Uno nhớ số bot, độ khó, mục tiêu giải đấu, âm thanh, nhịp bot và giảm hiệu ứng. Cờ tỷ phú nhớ toàn bộ thiết lập mở bàn, độ khó từng bot, cùng âm thanh, nhịp bot và giảm hiệu ứng. Lựa chọn giảm hiệu ứng đã lưu được ưu tiên hơn thiết lập mặc định của thiết bị.

Dữ liệu lưu trong localStorage của cùng trình duyệt và địa chỉ web; không đồng bộ thống kê/cài đặt qua cloud. Đổi localhost sang IP LAN, đổi port hoặc sang tên miền Vercel sẽ dùng vùng lưu riêng. Xóa dữ liệu trình duyệt sẽ mất dữ liệu; nếu trình duyệt chặn lưu thì game vẫn chơi được nhưng không giữ dữ liệu qua lần tải lại.

## Hồ sơ, rank, Xu và Shop

Rank riêng cho Uno và Cờ tỷ phú; Xu và Kho đồ dùng chung trên cùng trình duyệt. Mỗi bậc có V → IV → III → II → I, hết cấp I lên bậc tiếp theo. Các mốc tổng:

| Bậc | Điểm bắt đầu | Điểm mỗi cấp | Bot |
|---|---:|---:|---|
| Đồng | 0 | 100 | Dễ |
| Bạc | 500 | 120 | Dễ |
| Vàng | 1100 | 150 | Khó |
| Bạch Kim | 1850 | 200 | Tinh anh |
| Kim Cương | 2850 | 250 | Cực hạn |
| Cao Thủ | 4100 | 300 | Bậc thầy |

Cao Thủ I bắt đầu từ 5300 điểm, tiếp tục tích điểm ở cấp cao nhất. Trong một bậc, cấp cao hơn tăng trọng số tính chuỗi nước đi Uno / độ sâu lập kế hoạch xây dựng. Bot không được thêm vốn, sửa xác suất hoặc đọc tương lai. Những mức Tinh anh / Cực hạn / Bậc thầy của Uno tìm chuỗi bài trên tay mình và dùng số bài công khai; Cờ tỷ phú tăng tầm dự báo và độ sâu tìm kiếm có giới hạn. Chưa có bảo đảm tỉ lệ thắng giữa các mức AI trên mọi tình huống.

Đấu hạng Uno cố định 2 bot và một ván cổ điển; Cờ tỷ phú cố định 3 bot, chế độ tiêu chuẩn, chọn ngẫu nhiên đều một trong 10 bản đồ. Vốn đầu ván theo bản đồ, bằng nhau cho tất cả; thưởng Xuất phát gốc 200. Các luật bão hòa / quyết chiến / thị trường vẫn hoạt động. Đấu thường giữ tùy chỉnh và không thay đổi điểm rank.

Thắng hạng: +35 / 40 / 45 / 50 / 55 / 60 điểm theo bậc lúc mở ván. Thua: -8 / 12 / 16 / 20 / 24 / 28, không âm điểm. Bỏ dở ván hạng rồi mở ván mới cùng game tính một lần trừ điểm; tải lại hoặc tiếp tục ván không trừ. Màn ghép bàn ở giữa màn hình có đội hình avatar, hiệu ứng vòng sáng, hạt sáng và hỗ trợ giảm chuyển động. Hủy ghép hoặc ẩn trang sẽ hủy timer; chỉ tạo ván và bốc map sau khi ghép xong.

Ván đăng ký từ bản này khi kết thúc nhận 20 xu, thắng thêm 30; thắng Khó/Tinh anh thêm 15, Cực hạn/Bậc thầy thêm 30. Ván cũ không nhận thưởng hồi tố. Ghi nhận thống kê, thưởng Xu, rank và thành tích trong cùng một lần ghi localStorage; mã ván ngăn nhận lặp khi khôi phục. Có 12 thành tích, tự trao thưởng một lần.

Shop gồm 12 vật phẩm ngoại hình vĩnh viễn: avatar, quân cờ, mặt sau bài, màu bàn, khung và hiệu ứng chiến thắng. Mua bằng Xu rồi trang bị trong Kho đồ, có thể quay về mặc định. Một số món yêu cầu rank ở ít nhất một game. Avatar và khung dùng trên sảnh / ghép bàn / bàn chơi; quân cờ dùng trong Cờ tỷ phú. Không có vật phẩm đổi xúc xắc, tăng tiền trong ván hoặc mua điểm rank.

Hồ sơ và giao dịch Shop là dữ liệu local, chưa có tài khoản, đồng bộ hồ sơ cloud hoặc cơ chế chống sửa localStorage. Chỉ phù hợp tiến trình chơi cá nhân; không dùng làm cơ sở giải thưởng / bảng xếp hạng có giá trị. Bộ test kiểm tra ngưỡng rank, chống thưởng trùng, mua / trang bị, random cùng seed giữa các mức bot, không đọc bài ẩn, hủy ghép bàn và ván giả lập. Font Noto Sans Latin/tiếng Việt đi kèm giấy phép OFL tại `public/fonts`, tải từ chính ứng dụng.

## Cá tính bot và đối đầu

Mỗi game có 50 bot với định danh cố định tại `public/bots.js`, tổng cộng 100 chân dung SVG riêng. Sáu bot đầu giữ định danh cũ để tương thích hồ sơ; các bot còn lại có tổ hợp thiên hướng / tham số riêng. Uno có Tấn công / Kiên nhẫn / Xả điểm / Đọc nhịp / Gom màu / Linh hoạt; Cờ tỷ phú có Săn đấu giá / Giữ tiền / Kiến thiết / Gom ga / Đàm phán / Linh hoạt. Phong cách là thiên hướng quyết định: ưu tiên lá trên tay, ngân sách dự phòng, giá đấu hoặc đầu tư xây dựng; không tăng vốn, sửa xúc xắc / trộn bài, thêm lượt hoặc đọc thông tin ẩn. Các nhân vật vẫn đi theo độ khó và cấp của rank từng game, không có bot luôn ở mức khó bất kể rank. Thống kê đối đầu không được dùng làm đầu vào nâng sức mạnh hay nhắm riêng người chơi.

Sảnh có nút Đối thủ với bộ lọc theo game, tìm tên / phong cách, chân dung, độ khó theo rank và số lần gặp. Từ ba ván gặp trở lên hiện Đối thủ quen mặt. Ghép bàn và chỗ ngồi hiển thị phong cách; lời thoại ngắn dựa trên trạng thái công khai, không dùng random và không ghi dồn vào nhật ký.

Đối đầu được ghi khi ván kết thúc trong cùng lần lưu thống kê / thưởng; mã ván chống tính trùng. Bạn vô địch tính thắng đối đầu các bot không đồng vô địch; bot nào vô địch tính thua với bot đó; nếu cả hai đồng vô địch thì hòa. Bot không vô địch ở ván bạn thua chỉ tăng số lần cùng bàn, không bịa kết quả đối đầu. Dữ liệu cũ không đủ thông tin đối thủ sẽ không suy diễn lại lịch sử; không thêm danh sách ván gần đây. Tiến độ đối đầu lưu local cùng hồ sơ, không thay đổi rank / số xu / RNG.

Mỗi ván mới ghép ngẫu nhiên các bot từ pool 50, không lặp trong bàn, không phân bot cụ thể cho rank nào. Màn ghép bàn chọn đội hình trước và truyền nguyên đội hình đó vào ván; nhận diện bot không phụ thuộc vị trí ngồi. Danh sách lưu bằng `botIds` cùng ván; ván cũ chưa có danh sách tiếp tục dùng sáu định danh cũ. Giải Uno nhiều ván giữ đội hình trong cùng giải để bảng điểm không đổi người giữa chừng.

Bốc bot dùng nguồn ngẫu nhiên riêng (Web Crypto khi có, bộ sinh riêng khi không có), không tiêu thụ `Math.random` của chia bài hoặc RNG xúc xắc. Cả 50 bot đều dùng độ khó / độ sâu theo rank hiện tại; phong cách không tạo một bot luôn khó ở rank thấp. Bộ test kiểm tra 50 tên / phong cách / vector ưu tiên riêng mỗi game, chọn ngẫu nhiên không trùng, truyền đúng đội hình từ ghép vào bàn, lưu đối đầu theo ID và cùng seed giữ nguyên chia bài / xúc xắc khi đổi danh tính bot.

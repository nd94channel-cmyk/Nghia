# Dựng Video (PWA)

App dựng video chạy hoàn toàn trên trình duyệt, không cần server, giao diện kiểu CapCut. Dùng được trên iPhone và máy tính.

## Tính năng
- Thêm nhiều video, ảnh, nhạc nền. Timeline kim cố định giữa: cuộn để tua.
- Chia clip, cắt đầu/cuối (kéo hai đầu khối), ghép, dời trái/phải, nhân bản, xóa.
- Chữ: 5 mẫu (tiêu đề, giá sốc, phụ đề...), 3 font hỗ trợ tiếng Việt, màu, nền, viền, kéo chữ trên khung xem trước.
- Bộ lọc: 34 bộ lọc theo nhóm (da sáng, tươi, Hàn Quốc, phim, vintage, đồ ăn, đen trắng), chỉnh độ đậm; 12 thanh chỉnh màu.
- Làm đẹp (`beauty.js`, WebGL + MediaPipe chạy trên máy): AI tự chỉnh, da, khuôn mặt, dáng, môi & má; ảnh có thêm kéo đẩy, chấm mụn, lưu ảnh đã chỉnh. So sánh trước/sau.
- Video: AI dò người theo lưới 8 khung/giây rồi nội suy, kết quả lưu vào IndexedDB (`kv`, khoá `trk2:<blobId>`).
- Tốc độ 0.25x đến 4x, âm lượng, khung "lấp đầy" hoặc "vừa khung" (nền mờ).
- Tỉ lệ 9:16, 16:9, 1:1, 4:5. Xuất 720p hoặc 1080p.
- Phím tắt máy tính: Space (phát), S (chia), Delete (xóa), mũi tên (tua), Ctrl+Z (hoàn tác).

## Cài lên iPhone
Mở link bằng Safari, bấm nút Chia sẻ, chọn **Thêm vào Màn hình chính**.

## Chạy cục bộ
`cd apps/dung-video && python3 -m http.server 8000` rồi mở http://localhost:8000

## Lưu ý kỹ thuật
- Xuất video theo thời gian thực (MediaRecorder + canvas): video dài bao nhiêu thì xuất mất chừng đó, phải giữ màn hình sáng.
- iPhone (Safari 14.3+) xuất MP4 H.264; Chrome/Edge xuất MP4 hoặc WebM tùy phiên bản.
- Dự án chưa tự lưu: tải lại trang là mất timeline, xuất xong nhớ lưu file.
- Deploy: workflow `.github/workflows/dung-video-pages.yml` đẩy thư mục này lên GitHub Pages khi merge vào `main`.

Link: https://nd94channel-cmyk.github.io/Nghia/

## Studio ND94 (dashboard) — `studio/`
Link: https://nd94channel-cmyk.github.io/Nghia/studio/

Dashboard điều phối, dùng chung bộ nhớ trình duyệt (IndexedDB `nhip-studio`) với app dựng:
- **Trang chủ**: thả video quay thô, chọn khung (tự nhận / 9:16 / 16:9), gõ yêu cầu, chọn mẫu edit theo ngành → **AI edit**. Chế độ **Cắt clip ngắn** cắt 1 video dài thành nhiều clip.
- **Thiết lập trước khi AI edit**: tự cắt chỗ vấp/khoảng lặng (phân tích âm thanh thật), phụ đề từ lời thoại dán vào, mẫu + mức hiệu ứng Vừa/Nhiều, thương hiệu.
- AI dựng xong → **Mở dự án** trong app dựng (`../?p=<id>`), app tự lưu; **Xuất** xong video tự về Studio.
- **Kho hiệu ứng của tôi**: bộ nhận diện (font, gradient tiêu đề, kiểu phụ đề), mẫu riêng.
- **Mạng xã hội**: kênh đã lưu, AI viết caption từng nền tảng, hẹn giờ, lịch tuần, đăng (chia sẻ/tải + mở trang đăng), lưu link bài.
- **Phân tích kênh**: dán link + số liệu (dán bảng / dữ liệu Claude trả về) → báo cáo tổng quan, tuyến nội dung, hook, top nội dung, hướng đi.
- **Tạo mẫu từ video**: đo màu chủ đạo, độ sáng, nhịp chuyển cảnh của video mẫu → lưu thành mẫu.

Lệnh trong ô yêu cầu: `tiêu đề: ...`, `nhấn mạnh: a, b`, `kêu gọi: ...`, `giữ mở đầu`, `không phụ đề`, `màu ấm/lạnh/đen trắng`.

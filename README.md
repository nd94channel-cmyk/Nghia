# Dựng Video (PWA)

App dựng video chạy hoàn toàn trên trình duyệt, không cần server, giao diện kiểu CapCut. Dùng được trên iPhone và máy tính.

## Tính năng
- Thêm nhiều video, ảnh, nhạc nền. Timeline kim cố định giữa: cuộn để tua.
- Chia clip, cắt đầu/cuối (kéo hai đầu khối), ghép, dời trái/phải, nhân bản, xóa.
- Chữ: 5 mẫu (tiêu đề, giá sốc, phụ đề...), 3 font hỗ trợ tiếng Việt, màu, nền, viền, kéo chữ trên khung xem trước.
- Tốc độ 0.25x đến 4x, bộ lọc màu, âm lượng, khung "lấp đầy" hoặc "vừa khung" (nền mờ).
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

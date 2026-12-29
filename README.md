# Khoá Tiếng Trung HSK1 (3.0) – Tiếng Trung QingChun 青春中文

Trang giới thiệu khoá HSK1 dành cho người mới bắt đầu.

- Khai giảng: dự kiến 18/01/2027
- Lịch học: Thứ 2 & Thứ 4, 20h00 – 21h30, online qua Zoom
- 20 buổi · 8–12 học viên · Học phí 3.200.000đ
- Liên hệ Zalo / SĐT: 0961 753 888

`index.html` là một file độc lập (logo đã nhúng sẵn), mở trực tiếp bằng trình duyệt hoặc bật GitHub Pages để có đường link.

## Cấu trúc web (qingchunchinese.com)

- `lich.js` – lịch khai giảng, CHỈ sửa ở đây; Trang chủ, Khóa học, Lịch khai giảng tự đổi theo, hết ngày khai giảng lớp tự khóa.
- `chung.js`, `chung.css`, `menu.css` – menu các tab (mảng `TAB`), giao diện chung.
- `index.html` – trang chủ.
- `lich-khai-giang/`, `du-hoc/` – hai tab riêng.
- `hoc/index.html` – khu tự học HSK 1–6: từ vựng, ngữ pháp, podcast, phát âm, thi thử, trò chơi. Link cũ dạng `/#vocab` tự chuyển sang đây.
- `khoa-hoc/index.html` – khóa học HSK1–4, Trẻ em và lộ trình (`#lo-trinh`). `tuyen-sinh/` chuyển hướng về đây.
- `khoa-hsk1/index.html` – chuyển hướng về `khoa-hoc/#hsk1` cho các link đã gửi (thông tin khoá chỉ sửa ở `khoa-hoc/`).
- `baigiang/` – mục lục bài giảng và 15 bài HSK1; `lop/` – giáo trình trên lớp, luyện viết.
- `404.html`, `robots.txt`, `sitemap.xml` – trang báo lỗi link và khai báo cho Google.
- `qingchun/` – chỉ chuyển hướng về trang chủ cho các link cũ.
- `tach-nghe.py` – sau khi thay một bài trong `baigiang/hsk1-thanh-xuan/`, chạy tệp này để tách file nghe, phông chữ, ảnh ra `tep/`, trang mở nhanh trên điện thoại.

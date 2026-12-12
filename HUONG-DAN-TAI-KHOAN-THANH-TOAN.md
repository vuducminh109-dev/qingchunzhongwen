# Hướng dẫn bật Đăng nhập Google và Thanh toán payOS

Web đã có sẵn mã cho đăng nhập Google và thanh toán. Cô chỉ cần tạo 3 tài khoản dịch vụ và dán khoá vào đúng chỗ. Khi `config.js` còn để trống, web vẫn chạy như cũ: không có nút đăng nhập và mọi nội dung đều mở.

**Cách web hoạt động sau khi bật:**

- Học viên bấm **Đăng nhập**, chọn tài khoản Google. Tài khoản được tạo tự động ở gói **Free**.
- Gói **Free** học được Từ vựng và Ngữ pháp HSK 1–2, trò chơi, phát âm và thi thử.
- Gói **Pro** mở thêm Từ vựng và Ngữ pháp HSK 3–6, cùng mục **Sách HSK 3.0**.
- Gói **Premium** có mọi thứ của Pro.
- Học viên bấm **Chọn Pro** hoặc **Chọn Premium**, quét mã VietQR bằng app ngân hàng. payOS báo về máy chủ, và gói được kích hoạt tự động trong vài giây. Tiền về thẳng tài khoản ngân hàng của cô.

---

## Bước 1. Tạo cơ sở dữ liệu Supabase (miễn phí)

1. Vào **supabase.com** → **Start your project** → đăng nhập bằng GitHub.
2. Bấm **New project**:
   - Name: `qingchun`
   - Database password: tự đặt và **ghi lại**
   - Region: **Southeast Asia (Singapore)**
   - Bấm **Create**, đợi khoảng 2 phút.
3. Bên trái chọn **SQL Editor** → **New query**. Mở file `supabase/schema.sql` trong kho GitHub, copy toàn bộ, dán vào rồi bấm **Run**. Nếu thấy dòng "Success" là xong.
4. Vào **Project Settings → API**, ghi lại 2 thứ:
   - **Project URL**, có dạng `https://abcxyz.supabase.co`
   - **anon public** key, là chuỗi dài bắt đầu bằng `eyJ…`
5. Trên GitHub, mở file `config.js` → bấm biểu tượng bút chì ✏️ → dán 2 giá trị đó vào giữa dấu ngoặc kép → **Commit changes**.

> ⚠️ Chỉ dán **anon public** key vào `config.js`. Không bao giờ dán **service_role** key vào đó.

## Bước 2. Bật đăng nhập Google

1. Vào **console.cloud.google.com**, tạo project mới tên `qingchun`.
2. Vào **APIs & Services → OAuth consent screen**:
   - User type: **External**
   - App name: `青春中文`
   - Điền email hỗ trợ của cô → **Save**
   - Cuối cùng bấm **Publish app**.
3. Vào **Credentials → Create credentials → OAuth client ID**:
   - Application type: **Web application**
   - Mục **Authorized redirect URIs**: thêm `https://<Project URL của cô>/auth/v1/callback`. Ví dụ: `https://abcxyz.supabase.co/auth/v1/callback`.
   - Bấm **Create**, rồi ghi lại **Client ID** và **Client secret**.
4. Quay lại Supabase → **Authentication → Sign In / Providers → Google** → bật lên, dán Client ID và Client secret → **Save**.
5. Vào Supabase → **Authentication → URL Configuration**:
   - Site URL: `https://qingchunchinese.com`
   - Redirect URLs: thêm `https://qingchunchinese.com/**` và `https://www.qingchunchinese.com/**`

## Bước 3. Mở tài khoản payOS

1. Vào **my.payos.vn**, đăng ký và xác thực thông tin theo hướng dẫn của payOS.
2. Liên kết tài khoản ngân hàng nhận tiền.
3. Tạo **Kênh thanh toán** mới, rồi ghi lại 3 khoá: **Client ID**, **API Key**, **Checksum Key**.

## Bước 4. Đưa 2 hàm máy chủ lên Supabase

1. Supabase → **Edge Functions → Deploy a new function → Via Editor**:
   - Đặt tên: `create-payment`
   - Xoá mã mẫu, dán toàn bộ file `supabase/functions/create-payment/index.ts`
   - Bấm **Deploy**.
2. Làm tương tự để tạo hàm thứ hai:
   - Đặt tên: `payos-webhook`
   - Dán file `supabase/functions/payos-webhook/index.ts`
   - Bấm **Deploy**.
   - Vào phần cài đặt của hàm này, **tắt "Enforce JWT verification"** (Verify JWT), rồi lưu.
3. Supabase → **Edge Functions → Secrets**: thêm 4 dòng sau.

   | Name | Value |
   |---|---|
   | `PAYOS_CLIENT_ID` | Client ID của payOS |
   | `PAYOS_API_KEY` | API Key của payOS |
   | `PAYOS_CHECKSUM_KEY` | Checksum Key của payOS |
   | `SITE_URL` | `https://qingchunchinese.com` |

## Bước 5. Nối payOS với web

Vào my.payos.vn → kênh thanh toán → **Webhook**. Dán địa chỉ sau rồi bấm **Lưu**:

`https://<Project URL của cô>/functions/v1/payos-webhook`

payOS sẽ gửi thử một lần. Nếu báo thành công là đã nối xong.

## Bước 6. Thử nghiệm

1. Trong Supabase → **Table Editor → plans**, tạm sửa giá `pro_1` thành `2000` (2.000₫).
2. Mở qingchunchinese.com → **Đăng nhập** → **Bảng giá** → **Chọn Pro** → quét mã và chuyển khoản 2.000₫.
3. Web hiện "Thanh toán thành công", và mục Sách HSK 3.0 được mở.
4. Sửa giá `pro_1` về mức thật.

## Quản lý hằng ngày (Supabase → Table Editor)

- **plans**: sửa giá hoặc thêm gói nhiều tháng. Ví dụ thêm dòng `pro_6 | pro | 6 | 499000 | Pro – 6 tháng`. Gói nào có `active = false` sẽ bị ẩn.
- **profiles**: danh sách học viên. Muốn tặng gói cho một học viên, sửa cột `plan` (pro/premium) và `plan_until` (ngày hết hạn).
- **orders**: danh sách đơn thanh toán và trạng thái: `pending` (chờ), `paid` (đã trả), `failed` (lỗi), `underpaid` (trả thiếu).

## Lưu ý

- Phần khoá nội dung chạy trên trình duyệt, nên người rành kỹ thuật vẫn có thể mở thẳng file sách nếu biết đường dẫn (`/sach/...`). Muốn bảo vệ chặt hơn, cần chuyển file sách vào kho lưu trữ riêng của Supabase. Việc này làm được ở bước sau.
- Các tính năng AI (chấm bài viết, Gia sư AI) hiện chỉ chạy khi mở web trong Claude. Trước khi bán gói Premium với lời hứa có AI, cần cài máy chủ AI riêng.

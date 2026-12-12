// Cấu hình tài khoản & thanh toán cho 青春中文 / QingChun HSK.
// Dán 2 giá trị lấy ở Supabase → Project Settings → API (Project URL và anon public key).
// Hai giá trị này được phép công khai. TUYỆT ĐỐI không dán service_role key hay khoá payOS vào đây.
// Để trống = web chạy như cũ, không có đăng nhập, mọi nội dung đều mở.
window.QC_CONFIG = {
  supabaseUrl: "",
  supabaseAnonKey: "",
};

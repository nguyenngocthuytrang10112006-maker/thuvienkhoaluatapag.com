# Hướng dẫn đưa web vào sử dụng

## Xem thử trên máy
Mở `index.html` bằng Chrome hoặc Edge, bấm **Sinh viên**, **Giảng viên** hoặc **Quản trị**. Ở chế độ này dữ liệu chỉ nằm trong trình duyệt của bạn, người khác không thấy.

## Chạy thật cho cả lớp

### Bước 1. Tạo cơ sở dữ liệu
1. Đăng ký tại https://supabase.com, chọn **New project**, vùng Singapore. Lưu kỹ mật khẩu cơ sở dữ liệu.
2. Mở **SQL Editor**, chọn **New query**, dán toàn bộ nội dung `supabase/schema.sql`, bấm **Run**. Chỉ chạy một lần.

### Bước 2. Nối web với cơ sở dữ liệu
1. Trong Supabase mở **Project Settings**, phần **API Keys**. Lấy **Project URL** và khóa **Publishable key** (bắt đầu bằng `sb_publishable_`).
2. Mở `js/config.js` trên GitHub, bấm biểu tượng bút chì để sửa. Dán vào hai dòng `supabaseUrl` và `supabaseAnonKey` rồi bấm **Commit changes**. Ở đây cũng đổi được tên web, tên đề tài, email liên hệ.

> Khóa publishable được phép nằm công khai vì quyền truy cập do cơ sở dữ liệu kiểm soát. **Không bao giờ** dán khóa `service_role` hoặc `secret` vào web.

### Bước 3. Đưa web lên mạng (GitHub Pages)
1. Trong kho mã này, vào **Settings**, **Pages**, chọn **Deploy from a branch**, nhánh `main`, thư mục `/ (root)`, bấm **Save**. Vài phút sau web chạy tại https://nguyenngocthuytrang10112006-maker.github.io/thuvienkhoaluatapag.com/
2. Trong Supabase mở **Authentication**, **URL Configuration**, điền `https://nguyenngocthuytrang10112006-maker.github.io/thuvienkhoaluatapag.com/` vào **Site URL** và **Redirect URLs**.

### Bước 4. Tạo quản trị viên đầu tiên
Đăng ký tài khoản của bạn trên web, sau đó chạy trong SQL Editor (thay email):

```sql
update public.profiles set role = 'admin' where email = 'email-cua-ban@example.com';
```

Từ đây bạn duyệt quyền giảng viên cho thầy cô ngay trong mục **Thành viên**.

## Ai làm được gì

| | Sinh viên | Giảng viên | Quản trị |
|---|---|---|---|
| Xem, tìm, tải, lưu, hỏi đáp | Có | Có | Có |
| Chat lớp, đẩy tài liệu của người khác | Có | Có | Có |
| Xóa tin nhắn của người khác | | Có | Có |
| Đăng, cập nhật tài liệu của mình | Chờ duyệt | Công khai ngay | Công khai ngay |
| Duyệt bài, thêm và sửa môn, sửa hoặc xóa mọi tài liệu, xem thống kê | | Có | Có |
| Đổi vai trò, xóa môn | | | Có |

## Cách tính xếp hạng
- Mỗi người đẩy được **một lượt** cho mỗi tài liệu, rút lại được, không tự đẩy tài liệu của mình.
- Tài liệu xếp theo số lượt đẩy trong 7 ngày, 30 ngày hoặc từ trước đến nay. Bằng lượt thì tài liệu được tải nhiều hơn đứng trước.
- Người đóng góp: mỗi tài liệu được công khai **10 điểm**, mỗi lượt đẩy nhận được **2 điểm**.
- Không ai thấy được ai đã đẩy tài liệu nào, chỉ thấy tổng số.

## Lưu ý khi vận hành
- **Chat lớp** là phòng chung cho mọi thành viên, giảng viên xóa được tin không phù hợp. Mỗi người gửi tối đa 10 tin trong 30 giây.
- **Email xác nhận:** dịch vụ gửi thư có sẵn của Supabase chỉ gửi cho thành viên dự án và khoảng 2 thư mỗi giờ. Để bạn cùng lớp đăng ký được, hãy tắt **Confirm email** (**Authentication**, **Sign In / Providers**, **Email**) hoặc nối SMTP riêng ở **Authentication**, **Emails**. Khi tắt, email người đăng ký chưa được kiểm chứng, nên hãy hỏi trực tiếp thầy cô trước khi duyệt quyền giảng viên. Chức năng quên mật khẩu chỉ chạy cho cả lớp khi có SMTP riêng.
- **Gói miễn phí** có giới hạn dung lượng và tạm dừng dự án khi khoảng 7 ngày ít người dùng (Supabase gửi email báo trước, mở lại được trong trang quản lý). Xem mức hiện hành tại https://supabase.com/pricing.
- **Sao lưu:** định kỳ tải bản sao tài liệu quan trọng. Xóa tài liệu trên web là xóa hẳn.
- **Dữ liệu ở máy chủ nước ngoài:** hãy hỏi giảng viên hướng dẫn hoặc nhà trường về yêu cầu bảo vệ dữ liệu cá nhân trước khi thu thập thông tin của sinh viên thật.

# NEVO — Sáng kiến hiệu suất cao

Cổng quản lý & xét duyệt sáng kiến nội bộ NEVO: gửi ý tưởng, chấm điểm nhiều vòng, Kho lưu trữ chung (nhận triển khai), bảng xếp hạng, phần thưởng, cảnh báo SLA.

## Công nghệ

- Next.js 15 (App Router) + TypeScript
- Tailwind CSS (giao diện Đỏ – Trắng NEVO)
- Firebase Authentication (Google `@yody.vn`) + Cloud Firestore (project `sangkien-nevo`)
- Firestore Security Rules phân quyền theo vai trò (`firestore.rules`)

## Cài đặt & chạy

```bash
npm install
```

Tạo file `.env.local` ở thư mục gốc với 6 biến sau (lấy giá trị từ Firebase Console hoặc `npx -y firebase-tools@latest apps:sdkconfig WEB <APP_ID>`):

```
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
```

```bash
npm run dev
```

Mở http://localhost:3000.

## Đăng nhập

Chỉ đăng nhập bằng **Google, tài khoản đuôi `@yody.vn`** (Firebase Authentication + Firestore Security Rules chặn mọi email khác).

- Quản trị viên mặc định (Ban Tổ Chức / ADMIN): `dungnt@yody.vn`.
- Người dùng mới đăng nhập lần đầu bắt buộc hoàn tất Popup **Cập nhật thông tin cá nhân** (Họ tên, Mã nhân viên, Phòng ban) trước khi vào hệ thống; sau này có thể sửa lại tại trang **Tài khoản của tôi** (`/account`) hoặc nút **Hồ sơ** trên thanh menu.
- Admin quản lý toàn bộ nhân sự và phân quyền Reviewer / Ban Tổ Chức tại **Quản lý tài khoản** (`/admin/accounts`).
- Admin quản lý danh mục phòng ban động, gán Trưởng bộ phận / Reviewer Vòng 1 tại **Quản lý phòng ban** (`/admin/departments`).

## Chạy online (Firebase Hosting)

Web đã deploy tại https://sangkiennevo.yody.ai (và https://sangkien-nevo.web.app — static export). Deploy lại:

```bash
npm run build && npx -y firebase-tools@latest deploy --only hosting
```

## Triển khai Security Rules

```bash
npx -y firebase-tools@latest deploy --only auth,firestore:rules
```

## Kiểm tra

```bash
npm run typecheck && npm run lint && npm run build
```

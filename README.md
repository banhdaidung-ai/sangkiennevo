# NEVO — Sáng kiến hiệu suất cao

Cổng quản lý & xét duyệt sáng kiến nội bộ NEVO: gửi ý tưởng, chấm điểm nhiều vòng, Kho lưu trữ chung (nhận triển khai), bảng xếp hạng, phần thưởng, cảnh báo SLA.

## Công nghệ

- Next.js 15 (App Router) + TypeScript
- Tailwind CSS (giao diện Đỏ – Trắng NEVO)
- Firebase Authentication (Email/Mật khẩu) + Cloud Firestore (project `sangkien-nevo`)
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

## 3 vai trò demo (đăng nhập nhanh ở trang `/login`)

| Vai trò | Tài khoản | Quyền |
| --- | --- | --- |
| Nhân viên | Nguyễn Tiến Dũng (NV0085) | Gửi sáng kiến, xin nhận triển khai, xem thưởng |
| Quản lý / Reviewer | Trần Minh Quân (NV0018) | Chấm điểm Vòng 1 & Vòng 2, xem cảnh báo SLA |
| Ban Tổ Chức (Admin) | Lê Hoàng Anh (NV0001) | Chọn người triển khai, chi trả thưởng, cấu hình SLA, nạp dữ liệu mẫu |

Lần đầu mở với Firestore trống: đăng nhập Admin → Dashboard → **Nạp dữ liệu mẫu NEVO**.

## Chạy online (Firebase Hosting)

Web đã deploy tại https://sangkien-nevo.web.app (static export). Deploy lại:

```bash
npm run build && npx -y firebase-tools@latest deploy --only hosting
```

## Triển khai Security Rules

```bash
npx -y firebase-tools@latest deploy --only firestore:rules
```

## Kiểm tra

```bash
npm run typecheck && npm run lint && npm run build
```

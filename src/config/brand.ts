export const BRAND = {
  name: "NEVO",
  fullName: "NEVO Sáng Kiến",
  tagline: "Sáng kiến hiệu suất cao",
  portalSubtitle: "Nền tảng đổi mới sáng tạo & cải tiến vận hành nội bộ NEVO",
  codePrefix: "NV",
  innovationPrefix: "SK26",
  emailDomain: "nevo.vn",
} as const;

export const NEVO_DEPARTMENTS = [
  "NEVO Performance Marketing",
  "NEVO Công nghệ & Sản phẩm",
  "NEVO Vận hành & Chuỗi cung ứng",
  "NEVO Kinh doanh Miền Bắc",
  "NEVO Kinh doanh Miền Nam",
  "NEVO Trải nghiệm Khách hàng (CX)",
  "NEVO Kiểm soát Rủi ro & Chất lượng",
  "NEVO Nhân sự & Văn hóa",
  "NEVO Tài chính Kế toán",
] as const;

export const DEMO_PROFILES = [
  {
    key: "employee",
    role: "EMPLOYEE" as const,
    displayName: "Nguyễn Tiến Dũng",
    employeeCode: "NV0085",
    department: "NEVO Công nghệ & Sản phẩm",
    email: "dung.nt@nevo.vn",
    roleLabel: "Nhân viên",
    description: "Gửi sáng kiến mới, theo dõi duyệt, nhận triển khai từ Kho lưu trữ",
  },
  {
    key: "reviewer",
    role: "REVIEWER" as const,
    displayName: "Trần Minh Quân",
    employeeCode: "NV0018",
    department: "NEVO Vận hành & Chuỗi cung ứng",
    email: "quan.tm@nevo.vn",
    roleLabel: "Quản lý / Reviewer",
    description: "Chấm điểm Vòng 1 & Vòng 2, theo dõi cảnh báo SLA của đội ngũ",
  },
  {
    key: "admin",
    role: "ADMIN" as const,
    displayName: "Lê Hoàng Anh",
    employeeCode: "NV0001",
    department: "NEVO Nhân sự & Văn hóa",
    email: "anh.lh@nevo.vn",
    roleLabel: "Ban Tổ Chức (Admin)",
    description: "Toàn quyền phê duyệt kế hoạch triển khai, chi trả thưởng & cấu hình SLA",
  },
] as const;

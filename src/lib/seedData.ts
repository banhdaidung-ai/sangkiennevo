import type {
  AppNotification,
  ClaimPlan,
  DepartmentRecord,
  Innovation,
  ReviewAssignment,
  RewardRecord,
  SlaSettings,
} from "@/types/innovation";

export const SEED_DEPARTMENTS: Array<
  Omit<DepartmentRecord, "createdAt" | "updatedAt">
> = [
  {
    id: "dept-mkt",
    code: "MKT",
    name: "NEVO Performance Marketing",
    description: "Quảng cáo hiệu suất, truyền thông thương hiệu và tăng trưởng số",
    managerName: "",
    managerEmail: "",
    isActive: true,
    order: 1,
  },
  {
    id: "dept-tech",
    code: "TECH",
    name: "NEVO Công nghệ & Sản phẩm",
    description: "Phát triển phần mềm, hạ tầng dữ liệu, AI và sản phẩm số nội bộ",
    managerName: "",
    managerEmail: "",
    isActive: true,
    order: 2,
  },
  {
    id: "dept-ops",
    code: "OPS",
    name: "NEVO Vận hành & Chuỗi cung ứng",
    description: "Kho vận, điều phối tồn kho, giao nhận và tối ưu chuỗi cung ứng",
    managerName: "",
    managerEmail: "",
    isActive: true,
    order: 3,
  },
  {
    id: "dept-sale-mb",
    code: "SALE-MB",
    name: "NEVO Kinh doanh Miền Bắc",
    description: "Hệ thống cửa hàng, showroom và phát triển kinh doanh khu vực Miền Bắc",
    managerName: "",
    managerEmail: "",
    isActive: true,
    order: 4,
  },
  {
    id: "dept-sale-mn",
    code: "SALE-MN",
    name: "NEVO Kinh doanh Miền Nam",
    description: "Hệ thống cửa hàng, showroom và phát triển kinh doanh khu vực Miền Nam",
    managerName: "",
    managerEmail: "",
    isActive: true,
    order: 5,
  },
  {
    id: "dept-cx",
    code: "CX",
    name: "NEVO Trải nghiệm Khách hàng (CX)",
    description: "Chăm sóc khách hàng đa kênh, đo lường hài lòng CSAT và hậu mãi",
    managerName: "",
    managerEmail: "",
    isActive: true,
    order: 6,
  },
  {
    id: "dept-qa",
    code: "QA",
    name: "NEVO Kiểm soát Rủi ro & Chất lượng",
    description: "Kiểm toán nội bộ, kiểm soát chất lượng sản phẩm và phòng ngừa thất thoát",
    managerName: "",
    managerEmail: "",
    isActive: true,
    order: 7,
  },
  {
    id: "dept-hr",
    code: "HR",
    name: "NEVO Nhân sự & Văn hóa",
    description: "Thu hút nhân tài, đào tạo phát triển, văn hóa doanh nghiệp và sáng kiến",
    managerName: "",
    managerEmail: "",
    isActive: true,
    order: 8,
  },
  {
    id: "dept-fin",
    code: "FIN",
    name: "NEVO Tài chính Kế toán",
    description: "Quản trị tài chính, kế toán, ngân sách và chi trả thưởng sáng kiến",
    managerName: "",
    managerEmail: "",
    isActive: true,
    order: 9,
  },
];

function daysAgoIso(days: number): string {
  const d = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  return d.toISOString();
}

export const DEFAULT_SLA_SETTINGS: SlaSettings = {
  round1Days: 7,
  deployDecisionDays: 3,
  progressReportDays: 30,
  updatedAt: daysAgoIso(5),
  updatedByName: "Lê Hoàng Anh",
};

export interface SeedStaffInfo {
  uid: string;
  employeeCode: string;
  displayName: string;
  email: string;
  department: string;
  role: "EMPLOYEE" | "REVIEWER" | "ADMIN";
}

export const SEED_STAFF: SeedStaffInfo[] = [
  {
    uid: "seed-emp-nv24002",
    employeeCode: "NV24002",
    displayName: "Nguyễn Thành Tuấn",
    email: "tuan.nt@nevo.vn",
    department: "NEVO Kinh doanh Miền Bắc",
    role: "EMPLOYEE",
  },
  {
    uid: "seed-emp-nv23651",
    employeeCode: "NV23651",
    displayName: "Hoàng Xuân Quý",
    email: "quy.hx@nevo.vn",
    department: "NEVO Kiểm soát Rủi ro & Chất lượng",
    role: "EMPLOYEE",
  },
  {
    uid: "seed-emp-nv15013",
    employeeCode: "NV15013",
    displayName: "Hồ Đức Trọng",
    email: "trong.hd@nevo.vn",
    department: "NEVO Performance Marketing",
    role: "EMPLOYEE",
  },
  {
    uid: "seed-emp-nv15104",
    employeeCode: "NV15104",
    displayName: "Nguyễn Thị Thùy Duyên",
    email: "duyen.ntt@nevo.vn",
    department: "NEVO Performance Marketing",
    role: "EMPLOYEE",
  },
  {
    uid: "seed-emp-nv05594",
    employeeCode: "NV05594",
    displayName: "Trần Thị Thu Uyên",
    email: "uyen.ttt@nevo.vn",
    department: "NEVO Kinh doanh Miền Nam",
    role: "EMPLOYEE",
  },
  {
    uid: "seed-emp-nv08821",
    employeeCode: "NV08821",
    displayName: "Nguyễn Lê Hồng Nhi",
    email: "nhi.nlh@nevo.vn",
    department: "NEVO Vận hành & Chuỗi cung ứng",
    role: "EMPLOYEE",
  },
  {
    uid: "seed-emp-nv10342",
    employeeCode: "NV10342",
    displayName: "Bùi Thị Thanh Thủy",
    email: "thuy.btt@nevo.vn",
    department: "NEVO Trải nghiệm Khách hàng (CX)",
    role: "EMPLOYEE",
  },
];

export function buildSeedDataset(params: {
  employeeUid: string;
  reviewerUid: string;
  adminUid: string;
}): {
  innovations: Array<Omit<Innovation, "id"> & { id: string }>;
  claimPlans: Array<Omit<ClaimPlan, "id"> & { id: string }>;
  assignments: Array<Omit<ReviewAssignment, "id"> & { id: string }>;
  rewards: Array<Omit<RewardRecord, "id"> & { id: string }>;
  notifications: Array<Omit<AppNotification, "id"> & { id: string }>;
  sla: SlaSettings;
} {
  const { employeeUid, reviewerUid } = params;

  const innovations: Array<Omit<Innovation, "id"> & { id: string }> = [
    {
      id: "sk-260245",
      code: "SK260245",
      title:
        "ỨNG DỤNG AI TEST MÀU HỢP DA (PERSONAL COLOR) — CÁ NHÂN HÓA GỢI Ý SẢN PHẨM NEVO",
      level: "L1",
      impactArea: "PRODUCTIVITY",
      testStatus: "TESTED_SMALL",
      usesAi: true,
      currentProblem:
        "Tại điểm bán, các kệ trưng bày chủ lực có 7–8 biến thể màu sắc khiến khách hàng phân vân lâu, phải thử nhiều lần làm tăng tải khu vực tư vấn và kéo dài thời gian chốt đơn.",
      proposedSolution:
        "Triển khai mô hình Kệ phân vùng sắc da & Trạm quét AI 5 giây qua mã QR tại showroom: khách quét QR để AI nhận diện undertone da và gợi ý ngay top 3 phối màu phù hợp nhất kèm tồn kho sẵn có.",
      expectedOutcome:
        "Rút ngắn 50% thời gian khách phân vân tại kệ, giảm tải 35% khu vực thử đồ và tăng tỷ lệ chuyển đổi mua ngay lần tư vấn đầu tiên thêm 14%.",
      resourcesNeeded:
        "Standee QR tại 20 showroom thí điểm, tích hợp API phân tích màu sắc vào web mobile nội bộ.",
      teamMembers: ["NV15104", "NV15013"],
      status: "KNOWLEDGE_BASE",
      authorUid: "seed-emp-nv15104",
      authorName: "Nguyễn Thị Thùy Duyên",
      authorCode: "NV15104",
      department: "NEVO Performance Marketing",
      averageScore: 9.0,
      reviewCount: 2,
      enteredCouncil: false,
      assignedImplementerUid: null,
      assignedImplementerName: null,
      assignedReviewerUid: reviewerUid,
      assignedReviewerName: "Trần Minh Quân",
      claimPlanCount: 1,
      stageEnteredAt: daysAgoIso(4),
      createdAt: daysAgoIso(18),
      updatedAt: daysAgoIso(4),
    },
    {
      id: "sk-260186",
      code: "SK260186",
      title:
        "NEVO SHARE STOCK — Cửa hàng tự kết nối, chủ động luân chuyển hàng tồn thông minh",
      level: "L2",
      impactArea: "PRODUCTIVITY",
      testStatus: "TESTED_WITH_RESULTS",
      usesAi: false,
      currentProblem:
        "Một số điểm bán tồn nhiều SKU bán chậm hoặc dư size, trong khi các điểm bán khác cùng khu vực lại cháy hàng nhưng chưa có kênh khớp lệnh nhanh theo thời gian thực.",
      proposedSolution:
        "Xây dựng bảng tin NEVO SHARE STOCK kết nối toàn bộ quản lý cửa hàng theo cụm vùng, tự động cảnh báo chênh lệch tồn kho và tạo phiếu luân chuyển 1 chạm trong ngày.",
      expectedOutcome:
        "Giảm 28% lượng hàng tồn cục bộ trên 60 ngày, rút ngắn thời gian điều chuyển liên chi nhánh từ 5 ngày xuống còn 24 giờ.",
      resourcesNeeded:
        "Đồng bộ tồn kho POS theo giờ, đào tạo quy trình xác nhận giao nhận 15 phút cho quản lý cửa hàng.",
      teamMembers: ["NV08821"],
      status: "KNOWLEDGE_BASE",
      authorUid: "seed-emp-nv08821",
      authorName: "Nguyễn Lê Hồng Nhi",
      authorCode: "NV08821",
      department: "NEVO Vận hành & Chuỗi cung ứng",
      averageScore: 8.6,
      reviewCount: 2,
      enteredCouncil: false,
      assignedImplementerUid: null,
      assignedImplementerName: null,
      assignedReviewerUid: reviewerUid,
      assignedReviewerName: "Trần Minh Quân",
      claimPlanCount: 0,
      stageEnteredAt: daysAgoIso(2),
      createdAt: daysAgoIso(22),
      updatedAt: daysAgoIso(2),
    },
    {
      id: "sk-260164",
      code: "SK260164",
      title: "Cải tiến trải nghiệm tìm kiếm & lọc kích cỡ thông minh trên nền tảng số NEVO",
      level: "L1",
      impactArea: "CX",
      testStatus: "TESTED_SMALL",
      usesAi: false,
      currentProblem:
        "Khách hàng mua sắm trên di động phải qua nhiều bước chọn bộ lọc để kiểm tra còn size tại cửa hàng gần nhất, dẫn đến tỷ lệ thoát trang cao ở bước xem sản phẩm.",
      proposedSolution:
        "Bổ sung thanh gợi ý kích cỡ theo chiều cao/cân nặng ngay dưới nút chọn size và hiển thị tức thì 3 showroom gần nhất đang có sẵn hàng theo định vị.",
      expectedOutcome:
        "Tăng 18% tỷ lệ thêm vào giỏ hàng trên thiết bị di động và giảm 22% tỷ lệ đổi trả hàng do chọn nhầm kích cỡ.",
      resourcesNeeded: "1 sprint Frontend + API tồn kho theo vị trí GPS.",
      teamMembers: ["NV10342", "NV0085"],
      status: "KNOWLEDGE_BASE",
      authorUid: "seed-emp-nv10342",
      authorName: "Bùi Thị Thanh Thủy",
      authorCode: "NV10342",
      department: "NEVO Trải nghiệm Khách hàng (CX)",
      averageScore: 8.4,
      reviewCount: 2,
      enteredCouncil: false,
      assignedImplementerUid: null,
      assignedImplementerName: null,
      assignedReviewerUid: reviewerUid,
      assignedReviewerName: "Trần Minh Quân",
      claimPlanCount: 0,
      stageEnteredAt: daysAgoIso(6),
      createdAt: daysAgoIso(25),
      updatedAt: daysAgoIso(6),
    },
    {
      id: "sk-260301",
      code: "SK260301",
      title: "Tự động hóa đối soát chi phí vận chuyển đa đối tác bằng AI OCR",
      level: "L3",
      impactArea: "COST_SAVING",
      testStatus: "TESTED_WITH_RESULTS",
      usesAi: true,
      currentProblem:
        "Bộ phận vận hành mất hơn 120 giờ/tháng để đối chiếu thủ công bảng kê cước phí của 4 đơn vị giao nhận, dễ bỏ sót phụ phí vượt trọng lượng sai quy định.",
      proposedSolution:
        "Áp dụng pipeline AI trích xuất hóa đơn vận đơn, tự động so khớp trọng lượng quy đổi với đơn ERP và xuất danh sách sai lệch cần khiếu nại tự động mỗi sáng thứ Hai.",
      expectedOutcome:
        "Tiết kiệm 1,2 tỷ đồng/năm chi phí thất thoát cước vận chuyển và giải phóng 85% thời gian đối soát thủ công.",
      resourcesNeeded: "Tích hợp webhook ERP và hạ tầng xử lý batch Cloud Run.",
      teamMembers: ["NV0085", "NV08821"],
      status: "APPROVED",
      authorUid: employeeUid,
      authorName: "Nguyễn Tiến Dũng",
      authorCode: "NV0085",
      department: "NEVO Công nghệ & Sản phẩm",
      averageScore: 9.4,
      reviewCount: 2,
      enteredCouncil: true,
      assignedImplementerUid: employeeUid,
      assignedImplementerName: "Nguyễn Tiến Dũng",
      assignedReviewerUid: reviewerUid,
      assignedReviewerName: "Trần Minh Quân",
      claimPlanCount: 0,
      stageEnteredAt: daysAgoIso(2),
      createdAt: daysAgoIso(20),
      updatedAt: daysAgoIso(2),
    },
    {
      id: "sk-260312",
      code: "SK260312",
      title: "Trợ lý AI tóm tắt phản hồi CSKH đa kênh và phân loại lỗi sản phẩm tức thì",
      level: "L2",
      impactArea: "CX",
      testStatus: "TESTED_SMALL",
      usesAi: true,
      currentProblem:
        "Phản hồi từ Zalo OA, Facebook, Hotline và Shopee đang nằm rời rạc khiến phòng Sản phẩm phải đợi cuối tháng mới phát hiện các lỗi lô hàng lặp lại.",
      proposedSolution:
        "Xây dựng bộ tổng hợp tự động phân loại cảm xúc và nhóm nguyên nhân gốc theo mã SKU hàng ngày, gửi cảnh báo đỏ khi một sản phẩm vượt ngưỡng 5 phản hồi lỗi/tuần.",
      expectedOutcome:
        "Phát hiện lỗi lô sản xuất sớm hơn 20 ngày, tăng điểm hài lòng CSAT toàn hệ thống thêm 6.5 điểm.",
      resourcesNeeded: "Kết nối API ticket CSKH và tài khoản LLM nội bộ.",
      teamMembers: ["NV0085", "NV10342"],
      status: "ROUND_1",
      authorUid: employeeUid,
      authorName: "Nguyễn Tiến Dũng",
      authorCode: "NV0085",
      department: "NEVO Công nghệ & Sản phẩm",
      averageScore: null,
      reviewCount: 0,
      enteredCouncil: false,
      assignedImplementerUid: null,
      assignedImplementerName: null,
      assignedReviewerUid: reviewerUid,
      assignedReviewerName: "Trần Minh Quân",
      claimPlanCount: 0,
      stageEnteredAt: daysAgoIso(9), // Overdue > 7 days for SLA demo!
      createdAt: daysAgoIso(10),
      updatedAt: daysAgoIso(9),
    },
    {
      id: "sk-260319",
      code: "SK260319",
      title: "Chuẩn hóa checklist bàn giao ca thông minh trên ứng dụng nội bộ cửa hàng",
      level: "L1",
      impactArea: "PRODUCTIVITY",
      testStatus: "NOT_TESTED",
      usesAi: false,
      currentProblem:
        "Bàn giao ca giữa ca sáng và ca chiều hiện đang ghi tay trên sổ giấy hoặc nhắn rời rạc trong nhóm chat, dễ quên đầu việc trưng bày và kiểm quỹ.",
      proposedSolution:
        "Thiết kế biểu mẫu bàn giao ca 60 giây trên mobile với 8 đầu mục bắt buộc, chụp ảnh xác nhận quầy kệ và tự lưu nhật ký cho quản lý khu vực.",
      expectedOutcome:
        "Giảm 90% sai sót bàn giao ca và tiết kiệm 15 phút/cửa hàng/ngày trên toàn mạng lưới.",
      resourcesNeeded: "Không phát sinh chi phí hạ tầng, sử dụng app nội bộ sẵn có.",
      teamMembers: ["NV0085"],
      status: "DRAFT",
      authorUid: employeeUid,
      authorName: "Nguyễn Tiến Dũng",
      authorCode: "NV0085",
      department: "NEVO Công nghệ & Sản phẩm",
      averageScore: null,
      reviewCount: 0,
      enteredCouncil: false,
      assignedImplementerUid: null,
      assignedImplementerName: null,
      assignedReviewerUid: null,
      assignedReviewerName: null,
      claimPlanCount: 0,
      stageEnteredAt: daysAgoIso(1),
      createdAt: daysAgoIso(1),
      updatedAt: daysAgoIso(1),
    },
    {
      id: "sk-260205",
      code: "SK260205",
      title: "Bộ chỉ số dự báo nhu cầu nhập hàng theo thời tiết vùng miền",
      level: "L3",
      impactArea: "COST_SAVING",
      testStatus: "TESTED_WITH_RESULTS",
      usesAi: true,
      currentProblem:
        "Các đợt không khí lạnh hoặc mưa kéo dài làm thay đổi đột biến nhu cầu áo khoác theo từng tỉnh, dẫn đến thiếu hàng cục bộ hoặc tồn kho lệch mùa.",
      proposedSolution:
        "Kết hợp API dự báo thời tiết 14 ngày với lịch sử bán hàng 3 năm để đề xuất hệ số điều chỉnh phân bổ hàng tự động cho từng cụm cửa hàng.",
      expectedOutcome:
        "Tăng doanh thu mùa cao điểm thêm 9.2% và giảm 18% tỷ lệ hàng giảm giá xả tồn cuối vụ.",
      resourcesNeeded: "Dữ liệu bán hàng lịch sử + 2 tuần dựng mô hình dự báo.",
      teamMembers: ["NV24002", "NV15013"],
      status: "COMPLETED",
      authorUid: "seed-emp-nv24002",
      authorName: "Nguyễn Thành Tuấn",
      authorCode: "NV24002",
      department: "NEVO Kinh doanh Miền Bắc",
      averageScore: 9.8,
      reviewCount: 3,
      enteredCouncil: true,
      assignedImplementerUid: "seed-emp-nv24002",
      assignedImplementerName: "Nguyễn Thành Tuấn",
      assignedReviewerUid: reviewerUid,
      assignedReviewerName: "Trần Minh Quân",
      claimPlanCount: 0,
      stageEnteredAt: daysAgoIso(3),
      createdAt: daysAgoIso(45),
      updatedAt: daysAgoIso(3),
    },
    {
      id: "sk-260211",
      code: "SK260211",
      title: "Quy trình kiểm soát thất thoát 3 lớp bằng mã QR niêm phong thùng hàng",
      level: "L2",
      impactArea: "COST_SAVING",
      testStatus: "TESTED_WITH_RESULTS",
      usesAi: false,
      currentProblem:
        "Khó truy vết chính xác khâu phát sinh chênh lệch số lượng giữa kho tổng, đơn vị vận tải và cửa hàng nhận hàng.",
      proposedSolution:
        "Áp dụng tem QR niêm phong định danh theo thùng hàng; mỗi khâu quét 1 chạm kèm ảnh chụp trạng thái niêm phong để xác thực trách nhiệm minh bạch.",
      expectedOutcome:
        "Giảm 65% tỷ lệ thất thoát hàng hóa trong vận chuyển và rút ngắn 70% thời gian xử lý biên bản chênh lệch.",
      resourcesNeeded: "Máy in tem nhiệt có sẵn + module quét QR trên app kho.",
      teamMembers: ["NV23651"],
      status: "IN_PROGRESS",
      authorUid: "seed-emp-nv23651",
      authorName: "Hoàng Xuân Quý",
      authorCode: "NV23651",
      department: "NEVO Kiểm soát Rủi ro & Chất lượng",
      averageScore: 9.5,
      reviewCount: 2,
      enteredCouncil: true,
      assignedImplementerUid: "seed-emp-nv23651",
      assignedImplementerName: "Hoàng Xuân Quý",
      assignedReviewerUid: reviewerUid,
      assignedReviewerName: "Trần Minh Quân",
      claimPlanCount: 0,
      stageEnteredAt: daysAgoIso(35), // Overdue > 30 days progress report for SLA demo!
      createdAt: daysAgoIso(50),
      updatedAt: daysAgoIso(35),
    },
    {
      id: "sk-260228",
      code: "SK260228",
      title: "Tối ưu ngân sách quảng cáo Performance theo biên lợi nhuận thực từng SKU",
      level: "L2",
      impactArea: "PRODUCTIVITY",
      testStatus: "TESTED_WITH_RESULTS",
      usesAi: true,
      currentProblem:
        "Chiến dịch quảng cáo hiện tối ưu theo ROAS doanh thu thuần, đôi khi đẩy mạnh sản phẩm tồn ít hoặc biên lợi nhuận thấp.",
      proposedSolution:
        "Tự động đồng bộ dữ liệu biên lợi nhuận và độ phủ size vào feed quảng cáo để thuật toán phân bổ ngân sách ưu tiên các SKU có lợi nhuận đóng góp cao nhất.",
      expectedOutcome:
        "Tăng 16% lợi nhuận ròng trên cùng mức ngân sách marketing hàng quý.",
      resourcesNeeded: "Kết nối data feed ERP sang Google & Meta Ads.",
      teamMembers: ["NV15013", "NV15104"],
      status: "ROUND_2",
      authorUid: "seed-emp-nv15013",
      authorName: "Hồ Đức Trọng",
      authorCode: "NV15013",
      department: "NEVO Performance Marketing",
      averageScore: 8.8,
      reviewCount: 1,
      enteredCouncil: true,
      assignedImplementerUid: null,
      assignedImplementerName: null,
      assignedReviewerUid: reviewerUid,
      assignedReviewerName: "Trần Minh Quân",
      claimPlanCount: 0,
      stageEnteredAt: daysAgoIso(4),
      createdAt: daysAgoIso(16),
      updatedAt: daysAgoIso(4),
    },
    {
      id: "sk-260233",
      code: "SK260233",
      title: "Mini-game tích điểm giới thiệu bạn bè tại quầy thu ngân NEVO",
      level: "L1",
      impactArea: "CX",
      testStatus: "TESTED_SMALL",
      usesAi: false,
      currentProblem:
        "Chương trình thành viên mới có tỷ lệ đăng ký qua lời giới thiệu còn thấp do quy trình nhập mã phức tạp tại quầy.",
      proposedSolution:
        "In mã QR cá nhân hóa trên hóa đơn điện tử để khách chia sẻ ngay qua Zalo; cả hai nhận voucher ưu đãi tự động sau đơn đầu tiên.",
      expectedOutcome:
        "Tăng thêm 4.000 khách hàng mới mỗi tháng với chi phí CAC thấp hơn 45% so với quảng cáo trả phí.",
      resourcesNeeded: "Cập nhật mẫu hóa đơn điện tử và kịch bản Zalo ZNS.",
      teamMembers: ["NV05594"],
      status: "GOOD_JOB",
      authorUid: "seed-emp-nv05594",
      authorName: "Trần Thị Thu Uyên",
      authorCode: "NV05594",
      department: "NEVO Kinh doanh Miền Nam",
      averageScore: 8.9,
      reviewCount: 2,
      enteredCouncil: false,
      assignedImplementerUid: null,
      assignedImplementerName: null,
      assignedReviewerUid: reviewerUid,
      assignedReviewerName: "Trần Minh Quân",
      claimPlanCount: 0,
      stageEnteredAt: daysAgoIso(5), // Overdue > 3 days deploy decision for SLA demo!
      createdAt: daysAgoIso(19),
      updatedAt: daysAgoIso(5),
    },
  ];

  const claimPlans: Array<Omit<ClaimPlan, "id"> & { id: string }> = [
    {
      id: "cp-260245-1",
      innovationId: "sk-260245",
      innovationCode: "SK260245",
      innovationTitle:
        "ỨNG DỤNG AI TEST MÀU HỢP DA (PERSONAL COLOR) — CÁ NHÂN HÓA GỢI Ý SẢN PHẨM NEVO",
      proposerUid: "seed-emp-nv05594",
      proposerName: "Trần Thị Thu Uyên",
      proposerCode: "NV05594",
      proposerDepartment: "NEVO Kinh doanh Miền Nam",
      planText:
        "Triển khai thí điểm trong 30 ngày tại 5 cửa hàng trọng điểm Khu vực Miền Nam: tuần 1 lắp đặt standee QR & đào tạo 25 tư vấn viên; tuần 2–3 đo lường tỷ lệ quét mã và thời gian thử đồ trung bình; tuần 4 tổng kết KPI tăng tỷ lệ chốt đơn cam kết tối thiểu +12%.",
      status: "PENDING",
      createdAt: daysAgoIso(2),
      decidedAt: null,
    },
  ];

  const assignments: Array<Omit<ReviewAssignment, "id"> & { id: string }> = [
    {
      id: "ra-sk260312-r1",
      innovationId: "sk-260312",
      innovationCode: "SK260312",
      innovationTitle:
        "Trợ lý AI tóm tắt phản hồi CSKH đa kênh và phân loại lỗi sản phẩm tức thì",
      innovationLevel: "L2",
      innovationDepartment: "NEVO Công nghệ & Sản phẩm",
      authorName: "Nguyễn Tiến Dũng",
      reviewerUid,
      reviewerName: "Trần Minh Quân",
      round: "ROUND_1",
      status: "PENDING",
      scores: null,
      totalScore: null,
      decision: null,
      comment: "",
      assignedAt: daysAgoIso(9),
      completedAt: null,
    },
    {
      id: "ra-sk260228-r2",
      innovationId: "sk-260228",
      innovationCode: "SK260228",
      innovationTitle:
        "Tối ưu ngân sách quảng cáo Performance theo biên lợi nhuận thực từng SKU",
      innovationLevel: "L2",
      innovationDepartment: "NEVO Performance Marketing",
      authorName: "Hồ Đức Trọng",
      reviewerUid,
      reviewerName: "Trần Minh Quân",
      round: "ROUND_2",
      status: "IN_PROGRESS",
      scores: null,
      totalScore: null,
      decision: null,
      comment: "",
      assignedAt: daysAgoIso(3),
      completedAt: null,
    },
    {
      id: "ra-sk260301-def",
      innovationId: "sk-260301",
      innovationCode: "SK260301",
      innovationTitle:
        "Tự động hóa đối soát chi phí vận chuyển đa đối tác bằng AI OCR",
      innovationLevel: "L3",
      innovationDepartment: "NEVO Công nghệ & Sản phẩm",
      authorName: "Nguyễn Tiến Dũng",
      reviewerUid,
      reviewerName: "Trần Minh Quân",
      round: "DEFENSE",
      status: "COMPLETED",
      scores: {
        novelty: 9.5,
        feasibility: 9.0,
        impact: 9.8,
        scalability: 9.3,
      },
      totalScore: 9.4,
      decision: "APPROVE",
      comment:
        "Giải pháp AI OCR giải quyết đúng điểm nghẽn chi phí lớn nhất của khâu vận chuyển, kết quả thử nghiệm rõ ràng, đề xuất phê duyệt triển khai toàn công ty.",
      assignedAt: daysAgoIso(12),
      completedAt: daysAgoIso(2),
    },
    {
      id: "ra-sk260245-r1",
      innovationId: "sk-260245",
      innovationCode: "SK260245",
      innovationTitle:
        "ỨNG DỤNG AI TEST MÀU HỢP DA (PERSONAL COLOR) — CÁ NHÂN HÓA GỢI Ý SẢN PHẨM NEVO",
      innovationLevel: "L1",
      innovationDepartment: "NEVO Performance Marketing",
      authorName: "Nguyễn Thị Thùy Duyên",
      reviewerUid,
      reviewerName: "Trần Minh Quân",
      round: "ROUND_1",
      status: "COMPLETED",
      scores: {
        novelty: 9.2,
        feasibility: 8.8,
        impact: 9.0,
        scalability: 9.0,
      },
      totalScore: 9.0,
      decision: "KNOWLEDGE_BASE",
      comment:
        "Ý tưởng AI rất sáng tạo và dễ nhân rộng tại điểm bán, chuyển Kho lưu trữ chung để các khu vực kinh doanh đăng ký triển khai.",
      assignedAt: daysAgoIso(14),
      completedAt: daysAgoIso(4),
    },
  ];

  const rewards: Array<Omit<RewardRecord, "id"> & { id: string }> = [
    {
      id: "rw-sk260301",
      userUid: employeeUid,
      userName: "Nguyễn Tiến Dũng",
      userCode: "NV0085",
      innovationId: "sk-260301",
      innovationCode: "SK260301",
      innovationTitle:
        "Tự động hóa đối soát chi phí vận chuyển đa đối tác bằng AI OCR",
      level: "L3",
      amount: 8000000,
      reason: "Sáng kiến L3 ứng dụng AI được Hội đồng phê duyệt triển khai",
      status: "PENDING",
      awardedAt: daysAgoIso(2),
      paidAt: null,
    },
    {
      id: "rw-sk260205",
      userUid: "seed-emp-nv24002",
      userName: "Nguyễn Thành Tuấn",
      userCode: "NV24002",
      innovationId: "sk-260205",
      innovationCode: "SK260205",
      innovationTitle: "Bộ chỉ số dự báo nhu cầu nhập hàng theo thời tiết vùng miền",
      level: "L3",
      amount: 8000000,
      reason: "Hoàn thành triển khai sáng kiến L3 vượt chỉ tiêu doanh thu",
      status: "PAID",
      awardedAt: daysAgoIso(15),
      paidAt: daysAgoIso(5),
    },
    {
      id: "rw-sk260211",
      userUid: "seed-emp-nv23651",
      userName: "Hoàng Xuân Quý",
      userCode: "NV23651",
      innovationId: "sk-260211",
      innovationCode: "SK260211",
      innovationTitle:
        "Quy trình kiểm soát thất thoát 3 lớp bằng mã QR niêm phong thùng hàng",
      level: "L2",
      amount: 3000000,
      reason: "Sáng kiến L2 được phê duyệt triển khai toàn hệ thống kho",
      status: "PAID",
      awardedAt: daysAgoIso(32),
      paidAt: daysAgoIso(20),
    },
  ];

  const notifications: Array<Omit<AppNotification, "id"> & { id: string }> = [
    {
      id: "nt-1",
      userUid: employeeUid,
      title: "Sáng kiến SK260301 đã được Hội đồng phê duyệt!",
      message:
        "Chúc mừng! Sáng kiến 'Tự động hóa đối soát chi phí vận chuyển đa đối tác bằng AI OCR' đạt điểm TB 9.4/10 và được duyệt thưởng 8.000.000 ₫.",
      type: "REWARD",
      link: "/rewards",
      isRead: false,
      createdAt: daysAgoIso(2),
    },
    {
      id: "nt-2",
      userUid: employeeUid,
      title: "Sáng kiến SK260312 đang chờ chấm Vòng 1",
      message:
        "Hệ thống đã phân công reviewer Trần Minh Quân thẩm định sáng kiến cấp phòng ban của bạn.",
      type: "INNOVATION",
      link: "/innovations/detail?id=sk-260312",
      isRead: false,
      createdAt: daysAgoIso(4),
    },
    {
      id: "nt-3",
      userUid: reviewerUid,
      title: "Bạn có 2 phiếu chấm cần hoàn thành",
      message:
        "SK260312 (Vòng 1 — quá mốc SLA 7 ngày) và SK260228 (Vòng 2) đang chờ bạn chấm điểm.",
      type: "REVIEW",
      link: "/review/queue",
      isRead: false,
      createdAt: daysAgoIso(1),
    },
    {
      id: "nt-4",
      userUid: params.adminUid,
      title: "Có 1 kế hoạch triển khai mới chờ Ban tổ chức chọn",
      message:
        "Trần Thị Thu Uyên (NV05594) vừa nộp kế hoạch nhận triển khai sáng kiến SK260245 tại Kho lưu trữ chung.",
      type: "CLAIM",
      link: "/review/queue",
      isRead: false,
      createdAt: daysAgoIso(2),
    },
  ];

  return {
    innovations,
    claimPlans,
    assignments,
    rewards,
    notifications,
    sla: DEFAULT_SLA_SETTINGS,
  };
}

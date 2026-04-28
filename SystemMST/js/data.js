// ============================================================
//  DATA STORE
// ============================================================
let DB = {
    accounts: [
        {id:1, name:'Nguyễn Văn An', email:'an.nguyen@example.com', role:'Admin', pkg:'Gói 5 mẫu', status:'Hoạt động', lastLogin:'2024-01-26 10:30', loginCount:245, createdAt:'2024-01-01'},
        {id:2, name:'Trần Thị Bình', email:'binh.tt@example.com', role:'User', pkg:'Free', status:'Hoạt động', lastLogin:'2024-01-25 15:20', loginCount:12, createdAt:'2024-01-10'},
        {id:3, name:'Lê Minh Trang', email:'trang.lm@example.com', role:'User', pkg:'Gói Doanh nghiệp', status:'Hoạt động', lastLogin:'2024-01-20 09:00', loginCount:88, createdAt:'2023-12-05'},
        {id:4, name:'Phạm Đức Hùng', email:'hung.pd@example.com', role:'Admin', pkg:'Gói 5 mẫu', status:'Bị khóa', lastLogin:'2024-01-10 14:00', loginCount:32, createdAt:'2023-11-15'},
        {id:5, name:'Đặng Thị Linh', email:'linh.dt@example.com', role:'User', pkg:'Free', status:'Hoạt động', lastLogin:'2024-01-24 11:11', loginCount:5, createdAt:'2024-01-22'},
    ],
    articles: [
        {id:1, title:'Quy trình đăng ký MST mới 2024', category:'Đăng ký', author:'Ban biên tập', date:'20/06/2024', views:4200, status:'Hoạt động', summary:'Hướng dẫn chi tiết quy trình', content:'Nội dung bài viết...'},
        {id:2, title:'Hướng dẫn đăng ký DN liên tỉnh', category:'Thuế', author:'Ban biên tập', date:'20/06/2024', views:4200, status:'Bản nháp', summary:'Hướng dẫn đăng ký doanh nghiệp', content:'Nội dung chi tiết...'},
        {id:3, title:'Cách tra cứu thông tin doanh nghiệp', category:'Hướng dẫn', author:'Ban biên tập', date:'15/06/2024', views:3100, status:'Hoạt động', summary:'Tra cứu nhanh thông tin', content:'Nội dung...'},
    ],
    contracts: [
        {id:1, name:'HD Mua bán thiết bị điện tử', template:'Mẫu bán hàng hóa', creator:'Lê Minh Trang', date:'21/03/2025'},
        {id:2, name:'HD Dịch vụ Marketing', template:'Hợp đồng dịch vụ', creator:'Lê Minh Trang', date:'21/03/2025'},
        {id:3, name:'HD Thuê văn phòng 2025', template:'Hợp đồng dịch vụ', creator:'Nguyễn Văn An', date:'20/03/2025'},
    ],
    templates: [
        {id:1, name:'Hợp đồng mua bán hàng hóa', cat:'Mua bán', size:'40 KB', access:'Tất cả người dùng'},
        {id:2, name:'Hợp đồng dịch vụ chuẩn', cat:'Dịch vụ', size:'35 KB', access:'Tất cả người dùng'},
    ],
    taxHistory: [
        {mst:'0123456789', company:'Địa chỉ không chính xác', user:'Nguyễn Văn An', source:'API 2', date:'21/03', result:'Tìm thấy'},
        {mst:'0987654321', company:'Người đại diện đã thay đổi', user:'Trần Thị Bình', source:'API 1', date:'20/03', result:'Tìm thấy'},
        {mst:'0312345678', company:'Công ty đã giải thể', user:'Ẩn danh', source:'API 3', date:'19/03', result:'Không tìm thấy'},
        {mst:'0444555666', company:'CÔNG TY TNHH ABC', user:'Lê Minh Trang', source:'API 2', date:'18/03', result:'Tìm thấy'},
        {mst:'0777888999', company:'CÔNG TY CP XYZ', user:'Ẩn danh', source:'API 1', date:'17/03', result:'Tìm thấy'},
    ],
    reports: [
        {id:1, mst:'0123456789', reason:'Địa chỉ không chính xác', reporter:'Nguyễn Văn An', source:'API 2', date:'21/03', status:'Chờ duyệt'},
        {id:2, mst:'0312345678', reason:'Công ty đã giải thể', reporter:'Ẩn danh', source:'API 3', date:'19/03', status:'Đang xem xét'},
        {id:3, mst:'0987654321', reason:'Tên doanh nghiệp sai', reporter:'Trần Thị Bình', source:'API 1', date:'18/03', status:'Đã giải quyết'},
    ],
    voteHistory: [
        {mst:'0123456789', source:'API 2', type:'Tin cậy', score:'+19', user:'Nguyễn Văn An', date:'19/02'},
        {mst:'0123456789', source:'API 3', type:'Không tin cậy', score:'-19', user:'Trần Bình', date:'19/02'},
        {mst:'0987654321', source:'API 1', type:'Tin cậy', score:'+15', user:'Lê Trang', date:'18/02'},
    ],
    packages: [
        {id:1, name:'Gói miễn phí', price:'0', slots:3, limit:'20 tra/ngày', customers:1052, status:'Hoạt động', color:'green', revenue:0, desc:'Gói cơ bản cho người mới'},
        {id:2, name:'Gói 5 mẫu thêm', price:'199000', slots:6, limit:'Không giới hạn', customers:182, status:'Hoạt động', color:'purple', revenue:36218000, desc:'Gói nâng cao thêm 5 mẫu hợp đồng'},
        {id:3, name:'Gói Doanh nghiệp', price:'Liên hệ', slots:50, limit:'Không giới hạn', customers:14, status:'Hoạt động', color:'orange', revenue:9800000, desc:'Gói toàn diện cho doanh nghiệp'},
    ],
    payments: [
        {id:'PAY-001', user:'Nguyễn Văn An', pkg:'Gói 5 mẫu', amount:'199.000đ', method:'MOMO', date:'20/02/2021'},
        {id:'PAY-004', user:'Đặng Thị Linh', pkg:'Gói 5 mẫu', amount:'199.000đ', method:'Chuyển khoản', date:'20/02/2021'},
        {id:'PAY-005', user:'Nguyễn Văn An', pkg:'Gói Doanh nghiệp', amount:'2.500.000đ', method:'MOMO', date:'20/02/2021'},
        {id:'PAY-006', user:'Lê Minh Trang', pkg:'Gói 5 mẫu', amount:'199.000đ', method:'Chuyển khoản', date:'19/02/2021'},
        {id:'PAY-007', user:'Phạm Đức Hùng', pkg:'Gói Doanh nghiệp', amount:'2.500.000đ', method:'MOMO', date:'18/02/2021'},
    ],
    nextId: { accounts:6, articles:4, contracts:4, templates:3, reports:4, packages:4 }
};

let currentFilters = { accounts:'all', articles:'all', reports:'all', taxFilter:'all' };

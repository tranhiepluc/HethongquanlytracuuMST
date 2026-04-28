// Scroll header shadow
    window.addEventListener('scroll', () => {
        document.getElementById('main-header').classList.toggle('scrolled', window.scrollY > 10);
    });

    // Search input focus effect
    const searchWrapper = document.getElementById('search-wrapper');
    const mstInput = document.getElementById('mst-input');
    if(searchWrapper && mstInput) {
        mstInput.addEventListener('focus', () => { searchWrapper.style.borderColor = '#0d9488'; searchWrapper.style.boxShadow = '0 0 0 4px rgba(13,148,136,0.10)'; searchWrapper.style.background = 'white'; });
        mstInput.addEventListener('blur', () => { searchWrapper.style.borderColor = '#e2e8f0'; searchWrapper.style.boxShadow = ''; searchWrapper.style.background = '#f8fafc'; });
    }

    // Views
    const homeView = document.getElementById('home-view');
    const blogView = document.getElementById('blog-view');
    const accountView = document.getElementById('account-view');
    const contractView = document.getElementById('contract-view');
    const navTraCuu = document.getElementById('nav-tracuu');
    const navBaiViet = document.getElementById('nav-baiviet');
    const navTaiKhoan = document.getElementById('nav-taikhoan');
    const navHopDong = document.getElementById('nav-hopdong');

    function switchTab(tab) {
        window.scrollTo(0,0);
        [homeView,blogView,accountView,contractView].forEach(v=>v.classList.add('hidden'));
        [navTraCuu,navBaiViet,navTaiKhoan,navHopDong].forEach(n=>{ n.className='nav-link'; });
        if(tab==='home'){ homeView.classList.remove('hidden'); navTraCuu.className='nav-link active'; }
        else if(tab==='blog'){ blogView.classList.remove('hidden'); navBaiViet.className='nav-link active'; }
        else if(tab==='account'){ accountView.classList.remove('hidden'); navTaiKhoan.className='nav-link active-pill'; }
        else if(tab==='contract'){ contractView.classList.remove('hidden'); navHopDong.className='nav-link active-pill'; }
    }

    const databaseDemo = {
        "0123456789":{ ten:"CÔNG TY TNHH CÔNG NGHỆ ABC", diachi:"123 Đường Nguyễn Huệ, Quận 1, TP.HCM", trangthai:"Đang hoạt động", daidien:"Nguyễn Văn A" },
        "0987654321":{ ten:"TẬP ĐOÀN ĐẦU TƯ XYZ", diachi:"456 Lê Lợi, Quận Hải Châu, TP Đà Nẵng", trangthai:"Đang hoạt động", daidien:"Trần Thị B" },
        "0312345678":{ ten:"CÔNG TY CỔ PHẦN DỊCH VỤ HCM", diachi:"789 Điện Biên Phủ, Quận Bình Thạnh, TP.HCM", trangthai:"Tạm ngừng kinh doanh", daidien:"Lê Văn C" },
        "0401726504":{ ten:"CÔNG TY TNHH THƯƠNG MẠI DỊCH VỤ ĐÀ NẴNG", diachi:"15 Lê Duẩn, Hải Châu, Đà Nẵng", trangthai:"Đang hoạt động", daidien:"Phạm Văn D" }
    };

    const btnTraCuu = document.getElementById('btn-tracuu');
    const inputMst = document.getElementById('mst-input');
    const homeContent = document.getElementById('home-content');
    const heroSection = document.getElementById('hero-section');
    const resultContent = document.getElementById('result-content');
    const resultTitleText = document.getElementById('result-title-text');
    const toastEl = document.getElementById('toast-success');
    const searchIcon = document.getElementById('search-icon');
    const searchText = document.getElementById('search-text');

    document.querySelectorAll('.mst-sample').forEach(card => {
        card.addEventListener('click', function() {
            inputMst.value = this.getAttribute('data-mst');
            thucHienTraCuu();
        });
    });

    btnTraCuu.addEventListener('click', function() {
        if(!inputMst.value.trim()){ alert('Vui lòng nhập mã số thuế!'); inputMst.focus(); return; }
        thucHienTraCuu();
    });

    inputMst.addEventListener('keypress', e => { if(e.key==='Enter') btnTraCuu.click(); });

    function hienThiTrangThai(elementId, text) {
        const el = document.getElementById(elementId);
        if (!el) return;
        if (text && (text.includes('hoạt động') || text.includes('Hoạt động'))) {
            el.innerHTML = `<span class="status-active">${text}</span>`;
        } else {
            el.innerHTML = `<span class="status-inactive">${text || 'Không xác định'}</span>`;
        }
    }

    function hienThiLoiAPI(prefix, msg) {
        document.getElementById(prefix + '-mst').innerText = '---';
        document.getElementById(prefix + '-ten').innerText = msg || 'Lỗi kết nối';
        document.getElementById(prefix + '-diachi').innerText = '---';
        const extra1 = document.getElementById(prefix + '-daidien') || document.getElementById(prefix + '-coquanthue');
        if (extra1) extra1.innerText = '---';
        const extra2 = document.getElementById(prefix + '-tinhtrang');
        if (extra2) extra2.innerText = '---';
        hienThiTrangThai(prefix + '-trangthai', 'Lỗi kết nối');
        document.querySelector('.' + prefix + '-status').innerHTML = '<i class="fa-solid fa-xmark" style="color:#ef4444"></i> Lỗi';
    }

    function thucHienTraCuu() {
        const mst = inputMst.value.trim();
        searchIcon.className = "fa-solid fa-spinner fa-spin text-sm";
        searchText.innerText = "Đang tìm...";
        btnTraCuu.disabled = true;

        // Show result area
        resultTitleText.innerText = `Kết quả tra cứu: ${mst}`;
        heroSection.classList.add('hidden');
        homeContent.classList.add('hidden');
        resultContent.classList.remove('hidden');
        setTimeout(() => resultContent.style.opacity = '1', 50);

        // Reset loading states
        ['api1', 'api2', 'api3'].forEach(prefix => {
            document.querySelector('.' + prefix + '-status').innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Đang tải...';
        });

        let completed = 0;
        function checkDone() {
            completed++;
            if (completed >= 3) {
                searchIcon.className = "fa-solid fa-magnifying-glass text-sm";
                searchText.innerText = "Tra cứu";
                btnTraCuu.disabled = false;
                hienThiToast();
            }
        }

        // === API 1: VietQR ===
        fetch(`https://api.vietqr.io/v2/business/${mst}`)
            .then(r => r.json())
            .then(result => {
                if (result.code === '00' && result.data) {
                    document.getElementById('api1-mst').innerText = result.data.id || mst;
                    document.getElementById('api1-ten').innerText = result.data.name || 'Không có dữ liệu';
                    document.getElementById('api1-diachi').innerText = result.data.address || 'Không có dữ liệu';
                    document.getElementById('api1-daidien').innerText = result.data.director || 'Không có dữ liệu';
                    hienThiTrangThai('api1-trangthai', result.data.status || 'Không xác định');
                    document.querySelector('.api1-status').innerHTML = '<i class="fa-regular fa-circle-check" style="color:#10b981"></i> Thành công';
                } else {
                    hienThiLoiAPI('api1', 'Không tìm thấy dữ liệu');
                }
            })
            .catch(() => hienThiLoiAPI('api1', 'Lỗi kết nối'))
            .finally(checkDone);

        // === API 2: XInvoice ===
        fetch(`https://api.xinvoice.vn/gdt-api/tax-payer/${mst}`)
            .then(r => r.json())
            .then(result => {
                if (result.taxID || result.name) {
                    document.getElementById('api2-mst').innerText = result.taxID || mst;
                    document.getElementById('api2-ten').innerText = result.name || 'Không có dữ liệu';
                    document.getElementById('api2-diachi').innerText = result.address || 'Không có dữ liệu';
                    document.getElementById('api2-coquanthue').innerText = result.taxDepartment || 'Không có dữ liệu';
                    hienThiTrangThai('api2-trangthai', result.status || 'Không xác định');
                    document.querySelector('.api2-status').innerHTML = '<i class="fa-regular fa-circle-check" style="color:#10b981"></i> Thành công';
                } else {
                    hienThiLoiAPI('api2', 'Không tìm thấy dữ liệu');
                }
            })
            .catch(() => hienThiLoiAPI('api2', 'Lỗi kết nối'))
            .finally(checkDone);

        // === API 3: Esgoo ===
        fetch(`https://esgoo.net/api-mst/${mst}.htm`)
            .then(r => r.json())
            .then(result => {
                if (result.error === 0 && result.data) {
                    document.getElementById('api3-mst').innerText = result.data.mst || mst;
                    document.getElementById('api3-ten').innerText = result.data.ten || 'Không có dữ liệu';
                    document.getElementById('api3-diachi').innerText = result.data.dc || 'Không có dữ liệu';
                    document.getElementById('api3-daidien').innerText = result.data.daidien || 'Không có dữ liệu';
                    hienThiTrangThai('api3-tinhtrang', result.data.tinhtrang || 'Không xác định');
                    document.querySelector('.api3-status').innerHTML = '<i class="fa-regular fa-circle-check" style="color:#10b981"></i> Thành công';
                } else {
                    hienThiLoiAPI('api3', 'Không tìm thấy dữ liệu');
                }
            })
            .catch(() => hienThiLoiAPI('api3', 'Lỗi kết nối'))
            .finally(checkDone);
    }

    function hienThiToast() {
        toastEl.style.opacity = '1';
        toastEl.style.transform = 'translateY(0)';
        setTimeout(() => {
            toastEl.style.opacity = '0';
            toastEl.style.transform = 'translateY(-8px)';
        }, 3000);
    }

    // Contract search
    const btnContractSearch = document.getElementById('btn-contract-search');
    if(btnContractSearch) {
        btnContractSearch.addEventListener('click', function() {
            const input = document.getElementById('contract-search-input');
            const mst = input.value.trim();
            if(!mst){ alert('Vui lòng nhập mã số thuế!'); input.focus(); return; }
            const orig = this.innerHTML;
            this.innerHTML = '<i class="fa-solid fa-spinner fa-spin text-xs"></i> Đang tìm...';
            this.disabled = true;
            Promise.any([
                fetch(`https://api.vietqr.io/v2/business/${mst}`).then(r => r.json()).then(result => {
                    if (result.code === '00' && result.data) return { ten: result.data.name, diachi: result.data.address, daidien: result.data.director };
                    throw new Error('no data');
                }),
                fetch(`https://api.xinvoice.vn/gdt-api/tax-payer/${mst}`).then(r => r.json()).then(result => {
                    if (result.name) return { ten: result.name, diachi: result.address, daidien: result.taxDepartment };
                    throw new Error('no data');
                })
            ])
                .then(data => {
                    btnContractSearch.innerHTML = orig;
                    btnContractSearch.disabled = false;
                    const info = document.getElementById('step1-company-info');
                    info.classList.remove('hidden');
                    info.style.animation = 'slideUp 0.3s ease-out';
                    document.getElementById('c-info-ten').innerText = data.ten || 'Không có dữ liệu';
                    document.getElementById('c-info-mst').innerText = mst;
                    document.getElementById('c-info-diachi').innerText = data.diachi || 'Không có dữ liệu';
                    document.getElementById('c-info-daidien').innerText = data.daidien || 'Không có dữ liệu';
                })
                .catch(() => {
                    btnContractSearch.innerHTML = orig;
                    btnContractSearch.disabled = false;
                    alert('Không tìm thấy thông tin doanh nghiệp. Vui lòng kiểm tra lại MST!');
                });
        });
        document.getElementById('contract-search-input').addEventListener('keypress', e => { if(e.key==='Enter') btnContractSearch.click(); });
    }

    // Modals
    const reportModal = document.getElementById('report-modal');
    const uploadModal = document.getElementById('upload-modal');
    const expandModal = document.getElementById('expand-modal');

    function openModal(m){ m.classList.remove('hidden'); setTimeout(()=>m.classList.add('open'),10); }
    function closeModal(m){ m.classList.remove('open'); setTimeout(()=>m.classList.add('hidden'),250); }

    function openReportModal(){ openModal(reportModal); document.getElementById('report-textarea').value=''; }
    function closeReportModal(){ closeModal(reportModal); }
    function submitReportModal(){
        if(!document.getElementById('report-textarea').value.trim()){ alert('Vui lòng nhập lý do báo cáo!'); return; }
        alert('Cảm ơn bạn! Báo cáo sai lệch đã được gửi đến Admin.');
        closeReportModal();
    }

    function openUploadModal(){
        openModal(uploadModal);
        document.getElementById('upload-name').value='';
        document.getElementById('file-upload').value='';
        document.getElementById('file-name-display').innerText='không có tệp nào được chọn';
        document.getElementById('file-name-display').style.color='#94a3b8';
    }
    function closeUploadModal(){ closeModal(uploadModal); }
    function updateFileName(input){
        const d = document.getElementById('file-name-display');
        if(input.files && input.files.length > 0){ d.innerText=input.files[0].name; d.style.color='#374151'; }
        else { d.innerText='không có tệp nào được chọn'; d.style.color='#94a3b8'; }
    }

    function submitUploadModal(){
        const name = document.getElementById('upload-name').value.trim();
        const file = document.getElementById('file-upload').files.length;
        if(!name){ alert('Vui lòng nhập tên mẫu hợp đồng!'); return; }
        if(!file){ alert('Vui lòng chọn file Word (.docx) để upload!'); return; }

        document.getElementById('contract-upload-count').innerHTML = 'Đã upload: <span style="font-weight:700;color:#3b82f6">1/3</span> mẫu';
        document.getElementById('contract-progress-bar').style.width = '33%';

        document.getElementById('contract-list-container').innerHTML = `
            <div class="contract-item selected">
                <div>
                    <h4 style="font-weight:700;color:#111827;font-size:0.875rem;margin-bottom:4px">${name}</h4>
                    <p style="font-size:0.75rem;color:#64748b;margin-bottom:3px">hop-dong-mau.docx</p>
                    <p style="font-size:0.7rem;color:#94a3b8">Bởi Quản trị viên • Hôm nay</p>
                </div>
                <button class="btn-icon-del" onclick="removeContract(event)"><i class="fa-regular fa-trash-can text-sm"></i></button>
            </div>
        `;
        document.getElementById('step2-status').innerHTML = `
            <div style="background:linear-gradient(135deg,#f0f9ff,#eff6ff);border:1px solid #bfdbfe;border-radius:12px;padding:12px 16px;font-size:0.8rem;font-weight:600;color:#3b82f6">
                <i class="fa-regular fa-file-lines mr-2"></i> Đã chọn: ${name}
            </div>
        `;
        const btn = document.getElementById('btn-create-contract');
        btn.disabled = false;
        btn.style.background = 'linear-gradient(135deg,#111827,#374151)';
        btn.style.color = 'white';
        btn.style.cursor = 'pointer';
        btn.style.boxShadow = '0 4px 12px rgba(0,0,0,0.18)';
        closeUploadModal();
    }

    function removeContract(e){
        e.stopPropagation();
        if(confirm('Bạn có chắc chắn muốn xóa mẫu hợp đồng này?')){
            document.getElementById('contract-upload-count').innerHTML = 'Đã upload: <span style="font-weight:700;color:#3b82f6">0/3</span> mẫu';
            document.getElementById('contract-progress-bar').style.width = '0%';
            document.getElementById('contract-list-container').innerHTML = `
                <div id="contract-empty-state" style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:48px 0;text-align:center;border:2px dashed #e2e8f0;border-radius:16px;background:#f8fafc">
                    <i class="fa-regular fa-file-lines" style="font-size:3rem;color:#cbd5e1;margin-bottom:12px"></i>
                    <h4 style="color:#374151;font-weight:600;margin-bottom:6px">Chưa có mẫu hợp đồng nào</h4>
                    <p style="font-size:0.8rem;color:#94a3b8">Nhấn "Upload mẫu Word" để thêm mẫu</p>
                </div>
            `;
            document.getElementById('step2-status').innerHTML = `<p style="font-size:0.8rem;color:#94a3b8;font-style:italic">Chọn mẫu từ danh sách bên trái</p>`;
            const btn = document.getElementById('btn-create-contract');
            btn.disabled = true;
            btn.style.background = '#f1f5f9';
            btn.style.color = '#94a3b8';
            btn.style.cursor = 'not-allowed';
            btn.style.boxShadow = '';
        }
    }

    function openExpandModal(){ openModal(expandModal); }
    function closeExpandModal(){ closeModal(expandModal); }
    function submitExpandModal(){ alert('Chuyển hướng đến cổng thanh toán an toàn...'); closeExpandModal(); }

    function selectPayment(el){
        document.querySelectorAll('.payment-method').forEach(m=>m.className='payment-method');
        el.className='payment-method selected';
    }
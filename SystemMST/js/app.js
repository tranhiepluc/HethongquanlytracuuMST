// ============================================================
//  TOAST
// ============================================================
function showToast(msg, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    const icons = { success: 'fa-check-circle success-i', error: 'fa-exclamation-circle', info: 'fa-info-circle' };
    toast.innerHTML = `<i class="fas ${icons[type] || icons.info}"></i><span>${msg}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
        toast.style.animation = 'fadeOutUp 0.3s ease forwards';
        setTimeout(() => toast.remove(), 300);
    }, 2500);
}

// ============================================================
//  MODAL HELPERS
// ============================================================
function openModal(id) { document.getElementById(id).style.display = 'flex'; }
function closeModal(id) { document.getElementById(id).style.display = 'none'; }
function closeModalOnOverlay(e, id) { if (e.target === document.getElementById(id)) closeModal(id); }

// ============================================================
//  NAVIGATION
// ============================================================
function switchScreen(screenId) {
    const screens = ['dashboard-content', 'account-content', 'tax-content', 'article-content', 'contract-content', 'trust-content', 'package-content'];
    const navMap = {
        'dashboard-content': 'nav-dashboard', 'account-content': 'nav-account', 'tax-content': 'nav-tax',
        'article-content': 'nav-article', 'contract-content': 'nav-contract', 'trust-content': 'nav-trust', 'package-content': 'nav-package'
    };
    screens.forEach(id => { document.getElementById(id).style.display = 'none'; });
    document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
    document.getElementById(screenId).style.display = 'block';
    if (navMap[screenId]) document.getElementById(navMap[screenId]).classList.add('active');
    if (screenId === 'dashboard-content') initCharts();
    if (screenId === 'account-content') { renderAccounts(); updateAccStats(); }
    if (screenId === 'tax-content') { renderTax(); updateTaxStats(); }
    if (screenId === 'article-content') renderArticles();
    if (screenId === 'contract-content') { renderContracts(); renderTemplates(); updateConStats(); }
    if (screenId === 'trust-content') { renderReports(); renderVoteHistory(); updateTrustStats(); }
    if (screenId === 'package-content') { renderPackages(); renderPayments(); renderRevenue(); }
}

function handleLogin(e) {
    e.preventDefault();
    const u = document.getElementById('username').value;
    const p = document.getElementById('password').value;
    if (u === 'admin' && p === '123456') {
        document.getElementById('login-screen').style.display = 'none';
        document.getElementById('app-screens').style.display = 'flex';
        switchScreen('dashboard-content');
        showToast('Đăng nhập thành công! Chào mừng trở lại.', 'success');
    } else {
        showToast('Tài khoản hoặc mật khẩu không đúng!', 'error');
    }
}

function logout() {
    document.getElementById('app-screens').style.display = 'none';
    document.getElementById('login-screen').style.display = 'flex';
    document.getElementById('password').value = '';
    showToast('Đã đăng xuất', 'info');
}

// ============================================================
//  ACCOUNTS
// ============================================================
function getInitials(name) { return name.split(' ').map(w => w[0]).slice(-2).join('').toUpperCase(); }

function updateAccStats() {
    const a = DB.accounts;
    document.getElementById('acc-total').textContent = a.length;
    document.getElementById('acc-active').textContent = a.filter(x => x.status === 'Hoạt động').length;
    document.getElementById('acc-admin').textContent = a.filter(x => x.role === 'Admin').length;
    document.getElementById('acc-locked').textContent = a.filter(x => x.status === 'Bị khóa').length;
}

function filterAccounts(f, btn) {
    currentFilters.accounts = f;
    if (btn) { btn.closest('.tabs-container').querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active')); btn.classList.add('active'); }
    renderAccounts();
}

function renderAccounts() {
    const search = (document.getElementById('acc-search') || { value: '' }).value.toLowerCase();
    let data = DB.accounts.filter(a => {
        const matchFilter = currentFilters.accounts === 'all' || a.role === currentFilters.accounts || a.status === currentFilters.accounts;
        const matchSearch = !search || a.name.toLowerCase().includes(search) || a.email.toLowerCase().includes(search);
        return matchFilter && matchSearch;
    });
    const tbody = document.getElementById('acc-table-body');
    if (!tbody) return;
    if (data.length === 0) { tbody.innerHTML = `<tr><td colspan="7"><div class="empty-state"><i class="fas fa-users"></i><p>Không tìm thấy tài khoản nào</p></div></td></tr>`; return; }
    tbody.innerHTML = data.map(a => `
        <tr>
            <td><div class="user-col"><div class="avatar-circle">${getInitials(a.name)}</div><div class="user-col-details"><strong>${a.name}</strong><span>${a.email}</span></div></div></td>
            <td><span class="role-pill" style="${a.role === 'Admin' ? '' : 'background:#f1f5f9;color:#475569;'}">${a.role}</span></td>
            <td><div class="date-col"><strong>${a.lastLogin}</strong><span>Tạo: ${a.createdAt}</span></div></td>
            <td><span class="cell-text">${a.loginCount} lần</span></td>
            <td><span class="cell-text">${a.pkg}</span></td>
            <td>${a.status === 'Hoạt động' ? '<span class="status-pill">Hoạt động</span>' : '<span class="status-red">Bị khóa</span>'}</td>
            <td><div class="action-icons">
                <i class="fas fa-pen" title="Chỉnh sửa" onclick="openAccountModal('edit',${a.id})"></i>
                <i class="fas ${a.status === 'Hoạt động' ? 'fa-eye-slash' : 'fa-eye'}" title="${a.status === 'Hoạt động' ? 'Khóa' : 'Mở khóa'}" onclick="toggleAccountStatus(${a.id})"></i>
                <i class="fas fa-trash-alt" title="Xóa" onclick="openDeleteAccount(${a.id})"></i>
            </div></td>
        </tr>`).join('');
}

function openAccountModal(mode, id = null) {
    document.getElementById('acc-modal-title').textContent = mode === 'add' ? 'Tạo tài khoản mới' : 'Chỉnh sửa tài khoản';
    document.getElementById('acc-edit-id').value = id || '';
    if (mode === 'edit' && id) {
        const a = DB.accounts.find(x => x.id === id);
        if (a) {
            document.getElementById('acc-name').value = a.name;
            document.getElementById('acc-email').value = a.email;
            document.getElementById('acc-pass').value = '';
            document.getElementById('acc-pass2').value = '';
            document.getElementById('acc-role').value = a.role;
            document.getElementById('acc-pkg').value = a.pkg;
            document.getElementById('acc-status').value = a.status;
        }
    } else {
        ['acc-name', 'acc-email', 'acc-pass', 'acc-pass2'].forEach(id => document.getElementById(id).value = '');
        document.getElementById('acc-role').value = 'User';
        document.getElementById('acc-pkg').value = 'Free';
        document.getElementById('acc-status').value = 'Hoạt động';
    }
    openModal('modal-account');
}

function saveAccount() {
    const name = document.getElementById('acc-name').value.trim();
    const email = document.getElementById('acc-email').value.trim();
    if (!name || !email) { showToast('Vui lòng điền đầy đủ thông tin', 'error'); return; }
    const editId = parseInt(document.getElementById('acc-edit-id').value);
    const data = {
        name, email,
        role: document.getElementById('acc-role').value,
        pkg: document.getElementById('acc-pkg').value,
        status: document.getElementById('acc-status').value,
        lastLogin: new Date().toISOString().slice(0, 16).replace('T', ' '),
        loginCount: 0, createdAt: new Date().toISOString().slice(0, 10)
    };
    if (editId) {
        const i = DB.accounts.findIndex(x => x.id === editId);
        if (i > -1) { DB.accounts[i] = { ...DB.accounts[i], ...data }; showToast('Đã cập nhật tài khoản!', 'success'); }
    } else {
        data.id = DB.nextId.accounts++;
        DB.accounts.push(data);
        showToast('Tạo tài khoản thành công!', 'success');
    }
    closeModal('modal-account');
    renderAccounts(); updateAccStats();
}

function toggleAccountStatus(id) {
    const a = DB.accounts.find(x => x.id === id);
    if (a) {
        a.status = a.status === 'Hoạt động' ? 'Bị khóa' : 'Hoạt động';
        showToast(a.status === 'Hoạt động' ? 'Đã mở khóa tài khoản' : 'Đã khóa tài khoản', 'info');
        renderAccounts(); updateAccStats();
    }
}

function openDeleteAccount(id) {
    const a = DB.accounts.find(x => x.id === id);
    document.getElementById('del-acc-name').textContent = `"${a?.name}"`;
    document.getElementById('del-acc-id').value = id;
    openModal('modal-delete-account');
}

function confirmDeleteAccount() {
    const id = parseInt(document.getElementById('del-acc-id').value);
    DB.accounts = DB.accounts.filter(x => x.id !== id);
    closeModal('modal-delete-account');
    showToast('Đã xóa tài khoản!', 'error');
    renderAccounts(); updateAccStats();
}

// ============================================================
//  TAX
// ============================================================
let taxCurrentFilter = 'all';

function updateTaxStats() {
    document.getElementById('tax-total').textContent = DB.taxHistory.length;
    document.getElementById('tax-verified').textContent = DB.taxHistory.filter(x => x.result === 'Tìm thấy').length;
    document.getElementById('tax-updated').textContent = DB.taxHistory.length;
    document.getElementById('tax-wrong').textContent = DB.reports.length;
}

function filterTax(f, btn) {
    taxCurrentFilter = f;
    if (btn) { btn.closest('#tax-filter-pills').querySelectorAll('.filter-pill').forEach(b => b.classList.remove('active')); btn.classList.add('active'); }
    renderTax();
}

function renderTax() {
    const search = (document.getElementById('tax-search') || { value: '' }).value.toLowerCase();
    let data = DB.taxHistory.filter(t => {
        const matchSearch = !search || t.mst.includes(search) || t.company.toLowerCase().includes(search) || t.user.toLowerCase().includes(search);
        return matchSearch;
    });
    const tbody = document.getElementById('tax-table-body');
    if (!tbody) return;
    if (data.length === 0) { tbody.innerHTML = `<tr><td colspan="6"><div class="empty-state"><i class="fas fa-database"></i><p>Không có dữ liệu</p></div></td></tr>`; return; }
    tbody.innerHTML = data.map(t => `
        <tr>
            <td><span style="color:#16a34a;font-weight:600;cursor:pointer;" onclick="showToast('MST: ${t.mst}','info')">${t.mst}</span></td>
            <td>${t.company}</td><td>${t.user}</td>
            <td><span class="pill-api ${t.source === 'API 1' ? 'api-1' : t.source === 'API 2' ? 'api-2' : 'api-3'}">${t.source}</span></td>
            <td>${t.date}</td>
            <td><span class="pill-result ${t.result === 'Tìm thấy' ? 'res-found' : 'res-not-found'}">${t.result}</span></td>
        </tr>`).join('');
    document.getElementById('tax-page-info').textContent = `${data.length} MỤC - TRANG 1/1`;
    document.getElementById('tax-page-controls').innerHTML = `<button class="page-btn active">1</button>`;
}

// ============================================================
//  ARTICLES
// ============================================================
function filterArticles(f, btn) {
    currentFilters.articles = f;
    if (btn) { btn.closest('.tabs-container').querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active')); btn.classList.add('active'); }
    renderArticles();
}

function renderArticles() {
    const search = (document.getElementById('art-search') || { value: '' }).value.toLowerCase();
    let data = DB.articles.filter(a => {
        const matchFilter = currentFilters.articles === 'all' || a.status === currentFilters.articles;
        const matchSearch = !search || a.title.toLowerCase().includes(search) || a.author.toLowerCase().includes(search);
        return matchFilter && matchSearch;
    });
    const grid = document.getElementById('art-card-grid');
    if (!grid) return;
    if (data.length === 0) {
        grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;padding:60px 0;"><i class="fas fa-newspaper"></i><p>Không tìm thấy bài viết nào</p></div>`;
        return;
    }
    const catColors = { 'Đăng ký': '#0ea5e9', 'Thuế': '#6366f1', 'Hướng dẫn': '#10b981', 'Tuân thủ': '#f97316' };
    const statusBadge = s => s === 'Hoạt động'
        ? `<span class="status-pill" style="font-size:11px;">Hoạt động</span>`
        : s === 'Bản nháp'
        ? `<span class="status-yellow" style="font-size:11px;">Bản nháp</span>`
        : `<span class="status-red" style="font-size:11px;">Bị ẩn</span>`;
    const defaultImgs = [
        'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=400&q=80',
        'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=400&q=80',
        'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=400&q=80',
    ];
    grid.innerHTML = data.map((a, i) => {
        const color = catColors[a.category] || '#64748b';
        const img = a.image || defaultImgs[i % defaultImgs.length];
        const views = a.views >= 1000 ? (a.views / 1000).toFixed(1) + 'K' : a.views;
        return `
        <div class="art-card">
            <div class="art-card-img" style="background:url('${img}') center/cover no-repeat;">
                <div class="art-card-img-overlay"></div>
                <div class="art-card-status-badge">${statusBadge(a.status)}</div>
            </div>
            <div class="art-card-body">
                <div class="art-card-cat" style="background:${color}18;color:${color};">${a.category.toUpperCase()}</div>
                <h3 class="art-card-title">${a.title}</h3>
                <p class="art-card-summary">${a.summary || ''}</p>
                <div class="art-card-footer">
                    <a class="art-card-read" onclick="showToast('Đọc bài: ${a.title.replace(/'/g,'')}','info')">Đọc bài viết →</a>
                    <span class="art-card-views"><i class="far fa-eye"></i> ${views} lượt đọc</span>
                </div>
            </div>
            <div class="art-card-actions">
                <button onclick="openArticleModal('edit',${a.id})" title="Chỉnh sửa"><i class="fas fa-pen"></i></button>
                <button onclick="toggleArticleHide(${a.id})" title="${a.status === 'Bị ẩn' ? 'Hiện' : 'Ẩn'}"><i class="fas ${a.status === 'Bị ẩn' ? 'fa-eye' : 'fa-eye-slash'}"></i></button>
                <button onclick="openDeleteArticle(${a.id})" title="Xóa" style="color:#ef4444;"><i class="fas fa-trash-alt"></i></button>
            </div>
        </div>`;
    }).join('');
}

function openArticleModal(mode, id = null) {
    document.getElementById('art-modal-title').textContent = mode === 'add' ? 'Tạo bài viết mới' : 'Chỉnh sửa bài viết';
    document.getElementById('art-edit-id').value = id || '';
    clearArtImg();
    if (mode === 'edit' && id) {
        const a = DB.articles.find(x => x.id === id);
        if (a) {
            document.getElementById('art-title').value = a.title;
            document.getElementById('art-cat').value = a.category;
            document.getElementById('art-status').value = a.status;
            document.getElementById('art-summary').value = a.summary || '';
            document.getElementById('art-content').value = a.content || '';
            if (a.image) setArtImgPreview(a.image);
        }
    } else {
        ['art-title', 'art-summary', 'art-content'].forEach(id => document.getElementById(id).value = '');
        document.getElementById('art-status').value = 'Bản nháp';
    }
    openModal('modal-article');
}

function handleArtImgUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { showToast('Ảnh vượt quá 5MB!', 'error'); return; }
    const reader = new FileReader();
    reader.onload = ev => setArtImgPreview(ev.target.result);
    reader.readAsDataURL(file);
}

function setArtImgPreview(src) {
    const preview = document.getElementById('art-img-preview');
    const placeholder = document.getElementById('art-img-placeholder');
    const clearBtn = document.getElementById('art-img-clear');
    preview.src = src;
    preview.style.display = 'block';
    placeholder.style.display = 'none';
    clearBtn.style.display = 'inline-block';
}

function clearArtImg() {
    const preview = document.getElementById('art-img-preview');
    const placeholder = document.getElementById('art-img-placeholder');
    const clearBtn = document.getElementById('art-img-clear');
    const input = document.getElementById('art-img-input');
    if (!preview) return;
    preview.src = ''; preview.style.display = 'none';
    placeholder.style.display = 'flex';
    clearBtn.style.display = 'none';
    input.value = '';
}

function saveArticle() {
    const title = document.getElementById('art-title').value.trim();
    if (!title) { showToast('Vui lòng nhập tiêu đề', 'error'); return; }
    const editId = parseInt(document.getElementById('art-edit-id').value);
    const imgPreview = document.getElementById('art-img-preview');
    const image = imgPreview && imgPreview.style.display !== 'none' ? imgPreview.src : '';
    const data = { title, category: document.getElementById('art-cat').value, author: 'Ban biên tập', date: new Date().toLocaleDateString('vi-VN').split('/').reverse().join('/'), views: 0, status: document.getElementById('art-status').value, summary: document.getElementById('art-summary').value, content: document.getElementById('art-content').value, image };
    if (editId) { const i = DB.articles.findIndex(x => x.id === editId); if (i > -1) { DB.articles[i] = { ...DB.articles[i], ...data }; showToast('Đã cập nhật bài viết!', 'success'); } }
    else { data.id = DB.nextId.articles++; DB.articles.push(data); showToast('Tạo bài viết thành công!', 'success'); }
    closeModal('modal-article'); renderArticles();
}

function toggleArticleHide(id) {
    const a = DB.articles.find(x => x.id === id);
    if (a) { a.status = a.status === 'Bị ẩn' ? 'Hoạt động' : 'Bị ẩn'; showToast(a.status === 'Bị ẩn' ? 'Đã ẩn bài viết' : 'Đã hiện bài viết', 'info'); renderArticles(); }
}

function openDeleteArticle(id) {
    const a = DB.articles.find(x => x.id === id);
    document.getElementById('del-art-title').textContent = `"${a?.title}"`;
    document.getElementById('del-art-id').value = id;
    openModal('modal-delete-article');
}

function confirmDeleteArticle() {
    const id = parseInt(document.getElementById('del-art-id').value);
    DB.articles = DB.articles.filter(x => x.id !== id);
    closeModal('modal-delete-article'); showToast('Đã xóa bài viết!', 'error'); renderArticles();
}

// ============================================================
//  CONTRACTS & TEMPLATES
// ============================================================
function updateConStats() {
    document.getElementById('con-total').textContent = DB.contracts.length;
    document.getElementById('con-templates').textContent = DB.templates.length;
    document.getElementById('con-stat-total').textContent = DB.contracts.length;
    document.getElementById('con-stat-tpl').textContent = `${DB.templates.length}/10`;
    document.getElementById('con-stat-tpl-bar').style.width = `${Math.min(DB.templates.length * 10, 100)}%`;
}

function renderContracts() {
    const tbody = document.getElementById('con-table-body');
    if (!tbody) return;
    if (DB.contracts.length === 0) { tbody.innerHTML = `<tr><td colspan="5"><div class="empty-state"><i class="fas fa-file-contract"></i><p>Chưa có hợp đồng nào</p></div></td></tr>`; return; }
    tbody.innerHTML = DB.contracts.map(c => `
        <tr>
            <td><strong>${c.name}</strong></td>
            <td><span class="category-pill ${c.template.includes('dịch vụ') || c.template.includes('Dịch vụ') ? 'cat-blue' : 'cat-green'}" style="text-transform:uppercase;">${c.template}</span></td>
            <td>${c.creator}</td><td>${c.date}</td>
            <td><div class="action-icons">
                <i class="fas fa-pen" onclick="openContractModal('edit',${c.id})" title="Chỉnh sửa"></i>
                <i class="fas fa-download" style="color:#94a3b8;" onclick="showToast('Đang tải file hợp đồng...','success')" title="Tải xuống"></i>
                <i class="fas fa-trash-alt" onclick="openDeleteContract(${c.id},'contract')" title="Xóa"></i>
            </div></td>
        </tr>`).join('');
}

function renderTemplates() {
    const container = document.getElementById('template-list-container');
    if (!container) return;
    if (DB.templates.length === 0) { container.innerHTML = '<p style="text-align:center;color:#94a3b8;font-size:13px;padding:20px;">Chưa có template nào</p>'; return; }
    container.innerHTML = DB.templates.map(t => `
        <div class="template-item">
            <div class="template-icon"><i class="fas fa-file-word"></i></div>
            <div class="template-info"><strong>${t.name}</strong><span>${t.size} • ${t.cat}</span></div>
            <div class="template-actions">
                <i class="fas fa-pen" onclick="openTemplateModal('edit',${t.id})" title="Chỉnh sửa"></i>
                <i class="fas fa-download" onclick="showToast('Đang tải template...','success')" title="Tải xuống"></i>
                <i class="fas fa-trash-alt" onclick="openDeleteContract(${t.id},'template')" title="Xóa"></i>
            </div>
        </div>`).join('');
}

function openContractModal(mode, id = null) {
    document.getElementById('con-modal-title').textContent = mode === 'add' ? 'Tạo hợp đồng mới' : 'Chỉnh sửa hợp đồng';
    document.getElementById('con-edit-id').value = id || '';
    if (mode === 'edit' && id) { const c = DB.contracts.find(x => x.id === id); if (c) { document.getElementById('con-name').value = c.name; document.getElementById('con-template').value = c.template; document.getElementById('con-creator').value = c.creator; } }
    else { ['con-name', 'con-creator'].forEach(i => document.getElementById(i).value = ''); }
    openModal('modal-contract');
}

function saveContract() {
    const name = document.getElementById('con-name').value.trim(); if (!name) { showToast('Vui lòng nhập tên hợp đồng', 'error'); return; }
    const editId = parseInt(document.getElementById('con-edit-id').value);
    const data = { name, template: document.getElementById('con-template').value, creator: document.getElementById('con-creator').value || 'Admin', date: new Date().toLocaleDateString('vi-VN') };
    if (editId) { const i = DB.contracts.findIndex(x => x.id === editId); if (i > -1) { DB.contracts[i] = { ...DB.contracts[i], ...data }; showToast('Đã cập nhật hợp đồng!', 'success'); } }
    else { data.id = DB.nextId.contracts++; DB.contracts.push(data); showToast('Tạo hợp đồng thành công!', 'success'); }
    closeModal('modal-contract'); renderContracts(); updateConStats();
}

function openTemplateModal(mode, id = null) {
    document.getElementById('tpl-modal-title').textContent = mode === 'add' ? 'Upload mẫu hợp đồng' : 'Chỉnh sửa template';
    document.getElementById('tpl-edit-id').value = id || '';
    if (mode === 'edit' && id) { const t = DB.templates.find(x => x.id === id); if (t) { document.getElementById('tpl-name').value = t.name; document.getElementById('tpl-cat').value = t.cat; } }
    else { document.getElementById('tpl-name').value = ''; }
    openModal('modal-template');
}

function saveTemplate() {
    const name = document.getElementById('tpl-name').value.trim(); if (!name) { showToast('Vui lòng nhập tên template', 'error'); return; }
    const editId = parseInt(document.getElementById('tpl-edit-id').value);
    const data = { name, cat: document.getElementById('tpl-cat').value, size: '40 KB', access: document.getElementById('tpl-access').value };
    if (editId) { const i = DB.templates.findIndex(x => x.id === editId); if (i > -1) { DB.templates[i] = { ...DB.templates[i], ...data }; showToast('Đã cập nhật template!', 'success'); } }
    else { data.id = DB.nextId.templates++; DB.templates.push(data); showToast('Upload template thành công!', 'success'); }
    closeModal('modal-template'); renderTemplates(); updateConStats();
}

function openDeleteContract(id, type) {
    const item = type === 'contract' ? DB.contracts.find(x => x.id === id) : DB.templates.find(x => x.id === id);
    document.getElementById('del-con-title-h').textContent = type === 'contract' ? 'Xóa hợp đồng' : 'Xóa template';
    document.getElementById('del-con-name').textContent = `"${item?.name}"`;
    document.getElementById('del-con-id').value = id;
    document.getElementById('del-con-type').value = type;
    openModal('modal-delete-contract');
}

function confirmDeleteContract() {
    const id = parseInt(document.getElementById('del-con-id').value);
    const type = document.getElementById('del-con-type').value;
    if (type === 'contract') DB.contracts = DB.contracts.filter(x => x.id !== id);
    else DB.templates = DB.templates.filter(x => x.id !== id);
    closeModal('modal-delete-contract');
    showToast(`Đã xóa ${type === 'contract' ? 'hợp đồng' : 'template'}!`, 'error');
    renderContracts(); renderTemplates(); updateConStats();
}

// ============================================================
//  TRUST / REPORTS
// ============================================================
function updateTrustStats() {
    const up = DB.voteHistory.filter(x => x.type === 'Tin cậy').length * 19;
    const down = DB.voteHistory.filter(x => x.type === 'Không tin cậy').length * 19;
    document.getElementById('trust-up').textContent = up;
    document.getElementById('trust-down').textContent = down;
    const rate = up + down > 0 ? Math.round(up / (up + down) * 100) : 0;
    document.getElementById('trust-rate').textContent = rate + '%';
    document.getElementById('trust-pending').textContent = DB.reports.filter(x => x.status === 'Chờ duyệt').length;
}

function switchTrustTab(tabId) {
    document.getElementById('trust-tab-report').style.display = tabId === 'report' ? 'block' : 'none';
    document.getElementById('trust-tab-history').style.display = tabId === 'history' ? 'block' : 'none';
    document.getElementById('tab-btn-report').classList.toggle('active', tabId === 'report');
    document.getElementById('tab-btn-history').classList.toggle('active', tabId === 'history');
}

function filterReports(f, btn) {
    currentFilters.reports = f;
    if (btn) { const parent = btn.closest('.tabs-container'); parent.querySelectorAll('.tab-btn').forEach(b => { b.classList.remove('active'); b.style.background = ''; b.style.color = ''; }); btn.classList.add('active'); btn.style.background = '#dcfce7'; btn.style.color = '#16a34a'; }
    renderReports();
}

function renderReports() {
    const search = (document.getElementById('report-search') || { value: '' }).value.toLowerCase();
    let data = DB.reports.filter(r => {
        const mf = currentFilters.reports === 'all' || r.status === currentFilters.reports;
        const ms = !search || r.mst.includes(search) || r.reason.toLowerCase().includes(search);
        return mf && ms;
    });
    const tbody = document.getElementById('report-table-body');
    if (!tbody) return;
    tbody.innerHTML = data.map(r => `
        <tr>
            <td><strong style="color:#16a34a;">${r.mst}</strong></td>
            <td>${r.reason}</td><td>${r.reporter}</td>
            <td><span class="role-pill" style="background:${r.source === 'API 1' ? '#e0e7ff;color:#4f46e5' : r.source === 'API 2' ? '#dcfce7;color:#16a34a' : '#f3e8ff;color:#a855f7'}">${r.source}</span></td>
            <td>${r.date}</td>
            <td>${r.status === 'Chờ duyệt' ? '<span class="status-yellow" style="background:#fff7ed;color:#ea580c;">Chờ duyệt</span>' : r.status === 'Đang xem xét' ? '<span class="status-pill" style="background:#e0f2fe;color:#0284c7;">Đang xem xét</span>' : '<span class="status-pill">Đã giải quyết</span>'}</td>
            <td><div class="trust-action-icons">
                <i class="fas fa-check" onclick="resolveReport(${r.id},'approve')" title="Xác nhận"></i>
                <i class="fas fa-times" onclick="resolveReport(${r.id},'reject')" title="Từ chối"></i>
            </div></td>
        </tr>`).join('');
}

function resolveReport(id, action) {
    const r = DB.reports.find(x => x.id === id);
    if (r) { r.status = action === 'approve' ? 'Đã giải quyết' : 'Đang xem xét'; showToast(action === 'approve' ? 'Đã xác nhận báo cáo' : 'Đã từ chối báo cáo', action === 'approve' ? 'success' : 'error'); renderReports(); updateTrustStats(); }
}

function renderVoteHistory() {
    const tbody = document.getElementById('vote-history-body');
    if (!tbody) return;
    tbody.innerHTML = DB.voteHistory.map(v => `
        <tr>
            <td><strong style="color:#16a34a;">${v.mst}</strong></td>
            <td><span class="role-pill" style="background:${v.source === 'API 1' ? '#e0e7ff;color:#4f46e5' : v.source === 'API 2' ? '#dcfce7;color:#16a34a' : '#f3e8ff;color:#a855f7'}">${v.source}</span></td>
            <td><strong style="color:${v.type === 'Tin cậy' ? '#16a34a' : '#ef4444'};"><i class="far ${v.type === 'Tin cậy' ? 'fa-thumbs-up' : 'fa-thumbs-down'}"></i> ${v.type}</strong></td>
            <td>${v.score}</td><td>${v.user}</td><td>${v.date}</td>
        </tr>`).join('');
}

// ============================================================
//  PACKAGES
// ============================================================
const pkgColorMap = {
    green: { bg: 'icon-green', priceColor: '#10b981', sliderClass: 'green', icon: 'fa-bolt' },
    purple: { bg: 'icon-purple', priceColor: '#a855f7', sliderClass: 'purple', icon: 'fa-magic' },
    orange: { bg: '#fff7ed;color:#f97316', priceColor: '#f97316', sliderClass: 'orange', icon: 'fa-award' }
};

function renderPackages() {
    const container = document.getElementById('pkg-cards-container');
    if (!container) return;
    container.innerHTML = DB.packages.map(p => {
        const cm = pkgColorMap[p.color] || pkgColorMap.green;
        return `<div class="pkg-card">
            <div class="pkg-card-top">
                <div class="pkg-icon ${p.color === 'orange' ? '' : cm.bg}" ${p.color === 'orange' ? 'style="background:#fff7ed;color:#f97316;"' : ''}><i class="fas ${cm.icon}"></i></div>
                <label class="switch"><input type="checkbox" ${p.status === 'Hoạt động' ? 'checked' : ''} onchange="togglePkg(${p.id},this)"><span class="slider ${cm.sliderClass}"></span></label>
            </div>
            <div class="pkg-name">${p.name}</div>
            <div class="pkg-price" style="color:${cm.priceColor};">${p.price === '0' ? '0đ' : p.price === 'Liên hệ' ? 'Liên hệ' : Number(p.price).toLocaleString('vi-VN') + 'đ'}</div>
            <div class="pkg-details">
                <div class="pkg-row"><span class="lbl">Slot mẫu HD</span><span class="val">${p.slots} mẫu</span></div>
                <div class="pkg-row"><span class="lbl">Tra cứu</span><span class="val">${p.limit}</span></div>
                <div class="pkg-row"><span class="lbl">Khách đang dùng</span><span class="val-blue">${p.customers}</span></div>
            </div>
            <div class="pkg-actions">
                <div class="pkg-action-btn" onclick="openPackageModal('edit',${p.id})"><i class="fas fa-pen"></i> Chỉnh sửa</div>
                <div class="pkg-action-divider"></div>
                <div class="pkg-action-btn" onclick="openStatModal(${p.id})"><i class="fas fa-chart-bar"></i> Thống kê</div>
            </div>
        </div>`;
    }).join('');
}

function togglePkg(id, cb) {
    const p = DB.packages.find(x => x.id === id);
    if (p) { p.status = cb.checked ? 'Hoạt động' : 'Tắt'; showToast(`${p.name}: ${p.status === 'Hoạt động' ? 'Đã bật' : 'Đã tắt'}`, 'info'); }
}

function renderRevenue() {
    const container = document.getElementById('revenue-breakdown');
    if (!container) return;
    const total = DB.packages.reduce((s, p) => s + p.revenue, 0) || 1;
    container.innerHTML = DB.packages.map(p => {
        const pct = Math.round(p.revenue / total * 100);
        const cm = pkgColorMap[p.color] || pkgColorMap.green;
        return `<div class="rev-progress">
            <div class="rev-header">
                <div class="name">${p.name} <span>${p.customers} khách</span></div>
                <div class="amt" style="color:${cm.priceColor};">${p.revenue > 0 ? (p.revenue / 1000000).toFixed(2) + 'Mđ' : '0đ'} <span>${pct}% doanh thu</span></div>
            </div>
            <div class="progress-bar-bg"><div class="progress-bar-fill" style="width:${pct}%;background:${p.color === 'green' ? '#94a3b8' : p.color === 'purple' ? '#3b82f6' : '#f97316'};"></div></div>
        </div>`;
    }).join('');
}

function renderPayments() {
    const filter = (document.getElementById('payment-filter') || { value: 'all' }).value;
    let data = DB.payments.filter(p => filter === 'all' || p.method === filter);
    const tbody = document.getElementById('payment-table-body');
    if (!tbody) return;
    tbody.innerHTML = data.map(p => `
        <tr>
            <td><strong style="color:#16a34a;cursor:pointer;" onclick="showToast('Chi tiết GD: ${p.id}','info')">${p.id}</strong></td>
            <td>${p.user}</td>
            <td><strong style="color:#a855f7;">${p.pkg}</strong></td>
            <td><strong>${p.amount}</strong></td>
            <td><span style="color:#3b82f6;">${p.method}</span></td>
            <td>${p.date}</td>
        </tr>`).join('');
}
function updateConStats() {
    const totalContracts = DB.contracts.length; // Số lượng thực tế
    const limit = 1000; // Hạn mức tối đa để thanh bar đầy 100% (tùy bạn chỉnh)
    const pct = Math.min((totalContracts / limit) * 100, 100); // Tính %

    document.getElementById('con-total').textContent = totalContracts;
    document.getElementById('con-templates').textContent = DB.templates.length;
    document.getElementById('con-stat-total').textContent = totalContracts;
    
    // Cập nhật số lượng template
    document.getElementById('con-stat-tpl').textContent = `${DB.templates.length}/10`;
    document.getElementById('con-stat-tpl-bar').style.width = `${Math.min(DB.templates.length * 10, 100)}%`;

    // CẬP NHẬT THANH MÀU ĐỎ TẠI ĐÂY
    const totalBar = document.getElementById('con-stat-total-bar');
    if (totalBar) {
        totalBar.style.width = pct + '%';
    }
}

function openPackageModal(mode, id = null) {
    document.getElementById('pkg-modal-title').textContent = mode === 'add' ? 'Thêm gói mới' : 'Chỉnh sửa gói dịch vụ';
    document.getElementById('pkg-edit-id').value = id || '';
    if (mode === 'edit' && id) {
        const p = DB.packages.find(x => x.id === id);
        if (p) {
            document.getElementById('pkg-name').value = p.name;
            document.getElementById('pkg-price').value = p.price;
            document.getElementById('pkg-slots').value = p.slots;
            document.getElementById('pkg-limit').value = p.limit;
            document.getElementById('pkg-color').value = p.color;
            document.getElementById('pkg-status').value = p.status;
            document.getElementById('pkg-desc').value = p.desc || '';
        }
    } else {
        ['pkg-name', 'pkg-price', 'pkg-slots', 'pkg-limit', 'pkg-desc'].forEach(i => document.getElementById(i).value = '');
        document.getElementById('pkg-color').value = 'green';
        document.getElementById('pkg-status').value = 'Hoạt động';
    }
    openModal('modal-package');
}

function savePackage() {
    const name = document.getElementById('pkg-name').value.trim(); if (!name) { showToast('Vui lòng nhập tên gói', 'error'); return; }
    const editId = parseInt(document.getElementById('pkg-edit-id').value);
    const data = { name, price: document.getElementById('pkg-price').value, slots: parseInt(document.getElementById('pkg-slots').value) || 0, limit: document.getElementById('pkg-limit').value, color: document.getElementById('pkg-color').value, status: document.getElementById('pkg-status').value, desc: document.getElementById('pkg-desc').value };
    if (editId) { const i = DB.packages.findIndex(x => x.id === editId); if (i > -1) { DB.packages[i] = { ...DB.packages[i], ...data }; showToast('Đã cập nhật gói dịch vụ!', 'success'); } }
    else { data.id = DB.nextId.packages++; data.customers = 0; data.revenue = 0; DB.packages.push(data); showToast('Tạo gói mới thành công!', 'success'); }
    closeModal('modal-package'); renderPackages(); renderRevenue();
}

function openDeletePackageModal(id) {
    const p = DB.packages.find(x => x.id === id);
    document.getElementById('del-pkg-name').textContent = `"${p?.name}"`;
    document.getElementById('del-pkg-id').value = id;
    openModal('modal-delete-package');
}

function confirmDeletePackage() {
    const id = parseInt(document.getElementById('del-pkg-id').value);
    DB.packages = DB.packages.filter(x => x.id !== id);
    closeModal('modal-delete-package'); showToast('Đã xóa gói!', 'error'); renderPackages(); renderRevenue();
}

let pkgChartInstance = null;
function openStatModal(pkgId) {
    const p = DB.packages.find(x => x.id === pkgId);
    if (!p) return;
    document.getElementById('stat-modal-title').textContent = 'Thống kê: ' + p.name;
    document.getElementById('stat-blocks-container').innerHTML = `
        <div class="stat-block"><h4>${p.customers}</h4><p>Đang dùng</p></div>
        <div class="stat-block"><h4>${p.slots}</h4><p>Slot mẫu HD</p></div>
        <div class="stat-block"><h4>${p.price === '0' ? '0đ' : p.price === 'Liên hệ' ? 'LH' : Number(p.price).toLocaleString('vi-VN') + 'đ'}</h4><p>Giá bán</p></div>`;
    openModal('modal-stat-package');
    if (pkgChartInstance) { pkgChartInstance.destroy(); pkgChartInstance = null; }
    setTimeout(() => {
        const ctx = document.getElementById('pkgStatChart').getContext('2d');
        const baseVal = p.customers;
        pkgChartInstance = new Chart(ctx, { type: 'line', data: { labels: ['T11', 'T12', 'T1', 'T2', 'T3', 'T4'], datasets: [{ label: 'Người dùng', data: [Math.round(baseVal * 0.6), Math.round(baseVal * 0.7), Math.round(baseVal * 0.75), Math.round(baseVal * 0.85), Math.round(baseVal * 0.92), baseVal], borderColor: '#3b82f6', borderWidth: 3, tension: 0.4, pointBackgroundColor: '#3b82f6', pointRadius: 5, fill: true, backgroundColor: 'rgba(59,130,246,0.05)' }] }, options: { plugins: { legend: { display: false } }, maintainAspectRatio: false } });
    }, 100);
}

// ============================================================
//  CHARTS (DASHBOARD)
// ============================================================
let chartsInitialized = false;
function initCharts() {
    if (chartsInitialized) return;
    new Chart(document.getElementById('lineChart').getContext('2d'), { type: 'line', data: { labels: ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'], datasets: [{ label: 'Tra cứu', data: [400, 450, 440, 410, 460, 480, 550], borderColor: '#3b82f6', backgroundColor: 'rgba(59,130,246,0.1)', fill: true, tension: 0.4, pointBackgroundColor: '#fff', pointBorderWidth: 2 }] }, options: { plugins: { legend: { display: false } }, maintainAspectRatio: false } });
    new Chart(document.getElementById('barChart').getContext('2d'), { type: 'bar', data: { labels: ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'], datasets: [{ data: [15, 12, 18, 10, 14, 20, 16], backgroundColor: '#10b981', borderRadius: 5 }] }, options: { plugins: { legend: { display: false } }, maintainAspectRatio: false } });
    new Chart(document.getElementById('pieChart').getContext('2d'), { type: 'doughnut', data: { labels: ['API 1', 'API 2', 'API 3'], datasets: [{ data: [63, 25, 12], backgroundColor: ['#4f46e5', '#38bdf8', '#e2e8f0'], borderWidth: 0 }] }, options: { cutout: '70%', plugins: { legend: { position: 'bottom', labels: { usePointStyle: true, padding: 20 } } }, maintainAspectRatio: false } });
    chartsInitialized = true;
}

// ============================================================
//  TAB HELPER
// ============================================================
function activateTab(btn) {
    btn.closest('.tabs-container').querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
}

// ============================================================
//  EXPORT CSV
// ============================================================
function exportCSV(type) {
    showToast(`Đang xuất file ${type}.csv...`, 'success');
}

// ============================================================
//  INIT
// ============================================================
window.addEventListener('load', () => {
    // auto show dashboard after login if needed
});

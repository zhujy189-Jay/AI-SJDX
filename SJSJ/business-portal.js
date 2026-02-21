// 商机管理门户核心功能 - 简化版（移除邮件和Webhook功能）

// 获取DOM元素
const addBusinessBtn = document.getElementById('add-business-btn');
const modalOverlay = document.getElementById('modal-overlay');
const modalTitle = document.getElementById('modal-title');
const modalClose = document.getElementById('modal-close');
const modalCancel = document.getElementById('modal-cancel');
const modalSave = document.getElementById('modal-save');
const confirmModal = document.getElementById('confirm-modal');
const confirmModalClose = document.getElementById('confirm-modal-close');
const confirmCancel = document.getElementById('confirm-cancel');
const confirmYes = document.getElementById('confirm-yes');
const businessCards = document.getElementById('business-cards');
const bannerNotification = document.getElementById('banner-notification');
const notificationText = document.getElementById('notification-text');
const filterCategory = document.getElementById('filter-category');
const filterPriority = document.getElementById('filter-priority');

// 统计栏DOM元素
const statisticTotal = document.getElementById('statistic-total');
const statisticInProgress = document.getElementById('statistic-in-progress');
const statisticCompleted = document.getElementById('statistic-completed');
const statisticBasic = document.getElementById('statistic-basic');
const statisticInnovation = document.getElementById('statistic-innovation');
const statisticMajor = document.getElementById('statistic-major');

// 更新统计数据
function updateStatistics() {
    const total = businesses.length;
    const inProgress = businesses.filter(b => b.status === 'in-progress').length;
    const completed = businesses.filter(b => b.status === 'completed').length;
    const basic = businesses.filter(b => b.category === 'basic').length;
    const innovation = businesses.filter(b => b.category === 'innovation').length;
    const major = businesses.filter(b => b.category === 'major').length;
    
    statisticTotal.textContent = total;
    statisticInProgress.textContent = inProgress;
    statisticCompleted.textContent = completed;
    statisticBasic.textContent = basic;
    statisticInnovation.textContent = innovation;
    statisticMajor.textContent = major;
}

// 表单元素
const businessForm = document.getElementById('business-form');
const businessId = document.getElementById('business-id');
const businessCategory = document.getElementById('business-category');
const businessTitle = document.getElementById('business-title');
const businessDescription = document.getElementById('business-description');
const businessWpsLink = document.getElementById('business-wps-link');
const businessPriority = document.getElementById('business-priority');
const businessStatus = document.getElementById('business-status');
const businessAssignee = document.getElementById('business-assignee');
const businessDeadline = document.getElementById('business-deadline');
const businessDate = document.getElementById('business-date');

// 商机数据存储
let businesses = [];
let currentBusinessId = null;
let pendingCompleteId = null;

// API配置 - 自动检测当前域名
const API_BASE_URL = window.location.origin;

// Socket.io连接
const socket = io(window.location.origin);

// Socket.io事件监听
socket.on('connect', () => {
    console.log('Socket.io连接成功');
});

socket.on('disconnect', () => {
    console.log('Socket.io连接断开');
});

// 接收数据更新事件
socket.on('businessesUpdated', (updatedBusinesses) => {
    console.log('收到数据更新事件');
    businesses = updatedBusinesses;
    renderBusinesses();
    updateBannerNotification('数据已从服务器更新');
});

socket.on('businessAdded', () => {
    console.log('收到新增商机事件');
    loadFromApi();
});

socket.on('businessUpdated', () => {
    console.log('收到更新商机事件');
    loadFromApi();
});

socket.on('businessDeleted', () => {
    console.log('收到删除商机事件');
    loadFromApi();
});

// 获取商机ID（兼容_id和id）
function getBusinessId(business) {
    return business._id || business.id;
}

// 类别映射
const categoryMap = {
    'basic': '基础业务',
    'innovation': '战新产数',
    'major': '重大项目'
};

// 优先级映射
const priorityMap = {
    'must': '必拜访',
    'reference': '参考级'
};

// 状态映射
const statusMap = {
    'in-progress': '进行中',
    'completed': '已完成'
};

// 获取当前日期
function getCurrentDate() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

// 格式化日期为中文显示（如：1月25日）
function formatDateChinese(dateStr) {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const month = date.getMonth() + 1;
    const day = date.getDate();
    return `${month}月${day}日`;
}

// 获取第三个月最后一天
function getThirdMonthLastDay() {
    const date = new Date();
    date.setMonth(date.getMonth() + 3);
    date.setMonth(date.getMonth() + 1, 1);
    date.setDate(date.getDate() - 1);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

// 初始化应用
async function initApp() {
    console.log('初始化应用，API地址:', API_BASE_URL);
    await loadFromApi();
    renderBusinesses();
    initEventListeners();
    checkExpiredBusinesses(); // 检查到期商机
    console.log('初始化完成！');
}

// 检查到期商机
function checkExpiredBusinesses() {
    const today = getCurrentDate();
    const expiredBusinesses = businesses.filter(b => {
        return b.deadline && b.deadline <= today && b.status === 'in-progress';
    });
    
    if (expiredBusinesses.length > 0) {
        const business = expiredBusinesses[0]; // 显示第一个到期的
        const dateStr = formatDateChinese(business.deadline);
        const notificationMsg = `${dateStr}${business.title}到期`;
        updateBannerNotification(notificationMsg);
    }
}

// 初始化事件监听
function initEventListeners() {
    addBusinessBtn.addEventListener('click', () => openModal());
    modalClose.addEventListener('click', closeModal);
    modalCancel.addEventListener('click', closeModal);
    modalSave.addEventListener('click', saveBusiness);
    confirmModalClose.addEventListener('click', closeConfirmModal);
    confirmCancel.addEventListener('click', closeConfirmModal);
    confirmYes.addEventListener('click', confirmComplete);
    filterCategory.addEventListener('change', renderBusinesses);
    filterPriority.addEventListener('change', renderBusinesses);
    
    modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) closeModal();
    });
    
    confirmModal.addEventListener('click', (e) => {
        if (e.target === confirmModal) closeConfirmModal();
    });
}

// 打开弹窗
function openModal(business = null) {
    if (business) {
        modalTitle.textContent = '更新商机派单';
        currentBusinessId = getBusinessId(business);
        businessCategory.value = business.category;
        businessTitle.value = business.title;
        businessDescription.value = business.description || '';
        businessWpsLink.value = business.wpsLink || '';
        businessPriority.value = business.priority;
        businessStatus.value = business.status;
        businessAssignee.value = business.assignee || '';
        businessDeadline.value = business.deadline || '';
        businessDate.value = business.date;
    } else {
        modalTitle.textContent = '新增商机派单';
        currentBusinessId = null;
        businessForm.reset();
        businessDate.value = getCurrentDate();
        businessStatus.value = 'in-progress';
        businessDeadline.value = getThirdMonthLastDay();
        businessDescription.value = '1、商机CRM录入时商机名需带有"xxxx-"；\n2、派单企业商机转化，可联系管理员获取1.2倍激励。\n3、商机执行关系每月KPI是否打折。';
    }
    modalOverlay.classList.add('active');
}

// 关闭弹窗
function closeModal() {
    modalOverlay.classList.remove('active');
    businessForm.reset();
    currentBusinessId = null;
}

// 保存商机
async function saveBusiness() {
    console.log('开始保存商机...');
    
    if (!businessCategory.value || !businessTitle.value || !businessPriority.value) {
        alert('请填写所有必填字段！');
        return;
    }
    
    const businessData = {
        category: businessCategory.value,
        title: businessTitle.value,
        description: businessDescription.value || '',
        wpsLink: businessWpsLink.value || '',
        priority: businessPriority.value,
        status: businessStatus.value,
        assignee: businessAssignee.value || '',
        deadline: businessDeadline.value || '',
        date: businessDate.value || getCurrentDate(),
        completed: businessStatus.value === 'completed'
    };
    
    console.log('商机数据:', businessData);
    
    try {
        const url = currentBusinessId 
            ? `${API_BASE_URL}/api/businesses/${currentBusinessId}`
            : `${API_BASE_URL}/api/businesses`;
        
        const response = await fetch(url, {
            method: currentBusinessId ? 'PUT' : 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(businessData)
        });
        
        console.log('响应状态:', response.status);
        
        if (response.ok) {
            const result = await response.json();
            console.log('保存成功:', result);
            
            // 格式化通知消息
            const dateStr = formatDateChinese(businessData.date);
            const action = currentBusinessId ? '更新' : '新增';
            const notificationMsg = `${dateStr}${action}${businessData.title}`;
            
            updateBannerNotification(notificationMsg);
            await loadFromApi();
            closeModal();
        } else {
            const error = await response.text();
            console.error('保存失败:', error);
            alert('保存失败：' + error);
        }
    } catch (error) {
        console.error('网络错误:', error);
        alert('网络错误：' + error.message);
    }
}

// 打开确认完成弹窗
function openConfirmModal(businessId) {
    pendingCompleteId = businessId;
    confirmModal.classList.add('active');
}

// 关闭确认弹窗
function closeConfirmModal() {
    confirmModal.classList.remove('active');
    pendingCompleteId = null;
}

// 确认完成
async function confirmComplete() {
    if (!pendingCompleteId) return;
    
    const business = businesses.find(b => getBusinessId(b) === pendingCompleteId);
    if (business) {
        const updatedBusiness = {
            category: business.category,
            title: business.title,
            description: business.description || '',
            wpsLink: business.wpsLink || '',
            priority: business.priority,
            status: 'completed',
            assignee: business.assignee || '',
            deadline: business.deadline || '',
            date: business.date || getCurrentDate(),
            completed: true
        };
        
        try {
            const response = await fetch(`${API_BASE_URL}/api/businesses/${pendingCompleteId}`, {
                method: 'PUT',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify(updatedBusiness)
            });
            
            if (response.ok) {
                const dateStr = formatDateChinese(getCurrentDate());
                const notificationMsg = `${dateStr}${business.title}已完成`;
                updateBannerNotification(notificationMsg);
                await loadFromApi();
            } else {
                alert('更新失败');
            }
        } catch (error) {
            console.error('错误:', error);
            alert('网络错误');
        }
    }
    closeConfirmModal();
}

// 切换完成状态
async function toggleComplete(businessId) {
    const business = businesses.find(b => getBusinessId(b) === businessId);
    if (!business) return;
    
    if (business.completed) {
        // 取消完成
        const updatedBusiness = {
            category: business.category,
            title: business.title,
            description: business.description || '',
            wpsLink: business.wpsLink || '',
            priority: business.priority,
            status: 'in-progress',
            assignee: business.assignee || '',
            deadline: business.deadline || '',
            date: business.date || getCurrentDate(),
            completed: false
        };
        
        try {
            const response = await fetch(`${API_BASE_URL}/api/businesses/${businessId}`, {
                method: 'PUT',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify(updatedBusiness)
            });
            
            if (response.ok) {
                const dateStr = formatDateChinese(getCurrentDate());
                const notificationMsg = `${dateStr}${business.title}已重新激活`;
                updateBannerNotification(notificationMsg);
                await loadFromApi();
            } else {
                alert('更新失败');
            }
        } catch (error) {
            console.error('错误:', error);
            alert('网络错误');
        }
    } else {
        // 标记完成
        openConfirmModal(businessId);
    }
}

// 更新Banner通知
function updateBannerNotification(message) {
    notificationText.textContent = message;
    bannerNotification.style.animation = 'none';
    bannerNotification.offsetHeight;
    bannerNotification.style.animation = 'slideIn 0.5s ease-out';
}

// 渲染商机列表
function renderBusinesses() {
    updateStatistics();
    
    const categoryFilter = filterCategory.value;
    const priorityFilter = filterPriority.value;
    
    let filteredBusinesses = businesses.filter(business => {
        if (categoryFilter !== 'all' && business.category !== categoryFilter) return false;
        if (priorityFilter !== 'all' && business.priority !== priorityFilter) return false;
        return true;
    });
    
    businessCards.innerHTML = '';
    
    if (filteredBusinesses.length === 0) {
        businessCards.innerHTML = `
            <div class="empty-state" style="grid-column: 1 / -1;">
                <div class="empty-state-icon">📋</div>
                <p class="empty-state-text">暂无商机数据</p>
                <p class="empty-state-subtext">点击"新增商机派单"按钮添加商机</p>
            </div>
        `;
        return;
    }
    
    filteredBusinesses.forEach(business => {
        const card = createBusinessCard(business);
        businessCards.appendChild(card);
    });
}

// 创建商机卡片
function createBusinessCard(business) {
    const card = document.createElement('div');
    card.className = `business-card priority-${business.priority} ${business.completed ? 'completed' : ''}`;
    
    const businessId = getBusinessId(business);
    const wpsLinkHtml = business.wpsLink ? `
        <div class="meta-item">
            <span class="meta-label">文档链接:</span>
            <a href="${business.wpsLink}" target="_blank" style="color: #667eea; text-decoration: none;">查看文档</a>
        </div>
    ` : '';
    
    card.innerHTML = `
        <div class="card-header">
            <div class="checkbox-wrapper">
                <input type="checkbox" class="business-checkbox" 
                       ${business.completed ? 'checked' : ''} 
                       data-id="${businessId}">
            </div>
            <div class="card-content">
                <span class="card-category">${categoryMap[business.category]}</span>
                <h3 class="card-title">${business.title}</h3>
            </div>
        </div>
        ${business.description ? `<p class="card-description">${business.description.replace(/\n/g, '<br>')}</p>` : ''}
        <div class="card-meta">
            <div class="meta-item">
                <span class="meta-label">优先级:</span>
                <span class="priority-badge ${business.priority}">${priorityMap[business.priority]}</span>
            </div>
            <div class="meta-item">
                <span class="meta-label">状态:</span>
                <span class="status-badge ${business.status}">${statusMap[business.status]}</span>
            </div>
            <div class="meta-item">
                <span class="meta-label">负责人:</span>
                <span>${business.assignee || '未分配'}</span>
            </div>
            <div class="meta-item">
                <span class="meta-label">创建日期:</span>
                <span>${business.date}</span>
            </div>
            ${business.deadline ? `<div class="meta-item">
                <span class="meta-label">截止时间:</span>
                <span style="${business.deadline < getCurrentDate() && business.status !== 'completed' ? 'color: #ff4d4f; font-weight: bold;' : ''}">${business.deadline}</span>
            </div>` : ''}
            ${wpsLinkHtml}
        </div>
        <div class="card-actions">
            <button class="btn-sm btn-update" data-id="${businessId}">更新</button>
        </div>
    `;
    
    const checkbox = card.querySelector('.business-checkbox');
    checkbox.addEventListener('change', () => toggleComplete(businessId));
    
    const updateBtn = card.querySelector('.btn-update');
    updateBtn.addEventListener('click', () => openModal(business));
    
    return card;
}

// 从API加载数据
async function loadFromApi() {
    console.log('从API加载数据...');
    try {
        const response = await fetch(`${API_BASE_URL}/api/businesses`);
        console.log('响应状态:', response.status);
        
        if (response.ok) {
            businesses = await response.json();
            console.log('加载成功，商机数量:', businesses.length);
            renderBusinesses();
        } else {
            console.error('加载失败:', response.status);
        }
    } catch (error) {
        console.error('加载错误:', error);
    }
}

// 页面加载完成后初始化
window.addEventListener('DOMContentLoaded', initApp);

// 后端服务器 - 基于Node.js + Express.js + MongoDB + Socket.io

// 导入必要的库
const express = require('express');
const mongoose = require('mongoose');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const path = require('path');
const nodemailer = require('nodemailer');
const { initEmailListener } = require('./emailListener');

// 初始化应用
const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST', 'PUT', 'DELETE']
    }
});

// 配置中间件
app.use(cors());
app.use(express.json());

// 配置静态文件服务（提供前端页面）
app.use(express.static(__dirname));

// 邮件配置
const emailConfig = {
    host: 'smtp.chinatelecom.cn',
    port: 465,
    secure: true, // SSL/TLS
    auth: {
        user: 'zhujieyi.sh@chinatelecom.cn',
        pass: '3xY@UtBe7EV%=ztZ'
    }
};

// 收件人列表
const emailRecipients = [
    'wangsq13@chinatelecom.cn',
    'wangzj@chinatelecom.cn',
    'zhud2@chinatelecom.cn',
    'xuxinyue.sh@chinatelecom.cn',
    'zcc71087457.sh@chinatelecom.cn',
    'guxj2@chinatelecom.cn',
    'gubing.sh@chinatelecom.cn',
    'jzw71074248.sh@chinatelecom.cn',
    'liujingjing.sh@chinatelecom.cn',
    'caojiajing.sh@chinatelecom.cn',
    'qianch@chinatelecom.cn',
    'zhuwj17@chinatelecom.cn',
    'xumin_sj.sh@chinatelecom.cn',
    'lizhonglin.sh@chinatelecom.cn',
    'qianjj.sh@chinatelecom.cn',
    'xiaqing.sh@chinatelecom.cn',
    'guhaihua.sh@chinatelecom.cn',
    'wangyi.sh@chinatelecom.cn',
    'zhudan.sh@chinatelecom.cn',
    'yuxin.sh@chinatelecom.cn',
    'dongchundi.sh@chinatelecom.cn',
    'cheny1.sh@chinatelecom.cn',
    'jiangye.sh@chinatelecom.cn',
    'shichunhui.sh@chinatelecom.cn',
    'gongluchao.sh@chinatelecom.cn',
    'xucong.sh@chinatelecom.cn',
    'xiayulin.sh@chinatelecom.cn',
    'gd_shenyi.sh@chinatelecom.cn',
    'gd_luhaolei.sh@chinatelecom.cn',
    'xubc@chinatelecom.cn',
    'qianjunmin.sh@chinatelecom.cn',
    'shenhongwei.sh@chinatelecom.cn',
    'zhangguanjin.sh@chinatelecom.cn',
    'xb31700159.sh@chinatelecom.cn',
    'yuanye.sh@chinatelecom.cn',
    'chenyumiao.sh@chinatelecom.cn',
    'shenluyi.sh@chinatelecom.cn',
    'zhangf1.sh@chinatelecom.cn',
    'limingguang.sh@chinatelecom.cn',
    'panhui.sh@chinatelecom.cn',
    'gaoxuan.sh@chinatelecom.cn',
    'yangpyx@chinatelecom.cn',
    'yuyinying.sh@chinatelecom.cn',
    'zhoudingli.sh@chinatelecom.cn',
    '471118100@qq.com'

];

// 创建邮件传输器
const transporter = nodemailer.createTransport(emailConfig);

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

// 格式化日期为中文
function formatDateChinese(dateStr) {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    return `${year}年${month}月${day}日`;
}

// 发送邮件函数
async function sendEmail(subject, business, action) {
    try {
        const dateStr = formatDateChinese(business.date);
        const deadlineStr = business.deadline ? formatDateChinese(business.deadline) : '无';
        
        // 邮件HTML内容
        const htmlContent = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <style>
        body { font-family: 'Microsoft YaHei', Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f7fa; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { background: white; padding: 30px; border-radius: 0 0 8px 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        .title { font-size: 24px; font-weight: bold; margin-bottom: 10px; }
        .info-row { margin: 15px 0; padding: 10px; background: #f8f9fa; border-left: 4px solid #667eea; }
        .label { font-weight: bold; color: #667eea; display: inline-block; width: 100px; }
        .value { color: #333; }
        .description { background: #f8f9fa; padding: 15px; border-radius: 4px; margin: 15px 0; white-space: pre-wrap; }
        .footer { text-align: center; margin-top: 20px; color: #999; font-size: 12px; }
        .action-badge { display: inline-block; padding: 5px 15px; border-radius: 20px; font-weight: bold; color: white; }
        .action-new { background: #52c41a; }
        .action-update { background: #1890ff; }
        .action-expire { background: #ff4d4f; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="title">📋 松江电信商机派单通知</div>
            <div><span class="action-badge ${action === '新增' ? 'action-new' : action === '更新' ? 'action-update' : 'action-expire'}">${action}商机</span></div>
        </div>
        <div class="content">
            <div class="info-row">
                <span class="label">商机标题：</span>
                <span class="value">${business.title}</span>
            </div>
            <div class="info-row">
                <span class="label">商机类别：</span>
                <span class="value">${categoryMap[business.category] || business.category}</span>
            </div>
            <div class="info-row">
                <span class="label">优先级：</span>
                <span class="value">${priorityMap[business.priority] || business.priority}</span>
            </div>
            <div class="info-row">
                <span class="label">负责人：</span>
                <span class="value">${business.assignee || '未分配'}</span>
            </div>
            <div class="info-row">
                <span class="label">创建日期：</span>
                <span class="value">${dateStr}</span>
            </div>
            <div class="info-row">
                <span class="label">截止时间：</span>
                <span class="value">${deadlineStr}</span>
            </div>
            ${business.description ? `
            <div class="info-row">
                <span class="label">商机描述：</span>
            </div>
            <div class="description">${business.description}</div>
            ` : ''}
            ${business.wpsLink ? `
            <div class="info-row">
                <span class="label">文档链接：</span>
                <span class="value"><a href="${business.wpsLink}" target="_blank">${business.wpsLink}</a></span>
            </div>
            ` : ''}
        </div>
        <div class="footer">
            <p>此邮件由松江电信商机派单管理系统自动发送，请勿回复</p>
            <p>访问系统：<a href="http://121.237.181.74:3000">http://121.237.181.74:3000</a></p>
        </div>
    </div>
</body>
</html>
        `;
        
        // 邮件选项
        const mailOptions = {
            from: `"松江电信商机派单系统" <${emailConfig.auth.user}>`,
            to: emailRecipients.join(','),
            subject: subject,
            html: htmlContent
        };
        
        // 发送邮件
        const info = await transporter.sendMail(mailOptions);
        console.log('✅ 邮件发送成功:', info.messageId);
        console.log('📧 收件人数量:', emailRecipients.length);
        return true;
    } catch (error) {
        console.error('❌ 邮件发送失败:', error);
        return false;
    }
}

// MongoDB连接配置
const MONGODB_URI = 'mongodb://localhost:27017/SJPD';

mongoose.connect(MONGODB_URI).then(() => {
    console.log('MongoDB连接成功');
}).catch((error) => {
    console.error('MongoDB连接失败:', error);
});

// 定义Business模型
const BusinessSchema = new mongoose.Schema({
    category: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    wpsLink: { type: String, default: '' },
    priority: { type: String, required: true },
    status: { type: String, default: 'in-progress' },
    assignee: { type: String, default: '' },
    deadline: { type: String, default: '' },
    date: { type: String, required: true },
    completed: { type: Boolean, default: false }
}, {
    timestamps: true  // 自动添加createdAt和updatedAt字段
});

const Business = mongoose.model('Business', BusinessSchema);

// Socket.io事件处理
io.on('connection', (socket) => {
    console.log(`新客户端连接: ${socket.id}`);
    
    // 发送所有商机数据给新连接的客户端
    Business.find().then(businesses => {
        socket.emit('businessesUpdated', businesses);
    });
    
    // 断开连接事件
    socket.on('disconnect', () => {
        console.log(`客户端断开连接: ${socket.id}`);
    });
});

// 发送更新事件给所有客户端
function emitUpdate() {
    Business.find().then(businesses => {
        io.emit('businessesUpdated', businesses);
    });
}

// 根路由 - 提供前端页面
app.get('/', (req, res) => {
    res.sendFile(__dirname + '/index.html');
});

// API路由

// 获取所有商机
app.get('/api/businesses', async (req, res) => {
    try {
        const businesses = await Business.find();
        res.json(businesses);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 获取单个商机
app.get('/api/businesses/:id', async (req, res) => {
    try {
        const business = await Business.findById(req.params.id);
        if (!business) {
            return res.status(404).json({ error: '商机不存在' });
        }
        res.json(business);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 创建新商机
app.post('/api/businesses', async (req, res) => {
    try {
        console.log('收到新增商机请求:', req.body);
        
        // 确保date字段有值
        if (!req.body.date) {
            const now = new Date();
            req.body.date = now.toISOString().split('T')[0];
        }
        
        const newBusiness = new Business(req.body);
        const savedBusiness = await newBusiness.save();
        console.log('商机保存成功:', savedBusiness._id);
        
        // 发送邮件通知（新增商机）
        const dateStr = formatDateChinese(savedBusiness.date);
        const emailSubject = `【新增商机】${dateStr} - ${savedBusiness.title}`;
        sendEmail(emailSubject, savedBusiness, '新增').catch(err => {
            console.error('邮件发送失败（不影响商机创建）:', err.message);
        });
        
        // 发送更新事件给所有客户端
        io.emit('businessAdded', savedBusiness);
        emitUpdate();
        
        res.status(201).json(savedBusiness);
    } catch (error) {
        console.error('创建商机失败:', error);
        console.error('错误详情:', error.errors);
        res.status(400).json({ 
            error: error.message,
            details: error.errors 
        });
    }
});

// 更新商机
app.put('/api/businesses/:id', async (req, res) => {
    try {
        console.log('收到更新商机请求:', req.params.id);
        console.log('更新数据:', req.body);
        
        // 确保date字段有值
        if (!req.body.date) {
            const now = new Date();
            req.body.date = now.toISOString().split('T')[0];
            console.log('自动补充date字段:', req.body.date);
        }
        
        const updatedBusiness = await Business.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );
        
        if (!updatedBusiness) {
            return res.status(404).json({ error: '商机不存在' });
        }
        
        console.log('商机更新成功:', updatedBusiness._id);
        
        // 发送邮件通知（更新商机）
        const dateStr = formatDateChinese(new Date().toISOString().split('T')[0]);
        const emailSubject = `【更新商机】${dateStr} - ${updatedBusiness.title}`;
        sendEmail(emailSubject, updatedBusiness, '更新').catch(err => {
            console.error('邮件发送失败（不影响商机更新）:', err.message);
        });
        
        // 发送更新事件给所有客户端
        io.emit('businessUpdated', updatedBusiness);
        emitUpdate();
        
        res.json(updatedBusiness);
    } catch (error) {
        console.error('更新商机失败:', error);
        res.status(400).json({ error: error.message });
    }
});

// 删除商机
app.delete('/api/businesses/:id', async (req, res) => {
    try {
        const deletedBusiness = await Business.findByIdAndDelete(req.params.id);
        
        if (!deletedBusiness) {
            return res.status(404).json({ error: '商机不存在' });
        }
        
        // 发送更新事件给所有客户端
        io.emit('businessDeleted', req.params.id);
        emitUpdate();
        
        res.json({ message: '商机已删除' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 检查到期商机并发送提醒
async function checkExpiredBusinesses() {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const todayStr = today.toISOString().split('T')[0];
        
        // 查找今天到期的商机
        const expiredBusinesses = await Business.find({
            deadline: todayStr,
            status: 'in-progress'
        });
        
        if (expiredBusinesses.length > 0) {
            console.log(`📅 发现 ${expiredBusinesses.length} 个到期商机`);
            
            for (const business of expiredBusinesses) {
                const dateStr = formatDateChinese(business.deadline);
                const emailSubject = `【到期提醒】${dateStr} - ${business.title}`;
                await sendEmail(emailSubject, business, '到期');
            }
        }
    } catch (error) {
        console.error('检查到期商机失败:', error);
    }
}

// 每天早上9点检查到期商机
function scheduleExpiryCheck() {
    const now = new Date();
    const scheduledTime = new Date();
    scheduledTime.setHours(9, 0, 0, 0);
    
    // 如果今天9点已过，设置为明天9点
    if (now > scheduledTime) {
        scheduledTime.setDate(scheduledTime.getDate() + 1);
    }
    
    const timeUntilCheck = scheduledTime - now;
    
    setTimeout(() => {
        checkExpiredBusinesses();
        // 之后每24小时检查一次
        setInterval(checkExpiredBusinesses, 24 * 60 * 60 * 1000);
    }, timeUntilCheck);
    
    console.log(`⏰ 到期检查已安排，下次检查时间: ${scheduledTime.toLocaleString('zh-CN')}`);
}

// 服务器端口
const PORT = process.env.PORT || 3000;

// 启动服务器
server.listen(PORT, '0.0.0.0', () => {
    console.log(`========================================`);
    console.log(`服务器运行在 http://localhost:${PORT}`);
    console.log(`API地址: http://localhost:${PORT}/api`);
    console.log(`Socket.io地址: ws://localhost:${PORT}`);
    console.log(`前端页面: http://localhost:${PORT}/`);
    console.log(`数据库: SJPD`);
    console.log(`邮件通知: 已启用`);
    console.log(`发件邮箱: ${emailConfig.auth.user}`);
    console.log(`收件人数量: ${emailRecipients.length}`);
    console.log(`========================================`);
    
    // 启动到期检查
    scheduleExpiryCheck();
    
    // 启动邮件监听服务
    try {
        initEmailListener(Business);
        console.log('📧 邮件自动创建商机服务已启动');
        console.log(`📬 监听邮箱: AISJPD@foxmail.com`);
    } catch (error) {
        console.error('❌ 邮件监听服务启动失败:', error);
    }
});

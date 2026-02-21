// 邮件监听和自动创建商机模块
const Imap = require('imap');
const { simpleParser } = require('mailparser');

// 收件邮箱配置
const imapConfig = {
    user: 'AISJPD@foxmail.com',
    password: 'fehhfkngvobubhbi',
    host: 'imap.qq.com',
    port: 993,
    tls: true,
    tlsOptions: { rejectUnauthorized: false }
};

// 发件人邮箱映射规则
const senderMapping = {
    'zhangf1.sh@chinatelecom.cn': { category: 'basic', assignee: '张帆' },
    'shenluyi.sh@chinatelecom.cn': { category: 'innovation', assignee: '沈璐祎' },
    'panhui.sh@chinatelecom.cn': { category: 'major', assignee: '潘辉' },
    'gaoxuan.sh@chinatelecom.cn': { category: 'major', assignee: '高璇' },
    'yangpyx@chinatelecom.cn': { category: 'innovation', assignee: '杨潘宇枭' },
    'yuyinying.sh@chinatelecom.cn': { category: 'basic', assignee: '俞胤颖' },
    'zhoudingli.sh@chinatelecom.cn': { category: 'basic', assignee: '周丁立' }
};

// 初始化IMAP连接
function initEmailListener(Business) {
    const imap = new Imap(imapConfig);

    function openInbox(cb) {
        imap.openBox('INBOX', false, cb);
    }

    imap.once('ready', function() {
        console.log('📧 邮件监听服务已启动');
        console.log('📬 监听邮箱:', imapConfig.user);
        openInbox(function(err, box) {
            if (err) {
                console.error('打开收件箱失败:', err);
                return;
            }
            console.log('✅ 收件箱已打开，等待新邮件...');
        });
    });

    imap.once('error', function(err) {
        console.error('❌ IMAP错误:', err);
    });

    imap.once('end', function() {
        console.log('📧 邮件监听连接已关闭');
    });

    // 监听新邮件
    imap.on('mail', function(numNewMsgs) {
        console.log(`📨 收到 ${numNewMsgs} 封新邮件`);
        
        openInbox(function(err, box) {
            if (err) {
                console.error('打开收件箱失败:', err);
                return;
            }

            // 获取未读邮件
            imap.search(['UNSEEN'], function(err, results) {
                if (err) {
                    console.error('搜索邮件失败:', err);
                    return;
                }

                if (results.length === 0) {
                    console.log('没有未读邮件');
                    return;
                }

                console.log(`找到 ${results.length} 封未读邮件`);

                const fetch = imap.fetch(results, { bodies: '' });

                fetch.on('message', function(msg, seqno) {
                    console.log(`处理邮件 #${seqno}`);

                    msg.on('body', function(stream, info) {
                        simpleParser(stream, async (err, parsed) => {
                            if (err) {
                                console.error('解析邮件失败:', err);
                                return;
                            }

                            try {
                                await processEmail(parsed, Business);
                                
                                // 标记为已读
                                imap.addFlags(results, ['\\Seen'], function(err) {
                                    if (err) {
                                        console.error('标记已读失败:', err);
                                    } else {
                                        console.log('✅ 邮件已标记为已读');
                                    }
                                });
                            } catch (error) {
                                console.error('处理邮件时出错:', error);
                            }
                        });
                    });
                });

                fetch.once('error', function(err) {
                    console.error('获取邮件失败:', err);
                });

                fetch.once('end', function() {
                    console.log('✅ 邮件处理完成');
                });
            });
        });
    });

    imap.connect();

    return imap;
}

// 处理邮件并创建商机
async function processEmail(parsed, Business) {
    try {
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('📧 开始处理邮件');
        console.log('发件人:', parsed.from.text);
        console.log('主题:', parsed.subject);
        
        // 提取发件人邮箱
        const fromEmail = parsed.from.value[0].address.toLowerCase();
        console.log('发件人邮箱:', fromEmail);

        // 根据发件人邮箱匹配规则
        const mapping = senderMapping[fromEmail];
        
        if (!mapping) {
            console.log('⚠️  未找到发件人映射规则，使用默认值');
        }

        // 提取邮件正文（纯文本）
        let description = parsed.text || '';
        
        // 如果没有纯文本，尝试从HTML中提取
        if (!description && parsed.html) {
            description = parsed.html.replace(/<[^>]*>/g, '').trim();
        }

        // 清理描述内容
        description = description.trim();

        // 构建商机数据
        const businessData = {
            category: mapping ? mapping.category : 'basic',
            title: parsed.subject || '未命名商机',
            description: description,
            wpsLink: '',
            priority: 'must', // 默认必拜访
            status: 'in-progress',
            assignee: mapping ? mapping.assignee : '',
            deadline: getDefaultDeadline(), // 默认3个月后
            date: getCurrentDate(),
            completed: false
        };

        console.log('📋 商机数据:');
        console.log('  标题:', businessData.title);
        console.log('  类别:', businessData.category);
        console.log('  负责人:', businessData.assignee);
        console.log('  描述长度:', description.length, '字符');

        // 创建商机
        const newBusiness = new Business(businessData);
        const savedBusiness = await newBusiness.save();

        console.log('✅ 商机创建成功! ID:', savedBusiness._id);
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

        return savedBusiness;
    } catch (error) {
        console.error('❌ 创建商机失败:', error);
        throw error;
    }
}

// 获取当前日期
function getCurrentDate() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

// 获取默认截止日期（3个月后的最后一天）
function getDefaultDeadline() {
    const date = new Date();
    date.setMonth(date.getMonth() + 3);
    date.setMonth(date.getMonth() + 1, 1);
    date.setDate(date.getDate() - 1);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

module.exports = { initEmailListener, senderMapping };

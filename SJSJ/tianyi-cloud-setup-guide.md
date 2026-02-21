# 天翼云配置手册

## 1. 简介

本手册将指导您如何在天翼云上配置和部署松江电信商机派单管理统一门户的后端服务，实现手机端和Web端的数据同步功能。

## 2. 环境要求

- 天翼云弹性云主机（ECS）：建议使用2核4G以上配置，操作系统选择Ubuntu 20.04 LTS
- 天翼云MongoDB数据库服务或自建MongoDB
- 网络环境：确保云主机和数据库之间可以正常通信

## 3. 天翼云主机配置

### 3.1 创建弹性云主机

1. 登录天翼云控制台，进入弹性云主机（ECS）服务页面
2. 点击「创建云主机」按钮，进入云主机配置页面
3. 选择以下配置：
   - 区域：选择靠近您业务的区域
   - 可用区：默认即可
   - 镜像：Ubuntu 20.04 LTS 64位
   - 规格：推荐2核4G或更高配置
   - 存储：系统盘40G SSD
   - 网络：选择或创建VPC网络，确保公网IP可访问
   - 安全组：创建新安全组，开放22（SSH）、3000（后端服务）、27017（MongoDB）端口
4. 设置登录密码或使用密钥对
5. 点击「立即购买」完成云主机创建

### 3.2 登录云主机

使用SSH工具（如PuTTY或Xshell）登录云主机：

```bash
ssh root@your-public-ip
```

输入密码后即可登录到云主机。

## 4. Node.js环境安装

### 4.1 安装Node.js

在云主机上执行以下命令安装Node.js 18 LTS版本：

```bash
# 更新系统包
apt update && apt upgrade -y

# 安装Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt install -y nodejs

# 验证安装
node -v
npm -v
```

### 4.2 安装PM2进程管理工具

```bash
npm install -g pm2
```

## 5. MongoDB数据库配置

### 5.1 安装MongoDB

在云主机上执行以下命令安装MongoDB Community Edition：

```bash
# 导入MongoDB GPG密钥
wget -qO - https://www.mongodb.org/static/pgp/server-7.0.asc | apt-key add -

# 添加MongoDB源
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/7.0 multiverse" | tee /etc/apt/sources.list.d/mongodb-org-7.0.list

# 更新包列表并安装MongoDB
apt update
apt install -y mongodb-org

# 启动MongoDB服务
systemctl start mongod

# 设置开机自启
systemctl enable mongod

# 验证MongoDB是否正常运行
systemctl status mongod
```

### 5.2 配置MongoDB

1. 登录MongoDB：

```bash
mongosh
```

2. 创建数据库和用户：

```javascript
// 创建数据库
use sjsj-business-portal

// 创建用户（可选，提高安全性）
db.createUser({
  user: "sjsjuser",
  pwd: "your-password",
  roles: [
    { role: "readWrite", db: "sjsj-business-portal" }
  ]
})

// 退出MongoDB
quit()
```

## 6. 后端服务部署

### 6.1 下载项目代码

```bash
# 安装Git
apt install -y git

# 克隆项目代码
git clone https://github.com/zhujy189-Jay/SJSJ.git

# 进入项目目录
cd SJSJ
```

### 6.2 安装依赖

```bash
# 安装项目依赖
npm install
```

### 6.3 配置环境变量（可选）

创建`.env`文件，配置以下环境变量：

```bash
# 编辑.env文件
nano .env
```

添加以下内容：

```
PORT=3000
MONGODB_URI=mongodb://localhost:27017/sjsj-business-portal
```

按`Ctrl+O`保存，`Ctrl+X`退出。

### 6.4 启动后端服务

使用PM2启动后端服务：

```bash
# 启动服务
pm start

# 或使用PM2启动（推荐）
pm2 start server.js --name "sjsj-business-portal"

# 设置PM2开机自启
pm2 startup
pm2 save
```

### 6.5 验证后端服务

```bash
# 检查服务状态
pm2 status

# 查看服务日志
pm2 logs sjsj-business-portal
```

## 7. 安全组配置

确保天翼云安全组已开放以下端口：

1. 22（SSH）：用于远程登录云主机
2. 3000（后端服务）：用于前端访问后端API
3. 27017（MongoDB）：用于后端服务连接数据库

配置步骤：

1. 登录天翼云控制台，进入弹性云主机服务页面
2. 点击左侧菜单「安全组」
3. 选择您的云主机所在的安全组，点击「配置规则」
4. 添加以下入站规则：
   - 端口：22，协议：TCP，源地址：0.0.0.0/0
   - 端口：3000，协议：TCP，源地址：0.0.0.0/0
   - 端口：27017，协议：TCP，源地址：0.0.0.0/0（或仅允许云主机内网IP）
5. 点击「确定」保存配置

## 8. 前端配置修改

### 8.1 修改API地址

在前端代码中修改`business-portal.js`文件，将`API_BASE_URL`替换为您的云主机公网IP：

```javascript
// API配置
const API_BASE_URL = 'http://your-tianyi-cloud-server-ip:3000'; // 天翼云服务器地址
```

### 8.2 重新部署前端

将修改后的前端代码重新部署到Vercel或其他静态网站托管服务。

## 9. 测试和验证

### 9.1 测试API接口

使用Postman或curl工具测试后端API接口：

```bash
# 测试获取所有商机
curl http://your-tianyi-cloud-server-ip:3000/api/businesses

# 测试创建商机
curl -X POST -H "Content-Type: application/json" -d '{"category":"basic","title":"测试商机","description":"测试描述","priority":"must","status":"in-progress","date":"2023-10-01","completed":false}' http://your-tianyi-cloud-server-ip:3000/api/businesses
```

### 9.2 测试数据同步

1. 在Web端打开商机管理门户
2. 创建或更新一条商机
3. 在手机端打开同一网址
4. 验证数据是否实时同步

## 10. 常见问题排查

### 10.1 后端服务无法启动

- 检查MongoDB是否正常运行：`systemctl status mongod`
- 检查端口是否被占用：`netstat -tlnp | grep 3000`
- 查看服务日志：`pm2 logs sjsj-business-portal`

### 10.2 前端无法连接后端

- 检查云主机安全组是否开放3000端口
- 检查前端代码中的API地址是否正确
- 检查网络连接是否正常

### 10.3 数据无法同步

- 检查Socket.io连接是否正常
- 查看浏览器控制台是否有错误信息
- 检查后端服务日志

## 11. 维护和更新

### 11.1 备份数据库

定期备份MongoDB数据库：

```bash
# 备份数据库
mongodump --db sjsj-business-portal --out /backup/$(date +%Y%m%d)
```

### 11.2 更新后端服务

```bash
# 进入项目目录
cd SJSJ

# 拉取最新代码
git pull origin master

# 安装新依赖（如果有）
npm install

# 重启服务
pm2 restart sjsj-business-portal
```

## 12. 联系方式

如果您在配置过程中遇到任何问题，请联系：

- 技术支持：[您的联系方式]
- 文档更新：[您的联系方式]

---

**版本信息**：
- 版本号：1.0
- 发布日期：2023-10-01
- 最后更新：2023-10-01

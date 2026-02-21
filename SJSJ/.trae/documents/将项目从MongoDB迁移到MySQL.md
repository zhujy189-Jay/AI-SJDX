## 《天翼云配置手册》检查与调整建议

### 一、手册评估

根据您已有的环境（天翼云主机、Ubuntu系统、宝塔面板、Docker），当前手册的大部分内容是适用的，但存在一些可以优化的地方，特别是可以利用宝塔面板和Docker来简化部署过程。

### 二、具体调整建议

#### 1. 跳过云主机创建（已完成）
- 手册第3.1节「创建弹性云主机」可以跳过，因为您已经拥有云主机
- 手册第3.2节「登录云主机」仍然适用

#### 2. Node.js环境安装（优化）
- 建议使用宝塔面板安装Node.js，更方便管理
- 路径：宝塔面板 > 软件商店 > 搜索「Node.js」 > 选择18.x LTS版本安装
- 同时安装PM2管理器，用于进程管理

#### 3. MongoDB数据库配置（多种选择）

**选项1：通过宝塔面板安装MongoDB（推荐）**
- 路径：宝塔面板 > 软件商店 > 搜索「MongoDB」 > 安装5.0或6.0版本
- 配置：宝塔面板 > 数据库 > MongoDB > 添加数据库

**选项2：使用Docker安装MongoDB**
```bash
docker run -d \
  --name mongodb \
  -p 27017:27017 \
  -v mongodb_data:/data/db \
  -e MONGO_INITDB_ROOT_USERNAME=root \
  -e MONGO_INITDB_ROOT_PASSWORD=your-password \
  mongodb/mongodb-community-server:6.0-ubuntu2004
```

**选项3：按手册命令行安装（兼容）**
- 手册第5节的命令行安装方式仍然适用

#### 4. 后端服务部署（优化）

**建议使用宝塔面板部署Node.js项目**
- 路径：宝塔面板 > 网站 > Node项目 > 添加项目
- 配置：
  - 项目目录：选择项目代码目录
  - 项目名称：填写项目名称
  - 启动选项：选择package.json中的start脚本
  - Node版本：选择已安装的版本
- 优势：可视化管理，自动配置PM2，便于监控和重启

**或使用Docker部署（可选）**
- 创建Dockerfile
- 构建和运行容器

#### 5. 安全组配置（保持不变）
- 手册第7节仍然适用
- 确保开放22（SSH）、3000（后端服务）、27017（MongoDB）端口

#### 6. 前端配置修改（保持不变）
- 手册第8节仍然适用
- 修改business-portal.js中的API_BASE_URL

#### 7. 测试和验证（保持不变）
- 手册第9节仍然适用

#### 8. 常见问题排查（优化）
- 建议使用宝塔面板的日志功能查看服务状态
- 路径：宝塔面板 > 网站 > Node项目 > 日志

### 三、推荐部署流程

1. **登录云主机**：使用SSH工具登录
2. **安装/配置环境**：
   - 通过宝塔面板安装Node.js、PM2管理器、MongoDB
   - 或使用Docker安装MongoDB
3. **下载项目代码**：按手册第6.1节执行
4. **部署后端服务**：
   - 通过宝塔面板添加Node项目
   - 配置环境变量（MONGODB_URI等）
   - 启动项目
5. **配置安全组**：按手册第7节执行
6. **修改前端配置**：按手册第8节执行
7. **测试验证**：按手册第9节执行

### 四、Docker部署额外建议

如果您选择使用Docker部署，可以创建以下文件：

**Dockerfile**：
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

**docker-compose.yml**：
```yaml
version: '3'
services:
  app:
    build: .
    ports:
      - "3000:3000"
    depends_on:
      - mongodb
    environment:
      - MONGODB_URI=mongodb://root:your-password@mongodb:27017/sjsj-business-portal
  mongodb:
    image: mongodb/mongodb-community-server:6.0-ubuntu2004
    ports:
      - "27017:27017"
    volumes:
      - mongodb_data:/data/db
    environment:
      - MONGO_INITDB_ROOT_USERNAME=root
      - MONGO_INITDB_ROOT_PASSWORD=your-password
volumes:
  mongodb_data:
```

### 五、优势总结

1. **利用宝塔面板**：简化环境安装和项目管理
2. **支持Docker部署**：提高环境一致性和部署效率
3. **保持核心流程**：手册的核心部署逻辑仍然适用
4. **优化管理方式**：使用可视化工具管理服务，降低维护成本

### 六、结论

当前手册是适用的，但可以根据您已有的环境进行优化，特别是利用宝塔面板和Docker来简化部署过程。按照调整后的流程，您应该能够顺利部署项目。
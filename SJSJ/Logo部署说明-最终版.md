# ✅ Logo添加 - 最终部署说明

## 📝 已完成的修改

### 修改的文件（本地）

1. ✅ **index.html** - 已添加logo图片标签
2. ✅ **business-portal.css** - 已添加logo样式

---

## 🚀 立即部署步骤

### 步骤1：确认logo文件
本地文件：`D:\Trea Proj\SJSJ\logo.png`
- ✅ 文件已存在

### 步骤2：上传文件到服务器

**通过宝塔面板上传以下3个文件：**

```
需要上传的文件：
├── index.html              ← 已修改（添加了logo标签）
├── business-portal.css     ← 已修改（添加了logo样式）
└── logo.png                ← 新增（logo图片文件）
```

**上传位置：** `/www/wwwroot/sjpd/`

### 步骤3：验证文件
上传后，确保服务器上有以下文件：
```
/www/wwwroot/sjpd/
├── index.html              ✅
├── business-portal.css     ✅
├── business-portal.js      ✅
├── server.js               ✅
├── logo.png                ✅ (新增)
└── package.json
```

### 步骤4：清除缓存并测试
1. 打开浏览器
2. 按 `Ctrl + Shift + Delete` 清除缓存
3. 或直接按 `Ctrl + F5` 强制刷新
4. 访问：http://121.237.181.74:3000

---

## 🎯 预期效果

### 成功显示的样子：
```
┌────────────────────────────────────────────────┐
│ [中国电信Logo] 松江电信商机派单管理统一门户      │
│ ⚠️ 暂无最新商机更新                            │
└────────────────────────────────────────────────┘
```

### Logo特性：
- 📍 位置：标题左侧
- 📏 大小：60px高（桌面端），50px高（移动端）
- ✨ 效果：带阴影，鼠标悬停时轻微放大
- 📱 响应式：移动端自动调整布局

---

## ⚠️ 如果logo仍然不显示

### 检查清单：

**1. 检查文件是否上传成功**
```bash
# SSH登录服务器后执行
ls -lh /www/wwwroot/sjpd/logo.png
```

**2. 检查文件权限**
```bash
chmod 644 /www/wwwroot/sjpd/logo.png
```

**3. 检查浏览器控制台**
- 按 F12 打开开发者工具
- 切换到 Console 标签
- 查看是否有 404 错误（logo.png not found）

**4. 检查网络请求**
- 按 F12 打开开发者工具
- 切换到 Network 标签
- 刷新页面
- 查找 logo.png 请求
- 查看状态码（应该是 200）

**5. 强制刷新**
```
Windows: Ctrl + F5
Mac: Cmd + Shift + R
```

---

## 🔧 故障排除

### 问题1：显示图片加载失败图标
**原因：** logo.png文件未上传或路径错误
**解决：** 确认logo.png在项目根目录

### 问题2：logo太大或太小
**解决：** 修改CSS中的height值
```css
.banner-logo {
    height: 80px;  /* 调整这个值 */
}
```

### 问题3：logo位置不对
**解决：** 检查CSS中的flex布局
```css
.banner-header {
    display: flex;
    align-items: center;  /* 垂直居中 */
    gap: 1.5rem;          /* 间距 */
}
```

---

## 📂 文件内容确认

### index.html 关键部分：
```html
<div class="banner-header">
    <img src="logo.png" alt="中国电信logo" class="banner-logo">
    <h1 class="banner-title">松江电信商机派单管理统一门户</h1>
</div>
```

### business-portal.css 关键部分：
```css
.banner-header {
    display: flex;
    align-items: center;
    gap: 1.5rem;
    margin-bottom: 1rem;
}

.banner-logo {
    height: 60px;
    width: auto;
    filter: drop-shadow(2px 2px 4px rgba(0, 0, 0, 0.2));
    transition: transform 0.3s ease;
}
```

---

## ✅ 部署完成后

如果一切正常，您应该能看到：
1. ✅ Logo显示在页面顶部
2. ✅ Logo和标题水平排列
3. ✅ 鼠标悬停时logo有放大效果
4. ✅ 移动端自动调整布局

---

## 📞 需要帮助？

如果上传后仍然看不到logo，请提供：
1. 浏览器F12控制台的错误信息（截图）
2. Network标签中logo.png的请求状态
3. 服务器上logo.png文件的路径确认

我会帮您进一步排查！

---

**现在请上传这3个文件到服务器，然后刷新页面查看效果！** 🚀

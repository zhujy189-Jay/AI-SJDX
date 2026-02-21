# Logo添加说明

## 📝 已完成的修改

### 1. HTML结构修改（index.html）

在banner区域添加了logo：

```html
<header class="banner">
    <div class="banner-content">
        <div class="banner-header">
            <img src="logo.png" alt="中国电信logo" class="banner-logo">
            <h1 class="banner-title">松江电信商机派单管理统一门户</h1>
        </div>
        <div class="banner-notification">
            ...
        </div>
    </div>
</header>
```

### 2. CSS样式添加（business-portal.css）

添加了以下样式：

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

.banner-logo:hover {
    transform: scale(1.05);
}

.banner-title {
    font-size: 2.5rem;
    font-weight: 700;
    text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.2);
    flex: 1;
    margin: 0;
}
```

### 3. 响应式设计

在小屏幕上，logo会自动调整：

```css
@media (max-width: 768px) {
    .banner-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 1rem;
    }
    
    .banner-logo {
        height: 50px;
    }
    
    .banner-title {
        font-size: 1.8rem;
    }
}
```

---

## 🎨 设计说明

### Logo位置
- **位置**：顶部Banner左侧
- **高度**：60px（桌面端），50px（移动端）
- **效果**：阴影效果，鼠标悬停时轻微放大

### 布局方式
- 使用Flexbox布局
- Logo和标题水平排列
- 在移动端自动切换为垂直排列

---

## 📂 需要准备的文件

### Logo图片文件
**文件名：** `logo.png`

**要求：**
- 格式：PNG（支持透明背景）
- 建议尺寸：200px × 60px 或更高分辨率
- 背景：透明或白色
- 位置：放在项目根目录

**可选格式：**
- `logo.svg` - 矢量图（推荐，缩放不失真）
- `logo.jpg` - 如果不需要透明背景

---

## 🚀 部署步骤

### 1. 准备Logo文件
从您提供的图片中提取中国电信logo，保存为 `logo.png`

### 2. 上传文件到服务器
通过宝塔面板上传以下文件到项目目录：
- ✅ `index.html`（已修改）
- ✅ `business-portal.css`（已修改）
- ✅ `logo.png`（新增）

### 3. 文件结构
```
/www/wwwroot/sjpd/
├── index.html              ← 已修改
├── business-portal.css     ← 已修改
├── business-portal.js
├── server.js
├── logo.png                ← 新增（需要上传）
└── ...
```

### 4. 测试
- 清除浏览器缓存（Ctrl + F5）
- 访问 http://121.237.181.74:3000
- 检查logo是否正常显示

---

## 🎯 效果预览

### 桌面端
```
+--------------------------------------------------+
|  [Logo图标]  松江电信商机派单管理统一门户          |
|  ⚠️ 暂无最新商机更新                              |
+--------------------------------------------------+
```

### 移动端
```
+-------------------------+
|  [Logo图标]              |
|  松江电信商机派单         |
|  管理统一门户            |
|  ⚠️ 暂无最新商机更新     |
+-------------------------+
```

---

## 🔧 自定义选项

### 调整Logo大小
修改CSS中的height值：

```css
.banner-logo {
    height: 80px;  /* 改为更大 */
}
```

### 调整Logo位置
如果想让logo居中显示：

```css
.banner-header {
    justify-content: center;  /* 居中对齐 */
}
```

### 使用SVG格式
如果使用SVG格式的logo：

```html
<img src="logo.svg" alt="中国电信logo" class="banner-logo">
```

---

## ⚠️ 注意事项

1. **Logo文件名必须是 `logo.png`**（或修改HTML中的src属性）
2. **确保logo文件与index.html在同一目录**
3. **如果logo不显示，检查文件路径和文件名大小写**
4. **建议使用透明背景的PNG格式**

---

## 📞 如需调整

如果需要调整logo的：
- 大小
- 位置
- 样式
- 动画效果

请告诉我具体需求，我会帮您修改CSS样式。

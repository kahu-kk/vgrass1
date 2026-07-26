# 服装门店消费者画像分析系统 Demo

## 功能简介

这是一个基于AI视觉识别的服装消费者画像分析系统，支持：

- 📷 **批量图片上传**：批量上传门店顾客穿搭照片
- 🤖 **AI智能分析**：自动识别8个维度的消费者特征（年龄段、穿着品类、主色彩、穿衣风格、色彩搭配、体型特征、视觉亮点、穿搭完整度）
- 👥 **多门店管理**：支持创建多个门店，分别管理不同门店数据
- 📊 **多门店对比**：支持2-4个门店的客群差异化对比分析
- ✅ **人工复核流程**：AI无法识别的图片自动进入人工复核
- 📈 **数据可视化**：丰富的ECharts图表展示
- 📋 **报告导出**：支持单门店完整报告、多门店对比报告导出
- 📚 **历史档案**：自动保存分析历史，可随时查看

---

## 🚀 快速开始（本地运行）

### 方式一：一键启动（推荐）

#### Windows 用户：
1. 双击 `启动服务.bat` 文件
2. 等待服务启动
3. 浏览器会自动打开，或手动访问：http://localhost:8080/fashion-portrait-demo.html

#### Mac/Linux 用户：
1. 打开终端，进入项目目录
2. 执行：`chmod +x 启动服务.command && ./启动服务.command`
3. 浏览器访问：http://localhost:8080/fashion-portrait-demo.html

### 方式二：手动启动

如果没有Python环境，也可以用其他方式：

**使用Python（推荐）：**
```bash
# 进入项目目录
cd fashion-portrait-demo

# 启动服务器（Python 3）
python -m http.server 8080
# 或 Python 2
python -m SimpleHTTPServer 8080
```

**使用Node.js：**
```bash
npx http-server -p 8080
```

**使用VS Code：**
安装 Live Server 插件，右键点击 `fashion-portrait-demo.html` → "Open with Live Server"

---

## 🌐 分享给他人使用

### 方案一：打包文件分享（最简单）

1. 将整个 `fashion-portrait-demo` 文件夹打包成ZIP
2. 发送给对方
3. 对方解压后：
   - 有Python环境：双击 `启动服务.bat`（Windows）或运行 `启动服务.command`（Mac）
   - 无Python环境：可以直接双击 `fashion-portrait-demo.html` 在浏览器中打开（部分功能可能受限）

### 方案二：免费部署到公网（推荐用于正式分享）

#### 选项1：Vercel（推荐，无需账号也可部署）

1. 访问 https://vercel.com/new
2. 上传整个项目文件夹（拖拽上传）
3. 等待部署完成，获得公网链接
4. 分享链接给他人即可访问

#### 选项2：Netlify Drop（最简单）

1. 访问 https://app.netlify.com/drop
2. 将整个 `fashion-portrait-demo` 文件夹拖拽到页面上
3. 等待30秒，自动生成公网链接
4. 可以自定义站点名称

#### 选项3：GitHub Pages

1. 将项目上传到GitHub仓库
2. 在仓库 Settings → Pages 中启用GitHub Pages
3. 选择main分支作为源
4. 等待几分钟后即可通过 `https://你的用户名.github.io/仓库名/` 访问

#### 选项4：Cloudflare Pages

1. 访问 https://pages.cloudflare.com
2. 登录后选择"直接上传"
3. 上传项目文件夹
4. 获得公网链接

### 方案三：临时内网穿透（临时分享给他人测试）

如果想在自己电脑上运行并临时分享给他人访问：

**使用ngrok：**
```bash
# 1. 下载ngrok：https://ngrok.com/download
# 2. 启动本地服务（端口8080）
python -m http.server 8080
# 3. 新开一个终端，运行：
ngrok http 8080
# 4. ngrok会生成一个公网链接，如 https://xxxx.ngrok.io
# 5. 他人通过 https://xxxx.ngrok.io/fashion-portrait-demo.html 即可访问
```

**使用cpolar（国内推荐）：**
```bash
# 1. 下载cpolar：https://www.cpolar.com/
# 2. 启动本地服务后运行：
cpolar http 8080
```

---

## ⚙️ API配置说明

本系统支持多种AI视觉模型进行图片分析，首次使用需要配置API密钥：

### 支持的模型：

1. **智谱AI GLM-4V-Flash**（推荐，免费额度充足）
   - 注册地址：https://open.bigmodel.cn/
   - 获取API Key后在系统设置中配置

2. **其他兼容OpenAI格式的模型**
   - 支持自定义API端点和模型名称

### 配置步骤：
1. 点击右上角「API设置」按钮
2. 选择服务商并输入API Key
3. 点击「测试连接」确认配置成功
4. 开始上传图片进行分析

---

## 📁 文件结构

```
fashion-portrait-demo/
├── fashion-portrait-demo.html  # 主页面（直接可打开）
├── 启动服务.bat                 # Windows一键启动脚本
├── 启动服务.command             # Mac/Linux一键启动脚本
├── README.md                   # 本说明文档
├── assets/
│   ├── app.js                  # 核心应用逻辑
│   └── charts.js               # 图表渲染
└── _shared/
    └── js/
        ├── echarts.min.js      # ECharts图表库
        └── mermaid.min.js      # 流程图（可选）
```

---

## 💡 使用提示

1. **浏览器建议**：使用Chrome、Edge、Firefox等现代浏览器
2. **图片要求**：支持JPG、PNG、WebP等格式，单张不超过20MB
3. **数据存储**：所有分析数据保存在浏览器本地（localStorage），清除浏览器数据会丢失
4. **导出报告**：导出的HTML报告是独立文件，可以单独保存和分享

---

## 🔧 常见问题

**Q: 双击HTML文件打开后API请求失败？**
A: 这是因为浏览器的CORS安全限制。请使用启动脚本启动本地服务器，或部署到公网后使用。

**Q: 如何备份数据？**
A: 数据保存在浏览器localStorage中，可以通过导出报告功能保存分析结果。

**Q: 支持多少张图片批量分析？**
A: 建议一次不超过50张，取决于API服务商的并发限制。

---

## 技术栈

- 纯前端实现：HTML + CSS + JavaScript（无需后端服务器）
- 图表库：ECharts 5
- AI接口：兼容OpenAI Vision API格式
- 数据存储：浏览器LocalStorage

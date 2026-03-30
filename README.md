# 小红书助手 Chrome 插件

> 📕 小红书内容增强插件 - 一键提取、收藏、分析小红书笔记

## ✨ 功能特性

- 📋 **一键提取笔记** — 自动提取标题、正文、图片、作者信息
- ⭐ **收藏管理** — 本地收藏笔记，支持导出 JSON
- 🛠️ **文案工具** — 转换小红书风格、自动加表情、生成话题标签
- 🖼️ **悬浮工具栏** — 在小红书页面显示快捷操作栏
- 📤 **右键菜单** — 右键选中文字/图片快速收藏

## 📦 安装方法

### 开发者模式安装（推荐）

1. 打开 Chrome，地址栏输入 `chrome://extensions/`
2. 右上角开启 **开发者模式**
3. 点击 **加载已解压的扩展程序**
4. 选择本项目文件夹
5. 安装完成！

## 📁 项目结构

```
chrome-extension/
├── manifest.json      # 插件配置文件
├── popup.html         # 弹窗界面
├── popup.js           # 弹窗逻辑
├── background.js      # 后台 Service Worker
├── content.js         # 注入小红书页面的脚本
├── content.css        # 注入样式（悬浮工具栏）
├── icons/             # 插件图标
│   ├── icon16.png
│   ├── icon32.png
│   ├── icon48.png
│   └── icon128.png
└── README.md
```

## 🚀 使用方法

1. 打开任意小红书笔记页面
2. 点击浏览器右上角插件图标
3. 使用各功能按钮操作

## 🔧 开发

```bash
git clone https://github.com/YOUR_USERNAME/xhs-chrome-extension.git
cd xhs-chrome-extension
# 在 Chrome 中加载即可，无需构建
```

## 📄 License

MIT License · 二蛋出品 🥚

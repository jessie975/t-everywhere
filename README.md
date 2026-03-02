# T-Everywhere

一个全局翻译桌面应用，支持在任何地方快速唤醒并进行中英文互译。

## 功能特性

- 🚀 全局快捷键唤醒（macOS: `Command+Shift+T`, Windows/Linux: `Ctrl+Shift+T`）
- 🎯 类似 Spotlight 的简洁界面
- 🔄 自动识别输入语言（中文/英文）
- 📋 一键复制翻译结果
- 🎨 毛玻璃效果，美观现代

## 快速开始

### 安装依赖

```bash
npm install
```

### 配置翻译 API

在使用前，需要配置有道翻译 API 密钥：

1. 访问 [有道智云](https://ai.youdao.com/) 注册账号并创建应用
2. 获取应用ID（APP Key）和应用密钥（APP Secret）
3. 编辑 `config.json` 文件，填入你的密钥：

```json
{
  "translation": {
    "provider": "youdao",
    "youdao": {
      "appKey": "你的应用ID",
      "appSecret": "你的应用密钥"
    }
  }
}
```

详细配置说明请查看：[有道翻译 API 配置指南](./docs/YOUDAO_API_SETUP.md)

### 运行应用

```bash
npm start
```

### 开发模式（带日志）

```bash
npm run dev
```

## 使用方法

1. 启动应用后，按 `Command+Shift+T`（macOS）或 `Ctrl+Shift+T`（Windows/Linux）唤醒输入框
2. 输入要翻译的文本
3. 按回车键查看翻译结果
4. 点击复制按钮或直接选中文本进行复制
5. 再次按快捷键关闭窗口

## 配置

项目根目录下的 `config.json` 文件可以自定义以下设置：

```json
{
  "languages": {
    "primary": "zh",      // 主要语言（中文）
    "secondary": "en"     // 次要语言（英文）
  },
  "shortcut": {
    "darwin": "Command+Shift+T",  // macOS 快捷键
    "win32": "Ctrl+Shift+T",      // Windows 快捷键
    "linux": "Ctrl+Shift+T"       // Linux 快捷键
  },
  "window": {
    "width": 600,         // 窗口宽度
    "height": 80,         // 初始窗口高度
    "positionY": 0.3      // 窗口垂直位置（屏幕高度的 30%）
  },
  "translation": {
    "provider": "mock",   // 翻译服务提供商（目前为模拟数据）
    "apiKey": ""          // API 密钥
  }
}
```

## TODO

- [x] 接入真实的翻译 API（有道翻译）
- [ ] 添加设置界面，支持自定义语言对
- [ ] 添加翻译历史记录
- [ ] 支持更多翻译服务（Google Translate、DeepL、百度翻译）
- [ ] 优化语言检测算法
- [ ] 添加快捷键自定义功能
- [ ] 添加应用图标和托盘菜单

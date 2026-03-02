# 有道翻译 API 配置指南

## 获取有道翻译 API 密钥

### 1. 注册有道智云账号

访问 [有道智云](https://ai.youdao.com/) 并注册账号。

### 2. 创建应用

1. 登录后，进入控制台
2. 点击「应用管理」->「我的应用」->「创建应用」
3. 填写应用信息：
   - 应用名称：T-Everywhere（或任意名称）
   - 接入方式：选择「API」
   - 应用类别：选择「实用工具」
4. 提交后，系统会生成 **应用ID（APP Key）** 和 **应用密钥（APP Secret）**

### 3. 配置 API 密钥

打开项目根目录下的 `config.json` 文件，填入你的 API 密钥：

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

### 4. 重启应用

保存配置文件后，重启应用即可使用有道翻译服务。

## 免费额度

有道翻译 API 提供免费额度：
- 文本翻译：每月 100 万字符（实名认证后）
- 未认证用户：每小时 1000 字符

## 支持的语言

有道翻译支持以下语言代码：

- `zh-CHS`：中文（简体）
- `zh-CHT`：中文（繁体）
- `en`：英文
- `ja`：日语
- `ko`：韩语
- `fr`：法语
- `es`：西班牙语
- `pt`：葡萄牙语
- `it`：意大利语
- `ru`：俄语
- `de`：德语
- `ar`：阿拉伯语
- 更多语言请参考[官方文档](https://ai.youdao.com/DOCSIRMA/html/trans/api/wbfy/index.html)

## 修改语言对

如果想修改默认的翻译语言对，可以在 `config.json` 中修改：

```json
{
  "languages": {
    "primary": "zh-CHS",   // 主要语言
    "secondary": "en"      // 次要语言
  }
}
```

## 常见问题

### 1. 提示"签名检验失败"

- 检查 `appKey` 和 `appSecret` 是否正确
- 确保配置文件格式正确（JSON 格式）

### 2. 提示"访问频率受限"

- 免费用户有频率限制
- 可以升级为付费用户或等待限制解除

### 3. 提示"账户已经欠费"

- 检查有道智云账户余额
- 确认是否超出免费额度

## 技术支持

如有问题，请访问：
- [有道智云官方文档](https://ai.youdao.com/DOCSIRMA/html/trans/api/wbfy/index.html)
- [有道智云控制台](https://ai.youdao.com/console/)

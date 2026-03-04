const crypto = require('crypto');
const axios = require('axios');

class YoudaoTranslator {
  constructor(appKey, appSecret) {
    this.appKey = appKey;
    this.appSecret = appSecret;
    this.apiUrl = 'https://openapi.youdao.com/api';
  }

  // 生成签名
  generateSign(query, salt, curtime) {
    const input = query.length <= 20 ? query : query.substring(0, 10) + query.length + query.substring(query.length - 10);
    const signStr = this.appKey + input + salt + curtime + this.appSecret;
    return crypto.createHash('sha256').update(signStr).digest('hex');
  }

  // 翻译文本
  async translate(text, from = 'auto', to = 'auto') {
    if (!this.appKey || !this.appSecret) {
      throw new Error('请先配置有道翻译 API 密钥');
    }

    const salt = Date.now().toString();
    const curtime = Math.floor(Date.now() / 1000).toString();
    const sign = this.generateSign(text, salt, curtime);

    const params = {
      q: text,
      from: from,
      to: to,
      appKey: this.appKey,
      salt: salt,
      sign: sign,
      signType: 'v3',
      curtime: curtime
    };

    try {
      const response = await axios.post(this.apiUrl, null, {
        params: params,
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        timeout: 10000
      });

      if (response.data.errorCode === '0') {
        const result = {
          success: true,
          translation: response.data.translation.join('\n'),
          sourceLang: response.data.l.split('2')[0],
          targetLang: response.data.l.split('2')[1]
        };

        // 添加发音信息（如果有）
        if (response.data.basic) {
          if (response.data.basic.phonetic) {
            result.phonetic = response.data.basic.phonetic;
          }
          if (response.data.basic['us-phonetic']) {
            result.usPhonetic = response.data.basic['us-phonetic'];
          }
          if (response.data.basic['uk-phonetic']) {
            result.ukPhonetic = response.data.basic['uk-phonetic'];
          }
        }

        return result;
      } else {
        const errorMessages = {
          '101': 'APP ID 缺失',
          '102': '不支持的语言类型',
          '103': '翻译文本过长',
          '104': '不支持的API类型',
          '105': '不支持的签名类型',
          '106': '不支持的响应类型',
          '107': '不支持的传输加密类型',
          '108': 'APP ID 无效',
          '109': 'batchLog格式不正确',
          '110': '无相关服务的有效实例',
          '111': '开发者账号无效',
          '113': 'q不能为空',
          '201': '解密失败',
          '202': '签名检验失败',
          '203': '访问IP地址不在可访问IP列表',
          '301': '辞典查询失败',
          '302': '翻译查询失败',
          '303': '服务端的其它异常',
          '401': '账户已经欠费',
          '411': '访问频率受限'
        };

        const errorMsg = errorMessages[response.data.errorCode] || `翻译失败，错误码: ${response.data.errorCode}`;
        return {
          success: false,
          error: errorMsg
        };
      }
    } catch (error) {
      console.error('有道翻译 API 调用失败:', error);
      return {
        success: false,
        error: error.message || '网络请求失败'
      };
    }
  }
}

module.exports = YoudaoTranslator;

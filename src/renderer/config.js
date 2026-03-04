// 等待 DOM 完全加载后再执行
document.addEventListener('DOMContentLoaded', () => {
  const configForm = document.getElementById('configForm');
  const apiForm = document.getElementById('apiForm');
  const primaryLangSelect = document.getElementById('primaryLang');
  const secondaryLangSelect = document.getElementById('secondaryLang');
  const appKeyInput = document.getElementById('appKey');
  const appSecretInput = document.getElementById('appSecret');
  const cancelBtn = document.getElementById('cancelBtn');
  const messageDiv = document.getElementById('message');

  // 测试按钮是否可点击
  if (cancelBtn) {
    cancelBtn.onclick = function() {
      window.close();
    };
  }

  // 加载现有配置
  async function loadConfig() {
    try {
      const config = await window.electronAPI.getConfig();
      if (config) {
        // 加载语言配置
        if (config.languages) {
          primaryLangSelect.value = config.languages.primary || 'zh-CHS';
          secondaryLangSelect.value = config.languages.secondary || 'en';
        }

        // 加载 API 配置
        if (config.translation && config.translation.youdao) {
          appKeyInput.value = config.translation.youdao.appKey || '';
          appSecretInput.value = config.translation.youdao.appSecret || '';
        }
      }
    } catch (error) {
      console.error('加载配置失败:', error);
    }
  }

  // 显示消息
  function showMessage(text, type) {
    messageDiv.textContent = text;
    messageDiv.className = `message ${type}`;
    messageDiv.style.display = 'block';

    setTimeout(() => {
      messageDiv.style.display = 'none';
    }, 3000);
  }

  // 保存配置 - 使用 onsubmit
  if (apiForm) {
    apiForm.onsubmit = async function(e) {
      e.preventDefault();

      const primaryLang = primaryLangSelect.value;
      const secondaryLang = secondaryLangSelect.value;
      const appKey = appKeyInput.value.trim();
      const appSecret = appSecretInput.value.trim();

      if (!appKey || !appSecret) {
        showMessage('请填写完整的配置信息', 'error');
        return false;
      }

      if (primaryLang === secondaryLang) {
        showMessage('主要语言和次要语言不能相同', 'error');
        return false;
      }

      const config = {
        languages: {
          primary: primaryLang,
          secondary: secondaryLang
        },
        translation: {
          provider: 'youdao',
          youdao: {
            appKey: appKey,
            appSecret: appSecret
          }
        }
      };

      try {
        const result = await window.electronAPI.saveConfig(config);

        if (result.success) {
          showMessage('配置保存成功！', 'success');
          setTimeout(() => {
            window.close();
          }, 1500);
        } else {
          showMessage('配置保存失败，请重试', 'error');
        }
      } catch (error) {
        console.error('保存配置失败:', error);
        showMessage('配置保存失败: ' + error.message, 'error');
      }

      return false;
    };
  }

  // 加载配置
  loadConfig();
});

// 配置：源语言和目标语言
let config = {
  languages: {
    primary: 'zh-CHS', // 默认中文
    secondary: 'en' // 默认英文
  }
};

const inputBox = document.getElementById('inputBox');
const loadingContainer = document.getElementById('loadingContainer');
const resultContainer = document.getElementById('resultContainer');
const resultText = document.getElementById('resultText');
const copyBtn = document.getElementById('copyBtn');

let currentTranslation = '';
let isTranslating = false;

// 加载配置
async function loadConfig() {
  try {
    const loadedConfig = await window.electronAPI.getConfig();
    if (loadedConfig && loadedConfig.languages) {
      config.languages = loadedConfig.languages;
    }
  } catch (error) {
    console.error('加载配置失败:', error);
  }
}

// 自动聚焦输入框并加载配置
window.addEventListener('DOMContentLoaded', () => {
  inputBox.focus();
  loadConfig();

  // 监听配置更新事件
  window.electronAPI.onConfigUpdate(() => {
    console.log('配置已更新，重新加载配置');
    loadConfig();
  });
});

// 检测输入语言
function detectLanguage(text) {
  const primary = config.languages.primary;
  const secondary = config.languages.secondary;

  // 检测中文（简体或繁体）
  if (primary.startsWith('zh-') || secondary.startsWith('zh-')) {
    const chineseRegex = /[\u4e00-\u9fa5]/;
    if (chineseRegex.test(text)) {
      return primary.startsWith('zh-') ? primary : secondary;
    }
  }

  // 检测日文
  if (primary === 'ja' || secondary === 'ja') {
    const japaneseRegex = /[\u3040-\u309f\u30a0-\u30ff]/;
    if (japaneseRegex.test(text)) {
      return primary === 'ja' ? primary : secondary;
    }
  }

  // 检测韩文
  if (primary === 'ko' || secondary === 'ko') {
    const koreanRegex = /[\uac00-\ud7af]/;
    if (koreanRegex.test(text)) {
      return primary === 'ko' ? primary : secondary;
    }
  }

  // 检测阿拉伯文
  if (primary === 'ar' || secondary === 'ar') {
    const arabicRegex = /[\u0600-\u06ff]/;
    if (arabicRegex.test(text)) {
      return primary === 'ar' ? primary : secondary;
    }
  }

  // 检测俄文
  if (primary === 'ru' || secondary === 'ru') {
    const russianRegex = /[\u0400-\u04ff]/;
    if (russianRegex.test(text)) {
      return primary === 'ru' ? primary : secondary;
    }
  }

  // 默认返回次要语言（假设输入是主要语言）
  return secondary;
}

// 处理翻译
async function handleTranslate() {
  const text = inputBox.value.trim();

  if (!text) {
    hideAllContainers();
    window.electronAPI.resizeWindow(80);
    return;
  }

  // 防止重复翻译
  if (isTranslating) {
    return;
  }

  isTranslating = true;

  // 隐藏结果，显示加载状态
  resultContainer.classList.add('hidden');
  loadingContainer.classList.remove('hidden');

  // 调整窗口高度以显示加载状态
  adjustWindowHeight();

  // 检测输入语言
  const sourceLang = detectLanguage(text);
  const targetLang = sourceLang === config.languages.primary
    ? config.languages.secondary
    : config.languages.primary;

  try {
    const result = await window.electronAPI.translate(text, sourceLang, targetLang);

    // 隐藏加载状态
    loadingContainer.classList.add('hidden');

    if (result.success) {
      // 去掉翻译结果中的引号
      let translation = result.translation;
      if (translation.startsWith('"') && translation.endsWith('"')) {
        translation = translation.slice(1, -1);
      }
      if (translation.startsWith("'") && translation.endsWith("'")) {
        translation = translation.slice(1, -1);
      }

      currentTranslation = translation;
      resultText.textContent = translation;

      // 显示发音信息（如果有）
      const phoneticElement = document.getElementById('phonetic');
      if (result.phonetic || result.usPhonetic || result.ukPhonetic) {
        let phoneticText = '';
        if (result.usPhonetic && result.ukPhonetic) {
          phoneticText = `US: [${result.usPhonetic}]  UK: [${result.ukPhonetic}]`;
        } else if (result.phonetic) {
          phoneticText = `[${result.phonetic}]`;
        } else if (result.usPhonetic) {
          phoneticText = `[${result.usPhonetic}]`;
        } else if (result.ukPhonetic) {
          phoneticText = `[${result.ukPhonetic}]`;
        }
        phoneticElement.textContent = phoneticText;
        phoneticElement.style.display = 'block';
      } else {
        phoneticElement.style.display = 'none';
      }

      resultContainer.classList.remove('hidden');

      // 调整窗口高度以适应结果
      adjustWindowHeight();
    } else {
      resultText.textContent = result.error || '翻译失败，请重试';
      resultContainer.classList.remove('hidden');
      adjustWindowHeight();
    }
  } catch (error) {
    console.error('翻译失败:', error);
    loadingContainer.classList.add('hidden');
    resultText.textContent = '翻译失败，请重试';
    resultContainer.classList.remove('hidden');
    adjustWindowHeight();
  } finally {
    isTranslating = false;
  }
}

// 隐藏所有容器
function hideAllContainers() {
  loadingContainer.classList.add('hidden');
  resultContainer.classList.add('hidden');
}

// 调整窗口高度（优化版，减少延迟）
function adjustWindowHeight() {
  // 使用 requestAnimationFrame 确保 DOM 已更新
  requestAnimationFrame(() => {
    const container = document.querySelector('.container');
    const totalHeight = container.scrollHeight + 24; // 加上 padding
    window.electronAPI.resizeWindow(totalHeight);
  });
}

// 监听回车键
inputBox.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    handleTranslate();
  }
});

// 复制按钮
copyBtn.addEventListener('click', async () => {
  if (currentTranslation) {
    try {
      await navigator.clipboard.writeText(currentTranslation);
      // 视觉反馈
      copyBtn.style.background = 'rgba(52, 199, 89, 0.2)';
      copyBtn.style.color = '#34C759';
      setTimeout(() => {
        copyBtn.style.background = '';
        copyBtn.style.color = '';
      }, 500);
    } catch (error) {
      console.error('复制失败:', error);
    }
  }
});

// 清空输入时隐藏结果并重置窗口高度
inputBox.addEventListener('input', () => {
  if (!inputBox.value.trim()) {
    hideAllContainers();
    // 重置窗口高度
    window.electronAPI.resizeWindow(80);
  }
});

// 窗口隐藏时清空输入框
window.addEventListener('blur', () => {
  inputBox.value = '';
  currentTranslation = '';
  hideAllContainers();
  window.electronAPI.resizeWindow(80);
});

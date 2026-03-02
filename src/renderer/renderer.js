// 配置：源语言和目标语言
const config = {
  languages: {
    primary: 'zh', // 中文
    secondary: 'en' // 英文
  }
};

const inputBox = document.getElementById('inputBox');
const resultContainer = document.getElementById('resultContainer');
const resultText = document.getElementById('resultText');
const copyBtn = document.getElementById('copyBtn');

let currentTranslation = '';

// 自动聚焦输入框
window.addEventListener('DOMContentLoaded', () => {
  inputBox.focus();
});

// 检测输入语言
function detectLanguage(text) {
  // 简单的语言检测：检查是否包含中文字符
  const chineseRegex = /[\u4e00-\u9fa5]/;
  return chineseRegex.test(text) ? 'zh' : 'en';
}

// 处理翻译
async function handleTranslate() {
  const text = inputBox.value.trim();

  if (!text) {
    resultContainer.classList.add('hidden');
    return;
  }

  // 检测输入语言
  const sourceLang = detectLanguage(text);
  const targetLang = sourceLang === 'zh' ? 'en' : 'zh';

  try {
    const result = await window.electronAPI.translate(text, sourceLang, targetLang);

    if (result.success) {
      currentTranslation = result.translation;
      resultText.textContent = result.translation;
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
    resultText.textContent = '翻译失败，请重试';
    resultContainer.classList.remove('hidden');
    adjustWindowHeight();
  }
}

// 调整窗口高度
function adjustWindowHeight() {
  // 等待 DOM 更新后计算高度
  setTimeout(() => {
    const container = document.querySelector('.container');
    const totalHeight = container.scrollHeight + 24; // 加上 padding
    window.electronAPI.resizeWindow(totalHeight);
  }, 50);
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
    resultContainer.classList.add('hidden');
    // 重置窗口高度
    window.electronAPI.resizeWindow(80);
  }
});

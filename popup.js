// popup.js - 小红书助手弹窗逻辑

// Tab 切换
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById('tab-' + tab.dataset.tab).classList.add('active');
  });
});

// 检查是否在小红书页面
chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
  const url = tabs[0]?.url || '';
  const statusEl = document.getElementById('site-status');
  if (url.includes('xiaohongshu.com')) {
    statusEl.className = 'status on-site';
    statusEl.textContent = '🔴 已在小红书页面';
  } else {
    statusEl.className = 'status off-site';
    statusEl.textContent = '⚪ 未在小红书页面';
  }
});

// 提取笔记
document.getElementById('btn-extract').addEventListener('click', () => {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    chrome.tabs.sendMessage(tabs[0].id, { action: 'extractNote' }, (response) => {
      const output = document.getElementById('output');
      if (chrome.runtime.lastError) {
        output.textContent = '❌ 请先打开小红书页面';
        return;
      }
      if (response?.success) {
        output.textContent = `✅ 提取成功！\n\n标题：${response.data.title}\n\n正文：${response.data.content?.slice(0, 100)}...\n\n图片数量：${response.data.images?.length || 0} 张`;
      } else {
        output.textContent = '❌ 提取失败，请刷新页面重试';
      }
    });
  });
});

// 复制正文
document.getElementById('btn-copy-text').addEventListener('click', () => {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    chrome.tabs.sendMessage(tabs[0].id, { action: 'copyText' }, (response) => {
      const output = document.getElementById('output');
      if (response?.success) {
        navigator.clipboard.writeText(response.data).then(() => {
          output.textContent = '✅ 正文已复制到剪贴板！';
        });
      } else {
        output.textContent = '❌ 复制失败';
      }
    });
  });
});

// 复制图片链接
document.getElementById('btn-copy-images').addEventListener('click', () => {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    chrome.tabs.sendMessage(tabs[0].id, { action: 'copyImages' }, (response) => {
      const output = document.getElementById('output');
      if (response?.success) {
        const links = response.data.join('\n');
        navigator.clipboard.writeText(links).then(() => {
          output.textContent = `✅ 已复制 ${response.data.length} 个图片链接！`;
        });
      } else {
        output.textContent = '❌ 未找到图片';
      }
    });
  });
});

// 收藏当前笔记
document.getElementById('btn-save-current').addEventListener('click', () => {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    chrome.tabs.sendMessage(tabs[0].id, { action: 'extractNote' }, (response) => {
      if (response?.success) {
        chrome.storage.local.get(['savedNotes'], (result) => {
          const notes = result.savedNotes || [];
          notes.unshift({ ...response.data, savedAt: Date.now() });
          chrome.storage.local.set({ savedNotes: notes }, () => {
            renderNoteList(notes);
          });
        });
      }
    });
  });
});

// 渲染收藏列表
function renderNoteList(notes) {
  const list = document.getElementById('note-list');
  if (!notes || notes.length === 0) {
    list.innerHTML = '<div class="empty">暂无收藏笔记</div>';
    return;
  }
  list.innerHTML = notes.map((note, i) => `
    <div class="note-item" data-index="${i}">
      <div class="title">${note.title || '无标题'}</div>
      <div class="meta">${new Date(note.savedAt).toLocaleDateString()} · ${note.images?.length || 0}张图</div>
    </div>
  `).join('');
}

// 加载收藏列表
chrome.storage.local.get(['savedNotes'], (result) => {
  renderNoteList(result.savedNotes || []);
});

// 导出收藏
document.getElementById('btn-export').addEventListener('click', () => {
  chrome.storage.local.get(['savedNotes'], (result) => {
    const notes = result.savedNotes || [];
    const json = JSON.stringify(notes, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `小红书收藏_${new Date().toLocaleDateString()}.json`;
    a.click();
  });
});

// 工具：转换小红书风格
document.getElementById('btn-xhs-style').addEventListener('click', () => {
  const input = document.getElementById('tool-input').value.trim();
  if (!input) return;
  const emojis = ['✨', '💕', '🌸', '🎀', '💫', '🌟', '💖', '🍀'];
  const lines = input.split('\n').map(line => {
    if (line.trim()) {
      const emoji = emojis[Math.floor(Math.random() * emojis.length)];
      return `${emoji} ${line}`;
    }
    return line;
  });
  document.getElementById('tool-output').textContent = lines.join('\n');
});

// 工具：加表情
document.getElementById('btn-add-emoji').addEventListener('click', () => {
  const input = document.getElementById('tool-input').value.trim();
  if (!input) return;
  const emojiMap = {
    '好': '👍', '棒': '🌟', '美': '✨', '爱': '💕', '喜欢': '❤️',
    '推荐': '👉', '必买': '🛒', '好用': '💯', '分享': '📢', '种草': '🌱'
  };
  let result = input;
  Object.entries(emojiMap).forEach(([word, emoji]) => {
    result = result.replace(new RegExp(word, 'g'), `${word}${emoji}`);
  });
  document.getElementById('tool-output').textContent = result;
});

// 工具：生成话题标签
document.getElementById('btn-add-tags').addEventListener('click', () => {
  const input = document.getElementById('tool-input').value.trim();
  if (!input) return;
  const commonTags = ['#好物推荐', '#生活方式', '#种草', '#分享', '#日常'];
  document.getElementById('tool-output').textContent = input + '\n\n' + commonTags.join(' ');
});

// Toggle 开关
document.querySelectorAll('.toggle').forEach(toggle => {
  toggle.addEventListener('click', () => {
    toggle.classList.toggle('on');
    const key = toggle.id.replace('toggle-', '');
    chrome.storage.local.set({ [key]: toggle.classList.contains('on') });
  });
});

// 清除数据
document.getElementById('btn-clear-data').addEventListener('click', () => {
  if (confirm('确定清除所有数据？')) {
    chrome.storage.local.clear(() => {
      renderNoteList([]);
      alert('✅ 数据已清除');
    });
  }
});

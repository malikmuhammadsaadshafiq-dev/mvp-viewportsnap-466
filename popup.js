document.addEventListener('DOMContentLoaded', () => {
  let items = JSON.parse(localStorage.getItem('viewportPresets') || JSON.stringify([
    { id: 1, name: 'iPhone 14 Pro', width: 393, height: 852, date: '2024-01-15T09:30:00Z', favorite: true },
    { id: 2, name: 'Samsung Galaxy S23', width: 360, height: 780, date: '2024-01-14T14:22:00Z', favorite: false },
    { id: 3, name: 'iPad Pro 12.9"', width: 1024, height: 1366, date: '2024-01-13T11:45:00Z', favorite: true },
    { id: 4, name: 'MacBook Air M2', width: 1280, height: 832, date: '2024-01-12T16:30:00Z', favorite: false },
    { id: 5, name: 'Pixel 7 Pro', width: 412, height: 915, date: '2024-01-11T08:15:00Z', favorite: false },
    { id: 6, name: 'Surface Pro 9', width: 1440, height: 960, date: '2024-01-10T13:45:00Z', favorite: true },
    { id: 7, name: 'Desktop Full HD', width: 1920, height: 1080, date: '2024-01-09T10:00:00Z', favorite: false }
  ]));

  const presetsList = document.getElementById('presetsList');
  const emptyState = document.getElementById('emptyState');
  const customForm = document.getElementById('customForm');
  const widthInput = document.getElementById('widthInput');
  const heightInput = document.getElementById('heightInput');
  const toast = document.getElementById('toast');
  const toastMessage = document.getElementById('toastMessage');
  const settingsBtn = document.getElementById('settingsBtn');
  const clearAllBtn = document.getElementById('clearAllBtn');

  function saveItems() {
    localStorage.setItem('viewportPresets', JSON.stringify(items));
  }

  function showToast(message, isError = false) {
    toastMessage.textContent = message;
    toast.classList.remove('hidden');
    if (isError) {
      toast.classList.add('error');
    } else {
      toast.classList.remove('error');
    }
    
    setTimeout(() => {
      toast.classList.add('hidden');
    }, 2500);
  }

  async function resizeWindow(width, height) {
    try {
      const currentWindow = await chrome.windows.getCurrent();
      const screenWidth = window.screen.availWidth;
      const screenHeight = window.screen.availHeight;
      
      const left = Math.round((screenWidth - width) / 2);
      const top = Math.round((screenHeight - height) / 2);
      
      await chrome.windows.update(currentWindow.id, {
        width: parseInt(width),
        height: parseInt(height),
        left: Math.max(0, left),
        top: Math.max(0, top)
      });
      
      showToast(`Resized to ${width}×${height}`);
    } catch (error) {
      showToast('Failed to resize window', true);
      console.error(error);
    }
  }

  function renderItems() {
    presetsList.innerHTML = '';
    
    if (items.length === 0) {
      emptyState.classList.remove('hidden');
      presetsList.style.display = 'none';
      return;
    }
    
    emptyState.classList.add('hidden');
    presetsList.style.display = 'flex';
    
    items.forEach(item => {
      const itemEl = document.createElement('div');
      itemEl.className = 'preset-item';
      itemEl.dataset.id = item.id;
      
      const dateStr = new Date(item.date).toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
      
      itemEl.innerHTML = `
        <div class="preset-info">
          <span class="preset-name">${escapeHtml(item.name)}</span>
          <span class="preset-meta">${item.width}×${item.height} • ${dateStr}</span>
        </div>
        <div class="preset-actions">
          <button class="action-btn favorite ${item.favorite ? 'active' : ''}" data-id="${item.id}" title="Toggle Favorite">
            ${item.favorite ? '★' : '☆'}
          </button>
          <button class="action-btn apply" data-id="${item.id}" title="Apply Size">
            ↗
          </button>
          <button class="action-btn delete" data-id="${item.id}" title="Delete">
            ×
          </button>
        </div>
      `;
      
      presetsList.appendChild(itemEl);
    });
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  function addPreset(name, width, height) {
    const newItem = {
      id: Date.now(),
      name: name || `Custom ${width}×${height}`,
      width: parseInt(width),
      height: parseInt(height),
      date: new Date().toISOString(),
      favorite: false
    };
    
    items.unshift(newItem);
    saveItems();
    renderItems();
    showToast('Preset saved!');
  }

  function deletePreset(id) {
    const el = document.querySelector(`.preset-item[data-id="${id}"]`);
    if (el) {
      el.classList.add('removing');
      setTimeout(() => {
        items = items.filter(item => item.id !== id);
        saveItems();
        renderItems();
        showToast('Deleted!');
      }, 300);
    }
  }

  function toggleFavorite(id) {
    const item = items.find(i => i.id === id);
    if (item) {
      item.favorite = !item.favorite;
      saveItems();
      renderItems();
      showToast(item.favorite ? 'Added to favorites' : 'Removed from favorites');
    }
  }

  customForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const width = widthInput.value;
    const height = heightInput.value;
    
    if (width && height) {
      resizeWindow(width, height);
      addPreset(`Custom ${width}×${height}`, width, height);
      widthInput.value = '';
      heightInput.value = '';
    }
  });

  settingsBtn.addEventListener('click', () => {
    showToast('Settings coming soon!');
  });

  clearAllBtn.addEventListener('click', () => {
    if (confirm('Clear all saved presets?')) {
      items = [];
      saveItems();
      renderItems();
      showToast('All presets cleared');
    }
  });

  document.getElementById('btn-iphone').addEventListener('click', () => {
    resizeWindow(393, 852);
  });

  document.getElementById('btn-android').addEventListener('click', () => {
    resizeWindow(360, 780);
  });

  document.getElementById('btn-tablet').addEventListener('click', () => {
    resizeWindow(1024, 1366);
  });

  document.getElementById('btn-desktop').addEventListener('click', () => {
    resizeWindow(1280, 832);
  });

  presetsList.addEventListener('click', (e) => {
    const btn = e.target.closest('.action-btn');
    if (!btn) return;
    
    const id = parseInt(btn.dataset.id);
    
    if (btn.classList.contains('delete')) {
      deletePreset(id);
    } else if (btn.classList.contains('favorite')) {
      toggleFavorite(id);
    } else if (btn.classList.contains('apply')) {
      const item = items.find(i => i.id === id);
      if (item) {
        resizeWindow(item.width, item.height);
      }
    }
  });

  renderItems();
})
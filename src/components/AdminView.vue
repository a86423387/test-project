<template>
  <div class="admin-view">
    <div class="admin-header">
      <h2>📋 菜單管理</h2>
      <button class="logout-btn" @click="handleLogout">登出</button>
    </div>

    <div class="admin-panel">
      <h3>新增菜單項目</h3>
      <div class="admin-form">
        <div class="form-row">
          <div class="form-group">
            <label>名稱 *</label>
            <input v-model="newItem.name" placeholder="商品名稱" />
          </div>
          <div class="form-group">
            <label>價格 *</label>
            <input v-model="newItem.price" type="number" step="0.01" placeholder="0.00" />
          </div>
        </div>
        
        <div class="form-group">
          <label>描述</label>
          <input v-model="newItem.desc" placeholder="商品描述" />
        </div>
        
        <div class="form-group">
          <label>分類</label>
          <input v-model="newItem.category" placeholder="例如 ☕ 咖啡" />
        </div>
        
        <div class="form-group">
          <label>圖片上傳</label>
          <input type="file" accept="image/*" @change="handleFileChange" ref="fileInput" />
          <div v-if="previewImage" class="preview">
            <img :src="previewImage" alt="預覽" />
            <button type="button" class="remove-preview" @click="clearImage">✕</button>
          </div>
        </div>
        
        <div class="form-actions">
          <button class="btn-add" @click="addMenu" :disabled="uploading">
            {{ uploading ? '新增中…' : '新增菜單' }}
          </button>
          <button class="btn-reset" @click="resetForm">重設</button>
        </div>
      </div>
    </div>

    <div class="items-list">
      <h3>現有菜單 ({{ items.length }} 項)</h3>
      <div class="list-grid">
        <div v-for="item in items" :key="item.id" class="list-item">
          <div class="item-img">
            <img v-if="item.image" :src="item.image" :alt="item.name" />
            <div v-else class="no-img">🍽️</div>
          </div>
          <div class="item-info">
            <div class="item-name">{{ item.name }}</div>
            <div class="item-desc">{{ item.desc }}</div>
            <div class="item-meta">
              <span class="item-category">{{ item.category }}</span>
              <span class="item-price">${{ item.price.toFixed(2) }}</span>
            </div>
          </div>
          <div class="item-actions">
            <button class="btn-upload" @click="triggerImageUpload(item.id)">
              {{ item.image ? '更換圖片' : '上傳圖片' }}
            </button>
            <button class="btn-delete" @click="deleteItem(item.id)">刪除</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, inject } from 'vue'
import useAuth from '../composables/useAuth'

const emit = defineEmits(['logout'])
const items = inject('menuItems')
const { logout } = useAuth()

const newItem = ref({ name: '', desc: '', price: '', category: '', imageFile: null })
const uploading = ref(false)
const previewImage = ref('')
const fileInput = ref(null)
const editingItemId = ref(null)
const editImageFile = ref(null)

function handleFileChange(e) {
  const f = e.target.files && e.target.files[0]
  newItem.value.imageFile = f || null
  
  if (f) {
    const reader = new FileReader()
    reader.onload = () => {
      previewImage.value = reader.result
    }
    reader.readAsDataURL(f)
  } else {
    previewImage.value = ''
  }
}

function clearImage() {
  newItem.value.imageFile = null
  previewImage.value = ''
  if (fileInput.value) fileInput.value.value = ''
}

function addMenu() {
  const name = (newItem.value.name || '').trim()
  const price = Number(newItem.value.price)
  if (!name || !price || isNaN(price)) {
    alert('請輸入有效的名稱與價格')
    return
  }
  uploading.value = true
  const id = items.value.length ? Math.max(...items.value.map(i => i.id)) + 1 : 1

  function pushWithImage(dataUrl) {
    items.value.unshift({ 
      id, 
      name, 
      desc: newItem.value.desc || '', 
      price: price, 
      category: newItem.value.category || '', 
      image: dataUrl || '' 
    })
    resetForm()
    uploading.value = false
  }

  if (newItem.value.imageFile) {
    const reader = new FileReader()
    reader.onload = () => pushWithImage(reader.result)
    reader.onerror = () => pushWithImage('')
    reader.readAsDataURL(newItem.value.imageFile)
  } else {
    pushWithImage('')
  }
}

function resetForm() {
  newItem.value = { name: '', desc: '', price: '', category: '', imageFile: null }
  previewImage.value = ''
  if (fileInput.value) fileInput.value.value = ''
}

function deleteItem(id) {
  if (confirm('確定要刪除此項目？')) {
    const idx = items.value.findIndex(i => i.id === id)
    if (idx >= 0) items.value.splice(idx, 1)
  }
}

function handleEditImageChange(e, itemId) {
  const f = e.target.files && e.target.files[0]
  if (!f) return
  
  const reader = new FileReader()
  reader.onload = () => {
    const item = items.value.find(i => i.id === itemId)
    if (item) {
      item.image = reader.result
    }
  }
  reader.readAsDataURL(f)
}

function triggerImageUpload(itemId) {
  editingItemId.value = itemId
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = 'image/*'
  input.onchange = (e) => handleEditImageChange(e, itemId)
  input.click()
}

function handleLogout() {
  logout()
  emit('logout')
}
</script>

<style scoped>
.admin-view {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
  font-family: 'Inter', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial;
}

.admin-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.admin-header h2 {
  color: white;
  font-size: 28px;
  font-weight: 800;
  text-shadow: 0 2px 10px rgba(0,0,0,0.1);
  margin: 0;
}

.logout-btn {
  background: rgba(255,255,255,0.2);
  color: white;
  border: 2px solid rgba(255,255,255,0.3);
  padding: 10px 20px;
  border-radius: 10px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
}

.logout-btn:hover {
  background: rgba(255,255,255,0.3);
  transform: translateY(-2px);
}

.admin-panel {
  background: white;
  padding: 24px;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.08);
  margin-bottom: 24px;
}

.admin-panel h3 {
  margin: 0 0 20px 0;
  font-size: 20px;
  font-weight: 700;
  color: #1e293b;
}

.admin-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form-row {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 16px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-group label {
  font-weight: 600;
  color: #475569;
  font-size: 14px;
}

.form-group input {
  padding: 12px 16px;
  border: 2px solid #e2e8f0;
  border-radius: 10px;
  font-size: 14px;
  transition: all 0.2s ease;
  font-family: inherit;
}

.form-group input:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.form-group input[type="file"] {
  border: 2px dashed #e2e8f0;
  cursor: pointer;
}

.preview {
  position: relative;
  margin-top: 8px;
  width: 200px;
}

.preview img {
  width: 100%;
  height: 150px;
  object-fit: cover;
  border-radius: 10px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.remove-preview {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: rgba(239, 68, 68, 0.9);
  color: white;
  border: none;
  cursor: pointer;
  font-weight: 700;
  transition: all 0.2s ease;
}

.remove-preview:hover {
  background: #ef4444;
  transform: scale(1.1);
}

.form-actions {
  display: flex;
  gap: 12px;
  margin-top: 8px;
}

.btn-add, .btn-reset {
  padding: 12px 24px;
  border: none;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-add {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
  flex: 1;
}

.btn-add:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(16, 185, 129, 0.4);
}

.btn-add:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

.btn-reset {
  background: #f1f5f9;
  color: #475569;
}

.btn-reset:hover {
  background: #e2e8f0;
}

.items-list {
  background: white;
  padding: 24px;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.08);
}

.items-list h3 {
  margin: 0 0 20px 0;
  font-size: 20px;
  font-weight: 700;
  color: #1e293b;
}

.list-grid {
  display: grid;
  gap: 12px;
}

.list-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px;
  border: 2px solid #f1f5f9;
  border-radius: 12px;
  transition: all 0.2s ease;
}

.list-item:hover {
  border-color: #e2e8f0;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
}

.item-img {
  width: 80px;
  height: 60px;
  border-radius: 8px;
  overflow: hidden;
  flex-shrink: 0;
}

.item-img img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.no-img {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #FFE4D6 0%, #FFF8F0 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
}

.item-info {
  flex: 1;
}

.item-name {
  font-weight: 700;
  font-size: 16px;
  color: #1e293b;
  margin-bottom: 4px;
}

.item-desc {
  color: #64748b;
  font-size: 13px;
  margin-bottom: 6px;
}

.item-meta {
  display: flex;
  gap: 12px;
  align-items: center;
}

.item-category {
  font-size: 12px;
  color: #64748b;
}

.item-price {
  font-weight: 700;
  color: #667eea;
  font-size: 16px;
}

.item-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.btn-upload {
  padding: 8px 16px;
  background: linear-gradient(135deg, #FFB800 0%, #FF6B35 100%);
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: 700;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-upload:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(255, 107, 53, 0.3);
}

.btn-delete {
  padding: 8px 16px;
  background: #fee2e2;
  color: #991b1b;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-delete:hover {
  background: #fecaca;
  transform: translateY(-1px);
}

@media (max-width: 768px) {
  .form-row {
    grid-template-columns: 1fr;
  }
  
  .list-item {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .item-img {
    width: 100%;
    height: 120px;
  }
}
</style>

<template>
  <div class="table-selector-overlay">
    <div class="table-selector-card">
      <h1>🍽️ 選擇桌號</h1>
      <p class="subtitle">請點選您的桌號開始點餐</p>
      <div class="info-box">
        <strong>💡 桌號功能說明：</strong>
        <p>• 每個桌號獨立記錄點餐內容</p>
        <p>• 方便餐廳管理各桌訂單</p>
        <p>• 點餐後可在右側查看桌號及訂單</p>
      </div>
      
      <div class="table-grid">
        <button 
          v-for="table in tables" 
          :key="table" 
          class="table-btn"
          @click="selectTable(table)"
        >
          <div class="table-number">{{ table }}</div>
          <div class="table-label">號桌</div>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const emit = defineEmits(['select'])

const tables = ref([
  1, 2, 3, 4, 5, 6,
  7, 8, 9, 10, 11, 12,
  'A1', 'A2', 'A3', 'A4',
  'VIP1', 'VIP2'
])

function selectTable(tableNumber) {
  emit('select', tableNumber)
}
</script>

<style scoped>
.table-selector-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #FF6B35 0%, #FFB800 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
}

.table-selector-card {
  background: #FFF8F0;
  padding: 48px;
  border-radius: 24px;
  box-shadow: 0 20px 60px rgba(0,0,0,0.2);
  max-width: 800px;
  width: 90%;
  animation: slideUp 0.4s ease;
}

@keyframes slideUp {
  from { opacity: 0; transform: translateY(40px); }
  to { opacity: 1; transform: translateY(0); }
}

.table-selector-card h1 {
  margin: 0 0 12px 0;
  font-size: 32px;
  font-weight: 800;
  color: #FF6B35;
  text-align: center;
}

.info-box {
  background: white;
  padding: 16px 20px;
  border-radius: 12px;
  margin: 20px 0;
  border-left: 4px solid #FFB800;
  box-shadow: 0 2px 8px rgba(255, 107, 53, 0.1);
}

.info-box strong {
  color: #FF6B35;
  font-size: 15px;
  display: block;
  margin-bottom: 8px;
}

.info-box p {
  margin: 4px 0;
  color: #5D4E37;
  font-size: 14px;
  line-height: 1.6;
}

.subtitle {
  margin: 0 0 32px 0;
  font-size: 16px;
  color: #8B7355;
  text-align: center;
}

.table-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 16px;
}

.table-btn {
  background: white;
  border: 3px solid #FFE4D6;
  border-radius: 16px;
  padding: 24px 16px;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(255, 107, 53, 0.1);
}

.table-btn:hover {
  background: #FFB800;
  border-color: #FFB800;
  transform: translateY(-8px) scale(1.05);
  box-shadow: 0 12px 24px rgba(255, 107, 53, 0.3);
}

.table-btn:hover .table-number,
.table-btn:hover .table-label {
  color: white;
}

.table-btn:active {
  transform: translateY(-4px) scale(1.02);
}

.table-number {
  font-size: 32px;
  font-weight: 800;
  color: #FF6B35;
  margin-bottom: 4px;
  transition: color 0.3s ease;
}

.table-label {
  font-size: 14px;
  font-weight: 600;
  color: #8B7355;
  transition: color 0.3s ease;
}
</style>

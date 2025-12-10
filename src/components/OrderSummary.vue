<template>
  <aside class="order-summary">
    <!-- 桌號頭部 -->
    <div class="summary-header">
      <div class="table-info">
        <span class="table-label">目前桌號</span>
        <span class="table-number">{{ tableNumber }}</span>
      </div>
      <button class="change-table-btn" @click="$emit('change-table')">
        切換
      </button>
    </div>
    
    <!-- 訂單清單 -->
    <div class="order-list">
      <div v-if="items.length === 0" class="empty-cart">
        <div class="empty-icon">🍽️</div>
        <div class="empty-text">尚未點餐</div>
        <div class="empty-hint">請從左側菜單選擇商品</div>
      </div>
      
      <div v-else>
        <div v-for="item in items" :key="item.orderItemId" class="order-item">
          <div class="item-main">
            <div class="item-info">
              <div class="item-name">{{ item.name }}</div>
              <div v-if="hasCustomizations(item)" class="item-custom">
                <span v-for="(value, key) in item.customizations" :key="key" class="custom-tag">
                  {{ formatCustomization(key, value) }}
                </span>
              </div>
              <div class="item-price-line">
                <span class="item-unit-price">${{ (item.price || 0).toFixed(0) }}</span>
                <span class="item-multiply">×</span>
                <span class="item-quantity">{{ item.quantity }}</span>
              </div>
            </div>
            
            <div class="item-controls">
              <button class="item-delete" @click="$emit('remove', item.orderItemId)">
                🗑️
              </button>
              <div class="item-subtotal">${{ ((item.price || 0) * item.quantity).toFixed(0) }}</div>
            </div>
          </div>
          
          <div class="item-qty-controls">
            <button class="qty-mini-btn" @click="$emit('update-qty', item.orderItemId, item.quantity - 1)">−</button>
            <span class="qty-mini-num">{{ item.quantity }}</span>
            <button class="qty-mini-btn" @click="$emit('update-qty', item.orderItemId, item.quantity + 1)">+</button>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 合計 -->
    <div class="summary-footer">
      <div class="summary-row">
        <span class="summary-label">小計</span>
        <span class="summary-value">${{ subtotal.toFixed(0) }}</span>
      </div>
      <div class="summary-row total-row">
        <span class="summary-label">合計</span>
        <span class="summary-total">${{ total.toFixed(0) }}</span>
      </div>
      
      <button 
        class="submit-order-btn"
        :disabled="items.length === 0 || submitting"
        @click="$emit('submit')"
      >
        {{ submitting ? '處理中...' : '送出訂單' }}
      </button>
    </div>
  </aside>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  tableNumber: {
    type: [String, Number],
    required: true
  },
  items: {
    type: Array,
    default: () => []
  },
  submitting: {
    type: Boolean,
    default: false
  }
})

defineEmits(['change-table', 'remove', 'update-qty', 'submit'])

const subtotal = computed(() => {
  if (!Array.isArray(props.items)) {
    console.error('OrderSummary: items is not an array', props.items)
    return 0
  }
  return props.items.reduce((sum, item) => sum + ((item.price || 0) * item.quantity), 0)
})

const total = computed(() => subtotal.value)

function hasCustomizations(item) {
  return item.customizations && Object.keys(item.customizations).length > 0
}

function formatCustomization(key, value) {
  if (Array.isArray(value)) {
    return value.join(', ')
  }
  return value
}
</script>

<style scoped>
.order-summary {
  width: 100%;
  background: white;
  display: flex;
  flex-direction: column;
  height: 100%;
  border-left: 2px solid #FFE4D6;
}

.summary-header {
  padding: 24px 20px;
  background: linear-gradient(135deg, #FFB800 0%, #FF6B35 100%);
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 4px 12px rgba(255, 107, 53, 0.2);
}

.table-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.table-label {
  font-size: 12px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.9);
  text-transform: uppercase;
}

.table-number {
  font-size: 32px;
  font-weight: 800;
  color: white;
  text-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.change-table-btn {
  padding: 8px 16px;
  background: rgba(255, 255, 255, 0.2);
  border: 2px solid rgba(255, 255, 255, 0.5);
  border-radius: 10px;
  color: white;
  font-weight: 700;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.change-table-btn:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: translateY(-2px);
}

.order-list {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
}

.order-list::-webkit-scrollbar {
  width: 6px;
}

.order-list::-webkit-scrollbar-track {
  background: #FFF8F0;
}

.order-list::-webkit-scrollbar-thumb {
  background: #FFE4D6;
  border-radius: 10px;
}

.empty-cart {
  text-align: center;
  padding: 60px 20px;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 16px;
  animation: bounce 2s infinite;
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}

.empty-text {
  font-size: 18px;
  font-weight: 700;
  color: #8B7355;
  margin-bottom: 8px;
}

.empty-hint {
  font-size: 14px;
  color: #D4A574;
}

.order-item {
  background: #FFF8F0;
  border-radius: 12px;
  padding: 12px;
  margin-bottom: 12px;
  border: 2px solid #FFE4D6;
}

.item-main {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 8px;
}

.item-info {
  flex: 1;
}

.item-name {
  font-size: 15px;
  font-weight: 700;
  color: #5D4E37;
  margin-bottom: 4px;
}

.item-custom {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-bottom: 6px;
}

.custom-tag {
  font-size: 11px;
  padding: 2px 8px;
  background: white;
  border-radius: 8px;
  color: #8B7355;
}

.item-price-line {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #8B7355;
}

.item-unit-price {
  font-weight: 600;
}

.item-multiply {
  color: #D4A574;
}

.item-quantity {
  font-weight: 700;
  color: #FF6B35;
}

.item-controls {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
}

.item-delete {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 16px;
  transition: transform 0.2s ease;
}

.item-delete:hover {
  transform: scale(1.2);
}

.item-subtotal {
  font-size: 18px;
  font-weight: 800;
  color: #FF6B35;
}

.item-qty-controls {
  display: flex;
  align-items: center;
  gap: 10px;
  justify-content: center;
}

.qty-mini-btn {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: none;
  background: white;
  color: #FF6B35;
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.qty-mini-btn:hover {
  background: #FFB800;
  color: white;
  transform: scale(1.1);
}

.qty-mini-num {
  font-size: 14px;
  font-weight: 700;
  color: #5D4E37;
  min-width: 20px;
  text-align: center;
}

.summary-footer {
  padding: 20px;
  background: #FFF8F0;
  border-top: 2px solid #FFE4D6;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 12px;
  font-size: 15px;
}

.summary-label {
  color: #8B7355;
  font-weight: 600;
}

.summary-value {
  color: #5D4E37;
  font-weight: 700;
}

.total-row {
  padding-top: 12px;
  border-top: 2px solid #FFE4D6;
  margin-bottom: 16px;
  font-size: 18px;
}

.summary-total {
  font-size: 28px;
  font-weight: 800;
  color: #FF6B35;
}

.submit-order-btn {
  width: 100%;
  padding: 16px;
  background: linear-gradient(135deg, #FF6B35 0%, #FFB800 100%);
  color: white;
  border: none;
  border-radius: 16px;
  font-size: 18px;
  font-weight: 800;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 6px 20px rgba(255, 107, 53, 0.3);
}

.submit-order-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 10px 30px rgba(255, 107, 53, 0.4);
}

.submit-order-btn:active:not(:disabled) {
  transform: translateY(0);
}

.submit-order-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>

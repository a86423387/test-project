<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-card">
      <button class="close-btn" @click="$emit('close')">✕</button>
      
      <!-- 大圖 -->
      <div class="modal-image-wrapper">
        <img v-if="dish.image" :src="dish.image" :alt="dish.name" class="modal-image" />
        <div v-else class="modal-no-image">無圖片</div>
      </div>
      
      <!-- 內容 -->
      <div class="modal-content">
        <h2 class="modal-title">{{ dish.name }}</h2>
        <p class="modal-desc">{{ dish.fullDesc || dish.desc }}</p>
        <div class="modal-price">${{ dish.price.toFixed(0) }}</div>
        
        <!-- 客製化選項 -->
        <div v-if="dish.customizations" class="customizations">
          <div 
            v-for="custom in dish.customizations" 
            :key="custom.id"
            class="custom-group"
          >
            <label class="custom-label">{{ custom.label }}</label>
            
            <!-- 單選 -->
            <div v-if="custom.type === 'radio'" class="custom-options">
              <button
                v-for="option in custom.options"
                :key="option.value"
                :class="['custom-option-btn', { active: selectedOptions[custom.id] === option.value }]"
                @click="selectedOptions[custom.id] = option.value"
              >
                {{ option.label }}
                <span v-if="option.price" class="option-price">+${{ option.price }}</span>
              </button>
            </div>
            
            <!-- 複選 -->
            <div v-if="custom.type === 'checkbox'" class="custom-options">
              <label
                v-for="option in custom.options"
                :key="option.value"
                :class="['custom-checkbox-label', { checked: selectedOptions[custom.id]?.includes(option.value) }]"
              >
                <input
                  type="checkbox"
                  :value="option.value"
                  v-model="selectedOptions[custom.id]"
                  class="custom-checkbox-input"
                />
                <span class="custom-checkbox-box"></span>
                <span class="custom-checkbox-text">{{ option.label }}</span>
                <span v-if="option.price" class="option-price">+${{ option.price }}</span>
              </label>
            </div>
          </div>
        </div>
        
        <!-- 數量調整 -->
        <div class="quantity-control">
          <label class="quantity-label">數量</label>
          <div class="quantity-adjuster">
            <button class="qty-btn minus" @click="quantity = Math.max(1, quantity - 1)">−</button>
            <span class="qty-number">{{ quantity }}</span>
            <button class="qty-btn plus" @click="quantity++">+</button>
          </div>
        </div>
        
        <!-- 加入訂單按鈕 -->
        <button class="add-to-order-btn" @click="handleAddToOrder">
          加入訂單 · ${{ totalPrice.toFixed(0) }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

const props = defineProps({
  dish: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['close', 'add'])

const quantity = ref(1)
const selectedOptions = ref({})

// 初始化預設選項
watch(() => props.dish, (dish) => {
  selectedOptions.value = {}
  quantity.value = 1
  
  if (dish.customizations) {
    dish.customizations.forEach(custom => {
      if (custom.type === 'radio' && custom.options.length > 0) {
        selectedOptions.value[custom.id] = custom.options[0].value
      } else if (custom.type === 'checkbox') {
        selectedOptions.value[custom.id] = []
      }
    })
  }
}, { immediate: true })

const totalPrice = computed(() => {
  let price = props.dish.price
  
  if (props.dish.customizations) {
    props.dish.customizations.forEach(custom => {
      if (custom.type === 'radio') {
        const selected = custom.options.find(opt => opt.value === selectedOptions.value[custom.id])
        if (selected?.price) price += selected.price
      } else if (custom.type === 'checkbox') {
        const selectedValues = selectedOptions.value[custom.id] || []
        selectedValues.forEach(val => {
          const opt = custom.options.find(o => o.value === val)
          if (opt?.price) price += opt.price
        })
      }
    })
  }
  
  return price * quantity.value
})

function handleAddToOrder() {
  emit('add', {
    dish: props.dish,
    customizations: { ...selectedOptions.value },
    quantity: quantity.value
  })
  emit('close')
}
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 3000;
  padding: 20px;
  overflow-y: auto;
}

.modal-card {
  background: #FFF8F0;
  border-radius: 24px;
  max-width: 600px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 20px 60px rgba(0,0,0,0.3);
  animation: slideUp 0.3s ease;
  position: relative;
}

@keyframes slideUp {
  from { opacity: 0; transform: translateY(30px); }
  to { opacity: 1; transform: translateY(0); }
}

.close-btn {
  position: absolute;
  top: 16px;
  right: 16px;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.95);
  color: #8B7355;
  border: none;
  font-size: 24px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.close-btn:hover {
  background: white;
  transform: rotate(90deg);
  color: #FF6B35;
}

.modal-image-wrapper {
  width: 100%;
  height: 300px;
  overflow: hidden;
  background: linear-gradient(135deg, #FFE4D6 0%, #FFF8F0 100%);
}

.modal-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.modal-no-image {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #D4A574;
  font-size: 18px;
  font-weight: 600;
}

.modal-content {
  padding: 32px;
}

.modal-title {
  margin: 0 0 12px 0;
  font-size: 28px;
  font-weight: 800;
  color: #5D4E37;
}

.modal-desc {
  margin: 0 0 16px 0;
  font-size: 15px;
  color: #8B7355;
  line-height: 1.6;
}

.modal-price {
  font-size: 32px;
  font-weight: 800;
  color: #FF6B35;
  margin-bottom: 24px;
}

.customizations {
  margin-bottom: 24px;
}

.custom-group {
  margin-bottom: 24px;
}

.custom-label {
  display: block;
  font-size: 16px;
  font-weight: 700;
  color: #5D4E37;
  margin-bottom: 12px;
}

.custom-options {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.custom-option-btn {
  padding: 10px 16px;
  border: 2px solid #FFE4D6;
  background: white;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 14px;
  font-weight: 600;
  color: #5D4E37;
  display: flex;
  align-items: center;
  gap: 4px;
}

.custom-option-btn:hover {
  border-color: #FFB800;
  background: #FFF8F0;
}

.custom-option-btn.active {
  background: #FF6B35;
  border-color: #FF6B35;
  color: white;
}

.option-price {
  font-size: 12px;
  opacity: 0.8;
}

.custom-checkbox-label {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border: 2px solid #FFE4D6;
  background: white;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.custom-checkbox-label:hover {
  border-color: #FFB800;
  background: #FFF8F0;
}

.custom-checkbox-label.checked {
  background: #6CA414;
  border-color: #6CA414;
  color: white;
}

.custom-checkbox-input {
  display: none;
}

.custom-checkbox-box {
  width: 20px;
  height: 20px;
  border: 2px solid currentColor;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.custom-checkbox-label.checked .custom-checkbox-box::after {
  content: '✓';
  color: white;
  font-weight: 700;
  font-size: 14px;
}

.custom-checkbox-text {
  flex: 1;
  font-size: 14px;
  font-weight: 600;
}

.quantity-control {
  margin-bottom: 24px;
}

.quantity-label {
  display: block;
  font-size: 16px;
  font-weight: 700;
  color: #5D4E37;
  margin-bottom: 12px;
}

.quantity-adjuster {
  display: flex;
  align-items: center;
  gap: 16px;
}

.qty-btn {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: none;
  font-size: 24px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.qty-btn.minus {
  background: #FFE4D6;
  color: #FF6B35;
}

.qty-btn.plus {
  background: linear-gradient(135deg, #FF6B35 0%, #FFB800 100%);
  color: white;
  box-shadow: 0 4px 12px rgba(255, 107, 53, 0.3);
}

.qty-btn:hover {
  transform: scale(1.1);
}

.qty-btn:active {
  transform: scale(0.95);
}

.qty-number {
  font-size: 24px;
  font-weight: 800;
  color: #5D4E37;
  min-width: 40px;
  text-align: center;
}

.add-to-order-btn {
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

.add-to-order-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 30px rgba(255, 107, 53, 0.4);
}

.add-to-order-btn:active {
  transform: translateY(0);
}
</style>

<template>
  <article 
    :class="['dish-card', { 'sold-out': dish.soldOut }]"
    @click="!dish.soldOut && $emit('click', dish)"
  >
    <!-- 圖片區 -->
    <div class="dish-image-wrapper">
      <img 
        v-if="dish.image" 
        :src="dish.image" 
        :alt="dish.name" 
        class="dish-image"
      />
      <div v-else class="dish-no-image">
        <div class="logo">🍽️</div>
      </div>
      
      <!-- 人氣標籤 -->
      <span v-if="dish.popular && !dish.soldOut" class="badge popular-badge">
        🔥 人氣
      </span>
      
      <!-- 已加入標籤 -->
      <span v-if="inCart && !dish.soldOut" class="badge added-badge">
        ✓ 已加入
      </span>
      
      <!-- 售完遮罩 -->
      <div v-if="dish.soldOut" class="sold-out-overlay">
        <span class="sold-out-text">已售完</span>
      </div>
    </div>
    
    <!-- 資訊區 -->
    <div class="dish-body">
      <h3 class="dish-name">{{ dish.name }}</h3>
      <p class="dish-desc">{{ dish.desc }}</p>
      <div class="dish-footer">
        <span class="dish-price">${{ dish.price.toFixed(0) }}</span>
        <button 
          v-if="!dish.soldOut" 
          class="add-btn"
          @click.stop="$emit('click', dish)"
        >
          +
        </button>
      </div>
    </div>
  </article>
</template>

<script setup>
defineProps({
  dish: {
    type: Object,
    required: true
  },
  inCart: {
    type: Boolean,
    default: false
  }
})

defineEmits(['click'])
</script>

<style scoped>
.dish-card {
  background: white;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(255, 107, 53, 0.08);
  transition: all 0.3s ease;
  cursor: pointer;
  display: flex;
  flex-direction: column;
}

.dish-card:hover:not(.sold-out) {
  transform: translateY(-8px);
  box-shadow: 0 12px 32px rgba(255, 107, 53, 0.16);
}

.dish-card.sold-out {
  cursor: not-allowed;
  opacity: 0.6;
}

.dish-image-wrapper {
  position: relative;
  width: 100%;
  height: 180px;
  overflow: hidden;
  background: linear-gradient(135deg, #FFE4D6 0%, #FFF8F0 100%);
}

.dish-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.dish-card:hover:not(.sold-out) .dish-image {
  transform: scale(1.1);
}

.dish-no-image {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.logo {
  font-size: 64px;
  opacity: 0.6;
}

.badge {
  position: absolute;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 700;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.popular-badge {
  top: 12px;
  left: 12px;
  background: #FFB800;
  color: white;
}

.added-badge {
  top: 12px;
  right: 12px;
  background: #6CA414;
  color: white;
}

.sold-out-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
}

.sold-out-text {
  background: white;
  color: #8B7355;
  padding: 8px 20px;
  border-radius: 20px;
  font-weight: 700;
  font-size: 16px;
}

.dish-body {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
}

.dish-name {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  color: #5D4E37;
}

.dish-desc {
  margin: 0;
  font-size: 13px;
  color: #8B7355;
  line-height: 1.4;
  flex: 1;
}

.dish-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: auto;
  padding-top: 8px;
}

.dish-price {
  font-size: 24px;
  font-weight: 800;
  color: #FF6B35;
}

.add-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(135deg, #FF6B35 0%, #FFB800 100%);
  color: white;
  border: none;
  font-size: 24px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 4px 12px rgba(255, 107, 53, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
}

.add-btn:hover {
  transform: scale(1.1) rotate(90deg);
  box-shadow: 0 6px 16px rgba(255, 107, 53, 0.4);
}

.add-btn:active {
  transform: scale(0.95);
}
</style>

<template>
  <aside class="category-sidebar">
    <div class="sidebar-header">
      <h2>🍴 菜單分類</h2>
    </div>
    
    <nav class="category-nav">
      <button
        v-for="category in categories"
        :key="category.id"
        :class="['category-btn', { active: modelValue === category.id }]"
        @click="$emit('update:modelValue', category.id)"
      >
        <span class="category-icon">{{ category.icon }}</span>
        <span class="category-name">{{ category.name }}</span>
        <span v-if="modelValue === category.id" class="active-indicator"></span>
      </button>
    </nav>
  </aside>
</template>

<script setup>
defineProps({
  modelValue: String,
  categories: {
    type: Array,
    default: () => []
  }
})

defineEmits(['update:modelValue'])
</script>

<style scoped>
.category-sidebar {
  width: 100%;
  background: white;
  border-right: 2px solid #FFE4D6;
  display: flex;
  flex-direction: column;
}

.sidebar-header {
  padding: 24px 20px;
  border-bottom: 2px solid #FFE4D6;
  background: #FFF8F0;
}

.sidebar-header h2 {
  margin: 0;
  font-size: 20px;
  font-weight: 800;
  color: #FF6B35;
}

.category-nav {
  flex: 1;
  overflow-y: auto;
  padding: 12px 0;
}

.category-btn {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 20px;
  background: transparent;
  border: none;
  cursor: pointer;
  transition: all 0.2s ease;
  position: relative;
  text-align: left;
}

.category-btn:hover {
  background: #FFF8F0;
}

.category-btn.active {
  background: #FF6B35;
}

.category-btn.active .category-icon,
.category-btn.active .category-name {
  color: white;
}

.category-icon {
  font-size: 24px;
  transition: transform 0.2s ease;
}

.category-btn:hover .category-icon {
  transform: scale(1.1);
}

.category-name {
  flex: 1;
  font-size: 16px;
  font-weight: 600;
  color: #5D4E37;
  transition: color 0.2s ease;
}

.active-indicator {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 5px;
  background: #FFB800;
  border-radius: 0 4px 4px 0;
}
</style>

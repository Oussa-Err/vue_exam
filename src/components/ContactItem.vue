<script setup lang="ts">
import type { Contact } from '../types'

defineProps<{ contact: Contact }>()
defineEmits<{ edit: [contact: Contact]; remove: [id: number] }>()
</script>

<template>
  <li class="contact-item">
    <div class="info">
      <strong>{{ contact.name }}</strong>
      <span class="email">{{ contact.email }}</span>
      <span class="phone">{{ contact.phone }}</span>
    </div>
    <div class="actions">
      <button class="btn-edit" @click="$emit('edit', contact)">Modifier</button>
      <button class="btn-del" @click="$emit('remove', contact.id)">Supprimer</button>
    </div>
  </li>
</template>

<style scoped>
.contact-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--card);
}
.info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  text-align: left;
}
.email {
  font-size: 0.85em;
  color: var(--muted);
}
.phone {
  font-size: 0.85em;
  color: var(--muted);
}
.actions {
  display: flex;
  gap: 8px;
  flex-shrink: 0;
}
.btn-edit {
  background: var(--primary);
  color: #fff;
  border: none;
  padding: 6px 12px;
  border-radius: 6px;
  cursor: pointer;
}
.btn-del {
  background: var(--danger);
  color: #fff;
  border: none;
  padding: 6px 12px;
  border-radius: 6px;
  cursor: pointer;
}
</style>

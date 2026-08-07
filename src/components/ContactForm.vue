<script setup lang="ts">
import { ref, watch } from 'vue'
import type { Contact, ContactInput } from '../types'

const props = defineProps<{
  contact?: Contact | null
  submitting?: boolean
}>()

const emit = defineEmits<{
  submit: [data: ContactInput]
  cancel: []
}>()

const name = ref('')
const email = ref('')
const phone = ref('')
const errors = ref<Record<string, string>>({})

watch(
  () => props.contact,
  (c) => {
    name.value = c?.name ?? ''
    email.value = c?.email ?? ''
    phone.value = c?.phone ?? ''
    errors.value = {}
  },
  { immediate: true },
)

function validate(): boolean {
  const e: Record<string, string> = {}
  if (!name.value.trim()) e.name = 'Le nom est requis'
  if (!email.value.trim()) e.email = "L'email est requis"
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) e.email = "Format d'email invalide"
  if (!phone.value.trim()) e.phone = 'Le téléphone est requis'
  errors.value = e
  return Object.keys(e).length === 0
}

function onSubmit() {
  if (!validate()) return
  emit('submit', {
    name: name.value.trim(),
    email: email.value.trim(),
    phone: phone.value.trim(),
  })
}
</script>

<template>
  <form @submit.prevent="onSubmit" class="contact-form">
    <h2>{{ props.contact ? 'Modifier le contact' : 'Ajouter un contact' }}</h2>

    <div class="field">
      <label for="name">Nom</label>
      <input id="name" v-model="name" :disabled="submitting" />
      <span class="error" v-if="errors.name">{{ errors.name }}</span>
    </div>

    <div class="field">
      <label for="email">Email</label>
      <input id="email" v-model="email" type="email" :disabled="submitting" />
      <span class="error" v-if="errors.email">{{ errors.email }}</span>
    </div>

    <div class="field">
      <label for="phone">Téléphone</label>
      <input id="phone" v-model="phone" :disabled="submitting" />
      <span class="error" v-if="errors.phone">{{ errors.phone }}</span>
    </div>

    <div class="actions">
      <button type="submit" :disabled="submitting">
        {{ submitting ? 'Envoi...' : 'Enregistrer' }}
      </button>
      <button type="button" v-if="props.contact" @click="emit('cancel')" :disabled="submitting">
        Annuler
      </button>
    </div>
  </form>
</template>

<style scoped>
.contact-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 20px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--card);
}
h2 {
  margin: 0 0 4px;
  font-size: 1.1em;
}
.field {
  display: flex;
  flex-direction: column;
  gap: 4px;
  text-align: left;
}
label {
  font-size: 0.85em;
  font-weight: 600;
  color: var(--muted);
}
input {
  padding: 8px 10px;
  border: 1px solid var(--border);
  border-radius: 6px;
  font-size: 0.95em;
  background: var(--bg);
  color: var(--text);
}
input:focus {
  outline: none;
  border-color: var(--primary);
}
.error {
  color: var(--danger);
  font-size: 0.8em;
}
.actions {
  display: flex;
  gap: 8px;
}
</style>

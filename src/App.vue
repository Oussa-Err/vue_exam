<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { api } from './api'
import type { Contact, ContactInput } from './types'
import ContactItem from './components/ContactItem.vue'
import ContactForm from './components/ContactForm.vue'

const contacts = ref<Contact[]>([])
const loading = ref(false)
const error = ref('')
const submitting = ref(false)
const message = ref('')
const editing = ref<Contact | null>(null)
const showForm = ref(false)

async function loadContacts() {
  loading.value = true
  error.value = ''
  try {
    contacts.value = await api.list()
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    loading.value = false
  }
}

function flash(msg: string) {
  message.value = msg
  setTimeout(() => (message.value = ''), 2500)
}

async function handleSubmit(data: ContactInput) {
  submitting.value = true
  try {
    if (editing.value) {
      const updated = await api.update(editing.value.id, data)
      const i = contacts.value.findIndex((c) => c.id === updated.id)
      if (i !== -1) contacts.value[i] = updated
      editing.value = null
      showForm.value = false
      flash('Contact modifié')
    } else {
      const created = await api.create(data)
      contacts.value.push(created)
      showForm.value = false
      flash('Contact ajouté')
    }
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    submitting.value = false
  }
}

function startEdit(contact: Contact) {
  editing.value = contact
  showForm.value = true
  error.value = ''
}

function startAdd() {
  editing.value = null
  showForm.value = true
  error.value = ''
}

function cancelEdit() {
  editing.value = null
  showForm.value = false
}

async function removeContact(id: number) {
  if (!confirm('Supprimer ce contact ?')) return
  try {
    await api.remove(id)
    contacts.value = contacts.value.filter((c) => c.id !== id)
    if (editing.value?.id === id) editing.value = null
    flash('Contact supprimé')
  } catch (e) {
    error.value = (e as Error).message
  }
}

onMounted(loadContacts)
</script>

<template>
  <div class="app">
    <header>
      <h1>Gestionnaire de Contacts</h1>
    </header>

    <main>
      <section class="form-section">
        <div class="form-header" v-if="!showForm">
          <button class="btn-add" @click="startAdd">+ Ajouter un contact</button>
        </div>
        <ContactForm
          v-else
          :contact="editing"
          :submitting="submitting"
          @submit="handleSubmit"
          @cancel="cancelEdit"
        />
      </section>

      <section class="list-section">
        <p v-if="loading">Chargement des contacts...</p>
        <p class="error" v-else-if="error">Erreur : {{ error }}</p>
        <p v-else-if="contacts.length === 0">Aucun contact pour le moment.</p>
        <ul v-else class="contact-list">
          <ContactItem
            v-for="contact in contacts"
            :key="contact.id"
            :contact="contact"
            @edit="startEdit"
            @remove="removeContact"
          />
        </ul>
      </section>

      <p class="toast" v-if="message">{{ message }}</p>
    </main>
  </div>
</template>

<style scoped>
.app {
  max-width: 720px;
  margin: 0 auto;
  padding: 24px 16px;
}
header {
  margin-bottom: 20px;
}
h1 {
  margin: 0;
  font-size: 1.6em;
}
main {
  display: flex;
  flex-direction: column;
  gap: 24px;
}
.contact-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.error {
  color: var(--danger);
}
.form-header {
  display: flex;
  justify-content: center;
}
.btn-add {
  background: var(--primary);
  color: #fff;
  border: none;
  padding: 10px 20px;
  border-radius: 8px;
  font-size: 1em;
  cursor: pointer;
  transition: background 0.2s;
}
.btn-add:hover {
  background: var(--primary-dark, #0056b3);
}
.toast {
  position: fixed;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  background: var(--primary);
  color: #fff;
  padding: 10px 18px;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}
</style>

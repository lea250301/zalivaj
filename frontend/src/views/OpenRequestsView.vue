<script setup>
import { onMounted, reactive, ref } from 'vue';
import { errorMessage } from '../api/client.js';
import { requestsApi } from '../api/requests.js';
import { formatRange, hasActiveFilters } from '../utils.js';

const requests = ref([]);
const error = ref('');
const loading = ref(true);

const filters = reactive({ location: '', from: '', to: '' });

async function load() {
  error.value = '';
  loading.value = true;
  try {
    const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v.trim() !== ''));
    requests.value = await requestsApi.open(params);
  } catch (err) {
    error.value = errorMessage(err);
  } finally {
    loading.value = false;
  }
}

function reset() {
  filters.location = '';
  filters.from = '';
  filters.to = '';
  load();
}

onMounted(load);
</script>

<template>
  <h1>Odprte prošnje</h1>
  <p class="muted">Prošnje sosedov, ki iščejo varuha za svoje rastline.</p>
  <form class="card filters" @submit.prevent="load">
    <label>Lokacija<input v-model="filters.location" placeholder="npr. Rožna dolina" /></label>
    <label>Od<input v-model="filters.from" type="date" /></label>
    <label>Do<input v-model="filters.to" type="date" :min="filters.from || undefined" /></label>
    <button class="btn" type="submit">Filtriraj</button>
    <button class="btn light" type="button" @click="reset">Ponastavi</button>
  </form>
  <p v-if="error" class="error">{{ error }}</p>
  <p v-else-if="loading" class="muted">Nalagam …</p>
  <p v-else-if="!requests.length && hasActiveFilters(filters)" class="muted">Nobena odprta prošnja ne ustreza filtrom</p>
  <p v-else-if="!requests.length" class="muted">Trenutno ni odprtih prošenj.</p>
  <RouterLink v-for="r in requests" :key="r.id" :to="`/requests/${r.id}`" class="card list-item">
    <div>
      <strong>{{ formatRange(r.startDate, r.endDate) }}</strong>
      <div class="muted">
        {{ r.owner.name }} · {{ r.location }} · {{ r.plants.length }}
        {{ r.plants.length === 1 ? 'rastlina' : r.plants.length === 2 ? 'rastlini' : 'rastline' }}
      </div>
    </div>
    <span v-if="r.myApplication?.status === 'PENDING'" class="badge active">Prijavljen</span>
    <span v-else class="btn light">Podrobnosti</span>
  </RouterLink>
</template>

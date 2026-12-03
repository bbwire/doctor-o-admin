<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-2xl font-bold text-gray-900 dark:text-white">
        Doctors
      </h1>
      <p class="text-gray-600 dark:text-gray-300">
        Doctor profiles and contact details.
      </p>
    </div>

    <UCard :ui="{ background: 'bg-white dark:bg-gray-900', ring: 'ring-1 ring-gray-200 dark:ring-gray-800' }">
      <div class="mb-4">
        <UInput v-model="search" placeholder="Search by name, email, or speciality" icon="i-lucide-search" class="max-w-xs" />
      </div>

      <UAlert
        v-if="errorMessage"
        icon="i-lucide-alert-triangle"
        color="red"
        variant="soft"
        :title="errorMessage"
        class="mb-4"
      />

      <UTable :rows="rows" :columns="columns" :loading="loading">
        <template #doctor-data="{ row }">
          <span class="font-medium text-gray-900 dark:text-white">{{ row.user?.name || '—' }}</span>
          <span class="block text-sm text-gray-500 dark:text-gray-400">{{ row.speciality || '—' }}</span>
        </template>
        <template #phone-data="{ row }">
          {{ row.user?.phone || '—' }}
        </template>
        <template #email-data="{ row }">
          {{ row.user?.email || '—' }}
        </template>
        <template #institution-data="{ row }">
          {{ row.institution?.name || '—' }}
        </template>
        <template #actions-data="{ row }">
          <UButton icon="i-lucide-eye" size="sm" variant="ghost" @click="navigateTo(`/doctors/${row.id}`)" />
        </template>
      </UTable>

      <div class="mt-4 flex justify-center">
        <UPagination v-model="page" :total="total" :page-size="pageSize" />
      </div>
    </UCard>
  </div>
</template>

<script setup>
definePageMeta({
  middleware: 'auth-admin'
})

const { get } = useAdminApi()

const search = ref('')
const page = ref(1)
const pageSize = 15
const loading = ref(false)
const rows = ref([])
const total = ref(0)
const errorMessage = ref('')

const columns = [
  { key: 'doctor', label: 'Doctor' },
  { key: 'phone', label: 'Phone' },
  { key: 'email', label: 'Email' },
  { key: 'institution', label: 'Institution' },
  { key: 'actions', label: 'Profile' }
]

async function fetchList () {
  loading.value = true
  errorMessage.value = ''
  try {
    const query = { page: String(page.value), per_page: String(pageSize) }
    if (search.value) query.search = search.value
    const res = await get('admin/doctors', { query })
    rows.value = Array.isArray(res?.data) ? res.data : []
    total.value = typeof res?.meta?.total === 'number' ? res.meta.total : rows.value.length
  } catch (e) {
    errorMessage.value = e?.data?.message || 'Failed to load doctors.'
  } finally {
    loading.value = false
  }
}

watch([search, page], () => {
  fetchList()
})

onMounted(() => {
  fetchList()
})
</script>

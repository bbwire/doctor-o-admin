<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center gap-3">
      <UButton to="/finance" variant="ghost" icon="i-lucide-arrow-left" size="sm">
        Back
      </UButton>
      <div class="min-w-0 flex-1">
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">
          Payment requests
        </h1>
        <p class="text-gray-600 dark:text-gray-300">
          Approve or decline doctor payouts. Approving pays the amount from that doctor's balance.
        </p>
      </div>
    </div>

    <UAlert
      v-if="errorMessage"
      icon="i-lucide-alert-triangle"
      color="red"
      variant="soft"
      :title="errorMessage"
    />

    <div class="flex flex-wrap gap-2">
      <UButton
        v-for="option in statusOptions"
        :key="option.value"
        size="sm"
        :variant="status === option.value ? 'solid' : 'outline'"
        @click="status = option.value"
      >
        {{ option.label }}
      </UButton>
    </div>

    <UCard :ui="{ background: 'bg-white dark:bg-gray-900', ring: 'ring-1 ring-gray-200 dark:ring-gray-800' }">
      <div v-if="loading" class="py-8 text-center text-sm text-gray-500 dark:text-gray-400">
        Loading payment requests...
      </div>
      <UTable
        v-else
        :rows="requests"
        :columns="columns"
      >
        <template #doctor-data="{ row }">
          <div class="min-w-0">
            <p class="font-medium text-gray-900 dark:text-white">
              {{ row.doctor?.name || 'Doctor' }}
            </p>
            <p class="truncate text-xs text-gray-500 dark:text-gray-400">
              {{ row.doctor?.email }}
            </p>
          </div>
        </template>
        <template #amount-data="{ row }">
          {{ formatMoney(row.amount) }}
        </template>
        <template #status-data="{ row }">
          <UBadge :color="statusColor(row.status)" variant="soft">
            {{ row.status }}
          </UBadge>
        </template>
        <template #requested_at-data="{ row }">
          {{ formatWhen(row.requested_at) }}
        </template>
        <template #actions-data="{ row }">
          <div v-if="row.status === 'pending'" class="flex gap-2">
            <UButton
              size="xs"
              :loading="actingId === row.id && acting === 'approve'"
              @click="approve(row)"
            >
              Approve
            </UButton>
            <UButton
              size="xs"
              color="red"
              variant="outline"
              :loading="actingId === row.id && acting === 'reject'"
              @click="reject(row)"
            >
              Decline
            </UButton>
          </div>
          <span v-else class="text-xs text-gray-500 dark:text-gray-400">
            {{ row.notes || '—' }}
          </span>
        </template>
      </UTable>
      <p v-if="!loading && !requests.length" class="py-6 text-center text-sm text-gray-500 dark:text-gray-400">
        No payment requests in this list.
      </p>
    </UCard>
  </div>
</template>

<script setup>
definePageMeta({
  middleware: 'auth-admin'
})

const { get, post } = useAdminApi()
const toast = useToast()

const status = ref('pending')
const statusOptions = [
  { label: 'Pending', value: 'pending' },
  { label: 'Approved', value: 'approved' },
  { label: 'Declined', value: 'rejected' },
  { label: 'All', value: 'all' }
]
const loading = ref(true)
const errorMessage = ref('')
const requests = ref([])
const actingId = ref(null)
const acting = ref('')

const columns = [
  { key: 'doctor', label: 'Doctor' },
  { key: 'amount', label: 'Amount' },
  { key: 'status', label: 'Status' },
  { key: 'requested_at', label: 'Requested' },
  { key: 'actions', label: '' }
]

function formatMoney (value) {
  return new Intl.NumberFormat('en-UG', { style: 'currency', currency: 'UGX', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(Number(value) || 0)
}

function formatWhen (value) {
  return value ? new Date(value).toLocaleString() : '—'
}

function statusColor (value) {
  if (value === 'approved' || value === 'paid') return 'green'
  if (value === 'rejected') return 'red'
  if (value === 'pending') return 'amber'
  return 'gray'
}

async function fetchRequests () {
  loading.value = true
  errorMessage.value = ''
  try {
    const query = { per_page: '50' }
    if (status.value !== 'all') query.status = status.value
    const res = await get('admin/finance/payout-requests', { query })
    requests.value = Array.isArray(res?.data) ? res.data : []
  } catch (error) {
    requests.value = []
    errorMessage.value = error?.data?.message || 'Unable to load payment requests.'
  } finally {
    loading.value = false
  }
}

async function approve (row) {
  actingId.value = row.id
  acting.value = 'approve'
  try {
    await post(`admin/finance/payout-requests/${row.id}/approve`, {})
    toast.add({ title: 'Payment approved', color: 'green' })
    await fetchRequests()
  } catch (error) {
    const message = error?.data?.errors?.amount?.[0] || error?.data?.errors?.status?.[0] || error?.data?.message
    toast.add({ title: 'Could not approve', description: message || 'Try again.', color: 'red' })
  } finally {
    actingId.value = null
    acting.value = ''
  }
}

async function reject (row) {
  actingId.value = row.id
  acting.value = 'reject'
  try {
    await post(`admin/finance/payout-requests/${row.id}/reject`, {})
    toast.add({ title: 'Payment declined', color: 'green' })
    await fetchRequests()
  } catch (error) {
    const message = error?.data?.errors?.status?.[0] || error?.data?.message
    toast.add({ title: 'Could not decline', description: message || 'Try again.', color: 'red' })
  } finally {
    actingId.value = null
    acting.value = ''
  }
}

watch(status, () => {
  fetchRequests()
})

onMounted(fetchRequests)
</script>

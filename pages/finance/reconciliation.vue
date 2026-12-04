<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center gap-3">
      <UButton to="/finance" variant="ghost" icon="i-lucide-arrow-left" size="sm">
        Back
      </UButton>
      <div class="min-w-0 flex-1">
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">
          Bank reconciliation
        </h1>
        <p class="text-gray-600 dark:text-gray-300">
          Compare completed Pesapal receipts with the deposits that reached the bank. Enter each bank figure from the statement.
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

    <UCard :ui="{ background: 'bg-white dark:bg-gray-900', ring: 'ring-1 ring-gray-200 dark:ring-gray-800' }">
      <form class="flex flex-wrap items-end gap-3" @submit.prevent="load">
        <label class="text-sm">
          <span class="mb-1 block font-medium text-gray-700 dark:text-gray-300">From</span>
          <input v-model="from" type="date" required class="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-white">
        </label>
        <label class="text-sm">
          <span class="mb-1 block font-medium text-gray-700 dark:text-gray-300">To</span>
          <input v-model="to" type="date" required class="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-white">
        </label>
        <UButton type="submit" :loading="loading">
          Load
        </UButton>
      </form>
    </UCard>

    <div class="grid gap-4 sm:grid-cols-3">
      <UCard :ui="{ background: 'bg-white dark:bg-gray-900', ring: 'ring-1 ring-gray-200 dark:ring-gray-800' }">
        <p class="text-sm font-medium text-gray-600 dark:text-gray-400">Pesapal receipts</p>
        <p class="mt-1 text-2xl font-bold text-gray-900 dark:text-white">
          {{ formatMoney(summary.pesapal_total) }}
        </p>
        <p class="mt-1 text-xs text-gray-500 dark:text-gray-400">
          {{ summary.pesapal_count }} completed
        </p>
      </UCard>
      <UCard :ui="{ background: 'bg-white dark:bg-gray-900', ring: 'ring-1 ring-gray-200 dark:ring-gray-800' }">
        <p class="text-sm font-medium text-gray-600 dark:text-gray-400">Bank deposits</p>
        <p class="mt-1 text-2xl font-bold text-gray-900 dark:text-white">
          {{ formatMoney(summary.bank_total) }}
        </p>
        <p class="mt-1 text-xs text-gray-500 dark:text-gray-400">
          {{ summary.bank_count }} entered
        </p>
      </UCard>
      <UCard :ui="{ background: 'bg-white dark:bg-gray-900', ring: 'ring-1 ring-gray-200 dark:ring-gray-800' }">
        <p class="text-sm font-medium text-gray-600 dark:text-gray-400">Pesapal minus bank</p>
        <p class="mt-1 text-2xl font-bold" :class="summary.difference ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'">
          {{ formatMoney(summary.difference) }}
        </p>
        <p class="mt-1 text-xs text-gray-500 dark:text-gray-400">
          {{ summary.difference ? 'Still to explain' : 'Totals agree' }}
        </p>
      </UCard>
    </div>

    <div class="grid gap-6 xl:grid-cols-2">
      <UCard :ui="{ background: 'bg-white dark:bg-gray-900', ring: 'ring-1 ring-gray-200 dark:ring-gray-800' }">
        <div class="mb-4">
          <h2 class="text-lg font-semibold text-gray-900 dark:text-white">
            Pesapal receipts
          </h2>
          <p class="text-sm text-gray-500 dark:text-gray-400">
            {{ summary.unmatched_pesapal_count }} unmatched · {{ formatMoney(summary.unmatched_pesapal_total) }}
          </p>
        </div>
        <div v-if="loading" class="flex justify-center py-10">
          <UIcon name="i-lucide-loader-2" class="size-6 animate-spin text-gray-400" />
        </div>
        <p v-else-if="!receipts.length" class="py-6 text-sm text-gray-500 dark:text-gray-400">
          No completed Pesapal receipts in this period.
        </p>
        <ul v-else class="divide-y divide-gray-100 dark:divide-gray-800">
          <li v-for="receipt in receipts" :key="receipt.id" class="space-y-2 py-3">
            <div class="flex items-start justify-between gap-3">
              <div class="min-w-0">
                <p class="font-medium text-gray-900 dark:text-white">
                  {{ receipt.patient?.name || 'Patient' }}
                </p>
                <p class="text-xs text-gray-500 dark:text-gray-400">
                  {{ formatWhen(receipt.created_at) }}
                  <span v-if="receipt.reference"> · {{ receipt.reference }}</span>
                </p>
              </div>
              <p class="shrink-0 font-semibold text-gray-900 dark:text-white">
                {{ formatMoney(receipt.amount) }}
              </p>
            </div>
            <div v-if="receipt.bank_transaction_id" class="flex items-center justify-between gap-2">
              <p class="text-xs text-emerald-700 dark:text-emerald-300">
                Matched to {{ bankLabel(receipt.bank_transaction_id) }}
              </p>
              <UButton size="xs" variant="ghost" color="gray" :loading="actingKey === `unmatch-${receipt.id}`" @click="unmatch(receipt)">
                Clear
              </UButton>
            </div>
            <div v-else class="flex flex-wrap items-center gap-2">
              <select v-model="matchChoice[receipt.id]" class="min-w-0 flex-1 rounded-lg border border-gray-300 bg-white px-2 py-1.5 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-white">
                <option value="">
                  Match to a bank deposit
                </option>
                <option v-for="line in bankTransactions" :key="line.id" :value="String(line.id)">
                  {{ line.transacted_on }} · {{ line.description }} · {{ formatMoney(line.amount) }}
                </option>
              </select>
              <UButton size="xs" :disabled="!matchChoice[receipt.id]" :loading="actingKey === `match-${receipt.id}`" @click="matchReceipt(receipt)">
                Match
              </UButton>
            </div>
          </li>
        </ul>
      </UCard>

      <div class="space-y-6">
        <UCard :ui="{ background: 'bg-white dark:bg-gray-900', ring: 'ring-1 ring-gray-200 dark:ring-gray-800' }">
          <h2 class="text-lg font-semibold text-gray-900 dark:text-white">
            Add a bank deposit
          </h2>
          <form class="mt-4 grid gap-3 sm:grid-cols-2" @submit.prevent="addDeposit">
            <label class="text-sm">
              <span class="mb-1 block font-medium text-gray-700 dark:text-gray-300">Date</span>
              <input v-model="form.transacted_on" type="date" required class="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-white">
            </label>
            <label class="text-sm">
              <span class="mb-1 block font-medium text-gray-700 dark:text-gray-300">Amount (UGX)</span>
              <input v-model="form.amount" type="number" min="1" step="1" required class="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-white">
            </label>
            <label class="text-sm sm:col-span-2">
              <span class="mb-1 block font-medium text-gray-700 dark:text-gray-300">Description</span>
              <input v-model="form.description" type="text" required maxlength="255" placeholder="Pesapal settlement" class="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-white">
            </label>
            <label class="text-sm">
              <span class="mb-1 block font-medium text-gray-700 dark:text-gray-300">Bank reference</span>
              <input v-model="form.reference" type="text" maxlength="120" class="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-white">
            </label>
            <label class="text-sm">
              <span class="mb-1 block font-medium text-gray-700 dark:text-gray-300">Notes</span>
              <input v-model="form.notes" type="text" maxlength="500" class="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-white">
            </label>
            <div class="sm:col-span-2">
              <UButton type="submit" :loading="saving">
                Save bank figure
              </UButton>
            </div>
          </form>
        </UCard>

        <UCard :ui="{ background: 'bg-white dark:bg-gray-900', ring: 'ring-1 ring-gray-200 dark:ring-gray-800' }">
          <div class="mb-4">
            <h2 class="text-lg font-semibold text-gray-900 dark:text-white">
              Bank deposits
            </h2>
            <p class="text-sm text-gray-500 dark:text-gray-400">
              {{ summary.unmatched_bank_count }} with no receipts · {{ formatMoney(summary.unmatched_bank_total) }}
            </p>
          </div>
          <p v-if="!loading && !bankTransactions.length" class="py-6 text-sm text-gray-500 dark:text-gray-400">
            No bank figures entered for this period.
          </p>
          <ul v-else class="divide-y divide-gray-100 dark:divide-gray-800">
            <li v-for="line in bankTransactions" :key="line.id" class="space-y-2 py-3">
              <div class="flex items-start justify-between gap-3">
                <div class="min-w-0">
                  <p class="font-medium text-gray-900 dark:text-white">
                    {{ line.description }}
                  </p>
                  <p class="text-xs text-gray-500 dark:text-gray-400">
                    {{ line.transacted_on }}
                    <span v-if="line.reference"> · {{ line.reference }}</span>
                  </p>
                  <p v-if="line.notes" class="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    {{ line.notes }}
                  </p>
                </div>
                <div class="shrink-0 text-right">
                  <p class="font-semibold text-gray-900 dark:text-white">
                    {{ formatMoney(line.amount) }}
                  </p>
                  <UButton size="xs" variant="ghost" color="red" :loading="actingKey === `delete-${line.id}`" @click="removeDeposit(line)">
                    Remove
                  </UButton>
                </div>
              </div>
              <p class="text-xs text-gray-500 dark:text-gray-400">
                Matched receipts {{ formatMoney(line.matched_total) }}
                <span v-if="line.receipts?.length">
                  · {{ line.receipts.map((item) => item.reference || item.patient_name || `#${item.id}`).join(', ') }}
                </span>
              </p>
            </li>
          </ul>
        </UCard>
      </div>
    </div>
  </div>
</template>

<script setup>
definePageMeta({
  middleware: 'auth-admin'
})

const { get, post, del } = useAdminApi()
const toast = useToast()

function isoDate (date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const today = new Date()
const from = ref(isoDate(new Date(today.getFullYear(), today.getMonth(), 1)))
const to = ref(isoDate(today))
const loading = ref(true)
const saving = ref(false)
const errorMessage = ref('')
const actingKey = ref('')
const receipts = ref([])
const bankTransactions = ref([])
const matchChoice = reactive({})
const summary = ref({
  pesapal_total: 0,
  pesapal_count: 0,
  bank_total: 0,
  bank_count: 0,
  difference: 0,
  unmatched_pesapal_total: 0,
  unmatched_pesapal_count: 0,
  unmatched_bank_total: 0,
  unmatched_bank_count: 0
})
const form = reactive({
  transacted_on: isoDate(today),
  amount: '',
  description: 'Pesapal settlement',
  reference: '',
  notes: ''
})

function formatMoney (value) {
  return new Intl.NumberFormat('en-UG', { style: 'currency', currency: 'UGX', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(Number(value) || 0)
}

function formatWhen (value) {
  return value ? new Date(value).toLocaleString() : '—'
}

function bankLabel (id) {
  const line = bankTransactions.value.find((item) => item.id === id)
  return line ? `${line.transacted_on} · ${line.description}` : 'a bank deposit'
}

async function load () {
  loading.value = true
  errorMessage.value = ''
  try {
    const res = await get('admin/finance/reconciliation', { query: { from: from.value, to: to.value } })
    const data = res?.data || {}
    receipts.value = Array.isArray(data.receipts) ? data.receipts : []
    bankTransactions.value = Array.isArray(data.bank_transactions) ? data.bank_transactions : []
    summary.value = { ...summary.value, ...(data.summary || {}) }
  } catch (error) {
    errorMessage.value = error?.data?.message || 'Unable to load the reconciliation.'
  } finally {
    loading.value = false
  }
}

async function addDeposit () {
  saving.value = true
  try {
    await post('admin/finance/bank-transactions', {
      transacted_on: form.transacted_on,
      amount: Number(form.amount),
      description: form.description,
      reference: form.reference || null,
      notes: form.notes || null
    })
    if (form.transacted_on < from.value) from.value = form.transacted_on
    if (form.transacted_on > to.value) to.value = form.transacted_on
    form.amount = ''
    form.reference = ''
    form.notes = ''
    toast.add({ title: 'Bank deposit saved', color: 'green' })
    await load()
  } catch (error) {
    const errors = error?.data?.errors || {}
    const message = errors.amount?.[0] || errors.description?.[0] || errors.transacted_on?.[0] || error?.data?.message
    toast.add({ title: 'Could not save the bank figure', description: message || 'Try again.', color: 'red' })
  } finally {
    saving.value = false
  }
}

async function matchReceipt (receipt) {
  const bankId = matchChoice[receipt.id]
  if (!bankId) return
  actingKey.value = `match-${receipt.id}`
  try {
    await post(`admin/finance/bank-transactions/${bankId}/match`, { wallet_topup_id: receipt.id })
    toast.add({ title: 'Receipt matched', color: 'green' })
    await load()
  } catch (error) {
    const message = error?.data?.errors?.wallet_topup_id?.[0] || error?.data?.message
    toast.add({ title: 'Could not match', description: message || 'Try again.', color: 'red' })
  } finally {
    actingKey.value = ''
  }
}

async function unmatch (receipt) {
  actingKey.value = `unmatch-${receipt.id}`
  try {
    await del(`admin/finance/receipts/${receipt.id}/match`)
    toast.add({ title: 'Match cleared', color: 'green' })
    await load()
  } catch (error) {
    toast.add({ title: 'Could not clear the match', description: error?.data?.message || 'Try again.', color: 'red' })
  } finally {
    actingKey.value = ''
  }
}

async function removeDeposit (line) {
  if (!confirm('Remove this bank deposit? Any receipts matched to it become unmatched.')) return
  actingKey.value = `delete-${line.id}`
  try {
    await del(`admin/finance/bank-transactions/${line.id}`)
    toast.add({ title: 'Bank deposit removed', color: 'green' })
    await load()
  } catch (error) {
    toast.add({ title: 'Could not remove the deposit', description: error?.data?.message || 'Try again.', color: 'red' })
  } finally {
    actingKey.value = ''
  }
}

onMounted(load)
</script>

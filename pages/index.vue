<template>
  <div class="space-y-6">
    <template v-if="isReceptionist">
      <div>
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">
          Reception desk
        </h1>
        <p class="text-gray-600 dark:text-gray-300">
          See who is waiting, book registered patients, and link them to a doctor.
        </p>
      </div>
      <UAlert
        v-if="errorMessage"
        icon="i-lucide-alert-triangle"
        color="red"
        variant="soft"
        :title="errorMessage"
      />

      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <NuxtLink to="/waiting-room" class="block">
          <div class="rounded-xl border border-gray-200 bg-white p-5 transition hover:border-primary-500 hover:shadow dark:border-gray-800 dark:bg-gray-900 dark:hover:border-primary-400">
            <p class="text-sm font-medium text-gray-600 dark:text-gray-400">Waiting room</p>
            <p class="mt-1 text-2xl font-bold text-gray-900 dark:text-white">{{ reception.waiting }}</p>
            <p class="mt-2 text-xs text-gray-500 dark:text-gray-400">Patients waiting for a doctor</p>
          </div>
        </NuxtLink>
        <NuxtLink to="/patients" class="block">
          <div class="rounded-xl border border-gray-200 bg-white p-5 transition hover:border-primary-500 hover:shadow dark:border-gray-800 dark:bg-gray-900 dark:hover:border-primary-400">
            <p class="text-sm font-medium text-gray-600 dark:text-gray-400">Registered patients</p>
            <p class="mt-1 text-2xl font-bold text-gray-900 dark:text-white">{{ reception.patients }}</p>
            <p class="mt-2 text-xs text-gray-500 dark:text-gray-400">Patient records you can book</p>
          </div>
        </NuxtLink>
        <NuxtLink to="/doctors" class="block">
          <div class="rounded-xl border border-gray-200 bg-white p-5 transition hover:border-primary-500 hover:shadow dark:border-gray-800 dark:bg-gray-900 dark:hover:border-primary-400">
            <p class="text-sm font-medium text-gray-600 dark:text-gray-400">Doctors</p>
            <p class="mt-1 text-2xl font-bold text-gray-900 dark:text-white">Profiles and contacts</p>
            <p class="mt-2 text-xs text-gray-500 dark:text-gray-400">Phone and email for each doctor</p>
          </div>
        </NuxtLink>
      </div>

      <div class="flex flex-wrap gap-2">
        <UButton to="/book" icon="i-lucide-calendar-plus">Book a patient</UButton>
        <UButton to="/waiting-room" variant="outline" icon="i-lucide-clock">Open waiting room</UButton>
      </div>
    </template>

    <template v-else>
    <div>
      <h1 class="text-2xl font-bold text-gray-900 dark:text-white">
        Admin Dashboard
      </h1>
      <p class="text-gray-600 dark:text-gray-300">
        Manage users, institutions, consultations, prescriptions, and platform configuration.
      </p>
    </div>

    <UAlert
      v-if="errorMessage"
      icon="i-lucide-alert-triangle"
      color="red"
      variant="soft"
      :title="errorMessage"
      class="mb-4"
    />

    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <NuxtLink to="/users" class="block">
        <div class="rounded-xl border border-gray-200 bg-white p-5 transition hover:border-primary-500 hover:shadow dark:border-gray-800 dark:bg-gray-900 dark:hover:border-primary-400">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600 dark:text-gray-400">
                Users
              </p>
              <p class="mt-1 text-2xl font-bold text-gray-900 dark:text-white">
                {{ summary.users }}
              </p>
            </div>
            <span class="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-100 text-primary-600 dark:bg-primary-900/40 dark:text-primary-400">
              <UIcon name="i-lucide-users" class="h-5 w-5" />
            </span>
          </div>
          <p class="mt-2 text-xs text-gray-500 dark:text-gray-400">
            Patients, doctors, admins
          </p>
        </div>
      </NuxtLink>

      <NuxtLink to="/institutions" class="block">
        <div class="rounded-xl border border-gray-200 bg-white p-5 transition hover:border-primary-500 hover:shadow dark:border-gray-800 dark:bg-gray-900 dark:hover:border-primary-400">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600 dark:text-gray-400">
                Institutions
              </p>
              <p class="mt-1 text-2xl font-bold text-gray-900 dark:text-white">
                {{ summary.institutions }}
              </p>
            </div>
            <span class="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-100 text-primary-600 dark:bg-primary-900/40 dark:text-primary-400">
              <UIcon name="i-lucide-building-2" class="h-5 w-5" />
            </span>
          </div>
          <p class="mt-2 text-xs text-gray-500 dark:text-gray-400">
            Clinics and hospitals
          </p>
        </div>
      </NuxtLink>

      <NuxtLink to="/consultations" class="block">
        <div class="rounded-xl border border-gray-200 bg-white p-5 transition hover:border-primary-500 hover:shadow dark:border-gray-800 dark:bg-gray-900 dark:hover:border-primary-400">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600 dark:text-gray-400">
                Consultations
              </p>
              <p class="mt-1 text-2xl font-bold text-gray-900 dark:text-white">
                {{ summary.consultations }}
              </p>
            </div>
            <span class="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-100 text-primary-600 dark:bg-primary-900/40 dark:text-primary-400">
              <UIcon name="i-lucide-calendar" class="h-5 w-5" />
            </span>
          </div>
          <p class="mt-2 text-xs text-gray-500 dark:text-gray-400">
            Appointments
          </p>
        </div>
      </NuxtLink>

      <NuxtLink to="/prescriptions" class="block">
        <div class="rounded-xl border border-gray-200 bg-white p-5 transition hover:border-primary-500 hover:shadow dark:border-gray-800 dark:bg-gray-900 dark:hover:border-primary-400">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600 dark:text-gray-400">
                Prescriptions
              </p>
              <p class="mt-1 text-2xl font-bold text-gray-900 dark:text-white">
                {{ summary.prescriptions }}
              </p>
            </div>
            <span class="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-100 text-primary-600 dark:bg-primary-900/40 dark:text-primary-400">
              <UIcon name="i-lucide-file-text" class="h-5 w-5" />
            </span>
          </div>
          <p class="mt-2 text-xs text-gray-500 dark:text-gray-400">
            Prescription records
          </p>
        </div>
      </NuxtLink>
    </div>

    <div class="grid gap-6 lg:grid-cols-2">
      <UCard :ui="{ background: 'bg-white dark:bg-gray-900', ring: 'ring-1 ring-gray-200 dark:ring-gray-800' }">
        <div class="flex items-center justify-between mb-3">
          <h2 class="text-lg font-semibold text-gray-900 dark:text-white">
            Clinical summaries export
          </h2>
          <NuxtLink to="/consultations" class="text-sm font-medium text-primary-600 hover:underline dark:text-primary-400">
            Open consultations
          </NuxtLink>
        </div>
        <p class="text-sm text-gray-600 dark:text-gray-300 mb-4">
          Export all clinical summary columns for reporting in JSON, Excel, or PDF.
        </p>
        <div class="flex flex-wrap gap-2">
          <UButton size="sm" variant="soft" icon="i-lucide-file-json" :loading="exportingFormat === 'json'" @click="exportClinicalSummaries('json')">
            Export JSON
          </UButton>
          <UButton size="sm" variant="soft" icon="i-lucide-file-spreadsheet" :loading="exportingFormat === 'excel'" @click="exportClinicalSummaries('excel')">
            Export Excel
          </UButton>
          <UButton size="sm" variant="soft" icon="i-lucide-file-text" :loading="exportingFormat === 'pdf'" @click="exportClinicalSummaries('pdf')">
            Export PDF
          </UButton>
        </div>
      </UCard>

      <UCard :ui="{ background: 'bg-white dark:bg-gray-900', ring: 'ring-1 ring-gray-200 dark:ring-gray-800' }">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-lg font-semibold text-gray-900 dark:text-white">
            Recent consultations
          </h2>
          <NuxtLink to="/consultations" class="text-sm font-medium text-primary-600 hover:underline dark:text-primary-400">
            View all
          </NuxtLink>
        </div>
        <div v-if="recentConsultationsLoading" class="py-4 text-center text-sm text-gray-500 dark:text-gray-400">
          Loading...
        </div>
        <ul v-else-if="recentConsultations.length" class="space-y-2">
          <li v-for="c in recentConsultations" :key="c.id" class="flex items-center justify-between gap-2 text-sm">
            <NuxtLink :to="`/consultations/${c.id}`" class="flex min-w-0 flex-1 flex-col gap-0.5 text-gray-900 dark:text-white hover:underline sm:flex-row sm:items-center sm:gap-2">
              <span class="shrink-0 font-mono text-xs font-bold text-primary-700 dark:text-primary-300">
                {{ c.patient?.patient_number || '—' }}
              </span>
              <span class="truncate">
                #{{ c.id }} {{ c.patient?.name || 'Patient' }} – {{ c.doctor?.name || 'Doctor' }}
              </span>
            </NuxtLink>
            <UBadge :color="consultationStatusColor(c.status)" variant="soft" class="shrink-0 text-xs">
              {{ c.status }}
            </UBadge>
          </li>
        </ul>
        <p v-else class="py-4 text-center text-sm text-gray-500 dark:text-gray-400">
          No consultations yet
        </p>
      </UCard>

      <UCard :ui="{ background: 'bg-white dark:bg-gray-900', ring: 'ring-1 ring-gray-200 dark:ring-gray-800' }">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-lg font-semibold text-gray-900 dark:text-white">
            Active prescriptions
          </h2>
          <NuxtLink to="/prescriptions" class="text-sm font-medium text-primary-600 hover:underline dark:text-primary-400">
            View all
          </NuxtLink>
        </div>
        <div v-if="recentPrescriptionsLoading" class="py-4 text-center text-sm text-gray-500 dark:text-gray-400">
          Loading...
        </div>
        <ul v-else-if="recentPrescriptions.length" class="space-y-2">
          <li v-for="p in recentPrescriptions" :key="p.id" class="flex items-center justify-between gap-2 text-sm">
            <NuxtLink :to="`/prescriptions/${p.id}`" class="flex min-w-0 flex-1 flex-col gap-0.5 text-gray-900 dark:text-white hover:underline sm:flex-row sm:items-center sm:gap-2">
              <span class="shrink-0 font-mono text-xs font-bold text-primary-700 dark:text-primary-300">
                {{ p.patient?.patient_number || '—' }}
              </span>
              <span class="truncate">#{{ p.id }} {{ p.patient?.name || 'Patient' }}</span>
            </NuxtLink>
            <UBadge color="blue" variant="soft" class="shrink-0 text-xs">
              {{ p.status }}
            </UBadge>
          </li>
        </ul>
        <p v-else class="py-4 text-center text-sm text-gray-500 dark:text-gray-400">
          No active prescriptions
        </p>
      </UCard>
    </div>
    </template>
  </div>
</template>

<script setup>
definePageMeta({
  middleware: 'auth-admin'
})

const { fetchDashboardSummary, get, downloadBlob } = useAdminApi()
const { isReceptionist } = usePortalAccess()
const toast = useToast()

const reception = ref({ waiting: 0, patients: 0 })

const summary = ref({
  users: 0,
  institutions: 0,
  consultations: 0,
  prescriptions: 0
})
const errorMessage = ref('')
const loading = ref(true)
const recentConsultations = ref([])
const recentConsultationsLoading = ref(true)
const recentPrescriptions = ref([])
const recentPrescriptionsLoading = ref(true)
const exportingFormat = ref(null)

function consultationStatusColor (s) {
  const map = { scheduled: 'blue', completed: 'green', cancelled: 'red' }
  return map[s] || 'gray'
}

async function exportClinicalSummaries (format) {
  exportingFormat.value = format
  try {
    const date = new Date().toISOString().slice(0, 10)
    const ext = format === 'excel' ? 'xls' : format
    await downloadBlob(
      `admin/consultations/clinical-summaries/export/${format}`,
      `clinical-summaries-${date}.${ext}`
    )
    toast.add({ title: `Clinical summaries ${format.toUpperCase()} export started`, color: 'green' })
  } catch (e) {
    toast.add({
      title: 'Export failed',
      description: e?.message || 'Unable to export clinical summaries.',
      color: 'red'
    })
  } finally {
    exportingFormat.value = null
  }
}

onMounted(async () => {
  if (isReceptionist.value) {
    loading.value = true
    errorMessage.value = ''
    try {
      const [waitingRes, patientsRes] = await Promise.all([
        get('admin/waiting-room', { query: { page: '1', per_page: '1' } }),
        get('admin/patients', { query: { page: '1', per_page: '1' } })
      ])
      reception.value = {
        waiting: waitingRes?.meta?.total ?? 0,
        patients: patientsRes?.meta?.total ?? 0
      }
    } catch (e) {
      errorMessage.value = e?.data?.message || 'Failed to load the reception desk.'
    } finally {
      loading.value = false
    }
    return
  }

  loading.value = true
  errorMessage.value = ''
  try {
    summary.value = await fetchDashboardSummary()
  } catch (e) {
    errorMessage.value = e?.data?.message || 'Failed to load dashboard summary.'
  } finally {
    loading.value = false
  }

  recentConsultationsLoading.value = true
  try {
    const res = await get('admin/consultations', { query: { page: '1', per_page: '5' } })
    recentConsultations.value = res?.data ?? []
  } catch (_) {
    recentConsultations.value = []
  } finally {
    recentConsultationsLoading.value = false
  }

  recentPrescriptionsLoading.value = true
  try {
    const res = await get('admin/prescriptions', { query: { page: '1', per_page: '5', status: 'active' } })
    recentPrescriptions.value = res?.data ?? []
  } catch (_) {
    recentPrescriptions.value = []
  } finally {
    recentPrescriptionsLoading.value = false
  }
})
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-2xl font-bold text-gray-900 dark:text-white">
        Waiting room
      </h1>
      <p class="text-gray-600 dark:text-gray-300">
        Patients waiting to be linked to a doctor.
      </p>
    </div>

    <UCard :ui="{ background: 'bg-white dark:bg-gray-900', ring: 'ring-1 ring-gray-200 dark:ring-gray-800' }">
      <UAlert
        v-if="errorMessage"
        icon="i-lucide-alert-triangle"
        color="red"
        variant="soft"
        :title="errorMessage"
        class="mb-4"
      />

      <UTable :rows="rows" :columns="columns" :loading="loading">
        <template #scheduled_at-data="{ row }">
          {{ formatDate(row.scheduled_at) }}
        </template>
        <template #patient-data="{ row }">
          <div class="flex min-w-0 max-w-xs flex-col gap-1">
            <AdminPatientNumber :patient-number="row.patient?.patient_number" />
            <span class="truncate font-medium text-gray-900 dark:text-white">{{ row.patient?.name || '—' }}</span>
            <span class="truncate text-xs text-gray-500 dark:text-gray-400">
              {{ row.patient?.phone || row.patient?.email || '' }}
            </span>
          </div>
        </template>
        <template #category-data="{ row }">
          {{ row.metadata?.requested_category || '—' }}
        </template>
        <template #actions-data="{ row }">
          <div class="flex flex-wrap gap-2">
            <UButton size="sm" icon="i-lucide-message-square" variant="soft" @click="openChat(row)">
              Message
            </UButton>
            <UButton size="sm" icon="i-lucide-link" @click="openLink(row)">
              Link doctor
            </UButton>
          </div>
        </template>
      </UTable>

      <div class="mt-4 flex justify-center">
        <UPagination v-model="page" :total="total" :page-size="pageSize" />
      </div>
    </UCard>

    <UModal v-model="chatOpen" :ui="{ width: 'sm:max-w-lg' }">
      <template #content>
      <div class="space-y-3 p-4">
        <div>
          <h3 class="text-lg font-semibold text-gray-900 dark:text-white">
            Message {{ chatTarget?.patient?.name || 'patient' }}
          </h3>
          <p class="text-sm text-gray-500 dark:text-gray-400">
            The patient sees this in their consultation chat and can reply.
          </p>
        </div>
        <ReceptionChat
          v-if="chatTarget"
          :consultation-id="chatTarget.id"
          :patient-name="chatTarget.patient?.name || ''"
        />
      </div>
      </template>
    </UModal>

    <UModal v-model="linkModalOpen">
      <template #content>
        <div class="space-y-4 p-4">
          <h3 class="text-lg font-semibold text-gray-900 dark:text-white">
            Link {{ selected?.patient?.name || 'patient' }} to a doctor
          </h3>
          <p class="text-sm text-gray-600 dark:text-gray-400">
            {{ selected?.metadata?.requested_category ? `Speciality: ${selected.metadata.requested_category}` : 'Choose an active, approved doctor.' }}
          </p>
          <UFormGroup label="Doctor">
            <USelectMenu
              v-model="doctorId"
              :options="doctorOptions"
              value-attribute="value"
              option-attribute="label"
              placeholder="Select a doctor"
            />
          </UFormGroup>
          <p v-if="linkError" class="text-sm text-red-600 dark:text-red-400">{{ linkError }}</p>
          <div class="flex justify-end gap-2">
            <UButton variant="outline" @click="linkModalOpen = false">Cancel</UButton>
            <UButton :loading="linking" :disabled="!doctorId" @click="linkDoctor">Link patient</UButton>
          </div>
        </div>
      </template>
    </UModal>
  </div>
</template>

<script setup>
definePageMeta({
  middleware: 'auth-admin'
})

const { get, post } = useAdminApi()
const toast = useToast()

const page = ref(1)
const pageSize = 15
const loading = ref(false)
const rows = ref([])
const total = ref(0)
const errorMessage = ref('')
const linkModalOpen = ref(false)
const chatOpen = ref(false)
const chatTarget = ref(null)
const selected = ref(null)
const doctorId = ref(null)
const doctorOptions = ref([])
const linking = ref(false)
const linkError = ref('')

const columns = [
  { key: 'scheduled_at', label: 'Scheduled' },
  { key: 'patient', label: 'Patient' },
  { key: 'category', label: 'Speciality' },
  { key: 'consultation_type', label: 'Type' },
  { key: 'reason', label: 'Reason' },
  { key: 'actions', label: 'Actions' }
]

function formatDate (val) {
  if (!val) return '—'
  try {
    return new Date(val).toLocaleString()
  } catch (_) {
    return val
  }
}

async function fetchList () {
  loading.value = true
  errorMessage.value = ''
  try {
    const res = await get('admin/waiting-room', {
      query: { page: String(page.value), per_page: String(pageSize) }
    })
    rows.value = Array.isArray(res?.data) ? res.data : []
    total.value = typeof res?.meta?.total === 'number' ? res.meta.total : rows.value.length
  } catch (e) {
    errorMessage.value = adminApiError(e, 'Failed to load the waiting room.')
  } finally {
    loading.value = false
  }
}

function openChat (row) {
  chatTarget.value = row
  chatOpen.value = true
}

async function openLink (row) {
  selected.value = row
  doctorId.value = null
  linkError.value = ''
  linkModalOpen.value = true
  doctorOptions.value = []
  const query = { per_page: '100', is_active: '1', is_approved: '1' }
  if (row.metadata?.requested_category) query.speciality = row.metadata.requested_category
  try {
    const res = await get('admin/doctors', { query })
    const data = Array.isArray(res?.data) ? res.data : []
    doctorOptions.value = data.map(doctor => ({
      value: doctor.user_id,
      label: `${doctor.user?.name || 'Doctor'} · ${doctor.user?.phone || doctor.user?.email || 'No contact'}`
    }))
  } catch (e) {
    linkError.value = adminApiError(e, 'Failed to load doctors.')
  }
}

async function linkDoctor () {
  if (!selected.value || !doctorId.value) return
  linking.value = true
  linkError.value = ''
  try {
    await post(`admin/consultations/${selected.value.id}/assign-doctor`, {
      doctor_id: doctorId.value
    })
    toast.add({ title: 'Patient linked to doctor', color: 'green' })
    linkModalOpen.value = false
    await fetchList()
  } catch (e) {
    const errors = e?.data?.errors
    const first = errors && typeof errors === 'object' ? Object.values(errors)[0] : null
    linkError.value = (Array.isArray(first) && first[0]) || adminApiError(e, 'Could not link this patient.')
  } finally {
    linking.value = false
  }
}

watch(page, () => {
  fetchList()
})

onMounted(() => {
  fetchList()
})
</script>

<template>
  <div class="space-y-6">
    <div class="flex items-center gap-3">
      <UButton to="/doctors" variant="ghost" icon="i-lucide-arrow-left" size="sm">
        Back
      </UButton>
      <div>
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">
          {{ doctor?.user?.name || 'Doctor profile' }}
        </h1>
        <p class="text-gray-600 dark:text-gray-300">
          Profile and contact details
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

    <div v-if="loading && !doctor" class="py-10 text-center text-gray-500 dark:text-gray-400">
      Loading...
    </div>

    <UCard v-else-if="doctor" :ui="{ background: 'bg-white dark:bg-gray-900', ring: 'ring-1 ring-gray-200 dark:ring-gray-800' }">
      <div class="flex flex-wrap items-center gap-2">
        <UBadge :color="doctor.is_approved ? 'green' : 'amber'" variant="soft">
          {{ doctor.is_approved ? 'Approved' : 'Pending approval' }}
        </UBadge>
        <UBadge :color="doctor.is_active ? 'green' : 'gray'" variant="soft">
          {{ doctor.is_active ? 'Active' : 'Inactive' }}
        </UBadge>
      </div>
      <dl class="mt-4 grid gap-3 sm:grid-cols-2">
        <div>
          <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">Phone</dt>
          <dd class="mt-0.5 text-gray-900 dark:text-white">{{ doctor.user?.phone || '—' }}</dd>
        </div>
        <div>
          <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">Email</dt>
          <dd class="mt-0.5 text-gray-900 dark:text-white">{{ doctor.user?.email || '—' }}</dd>
        </div>
        <div>
          <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">Speciality</dt>
          <dd class="mt-0.5 text-gray-900 dark:text-white">{{ doctor.speciality || '—' }}</dd>
        </div>
        <div>
          <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">Institution</dt>
          <dd class="mt-0.5 text-gray-900 dark:text-white">{{ doctor.institution?.name || '—' }}</dd>
        </div>
        <div>
          <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">Available from</dt>
          <dd class="mt-0.5 text-gray-900 dark:text-white">{{ doctor.availability_start_time || '—' }}</dd>
        </div>
        <div>
          <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">Available until</dt>
          <dd class="mt-0.5 text-gray-900 dark:text-white">{{ doctor.availability_end_time || '—' }}</dd>
        </div>
        <div>
          <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">License number</dt>
          <dd class="mt-0.5 text-gray-900 dark:text-white">{{ doctor.license_number || '—' }}</dd>
        </div>
        <div class="sm:col-span-2">
          <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">Profile</dt>
          <dd class="mt-0.5 text-gray-900 dark:text-white">{{ doctor.bio || '—' }}</dd>
        </div>
      </dl>
    </UCard>
  </div>
</template>

<script setup>
definePageMeta({
  middleware: 'auth-admin'
})

const route = useRoute()
const { get } = useAdminApi()

const doctor = ref(null)
const loading = ref(true)
const errorMessage = ref('')

onMounted(async () => {
  try {
    const res = await get(`admin/doctors/${route.params.id}`)
    doctor.value = res?.data ?? res
  } catch (e) {
    errorMessage.value = e?.data?.message || 'Failed to load this doctor.'
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-2xl font-bold text-gray-900 dark:text-white">
        Book a patient
      </h1>
      <p class="text-gray-600 dark:text-gray-300">
        Book a registered patient into the waiting room, or link them to a doctor now.
      </p>
    </div>

    <UAlert
      v-if="errorMessage"
      icon="i-lucide-alert-triangle"
      color="red"
      variant="soft"
      :title="errorMessage"
    />

    <UCard :ui="{ background: 'bg-white dark:bg-gray-900', ring: 'ring-1 ring-gray-200 dark:ring-gray-800' }">
      <UForm :state="form" class="space-y-4" @submit="onSubmit">
        <UFormGroup label="Find patient" name="search" hint="Search by name, email, or patient number.">
          <UInput v-model="patientSearch" icon="i-lucide-search" placeholder="Search patients" />
        </UFormGroup>
        <UFormGroup label="Patient" name="patient_id" required>
          <USelectMenu
            v-model="form.patient_id"
            :options="patientOptions"
            value-attribute="value"
            option-attribute="label"
            placeholder="Select a registered patient"
          />
        </UFormGroup>
        <UFormGroup label="Speciality" name="category" required>
          <USelectMenu
            v-model="form.category"
            :options="categoryOptions"
            value-attribute="value"
            option-attribute="label"
            placeholder="Select speciality"
          />
        </UFormGroup>
        <UFormGroup label="Doctor" name="doctor_id" hint="Leave empty to place the patient in the waiting room. Choosing a doctor schedules the visit and uses wallet credit.">
          <USelectMenu
            v-model="form.doctor_id"
            :options="doctorOptions"
            value-attribute="value"
            option-attribute="label"
            placeholder="Any available doctor"
          />
        </UFormGroup>
        <UFormGroup label="Date and time" name="scheduled_at" required>
          <UInput v-model="form.scheduled_at" type="datetime-local" />
        </UFormGroup>
        <UFormGroup label="Type" name="consultation_type" required>
          <USelectMenu
            v-model="form.consultation_type"
            :options="typeOptions"
            value-attribute="value"
            option-attribute="label"
          />
        </UFormGroup>
        <UFormGroup label="Reason" name="reason" required>
          <UTextarea v-model="form.reason" placeholder="Why is the patient being booked?" />
        </UFormGroup>
        <div class="flex gap-2">
          <UButton type="submit" :loading="saving">Book patient</UButton>
          <UButton variant="outline" to="/waiting-room">Waiting room</UButton>
        </div>
      </UForm>
    </UCard>
  </div>
</template>

<script setup>
definePageMeta({
  middleware: 'auth-admin'
})

const route = useRoute()
const router = useRouter()
const toast = useToast()
const { get, post } = useAdminApi()

const patientSearch = ref('')
const patientOptions = ref([])
const doctorOptions = ref([{ label: 'Waiting room — any available doctor', value: '' }])
const saving = ref(false)
const errorMessage = ref('')

const categoryOptions = [
  'General Doctor',
  'Physician',
  'Surgeon',
  'Paediatrician',
  'Nurse',
  'Pharmacist',
  'Gynecologist',
  'Dentist'
].map(value => ({ label: value, value }))

const typeOptions = [
  { label: 'Video', value: 'video' },
  { label: 'Audio', value: 'audio' },
  { label: 'Text', value: 'text' }
]

const form = reactive({
  patient_id: null,
  category: null,
  doctor_id: '',
  scheduled_at: '',
  consultation_type: 'video',
  reason: ''
})

function patientLabel (patient) {
  const number = patient.patient_number ? `${patient.patient_number} · ` : ''
  return `${number}${patient.name} · ${patient.phone || patient.email || ''}`
}

async function fetchPatients () {
  const query = { per_page: '50' }
  if (patientSearch.value) query.search = patientSearch.value
  const res = await get('admin/patients', { query })
  const data = Array.isArray(res?.data) ? res.data : []
  patientOptions.value = data.map(patient => ({ value: patient.id, label: patientLabel(patient) }))
  const preset = Number(route.query.patient)
  if (preset && !form.patient_id && patientOptions.value.some(option => option.value === preset)) {
    form.patient_id = preset
  }
}

async function fetchDoctors () {
  const options = [{ label: 'Waiting room — any available doctor', value: '' }]
  if (!form.category) {
    doctorOptions.value = options
    form.doctor_id = ''
    return
  }
  let data = []
  try {
    const res = await get('admin/doctors', {
      query: {
        per_page: '100',
        speciality: form.category,
        is_active: '1',
        is_approved: '1'
      }
    })
    data = Array.isArray(res?.data) ? res.data : []
  } catch (e) {
    errorMessage.value = adminApiError(e, 'Failed to load doctors.')
  }
  doctorOptions.value = options.concat(data.map(doctor => ({
    value: doctor.user_id,
    label: `${doctor.user?.name || 'Doctor'} · ${doctor.speciality || 'Speciality'} · ${doctor.user?.phone || doctor.user?.email || 'No contact'}`
  })))
  if (form.doctor_id && !doctorOptions.value.some(option => option.value === form.doctor_id)) {
    form.doctor_id = ''
  }
}

async function onSubmit () {
  errorMessage.value = ''
  if (!form.patient_id || !form.category || !form.scheduled_at || !form.reason.trim()) {
    errorMessage.value = 'Patient, speciality, time, and reason are required.'
    return
  }
  saving.value = true
  try {
    const payload = {
      patient_id: form.patient_id,
      category: form.category,
      scheduled_at: new Date(form.scheduled_at).toISOString(),
      consultation_type: form.consultation_type,
      reason: form.reason
    }
    if (form.doctor_id) payload.doctor_id = form.doctor_id
    await post('admin/bookings', payload)
    const linkedToDoctor = Boolean(form.doctor_id)
    toast.add({
      title: linkedToDoctor ? 'Patient booked with a doctor' : 'Patient added to the waiting room',
      color: 'green'
    })
    await router.push(linkedToDoctor ? '/patients' : '/waiting-room')
  } catch (e) {
    const errors = e?.data?.errors
    const first = errors && typeof errors === 'object' ? Object.values(errors)[0] : null
    errorMessage.value = (Array.isArray(first) && first[0]) || adminApiError(e, 'Could not book this patient.')
  } finally {
    saving.value = false
  }
}

watch(patientSearch, () => {
  fetchPatients().catch(() => {})
})

watch(() => form.category, () => {
  fetchDoctors().catch(() => {})
})

onMounted(async () => {
  try {
    await fetchPatients()
  } catch (e) {
    errorMessage.value = adminApiError(e, 'Failed to load patients.')
  }
})
</script>

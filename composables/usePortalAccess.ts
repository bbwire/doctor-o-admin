export const RECEPTIONIST_PERMISSIONS = [
  'view_patients',
  'book_patients',
  'view_waiting_room',
  'link_patients',
  'view_doctors'
] as const

export const ACCOUNTANT_PERMISSIONS = [
  'manage_finance'
] as const

const IMPLIED_BY: Record<string, string> = {
  view_patients: 'manage_users',
  book_patients: 'manage_consultations',
  view_waiting_room: 'manage_consultations',
  link_patients: 'manage_consultations',
  view_doctors: 'manage_healthcare_professionals'
}

export function usePortalAccess () {
  const { user } = useAuth()

  const isReceptionist = computed(() => user.value?.role === 'receptionist')
  const isAccountant = computed(() => user.value?.role === 'accountant')
  const isSuperAdmin = computed(() => Boolean(user.value?.is_super_admin || user.value?.role === 'super_admin'))

  function can (permission: string) {
    const current = user.value
    if (!current) return false
    if (current.is_super_admin || current.role === 'super_admin') return true
    if (current.role === 'receptionist') {
      return (RECEPTIONIST_PERMISSIONS as readonly string[]).includes(permission)
    }
    if (current.role === 'accountant') {
      return (ACCOUNTANT_PERMISSIONS as readonly string[]).includes(permission)
    }
    if (current.role !== 'admin') return false
    const permissions = Array.isArray(current.permissions) ? current.permissions : []
    if (permissions.includes(permission)) return true
    const parent = IMPLIED_BY[permission]
    return Boolean(parent && permissions.includes(parent))
  }

  return { user, isReceptionist, isAccountant, isSuperAdmin, can }
}

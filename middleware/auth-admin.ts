export default defineNuxtRouteMiddleware(async (to) => {
  const { user, restoreSession, clearAuth } = useAuth()

  if (!user.value) {
    await restoreSession()
  }

  const portalRoles = ['admin', 'super_admin', 'receptionist', 'accountant']
  if (!user.value || !portalRoles.includes(user.value.role)) {
    clearAuth()
    return navigateTo('/auth/login')
  }

  if (user.value.role === 'receptionist' && !isReceptionPath(to.path)) {
    return navigateTo('/')
  }

  if (user.value.role === 'accountant' && !isFinancePath(to.path)) {
    return navigateTo('/finance')
  }
})

const RECEPTION_PATHS = [
  /^\/$/,
  /^\/waiting-room$/,
  /^\/book$/,
  /^\/patients$/,
  /^\/patients\/\d+$/,
  /^\/doctors$/,
  /^\/doctors\/\d+$/,
  /^\/notifications$/
]

function isReceptionPath (path: string) {
  return RECEPTION_PATHS.some(pattern => pattern.test(path))
}

function isFinancePath (path: string) {
  return path === '/finance' || path.startsWith('/finance/') || path === '/notifications'
}

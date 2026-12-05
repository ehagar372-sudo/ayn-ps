
import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { listSupervisors } from '@/app/actions/supervisors'
import { SupervisorManagement } from '@/components/supervisor-management'
import { SectionShell } from '@/components/supervisor/section-shell'
import { getAccess, isActiveAdmin } from '@/lib/session'

export const metadata: Metadata = {
  title: 'إدارة المشرفين',
  robots: { index: false, follow: false },
}

export default async function SupervisorManagementPage() {
  const access = await getAccess()

  if (!access) {
    redirect('/sign-in')
  }

  if (access.role === 'supervisor' && access.status === 'active') {
    redirect('/supervisor')
  }

  if (!isActiveAdmin(access)) {
    redirect('/')
  }

  const supervisors = await listSupervisors()

  return (
    <SectionShell
      active="manage"
      isAdmin
      title="إدارة المشرفين"
      description="إضافة الحسابات المصرّح لها بدخول غرفة العمليات وإيقافها بأمان."
    >
      <SupervisorManagement initial={supervisors} currentUserId={access.id} />
    </SectionShell>
  )
}

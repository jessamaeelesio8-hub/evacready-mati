import { AdminLayout } from '../../components/layout/AdminLayout'
import { useAuth } from '../../hooks/useAuth'
import { authService } from '../../services/authService'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { Input } from '../../components/common/FormFields'
import { Button } from '../../components/common/Button'

const schema = z.object({
  full_name: z.string().min(2, 'Name is required'),
  phone: z.string().optional(),
})
type FormInput = z.infer<typeof schema>

export default function AdminSettingsPage() {
  const { user, profile, refreshProfile } = useAuth()
  const [success, setSuccess] = useState(false)
  const [serverError, setServerError] = useState('')

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormInput>({
    defaultValues: { full_name: profile?.full_name || '', phone: profile?.phone || '' },
  })

  const onSubmit = async (data: FormInput) => {
    setServerError('')
    setSuccess(false)
    const { error } = await authService.updateProfile(user!.id, data)
    if (error) { setServerError(error.message); return }
    await refreshProfile()
    setSuccess(true)
  }

  return (
    <AdminLayout>
      <div className="max-w-lg space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#172B3A]">Settings</h1>
          <p className="text-[#64748B] text-sm">Manage your admin profile</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
          <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-100">
            <div className="w-14 h-14 rounded-full bg-[#DC2626] flex items-center justify-center text-white text-xl font-bold">
              {profile?.full_name?.[0]?.toUpperCase() || 'A'}
            </div>
            <div>
              <p className="font-semibold text-[#172B3A]">{profile?.full_name || 'Admin'}</p>
              <p className="text-sm text-[#64748B]">{profile?.email}</p>
              <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full mt-1 inline-block">Administrator</span>
            </div>
          </div>

          {success && <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-700">Profile updated.</div>}
          {serverError && <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{serverError}</div>}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input label="Full Name" error={errors.full_name?.message} {...register('full_name')} />
            <Input label="Email" value={profile?.email || ''} disabled className="bg-gray-50 text-gray-500" />
            <Input label="Phone" {...register('phone')} />
            <Button type="submit" loading={isSubmitting}>Save Changes</Button>
          </form>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
          <p className="text-amber-800 text-sm font-medium mb-1">Admin Role Security</p>
          <p className="text-amber-700 text-xs">Role changes are restricted. To promote a user to admin, use the Supabase dashboard and update the profiles table directly with the service role. Never expose the service role key in frontend code.</p>
        </div>
      </div>
    </AdminLayout>
  )
}

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { UserLayout } from '../../components/layout/UserLayout'
import { useAuth } from '../../hooks/useAuth'
import { authService } from '../../services/authService'
import { Input } from '../../components/common/FormFields'
import { Button } from '../../components/common/Button'
import { formatDateTime } from '../../utils/constants'

const schema = z.object({
  full_name: z.string().min(2, 'Name is required'),
  phone: z.string().optional(),
})
type FormInput = z.infer<typeof schema>

export default function ProfilePage() {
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
    <UserLayout>
      <div className="max-w-lg space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#172B3A]">My Profile</h1>
          <p className="text-[#64748B] text-sm mt-1">Manage your account information</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
          <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-100">
            <div className="w-14 h-14 rounded-full bg-[#123047] flex items-center justify-center text-white text-xl font-bold">
              {profile?.full_name?.[0]?.toUpperCase() || '?'}
            </div>
            <div>
              <p className="font-semibold text-[#172B3A]">{profile?.full_name || 'Resident'}</p>
              <p className="text-sm text-[#64748B]">{profile?.email}</p>
              <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full mt-1 inline-block">Standard User</span>
            </div>
          </div>

          {success && <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-700">Profile updated successfully.</div>}
          {serverError && <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{serverError}</div>}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input label="Full Name" error={errors.full_name?.message} {...register('full_name')} />
            <Input label="Email Address" value={profile?.email || ''} disabled className="bg-gray-50 text-gray-500" />
            <Input label="Phone Number" placeholder="+63 9XX XXX XXXX" {...register('phone')} />
            <Button type="submit" loading={isSubmitting}>Save Changes</Button>
          </form>

          <div className="mt-6 pt-6 border-t border-gray-100">
            <p className="text-xs text-[#64748B]">Member since {formatDateTime(profile?.created_at || '')}</p>
          </div>
        </div>
      </div>
    </UserLayout>
  )
}

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { AuthLayout } from './AuthLayout';
import { Field, Input } from '../../components/ui/FormFields';
import { Button } from '../../components/ui/Button';
import { updatePassword } from '../../services/auth/authService';

const schema = z
  .object({
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirm_password: z.string(),
  })
  .refine((d) => d.password === d.confirm_password, {
    message: 'Passwords do not match',
    path: ['confirm_password'],
  });

export function ResetPasswordPage() {
  const [done, setDone] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: z.infer<typeof schema>) => {
    setServerError(null);
    try {
      await updatePassword(values.password);
      setDone(true);
    } catch (e) {
      setServerError(e instanceof Error ? e.message : 'Unable to update password.');
    }
  };

  return (
    <AuthLayout title="Set new password" subtitle="Choose a strong new password for your EvacReady Mati account.">
      {done ? (
        <div className="flex flex-col gap-4">
          <div className="flex items-start gap-2.5 rounded-[10px] border border-success/30 bg-tint-green p-3.5 text-[13px] text-[#15803d]">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>Your password has been updated. You can now sign in with your new password.</span>
          </div>
          <Link to="/login">
            <Button fullWidth size="lg">
              Continue to Sign in
            </Button>
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
          {serverError && (
            <div role="alert" className="flex items-start gap-2 rounded-[8px] border border-emergency/30 bg-tint-red p-3 text-[13px] text-emergency">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{serverError}</span>
            </div>
          )}
          <Field label="New password" htmlFor="rp-pass" error={errors.password?.message} required>
            <Input id="rp-pass" type="password" hasError={Boolean(errors.password)} {...register('password')} />
          </Field>
          <Field label="Confirm new password" htmlFor="rp-confirm" error={errors.confirm_password?.message} required>
            <Input id="rp-confirm" type="password" hasError={Boolean(errors.confirm_password)} {...register('confirm_password')} />
          </Field>
          <Button type="submit" size="lg" fullWidth loading={isSubmitting}>
            Update password
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}

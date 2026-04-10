'use client';
import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { forgotPasswordSchema } from '@/schemas';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import Link from 'next/link';
import LoginPattern from '@/components/patterns/AuthPattern';

const ForgotPassword = () => {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const email = watch('email');

  const onSubmit = async (data: { email: string }) => {
    setLoading(true);
    setError(null);
    try {
      // TODO: Replace with actual API call to password reset request endpoint
      // const response = await fetch('/api/auth/password-reset/request', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ email: data.email }),
      // });
      // if (!response.ok) throw new Error('Failed to request password reset');

      console.log('Password reset request sent to:', data.email);
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='flex h-screen'>
      <div className='flex-1 h-full p-2 rounded-3xl'>
        <div className='rounded-3xl h-full overflow-hidden'>
          <LoginPattern>
            <div className='flex text-white flex-col gap-6 relative z-10 p-8'>
              <p className='leading-7'>Reset Your Password</p>
              <p className='text-4xl font-light'>
                Securely regain access to <br /> your account
              </p>
            </div>
          </LoginPattern>
        </div>
      </div>
      <div className='flex-1'>
        <div className='h-full flex items-center justify-center'>
          <div className='w-full max-w-md p-8 rounded-2xl bg-white/90 backdrop-blur-sm'>
            <h2 className='text-4xl text-primary font-bold mb-6 text-center'>
              Forgot Password?
            </h2>

            {submitted ? (
              <div className='flex flex-col gap-4 text-center'>
                <p className='text-lg text-green-600 font-semibold'>
                  Check your email!
                </p>
                <p className='text-gray-700'>
                  If an account exists with the email <strong>{email}</strong>,
                  you will receive a password reset link shortly.
                </p>
                <p className='text-sm text-gray-500'>
                  Please check your spam folder if you do not see the email.
                </p>
                <Link
                  href='/login'
                  className='mt-4 bg-primary text-white rounded-md px-4 py-2 hover:bg-primary/90 transition-colors duration-300 text-center'
                >
                  Back to Login
                </Link>
              </div>
            ) : (
              <form
                className='flex flex-col gap-4'
                onSubmit={handleSubmit(onSubmit)}
              >
                <div>
                  <label className='block text-sm font-medium text-gray-700 mb-2'>
                    Email Address
                  </label>
                  <Input
                    type='email'
                    placeholder='Enter your email'
                    {...register('email')}
                    className='border border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary'
                  />
                  {errors.email && (
                    <p className='text-red-500 text-sm mt-1'>
                      {errors.email.message?.toString()}
                    </p>
                  )}
                </div>

                {error && (
                  <div className='bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded'>
                    {error}
                  </div>
                )}

                <button
                  type='submit'
                  disabled={loading}
                  className='bg-primary text-white rounded-md px-4 py-2 hover:bg-primary/90 transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed'
                >
                  {loading ? 'Sending...' : 'Send Reset Link'}
                </button>

                <Link
                  href='/login'
                  className='text-center text-sm text-primary hover:text-primary/80 transition-colors'
                >
                  Back to Login
                </Link>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;

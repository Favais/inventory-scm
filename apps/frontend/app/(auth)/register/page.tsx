'use client';

import { useState } from 'react';
import Link from 'next/link';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { AiOutlineEye, AiOutlineEyeInvisible } from 'react-icons/ai';
import { z } from 'zod';
import { registerSchema } from '@/schemas';
import { Input } from '@/components/ui/input';
import SpinLoader from '@/components/SpinLoader';
import api from '@/lib/api';
import { AxiosError } from 'axios';

type RegisterFormValues = z.infer<typeof registerSchema>;

const Register = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [registeredEmail, setRegisteredEmail] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (formValues: RegisterFormValues) => {
    try {
      setLoading(true);
      setError('');
      await api.post('/auth/register', {
        firstName: formValues.firstName,
        lastName: formValues.lastName,
        email: formValues.email,
        password: formValues.password,
      });
      setRegisteredEmail(formValues.email);
      reset();
    } catch (requestError) {
      const responseMessage = (
        requestError as AxiosError<{ message?: string | string[] }>
      ).response?.data?.message;
      setError(
        Array.isArray(responseMessage)
          ? responseMessage.join(', ')
          : responseMessage ||
              (requestError as Error).message ||
              'Registration failed. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='flex min-h-screen'>
      <div className='hidden flex-1 p-2 md:block'>
        <div className='h-full overflow-hidden rounded-3xl' />
      </div>
      <div className='flex flex-1 items-center justify-center px-4 py-8'>
        <div className='w-full max-w-md rounded-2xl bg-white/90 p-8 backdrop-blur-sm'>
          <h1 className='mb-2 text-center text-4xl font-bold text-primary'>
            Create an account
          </h1>
          <p className='mb-6 text-center text-sm text-gray-500'>
            Sign up to get started with Inventory and Supplychain.
          </p>

          {registeredEmail ? (
            <div
              role='status'
              className='rounded-md border border-green-200 bg-green-50 p-4 text-sm text-green-800'
            >
              <p className='font-semibold'>Registration received</p>
              <p className='mt-1'>
                Your account for {registeredEmail} needs to be activated by an
                administrator before you can log in.
              </p>
            </div>
          ) : (
            <form
              className='flex flex-col gap-4'
              onSubmit={handleSubmit(onSubmit)}
              noValidate
            >
              {error && (
                <p
                  role='alert'
                  className='rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700'
                >
                  {error}
                </p>
              )}
              <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
                <div>
                  <Input
                    placeholder='First name'
                    aria-label='First name'
                    aria-invalid={Boolean(errors.firstName)}
                    autoComplete='given-name'
                    {...register('firstName')}
                  />
                  {errors.firstName && (
                    <p className='mt-1 text-xs text-red-600'>
                      {errors.firstName.message}
                    </p>
                  )}
                </div>
                <div>
                  <Input
                    placeholder='Last name'
                    aria-label='Last name'
                    aria-invalid={Boolean(errors.lastName)}
                    autoComplete='family-name'
                    {...register('lastName')}
                  />
                  {errors.lastName && (
                    <p className='mt-1 text-xs text-red-600'>
                      {errors.lastName.message}
                    </p>
                  )}
                </div>
              </div>
              <div>
                <Input
                  type='email'
                  placeholder='Email'
                  aria-label='Email'
                  aria-invalid={Boolean(errors.email)}
                  autoComplete='email'
                  {...register('email')}
                />
                {errors.email && (
                  <p className='mt-1 text-xs text-red-600'>
                    {errors.email.message}
                  </p>
                )}
              </div>
              <div>
                <div className='relative'>
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    placeholder='Password'
                    aria-label='Password'
                    aria-invalid={Boolean(errors.password)}
                    autoComplete='new-password'
                    className='pr-10'
                    {...register('password')}
                  />
                  <button
                    type='button'
                    onClick={() => setShowPassword(!showPassword)}
                    className='absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700'
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <AiOutlineEyeInvisible size={20} />
                    ) : (
                      <AiOutlineEye size={20} />
                    )}
                  </button>
                </div>
                {errors.password ? (
                  <p className='mt-1 text-xs text-red-600'>
                    {errors.password.message}
                  </p>
                ) : (
                  <p className='mt-1 text-xs text-gray-500'>
                    8–32 characters with uppercase, lowercase, a number, and a
                    special character.
                  </p>
                )}
              </div>
              <div>
                <div className='relative'>
                  <Input
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder='Confirm password'
                    aria-label='Confirm password'
                    aria-invalid={Boolean(errors.confirmPassword)}
                    autoComplete='new-password'
                    className='pr-10'
                    {...register('confirmPassword')}
                  />
                  <button
                    type='button'
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    className='absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700'
                    aria-label={
                      showConfirmPassword
                        ? 'Hide confirm password'
                        : 'Show confirm password'
                    }
                  >
                    {showConfirmPassword ? (
                      <AiOutlineEyeInvisible size={20} />
                    ) : (
                      <AiOutlineEye size={20} />
                    )}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className='mt-1 text-xs text-red-600'>
                    {errors.confirmPassword.message}
                  </p>
                )}
              </div>
              <button
                type='submit'
                disabled={loading}
                className='flex justify-center rounded-md bg-primary px-4 py-2 text-white transition-colors duration-300 hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-70'
              >
                {loading ? <SpinLoader /> : 'Create account'}
              </button>
            </form>
          )}

          <p className='mt-6 text-center text-sm text-gray-500'>
            Already have an account?{' '}
            <Link
              href='/login'
              className='text-primary transition-colors hover:text-primary/80'
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;

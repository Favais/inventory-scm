'use client';
import { Input } from '@/components/ui/input';
import { loginSchema } from '@/schemas';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import Link from 'next/link';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { FaGoogle } from 'react-icons/fa';
import { AiOutlineEye, AiOutlineEyeInvisible } from 'react-icons/ai';
import { useLogin } from '@/hooks/useLogin';
import { useState } from 'react';
import { useWatch } from 'react-hook-form';
import SpinLoader from '@/components/SpinLoader';

const Login = () => {
  const { login, loading, error } = useLogin();
  const [showPassword, setShowPassword] = useState(false);
  const { register, handleSubmit, control } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
  });

  const email = useWatch({ control, name: 'email' });
  const isEmailValid = loginSchema.shape.email.safeParse(email).success;

  const onSubmit = async (data: {
    email: string;
    password: string;
    rememberMe: boolean;
  }) => {
    try {
      login(data);
    } catch (err) {
      console.error('Login error:', err);
    }
  };
  return (
    <div className='flex h-screen'>
      <div className='flex-1 h-full p-2 rounded-3xl'>
        <div className='rounded-3xl h-full overflow-hidden'>
          {/* <LoginPattern>
            <div className='flex text-white flex-col gap-6 relative z-10 p-8'>
              <p className='leading-7'>You can easily Manage</p>
              <p className='text-4xl font-light'>
                Inventory and Supplychain <br /> Handled all in one place
              </p>
            </div>
          </LoginPattern> */}
        </div>
      </div>
      <div className='flex-1'>
        <div className='h-full flex items-center justify-center'>
          <div className='w-full max-w-md p-8 rounded-2xl bg-white/90 backdrop-blur-sm'>
            <h2 className='text-4xl text-primary font-bold mb-6 text-center'>
              Sign in
            </h2>
            <form
              className='flex flex-col gap-4'
              onSubmit={handleSubmit(onSubmit)}
            >
              {error && (
                <p
                  role='alert'
                  className='rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700'
                >
                  {error}
                </p>
              )}
              <div>
                <Input
                  type='email'
                  placeholder='Email'
                  {...register('email')}
                  className='border border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary'
                />
              </div>
              {isEmailValid && (
                <>
                  <div className='relative'>
                    <Input
                      type={showPassword ? 'text' : 'password'}
                      placeholder='Password'
                      {...register('password')}
                      className='border border-gray-300 rounded-md px-4 py-2 pr-10 focus:outline-none focus:ring-2 focus:ring-primary'
                    />
                    <button
                      type='button'
                      onClick={() => setShowPassword(!showPassword)}
                      className='absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors'
                      aria-label={
                        showPassword ? 'Hide password' : 'Show password'
                      }
                    >
                      {showPassword ? (
                        <AiOutlineEyeInvisible size={20} />
                      ) : (
                        <AiOutlineEye size={20} />
                      )}
                    </button>
                  </div>
                  <div className='flex items-center justify-between gap-4'>
                    <label className='flex items-center gap-2 cursor-pointer'>
                      <input
                        type='checkbox'
                        {...register('rememberMe')}
                        className='w-4 h-4 rounded border-gray-300 text-primary focus:ring-2 focus:ring-primary'
                      />
                      <span className='text-sm text-gray-700'>
                        Remember me for 30 days
                      </span>
                    </label>
                    <Link
                      href='/forgot-password'
                      className='text-sm text-primary hover:text-primary/80 transition-colors'
                    >
                      Forgot password?
                    </Link>
                  </div>
                </>
              )}
              <button
                type='submit'
                className='bg-primary flex justify-center text-white rounded-md px-4 py-2 hover:bg-primary/90 transition-colors duration-300'
              >
                {loading ? <SpinLoader /> : 'Sign in'}
              </button>
            </form>
            <div>
              <div className='flex mt-6 items-center gap-4 w-fit whitespace-nowrap'>
                <Separator className='' />
                <p className='text-center text-sm text-gray-500'>
                  Or signin with
                </p>
                <Separator className='' />
              </div>
              <div className='mt-5 w-full'>
                <Button
                  variant='outline'
                  className='border border-gray-300 text-gray-700 hover:bg-gray-100 w-full'
                >
                  <FaGoogle className='mr-2' />
                  Sign in with Google
                </Button>
              </div>
            </div>
            <div>
              <p className='text-sm text-gray-500 mt-6 text-center'>
                Don&apos;t have an account?{' '}
                <Link
                  href='/register'
                  className='text-primary hover:text-primary/80 transition-colors'
                >
                  Sign up
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;

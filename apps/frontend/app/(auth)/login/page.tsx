import LoginPattern from '@/components/patterns/AuthPattern';
import React from 'react';

const Login = () => {
  return (
    <div className='flex '>
      <div className='flex-1'></div>
      <div className='relative flex-1'>
        <LoginPattern>
          <div className='flex justify-center items-center h-full'>Login</div>
        </LoginPattern>
      </div>
    </div>
  );
};

export default Login;

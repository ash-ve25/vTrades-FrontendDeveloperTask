'use client'
import { store } from '@/lib/apis/store';
import { SessionProvider } from 'next-auth/react';
import React, { Suspense } from 'react'
import { Toaster } from 'react-hot-toast';
import { Provider } from 'react-redux';

const Providers = ({ children }: Readonly<{ children: React.ReactNode; }>) => {
    return (
        <>
            <SessionProvider>
                <Provider store={store}>
                    <Suspense fallback={null}>
                        <Toaster />
                        {children}
                    </Suspense>
                </Provider>
            </SessionProvider>
        </>
    )
}

export default Providers
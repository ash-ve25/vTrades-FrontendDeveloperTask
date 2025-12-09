'use client'
import AuthLayout from '@/layouts/AuthLayout';
import React from 'react'

const Providers = ({ children }: Readonly<{ children: React.ReactNode; }>) => {
    return (
        <>
            <AuthLayout>
                {children}
            </AuthLayout>
        </>
    )
}

export default Providers
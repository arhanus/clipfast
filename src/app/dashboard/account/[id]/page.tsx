import React from 'react'
import api from '@/lib/axios'
import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import { notFound } from 'next/navigation'
import { ProfileInformation } from '@/components/ProfileInformation'
import { ChangePassword } from '@/components/ChangePassword'
import DeleteAccount from '@/components/DeleteAccount'
import { isAxiosError } from 'axios'
interface User {
  id: string | number
  name: string
  email: string
}

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

// Server Component for fetching user data
async function getUserData(userId: string): Promise<User | null> {
  try {
    const cookieStore = await cookies()
    const cookieString = cookieStore.toString()
    const response = await api.get(`${process.env.NEXT_PUBLIC_API_URL}/api/get-user`, {
      headers: { 
        Cookie: cookieString
      }
    });
    
    const user = response.data.user;
    
    if (!user || userId !== user.id.toString()) {
      return null;
    }

    return user;
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 401) {
      redirect('/login');
    }
    return null;
  }
}

// Client Component
const AccountPageContent = ({ user }: { user: User }) => {
  return (
    <div className="container mx-auto px-4 pb-4">      
      <div className="grid gap-4">
        {/* Profile Information */}
        <ProfileInformation user={user} />

        {/* Security Settings */}
        <ChangePassword />

        {/* Account Deletion */}
        <DeleteAccount currentUsername={user.name} />
      </div>
    </div>
  )
}

// Page Component
export default async function AccountPage({ params }: PageProps) {
  const { id: userId } = await params;
  const user = await getUserData(userId);
  
  if (!user) {
    return notFound();
  }

  return <AccountPageContent user={user} />;
} 
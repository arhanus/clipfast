'use client'

import React from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useToast } from '@/components/ui/use-toast'
import api from '@/lib/axios'
import { isAxiosError } from 'axios'
// Password visibility toggle component
const PasswordInput = ({ 
  id, 
  label, 
  value, 
  onChange,
  error
}: { 
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  error?: string
}) => {
  const [showPassword, setShowPassword] = React.useState(false)

  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input
          id={id}
          type={showPassword ? "text" : "password"}
          className={`pr-10 ${error ? 'border-red-500' : ''}`}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          maxLength={30}
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
          onClick={() => setShowPassword(!showPassword)}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4"
          >
            {showPassword ? (
              <>
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                <line x1="1" y1="1" x2="23" y2="23" />
              </>
            ) : (
              <>
                <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                <circle cx="12" cy="12" r="3" />
              </>
            )}
          </svg>
        </Button>
      </div>
      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  )
}

export const ChangePassword = () => {
  const [currentPassword, setCurrentPassword] = React.useState('')
  const [newPassword, setNewPassword] = React.useState('')
  const [confirmPassword, setConfirmPassword] = React.useState('')
  const [isLoading, setIsLoading] = React.useState(false)
  const [errors, setErrors] = React.useState<{[key: string]: string}>({})
  const { toast } = useToast()

  const validateForm = () => {
    const newErrors: {[key: string]: string} = {}

    if (!currentPassword) {
      newErrors.currentPassword = 'Current password is required'
    }

    if (!newPassword) {
      newErrors.newPassword = 'New password is required'
    } else if (newPassword.length < 8) {
      newErrors.newPassword = 'Password must be at least 8 characters'
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your new password'
    } else if (confirmPassword !== newPassword) {
      newErrors.confirmPassword = 'Passwords do not match'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }

    setIsLoading(true)

    try {
      // Verify current password with backend
      const verifyResponse = await api.post(
        `${process.env.NEXT_PUBLIC_API_URL}/api/user/verify-password`,
        { currentPassword },
        { withCredentials: true }
      )

      if (verifyResponse.status === 200) {
        // If password is correct, update to new password
        await api.put(
          `${process.env.NEXT_PUBLIC_API_URL}/api/user/update-password`,
          {
            currentPassword,
            newPassword
          },
          { withCredentials: true }
        )

        toast({
          title: "Success",
          description: "Your password has been updated successfully.",
        })

        setCurrentPassword('')
        setNewPassword('')
        setConfirmPassword('')
        setErrors({})
      }
    } catch (error: unknown) {
      console.error('Error during password change:', error)
      if (isAxiosError(error) && error.response?.status === 401) {
        setErrors(prev => ({
          ...prev,
          currentPassword: 'Current password is incorrect'
        }))
      } else {
        const errorMessage = error instanceof Error ? error.message : 'Failed to update password. Please try again.'
        toast({
          title: "Error",
          description: errorMessage,
          variant: "destructive",
        })
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card className="bg-sidebar shadow-none">
      <CardHeader>
        <CardTitle>Security Settings</CardTitle>
        <CardDescription>Manage your account security</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="grid gap-4">
          <PasswordInput 
            id="current-password" 
            label="Current Password" 
            value={currentPassword}
            onChange={setCurrentPassword}
            error={errors.currentPassword}
          />
          <PasswordInput 
            id="new-password" 
            label="New Password" 
            value={newPassword}
            onChange={setNewPassword}
            error={errors.newPassword}
          />
          <PasswordInput 
            id="confirm-password" 
            label="Confirm New Password" 
            value={confirmPassword}
            onChange={setConfirmPassword}
            error={errors.confirmPassword}
          />
          <Button 
            type="submit" 
            className="w-fit"
            disabled={isLoading}
          >
            {isLoading ? "Updating..." : "Update Password"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
} 
'use client'

import React from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { toast } from "sonner"
import api from '@/lib/axios'

interface ProfileInformationProps {
  user: {
    name: string
    email: string
  }
}

export const ProfileInformation = ({ user }: ProfileInformationProps) => {
  const [name, setName] = React.useState(user.name)
  const [isLoading, setIsLoading] = React.useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      await api.put(`${process.env.NEXT_PUBLIC_API_URL}/api/user/update-name`, { newName: name }, {withCredentials: true})
      toast("Your name has been updated successfully.")
    } catch {
      toast("Failed to update your name. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card className="bg-sidebar shadow-none">
      <CardHeader>
        <CardTitle>Profile Information</CardTitle>
        <CardDescription>Update your account profile information</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="name">Name</Label>
            <Input 
              id="name" 
              placeholder="Your name" 
              value={name}
              maxLength={14}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input 
              id="email" 
              type="email" 
              placeholder="Your email" 
              value={user.email} 
              disabled 
            />
          </div>
          <Button 
            type="submit" 
            className="w-fit"
            disabled={isLoading || name === user.name}
          >
            {isLoading ? "Saving..." : "Save Changes"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
} 
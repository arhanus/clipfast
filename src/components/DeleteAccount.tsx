'use client'
import React from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import api from '@/lib/axios'
import { redirect } from 'next/navigation'
import { toast } from './ui/use-toast'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog"
import { Input } from "./ui/input"
import { Label } from "./ui/label"

interface DeleteAccountProps {
  currentUsername: string;
}

const DeleteAccount = ({ currentUsername }: DeleteAccountProps) => {
    const [isOpen, setIsOpen] = React.useState(false)
    const [username, setUsername] = React.useState('')
    const [isLoading, setIsLoading] = React.useState(false)
    const handleDeleteAccount = async () => {
        setIsLoading(true)
        try {
            const response = await api.delete(`${process.env.NEXT_PUBLIC_API_URL}/api/user/delete-account`, {withCredentials: true}) 
            if (response.status === 200) {
                redirect('/login')
            }
        } catch {
            toast({
                title: 'Error',
                description: 'Failed to delete account',
                variant: 'destructive'
            })
        } finally {
            setIsLoading(false)
            redirect('/login')
        }
    }

  return (
    <>
      <Card className="border-destructive shadow-none bg-sidebar">
        <CardHeader>
          <CardTitle className="text-destructive">Delete Account</CardTitle>
          <CardDescription>Permanently delete your account and all associated data</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            This action cannot be undone. All your data will be permanently deleted.
          </p>
          <Button onClick={() => setIsOpen(true)} variant="destructive" className="w-fit">Delete Account</Button>
        </CardContent>
      </Card>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Are you absolutely sure?</DialogTitle>
            <DialogDescription>
              This action cannot be undone. This will permanently delete your account
              and remove your data from our servers.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="username">Please type your username to confirm</Label>
              <Input
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your username"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsOpen(false)}>
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleDeleteAccount}
              disabled={isLoading || username !== currentUsername}
            >
              {isLoading ? "Deleting..." : "Delete Account"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default DeleteAccount
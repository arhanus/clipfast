import React from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

const BillingPage = () => {
  return (
    <div className="container mx-auto px-4">
      
      <div className="grid gap-8">
        {/* Current Plan */}
        <Card className="bg-sidebar">
          <CardHeader>
            <CardTitle>Current Plan</CardTitle>
            <CardDescription>Your current subscription plan and billing details</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold">Pro Plan  <Badge className='ml-2' variant="secondary">Active</Badge></h3>
                  <p className="text-sm text-muted-foreground">$29/month</p>
                </div>
               
              </div>
              <p className="text-sm text-muted-foreground">Next billing date: March 1, 2024</p>
              <Button>Upgrade Plan</Button>
            </div>
          </CardContent>
        </Card>

        {/* Payment Method */}
        <Card className="bg-sidebar">
          <CardHeader>
            <CardTitle>Payment Method</CardTitle>
            <CardDescription>Manage your payment methods</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="rounded-md bg-muted p-2">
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
                      <rect width="20" height="14" x="2" y="5" rx="2" />
                      <line x1="2" x2="22" y1="10" y2="10" />
                    </svg>
                  </div>
                  <div>
                    <p className="font-medium">•••• 4242</p>
                    <p className="text-sm text-muted-foreground">Expires 12/24</p>
                  </div>
                </div>
                <Button variant="outline">Update</Button>
              </div>
              <Button variant="outline" className="w-full">Add Payment Method</Button>
            </div>
          </CardContent>
        </Card>

        {/* Billing History */}
        <Card className="bg-sidebar">
          <CardHeader>
            <CardTitle>Billing History</CardTitle>
            <CardDescription>View your billing history and download invoices</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid gap-4">
                <div className="flex items-center justify-between py-2">
                  <div>
                    <p className="font-medium">February 2024</p>
                    <p className="text-sm text-muted-foreground">Pro Plan - Monthly</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <Badge variant="secondary">Paid</Badge>
                    <Button variant="outline" size="sm">Download</Button>
                  </div>
                </div>
                <div className="flex items-center justify-between py-2">
                  <div>
                    <p className="font-medium">January 2024</p>
                    <p className="text-sm text-muted-foreground">Pro Plan - Monthly</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <Badge variant="secondary">Paid</Badge>
                    <Button variant="outline" size="sm">Download</Button>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Cancel Subscription */}
        <Card className="border-destructive">
          <CardHeader>
            <CardTitle className="text-destructive">Cancel Subscription</CardTitle>
            <CardDescription>Cancel your current subscription plan</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Your subscription will remain active until the end of the current billing period.
            </p>
            <Button variant="destructive">Cancel Subscription</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default BillingPage 
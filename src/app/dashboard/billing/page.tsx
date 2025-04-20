import React from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

const BillingPage = () => {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Billing & Subscription</h1>
      
      <div className="grid gap-8">
        {/* Current Plan */}
        <Card>
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle>Current Plan</CardTitle>
                <CardDescription>Manage your subscription plan</CardDescription>
              </div>
              <Badge variant="secondary">Pro Plan</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4">
              <div className="flex justify-between items-center">
                <div>
                  <p className="font-medium">$24.99/month</p>
                  <p className="text-sm text-muted-foreground">Billed monthly</p>
                </div>
                <Button variant="outline">Change Plan</Button>
              </div>
              <div className="border-t pt-4">
                <p className="text-sm text-muted-foreground">Next billing date: March 15, 2024</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Payment Method */}
        <Card>
          <CardHeader>
            <CardTitle>Payment Method</CardTitle>
            <CardDescription>Manage your payment methods</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center">
                    <span className="text-sm">••••</span>
                  </div>
                  <div>
                    <p className="font-medium">Visa ending in 4242</p>
                    <p className="text-sm text-muted-foreground">Expires 12/24</p>
                  </div>
                </div>
                <Button variant="outline">Update</Button>
              </div>
              <Button variant="outline" className="w-fit">Add Payment Method</Button>
            </div>
          </CardContent>
        </Card>

        {/* Billing History */}
        <Card>
          <CardHeader>
            <CardTitle>Billing History</CardTitle>
            <CardDescription>View your past invoices and payments</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4">
              <div className="flex justify-between items-center p-4 border rounded-lg">
                <div>
                  <p className="font-medium">Invoice #12345</p>
                  <p className="text-sm text-muted-foreground">February 15, 2024</p>
                </div>
                <div className="text-right">
                  <p className="font-medium">$24.99</p>
                  <Badge variant="success">Paid</Badge>
                </div>
              </div>
              <div className="flex justify-between items-center p-4 border rounded-lg">
                <div>
                  <p className="font-medium">Invoice #12344</p>
                  <p className="text-sm text-muted-foreground">January 15, 2024</p>
                </div>
                <div className="text-right">
                  <p className="font-medium">$24.99</p>
                  <Badge variant="success">Paid</Badge>
                </div>
              </div>
              <Button variant="outline" className="w-fit">View All Invoices</Button>
            </div>
          </CardContent>
        </Card>

        {/* Cancel Subscription */}
        <Card className="border-destructive">
          <CardHeader>
            <CardTitle className="text-destructive">Cancel Subscription</CardTitle>
            <CardDescription>Cancel your subscription at any time</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Your subscription will remain active until the end of your current billing period.
            </p>
            <Button variant="destructive" className="w-fit">Cancel Subscription</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default BillingPage 
import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function NotFound() {
  return (
    <div className="h-screen w-full flex flex-col items-center justify-center bg-background">
      <div className="text-center space-y-4 mb-48">
        {/* Modern 404 Text */}
        <h1 className="text-7xl font-bold text-primary">404</h1>
    
        <div className="space-y-2">
          <h2 className="text-2xl font-semibold text-foreground">Page Not Found</h2>
          <p className="text-muted-foreground">
            The page you&apos;re looking for doesn&apos;t exist or is no longer available.
          </p>
        </div>

        {/* Action Button */}
        <div className="pt-4">
          <Button asChild variant="default" className="hover:scale-105 transition-transform">
            <Link href="/dashboard">
              Back to Home
            </Link>
          </Button>
        </div>
      </div>
    </div>
  )
} 
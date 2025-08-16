import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { TriangleAlert } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="flex min-h-[calc(100vh-18rem)] flex-col items-center justify-center space-y-8 text-center fade-in p-4">
        <div className="flex items-center space-x-4">
            <TriangleAlert className="h-16 w-16 text-destructive" />
            <h1 className="text-8xl font-bold">404</h1>
        </div>
      <div className="space-y-4">
        <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl">Page Not Found</h2>
        <p className="max-w-[600px] text-muted-foreground md:text-xl">
          Oops! The page you are looking for does not exist. It might have been moved or deleted.
        </p>
      </div>
      <Link href="/" passHref>
        <Button>Return to Homepage</Button>
      </Link>
    </div>
  )
}

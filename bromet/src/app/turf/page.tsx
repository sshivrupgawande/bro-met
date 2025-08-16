import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Construction } from 'lucide-react'
import PageHeader from '@/components/shared/PageHeader';

export default function TurfBetaPage() {
  return (
    <div className="fade-in">
        <PageHeader
            title="Turf Match is Coming Soon!"
            subtitle="This feature is currently under construction. Get ready to find your next game and connect with local players."
        />
        <div className="container mx-auto px-4 md:px-6 pb-16 text-center">
            <div className="flex flex-col items-center justify-center space-y-8 py-12">
                <Construction className="h-24 w-24 text-primary" />
                <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl">Feature in Beta</h2>
                <p className="max-w-[600px] text-muted-foreground md:text-xl">
                    We're working hard to bring you the best experience. The Turf Match feature is currently in beta and will be fully available soon.
                </p>
                <Link href="/aspirants" passHref>
                    <Button>Explore Aspirant Match</Button>
                </Link>
            </div>
        </div>
    </div>
  )
}

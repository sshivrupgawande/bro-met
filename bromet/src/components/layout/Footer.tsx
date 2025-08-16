
import Link from 'next/link';
import { Instagram, Linkedin, Twitter } from 'lucide-react';
import { Mountain } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-secondary border-t">
      <div className="container py-8 px-4 md:px-6">
        <div className="grid md:grid-cols-3 gap-8">
          <div className="flex flex-col items-center md:items-start gap-4">
             <Link href="/" className="flex items-center space-x-2">
                <Mountain className="h-6 w-6 text-primary" />
                <span className="font-bold text-lg">Bromet</span>
            </Link>
            <p className="text-sm text-muted-foreground max-w-xs text-center md:text-left">
              Connecting people where it matters — your college, your turf, your journey.
            </p>
          </div>
          
          <div className="grid grid-cols-2 gap-8 text-center md:text-left">
            <div>
              <h4 className="font-semibold mb-2">Platform</h4>
              <ul className="space-y-2">
                <li><Link href="#" className="text-sm text-muted-foreground hover:text-foreground cursor-not-allowed">Connect</Link></li>
                <li><Link href="/aspirants" className="text-sm text-muted-foreground hover:text-foreground">Aspirants</Link></li>
                <li><Link href="#" className="text-sm text-muted-foreground hover:text-foreground cursor-not-allowed">Turf</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-2">Company</h4>
              <ul className="space-y-2">
                <li><Link href="/about" className="text-sm text-muted-foreground hover:text-foreground">About Us</Link></li>
                <li><Link href="/contact" className="text-sm text-muted-foreground hover:text-foreground">Contact</Link></li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col items-center md:items-end gap-4">
             <div className="flex items-center space-x-4">
                <Link href="#" aria-label="Bromet on Instagram" passHref>
                    <Instagram className="h-6 w-6 text-muted-foreground transition-colors hover:text-foreground" />
                </Link>
                <Link href="#" aria-label="Bromet on LinkedIn" passHref>
                    <Linkedin className="h-6 w-6 text-muted-foreground transition-colors hover:text-foreground" />
                </Link>
                <Link href="#" aria-label="Bromet on Twitter" passHref>
                    <Twitter className="h-6 w-6 text-muted-foreground transition-colors hover:text-foreground" />
                </Link>
            </div>
            <p className="text-center text-sm text-muted-foreground md:text-right">
                &copy; {new Date().getFullYear()} Bromet Social. All Rights Reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}


'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, Mountain, User as UserIcon, LogOut, Moon, Sun, LayoutDashboard, MessageSquare } from 'lucide-react';
import { useTheme } from 'next-themes';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { auth } from '@/lib/firebase';
import type { User } from 'firebase/auth';
import { Badge } from '@/components/ui/badge';

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/connect', label: 'Connect', beta: true },
  { href: '/aspirants', label: 'Aspirants' },
  { href: '/turf', label: 'Turf', beta: true },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const pathname = usePathname();
  const [isSheetOpen, setIsSheetOpen] = React.useState(false);
  const [user, setUser] = React.useState<User | null>(null);
  const { setTheme, theme } = useTheme();

  React.useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      setUser(user);
    });
    return () => unsubscribe();
  }, []);

  const handleSignOut = async () => {
    await auth.signOut();
  };

  const getInitials = (name: string | null | undefined) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('');
  }

  const NavLink = ({ href, label, beta, isMobile = false }: { href: string, label: string, beta?: boolean, isMobile?: boolean }) => {
    const commonClasses = 'transition-colors hover:text-foreground/80';
    const activeClass = 'text-foreground';
    const inactiveClass = 'text-muted-foreground';
    
    if (beta) {
        const linkContent = (
             <div className="flex items-center gap-2">
                <span>{label}</span>
                <Badge variant="secondary">Beta</Badge>
            </div>
        )
        return (
             <Link
                href="#"
                onClick={(e) => {
                    e.preventDefault();
                    if(isMobile) setIsSheetOpen(false)
                }}
                className={cn(
                commonClasses,
                'cursor-not-allowed text-muted-foreground/50',
                 isMobile ? 'text-lg' : 'text-sm font-medium'
            )}
            >
                {linkContent}
            </Link>
        );
    }
    
    return (
        <Link
            href={href}
            onClick={() => isMobile && setIsSheetOpen(false)}
            className={cn(
                commonClasses,
                pathname === href ? activeClass : inactiveClass,
                isMobile ? 'text-lg' : 'text-sm font-medium',
                { [activeClass]: pathname === href, [inactiveClass]: pathname !== href }
            )}
            >
            {label}
        </Link>
    );
  };


  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        <Link href="/" className="mr-6 flex items-center space-x-2" passHref>
          <Mountain className="h-6 w-6 text-primary" />
          <span className="font-bold">Bromet</span>
        </Link>
        <nav className="hidden md:flex items-center space-x-6">
          {navLinks.map((link) => (
            <NavLink key={link.label} {...link} />
          ))}
        </nav>
        <div className="flex flex-1 items-center justify-end space-x-2 md:space-x-4">
           {user ? (
             <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                  <Avatar className="h-9 w-9">
                    <AvatarImage src={user.photoURL || undefined} alt={user.displayName || 'User'} />
                    <AvatarFallback>{getInitials(user.displayName)}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                  <Link href="/profile">
                    <LayoutDashboard className="mr-2 h-4 w-4" />
                    My Profile
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/chats">
                    <MessageSquare className="mr-2 h-4 w-4" />
                    My Chats
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                 <DropdownMenuItem onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
                    {theme === 'dark' ? <Sun className="mr-2 h-4 w-4" /> : <Moon className="mr-2 h-4 w-4" />}
                    <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleSignOut}>
                  <LogOut className="mr-2 h-4 w-4" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
           ) : (
            <Link href="/login" passHref>
              <Button
                variant="default"
                className="hidden sm:inline-flex"
              >
                Login / Sign Up
              </Button>
            </Link>
           )}
          <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" className="md:hidden">
                <Menu className="h-6 w-6" />
                <span className="sr-only">Toggle navigation menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left">
              <Link href="/" className="mr-6 flex items-center space-x-2 mb-6" passHref>
                <Mountain className="h-6 w-6 text-primary" />
                <span className="font-bold">Bromet</span>
              </Link>
              <div className="flex flex-col space-y-4">
                 {navLinks.map((link) => (
                    <NavLink key={link.label} {...link} isMobile />
                  ))}
                {user ? (
                   <>
                    <Link href="/profile" passHref>
                      <Button onClick={() => setIsSheetOpen(false)} className="w-full mt-4">My Profile</Button>
                    </Link>
                     <Link href="/chats" passHref>
                      <Button onClick={() => setIsSheetOpen(false)} className="w-full">My Chats</Button>
                    </Link>
                    <Button onClick={() => { handleSignOut(); setIsSheetOpen(false); }} variant="outline" className="w-full">Sign Out</Button>
                   </>
                ) : (
                  <Link href="/login" passHref>
                      <Button onClick={() => setIsSheetOpen(false)} className="w-full mt-4">Login / Sign Up</Button>
                  </Link>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

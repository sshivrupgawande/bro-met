'use client';

import { useState, useEffect } from 'react';
import { auth, db } from '@/lib/firebase';
import { collection, query, where, getDocs, DocumentData } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import PageHeader from '@/components/shared/PageHeader';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { LogOut, Briefcase, BookOpen, Dumbbell, User, Mail } from 'lucide-react';

export default function ProfilePage() {
  const [user, setUser] = useState(auth.currentUser);
  const [profiles, setProfiles] = useState<DocumentData[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        const q1 = query(collection(db, 'placed_students'), where('uid', '==', currentUser.uid));
        const q2 = query(collection(db, 'aspirants'), where('uid', '==', currentUser.uid));
        const q3 = query(collection(db, 'turf_games'), where('uid', '==', currentUser.uid));
        
        const [studentsSnap, aspirantsSnap, turfSnap] = await Promise.all([
          getDocs(q1),
          getDocs(q2),
          getDocs(q3),
        ]);

        const userProfiles: DocumentData[] = [];
        studentsSnap.forEach(doc => userProfiles.push({type: 'student', ...doc.data()}));
        aspirantsSnap.forEach(doc => userProfiles.push({type: 'aspirant', ...doc.data()}));
        turfSnap.forEach(doc => userProfiles.push({type: 'player', ...doc.data()}));
        
        setProfiles(userProfiles);
      } else {
        router.push('/login');
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, [router]);

  const handleSignOut = async () => {
    await auth.signOut();
    router.push('/');
  };
  
  const getInitials = (name: string | null | undefined) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('');
  }
  
  if (loading) {
    return (
        <div className="flex items-center justify-center min-h-[calc(100vh-18rem)]">
          <div className="relative">
            <div className="h-24 w-24 rounded-full border-t-8 border-b-8 border-muted"></div>
            <div className="absolute top-0 left-0 h-24 w-24 rounded-full border-t-8 border-b-8 border-primary spinner"></div>
          </div>
        </div>
      );
  }

  return (
    <div className="fade-in">
      <PageHeader title="Your Profile" subtitle="Manage your account and view your created profiles." />
      <div className="container mx-auto px-4 md:px-6 py-12">
        <div className="grid md:grid-cols-3 gap-8">
          <div className="md:col-span-1">
            <Card>
              <CardHeader className="items-center text-center">
                <Avatar className="h-24 w-24 mb-4">
                  <AvatarImage src={user?.photoURL || undefined} />
                  <AvatarFallback>{getInitials(user?.displayName)}</AvatarFallback>
                </Avatar>
                <CardTitle>{user?.displayName || 'User'}</CardTitle>
              </CardHeader>
              <CardContent className="text-center space-y-2">
                 <div className="flex items-center justify-center text-muted-foreground">
                    <User className="mr-2 h-4 w-4"/>
                    <p>{user?.displayName}</p>
                 </div>
                 <div className="flex items-center justify-center text-muted-foreground">
                    <Mail className="mr-2 h-4 w-4"/>
                    <p>{user?.email}</p>
                 </div>
              </CardContent>
              <CardFooter>
                <Button variant="outline" className="w-full" onClick={handleSignOut}>
                  <LogOut className="mr-2 h-4 w-4" />
                  Sign Out
                </Button>
              </CardFooter>
            </Card>
          </div>
          <div className="md:col-span-2">
            <h2 className="text-2xl font-bold mb-4">Your Created Profiles</h2>
            <div className="space-y-4">
              {profiles.length > 0 ? profiles.map((p, i) => (
                <Card key={i}>
                  <CardHeader>
                    {p.type === 'student' && <CardTitle className="flex items-center gap-2"><Briefcase/>Company Match Profile</CardTitle>}
                    {p.type === 'aspirant' && <CardTitle className="flex items-center gap-2"><BookOpen/>Aspirant Profile</CardTitle>}
                    {p.type === 'player' && <CardTitle className="flex items-center gap-2"><Dumbbell/>Turf Match Profile</CardTitle>}
                  </CardHeader>
                  <CardContent>
                    {p.type === 'student' && <p>Company: {p.company} in {p.city}, {p.state}</p>}
                    {p.type === 'aspirant' && <p>Exam: {p.exam} in {p.city}, {p.state}</p>}
                    {p.type === 'player' && <p>Sport: {p.sportName} at {p.location}, {p.city}</p>}
                  </CardContent>
                </Card>
              )) : (
                <p className="text-muted-foreground">You haven't created any profiles yet.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

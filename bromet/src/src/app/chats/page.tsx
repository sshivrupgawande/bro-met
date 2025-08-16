
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { auth, db } from '@/lib/firebase';
import type { User } from 'firebase/auth';
import { collection, query, where, getDocs, doc, getDoc, DocumentData } from 'firebase/firestore';
import PageHeader from '@/components/shared/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { MessageSquare, User as UserIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Chat {
  id: string;
  otherParticipant: {
    uid: string;
    name?: string;
    imageUrl?: string;
  };
}

async function getParticipantDetails(uid: string): Promise<DocumentData | null> {
    // Try fetching from all possible user collections
    const collections = ['aspirants', 'placed_students', 'turf_games'];
    for (const col of collections) {
        const docRef = doc(db, col, uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
            return { uid, ...docSnap.data() };
        }
    }

    // Fallback for users who signed up with Google but haven't created a detailed profile
    const userDocRef = doc(db, 'users', uid);
    const userDocSnap = await getDoc(userDocRef);
    if(userDocSnap.exists()){
        const data = userDocSnap.data();
        // Ensure displayName is prioritized for Google Sign-In users
        return { uid, name: data.displayName || data.name, imageUrl: data.photoURL || data.imageUrl, ...data };
    }
    
    return null;
}


export default function ChatsPage() {
  const [user, setUser] = useState<User | null>(null);
  const [chats, setChats] = useState<Chat[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        
        const q = query(collection(db, 'chats'), where('participants', 'array-contains', currentUser.uid));
        const querySnapshot = await getDocs(q);

        const chatsData = await Promise.all(
          querySnapshot.docs.map(async (chatDoc) => {
            const data = chatDoc.data();
            const otherParticipantId = data.participants.find((p: string) => p !== currentUser.uid);
            const participantDetails = await getParticipantDetails(otherParticipantId);
            
            return {
              id: chatDoc.id,
              otherParticipant: {
                uid: otherParticipantId,
                name: participantDetails?.name || 'User',
                imageUrl: participantDetails?.imageUrl,
              },
            };
          })
        );
        
        setChats(chatsData);

      } else {
        router.push('/login');
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [router]);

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

  const getInitials = (name: string | null | undefined) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('');
  }

  return (
    <div className="fade-in">
      <PageHeader title="My Chats" subtitle="Here are all your ongoing conversations." />
      <div className="container mx-auto px-4 md:px-6 py-12 max-w-2xl">
        <div className="space-y-4">
          {chats.length > 0 ? (
            chats.map((chat) => (
              <Link href={`/chat/${chat.id}`} key={chat.id}>
                <Card className="hover:bg-muted transition-colors">
                  <CardContent className="p-4 flex items-center gap-4">
                    <Avatar className="h-12 w-12">
                      <AvatarImage src={chat.otherParticipant.imageUrl} />
                      <AvatarFallback>{getInitials(chat.otherParticipant.name)}</AvatarFallback>
                    </Avatar>
                    <div className="font-medium">{chat.otherParticipant.name}</div>
                  </CardContent>
                </Card>
              </Link>
            ))
          ) : (
            <div className="text-center py-16 border rounded-lg">
                <MessageSquare className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-medium">No Chats Yet</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                    Start a conversation with a fellow aspirant to see it here.
                </p>
                <Button asChild className="mt-6">
                    <Link href="/aspirants">Find Aspirants</Link>
                </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

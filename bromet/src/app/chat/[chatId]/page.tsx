
'use client';

import { useParams } from 'next/navigation';
import PageHeader from '@/components/shared/PageHeader';

export default function ChatPage() {
  const params = useParams();
  const chatId = params.chatId as string;

  return (
    <div className="fade-in">
      <PageHeader
        title="Chat Room"
        subtitle={`This is the beginning of your conversation.`}
      />
      <div className="container mx-auto px-4 md:px-6 pb-16">
        <div className="border rounded-lg p-4 h-[60vh] flex flex-col">
            <div className="flex-grow">
                {/* Messages will be displayed here */}
                <p className="text-muted-foreground text-center mt-8">
                    Chat functionality is under construction. Chat ID: {chatId}
                </p>
            </div>
            <div className="mt-4 flex gap-2">
                <input
                    type="text"
                    placeholder="Type your message..."
                    className="flex-grow border rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-primary"
                    disabled
                />
                <button className="bg-primary text-primary-foreground px-4 py-2 rounded-md" disabled>
                    Send
                </button>
            </div>
        </div>
      </div>
    </div>
  );
}

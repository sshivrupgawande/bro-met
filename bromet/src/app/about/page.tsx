
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Users, Goal, Heart, Lightbulb } from 'lucide-react';
import PageHeader from '@/components/shared/PageHeader';

const teamMembers = [
  { name: 'Akash Mehta', role: 'Founder & CEO', avatar: 'AM', image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a', imageHint: 'man portrait' },
  { name: 'Bhavna Sharma', role: 'Head of Product', avatar: 'BS', image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330', imageHint: 'woman portrait' },
  { name: 'Chetan Kumar', role: 'Lead Engineer', avatar: 'CK', image: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c', imageHint: 'developer coding' },
  { name: 'Deepika Rao', role: 'Community Manager', avatar: 'DR', image: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e', imageHint: 'woman smiling' },
];

const values = [
    { icon: <Users className="h-8 w-8 text-primary" />, title: 'Community', description: 'We believe in the power of connection and shared experiences.'},
    { icon: <Heart className="h-8 w-8 text-primary" />, title: 'Trust', description: 'Building a safe and reliable platform is our top priority.'},
    { icon: <Lightbulb className="h-8 w-8 text-primary" />, title: 'Simplicity', description: 'We strive to make connecting effortless and intuitive for everyone.'},
]

export default function AboutUsPage() {
  return (
    <div className="fade-in">
      <PageHeader
        title="About Bromet"
        subtitle="Connecting people, one community at a time."
      />
      <div className="container mx-auto px-4 md:px-6 pb-16">
        <section className="py-12 md:py-16">
          <div className="grid md:grid-cols-2 gap-8 md:gap-12 items-center">
            <div className="space-y-4">
              <h2 className="text-3xl font-bold tracking-tight text-foreground flex items-center mb-4">
                <Goal className="h-8 w-8 mr-3 text-primary" />
                Our Mission
              </h2>
              <p className="text-lg text-muted-foreground">
                To help you connect with people at the same stage of life — whether that’s Day 1 at work or Day 100 of JEE prep. We aim to eliminate the friction in finding relevant, supportive communities during life's most crucial transitions.
              </p>
            </div>
            <Image
              src="https://images.unsplash.com/photo-1516534775068-ba3e7458af70"
              width="550"
              height="310"
              alt="Our Mission"
              data-ai-hint="team brainstorming"
              className="rounded-lg object-cover w-full"
            />
          </div>
        </section>

        <section className="py-12 md:py-16 bg-secondary -mx-4 px-4 md:-mx-6 md:px-6">
            <div className="container mx-auto">
                <h2 className="text-3xl font-bold tracking-tight text-center text-foreground mb-12">Our Core Values</h2>
                <div className="grid sm:grid-cols-1 md:grid-cols-3 gap-8">
                    {values.map(value => (
                        <div key={value.title} className="text-center">
                            <div className="inline-flex p-4 bg-background rounded-full mb-4">
                                {value.icon}
                            </div>
                            <h3 className="text-xl font-bold mb-2">{value.title}</h3>
                            <p className="text-muted-foreground">{value.description}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>

        <section className="py-12 md:py-16">
          <h2 className="text-3xl font-bold tracking-tight text-center text-foreground mb-12">Meet the Team</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {teamMembers.map(member => (
              <Card key={member.name} className="text-center transform transition-transform duration-300 hover:scale-105 hover:shadow-xl">
                <CardHeader className="items-center p-4">
                   <Avatar className="h-24 w-24 mb-4">
                    <AvatarImage src={member.image} data-ai-hint={member.imageHint} />
                    <AvatarFallback>{member.avatar}</AvatarFallback>
                  </Avatar>
                  <CardTitle className="text-xl">{member.name}</CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-0">
                  <p className="text-primary font-semibold">{member.role}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}


'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRight,
  Briefcase,
  BookOpen,
  Dumbbell,
  Star,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

const communityFeatures = [
  {
    icon: <Briefcase className="h-10 w-10 text-primary" />,
    title: 'Company Match',
    description:
      'Connect with your future colleagues before you even join. Find batchmates, form groups, and get a head start.',
    link: '#',
    badge: 'Beta',
    ariaLabel: 'Learn more about connecting with placed students',
  },
  {
    icon: <BookOpen className="h-10 w-10 text-primary" />,
    title: 'Aspirant Match',
    description:
      'Find roommates, study partners, and support systems in your city while preparing for JEE/NEET in Kota and beyond.',
    link: '/aspirants',
    badge: '',
    ariaLabel: 'Learn more about groups for aspirants',
  },
  {
    icon: <Dumbbell className="h-10 w-10 text-primary" />,
    title: 'Turf Match',
    description:
      'Discover local turf groups for cricket, football, and more. Join a team, find a game, and get playing.',
    link: '#',
    badge: 'Beta',
    ariaLabel: 'Learn more about finding sports groups',
  },
];

const testimonials = [
  {
    name: 'Rohan Sharma',
    role: 'Placed at Infosys',
    testimonial:
      "Bromet helped me connect with 15 other freshers joining Infosys in my city. We had a meetup even before our joining date. It was a fantastic ice-breaker!",
    avatar: 'RS',
    image: 'https://images.unsplash.com/photo-1633332755192-727a05c4013d',
  },
  {
    name: 'Priya Singh',
    role: 'NEET Aspirant, Kota',
    testimonial:
      "Living in Kota can be tough. I found a study group and a roommate through Bromet, which made my preparation journey less lonely and more focused.",
    avatar: 'PS',
    image: 'https://images.unsplash.com/photo-1593104547489-5cfb3839a3b5',
  },
  {
    name: 'Amit Patel',
    role: 'Football Player, Mumbai',
    testimonial:
      "I used to struggle to find people to play with. With Bromet, I'm now part of an active football group that plays twice a week. It's brilliant!",
    avatar: 'AP',
    image: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61',
  },
  {
    name: 'Sneha Verma',
    role: 'Placed at TCS',
    testimonial:
      'The platform is so intuitive. Found my entire onboarding batch here. Highly recommended for anyone about to start their corporate journey.',
    avatar: 'SV',
    image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2',
  },
];

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-[100dvh]">
      <main className="flex-1">
        <section className="w-full py-12 md:py-24 lg:py-32 xl:py-40 bg-secondary fade-in">
          <div className="container px-4 md:px-6">
            <div className="grid gap-6 lg:grid-cols-[1fr_400px] lg:gap-12 xl:grid-cols-[1fr_600px]">
              <div className="flex flex-col justify-center space-y-4 text-center md:text-left">
                <div className="space-y-2">
                  <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl xl:text-6xl/none text-foreground">
                    Connect where it matters — your college, your turf, your
                    journey.
                  </h1>
                  <p className="max-w-[600px] text-muted-foreground md:text-xl mx-auto md:mx-0">
                    Join groups with people placed in the same company,
                    aspirants preparing like you, or sports lovers near you.
                  </p>
                </div>
                <div className="flex flex-col gap-2 min-[400px]:flex-row justify-center md:justify-start">
                  <Link href="/login?action=signup" passHref>
                    <Button
                      size="lg"
                      className="bg-primary text-primary-foreground hover:bg-primary/90"
                    >
                      Join Now
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </div>
              <Image
                src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac"
                width="600"
                height="400"
                alt="Hero Illustration"
                data-ai-hint="community friends connection"
                className="mx-auto aspect-video overflow-hidden rounded-xl object-cover sm:w-full lg:order-last"
              />
            </div>
          </div>
        </section>

        <section id="features" className="w-full py-12 md:py-24 lg:py-32">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-2">
                <div className="inline-block rounded-lg bg-muted px-3 py-1 text-sm">
                  Who is it for?
                </div>
                <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl">
                  Find Your Community
                </h2>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  Bromet is built for the unique connection needs of young
                  Indians at a pivotal stage of their lives.
                </p>
              </div>
            </div>
            <div className="mx-auto grid max-w-5xl items-start gap-8 sm:grid-cols-2 md:gap-12 lg:grid-cols-3 pt-12">
              {communityFeatures.map((feature, index) => (
                <Card
                  key={index}
                  className="transform transition-transform duration-300 hover:scale-105 hover:shadow-xl"
                >
                  <CardHeader className="flex flex-col items-start gap-4">
                    <div className="flex items-center gap-4">
                      {feature.icon}
                      <CardTitle className="text-2xl">{feature.title}</CardTitle>
                    </div>
                    {feature.badge && <Badge variant="secondary">{feature.badge}</Badge>}
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">
                      {feature.description}
                    </p>
                    <Link href={feature.link} aria-label={feature.ariaLabel} passHref>
                      <Button variant="link" className="px-0 mt-4" disabled={feature.badge === 'Beta'}>
                        Learn More <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section id="why" className="w-full py-12 md:py-24 lg:py-32 bg-secondary">
          <div className="container grid items-center gap-8 px-4 md:px-6 lg:grid-cols-2 lg:gap-10">
            <div className="space-y-4 text-center md:text-left">
              <h2 className="text-3xl font-bold tracking-tighter md:text-4xl/tight">
                Why Bromet? Because Shared Journeys are Better.
              </h2>
              <p className="max-w-[600px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed mx-auto md:mx-0">
                We focus on hyper-relevant communities. Forget endless scrolling through random groups. At Bromet, you connect with people who are exactly where you are, right when you need them.
              </p>
            </div>
            <div className="flex space-x-4 lg:justify-end">
              <div className="flex-1">
                 <Image
                  src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f"
                  width="600"
                  height="400"
                  alt="Why Bromet"
                  data-ai-hint="teamwork collaboration"
                  className="mx-auto rounded-lg object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        <section id="testimonials" className="w-full py-12 md:py-24 lg:py-32">
          <div className="container px-4 md:px-6">
            <h2 className="text-3xl font-bold tracking-tighter text-center sm:text-5xl">
              From Our Community
            </h2>
            <p className="mx-auto max-w-[700px] text-muted-foreground md:text-xl text-center mb-12">
              Real stories from people who've found their tribe on Bromet.
            </p>
            <Carousel
              opts={{ align: 'start', loop: true }}
              className="w-full max-w-6xl mx-auto"
            >
              <CarouselContent>
                {testimonials.map((testimonial, index) => (
                  <CarouselItem
                    key={index}
                    className="md:basis-1/2 lg:basis-1/3"
                  >
                    <div className="p-1 h-full">
                      <Card className="flex flex-col justify-between h-full">
                        <CardHeader>
                          <div className="flex items-center gap-4">
                            <Avatar>
                              <AvatarImage src={testimonial.image} data-ai-hint="person" />
                              <AvatarFallback>{testimonial.avatar}</AvatarFallback>
                            </Avatar>
                            <div>
                              <CardTitle>{testimonial.name}</CardTitle>
                              <p className="text-sm text-muted-foreground">
                                {testimonial.role}
                              </p>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="flex-grow">
                          <div className="flex gap-0.5 mb-2">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className="h-4 w-4 fill-primary text-primary"
                              />
                            ))}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            "{testimonial.testimonial}"
                          </p>
                        </CardContent>
                      </Card>
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>
              <CarouselPrevious className="hidden md:flex" />
              <CarouselNext className="hidden md:flex" />
            </Carousel>
          </div>
        </section>
      </main>
    </div>
  );
}

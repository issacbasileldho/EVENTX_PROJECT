
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Calendar } from "lucide-react";
import Navbar from "@/components/Navbar";
import EventCard from "@/components/EventCard";
import { Event } from "@/types/event";
import { getEvents } from "@/services/eventService";

const Index = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const data = await getEvents();
        setEvents(data);
      } catch (error) {
        console.error("Error fetching events:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  const featuredEvent = events.length > 0 ? events[0] : null;
  const otherEvents = events.length > 1 ? events.slice(1, 4) : [];

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="py-16 md:py-24 bg-gradient-to-b from-event-soft-purple/50 to-transparent">
          <div className="container px-4 md:px-6">
            <div className="grid gap-6 lg:grid-cols-2 lg:gap-12 items-center">
              <div className="flex flex-col justify-center space-y-4">
                <div className="space-y-2">
                  <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl lg:text-6xl/none gradient-text">
                    Create Memorable Events
                  </h1>
                  <p className="max-w-[600px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                    Seamlessly organize, promote, and manage your events with our all-in-one platform.
                  </p>
                </div>
                <div className="flex flex-col gap-2 min-[400px]:flex-row">
                  <Link to="/create-event">
                    <Button size="lg">
                      <Calendar className="mr-2 h-4 w-4" />
                      Create Event
                    </Button>
                  </Link>
                  <Link to="/events">
                    <Button variant="outline" size="lg">
                      Browse Events
                    </Button>
                  </Link>
                </div>
              </div>
              <div className="mx-auto lg:mx-0 lg:flex lg:justify-center">
                <img
                  src="https://images.unsplash.com/photo-1511795409834-ef04bbd61622?ixlib=rb-4.0.3&q=80&w=1200&h=900&crop=entropy"
                  alt="Event crowd"
                  className="aspect-video rounded-xl object-cover object-center sm:w-full"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Featured Event Section */}
        <section className="py-12 md:py-16">
          <div className="container px-4 md:px-6">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-bold tracking-tight">Featured Event</h2>
              <Link to="/events" className="text-sm font-medium text-primary hover:underline">
                View all events →
              </Link>
            </div>
            
            {loading ? (
              <div className="flex justify-center items-center min-h-[200px]">
                <div className="animate-pulse text-muted-foreground">Loading events...</div>
              </div>
            ) : featuredEvent ? (
              <EventCard event={featuredEvent} featured={true} />
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <p>No featured events available</p>
              </div>
            )}
          </div>
        </section>

        {/* Recent Events Section */}
        <section className="py-12 md:py-16 bg-secondary/50">
          <div className="container px-4 md:px-6">
            <h2 className="text-2xl font-bold tracking-tight mb-8">Upcoming Events</h2>
            
            {loading ? (
              <div className="flex justify-center items-center min-h-[200px]">
                <div className="animate-pulse text-muted-foreground">Loading events...</div>
              </div>
            ) : otherEvents.length > 0 ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {otherEvents.map((event) => (
                  <EventCard key={event.id} event={event} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <p>No upcoming events available</p>
              </div>
            )}

            <div className="mt-10 text-center">
              <Link to="/events">
                <Button variant="outline">View All Events</Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-12 md:py-16">
          <div className="container px-4 md:px-6">
            <h2 className="text-2xl font-bold tracking-tight text-center mb-8">Why Choose EventX?</h2>
            
            <div className="grid gap-8 md:grid-cols-3">
              <div className="flex flex-col items-center text-center">
                <div className="mb-4 p-3 rounded-full bg-event-soft-purple">
                  <Calendar className="h-6 w-6 text-event-purple" />
                </div>
                <h3 className="text-lg font-medium mb-2">Easy Event Creation</h3>
                <p className="text-muted-foreground">Create beautiful event pages in minutes with our intuitive interface.</p>
              </div>
              
              <div className="flex flex-col items-center text-center">
                <div className="mb-4 p-3 rounded-full bg-event-soft-purple">
                  <svg className="h-6 w-6 text-event-purple" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium mb-2">Attendee Management</h3>
                <p className="text-muted-foreground">Effortlessly manage registrations and communicate with attendees.</p>
              </div>
              
              <div className="flex flex-col items-center text-center">
                <div className="mb-4 p-3 rounded-full bg-event-soft-purple">
                  <svg className="h-6 w-6 text-event-purple" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium mb-2">Powerful Analytics</h3>
                <p className="text-muted-foreground">Get insights into your event's performance with detailed analytics.</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t bg-background">
        <div className="container flex flex-col md:flex-row items-center justify-between py-10 px-4 md:px-6">
          <div className="mb-4 md:mb-0">
            <div className="text-lg font-bold gradient-text">EventX</div>
            <p className="text-sm text-muted-foreground mt-1">Create, manage, and enjoy events.</p>
          </div>
          <div className="flex flex-col md:flex-row gap-4 md:gap-8 text-sm text-muted-foreground">
            <Link to="/events" className="hover:text-foreground">Browse Events</Link>
            <Link to="/create-event" className="hover:text-foreground">Create Event</Link>
            <Link to="/dashboard" className="hover:text-foreground">Dashboard</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;

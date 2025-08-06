
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Calendar, Search } from "lucide-react";
import Navbar from "@/components/Navbar";
import EventCard from "@/components/EventCard";
import { Event } from "@/types/event";
import { getEvents } from "@/services/eventService";

const EventsPage = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState<string>("all");

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const data = await getEvents();
        setEvents(data);
        setFilteredEvents(data);
      } catch (error) {
        console.error("Error fetching events:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  useEffect(() => {
    let result = events;

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (event) =>
          event.title.toLowerCase().includes(query) ||
          event.description.toLowerCase().includes(query) ||
          event.location.toLowerCase().includes(query) ||
          event.organizer.toLowerCase().includes(query)
      );
    }

    // Apply category filter
    if (filter !== "all") {
      if (filter === "free") {
        result = result.filter((event) => event.price === "Free");
      } else if (filter === "paid") {
        result = result.filter((event) => typeof event.price === "number");
      } else if (filter === "virtual") {
        result = result.filter((event) => event.isVirtual);
      } else if (filter === "in-person") {
        result = result.filter((event) => !event.isVirtual);
      }
    }

    setFilteredEvents(result);
  }, [events, searchQuery, filter]);

  // Available filters
  const filters = [
    { key: "all", label: "All Events" },
    { key: "free", label: "Free Events" },
    { key: "paid", label: "Paid Events" },
    { key: "virtual", label: "Virtual" },
    { key: "in-person", label: "In-Person" },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      
      <main className="flex-1">
        <section className="py-6 bg-gradient-to-b from-event-soft-purple/50 to-transparent">
          <div className="container px-4 md:px-6">
            <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <h1 className="text-3xl font-bold tracking-tight">Browse Events</h1>
              <Link to="/create-event">
                <Button>
                  <Calendar className="mr-2 h-4 w-4" />
                  Create Event
                </Button>
              </Link>
            </div>
            
            <div className="flex flex-col md:flex-row gap-4 mb-8">
              <div className="relative w-full md:w-2/3">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search events by title, description, or location..."
                  className="pl-10"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="flex flex-wrap gap-2">
                {filters.map((item) => (
                  <Badge
                    key={item.key}
                    variant={filter === item.key ? "default" : "outline"}
                    className={`cursor-pointer ${
                      filter === item.key
                        ? "bg-event-purple text-white"
                        : "hover:bg-secondary"
                    }`}
                    onClick={() => setFilter(item.key)}
                  >
                    {item.label}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="py-8">
          <div className="container px-4 md:px-6">
            {loading ? (
              <div className="flex justify-center items-center min-h-[400px]">
                <div className="animate-pulse text-muted-foreground">Loading events...</div>
              </div>
            ) : filteredEvents.length > 0 ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filteredEvents.map((event) => (
                  <EventCard key={event.id} event={event} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-lg text-muted-foreground mb-4">No events found matching your criteria</p>
                {searchQuery && (
                  <Button 
                    variant="outline" 
                    onClick={() => setSearchQuery("")}
                  >
                    Clear Search
                  </Button>
                )}
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t bg-background">
        <div className="container flex flex-col md:flex-row items-center justify-between py-6 px-4 md:px-6">
          <div className="mb-4 md:mb-0">
            <div className="text-lg font-bold gradient-text">EventBlossom</div>
          </div>
          <div className="flex gap-4 text-sm text-muted-foreground">
            <Link to="/" className="hover:underline">Home</Link>
            <Link to="/events" className="hover:underline">Events</Link>
            <Link to="/dashboard" className="hover:underline">Dashboard</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default EventsPage;

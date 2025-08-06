
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { 
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle 
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Calendar,
  Users,
  Edit,
  Trash,
  PlusCircle
} from "lucide-react";
import { format, parse } from "date-fns";
import Navbar from "@/components/Navbar";
import { Event } from "@/types/event";
import { getEvents, deleteEvent } from "@/services/eventService";

const DashboardPage = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("created");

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

  const handleDeleteEvent = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this event?")) {
      try {
        await deleteEvent(id);
        setEvents(prev => prev.filter(event => event.id !== id));
      } catch (error) {
        console.error("Error deleting event:", error);
      }
    }
  };

  const formatEventDate = (dateString: string) => {
    try {
      const parsedDate = parse(dateString, "yyyy-MM-dd", new Date());
      return format(parsedDate, "MMM d, yyyy");
    } catch {
      return dateString;
    }
  };

  // For demo purposes, treat all events as "created" events
  const createdEvents = events;
  
  // For demo purposes, let's pick some random events as registered events
  const registeredEvents = events.slice(0, Math.min(2, events.length));

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      
      <main className="flex-1 container py-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <Link to="/create-event">
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" />
              Create Event
            </Button>
          </Link>
        </div>
        
        <Tabs defaultValue="created" value={activeTab} onValueChange={setActiveTab} className="space-y-8">
          <TabsList>
            <TabsTrigger value="created">
              Events You Created
            </TabsTrigger>
            <TabsTrigger value="registered">
              Events You're Attending
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="created" className="space-y-4">
            {loading ? (
              <div className="flex justify-center items-center min-h-[200px]">
                <div className="animate-pulse text-muted-foreground">Loading events...</div>
              </div>
            ) : createdEvents.length > 0 ? (
              <div className="grid gap-4">
                {createdEvents.map((event) => (
                  <Card key={event.id}>
                    <CardHeader className="p-4 pb-2">
                      <CardTitle className="text-lg">{event.title}</CardTitle>
                      <CardDescription>{formatEventDate(event.date)} • {event.time}</CardDescription>
                    </CardHeader>
                    <CardContent className="p-4 pt-0 pb-2">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Users className="h-4 w-4" />
                        <span>{event.attendees.length} / {event.capacity} attendees</span>
                      </div>
                    </CardContent>
                    <CardFooter className="p-4 pt-0 flex justify-between">
                      <div className="text-sm text-muted-foreground">
                        {event.location}
                      </div>
                      <div className="flex gap-2">
                        <Link to={`/events/${event.id}`}>
                          <Button variant="ghost" size="sm">
                            View
                          </Button>
                        </Link>
                        <Link to={`/edit-event/${event.id}`}>
                          <Button variant="ghost" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                        </Link>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          className="text-destructive hover:text-destructive"
                          onClick={() => handleDeleteEvent(event.id)}
                        >
                          <Trash className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 border rounded-md">
                <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No events yet</h3>
                <p className="text-muted-foreground mb-6">
                  You haven't created any events yet. Create your first event to see it here.
                </p>
                <Link to="/create-event">
                  <Button>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Create Event
                  </Button>
                </Link>
              </div>
            )}
          </TabsContent>
          
          <TabsContent value="registered" className="space-y-4">
            {loading ? (
              <div className="flex justify-center items-center min-h-[200px]">
                <div className="animate-pulse text-muted-foreground">Loading events...</div>
              </div>
            ) : registeredEvents.length > 0 ? (
              <div className="grid gap-4">
                {registeredEvents.map((event) => (
                  <Card key={event.id}>
                    <CardHeader className="p-4 pb-2">
                      <CardTitle className="text-lg">{event.title}</CardTitle>
                      <CardDescription>{formatEventDate(event.date)} • {event.time}</CardDescription>
                    </CardHeader>
                    <CardContent className="p-4 pt-0 pb-2">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Calendar className="h-4 w-4" />
                        <span>{formatEventDate(event.date)}</span>
                      </div>
                    </CardContent>
                    <CardFooter className="p-4 pt-0 flex justify-between">
                      <div className="text-sm text-muted-foreground">
                        {event.location}
                      </div>
                      <Link to={`/events/${event.id}`}>
                        <Button variant="ghost" size="sm">
                          View Event
                        </Button>
                      </Link>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 border rounded-md">
                <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No registered events</h3>
                <p className="text-muted-foreground mb-6">
                  You haven't registered for any events yet. Browse events to find some to attend.
                </p>
                <Link to="/events">
                  <Button>
                    Browse Events
                  </Button>
                </Link>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default DashboardPage;

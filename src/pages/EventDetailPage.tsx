
import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { 
  Calendar,
  MapPin,
  Clock,
  Users,
  Edit,
  Trash,
  ArrowLeft
} from "lucide-react";
import { format, parse } from "date-fns";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import Navbar from "@/components/Navbar";
import RegisterForm from "@/components/RegisterForm";
import { Event } from "@/types/event";
import { getEvent, deleteEvent } from "@/services/eventService";

const EventDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showRegisterSuccess, setShowRegisterSuccess] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const fetchEventDetails = async () => {
      try {
        if (!id) {
          setError("Event ID is missing");
          setLoading(false);
          return;
        }

        const eventData = await getEvent(id);
        if (!eventData) {
          setError("Event not found");
          setLoading(false);
          return;
        }

        setEvent(eventData);
      } catch (error) {
        console.error("Error fetching event details:", error);
        setError("Failed to load event details");
      } finally {
        setLoading(false);
      }
    };

    fetchEventDetails();
  }, [id]);

  const handleDeleteEvent = async () => {
    if (!id) return;
    
    setIsDeleting(true);
    try {
      await deleteEvent(id);
      setShowDeleteDialog(false);
      navigate("/dashboard");
    } catch (error) {
      console.error("Error deleting event:", error);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleEditEvent = () => {
    if (!id) return;
    navigate(`/edit-event/${id}`);
  };

  const handleRegistrationSuccess = () => {
    // Refresh event data to update attendees count
    const refreshEvent = async () => {
      if (!id) return;
      const updatedEvent = await getEvent(id);
      if (updatedEvent) {
        setEvent(updatedEvent);
      }
    };
    
    refreshEvent();
    setShowRegisterSuccess(true);
  };

  const formatEventDate = (dateString: string) => {
    try {
      const parsedDate = parse(dateString, "yyyy-MM-dd", new Date());
      return format(parsedDate, "MMMM d, yyyy");
    } catch {
      return dateString;
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-pulse text-muted-foreground">Loading event details...</div>
        </div>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-4">
          <div className="text-destructive font-medium text-lg mb-4">{error || "Event not found"}</div>
          <Button variant="outline" onClick={() => navigate("/events")}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Events
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      
      <main className="flex-1">
        {/* Event Header */}
        <div className="relative h-64 md:h-80 bg-gradient-to-r from-event-purple/90 to-event-dark-purple/90 text-white">
          {event.coverImage && (
            <div className="absolute inset-0 z-0">
              <img 
                src={event.coverImage} 
                alt={event.title} 
                className="w-full h-full object-cover opacity-25"
              />
            </div>
          )}
          
          <div className="container relative z-10 h-full flex flex-col justify-end p-6 pb-8">
            <div className="flex flex-wrap gap-2 mb-3">
              <Badge variant="outline" className="text-xs font-medium bg-white/20 text-white border-white/30">
                {event.isVirtual ? 'Virtual' : 'In Person'}
              </Badge>
              {typeof event.price === 'string' && event.price === 'Free' && (
                <Badge variant="outline" className="text-xs font-medium bg-green-500/20 text-white border-green-400/30">
                  Free
                </Badge>
              )}
              {event.tags.map((tag, index) => (
                <Badge key={index} variant="outline" className="text-xs font-medium bg-white/10 text-white border-white/20">
                  {tag}
                </Badge>
              ))}
            </div>
            <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-2">{event.title}</h1>
            <p className="text-white/80">Organized by {event.organizer}</p>
          </div>
        </div>

        {/* Event Content */}
        <div className="container p-6">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Event Details */}
            <div className="flex-1">
              <div className="mb-8">
                <Link to="/events" className="flex items-center text-sm text-muted-foreground hover:text-foreground mb-4">
                  <ArrowLeft className="mr-1 h-4 w-4" />
                  Back to events
                </Link>
                
                <div className="flex flex-col sm:flex-row gap-4 sm:gap-8 mb-6">
                  <div className="flex items-center text-muted-foreground">
                    <Calendar className="mr-2 h-5 w-5" />
                    <span>{formatEventDate(event.date)}</span>
                  </div>
                  <div className="flex items-center text-muted-foreground">
                    <Clock className="mr-2 h-5 w-5" />
                    <span>{event.time}</span>
                  </div>
                  <div className="flex items-center text-muted-foreground">
                    <MapPin className="mr-2 h-5 w-5" />
                    <span>{event.location}</span>
                  </div>
                </div>
                
                <div className="flex items-center mb-6">
                  <Users className="mr-2 h-5 w-5 text-muted-foreground" />
                  <span className="text-muted-foreground">{event.attendees.length} / {event.capacity} attendees</span>
                  
                  <div className="ml-auto flex gap-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="flex items-center gap-1"
                      onClick={handleEditEvent}
                    >
                      <Edit className="h-4 w-4" />
                      <span className="hidden sm:inline">Edit</span>
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="flex items-center gap-1 text-destructive hover:text-destructive"
                      onClick={() => setShowDeleteDialog(true)}
                    >
                      <Trash className="h-4 w-4" />
                      <span className="hidden sm:inline">Delete</span>
                    </Button>
                  </div>
                </div>
              </div>

              <div className="prose max-w-none">
                <h2 className="text-xl font-semibold mb-4">About this event</h2>
                <p className="whitespace-pre-line">{event.description}</p>
              </div>
            </div>

            {/* Registration Form */}
            <div className="w-full lg:w-80 mt-6 lg:mt-0">
              <div className="lg:sticky lg:top-20">
                <RegisterForm event={event} onSuccess={handleRegistrationSuccess} />
                
                <div className="mt-6 border rounded-lg p-4 bg-card">
                  <h4 className="font-medium mb-2">Price</h4>
                  <p className="text-xl font-semibold">
                    {typeof event.price === 'number' ? `$${event.price.toFixed(2)}` : event.price}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Registration Success Dialog */}
      <Dialog open={showRegisterSuccess} onOpenChange={setShowRegisterSuccess}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Registration Successful!</DialogTitle>
            <DialogDescription>
              You are now registered for "{event.title}". Check your email for confirmation details.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button onClick={() => setShowRegisterSuccess(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Event</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{event.title}"? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setShowDeleteDialog(false)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleDeleteEvent}
              disabled={isDeleting}
            >
              {isDeleting ? "Deleting..." : "Delete Event"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default EventDetailPage;

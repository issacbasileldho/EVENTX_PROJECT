
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import EventForm from "@/components/EventForm";
import { EventFormData } from "@/types/event";
import { getEvent } from "@/services/eventService";

const EditEventPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [event, setEvent] = useState<EventFormData | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchEvent = async () => {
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

        // Convert the event data to form data format
        const { attendees, ...formData } = eventData;
        setEvent(formData);
      } catch (error) {
        console.error("Error fetching event:", error);
        setError("Failed to load event");
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id]);

  if (loading) {
    return (
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-pulse text-muted-foreground">Loading event data...</div>
        </div>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-destructive font-medium">
            {error || "Event not found"}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      
      <main className="flex-1 container py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Edit Event</h1>
          <p className="text-muted-foreground">Update your event details</p>
        </div>
        
        <EventForm 
          initialData={event} 
          onSuccess={() => navigate(`/events/${id}`)}
        />
      </main>
    </div>
  );
};

export default EditEventPage;

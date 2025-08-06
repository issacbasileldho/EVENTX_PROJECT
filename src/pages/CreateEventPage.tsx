
import Navbar from "@/components/Navbar";
import EventForm from "@/components/EventForm";

const CreateEventPage = () => {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      
      <main className="flex-1 container py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Create New Event</h1>
          <p className="text-muted-foreground">Fill in the details to create your event</p>
        </div>
        
        <EventForm />
      </main>
    </div>
  );
};

export default CreateEventPage;

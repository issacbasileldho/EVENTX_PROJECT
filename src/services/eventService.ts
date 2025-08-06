
import { toast } from "@/hooks/use-toast";
import { Event, Attendee, EventFormData } from "../types/event";
import { getCurrentUser } from "./authService";

// Mock data for events
const mockEvents: Event[] = [
  {
    id: "1",
    title: "Product Design Workshop",
    description: "Learn the fundamentals of product design in this hands-on workshop led by industry experts.",
    date: "2025-04-25",
    time: "13:00-16:00",
    location: "San Francisco, CA",
    coverImage: "https://images.unsplash.com/photo-1515378960530-7c0da6231fb1?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80",
    organizer: "Design Academy",
    organizerId: "1", // Default user ID for mock data
    capacity: 50,
    attendees: [],
    isVirtual: false,
    price: 25,
    tags: ["design", "workshop", "product"]
  },
  {
    id: "2",
    title: "Tech Startup Conference",
    description: "Connect with founders, investors, and innovators at this annual startup conference.",
    date: "2025-05-12",
    time: "09:00-18:00",
    location: "New York, NY",
    coverImage: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80",
    organizer: "StartupHub",
    organizerId: "1", // Default user ID for mock data
    capacity: 300,
    attendees: [],
    isVirtual: false,
    price: 75,
    tags: ["startup", "tech", "networking"]
  },
  {
    id: "3",
    title: "Virtual Coding Bootcamp",
    description: "Accelerate your programming skills with this intensive online bootcamp.",
    date: "2025-04-18",
    time: "10:00-15:00",
    location: "Online",
    coverImage: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80",
    organizer: "Code Masters",
    organizerId: "1", // Default user ID for mock data
    capacity: 100,
    attendees: [],
    isVirtual: true,
    price: "Free",
    tags: ["coding", "virtual", "tech"]
  },
  {
    id: "4",
    title: "Marketing Strategy Seminar",
    description: "Deep dive into modern marketing strategies for businesses of all sizes.",
    date: "2025-06-05",
    time: "14:00-17:00",
    location: "Chicago, IL",
    coverImage: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80",
    organizer: "Marketing Pros",
    organizerId: "1", // Default user ID for mock data
    capacity: 75,
    attendees: [],
    isVirtual: false,
    price: 50,
    tags: ["marketing", "business", "strategy"]
  }
];

// Simulate localStorage persistence
const initializeEvents = (): Event[] => {
  const storedEvents = localStorage.getItem('events');
  if (storedEvents) {
    return JSON.parse(storedEvents);
  }
  localStorage.setItem('events', JSON.stringify(mockEvents));
  return mockEvents;
};

// Get all events
export const getEvents = (): Promise<Event[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const events = initializeEvents();
      resolve(events);
    }, 500);
  });
};

// Get events created by current user
export const getUserEvents = (): Promise<Event[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const currentUser = getCurrentUser();
      if (!currentUser) {
        resolve([]);
        return;
      }
      
      const events = initializeEvents();
      const userEvents = events.filter((e) => e.organizerId === currentUser.id);
      resolve(userEvents);
    }, 500);
  });
};

// Get a specific event
export const getEvent = (id: string): Promise<Event | undefined> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const events = initializeEvents();
      const event = events.find((e) => e.id === id);
      resolve(event);
    }, 300);
  });
};

// Create a new event
export const createEvent = (eventData: EventFormData): Promise<Event> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const currentUser = getCurrentUser();
      if (!currentUser) {
        reject(new Error("You must be logged in to create an event"));
        return;
      }
      
      const events = initializeEvents();
      const newEvent: Event = {
        ...eventData,
        id: Date.now().toString(),
        organizer: currentUser.name,
        organizerId: currentUser.id,
        attendees: []
      };
      
      const updatedEvents = [...events, newEvent];
      localStorage.setItem('events', JSON.stringify(updatedEvents));
      toast({
        title: "Event Created",
        description: "Your event has been created successfully!",
      });
      resolve(newEvent);
    }, 800);
  });
};

// Update an existing event
export const updateEvent = (eventData: EventFormData): Promise<Event> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const currentUser = getCurrentUser();
      if (!currentUser) {
        reject(new Error("You must be logged in to update an event"));
        return;
      }
      
      const events = initializeEvents();
      const eventIndex = events.findIndex((e) => e.id === eventData.id);
      
      if (eventIndex === -1) {
        reject(new Error("Event not found"));
        return;
      }
      
      const event = events[eventIndex];
      
      // Check if user is the organizer
      if (event.organizerId !== currentUser.id) {
        reject(new Error("You can only update events you've created"));
        return;
      }
      
      const updatedEvent: Event = {
        ...events[eventIndex],
        ...eventData,
        organizerId: currentUser.id,
        organizer: currentUser.name,
      };
      
      const updatedEvents = [...events];
      updatedEvents[eventIndex] = updatedEvent;
      
      localStorage.setItem('events', JSON.stringify(updatedEvents));
      toast({
        title: "Event Updated",
        description: "Your event has been updated successfully!",
      });
      resolve(updatedEvent);
    }, 800);
  });
};

// Delete an event
export const deleteEvent = (id: string): Promise<void> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const currentUser = getCurrentUser();
      if (!currentUser) {
        reject(new Error("You must be logged in to delete an event"));
        return;
      }
      
      const events = initializeEvents();
      const eventIndex = events.findIndex((e) => e.id === id);
      
      if (eventIndex === -1) {
        reject(new Error("Event not found"));
        return;
      }
      
      const event = events[eventIndex];
      
      // Check if user is the organizer
      if (event.organizerId !== currentUser.id) {
        reject(new Error("You can only delete events you've created"));
        return;
      }
      
      const updatedEvents = events.filter((e) => e.id !== id);
      localStorage.setItem('events', JSON.stringify(updatedEvents));
      toast({
        title: "Event Deleted",
        description: "Your event has been deleted successfully!",
      });
      resolve();
    }, 800);
  });
};

// Register an attendee to an event
export const registerAttendee = (eventId: string, attendeeData: Omit<Attendee, 'id' | 'registrationDate'>): Promise<Attendee> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const events = initializeEvents();
      const eventIndex = events.findIndex((e) => e.id === eventId);
      
      if (eventIndex === -1) {
        reject(new Error("Event not found"));
        return;
      }
      
      const event = events[eventIndex];
      
      if (event.attendees.length >= event.capacity) {
        reject(new Error("Event is at full capacity"));
        return;
      }
      
      const newAttendee: Attendee = {
        id: Date.now().toString(),
        ...attendeeData,
        registrationDate: new Date().toISOString()
      };
      
      const updatedEvent = {
        ...event,
        attendees: [...event.attendees, newAttendee]
      };
      
      const updatedEvents = [...events];
      updatedEvents[eventIndex] = updatedEvent;
      
      localStorage.setItem('events', JSON.stringify(updatedEvents));
      toast({
        title: "Registration Successful",
        description: "You've been registered for this event!",
      });
      resolve(newAttendee);
    }, 800);
  });
};

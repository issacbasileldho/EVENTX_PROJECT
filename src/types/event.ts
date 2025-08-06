
export interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  coverImage?: string;
  organizer: string;
  organizerId: string; // Added organizerId to track event ownership
  capacity: number;
  attendees: Attendee[];
  isVirtual: boolean;
  price: number | string;
  tags: string[];
}

export interface Attendee {
  id: string;
  name: string;
  email: string;
  registrationDate: string;
}

export interface EventFormData {
  id?: string;
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  coverImage?: string;
  capacity: number;
  isVirtual: boolean;
  price: number | string;
  tags: string[];
}

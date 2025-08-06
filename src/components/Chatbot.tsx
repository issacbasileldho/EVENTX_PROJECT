
import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MessageCircle, X, Send, Bot, Calendar } from "lucide-react";
import { getEvents } from "@/services/eventService";
import { Event } from "@/types/event";
import { useAuth } from "@/context/AuthContext";

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
  events?: Event[];
}

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      text: "👋 Hi there! Welcome to EventX. How can I help you today? I can recommend events, answer questions, or help you register for an event.",
      isUser: false,
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth();

  // Fetch events when component mounts
  useEffect(() => {
    const loadEvents = async () => {
      try {
        const eventData = await getEvents();
        setEvents(eventData);
      } catch (error) {
        console.error("Failed to load events:", error);
      }
    };
    
    loadEvents();
  }, []);

  const toggleChat = () => {
    setIsOpen(!isOpen);
  };

  const findEvents = (query: string) => {
    const keywords = query.toLowerCase().split(" ");
    
    // Filter events based on keywords in title, description, or tags
    return events.filter(event => {
      const titleMatch = keywords.some(keyword => 
        event.title.toLowerCase().includes(keyword)
      );
      const descMatch = keywords.some(keyword => 
        event.description.toLowerCase().includes(keyword)
      );
      const tagMatch = event.tags.some(tag => 
        keywords.some(keyword => tag.toLowerCase().includes(keyword))
      );
      const locationMatch = event.location.toLowerCase().includes(query.toLowerCase());
      
      return titleMatch || descMatch || tagMatch || locationMatch;
    }).slice(0, 3); // Limit to 3 events
  };

  const getEventRecommendations = (): Event[] => {
    // For now, simply return some random events
    // In a real implementation, this would use user preferences and history
    return events.sort(() => 0.5 - Math.random()).slice(0, 3);
  };
  
  const getSuggestedEventNames = (theme: string): string[] => {
    const themes = {
      tech: ["TechSummit", "DevCon", "CodeFest", "InnovateTech", "Digital Horizons"],
      music: ["MelodyFest", "BeatWave", "Harmony Junction", "SoundScape", "Rhythmic Fusion"],
      business: ["EntrepreneurX", "BizConnect", "GrowthSummit", "LeadershipForum", "MarketMasters"],
      art: ["ArtVista", "CreativeCon", "CanvasCollective", "Design Dimension", "AestheticFusion"],
      food: ["CulinaryQuest", "FlavorFest", "GastroGala", "TasteExploration", "CuisineConnect"],
      sports: ["SportsPeak", "AthleticAxis", "ChampionshipsLive", "CompetitionCentral", "FitnessExpo"],
      wellness: ["WellbeingJourney", "MindfulMoments", "HolisticHealth", "ZenZone", "VitalityVenture"]
    };
    
    const defaultNames = ["EventX Special", "Community Gathering", "Seasonal Celebration", "Exclusive Showcase", "Premier Experience"];
    
    // Find matching theme or return default names
    for (const [key, suggestions] of Object.entries(themes)) {
      if (theme.toLowerCase().includes(key)) {
        return suggestions;
      }
    }
    
    return defaultNames;
  };

  const generateResponse = (userMessage: string): { text: string, events?: Event[] } => {
    const lowerMsg = userMessage.toLowerCase();
    
    // Check for event recommendations request
    if (lowerMsg.includes("recommend") || lowerMsg.includes("suggestion") || 
        lowerMsg.includes("what events") || lowerMsg.includes("find events")) {
      const recommendedEvents = getEventRecommendations();
      return {
        text: "Here are some events you might enjoy:",
        events: recommendedEvents
      };
    }
    
    // Check for event search request
    if (lowerMsg.includes("find") || lowerMsg.includes("search") || 
        lowerMsg.includes("looking for events") || lowerMsg.includes("events about")) {
      const searchResults = findEvents(userMessage);
      if (searchResults.length > 0) {
        return {
          text: `I found these events that might match what you're looking for:`,
          events: searchResults
        };
      } else {
        return {
          text: "I couldn't find any events matching your criteria. Would you like me to suggest some popular events instead?"
        };
      }
    }
    
    // Check for event name suggestions
    if (lowerMsg.includes("suggest name") || lowerMsg.includes("event name") || 
        lowerMsg.includes("naming") || lowerMsg.includes("name idea")) {
      // Extract potential theme from message
      let theme = "general";
      
      if (lowerMsg.includes("tech")) theme = "tech";
      else if (lowerMsg.includes("music")) theme = "music";
      else if (lowerMsg.includes("business")) theme = "business";
      else if (lowerMsg.includes("art")) theme = "art";
      else if (lowerMsg.includes("food")) theme = "food";
      else if (lowerMsg.includes("sport")) theme = "sports";
      else if (lowerMsg.includes("wellness")) theme = "wellness";
      
      const nameIdeas = getSuggestedEventNames(theme);
      return {
        text: `Here are some event name suggestions based on your theme: ${nameIdeas.join(", ")}. Would you like more suggestions?`
      };
    }
    
    // Check for registration guidance
    if (lowerMsg.includes("register") || lowerMsg.includes("sign up") || 
        lowerMsg.includes("join event") || lowerMsg.includes("book ticket")) {
      return {
        text: user 
          ? "To register for an event, navigate to the event page and click the 'Register' button. Your profile information will be auto-filled for a faster checkout process."
          : "To register for an event, you'll need to log in first. Would you like me to help you with the login process?"
      };
    }
    
    // Check for event FAQs
    if (lowerMsg.includes("where") || lowerMsg.includes("when") || 
        lowerMsg.includes("how much") || lowerMsg.includes("price") ||
        lowerMsg.includes("time")) {
      return {
        text: "For specific event details like location, time, or pricing, please visit the event page. You can browse all events by clicking 'Browse Events' in the navigation menu. Would you like me to recommend some events?"
      };
    }

    // Check for calendar integration
    if (lowerMsg.includes("calendar") || lowerMsg.includes("schedule") || 
        lowerMsg.includes("add to calendar") || lowerMsg.includes("sync")) {
      return {
        text: "EventX allows you to add events to your calendar. When viewing an event, click on 'Add to Calendar' to export the event to Google Calendar, Apple Calendar, or Outlook. Would you like me to recommend events to add to your calendar?"
      };
    }

    // Check for creating an event
    if (lowerMsg.includes("create event") || lowerMsg.includes("new event") || 
        lowerMsg.includes("host event") || lowerMsg.includes("organize")) {
      return {
        text: user 
          ? "To create a new event, click on 'Create Event' in the navigation menu. You'll need to fill in details like title, description, date, time, and location."
          : "To create an event, you'll need to log in first. Would you like me to help you with the login process?"
      };
    }

    // Check for feedback or polls
    if (lowerMsg.includes("feedback") || lowerMsg.includes("poll") || 
        lowerMsg.includes("survey") || lowerMsg.includes("rate event")) {
      return {
        text: "EventX offers built-in tools for collecting feedback and running polls. Event organizers can create post-event surveys and get valuable insights from attendees. Would you like to know more about creating polls for your events?"
      };
    }

    // Check for networking opportunities
    if (lowerMsg.includes("networking") || lowerMsg.includes("connect") || 
        lowerMsg.includes("meet people") || lowerMsg.includes("attendees")) {
      return {
        text: "EventX helps you connect with other attendees who share similar interests. At events, you can use our in-app messaging to introduce yourself, or join discussion forums related to event topics. Would you like to browse events with networking opportunities?"
      };
    }

    // Check for RSVP and guest management
    if (lowerMsg.includes("rsvp") || lowerMsg.includes("guest list") || 
        lowerMsg.includes("attendance") || lowerMsg.includes("confirm attendance")) {
      return {
        text: user 
          ? "You can RSVP to events directly from the event page. If you're hosting an event, you can manage your guest list from your dashboard. Would you like to view your upcoming events?"
          : "To RSVP to events or manage guest lists, you'll need to log in first. Would you like me to help you with the login process?"
      };
    }

    // Check for help with payment
    if (lowerMsg.includes("payment") || lowerMsg.includes("pay") || 
        lowerMsg.includes("refund") || lowerMsg.includes("discount") ||
        lowerMsg.includes("promo") || lowerMsg.includes("code")) {
      return {
        text: "EventX supports various payment methods including credit cards and PayPal. If you have questions about refunds or need to apply a promo code, you can enter it during the checkout process. Do you need help with a specific payment issue?"
      };
    }
    
    // Default responses
    const defaultResponses = [
      "I'm here to help with all your event needs. Would you like recommendations for events, help with registration, or information about a specific event?",
      "Feel free to ask me about events, registration, or any other EventX features. I'm here to make your event experience seamless!",
      "I can help you discover events, assist with registration, or answer questions about EventX. What would you like to know?",
      "Whether you're looking to attend or create events, I'm here to guide you through EventX. How can I assist you today?"
    ];
    
    return { text: defaultResponses[Math.floor(Math.random() * defaultResponses.length)] };
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!inputValue.trim()) return;
    
    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputValue,
      isUser: true,
      timestamp: new Date(),
    };
    
    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setIsLoading(true);
    
    // Simulate processing time
    setTimeout(() => {
      const response = generateResponse(userMessage.text);
      
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: response.text,
        isUser: false,
        timestamp: new Date(),
        events: response.events
      };
      
      setMessages((prev) => [...prev, botMessage]);
      setIsLoading(false);
    }, 1000);
  };

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <>
      {/* Chat Toggle Button */}
      <div className="fixed bottom-6 right-6 z-50">
        <Button
          onClick={toggleChat}
          className="h-12 w-12 rounded-full shadow-lg"
          variant={isOpen ? "destructive" : "default"}
        >
          {isOpen ? <X className="h-5 w-5" /> : <MessageCircle className="h-5 w-5" />}
        </Button>
      </div>

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 w-80 md:w-96 bg-background border rounded-lg shadow-lg flex flex-col z-50">
          {/* Chat Header */}
          <div className="flex items-center justify-between p-4 border-b">
            <div className="flex items-center gap-2">
              <Bot className="h-5 w-5 text-primary" />
              <h3 className="font-semibold">EventX Assistant</h3>
            </div>
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-8 w-8" 
              onClick={toggleChat}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          
          {/* Chat Messages */}
          <div className="flex-1 p-4 overflow-y-auto max-h-[380px]">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`mb-4 flex ${message.isUser ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`px-4 py-2 rounded-lg max-w-[85%] ${
                    message.isUser
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted"
                  }`}
                >
                  <p>{message.text}</p>
                  
                  {/* Display recommended events if available */}
                  {message.events && message.events.length > 0 && (
                    <div className="mt-2 space-y-2">
                      {message.events.map((event) => (
                        <div key={event.id} className="bg-background/90 rounded p-2 text-xs">
                          <div className="font-medium flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {event.title}
                          </div>
                          <div className="text-muted-foreground truncate">
                            {event.date} • {event.location}
                          </div>
                          <a 
                            href={`/events/${event.id}`}
                            className="text-primary text-xs hover:underline block mt-1"
                          >
                            View details
                          </a>
                        </div>
                      ))}
                    </div>
                  )}
                  
                  <p className="text-xs mt-1 opacity-70">
                    {message.timestamp.toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start mb-4">
                <div className="bg-muted px-4 py-2 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 rounded-full bg-primary animate-pulse"></div>
                    <div className="w-2 h-2 rounded-full bg-primary animate-pulse delay-100"></div>
                    <div className="w-2 h-2 rounded-full bg-primary animate-pulse delay-200"></div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef}></div>
          </div>
          
          {/* Chat Input */}
          <form onSubmit={handleSendMessage} className="border-t p-4">
            <div className="flex gap-2">
              <Input
                type="text"
                placeholder="Type your message..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                className="flex-1"
              />
              <Button type="submit" size="icon" disabled={isLoading}>
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </form>
        </div>
      )}
    </>
  );
};

export default Chatbot;

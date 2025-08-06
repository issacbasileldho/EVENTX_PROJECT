
import { Link } from "react-router-dom";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "lucide-react";
import { Event } from "@/types/event";
import { format, parse } from "date-fns";

interface EventCardProps {
  event: Event;
  featured?: boolean;
}

const EventCard = ({ event, featured = false }: EventCardProps) => {
  const formattedDate = () => {
    try {
      const parsedDate = parse(event.date, "yyyy-MM-dd", new Date());
      return format(parsedDate, "MMM d, yyyy");
    } catch {
      return event.date;
    }
  };

  return (
    <Link to={`/events/${event.id}`}>
      <Card className={`overflow-hidden border-border bg-card text-card-foreground event-card-shadow hover:cursor-pointer ${featured ? 'lg:flex' : ''}`}>
        <div className={`${featured ? 'lg:w-1/2' : 'w-full'}`}>
          <img 
            src={event.coverImage} 
            alt={event.title}
            className="h-48 w-full object-cover"
          />
        </div>
        <div className={`${featured ? 'lg:w-1/2' : 'w-full'}`}>
          <CardContent className="p-5">
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="outline" className="text-xs font-medium bg-event-soft-purple text-event-purple border-event-light-purple">
                {event.isVirtual ? 'Virtual' : 'In Person'}
              </Badge>
              {typeof event.price === 'string' && event.price === 'Free' && (
                <Badge variant="outline" className="text-xs font-medium bg-green-50 text-green-600 border-green-200">
                  Free
                </Badge>
              )}
            </div>
            <h3 className="text-lg font-semibold line-clamp-1 mb-1">{event.title}</h3>
            <p className="text-muted-foreground text-sm line-clamp-2 mb-3">
              {event.description}
            </p>
            <div className="flex items-center gap-1 text-muted-foreground text-sm">
              <Calendar className="h-4 w-4" />
              <span>{formattedDate()}</span>
            </div>
          </CardContent>
          <CardFooter className="p-5 pt-0 flex justify-between">
            <div className="text-sm text-muted-foreground">
              {event.location}
            </div>
            <div className="text-sm font-medium">
              {typeof event.price === 'number' ? `$${event.price}` : event.price}
            </div>
          </CardFooter>
        </div>
      </Card>
    </Link>
  );
};

export default EventCard;

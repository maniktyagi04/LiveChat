import { format, isToday, isSameYear } from "date-fns";

/**
 * Formats a timestamp into a human-readable string.
 * Today → "2:34 PM"
 * Same year → "Feb 15, 2:34 PM"
 * Different year → "Feb 15, 2024, 2:34 PM"
 */
export function formatMessageTimestamp(date: number): string {
  const d = new Date(date);
  
  if (isToday(d)) {
    return format(d, "h:mm a");
  }
  
  if (isSameYear(d, new Date())) {
    return format(d, "MMM d, h:mm a");
  }
  
  return format(d, "MMM d, yyyy, h:mm a");
}

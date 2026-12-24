import { getUpcomingEvents } from '@/lib/supabase/database';
import { successResponse } from '@/lib/api-response';
import { listingError } from '@/lib/listing-errors';

export async function GET() {
  try {
    const events = await getUpcomingEvents();

    return successResponse(events);

  } catch (error) {
    return listingError('events', error);
  }
}

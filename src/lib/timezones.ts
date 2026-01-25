// State to timezone mapping for US states
export const stateTimezones: Record<string, string> = {
  // Eastern Time
  'CT': 'America/New_York',
  'DE': 'America/New_York',
  'FL': 'America/New_York', // Most of FL
  'GA': 'America/New_York',
  'IN': 'America/Indiana/Indianapolis',
  'KY': 'America/Kentucky/Louisville',
  'MA': 'America/New_York',
  'MD': 'America/New_York',
  'ME': 'America/New_York',
  'MI': 'America/Detroit',
  'NC': 'America/New_York',
  'NH': 'America/New_York',
  'NJ': 'America/New_York',
  'NY': 'America/New_York',
  'OH': 'America/New_York',
  'PA': 'America/New_York',
  'SC': 'America/New_York',
  'TN': 'America/Chicago', // Most MiLB teams in TN are Central
  'VA': 'America/New_York',
  'WV': 'America/New_York',

  // Central Time
  'AL': 'America/Chicago',
  'AR': 'America/Chicago',
  'IA': 'America/Chicago',
  'IL': 'America/Chicago',
  'KS': 'America/Chicago',
  'LA': 'America/Chicago',
  'MN': 'America/Chicago',
  'MO': 'America/Chicago',
  'MS': 'America/Chicago',
  'NE': 'America/Chicago',
  'OK': 'America/Chicago',
  'TX': 'America/Chicago',
  'WI': 'America/Chicago',

  // Mountain Time
  'AZ': 'America/Phoenix',
  'CO': 'America/Denver',
  'MT': 'America/Denver',
  'NM': 'America/Denver',
  'UT': 'America/Denver',
  'WY': 'America/Denver',

  // Pacific Time
  'CA': 'America/Los_Angeles',
  'NV': 'America/Los_Angeles',
  'OR': 'America/Los_Angeles',
  'WA': 'America/Los_Angeles',

  // Canada
  'BC': 'America/Vancouver',
};

// Convert UTC time to local time for a given timezone
export function utcToLocal(utcTime: string, date: string, timezone: string): string {
  try {
    // Parse the UTC time (format: "HH:MM")
    const [hours, minutes] = utcTime.split(':').map(Number);

    // Create a date object in UTC
    const utcDate = new Date(`${date}T${utcTime}:00Z`);

    // Format in the target timezone
    const localTime = utcDate.toLocaleTimeString('en-US', {
      timeZone: timezone,
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });

    return localTime;
  } catch (e) {
    return utcTime; // Return original if conversion fails
  }
}

// Get timezone abbreviation
export function getTimezoneAbbr(timezone: string, date: string): string {
  try {
    const d = new Date(date);
    return d.toLocaleTimeString('en-US', {
      timeZone: timezone,
      timeZoneName: 'short',
    }).split(' ').pop() || '';
  } catch (e) {
    return '';
  }
}

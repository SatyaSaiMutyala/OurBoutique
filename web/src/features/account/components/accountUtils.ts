/** "Taken by Lakshmi Devi at your home visit on Wed, 3 Dec · 4:30 PM" */
export const takenAtVisit = (p: { takenBy: string; takenOn: string }) => `Taken by ${p.takenBy} at your home visit on ${p.takenOn}`;

/** Photo for a measured person: the customer's own avatar for herself, initials for everyone else. */
export const personAvatar = (person: string, user: { name: string; avatar: string }) =>
  person.trim().toLowerCase() === user.name.trim().toLowerCase() ? user.avatar : '';

/** "Priya (Me)" → "P" — avatar fallback for people added without a photo. */
export const initials = (name: string) =>
  name
    .replace(/\(.*\)/, '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(w => w[0]?.toUpperCase() ?? '')
    .join('');

export const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}`;

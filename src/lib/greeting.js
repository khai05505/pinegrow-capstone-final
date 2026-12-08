/** Time-of-day greeting based on the user's local device clock. */
export function getTimeGreeting(date = new Date()) {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return 'Good morning';
  if (hour >= 12 && hour < 17) return 'Good afternoon';
  if (hour >= 17 && hour < 21) return 'Good evening';
  return 'Good night';
}

/** First name for greetings, with a role-based fallback. */
export function greetUser(user, fallback = 'there') {
  const name = user?.display_name || user?.full_name;
  const first = name ? name.trim().split(' ')[0] : fallback;
  return `${getTimeGreeting()}, ${first} 👋`;
}
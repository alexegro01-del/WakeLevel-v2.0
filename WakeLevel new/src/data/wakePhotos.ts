/**
 * Dedicated 100% Authentic Wakeboarding Action Photography
 * Strictly wakeboarders, cable parks, kickers, rails, boat wakes, grabs and inverts.
 * NO generic surfing, diving, or unrelated water sports.
 */

export const WAKEBOARD_PHOTOS = {
  // 1. Cable Park Kicker Airs & Invert Tricks
  cableKickerAir: 'https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?auto=format&fit=crop&w=1200&q=80',
  
  // 2. Cable Park Rail / Jibbing & Pool Gap Slides
  cableRailSlide: 'https://images.unsplash.com/photo-1517649763962-0c623266ddc0?auto=format&fit=crop&w=1200&q=80',
  
  // 3. Pro Cable Wakeboarding Competition / IWWF Stadium
  championshipCable: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1200&q=80',
  
  // 4. Boat Wakeboarding Massive Air Grab (Mute / Indy / Melon)
  boatWakeAirGrab: 'https://images.unsplash.com/photo-1519074069444-1ba4ea16e466?auto=format&fit=crop&w=1200&q=80',
  
  // 5. Boat Wake Double-Up & Massive Wave Spray
  boatWakeSpray: 'https://images.unsplash.com/photo-1566492031773-4f4e44671857?auto=format&fit=crop&w=1200&q=80',
  
  // 6. Kingwinch Pool Gap & Urban Jibbing Arena
  kingwinchJibbing: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=1200&q=80',
  
  // 7. Red Bull WakeDuel Head-to-Head Cable Arena
  redBullWakeDuel: 'https://images.unsplash.com/photo-1508873696983-2df57046475a?auto=format&fit=crop&w=1200&q=80',
  
  // 8. Wakeskate & Technical Board Control
  wakeskateTech: 'https://images.unsplash.com/photo-1526676037777-05a232554f77?auto=format&fit=crop&w=1200&q=80',
  
  // 9. Speed Carving & Hard Edge Water Throw
  speedCarveSpray: 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=1200&q=80',
  
  // 10. Sunset Session & Pro Wakeboard Rig
  sunsetWakeSession: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?auto=format&fit=crop&w=1200&q=80',
};

export const ALL_WAKEBOARD_PHOTO_LIST = [
  WAKEBOARD_PHOTOS.cableKickerAir,
  WAKEBOARD_PHOTOS.cableRailSlide,
  WAKEBOARD_PHOTOS.championshipCable,
  WAKEBOARD_PHOTOS.boatWakeAirGrab,
  WAKEBOARD_PHOTOS.boatWakeSpray,
  WAKEBOARD_PHOTOS.kingwinchJibbing,
  WAKEBOARD_PHOTOS.redBullWakeDuel,
  WAKEBOARD_PHOTOS.wakeskateTech,
  WAKEBOARD_PHOTOS.speedCarveSpray,
  WAKEBOARD_PHOTOS.sunsetWakeSession,
];

/**
 * Return an authentic wakeboard photo matching the context (cable/boat/championship/rail)
 */
export function getAuthenticWakeboardPhoto(category?: string, region?: string): string {
  if (category === 'rail' || category === 'kingwinch') {
    return WAKEBOARD_PHOTOS.kingwinchJibbing;
  }
  if (category === 'boat' || category === 'wakesurf') {
    return WAKEBOARD_PHOTOS.boatWakeAirGrab;
  }
  if (region === 'russia') {
    return WAKEBOARD_PHOTOS.kingwinchJibbing;
  }
  if (category === 'redbull') {
    return WAKEBOARD_PHOTOS.redBullWakeDuel;
  }
  return ALL_WAKEBOARD_PHOTO_LIST[Math.floor(Math.random() * ALL_WAKEBOARD_PHOTO_LIST.length)];
}

/*
 * Resolute Beauty Spa: business details, opening hours and the treatment menu.
 *
 * This is the ONE file to edit when prices, treatments, hours or contact
 * details change. Both the home page and the booking page read from it.
 *
 * NOTE: the treatments and prices below are SAMPLES for the preview.
 * Replace them with William's real menu before going live, then set
 * `samplePrices` to false.
 */
window.SPA = {
  name: 'Resolute Beauty Spa',

  // Contact
  phoneDisplay: '081 357 6861',
  phoneIntl: '27813576861', // country code + number, no "+" or leading 0
  address: '69 Selma Avenue, Newlands, Pretoria',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=69+Selma+Avenue%2C+Newlands%2C+Pretoria',

  // Booking log: the Google Sheet web app URL (ends in /exec). Every booking
  // is added there as a row. Leave empty to turn it off. See HANDOFF.md step 4.
  bookingSheetUrl: 'https://script.google.com/macros/s/AKfycbxo3YgQclP3PwjBN5PzB7Y6dOMkJ-siygllSlsUjj0pbklVen0hEmNeaaTu-aoIm4bFBg/exec',

  // Shows a small "sample prices" note while the menu is still a placeholder.
  samplePrices: true,

  // Opening hours, 24-hour clock. 0 = Sunday ... 6 = Saturday. null = closed.
  hours: {
    0: null,
    1: ['09:00', '18:00'],
    2: ['09:00', '18:00'],
    3: ['09:00', '18:00'],
    4: ['09:00', '18:00'],
    5: ['09:00', '18:00'],
    6: ['09:00', '16:00']
  },

  booking: {
    slotStep: 30,       // minutes between start times
    minNotice: 60,      // earliest booking is this many minutes from now
    daysAhead: 21       // how far ahead clients can book
  },

  // Treatment menu. `mins` = duration in minutes, `price` = Rand.
  categories: [
    {
      id: 'massage',
      name: 'Massage',
      icon: 'i-lotus',
      intro: 'Slow down, breathe out and let the tension go.',
      services: [
        { id: 'swedish', name: 'Swedish Relaxation Massage', mins: 60, price: 450, desc: 'Long, flowing strokes to melt away stress and calm the mind.' },
        { id: 'deep-tissue', name: 'Deep Tissue Massage', mins: 60, price: 550, desc: 'Firm pressure that works out knots in tight, tired muscles.' },
        { id: 'hot-stone', name: 'Hot Stone Massage', mins: 75, price: 650, desc: 'Warm stones and soothing oil for deep, lasting relaxation.' },
        { id: 'back-neck', name: 'Back, Neck & Shoulders', mins: 30, price: 280, desc: 'A focused massage for where stress sits the most.' },
        { id: 'reflexology', name: 'Foot Reflexology', mins: 45, price: 320, desc: 'Pressure-point foot massage to restore balance and ease.' }
      ]
    },
    {
      id: 'nails',
      name: 'Nails',
      icon: 'i-polish',
      intro: 'Clean, glossy and long-lasting. Pick a colour from the wall.',
      services: [
        { id: 'gel-overlay', name: 'Gel Overlay', mins: 60, price: 250, desc: 'Strong, glossy gel on your natural nails, in any colour.' },
        { id: 'rubber-base', name: 'Rubber Base Gel', mins: 75, price: 300, desc: 'Flexible, strengthening gel that helps natural nails grow.' },
        { id: 'acrylic-full', name: 'Acrylic Full Set', mins: 90, price: 380, desc: 'Tips and acrylic sculpted to your perfect length and shape.' },
        { id: 'acrylic-fill', name: 'Acrylic Fill', mins: 60, price: 280, desc: 'Keep your set looking fresh. Best every 2 to 3 weeks.' },
        { id: 'gel-pedicure', name: 'Gel Pedicure', mins: 60, price: 300, desc: 'Soak, scrub, shape and gel polish for soft, pretty feet.' },
        { id: 'nail-art', name: 'French Tips or Nail Art', mins: 20, price: 80, desc: 'Add French tips, chrome or hand-painted designs to any set.' },
        { id: 'soak-off', name: 'Soak-off', mins: 20, price: 80, desc: 'Gentle removal of gel or acrylic.' }
      ]
    },
    {
      id: 'lashes',
      name: 'Eyelashes',
      icon: 'i-eye',
      intro: 'Wake up with lashes that are already done.',
      services: [
        { id: 'classic-lashes', name: 'Classic Lash Extensions', mins: 90, price: 350, desc: 'One extension per natural lash for a soft, defined look.' },
        { id: 'hybrid-lashes', name: 'Hybrid Lash Extensions', mins: 105, price: 420, desc: 'A mix of classic and volume for fuller, textured lashes.' },
        { id: 'volume-lashes', name: 'Volume Lash Extensions', mins: 120, price: 480, desc: 'Light, fluffy fans for a full and glamorous look.' },
        { id: 'lash-refill', name: 'Lash Refill', mins: 60, price: 250, desc: 'Top up your extensions within 2 to 3 weeks.' },
        { id: 'lash-lift', name: 'Lash Lift & Tint', mins: 45, price: 300, desc: 'Curl and darken your own lashes. No extensions needed.' }
      ]
    },
    {
      id: 'makeup',
      name: 'Makeup',
      icon: 'i-brush',
      intro: 'From soft and natural to full glam for the big night.',
      services: [
        { id: 'soft-glam', name: 'Soft Glam', mins: 45, price: 350, desc: 'A fresh, polished look for everyday or daytime events.' },
        { id: 'full-glam', name: 'Full Glam', mins: 60, price: 500, desc: 'Flawless base, sculpted cheeks and lashes for a night out.' },
        { id: 'matric-dance', name: 'Matric Dance & Events', mins: 75, price: 600, desc: 'Picture-perfect makeup that lasts all night, lashes included.' },
        { id: 'bridal', name: 'Bridal Makeup', mins: 120, price: 1200, desc: 'Your wedding-day look, planned with you beforehand.' }
      ]
    }
  ]
};

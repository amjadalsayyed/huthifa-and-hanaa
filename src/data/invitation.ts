// Everything that changes per event lives here.
export const invitation = {
  title: 'دعوة زفاف حذيفة وهناء',
  description: 'نتشرف بدعوتكم لحضور حفل زفاف حذيفة وهناء — الجمعة 25 ديسمبر 2026، الساعة 6:30 مساءً، قصر الأماني للاحتفالات.',
  // Countdown target, with the Amman UTC offset so it is right on every phone, whatever its time zone.
  eventDate: '2026-12-25T18:30:00+03:00',
  venueName: 'قصر الأماني للاحتفالات',
  mapUrl: 'https://maps.app.goo.gl/ZKFMpx4ThydQ9CsE9',
  // Guestbook entries are saved on each visitor's own device under this key.
  guestbookKey: 'hh-guestbook-v1',
};

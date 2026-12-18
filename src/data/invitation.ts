// Everything that changes per event lives here.
export const invitation = {
  title: 'دعوة زفاف حذيفة وهناء',
  description: 'نتشرف بدعوتكم لحضور حفل زفاف حذيفة وهناء — الجمعة 25 ديسمبر 2026، الساعة 6:30 مساءً، قصر الأماني للاحتفالات.',
  // Countdown target, with the Amman UTC offset so it is right on every phone, whatever its time zone.
  eventDate: '2026-12-25T18:30:00+03:00',
  venueName: 'قصر الأماني للاحتفالات',
  mapUrl: 'https://maps.app.goo.gl/ZKFMpx4ThydQ9CsE9',
  // Guestbook wishes are shared through Firebase Firestore: the same collection the first (Framer)
  // version used, so its wishes show here too. This address is not a secret; the database's
  // security rules decide who may read and add.
  guestbookUrl: 'https://firestore.googleapis.com/v1/projects/wedding-guestbook-64b44/databases/(default)/documents/guestbook',
};

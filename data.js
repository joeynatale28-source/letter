/* Letter — SAMPLE DATA ONLY.
   Every person, company, address and message below is made up for the UI preview.
   Domains use .example so nothing here can be mistaken for a real mailbox. */
window.SAMPLE = (() => {
  const me = { name: 'Alex Rivera', email: 'alex.rivera@example.com', photo: 'p3' };

  const accounts = [
    { id: 'g', kind: 'Gmail', label: 'Personal', name: 'Alex Rivera', email: 'alex.rivera@example.com', color: '#E5534B', photo: 'p3', connected: true, sync: '5', days: '30' },
    { id: 'p', kind: 'Proton', label: 'Private', name: 'Alex R.', email: 'alex.r@proton.example', color: '#8B7CF6', photo: null, connected: true, sync: '15', days: '90' },
  ];

  const tags = [
    { id: 'work', name: 'Work', color: '#6B9AF0' },
    { id: 'travel', name: 'Travel', color: '#4DBDB3' },
    { id: 'finance', name: 'Finance', color: '#E0AE57' },
    { id: 'family', name: 'Family', color: '#E57FA6' },
    { id: 'receipts', name: 'Receipts', color: '#A58BEF' },
  ];

  const customFolders = [
    { id: 'projects', name: 'Projects' },
    { id: 'taxes', name: 'Taxes 2026' },
  ];

  const H = 60, D = 1440; // minutes
  const p = (...xs) => xs.map(x => `<p>${x}</p>`).join('');

  const messages = [
    {
      id: 'm1', acct: 'g', folder: 'inbox', ago: 18, unread: true, starred: false, tags: ['work'],
      from: { name: 'Maya Chen', email: 'maya@studionorth.example', photo: 'p1' },
      to: [me], subject: 'Homepage review — final round',
      body: p('Hi Alex,', 'Round four is up. We tightened the hero copy, swapped the stock photo for the product shot you liked, and moved pricing above the fold on mobile.', 'Could you give a final yes or no by <strong>Friday</strong>? If it\'s a yes, we hand off to engineering on Monday. The full deck is attached, and there\'s a live preview at <a href="#" onclick="return false">studionorth.example/letter-v4</a>.', 'Thanks!<br>Maya'),
      attachments: [{ name: 'homepage-v4.pdf', size: '2.4 MB' }, { name: 'homepage-mobile.png', size: '860 KB' }],
      ai: { summary: 'Maya shared the fourth homepage design: new hero copy, the product photo, and pricing moved up on mobile. Engineering starts Monday if you approve.', needs: 'Reply by Friday with a yes or no', kind: 'reply' },
      thread: [
        { from: { name: 'Alex Rivera', email: 'alex.rivera@example.com', photo: 'p3' }, ago: 3 * D + 200, body: p('Looks close. Can we try the product shot in the hero instead of the stock photo? And pricing feels buried on mobile.') },
        { from: { name: 'Maya Chen', email: 'maya@studionorth.example', photo: 'p1' }, ago: 4 * D + 90, body: p('Hi Alex, round three is attached. Main change is the new navigation and the shorter footer. Let me know what you think.') },
      ],
    },
    {
      id: 'm2', acct: 'g', folder: 'inbox', ago: 52, unread: true, starred: false, tags: ['travel'],
      from: { name: 'Lisbon Stays', email: 'bookings@lisbonstays.example', photo: null },
      to: [me], subject: 'Confirm your booking: 3 nights in Alfama',
      body: p('Hello Alex,', 'Your host has accepted your request for <strong>Casa do Miradouro</strong>, Dec 19 – 22. Please confirm within 48 hours to hold the dates.') + '<img class="inline-img" alt="Sample illustration of a rooftop terrace" src="IMG_TERRACE">' + p('Check-in from 3:00 PM · 2 guests · Total €486', '<a href="#" onclick="return false">Confirm booking</a> · <a href="#" onclick="return false">View the listing</a>'),
      attachments: [],
      ai: { summary: 'The host accepted your stay at Casa do Miradouro, Dec 19–22, for two guests (€486 total). The hold expires in 48 hours.', needs: 'Action: confirm the booking by Dec 10', kind: 'action' },
    },
    {
      id: 'm3', acct: 'p', folder: 'inbox', ago: 2 * H + 10, unread: true, starred: false, tags: ['family'],
      from: { name: 'Jordan Patel', email: 'jordan.patel@proton.example', photo: 'p2' },
      to: [me], subject: 'Dinner Saturday?',
      body: p('Hey! We\'re finally free this weekend. Saturday at 7 at our place? I\'m making the lentil thing you liked. Bring nothing, or bring dessert, your call.', '— J'),
      attachments: [],
      ai: { summary: 'Jordan is inviting you to dinner at their place on Saturday at 7 PM.', needs: 'Reply: say whether Saturday at 7 works', kind: 'reply' },
    },
    {
      id: 'm4', acct: 'p', folder: 'inbox', ago: 4 * H + 25, unread: false, starred: false, tags: ['finance'],
      from: { name: 'Northwind Bank', email: 'statements@northwind.example', photo: null },
      to: [me], subject: 'Your December statement is ready',
      body: p('Your statement for the period ending Dec 7 is now available. Nothing is due, as your balance is paid automatically.', 'This is a sample message. Northwind Bank is not a real company.'),
      attachments: [{ name: 'statement-dec.pdf', size: '312 KB' }],
      ai: { summary: 'Your December statement is ready. The balance is paid automatically, so nothing is due.', needs: 'No action needed', kind: 'none' },
    },
    {
      id: 'm5', acct: 'g', folder: 'inbox', ago: 1 * D + 2 * H, unread: true, starred: true, tags: ['work'], long: true,
      from: { name: 'Priya Raman', email: 'priya@studionorth.example', photo: null },
      to: [me, { name: 'Maya Chen', email: 'maya@studionorth.example' }], subject: 'Q1 planning notes',
      body: p('Hi all,', 'Here are the notes from today\'s planning session. Long one, sorry.', '<strong>1. Goals.</strong> We agreed on three goals for Q1: ship the new homepage, cut onboarding from five steps to three, and get the help centre moved to the new platform. Everything else is a stretch goal.', '<strong>2. Staffing.</strong> Maya leads the homepage. Kai picks up onboarding once the design review lands. The help centre needs one more writer; we\'ll decide by mid-January whether to hire or borrow from support.', '<strong>3. Estimates.</strong> I\'ve set up the planning doc with a tab per team. Please add your team\'s estimates by <strong>Wednesday</strong> so we can lock the roadmap on Thursday.', '<strong>4. Risks.</strong> The main risk is the holiday freeze eating two weeks. We\'re planning around a Jan 6 restart.', '<strong>5. Next meeting.</strong> Thursday, 10 AM, same room.', 'Priya'),
      attachments: [{ name: 'q1-planning.docx', size: '148 KB' }],
      ai: { summary: 'Notes from Q1 planning: three goals (new homepage, shorter onboarding, help centre move), owners for each, and a Jan 6 restart after the holiday freeze. The roadmap locks on Thursday.', needs: 'Action: add your team\'s estimates by Wednesday', kind: 'action' },
    },
    {
      id: 'm6', acct: 'g', folder: 'inbox', ago: 1 * D + 5 * H, unread: false, starred: false, tags: [], long: true,
      from: { name: 'Build Notes', email: 'hello@buildnotes.example', photo: null },
      to: [me], subject: 'This week: quieter interfaces',
      body: p('Welcome to this week\'s issue.', 'Our lead piece looks at why calmer products win long-term attention: fewer badges, fewer colours, and more confidence in white space. We talked to four teams who removed features and watched engagement go up.', 'Also inside: a short guide to dark themes that don\'t feel heavy, a look at variable fonts in production, and our favourite tiny details of the month.', 'Thanks for reading. You can <a href="#" onclick="return false">unsubscribe</a> at any time.'),
      attachments: [],
      ai: { summary: 'A design newsletter about calmer interfaces, with pieces on dark themes and variable fonts.', needs: 'No action needed', kind: 'none' },
    },
    {
      id: 'm7', acct: 'p', folder: 'inbox', ago: 1 * D + 8 * H, unread: false, starred: true, tags: ['family'],
      from: { name: 'Sam Okafor', email: 'sam.okafor@proton.example', photo: 'p4' },
      to: [me], subject: 'Photos from the hike',
      body: p('Finally got these off my camera. The ridge one is my favourite. Frame-worthy?') + '<img class="inline-img" alt="Sample illustration of a mountain ridge" src="IMG_RIDGE">' + p('Sam'),
      attachments: [{ name: 'ridge.jpg', size: '3.1 MB' }, { name: 'lake.jpg', size: '2.8 MB' }, { name: 'summit.jpg', size: '3.4 MB' }],
      ai: { summary: 'Sam sent three photos from your hike and asks if the ridge shot is frame-worthy.', needs: 'No action needed', kind: 'none' },
    },
    {
      id: 'm8', acct: 'g', folder: 'inbox', ago: 2 * D + 3 * H, unread: true, starred: false, tags: [],
      from: { name: 'Harbor Dental', email: 'reminders@harbordental.example', photo: null },
      to: [me], subject: 'Appointment reminder: Tuesday 10:30 AM',
      body: p('This is a reminder of your cleaning on <strong>Tuesday at 10:30 AM</strong>.', 'Reply C to confirm, or use the link to reschedule.'),
      attachments: [],
      ai: { summary: 'Reminder for a dental cleaning on Tuesday at 10:30 AM.', needs: 'Action: confirm or reschedule', kind: 'action' },
    },
    {
      id: 'm9', acct: 'p', folder: 'inbox', ago: 2 * D + 6 * H, unread: false, starred: false, tags: ['finance'],
      from: { name: 'Ellie Park', email: 'ellie@parkproperties.example', photo: 'p5' },
      to: [me], subject: 'Lease renewal for 2027',
      body: p('Hi Alex,', 'Your lease ends Jan 31. We\'d love to have you stay. The renewal is attached; the rent goes up 3% and everything else stays the same.', 'Could you let me know by Dec 20 whether you\'d like to renew?', 'Best,<br>Ellie'),
      attachments: [{ name: 'lease-renewal-2027.pdf', size: '540 KB' }],
      ai: { summary: 'Your lease ends Jan 31. The renewal offer raises rent by 3% with the same terms.', needs: 'Reply by Dec 20 to renew or not', kind: 'reply' },
    },
    {
      id: 'm10', acct: 'g', folder: 'inbox', ago: 3 * D + 4 * H, unread: false, starred: true, tags: ['travel'],
      from: { name: 'Coastline Air', email: 'trips@coastlineair.example', photo: null },
      to: [me], subject: 'Your itinerary: SFO → LIS, Dec 18',
      body: p('Your trip is booked.', '<strong>Dec 18</strong> · SFO 6:05 PM → LIS 2:40 PM (+1) · Seat 23A', '<strong>Dec 28</strong> · LIS 11:15 AM → SFO 3:20 PM · Seat 21C', 'Check-in opens 24 hours before departure.'),
      attachments: [{ name: 'itinerary.pdf', size: '96 KB' }],
      ai: { summary: 'Round trip San Francisco to Lisbon, Dec 18–28. Seats 23A out and 21C back.', needs: 'No action needed. Check-in opens Dec 17', kind: 'none' },
    },
    {
      id: 'm11', acct: 'p', folder: 'inbox', ago: 4 * D + 2 * H, unread: false, starred: false, tags: [],
      from: { name: 'Kai Nakamura', email: 'kai@nakamura.example', photo: null },
      to: [me], subject: 'Re: Coffee next week',
      body: p('Thursday works. Same place as last time? I\'ll be there at 8:30.'),
      attachments: [],
      ai: { summary: 'Kai confirmed coffee on Thursday at 8:30 at the usual place.', needs: 'No action needed', kind: 'none' },
      thread: [
        { from: { name: 'Alex Rivera', email: 'alex.r@proton.example', photo: 'p3' }, ago: 5 * D, body: p('Coffee next week? Tuesday or Thursday morning works for me.') },
      ],
    },
    {
      id: 'm12', acct: 'g', folder: 'inbox', ago: 5 * D + 1 * H, unread: false, starred: false, tags: ['receipts'],
      from: { name: 'Fieldnotes Co.', email: 'orders@fieldnotes.example', photo: null },
      to: [me], subject: 'Your order has shipped',
      body: p('Good news: order #48213 is on its way. Expected delivery: Dec 10.', '2 × Pocket notebook, dot grid · $24.00'),
      attachments: [],
      ai: { summary: 'Order #48213 (two notebooks, $24) shipped and should arrive Dec 10.', needs: 'No action needed', kind: 'none' },
    },
    {
      id: 'm13', acct: 'g', folder: 'inbox', ago: 6 * D + 3 * H, unread: false, starred: false, tags: [],
      from: { name: 'City Library', email: 'holds@citylibrary.example', photo: null },
      to: [me], subject: 'Your hold is ready for pickup',
      body: p('<em>The Overstory</em> is waiting for you at the Main Branch. We\'ll hold it until <strong>Dec 12</strong>.'),
      attachments: [],
      ai: { summary: 'Your library hold is ready at the Main Branch.', needs: 'Action: pick up by Dec 12', kind: 'action' },
    },
    {
      id: 'm14', acct: 'g', folder: 'inbox', ago: 8 * D, unread: false, starred: false, tags: ['finance', 'work'],
      from: { name: 'Marco Bellini', email: 'marco@bellini.example', photo: null },
      to: [me], subject: 'Invoice #2041 for November',
      body: p('Hi Alex, attached is my invoice for November illustration work (14 hours). Payment terms are 30 days as usual.', 'Thanks, Marco'),
      attachments: [{ name: 'invoice-2041.pdf', size: '88 KB' }],
      ai: { summary: 'Marco invoiced 14 hours of November illustration work, due in 30 days.', needs: 'Action: approve the invoice', kind: 'action' },
    },
    // Sent
    {
      id: 's1', acct: 'g', folder: 'sent', ago: 3 * D + 200, unread: false, starred: false, tags: ['work'],
      from: { name: 'Alex Rivera', email: 'alex.rivera@example.com', photo: 'p3' },
      to: [{ name: 'Maya Chen', email: 'maya@studionorth.example', photo: 'p1' }], subject: 'Re: Homepage review — round three',
      body: p('Looks close. Can we try the product shot in the hero instead of the stock photo? And pricing feels buried on mobile.'),
      attachments: [], ai: { summary: 'You asked Maya to use the product shot in the hero and move pricing up on mobile.', needs: 'No action needed', kind: 'none' },
    },
    {
      id: 's2', acct: 'p', folder: 'sent', ago: 5 * D, unread: false, starred: false, tags: [],
      from: { name: 'Alex Rivera', email: 'alex.r@proton.example', photo: 'p3' },
      to: [{ name: 'Kai Nakamura', email: 'kai@nakamura.example' }], subject: 'Coffee next week',
      body: p('Coffee next week? Tuesday or Thursday morning works for me.'),
      attachments: [], ai: { summary: 'You asked Kai to get coffee on Tuesday or Thursday morning.', needs: 'No action needed', kind: 'none' },
    },
    // Drafts
    {
      id: 'd1', acct: 'g', folder: 'drafts', ago: 1 * D + 30, unread: false, starred: false, tags: [],
      from: { name: 'Alex Rivera', email: 'alex.rivera@example.com', photo: 'p3' },
      to: [{ name: 'Ellie Park', email: 'ellie@parkproperties.example', photo: 'p5' }], subject: 'Re: Lease renewal for 2027',
      body: p('Hi Ellie, thanks for sending this over. I\'d like to renew. One question about'),
      attachments: [], ai: { summary: 'An unfinished reply to Ellie saying you want to renew the lease.', needs: 'Action: finish and send the draft', kind: 'action' },
    },
    // Archive
    {
      id: 'a1', acct: 'g', folder: 'archive', ago: 12 * D, unread: false, starred: false, tags: ['receipts'],
      from: { name: 'Greenline Transit', email: 'receipts@greenline.example', photo: null },
      to: [me], subject: 'Your monthly pass receipt',
      body: p('Thanks for renewing your monthly pass. Amount charged: $86.00.'),
      attachments: [{ name: 'receipt-nov.pdf', size: '42 KB' }], ai: { summary: 'Receipt for your $86 monthly transit pass.', needs: 'No action needed', kind: 'none' },
    },
    {
      id: 'a2', acct: 'p', folder: 'archive', ago: 20 * D, unread: false, starred: true, tags: ['family'],
      from: { name: 'Jordan Patel', email: 'jordan.patel@proton.example', photo: 'p2' },
      to: [me], subject: 'Recipe, as promised',
      body: p('Red lentils, one onion, garlic, ginger, a tin of tomatoes, coconut milk. Simmer 25 minutes. That\'s it!'),
      attachments: [], ai: { summary: 'Jordan sent the lentil recipe.', needs: 'No action needed', kind: 'none' },
    },
    // Trash
    {
      id: 't1', acct: 'g', folder: 'trash', ago: 9 * D, unread: false, starred: false, tags: [],
      from: { name: 'Deals Daily', email: 'promo@dealsdaily.example', photo: null },
      to: [me], subject: 'Last chance: 40% off everything',
      body: p('Our biggest sale ends tonight.'),
      attachments: [], ai: { summary: 'A promotional email about a sale ending tonight.', needs: 'No action needed', kind: 'none' },
    },
    // Custom folders
    {
      id: 'c1', acct: 'g', folder: 'projects', ago: 10 * D, unread: true, starred: false, tags: ['work'],
      from: { name: 'Kai Nakamura', email: 'kai@nakamura.example', photo: null },
      to: [me], subject: 'Onboarding flow: first sketches',
      body: p('Rough sketches for the three-step onboarding are attached. Not precious about any of it yet.'),
      attachments: [{ name: 'onboarding-sketches.fig', size: '6.2 MB' }],
      ai: { summary: 'Kai shared first sketches of the three-step onboarding flow.', needs: 'Reply with early feedback', kind: 'reply' },
    },
    {
      id: 'c2', acct: 'p', folder: 'taxes', ago: 30 * D, unread: false, starred: false, tags: ['finance'],
      from: { name: 'Ruth Abrams, CPA', email: 'ruth@abramscpa.example', photo: null },
      to: [me], subject: 'Documents checklist for 2026',
      body: p('Here is the checklist of documents to gather before our February meeting.'),
      attachments: [{ name: 'checklist-2026.pdf', size: '120 KB' }],
      ai: { summary: 'Your accountant sent the list of documents to collect before February.', needs: 'No action needed yet', kind: 'none' },
    },
  ];

  const contacts = [
    { name: 'Maya Chen', email: 'maya@studionorth.example', photo: 'p1' },
    { name: 'Jordan Patel', email: 'jordan.patel@proton.example', photo: 'p2' },
    { name: 'Sam Okafor', email: 'sam.okafor@proton.example', photo: 'p4' },
    { name: 'Ellie Park', email: 'ellie@parkproperties.example', photo: 'p5' },
    { name: 'Priya Raman', email: 'priya@studionorth.example' },
    { name: 'Kai Nakamura', email: 'kai@nakamura.example' },
    { name: 'Marco Bellini', email: 'marco@bellini.example' },
  ];

  return { me, accounts, tags, customFolders, messages, contacts };
})();

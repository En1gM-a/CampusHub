// CampusHub sample data — every page reads from this one object, so edit content here.
// Days use JavaScript numbering: 0 Sun, 1 Mon … 6 Sat. Times are 24-hour Philippine time (UTC+8).
window.CH_DATA = {
  student: { name: 'Alex Morgan', first: 'Alex', initials: 'AM', id: '2024-10892', program: 'BS Computer Engineering', college: 'College of Engineering & Architecture', year: '2nd Year', email: 'a.morgan@campushub.university.edu' },
  term: { name: '1st Semester 2026', start: '2026-08-10', end: '2026-12-19' },

  subjects: {
    'MATH 210': { title: 'Linear Algebra', prof: 'Prof. Reyes', units: 3, color: '#8c1515' },
    'ENG 105': { title: 'Technical Writing', prof: 'Dr. Patel', units: 3, color: '#d99a00' },
    'CS 101': { title: 'Intro to Programming', prof: 'Prof. Kim', units: 2, color: '#e8661c' },
    'CS 101L': { title: 'Programming Lab', prof: 'Prof. Kim', units: 1, color: '#e8661c' },
    'PHY 101': { title: 'Physics for Engineers', prof: 'Engr. Santos', units: 3, color: '#0f8b8d' },
    'PHY 101L': { title: 'Physics Laboratory', prof: 'Engr. Santos', units: 1, color: '#0f8b8d' },
    'CPE 111': { title: 'Discrete Mathematics', prof: 'Engr. Lim', units: 3, color: '#7b3f8c' },
    'PE 2': { title: 'Rhythmic Activities', prof: 'Coach Dela Cruz', units: 2, color: '#2f7d32' },
    'NSTP 1': { title: 'Civic Welfare Training', prof: 'Ms. Abella', units: 3, color: '#3c5a9a' },
    'CPE 100': { title: 'Engineering Orientation Seminar', prof: 'Dean’s Office', units: 0, color: '#d7263d' }
  },

  // Weekly timetable. building = id on the campus map.
  classes: [
    { code: 'MATH 210', days: [1, 3, 5], start: '08:00', end: '09:30', room: 'GLE 502', building: 'gle' },
    { code: 'ENG 105', days: [1, 3, 5], start: '09:30', end: '11:00', room: 'RTL 305', building: 'rtl' },
    { code: 'CS 101', days: [1, 3, 5], start: '11:00', end: '12:30', room: 'NGE 404', building: 'nge' },
    { code: 'CS 101L', days: [5], start: '13:30', end: '16:30', room: 'NGE 405', building: 'nge' },
    { code: 'PHY 101', days: [2, 4], start: '07:30', end: '09:00', room: 'GLE 307', building: 'gle' },
    { code: 'CPE 111', days: [2, 4], start: '09:00', end: '10:30', room: 'ACAD 204', building: 'acad' },
    { code: 'PHY 101L', days: [4], start: '13:00', end: '16:00', room: 'G-Physlab 2', building: 'gphys' },
    { code: 'PE 2', days: [2], start: '15:00', end: '17:00', room: 'P.E Area', building: 'pe' },
    { code: 'CPE 100', days: [4], start: '16:30', end: '18:00', room: 'LRAC 2F', building: 'lrac' },
    { code: 'NSTP 1', days: [6], start: '08:00', end: '11:00', room: 'Gymnasium', building: 'gym' }
  ],

  // Academic calendar: deadline · exam · event · holiday · advisory
  events: [
    { date: '2026-10-12', type: 'event', title: 'Dormitory applications for 2nd semester open', time: '5:00 PM' },
    { date: '2026-10-25', type: 'deadline', title: 'Course add / drop final cutoff', time: '11:59 PM', where: 'Registrar portal' },
    { date: '2026-10-27', type: 'advisory', title: 'Network maintenance, ACAD Building', time: '10:00 PM', where: 'ACAD floors 2–5' },
    { date: '2026-10-28', type: 'deadline', title: 'CS 101 · Lab Exercise 5 due', time: '11:59 PM', where: 'Online submission' },
    { date: '2026-10-29', type: 'event', title: 'Blood Letting Drive', time: '8:00 AM', where: 'RTL lobby' },
    { date: '2026-10-31', type: 'deadline', title: 'Tuition · 2nd installment due', time: '5:00 PM', where: 'Cashier, FAO' },
    { date: '2026-11-01', type: 'holiday', title: 'All Saints’ Day — no classes' },
    { date: '2026-11-02', type: 'holiday', title: 'All Souls’ Day — no classes' },
    { date: '2026-11-04', type: 'exam', title: 'CS 101 · Midterm examination', time: '11:00 AM', where: 'NGE 404' },
    { date: '2026-11-07', type: 'event', title: 'CodeCamp 24-hour hackathon', time: '9:00 AM', where: 'NGE Building' },
    { date: '2026-11-09', end: '2026-11-14', type: 'exam', title: 'Midterm examination week', where: 'See exam permit' },
    { date: '2026-11-18', type: 'deadline', title: 'PHY 101L · Lab report 3 due', time: '5:00 PM', where: 'G-Physlab 2' },
    { date: '2026-11-20', type: 'event', title: 'Intramurals 2026 opening parade', time: '7:30 AM', where: 'Gymnasium' },
    { date: '2026-11-30', type: 'holiday', title: 'Bonifacio Day — no classes' },
    { date: '2026-12-08', type: 'holiday', title: 'Feast of the Immaculate Conception' },
    { date: '2026-12-09', end: '2026-12-15', type: 'exam', title: 'Final examinations', where: 'See exam permit' },
    { date: '2026-12-19', type: 'event', title: 'Christmas break begins' }
  ],
  eventTypes: {
    deadline: { label: 'Deadline', tag: 'red', color: '#c8102e' },
    exam: { label: 'Exam', tag: 'blue', color: '#8c1515' },
    event: { label: 'Event', tag: 'gold', color: '#e3a008' },
    holiday: { label: 'Holiday', tag: 'green', color: '#2f9d55' },
    advisory: { label: 'Advisory', tag: 'amber', color: '#e8661c' }
  },

  canteen: {
    name: 'Main Canteen', building: 'canteen',
    hours: { 0: null, 1: ['07:00', '20:00'], 2: ['07:00', '20:00'], 3: ['07:00', '20:00'], 4: ['07:00', '20:00'], 5: ['07:00', '20:00'], 6: ['07:00', '14:00'] },
    mealPlanLeft: 14
  },
  // icon: rice · soup · noodles · snack · dessert · drink
  menu: [
    { name: 'Chicken Adobo with Rice', cat: 'Rice meals', price: 85, icon: 'rice', color: '#8c1515', desc: 'Braised chicken in garlic-soy-vinegar sauce, steamed rice.', days: [1, 2, 3, 4, 5, 6], tags: ['Bestseller'] },
    { name: 'Pork Sinigang', cat: 'Soup', price: 90, icon: 'soup', color: '#c8102e', desc: 'Sour tamarind broth with pork belly, kangkong and radish.', days: [1, 3, 4, 5] },
    { name: 'Pancit Canton', cat: 'Noodles', price: 60, icon: 'noodles', color: '#e8661c', desc: 'Stir-fried egg noodles with vegetables and chicken.', days: [1, 2, 3, 4, 5, 6] },
    { name: 'Lumpiang Shanghai (5 pcs)', cat: 'Snacks', price: 45, icon: 'snack', color: '#b86e00', desc: 'Crispy pork spring rolls with sweet chili dip.', days: [1, 2, 3, 4, 5, 6], soldOut: true },
    { name: 'Grilled Teriyaki & Tofu Stir-fry', cat: 'Rice meals', price: 95, icon: 'rice', color: '#7a1113', desc: 'Flame-grilled chicken or crispy tofu with sesame greens.', days: [2, 4], tags: ['Veg option'] },
    { name: 'Bam-i', cat: 'Noodles', price: 55, icon: 'noodles', color: '#d99a00', desc: 'Cebuano mix of canton and sotanghon noodles.', days: [2, 5, 6], tags: ['Cebuano'] },
    { name: 'Lechon Kawali with Rice', cat: 'Rice meals', price: 99, icon: 'rice', color: '#a51d22', desc: 'Crispy pork belly with liver sauce and atchara.', days: [1, 4] },
    { name: 'Ginisang Monggo with Rice', cat: 'Rice meals', price: 65, icon: 'rice', color: '#2f7d32', desc: 'Mung bean stew with malunggay leaves.', days: [2, 5], tags: ['Vegetarian'] },
    { name: 'Warm Savory Siopao', cat: 'Snacks', price: 35, icon: 'snack', color: '#e3a008', desc: 'Steamed bun with sweet glazed asado pork.', days: [1, 2, 3, 4, 5, 6] },
    { name: 'Puso (hanging rice)', cat: 'Snacks', price: 10, icon: 'rice', color: '#5b8c3a', desc: 'Rice cooked in woven coconut leaves.', days: [1, 2, 3, 4, 5, 6], tags: ['Cebuano'] },
    { name: 'Turon (2 pcs)', cat: 'Desserts', price: 25, icon: 'dessert', color: '#d4730f', desc: 'Banana and langka in a caramelized crispy wrapper.', days: [1, 2, 3, 4, 5, 6] },
    { name: 'Halo-halo', cat: 'Desserts', price: 55, icon: 'dessert', color: '#7b3f8c', desc: 'Shaved ice, ube, leche flan and sweet beans.', days: [3, 5, 6] },
    { name: 'Fresh Buko Juice', cat: 'Drinks', price: 30, icon: 'drink', color: '#0f8b8d', desc: 'Young coconut water with tender strips.', days: [1, 2, 3, 4, 5, 6] }
  ],

  announcements: [
    { tag: 'Deadline', kind: 'red', cat: 'Academic', date: 'Oct 25 · 11:59 PM', title: 'Course add / drop final cutoff', body: 'Submit section changes through the Registrar portal before midnight tonight.', isNew: true },
    { tag: 'Advisory', kind: 'amber', cat: 'Advisory', date: 'Oct 27 · 10:00 PM', title: 'Network maintenance, ACAD Building', body: 'Wi-Fi on ACAD floors 2–5 will be down from 10:00 PM to 2:00 AM.', isNew: true },
    { tag: 'Dining', kind: 'gold', cat: 'Dining', date: 'Nov 9 – 14', title: 'Extended canteen hours for midterms', body: 'The Main Canteen stays open until 9:00 PM during midterm week.', isNew: true },
    { tag: 'Event', kind: 'gold', cat: 'Events', date: 'Oct 29 · 8:00 AM', title: 'Blood Letting Drive at the RTL lobby', body: 'Red Cross Youth CIT-U chapter. Bring a valid ID; walk-ins welcome.', isNew: true },
    { tag: 'Holiday', kind: 'green', cat: 'Academic', date: 'Nov 1 – 2', title: 'No classes: All Saints’ & All Souls’ Day', body: 'Offices are closed. Classes resume Tuesday, November 3.' },
    { tag: 'Exams', kind: 'blue', cat: 'Academic', date: 'Dec 9 · All day', title: 'Final examinations begin', body: 'Claim your exam permit at the FAO once your balance is settled.' },
    { tag: 'Housing', kind: 'blue', cat: 'Housing', date: 'Oct 12 · 5:00 PM', title: 'Dormitory applications for 2nd semester', body: 'Apply online; slots are assigned first come, first served.' }
  ],

  supplies: [
    { item: 'Scientific calculator (non-programmable)', for: 'MATH 210 · PHY 101', where: 'Bookstore, GLE Ground', building: 'gle' },
    { item: 'Lab gown & safety goggles', for: 'PHY 101L', where: 'Bookstore, GLE Ground', building: 'gle' },
    { item: 'Engineering graph notebook', for: 'MATH 210', where: 'Bookstore, GLE Ground', building: 'gle' },
    { item: 'Course textbook bundle', for: 'All subjects', where: 'LRAC circulation desk', building: 'lrac' },
    { item: 'Student ID lace & RFID access card', for: 'Campus entry', where: 'ID station, RTL Ground', building: 'rtl' },
    { item: 'USB flash drive (16 GB or more)', for: 'CS 101 · CS 101L', where: 'Any supplier', building: null },
    { item: 'PE uniform & rubber shoes', for: 'PE 2', where: 'Bookstore, GLE Ground', building: 'gle' },
    { item: 'NSTP shirt', for: 'NSTP 1', where: 'NSTP office, Gymnasium', building: 'gym' }
  ],

  cashier: {
    office: 'Finance & Accounting Office', where: 'RTL Building, Ground Floor', building: 'rtl',
    hours: { 0: null, 1: ['08:00', '17:00'], 2: ['08:00', '17:00'], 3: ['08:00', '17:00'], 4: ['08:00', '17:00'], 5: ['08:00', '17:00'], 6: ['08:00', '12:00'] },
    windows: [
      { name: 'Window 1', serving: 'A-118', lane: 'Tuition' },
      { name: 'Window 2', serving: 'A-119', lane: 'Tuition' },
      { name: 'Window 3', serving: 'B-042', lane: 'Misc. & other fees' }
    ],
    myTicket: 'A-124',
    payments: 'Tuition, miscellaneous & other fees',
    accepted: 'Cash, GCash, Maya, debit card'
  },

  // Campus buildings (positions live in map.js). floors: [label, [[room, note], …]]
  colleges: [
    { id: 'cnahs', name: 'Nursing & Allied Health Sciences', color: '#e5383b', building: 'nge' },
    { id: 'ccs', name: 'Computer Studies', color: '#f17c1b', building: 'nge' },
    { id: 'cmba', name: 'Management, Business & Accountancy', color: '#4cbb3a', building: 'rtl' },
    { id: 'case', name: 'Arts, Sciences & Education', color: '#29b5d9', building: 'acad' },
    { id: 'cea', name: 'Engineering & Architecture', color: '#f2b705', building: 'acad' },
    { id: 'ccj', name: 'Criminal Justice', color: '#2443b8', building: 'acad' }
  ],
  offices: [
    { id: 'fao', short: 'FAO', name: 'Finance & Accounting Office (Cashier)', building: 'rtl' },
    { id: 'eto', short: 'ETO', name: 'Enrollment Technical Office', building: 'rtl' },
    { id: 'oas', short: 'OAS', name: 'Office of Admission & Scholarship', building: 'rtl' },
    { id: 'gdnc', short: 'GDNC', name: 'Guidance Center / Testing Area', building: 'rtl' }
  ],
  buildings: [
    { id: 'rtl', short: 'RTL', name: 'Don Rodolfo T. Lizares Building', kind: 'Offices', desc: 'Main admin offices around a central courtyard, plus CMBA classrooms.', floors: [
      ['G', [['FAO · Cashier windows 1–3', 'Payments'], ['ETO', 'Enrollment'], ['OAS', 'Admission & scholarship'], ['GDNC / Testing', 'Guidance'], ['ID station', 'RFID cards']]],
      ['2', [['RTL 201–212', 'Lecture rooms'], ['CMBA Dean’s Office', 'Room 215']]],
      ['3', [['RTL 301–312', 'Lecture rooms'], ['RTL 305', 'ENG 105']]],
      ['4', [['Accounting labs', 'RTL 401–404'], ['Audio-visual room', 'RTL 410']]]] },
    { id: 'nge', short: 'NGE', name: 'Nicolas G. Escario Building', kind: 'Colleges', desc: 'Home of the College of Computer Studies and Nursing & Allied Health Sciences.', floors: [
      ['G', [['Nursing skills lab', 'NGE 101'], ['Clinic', 'First aid']]],
      ['2', [['CCS Dean’s Office', 'NGE 201'], ['NGE 202–210', 'Lecture rooms']]],
      ['3', [['NGE 301–310', 'Lecture rooms']]],
      ['4', [['NGE 401–406', 'Computer labs'], ['NGE 404', 'CS 101'], ['NGE 405', 'CS 101L']]],
      ['5', [['Nursing simulation center', 'NGE 501']]]] },
    { id: 'gle', short: 'GLE', name: 'Gregorio L. Escario Building', kind: 'Classrooms', desc: 'The tall building behind the CIT University facade on the main walkway.', floors: [
      ['G', [['CIT-U Bookstore', 'Supplies & uniforms'], ['Lobby', 'Information desk']]],
      ['2', [['GLE 201–212', 'Lecture rooms']]],
      ['3', [['GLE 301–312', 'Lecture rooms'], ['GLE 307', 'PHY 101']]],
      ['4', [['GLE 401–412', 'Lecture rooms']]],
      ['5', [['GLE 501–510', 'Lecture rooms'], ['GLE 502', 'MATH 210']]],
      ['6', [['GLE 601–612', 'Lecture rooms']]],
      ['7', [['Engineering drafting rooms', 'GLE 701–706']]],
      ['8', [['GLE 801–806', 'Lecture rooms']]]] },
    { id: 'acad', short: 'ACAD', name: 'Academic Building', kind: 'Colleges', desc: 'Colleges of Engineering & Architecture, Arts, Sciences & Education, and Criminal Justice.', floors: [
      ['G', [['Criminology lab', 'ACAD 101']]],
      ['2', [['ACAD 201–210', 'Lecture rooms'], ['ACAD 204', 'CPE 111']]],
      ['3', [['CEA Dean’s Office', 'ACAD 301'], ['CpE department', 'ACAD 305']]],
      ['4', [['CASE Dean’s Office', 'ACAD 401']]],
      ['5', [['CCJ Dean’s Office', 'ACAD 501']]]] },
    { id: 'lrac', short: 'LRAC', name: 'Learning Resource & Activity Center', kind: 'Library', desc: 'Main library, study areas and seminar rooms.', floors: [
      ['G', [['Main library', 'Circulation desk'], ['Textbook pickup', 'Window 2']]],
      ['2', [['Seminar rooms', 'LRAC 2F'], ['CPE 100 seminar', 'Thu 4:30 PM']]],
      ['3', [['Multimedia section', 'Quiet study']]]] },
    { id: 'gphys', short: 'G-PHYSLAB', name: 'Physics Laboratories', kind: 'Labs', desc: 'Ground-floor physics labs between the P.E Area and LRAC.', floors: [['G', [['Physics labs 1–4', 'PHY 101L in Lab 2']]]] },
    { id: 'glec', short: 'G-LECROOM', name: 'Ground Lecture Rooms', kind: 'Classrooms', desc: 'Open-air lecture rooms facing the P.E Area.', floors: [['G', [['G-Lecroom 1–6', 'Lecture rooms']]]] },
    { id: 'sal', short: 'SAL', name: 'Don Simplicio A. Lizares Building', kind: 'Classrooms', desc: 'West-wing classrooms connected to the LINK building.', floors: [['G', [['SAL 101–110', 'Lecture rooms']]], ['2', [['SAL 201–214', 'Lecture rooms']]], ['3', [['Architecture studios', 'SAL 301–306']]], ['4', [['SAL 401–410', 'Lecture rooms']]]] },
    { id: 'link', short: 'LINK', name: 'Link Building', kind: 'Classrooms', desc: 'Covered connector between SAL, LRAC and RTL.', floors: [['G', [['Student lounge', 'Charging stations']]], ['2', [['LINK 201–208', 'Lecture rooms']]]] },
    { id: 'allied', short: 'ALLIED', name: 'Allied Engineering Building', kind: 'Labs', desc: 'Engineering shops and laboratories.', floors: [['G', [['Machine shop', 'ME labs']]], ['2', [['Electrical labs', 'EE 201–204']]], ['3', [['Electronics labs', 'ECE 301–304']]]] },
    { id: 'gym', short: 'GYM', name: 'CIT-U Gymnasium', kind: 'Sports', desc: 'Main court for PE, NSTP and university events.', floors: [['G', [['Main court', 'NSTP 1 · Sat']]], ['2', [['NSTP office', 'Shirts & forms'], ['Dance studio', 'PE classes']]]] },
    { id: 'pe', short: 'P.E AREA', name: 'P.E Area', kind: 'Sports', desc: 'Open courts used for PE classes and the volleyball court.', floors: [['G', [['Open court', 'PE 2 · Tue 3:00 PM'], ['Volleyball court', 'Varsity practice']]]] },
    { id: 'elem', short: 'ELEM', name: 'Elementary Building', kind: 'Basic Ed', desc: 'CIT-U basic education (elementary) classrooms.', floors: [['G', [['Elementary office', 'Basic Ed']]], ['2', [['Grades 1–3', 'Classrooms']]], ['3', [['Grades 4–6', 'Classrooms']]]] },
    { id: 'pads', short: 'PADS', name: 'Learning Pads 1–10', kind: 'Study', desc: 'Bookable study pods for group work.', floors: [['G', [['Learning Pads 1–10', 'Book at LRAC desk']]]] },
    { id: 'canteen', short: 'CANTEEN', name: 'Main Canteen', kind: 'Food', desc: 'Rice meals, snacks and drinks beside the P.E Area.', floors: [['G', [['Main Canteen', 'Open 7:00 AM – 8:00 PM']]]] },
    { id: 'hscanteen', short: 'HS CANTEEN', name: 'CIT-U High School Canteen', kind: 'Food', desc: 'Canteen for basic-education students beside the gym (position estimated).', floors: [['G', [['High School Canteen', 'Meals and snacks']]]] },
    { id: 'covered', short: 'COVERED COURT', name: 'Covered Court', kind: 'Sports', desc: 'Roofed court north of the open P.E courts; Google lists it as the volleyball court.', floors: [['G', [['Covered court', 'PE and volleyball']]]] },
    { id: 'espacio', short: 'ESPACIO', name: 'Espacio CIT', kind: 'Landmark', desc: 'Open green hangout between the canteen and the east walkway.', floors: [['G', [['Espacio CIT', 'Seating and shade']]]] },
    { id: 'playground', short: 'PLAYGROUND', name: 'CIT-U Playground', kind: 'Basic Ed', desc: 'Playground of the Elementary Building (position estimated).', floors: [['G', [['Playground', 'Basic Ed']]]] }
  ]
};

// Admin portal: student-org events waiting for approval
window.CH_DATA.pendingEvents = [
  { title: 'Intramurals 2026 Opening Parade', org: 'Supreme Student Council', date: 'Nov 20', venue: 'Gymnasium' },
  { title: 'CodeCamp 24-Hour Hackathon', org: 'Computer Society', date: 'Nov 7', venue: 'NGE Building' },
  { title: 'Blood Letting Drive', org: 'Red Cross Youth', date: 'Oct 29', venue: 'RTL lobby' }
];

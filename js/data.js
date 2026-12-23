/* ==========================================================================
   CollegeConnect — Hyderabad Colleges Directory (40+ Major Campuses)
   & Seed Data (Events, Anonymous Chat, Install Guides, FAQs)
   ========================================================================== */

window.CC_DATA = {
  release: {
    version: 'v1.1.0',
    apkPath: './downloads/college-connect.apk',
    sha256: 'REPLACE_WITH_REAL_RELEASE_HASH'
  },

  collegeTypes: [
    { id: 'all', label: 'All Colleges' },
    { id: 'engineering', label: 'Engineering' },
    { id: 'university', label: 'Universities' },
    { id: 'degree', label: 'Degree & Arts' },
    { id: 'medical', label: 'Medical & Pharma' },
    { id: 'mgmt', label: 'Law & Mgmt' }
  ],

  categories: [
    { id: 'all', label: 'All Events' },
    { id: 'club', label: 'Club Activity' },
    { id: 'exam', label: 'Academic Notice' },
    { id: 'lecture', label: 'Guest Lecture' },
    { id: 'career', label: 'Career Fair' },
    { id: 'fest', label: 'Campus Fest' },
    { id: 'lost', label: 'Lost & Found' }
  ],

  colleges: [
    // ── Featured Flagship Campuses ──
    {
      id: 'jntuh', code: '01', shortName: 'JNTUH', fullName: 'JNTUH College of Engineering Hyderabad',
      city: 'Kukatpally, Hyderabad', type: 'engineering', accent: '#6c5ce7',
      gradient: 'linear-gradient(135deg, #4338ca 0%, #28206b 100%)', students: '6,800+', featured: true
    },
    {
      id: 'cbit', code: '02', shortName: 'CBIT', fullName: 'Chaitanya Bharathi Institute of Technology',
      city: 'Gandipet, Hyderabad', type: 'engineering', accent: '#db2777',
      gradient: 'linear-gradient(135deg, #9d174d 0%, #5c0e32 100%)', students: '5,200+', featured: true
    },
    {
      id: 'stannes', code: '03', shortName: "ST. ANNE'S COLLEGE", fullName: "St. Anne's College for Women",
      city: 'Mehdipatnam, Hyderabad', type: 'degree', accent: '#14b8a6',
      gradient: 'linear-gradient(135deg, #0f766e 0%, #084440 100%)', students: '3,900+', featured: true
    },

    // ── Premier National & State Universities ──
    {
      id: 'iiith', code: '04', shortName: 'IIIT HYDERABAD', fullName: 'International Institute of Information Technology',
      city: 'Gachibowli, Hyderabad', type: 'engineering', accent: '#2563eb',
      gradient: 'linear-gradient(135deg, #1d4ed8 0%, #1e1b4b 100%)', students: '2,100+'
    },
    {
      id: 'iith', code: '05', shortName: 'IIT HYDERABAD', fullName: 'Indian Institute of Technology Hyderabad',
      city: 'Kandi, Sangareddy', type: 'engineering', accent: '#f97316',
      gradient: 'linear-gradient(135deg, #c2410c 0%, #431407 100%)', students: '4,500+'
    },
    {
      id: 'ou', code: '06', shortName: 'OSMANIA UNIV', fullName: 'Osmania University',
      city: 'Amberpet, Hyderabad', type: 'university', accent: '#7c3aed',
      gradient: 'linear-gradient(135deg, #6d28d9 0%, #2e1065 100%)', students: '15,000+'
    },
    {
      id: 'uoh', code: '07', shortName: 'HCU / UoH', fullName: 'University of Hyderabad',
      city: 'Gachibowli, Hyderabad', type: 'university', accent: '#0891b2',
      gradient: 'linear-gradient(135deg, #0e7490 0%, #083344 100%)', students: '5,500+'
    },
    {
      id: 'bitshyd', code: '08', shortName: 'BITS HYDERABAD', fullName: 'BITS Pilani, Hyderabad Campus',
      city: 'Shamirpet, Hyderabad', type: 'engineering', accent: '#eab308',
      gradient: 'linear-gradient(135deg, #a16207 0%, #3b0764 100%)', students: '4,200+'
    },
    {
      id: 'eflu', code: '09', shortName: 'EFLU', fullName: 'English and Foreign Languages University',
      city: 'Tarnaka, Hyderabad', type: 'university', accent: '#8b5cf6',
      gradient: 'linear-gradient(135deg, #5b21b6 0%, #1e1b4b 100%)', students: '2,800+'
    },
    {
      id: 'manuu', code: '10', shortName: 'MANUU', fullName: 'Maulana Azad National Urdu University',
      city: 'Gachibowli, Hyderabad', type: 'university', accent: '#10b981',
      gradient: 'linear-gradient(135deg, #047857 0%, #022c22 100%)', students: '4,900+'
    },
    {
      id: 'braou', code: '11', shortName: 'BRAOU', fullName: 'Dr. B. R. Ambedkar Open University',
      city: 'Jubilee Hills, Hyderabad', type: 'university', accent: '#3b82f6',
      gradient: 'linear-gradient(135deg, #1e40af 0%, #172554 100%)', students: '20,000+'
    },
    {
      id: 'woxsen', code: '12', shortName: 'WOXSEN UNIV', fullName: 'Woxsen University',
      city: 'Kamkole, Hyderabad', type: 'university', accent: '#ef4444',
      gradient: 'linear-gradient(135deg, #991b1b 0%, #27060a 100%)', students: '3,200+'
    },
    {
      id: 'mahindra', code: '13', shortName: 'MAHINDRA UNIV', fullName: 'Mahindra University',
      city: 'Bahadurpally, Hyderabad', type: 'university', accent: '#e11d48',
      gradient: 'linear-gradient(135deg, #be123c 0%, #4c0519 100%)', students: '3,800+'
    },
    {
      id: 'gitamhyd', code: '14', shortName: 'GITAM HYD', fullName: 'GITAM Deemed to be University, Hyderabad',
      city: 'Rudraram, Hyderabad', type: 'university', accent: '#0d9488',
      gradient: 'linear-gradient(135deg, #115e59 0%, #042f2e 100%)', students: '6,100+'
    },
    {
      id: 'anurag', code: '15', shortName: 'ANURAG UNIV', fullName: 'Anurag University',
      city: 'Ghatkesar, Hyderabad', type: 'university', accent: '#4f46e5',
      gradient: 'linear-gradient(135deg, #3730a3 0%, #1e1b4b 100%)', students: '7,400+'
    },
    {
      id: 'mallauniv', code: '16', shortName: 'MALLA REDDY UNIV', fullName: 'Malla Reddy University',
      city: 'Maisammaguda, Hyderabad', type: 'university', accent: '#0284c7',
      gradient: 'linear-gradient(135deg, #0369a1 0%, #0c4a6e 100%)', students: '8,200+'
    },
    {
      id: 'klh', code: '17', shortName: 'KL HYDERABAD', fullName: 'KL Deemed to be University, Hyderabad',
      city: 'Aziz Nagar, Hyderabad', type: 'university', accent: '#dc2626',
      gradient: 'linear-gradient(135deg, #b91c1c 0%, #450a0a 100%)', students: '3,400+'
    },
    {
      id: 'icfai', code: '18', shortName: 'ICFAI / IBS', fullName: 'ICFAI Foundation for Higher Education',
      city: 'Dontanapally, Hyderabad', type: 'mgmt', accent: '#f59e0b',
      gradient: 'linear-gradient(135deg, #b45309 0%, #451a03 100%)', students: '5,600+'
    },

    // ── Top Engineering Colleges in Hyderabad ──
    {
      id: 'vnr', code: '19', shortName: 'VNR VJIET', fullName: 'VNR Vignana Jyothi Institute of Engg & Tech',
      city: 'Bachupally, Hyderabad', type: 'engineering', accent: '#9333ea',
      gradient: 'linear-gradient(135deg, #7e22ce 0%, #3b0764 100%)', students: '6,100+'
    },
    {
      id: 'vasavi', code: '20', shortName: 'VASAVI (VCE)', fullName: 'Vasavi College of Engineering',
      city: 'Ibrahimbagh, Hyderabad', type: 'engineering', accent: '#0ea5e9',
      gradient: 'linear-gradient(135deg, #0284c7 0%, #082f49 100%)', students: '3,800+'
    },
    {
      id: 'ouce', code: '21', shortName: 'UCEOU', fullName: 'University College of Engineering, Osmania',
      city: 'Osmania Campus, Hyderabad', type: 'engineering', accent: '#6366f1',
      gradient: 'linear-gradient(135deg, #4338ca 0%, #1e1b4b 100%)', students: '3,100+'
    },
    {
      id: 'griet', code: '22', shortName: 'GRIET', fullName: 'Gokaraju Rangaraju Institute of Engg & Tech',
      city: 'Bachupally, Hyderabad', type: 'engineering', accent: '#10b981',
      gradient: 'linear-gradient(135deg, #059669 0%, #064e3b 100%)', students: '4,800+'
    },
    {
      id: 'mgit', code: '23', shortName: 'MGIT', fullName: 'Mahatma Gandhi Institute of Technology',
      city: 'Gandipet, Hyderabad', type: 'engineering', accent: '#e11d48',
      gradient: 'linear-gradient(135deg, #9f1239 0%, #4c0519 100%)', students: '4,400+'
    },
    {
      id: 'mvsr', code: '24', shortName: 'MVSR', fullName: 'MVSR Engineering College',
      city: 'Nadergul, Hyderabad', type: 'engineering', accent: '#2563eb',
      gradient: 'linear-gradient(135deg, #1d4ed8 0%, #172554 100%)', students: '4,200+'
    },
    {
      id: 'snist', code: '25', shortName: 'SNIST', fullName: 'Sreenidhi Institute of Science and Technology',
      city: 'Yamnampet, Ghatkesar', type: 'engineering', accent: '#f97316',
      gradient: 'linear-gradient(135deg, #ea580c 0%, #431407 100%)', students: '6,500+'
    },
    {
      id: 'cvr', code: '26', shortName: 'CVR', fullName: 'CVR College of Engineering',
      city: 'Mangalpally, Hyderabad', type: 'engineering', accent: '#8b5cf6',
      gradient: 'linear-gradient(135deg, #6d28d9 0%, #2e1065 100%)', students: '4,700+'
    },
    {
      id: 'kmit', code: '27', shortName: 'KMIT', fullName: 'Keshav Memorial Institute of Technology',
      city: 'Narayanguda, Hyderabad', type: 'engineering', accent: '#06b6d4',
      gradient: 'linear-gradient(135deg, #0e7490 0%, #164e63 100%)', students: '3,600+'
    },
    {
      id: 'ngit', code: '28', shortName: 'NGIT', fullName: 'Neil Gogte Institute of Technology',
      city: 'Uppal, Hyderabad', type: 'engineering', accent: '#14b8a6',
      gradient: 'linear-gradient(135deg, #0f766e 0%, #042f2e 100%)', students: '2,400+'
    },
    {
      id: 'gnits', code: '29', shortName: 'GNITS', fullName: 'G. Narayanamma Institute of Tech & Science',
      city: 'Shaikpet, Hyderabad', type: 'engineering', accent: '#ec4899',
      gradient: 'linear-gradient(135deg, #be185d 0%, #500724 100%)', students: '4,100+'
    },
    {
      id: 'bvrith', code: '30', shortName: 'BVRIT HYD', fullName: 'BVRIT Hyderabad College of Engg for Women',
      city: 'Bachupally, Hyderabad', type: 'engineering', accent: '#a855f7',
      gradient: 'linear-gradient(135deg, #7e22ce 0%, #2e1065 100%)', students: '3,000+'
    },
    {
      id: 'vardhaman', code: '31', shortName: 'VARDHAMAN', fullName: 'Vardhaman College of Engineering',
      city: 'Shamshabad, Hyderabad', type: 'engineering', accent: '#3b82f6',
      gradient: 'linear-gradient(135deg, #1e40af 0%, #0f172a 100%)', students: '4,600+'
    },
    {
      id: 'iare', code: '32', shortName: 'IARE', fullName: 'Institute of Aeronautical Engineering',
      city: 'Dundigal, Hyderabad', type: 'engineering', accent: '#0284c7',
      gradient: 'linear-gradient(135deg, #0369a1 0%, #082f49 100%)', students: '5,100+'
    },
    {
      id: 'cmr', code: '33', shortName: 'CMRCET', fullName: 'CMR College of Engineering & Technology',
      city: 'Kandlakoya, Medchal', type: 'engineering', accent: '#7c3aed',
      gradient: 'linear-gradient(135deg, #5b21b6 0%, #1e1b4b 100%)', students: '4,900+'
    },
    {
      id: 'mjcet', code: '34', shortName: 'MJCET', fullName: 'Muffakham Jah College of Engg & Technology',
      city: 'Banjara Hills, Hyderabad', type: 'engineering', accent: '#059669',
      gradient: 'linear-gradient(135deg, #047857 0%, #064e3b 100%)', students: '3,900+'
    },
    {
      id: 'dcet', code: '35', shortName: 'DCET', fullName: 'Deccan College of Engineering & Technology',
      city: 'Darussalam, Hyderabad', type: 'engineering', accent: '#0f766e',
      gradient: 'linear-gradient(135deg, #115e59 0%, #042f2e 100%)', students: '3,300+'
    },
    {
      id: 'mlrit', code: '36', shortName: 'MLRIT', fullName: 'MLR Institute of Technology',
      city: 'Dundigal, Hyderabad', type: 'engineering', accent: '#dc2626',
      gradient: 'linear-gradient(135deg, #b91c1c 0%, #450a0a 100%)', students: '4,300+'
    },
    {
      id: 'vbit', code: '37', shortName: 'VBIT', fullName: 'Vignana Bharathi Institute of Technology',
      city: 'Ghatkesar, Hyderabad', type: 'engineering', accent: '#d97706',
      gradient: 'linear-gradient(135deg, #b45309 0%, #451a03 100%)', students: '4,000+'
    },

    // ── Degree, Arts, Science & Commerce Colleges ──
    {
      id: 'stfrancis', code: '38', shortName: "ST. FRANCIS", fullName: "St. Francis College for Women",
      city: 'Begumpet, Hyderabad', type: 'degree', accent: '#e11d48',
      gradient: 'linear-gradient(135deg, #be123c 0%, #4c0519 100%)', students: '4,500+'
    },
    {
      id: 'stjosephs', code: '39', shortName: "ST. JOSEPH'S", fullName: "St. Joseph's Degree & PG College",
      city: 'King Koti, Hyderabad', type: 'degree', accent: '#2563eb',
      gradient: 'linear-gradient(135deg, #1d4ed8 0%, #1e1b4b 100%)', students: '3,800+'
    },
    {
      id: 'loyola', code: '40', shortName: 'LOYOLA ACADEMY', fullName: 'Loyola Academy Degree & PG College',
      city: 'Alwal, Secunderabad', type: 'degree', accent: '#0d9488',
      gradient: 'linear-gradient(135deg, #0f766e 0%, #042f2e 100%)', students: '5,400+'
    },
    {
      id: 'nizam', code: '41', shortName: 'NIZAM COLLEGE', fullName: 'Nizam College (Osmania University)',
      city: 'Basheerbagh, Hyderabad', type: 'degree', accent: '#7c3aed',
      gradient: 'linear-gradient(135deg, #6d28d9 0%, #2e1065 100%)', students: '4,100+'
    },
    {
      id: 'bhavans', code: '42', shortName: "BHAVAN'S", fullName: "Bhavan's Vivekananda College",
      city: 'Sainikpuri, Secunderabad', type: 'degree', accent: '#f59e0b',
      gradient: 'linear-gradient(135deg, #d97706 0%, #451a03 100%)', students: '4,700+'
    },
    {
      id: 'badruka', code: '43', shortName: 'BADRUKA', fullName: 'Badruka College of Commerce & Arts',
      city: 'Kachiguda, Hyderabad', type: 'degree', accent: '#0891b2',
      gradient: 'linear-gradient(135deg, #0e7490 0%, #083344 100%)', students: '3,200+'
    },
    {
      id: 'villamarie', code: '44', shortName: 'VILLA MARIE', fullName: 'Villa Marie Degree College for Women',
      city: 'Somajiguda, Hyderabad', type: 'degree', accent: '#db2777',
      gradient: 'linear-gradient(135deg, #9d174d 0%, #500724 100%)', students: '3,500+'
    },
    {
      id: 'littleflower', code: '45', shortName: 'LITTLE FLOWER', fullName: 'Little Flower Degree College',
      city: 'Uppal, Hyderabad', type: 'degree', accent: '#4f46e5',
      gradient: 'linear-gradient(135deg, #4338ca 0%, #1e1b4b 100%)', students: '2,900+'
    },
    {
      id: 'avinash', code: '46', shortName: 'AVINASH COLLEGE', fullName: 'Avinash College of Commerce',
      city: 'Himayatnagar, Hyderabad', type: 'degree', accent: '#059669',
      gradient: 'linear-gradient(135deg, #047857 0%, #022c22 100%)', students: '3,400+'
    },

    // ── Medical, Pharmacy & Life Sciences ──
    {
      id: 'omc', code: '47', shortName: 'OSMANIA MED', fullName: 'Osmania Medical College',
      city: 'Koti, Hyderabad', type: 'medical', accent: '#dc2626',
      gradient: 'linear-gradient(135deg, #b91c1c 0%, #450a0a 100%)', students: '2,300+'
    },
    {
      id: 'gmc', code: '48', shortName: 'GANDHI MED', fullName: 'Gandhi Medical College',
      city: 'Musheerabad, Hyderabad', type: 'medical', accent: '#e11d48',
      gradient: 'linear-gradient(135deg, #9f1239 0%, #4c0519 100%)', students: '2,100+'
    },
    {
      id: 'nims', code: '49', shortName: 'NIMS', fullName: "Nizam's Institute of Medical Sciences",
      city: 'Punjagutta, Hyderabad', type: 'medical', accent: '#0284c7',
      gradient: 'linear-gradient(135deg, #0369a1 0%, #0c4a6e 100%)', students: '1,400+'
    },
    {
      id: 'niper', code: '50', shortName: 'NIPER HYD', fullName: 'National Inst. of Pharmaceutical Ed. & Research',
      city: 'Balanagar, Hyderabad', type: 'medical', accent: '#10b981',
      gradient: 'linear-gradient(135deg, #059669 0%, #064e3b 100%)', students: '1,200+'
    },

    // ── Law, Management & Design ──
    {
      id: 'nalsar', code: '51', shortName: 'NALSAR', fullName: 'NALSAR University of Law',
      city: 'Shamirpet, Hyderabad', type: 'mgmt', accent: '#6366f1',
      gradient: 'linear-gradient(135deg, #4338ca 0%, #1e1b4b 100%)', students: '1,300+'
    },
    {
      id: 'isb', code: '52', shortName: 'ISB HYDERABAD', fullName: 'Indian School of Business',
      city: 'Gachibowli, Hyderabad', type: 'mgmt', accent: '#f59e0b',
      gradient: 'linear-gradient(135deg, #b45309 0%, #312e81 100%)', students: '1,100+'
    },
    {
      id: 'nift', code: '53', shortName: 'NIFT HYDERABAD', fullName: 'National Institute of Fashion Technology',
      city: 'Madhapur, Hyderabad', type: 'mgmt', accent: '#ec4899',
      gradient: 'linear-gradient(135deg, #be185d 0%, #3b0764 100%)', students: '1,600+'
    },
    {
      id: 'pjlaw', code: '54', shortName: 'OU LAW', fullName: 'University College of Law, Osmania',
      city: 'Osmania Campus, Hyderabad', type: 'mgmt', accent: '#7c3aed',
      gradient: 'linear-gradient(135deg, #5b21b6 0%, #1e1b4b 100%)', students: '1,800+'
    }
  ],

  events: [
    {
      id: 'ev-jntuh-1', campusId: 'jntuh', category: 'club', categoryLabel: 'Club Activity',
      title: 'IEEE Tech Symposium: Innovations in AI', date: '2026-12-24T10:30',
      venue: 'Main Auditorium, Block A',
      description: 'Hands-on talks covering applied machine learning, edge inference, and student research demos hosted by the IEEE Student Branch.',
      live: true, likes: 11, rsvps: 46, organizer: 'IEEE JNTUH Chapter'
    },
    {
      id: 'ev-jntuh-2', campusId: 'jntuh', category: 'exam', categoryLabel: 'Academic Notice',
      title: 'Semester Examination Schedule', date: '2026-12-27T09:00',
      venue: 'Student Exam Portal · PDF',
      description: 'The updated timetable for upcoming semester examinations across B.Tech and M.Tech departments is now available on the official portal.',
      live: true, likes: 7, rsvps: 128, organizer: 'Controller of Examinations'
    },
    {
      id: 'ev-jntuh-3', campusId: 'jntuh', category: 'lecture', categoryLabel: 'Guest Lecture',
      title: 'Innovations in STEM', date: '2026-12-29T14:00',
      venue: 'Seminar Hall B',
      description: 'Dr. Jaya Sharma presents keynote insights on the future of AI in Education, followed by an open student Q&A session.',
      live: false, likes: 9, rsvps: 38, organizer: 'Department of CSE'
    },
    {
      id: 'ev-jntuh-4', campusId: 'jntuh', category: 'career', categoryLabel: 'Career Fair',
      title: 'Annual Campus Recruitment Drive', date: '2027-01-04T09:30',
      venue: 'Training & Placement Cell',
      description: 'Leading product and engineering companies visiting for placement briefings, pre-placement talks, and technical screening starting Friday.',
      live: false, likes: 14, rsvps: 94, organizer: 'T&P Cell JNTUH'
    },
    {
      id: 'ev-cbit-1', campusId: 'cbit', category: 'fest', categoryLabel: 'Campus Fest',
      title: 'Shruti & Virasa 2026 Kickoff', date: '2026-12-26T17:00',
      venue: 'Open Air Theatre',
      description: 'Cultural clubs, live indie bands, dance crews, and food stalls unite for the kickoff evening of our annual campus festival.',
      live: true, likes: 28, rsvps: 210, organizer: 'CBIT Student Council'
    },
    {
      id: 'ev-cbit-2', campusId: 'cbit', category: 'club', categoryLabel: 'Club Activity',
      title: '48-Hour Smart Campus Hackathon', date: '2026-12-28T09:00',
      venue: 'Innovation Lab, K-Block',
      description: 'Build practical solutions for transit, library discovery, and energy efficiency. Mentors, snacks, and extended shuttle service included.',
      live: false, likes: 19, rsvps: 76, organizer: 'CBIT Coding Club'
    },
    {
      id: 'ev-cbit-3', campusId: 'cbit', category: 'lost', categoryLabel: 'Lost & Found',
      title: 'Blue Backpack Found Near Food Court', date: '2026-12-23T13:15',
      venue: 'Security Desk, Gate 2',
      description: 'A blue laptop backpack with a small Apple sticker was turned in after lunch. Verify contents at Gate 2 security office.',
      live: true, likes: 12, rsvps: 4, organizer: 'Campus Security'
    },
    {
      id: 'ev-stannes-1', campusId: 'stannes', category: 'fest', categoryLabel: 'Campus Fest',
      title: 'Annofest Cultural Auditions', date: '2026-12-25T11:00',
      venue: 'College Quadrangle',
      description: 'Open stage auditions for music, street theatre, classical dance, and photography exhibition teams.',
      live: true, likes: 22, rsvps: 85, organizer: 'Fine Arts Association'
    },
    {
      id: 'ev-stannes-2', campusId: 'stannes', category: 'lecture', categoryLabel: 'Guest Lecture',
      title: 'Women in Product & Design Thinking', date: '2026-12-29T11:30',
      venue: 'AV Room, Centenary Block',
      description: 'Interactive design portfolio review and career conversation with senior product designers from Hyderabad tech studios.',
      live: false, likes: 17, rsvps: 59, organizer: 'Entrepreneurship Cell'
    },
    {
      id: 'ev-iiith-1', campusId: 'iiith', category: 'club', categoryLabel: 'Club Activity',
      title: 'Felicity 2027 Tech Challenge Preview', date: '2026-12-28T16:00',
      venue: 'Himalaya 105',
      description: 'Lightning talks, CTF preview rounds, and open-source sprint kickoff ahead of IIIT Hyderabad’s annual fest.',
      live: true, likes: 34, rsvps: 142, organizer: 'OSDG & Felicity Team'
    },
    {
      id: 'ev-iith-1', campusId: 'iith', category: 'fest', categoryLabel: 'Campus Fest',
      title: 'Elan & nVision Robo-Wars Qualifiers', date: '2026-12-30T10:00',
      venue: 'Academic Block C Atrium',
      description: 'Live autonomous rover runs and bot-building workshops open to inter-college teams across Hyderabad.',
      live: false, likes: 41, rsvps: 185, organizer: 'IITH Robotics Club'
    },
    {
      id: 'ev-vnr-1', campusId: 'vnr', category: 'club', categoryLabel: 'Club Activity',
      title: 'Convergence Coding Contest', date: '2026-12-27T11:00',
      venue: 'PEB Lab, Block E',
      description: 'Competitive programming showdown featuring algorithmic puzzles, live leaderboards, and prizes for top 5 teams.',
      live: true, likes: 25, rsvps: 112, organizer: 'VNR Turing Hut'
    },
    {
      id: 'ev-ou-1', campusId: 'ou', category: 'lecture', categoryLabel: 'Guest Lecture',
      title: 'Hyderabad Heritage & Research Colloquium', date: '2026-12-29T10:30',
      venue: 'Tagore Auditorium',
      description: 'Annual interdisciplinary seminar highlighting Telangana science, arts, and public policy research.',
      live: false, likes: 16, rsvps: 74, organizer: 'OU Academic Council'
    },
    {
      id: 'ev-bitshyd-1', campusId: 'bitshyd', category: 'fest', categoryLabel: 'Campus Fest',
      title: 'ATMOS Drone Racing Demo', date: '2026-12-28T15:00',
      venue: 'F-Block Lawn',
      description: 'FPV micro-drone obstacle course and live telemetry showcase run by the Aero Modelling Club.',
      live: true, likes: 31, rsvps: 98, organizer: 'BITS Aero Club'
    },
    {
      id: 'ev-nalsar-1', campusId: 'nalsar', category: 'lecture', categoryLabel: 'Guest Lecture',
      title: 'AI Governance & Digital Privacy Moot', date: '2027-01-02T14:00',
      venue: 'Moot Court Hall',
      description: 'Open panel debating data protection law, algorithmic accountability, and student digital rights in India.',
      live: false, likes: 20, rsvps: 68, organizer: 'NALSAR Tech Law Society'
    }
  ],

  messages: [
    {
      id: 'm1', campusId: 'jntuh', author: 'Anonymous',
      text: 'The Campus Cultural Fest dates have been finalized for next month! Expect more details soon. #Virasa2026',
      time: '10:24 AM', upvotes: 8, mine: false
    },
    {
      id: 'm2', campusId: 'jntuh', author: 'Anonymous',
      text: "Anyone found a blue backpack with an Apple logo near the food court? It's crucial for my project.",
      time: '10:36 AM', upvotes: 5, mine: false
    },
    {
      id: 'm3', campusId: 'jntuh', author: 'Anonymous',
      text: 'Just a heads up, the free shuttle from the main gate will be running on an extended schedule for the Hackathon weekend.',
      time: '11:02 AM', upvotes: 14, mine: false
    },
    {
      id: 'm4', campusId: 'jntuh', author: 'Anonymous',
      text: 'Important Notice: The research seminar on quantum materials scheduled for tomorrow has been moved to Seminar Hall B.',
      time: '11:18 AM', upvotes: 6, mine: false
    },
    {
      id: 'm6', campusId: 'cbit', author: 'Anonymous',
      text: 'Hackathon team looking for 1 UI/UX designer and 1 backend dev. Meet near K-Block canteen at 2 PM! #Hackathon',
      time: '12:05 PM', upvotes: 9, mine: false
    },
    {
      id: 'm8', campusId: 'stannes', author: 'Anonymous',
      text: 'Extra registration slots just opened for Annofest acoustic music auditions! #Virasa2026',
      time: '01:08 PM', upvotes: 7, mine: false
    },
    {
      id: 'm9', campusId: 'iiith', author: 'Anonymous',
      text: 'Anyone carpooling to Hitech City metro around 6 PM after labs?',
      time: '02:14 PM', upvotes: 6, mine: false
    },
    {
      id: 'm10', campusId: 'vnr', author: 'Anonymous',
      text: 'Metro feeder bus from JNTU to Bachupally is running every 12 minutes this evening!',
      time: '03:05 PM', upvotes: 11, mine: false
    }
  ],

  installGuides: {
    '14': [
      { title: 'Download the APK', desc: 'Tap Download for Android above. The package is about 60 MB.' },
      { title: 'Open the downloaded file', desc: 'Open your notification shade or Files → Downloads → college-connect.apk.' },
      { title: 'Allow unknown apps for your browser', desc: 'When prompted, tap Settings → enable “Allow from this source” for Chrome or your browser.' },
      { title: 'Tap Install & launch', desc: 'Hit Install, sign in with Google or username/password, and pick any Hyderabad campus.' }
    ],
    '12': [
      { title: 'Download the APK', desc: 'Tap Download APK above and wait until the package finishes downloading.' },
      { title: 'Approve browser install permission', desc: 'Settings → Apps → Special app access → Install unknown apps → enable for your browser.' },
      { title: 'Run the installer', desc: 'Open college-connect.apk from your Downloads folder and confirm installation.' },
      { title: 'Sign in & pick your campus', desc: 'Launch CollegeConnect, log in, and switch across 54 Hyderabad colleges.' }
    ],
    '10': [
      { title: 'Download the APK', desc: 'Tap Download for Android and keep the download active until complete.' },
      { title: 'Enable unknown sources', desc: 'Settings → Biometrics & Security → Install unknown apps → toggle On for your browser.' },
      { title: 'Confirm Android prompt', desc: 'Tap the APK file in Downloads and choose Install on the prompt.' },
      { title: 'Ready for campus life', desc: 'Open CollegeConnect to explore live events and anonymous campus chat.' }
    ]
  },

  faqs: [
    {
      q: 'How are usernames, passwords, and Google logins saved for free?',
      a: 'CollegeConnect plugs straight into Supabase’s Free Tier (no credit card required, 50,000 free monthly active users). Passwords are automatically hashed securely using bcrypt on Supabase servers — never stored as readable plaintext — and Google OAuth works with one click. Until you paste your project keys into js/config.js, the app runs smoothly in Local Preview Mode using salted SHA-256 hashing in your browser.'
    },
    {
      q: 'How many Hyderabad colleges are included?',
      a: '54 major campuses across Engineering, Universities, Degree & Arts, Medical & Pharmacy, and Law & Management — including JNTUH, CBIT, St. Anne’s, IIIT-H, IIT-H, Osmania, HCU, BITS Hyderabad, VNR VJIET, Vasavi, GRIET, KMIT, GNITS, St. Francis, Loyola, Nizam, NALSAR, ISB, NIFT, and more.'
    },
    {
      q: 'How do I turn this web app into a real downloadable Android APK?',
      a: 'We included a ready-to-use Capacitor Android configuration (package.json, capacitor.config.json, and scripts/build-web.js). Just run npm install, npm run build:web, npx cap add android, and open in Android Studio to export a real signed .apk for free. Full step-by-step instructions are in SETUP_GUIDE.md.'
    },
    {
      q: 'Is Campus Chat still anonymous after I log in?',
      a: 'Yes! You can keep “Post anonymously” checked whenever sending a message so peers only see “Anonymous” — or uncheck it to display your @username.'
    },
    {
      q: 'How do I publish CollegeConnect publicly for free?',
      a: 'Drag the college-connect/ folder onto Netlify Drop, or push to GitHub and enable GitHub Pages / Vercel. You get a free public HTTPS URL automatically, which also unlocks PWA installation on Android and iOS.'
    }
  ]
};

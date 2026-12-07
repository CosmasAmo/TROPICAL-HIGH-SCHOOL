import { SITE_IMAGES } from './siteImages';

export const DEFAULT_SLIDER_ITEMS = [
  {
    id: 'foundation',
    pathwayLabel: 'Welcome',
    icon: 'MapPin',
    eyebrow: 'Idudi · Bugweri District',
    headline: 'Where dreams are made real.',
    intro: 'A mixed day and boarding secondary school in Eastern Uganda.',
    primaryLabel: 'Apply now',
    primaryLink: '/admissions',
    secondaryLabel: 'Discover our school',
    secondaryLink: '/about',
    imageUrl: SITE_IMAGES.gate,
    imageAlt: 'Tropical High School students at the main gate in Idudi, Bugweri District',
  },
  {
    id: 'olevel',
    pathwayLabel: 'O-Level (S1–S4)',
    icon: 'BookOpen',
    eyebrow: 'O-Level · S1–S4',
    headline: 'Strong foundations for bright minds.',
    intro: 'A broad curriculum in the sciences, arts and character.',
    primaryLabel: 'Explore O-Level',
    primaryLink: '/academics',
    secondaryLabel: 'Admissions',
    secondaryLink: '/admissions',
    imageUrl: SITE_IMAGES.olevelStudents,
    imageAlt: 'Tropical High School O-Level students in their green uniform',
  },
  {
    id: 'alevel',
    pathwayLabel: 'A-Level (S5–S6)',
    icon: 'GraduationCap',
    eyebrow: 'A-Level · S5–S6',
    headline: 'Ready for university and beyond.',
    intro: 'Science and arts combinations, taught with purpose.',
    primaryLabel: 'Explore A-Level',
    primaryLink: '/academics',
    secondaryLabel: 'Apply for S5',
    secondaryLink: '/admissions',
    imageUrl: SITE_IMAGES.alevelWalkGate,
    imageAlt: 'Tropical High School A-Level students in their navy blue uniform',
  },
  {
    id: 'vocational',
    pathwayLabel: 'Vocational (UVTAB)',
    icon: 'Hammer',
    eyebrow: 'Uganda Vocational and Technical Assessment Board (UVTAB)',
    headline: 'Practical skills for real life.',
    intro: 'Bakery, fashion, computing, carpentry and electrical installation.',
    primaryLabel: 'Explore programmes',
    primaryLink: '/academics',
    secondaryLabel: 'Enquire',
    secondaryLink: '/contact',
    imageUrl: SITE_IMAGES.fashionDesign,
    imageAlt: 'Tropical High School students in a Fashion & Design practical lesson',
  },
  {
    id: 'talent',
    pathwayLabel: 'Sports & Talent',
    icon: 'Trophy',
    eyebrow: 'Sports & Co-curricular',
    headline: 'Talent beyond the classroom.',
    intro: 'Football, netball, music, drama and debate.',
    primaryLabel: 'Discover school life',
    primaryLink: '/school-life',
    secondaryLabel: 'View gallery',
    secondaryLink: '/gallery',
    imageUrl: SITE_IMAGES.sportsCelebration,
    imageAlt: 'Tropical High School football team celebrating together',
  },
];

export const DEFAULT_FEES_ROWS = [
  {
    classLabel: 'S.2, S.3 and S.4',
    levelNote: 'Lower Secondary (O-Level)',
    boarding: 'UGX 680,000',
    day: 'UGX 280,000',
  },
  {
    classLabel: 'S.6',
    levelNote: 'Advanced Secondary (A-Level)',
    boarding: 'UGX 700,000',
    day: 'UGX 300,000',
  },
];

export const PAGE_DEFAULTS = {
  home_slider: {
    slides: DEFAULT_SLIDER_ITEMS,
  },
  home_stats: {
    items: [
      { value: '2016', label: 'Founded' },
      { value: 'S1–S6', label: 'Levels' },
      { value: 'Day & Boarding', label: 'Sections' },
      { value: 'U3834', label: 'UNEB Centre' },
    ],
  },
  welcome: {
    eyebrow: 'A word from the school',
    heading: 'Welcome to Tropical High School, Idudi.',
    body: 'We are a school where learners are encouraged to explore their talents, learn relevant life skills and build a strong foundation for their future. Our community is committed to a safe, stimulating and exciting learning environment in which children feel inspired and confident that their ideas and opinions are valued.',
    quote: 'In God We Trust',
    signature: 'School Administration',
    image_url: SITE_IMAGES.campusWalkway,
    image_alt: 'Tropical High School community',
  },
  why_choose: {
    eyebrow: 'Why Tropical High School',
    heading: 'A school that prepares learners for what comes next.',
    intro: 'Our programmes combine academic work, practical skills, co-curricular activity and character formation. Each part is deliberate, and each part supports the other.',
    items: [
      {
        icon: 'GraduationCap',
        title: 'Two secondary pathways',
        description: 'O-Level (S1–S4) and A-Level (S5–S6), with science and arts subjects in a mixed day and boarding setting.',
      },
      {
        icon: 'Hammer',
        title: 'Practical, career-ready skills',
        description: 'Uganda Vocational and Technical Assessment Board (UVTAB) vocational learning in Bakery, Fashion & Design, Computer Application, Carpentry & Joinery and Electrical Installation.',
      },
      {
        icon: 'Lightbulb',
        title: 'Student-centred teaching',
        description: 'A pedagogy that combines theory with practice, projects and the real-world challenges learners will meet beyond school.',
      },
      {
        icon: 'HeartHandshake',
        title: 'A conducive learning environment',
        description: 'A safe, stimulating and exciting environment where children can feel inspired, confident and valued.',
      },
      {
        icon: 'Sparkles',
        title: 'Support for able learners in need',
        description: 'Bursaries are available to learners who are financially disadvantaged yet gifted academically.',
      },
      {
        icon: 'Trophy',
        title: 'A platform for talent',
        description: 'Music, dance and drama, debate, public speaking, poetry, sport and inter-house competition.',
      },
    ],
  },
  home_school_life: {
    eyebrow: 'School life',
    heading: 'Learning that reaches beyond the classroom.',
    body: 'Our school promotes a conducive environment for learners to explore valuable skills, not only through formal education but also through co-curricular activities, training and organised inter-house competitions.',
    image_primary: SITE_IMAGES.sportsHuddle,
    image_secondary: SITE_IMAGES.studentsAdminBlock,
    card_title: 'A platform for every talent.',
    card_note: 'District and national participation in public speaking, debate and poetry.',
  },
  home_cta: {
    eyebrow: 'Admissions',
    heading: 'Begin your journey with Tropical High School.',
    body: 'We welcome boys and girls into O-Level and A-Level, in both our day and boarding sections. Send an online admission enquiry and the school office can guide you through the next steps.',
    primary_label: 'Make an admission enquiry',
    primary_link: '/admissions',
    secondary_label: 'Talk to the school',
    secondary_link: '/contact',
    image_url: SITE_IMAGES.olevelGirlsWalk,
  },
  about_page: {
    eyebrow: 'About the school',
    heading: 'A school with a clear purpose and a strong sense of community.',
    intro: 'Tropical High School has carved a niche for itself among the best secondary schools in Uganda. From its beginning in 2016, the school has held to a simple conviction: academic success and good character belong together.',
    hero_image: SITE_IMAGES.campusWalkway,
    story_heading: 'Our story',
    story_title: 'From a clear conviction, a school grew.',
    story_image: SITE_IMAGES.studentsInGodWeTrust,
    foundation_heading: 'Christian Foundation & Spiritual Growth',
    foundation_body:
      'We are a mixed day and boarding secondary school, established on a Christian foundation, values and principles. Tropical High School (THS) embraces spiritual growth amongst learners. This is because we believe that a child who grows spiritually grows in discipline, respect and character. That is why our motto says, “In God We Trust”.',
    history_note: '',
    objectives_heading: 'What we set out to achieve',
    philosophy_heading: 'How we teach',
    philosophy_title: 'Theory and practice, held together.',
    philosophy_image: SITE_IMAGES.classroomStudy,
    leadership_heading: 'Leadership and administration',
    cta_heading: 'Come and see the school for yourself.',
    cta_body: 'Arrange a visit to our campus in Idudi, Bugweri District, or speak to the school office about admissions.',
  },
  academics_page: {
    eyebrow: 'Academics',
    heading: 'A broad-based curriculum, taught with purpose.',
    intro: 'Tropical High School offers O-Level, A-Level and Uganda Vocational and Technical Assessment Board (UVTAB) vocational learning under one roof. Our academic programme is supported by a computer laboratory with internet access, a science laboratory with the necessary equipment and a well-organised library.',
    hero_image: SITE_IMAGES.classroomStudy,
    approach_heading: 'Teaching and learning',
    approach_title: 'Learning that connects theory to real life.',
    approach_body:
      'We adopt a student-centred pedagogy that combines theory with practice. This is normally achieved through projects, and it prepares learners for the real-world challenges they will meet beyond school. Learning is supported by adequate classrooms, a computer laboratory, a science laboratory and a library that encourages research and innovation.',
    approach_image: SITE_IMAGES.scienceFlame,
    performance_heading: 'Celebrating our 2025 UNEB Best Performers.',
    performance_intro:
      'Dedicated teaching, practical laboratory sessions and a disciplined learning environment continue to yield strong national examination outcomes across both O-Level (UCE) and A-Level (UACE). Select either board to inspect the results in full screen.',
    uace_image: SITE_IMAGES.uace2025BestPerformers,
    uace_title: 'UACE 2025 UNEB Best Performers — Sciences & Arts',
    uace_caption:
      'Tropical High School, Idudi celebrates outstanding UACE 2025 UNEB results across both Sciences (led by Okello Joshua and Nabutono Fahima with 20 points each) and Arts.',
    uce_image: SITE_IMAGES.uce2025BestPerformers,
    uce_title: 'UCE 2025 UNEB Best Performers',
    uce_caption:
      'Tropical High School, Idudi UCE 2025 UNEB Best Performers under the Lower Secondary Curriculum, led by Akao Daphine and fellow high achievers.',
    pathways_image: SITE_IMAGES.studentsStaffRoom,
    direct_admission_note:
      'Learners are admitted directly through the responsible admissions office at Tropical High School, Idudi.',
    organization_admission_note:
      'Some learners are admitted through partner organizations — for example, UWOF, Why Not Africa, and World Vision, among others.',
    subjects_heading: 'Subjects offered at different levels',
    lower_secondary_subjects:
      'Biology, Chemistry, Physics, Mathematics, English, Physical Education, Entrepreneurship, History & Political Education, Agriculture, Computer Studies, Geography, Literature, CRE, IRE, Project',
    alevel_combinations:
      'BCM, PCM, PEM, PCB, BAG, MEG, MEA, BCA, HED, HEL, DEG, GEA, HLD, HEI, DEA, HEG',
    alevel_subsidiary_note:
      'General Paper is compulsory, and according to subject combination, learners take either Subsidiary Mathematics (Sub-Math) or Subsidiary ICT (Sub-ICT).',
    vocational_subjects:
      'Bakery, Computer Application, Fashion & Design, Electrical Installation, Carpentry & Joinery',
    departments_heading: 'Departments and learning areas',
    dept_sciences_image: SITE_IMAGES.sciencePractical,
    dept_arts_image: SITE_IMAGES.classroomGroup,
    dept_vocational_image: SITE_IMAGES.fashionDesign,
    calendar_heading: 'Academic calendar',
    calendar_note:
      'Term dates and the current academic calendar are published by the school office. Please contact the school for the latest reporting and examination schedule.',
  },
  admissions_page: {
    eyebrow: 'Admissions',
    heading: 'Join a school where dreams are made real.',
    intro: 'Tropical High School admits boys and girls into O-Level (S1–S4) and A-Level (S5–S6), in both the day and boarding sections. The admission process begins with an enquiry to the school office.',
    hero_image: SITE_IMAGES.gate,
    fees_heading: 'School fees structure',
    fees_intro: 'Please note the following about our school fees across the boarding and day sections.',
    fees_rows: DEFAULT_FEES_ROWS,
    fees_note:
      'For Senior One (S.1), Senior Five (S.5), new entrant requirements, or full termly fee circulars, please contact the school office directly.',
    bursary_note:
      'Bursaries are available for academically gifted learners who are financially disadvantaged. Learners may also join through partner organizations such as UWOF, Why Not Africa, and World Vision, among others.',
    visit_image: SITE_IMAGES.studentsAdminBlock,
    requirements_heading: 'What you will need',
    procedure_heading: 'How the process works',
    documents_heading: 'Documents requested with your application',
    dates_heading: 'Intake and reporting dates',
    form_heading: 'Start an admission enquiry',
    form_intro:
      'Complete the form below and attach the requested documents. The school office will use your details to guide you through the admission process.',
    faq_heading: 'Admission questions',
    closing_note:
      'Admission decisions and placement are made by Tropical High School. Submitting this enquiry does not by itself confirm a place at the school.',
  },
  school_life_page: {
    eyebrow: 'School life',
    heading: 'Learning that reaches beyond the classroom.',
    intro: 'At Tropical High School, the school day is only part of the story. Co-curricular activities, sport, competition and shared school traditions help learners discover what they are capable of.',
    hero_image: SITE_IMAGES.sportsCelebration,
    activities_heading: 'Co-curricular activities',
    activities_body:
      'Our school plays a vital role in promoting a conducive environment for learners to explore valuable skills, not only through formal education but also through co-curricular activities. This has been achieved through training and organised inter-house competitions, especially in Music, Dance & Drama, Debate, public speaking, poetry, news reading and tongue-twisting, among others.',
    activities_image_1: SITE_IMAGES.sportsHuddle,
    activities_image_2: SITE_IMAGES.studentLeadersFlagpole,
    sports_heading: 'Sport and games',
    sports_body:
      'Learners take part in a variety of sports, including football, netball, volleyball and chess. Sport is part of how we build teamwork, discipline and confidence.',
    sports_image_1: SITE_IMAGES.sportsLineup,
    sports_image_2: SITE_IMAGES.sportsNetballMatch,
    sports_image_3: SITE_IMAGES.sportsGirlsTeam,
    sports_image_4: SITE_IMAGES.sportsBall,
    achievement_heading: 'Competition and achievement',
    achievement_body:
      'Our learners have won a variety of trophies in public speaking, debate and poetry at both district and national level. These achievements have helped to make Tropical High School, Idudi, a model institution in the region.',
    development_heading: 'Student development',
    development_body:
      'We want every learner to leave us with more than a set of results. Our environment is designed to help students explore their talents, learn relevant life skills and build a strong foundation for their future.',
    gallery_heading: 'Moments from school life',
  },
  facilities_page: {
    eyebrow: 'Facilities',
    heading: 'Spaces that support learning, research and innovation.',
    intro: 'Tropical High School’s learning environment includes the classrooms, laboratories, library and boarding facilities that support day-to-day school life.',
    hero_image: SITE_IMAGES.campusWalkway,
    environment_image: SITE_IMAGES.scienceFlame,
    note: '',
  },
  gallery_page: {
    eyebrow: 'Gallery',
    heading: 'Life at Tropical High School.',
    intro: 'A growing collection of photographs from the school. Images are organised by category and can be viewed in full screen.',
    hero_image: SITE_IMAGES.campusWalkway,
    note: 'Photographs supplied by Tropical High School.',
  },
  news_page: {
    eyebrow: 'News & events',
    heading: 'What is happening at Tropical High School.',
    intro: 'Announcements, academic updates and news from the school community. School events and key dates will appear here as they are published.',
    hero_image: SITE_IMAGES.campusWalkway,
  },
  events_page: {
    eyebrow: 'School events',
    heading: 'Dates to look forward to.',
    intro: 'Events, gatherings and key dates from the Tropical High School community. The school office publishes dates here as they are confirmed.',
    hero_image: SITE_IMAGES.schoolDinner,
  },
  contact_page: {
    eyebrow: 'Contact us',
    heading: 'We would be glad to hear from you.',
    intro: 'Reach the school office by telephone, email, social media, or by using the enquiry form below. Whether you are a parent, prospective student, alumnus or partner, we welcome the conversation.',
    hero_image: '/uploads/school/campus-5.webp',
    form_heading: 'Send an enquiry',
    visit_heading: 'Visit the school',
    visiting_note:
      'The school is located in Idudi, Bugweri District, Eastern Uganda. Feel free to call or write to the school office ahead of your visit so that the right member of staff is available to meet you.',
  },
};

export function withDefaults(key, value) {
  const base = PAGE_DEFAULTS[key] || {};
  const merged = { ...base };
  if (value && typeof value === 'object') {
    for (const [field, val] of Object.entries(value)) {
      if (Array.isArray(val)) {
        if (val.length > 0) merged[field] = val;
      } else if (typeof val === 'string') {
        if (val.trim() !== '') merged[field] = val;
      } else if (val !== undefined && val !== null) {
        merged[field] = val;
      }
    }
  }
  return merged;
}

import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcrypt';
import { pool } from '../config/db.js';

const invokedDirectly = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

const setting = (setting_key, setting_group, value) => ({
  setting_key,
  setting_group,
  setting_value: JSON.stringify(value),
});

const settings = [
  setting('site_identity', 'branding', {
    school_name: 'Tropical High School',
    short_name: 'THS',
    location: 'Idudi',
    motto: 'In God We Trust',
    tagline: 'Where dreams are made real',
    description:
      'Tropical High School is a mixed day and boarding secondary school in Idudi, Bugweri District, Eastern Uganda. Founded in 2016, the school offers O-Level, A-Level and UVTAB vocational programmes.',
    logo_url: '',
    logo_alt: 'Tropical High School wordmark',
  }),
  setting('home_hero', 'homepage', {
    eyebrow: 'Idudi, Bugweri District • Eastern Uganda',
    headline: 'A firm foundation for a purposeful future.',
    headline_accent: 'Where dreams are made real.',
    intro:
      'Tropical High School is a mixed day and boarding secondary school offering O-Level, A-Level and practical vocational programmes in the heart of Bugweri District, Eastern Uganda.',
    image_url: '/uploads/school/hero.webp',
    image_alt: 'Tropical High School campus and school community in Idudi, Bugweri District',
    primary_label: 'Start an admission enquiry',
    primary_link: '/admissions',
    secondary_label: 'Discover our school',
    secondary_link: '/about',
    trust_line:
      'Licensed and registered under the Ministry of Education and Sports • UNEB Centre No. U3834',
  }),
  setting('home_stats', 'homepage', {
    items: [
      { label: 'Founded', value: '2016' },
      { label: 'Levels', value: 'S1–S6' },
      { label: 'Sections', value: 'Day & Boarding' },
      { label: 'UNEB Centre', value: 'U3834' },
    ],
  }),
  setting('welcome', 'homepage', {
    eyebrow: 'A word from the school',
    heading: 'Welcome to Tropical High School, Idudi.',
    body:
      'We are a school where learners are encouraged to explore their talents, learn relevant life skills and build a strong foundation for their future. Our community is committed to a safe, stimulating and exciting learning environment in which children feel inspired and confident that their ideas and opinions are valued.',
    quote: 'In God We Trust',
    signature: 'School Administration',
    image_url: '/uploads/school/campus-2.webp',
    image_alt: 'Tropical High School community',
  }),
  setting('home_about', 'homepage', {
    eyebrow: 'About Tropical High School',
    heading: 'An education rooted in values, built for real life.',
    intro:
      'Founded in 2016 by Mr. Kato Moses and Mr. Kisame Moses, Tropical High School set out to produce morally upright, academically sound, God-fearing and self-reliant global citizens.',
    body:
      'From our home in Idudi, Bugweri District, we bring together a broad-based secondary curriculum, a lively co-curricular programme and practical vocational skills. Our learners are encouraged to think for themselves, to work with their hands, and to carry themselves with discipline and confidence.',
    image_url: '/uploads/school/campus-1.webp',
    image_alt: 'Tropical High School campus in Idudi, Bugweri District',
    cta_label: 'Read our story',
    values: [
      { title: 'Respect for one another', description: 'A school community built on dignity, consideration and mutual respect.' },
      { title: 'Self-esteem', description: 'Learners are supported to speak up, participate and take responsibility.' },
      { title: 'God-fearing', description: 'Our motto, In God We Trust, shapes the character we seek to build.' },
    ],
  }),
  setting('why_choose', 'homepage', {
    eyebrow: 'Why Tropical High School',
    heading: 'A school that prepares learners for what comes next.',
    intro:
      'Our programmes combine academic work, practical skills, co-curricular activity and character formation. Each part is deliberate, and each part supports the other.',
    items: [
      {
        icon: 'GraduationCap',
        title: 'Two secondary pathways',
        description: 'O-Level (S1–S4) and A-Level (S5–S6), with science and arts subjects in a mixed day and boarding setting.',
      },
      {
        icon: 'Hammer',
        title: 'Practical, career-ready skills',
        description: 'Our UVTAB programme offers Fashion & Design, Computer Application, Carpentry & Joinery and Electrical Installation.',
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
        description: 'Music, dance and drama, debate, public speaking, poetry, news reading, tongue-twisting, football, netball, volleyball and chess.',
      },
    ],
  }),
  setting('home_cta', 'homepage', {
    eyebrow: 'Admissions',
    heading: 'Begin your journey with Tropical High School.',
    body:
      'We welcome boys and girls into O-Level and A-Level, in both our day and boarding sections. Send an online admission enquiry and the school office can guide you through the next steps.',
    primary_label: 'Make an admission enquiry',
    primary_link: '/admissions',
    secondary_label: 'Talk to the school',
    secondary_link: '/contact',
    image_url: '/uploads/school/campus-4.webp',
  }),
  setting('contact_details', 'contact', {
    address: 'Idudi, Bugweri District',
    address_detail: 'Idudi, Bugweri District, Eastern Uganda',
    po_box: '',
    phone_primary: '',
    phone_secondary: '',
    email: '',
    admissions_email: '',
    whatsapp: '',
    maps_query: 'Idudi, Bugweri District, Uganda',
    office_hours: '',
    contact_note:
      'The school’s official telephone and email addresses are being prepared for publication. Please use the enquiry form and the school office will be in touch. You are also welcome to visit the campus in Idudi, Bugweri District.',
  }),
  setting('social_links', 'contact', {
    facebook_url: '',
    instagram_url: '',
    x_url: '',
    youtube_url: '',
    tiktok_url: '',
    linkedin_url: '',
  }),
  setting('footer', 'footer', {
    about:
      'Tropical High School is a mixed day and boarding secondary school in Idudi, Bugweri District, Eastern Uganda. Founded in 2016, the school offers O-Level, A-Level and UVTAB vocational programmes.',
    copyright: 'Tropical High School. All rights reserved.',
    notice: 'Photographs on this website were supplied by Tropical High School.',
  }),
  setting('seo_defaults', 'seo', {
    title: 'Tropical High School Idudi | O & A Level Secondary School in Bugweri, Uganda',
    description:
      'Tropical High School, Idudi, is a mixed day and boarding secondary school in Bugweri District, Eastern Uganda, offering O-Level, A-Level and UVTAB vocational programmes.',
    keywords:
      'Tropical High School, Tropical High School Idudi, secondary school Bugweri, O Level Uganda, A Level Uganda, boarding school Eastern Uganda, UVTAB vocational training, UNEB centre U3834, day and boarding school Uganda',
    og_image: '/uploads/school/hero.webp',
  }),
  setting('about_page', 'about', {
    eyebrow: 'About the school',
    heading: 'A school with a clear purpose and a strong sense of community.',
    intro:
      'Tropical High School has carved a niche for itself among the best secondary schools in Uganda. From its beginning in 2016, the school has held to a simple conviction: academic success and good character belong together.',
    story_heading: 'Our story',
    history_note: '',
    philosophy_heading: 'How we teach',
    objectives_heading: 'What we set out to achieve',
    leadership_heading: 'Leadership and administration',
    cta_heading: 'Come and see the school for yourself.',
    cta_body: 'Arrange a visit to our campus in Idudi, Bugweri District, or speak to the school office about admissions.',
  }),
  setting('academics_page', 'academics', {
    eyebrow: 'Academics',
    heading: 'A broad-based curriculum, taught with purpose.',
    intro:
      'Tropical High School offers O-Level, A-Level and vocational learning under one roof. Our academic programme is supported by a computer laboratory with internet access, a science laboratory with the necessary equipment and a well-organised library.',
    approach_heading: 'Teaching and learning',
    approach_body:
      'We adopt a student-centred pedagogy that combines theory with practice. This is normally achieved through projects, and it prepares learners for the real-world challenges they will meet beyond school. Learning is supported by adequate classrooms, a computer laboratory, a science laboratory and a library that encourages research and innovation.',
    calendar_heading: 'Academic calendar',
    calendar_note:
      'Term dates and the current academic calendar are published by the school office. Please contact the school for the latest reporting and examination schedule.',
    departments_heading: 'Departments and learning areas',
    subjects_heading: 'Subjects and vocational options',
  }),
  setting('admissions_page', 'admissions', {
    eyebrow: 'Admissions',
    heading: 'Join a school where dreams are made real.',
    intro:
      'Tropical High School admits boys and girls into O-Level (S1–S4) and A-Level (S5–S6), in both the day and boarding sections. The admission process begins with an enquiry to the school office.',
    form_heading: 'Start an admission enquiry',
    form_intro:
      'Complete the form below and attach the requested documents. The school office will use your details to guide you through the admission process.',
    requirements_heading: 'What you will need',
    procedure_heading: 'How the process works',
    documents_heading: 'Documents requested with your application',
    dates_heading: 'Intake and reporting dates',
    faq_heading: 'Admission questions',
    closing_note:
      'Admission decisions and placement are made by Tropical High School. Submitting this enquiry does not by itself confirm a place at the school.',
  }),
  setting('school_life_page', 'school-life', {
    eyebrow: 'School life',
    heading: 'Learning that reaches beyond the classroom.',
    intro:
      'At Tropical High School, the school day is only part of the story. Co-curricular activities, sport, competition and shared school traditions help learners discover what they are capable of.',
    activities_heading: 'Co-curricular activities',
    activities_body:
      'Our school plays a vital role in promoting a conducive environment for learners to explore valuable skills, not only through formal education but also through co-curricular activities. This has been achieved through training and organised inter-house competitions, especially in Music, Dance & Drama, Debate, public speaking, poetry, news reading and tongue-twisting, among others.',
    sports_heading: 'Sport and games',
    sports_body:
      'Learners take part in a variety of sports, including football, netball, volleyball and chess. Sport is part of how we build teamwork, discipline and confidence.',
    achievement_heading: 'Competition and achievement',
    achievement_body:
      'Our learners have won a variety of trophies in public speaking, debate and poetry at both district and national level. These achievements have helped to make Tropical High School, Idudi, a model institution in the region.',
    development_heading: 'Student development',
    development_body:
      'We want every learner to leave us with more than a set of results. Our environment is designed to help students explore their talents, learn relevant life skills and build a strong foundation for their future.',
    gallery_heading: 'Moments from school life',
  }),
  setting('facilities_page', 'facilities', {
    eyebrow: 'Facilities',
    heading: 'Spaces that support learning, research and innovation.',
    intro:
      'Tropical High School’s learning environment includes the classrooms, laboratories, library and boarding facilities that support day-to-day school life. Photographs of individual facilities can be added by the school administration.',
    note: 'Facilities listed here are those confirmed in the school’s information. Additional facility details and photographs can be added through the administration dashboard.',
  }),
  setting('gallery_page', 'gallery', {
    eyebrow: 'Gallery',
    heading: 'Life at Tropical High School.',
    intro:
      'A growing collection of photographs from the school. Images are organised by category and can be viewed in full screen.',
    note: 'Photographs supplied by Tropical High School.',
  }),
  setting('news_page', 'news', {
    eyebrow: 'News & events',
    heading: 'What is happening at Tropical High School.',
    intro:
      'Announcements, academic updates and news from the school community. School events and key dates will appear here as they are published.',
  }),
  setting('contact_page', 'contact', {
    eyebrow: 'Contact us',
    heading: 'We would be glad to hear from you.',
    intro:
      'Use the form below to send an enquiry to the school office. Whether you are a parent, a prospective student, an alumnus or a partner, we welcome the conversation.',
    form_heading: 'Send an enquiry',
    visit_heading: 'Visit the school',
    visiting_note:
      'The school is located in Idudi, Bugweri District, Eastern Uganda. Please contact the school office before visiting so that the right member of staff is available to meet you.',
  }),
];

const profile = {
  id: 1,
  name: 'Tropical High School',
  short_name: 'THS',
  motto: 'In God We Trust',
  tagline: 'Where dreams are made real',
  founded_year: 2016,
  founders: 'Mr. Kato Moses and Mr. Kisame Moses',
  location: 'Idudi',
  district: 'Bugweri District',
  region: 'Eastern Uganda',
  country: 'Uganda',
  school_type: 'Mixed (co-educational) secondary school',
  levels: 'O-Level (S1–S4) and A-Level (S5–S6)',
  sections: 'Day and boarding',
  uneb_centre: 'U3834',
  regulator: 'Ministry of Education and Sports (MOES)',
  history:
    'Tropical High School was originally founded in 2016 in Bugweri District, Eastern Uganda, by renowned educationists Mr. Kato Moses and Mr. Kisame Moses. Their quest was to produce a morally upright, academically sound, God-fearing and self-reliant global citizen in the Eastern region of Uganda at large.\n\nThe school has since carved a niche for itself among the best secondary schools in Uganda. It is a mixed secondary school with both day and boarding sections, licensed and registered with UNEB Centre No. U3834 under the Ministry of Education and Sports.\n\nTropical High School offers both O-Level and A-Level, with science and arts subjects. In order to equip learners with more skills, the school added the UVTAB programme, which includes Fashion & Design, Computer Application, Carpentry & Joinery and Electrical Installation. These programmes have enabled learners to move beyond school with greater ease.',
  vision: 'To become a model school in the region.',
  mission:
    'To produce a morally upright, academically sound, God-fearing and self-reliant global citizen.',
  philosophy:
    'We adopt a student-centred pedagogy that combines theory with practice. Learning is normally achieved through projects, which prepare students for real-world challenges. Our classrooms, computer laboratory, science laboratory and library are organised to foster learning, research and innovation.\n\nWe are committed to creating a safe, stimulating and exciting learning environment where children can feel inspired and confident that their ideas and opinions are valued. In addition, we offer bursaries to students who are financially disadvantaged yet gifted academically.',
  objectives: JSON.stringify([
    'To provide a broad-based secondary education that develops the whole learner.',
    'To maintain a conducive learning environment in which every student can thrive.',
    'To equip learners with practical vocational skills through the UVTAB programme.',
    'To nurture moral uprightness, self-esteem and a God-fearing character.',
    'To prepare students to become self-reliant and useful global citizens.',
    'To encourage talent, confidence and healthy competition through co-curricular life.',
  ]),
  leadership_note:
    'Tropical High School is led from its campus in Idudi, Bugweri District. For matters concerning admissions, academics or school administration, please contact the school office.',
  logo_url: '',
};

const coreValues = [
  ['Respect for one another', 'A school community built on dignity, consideration and mutual respect.', 'HeartHandshake'],
  ['Self-esteem', 'Learners are supported to speak up, participate and take responsibility.', 'Sparkles'],
  ['God-fearing', 'Our motto, In God We Trust, shapes the character we seek to build.', 'Church'],
];

const programmes = [
  {
    title: 'Lower Secondary — O-Level',
    slug: 'o-level',
    level: 'O-Level • S1–S4',
    summary:
      'A broad foundation under Uganda’s New Lower Secondary Curriculum, preparing learners for UCE and for the choices that follow.',
    description:
      'Tropical High School’s O-Level programme covers Senior One to Senior Four and is delivered under the New Lower Secondary Curriculum. Learners study a broad-based programme that includes science and arts subjects, supported by continuous classroom learning, practical work and co-curricular activity.\n\nThe O-Level years are also where we build study habits, confidence and character. Students are encouraged to ask questions, work in teams and take part in school life beyond the classroom.',
    highlights: [
      'Senior One to Senior Four',
      'New Lower Secondary Curriculum',
      'Science and arts subjects',
      'Continuous learning support and practical work',
      'Progression towards UCE',
    ],
    duration: 'Four years (S1–S4)',
    image_url: '/uploads/school/campus-3.webp',
    image_alt: 'Tropical High School campus',
    position: 1,
  },
  {
    title: 'Advanced Secondary — A-Level',
    slug: 'a-level',
    level: 'A-Level • S5–S6',
    summary:
      'Science and arts pathways for Senior Five and Senior Six, preparing students for higher education and purposeful next steps.',
    description:
      'Our A-Level programme offers Senior Five and Senior Six students the opportunity to specialise in science or arts subjects. Teaching combines theory with practice, with an emphasis on independent study, projects and the real-world application of knowledge.\n\nA-Level students are expected to take greater responsibility for their learning and to contribute to the school community as role models for younger learners.',
    highlights: [
      'Senior Five and Senior Six',
      'Science and arts pathways',
      'Preparation for higher education',
      'Independent study and project work',
      'Leadership by example within the school',
    ],
    duration: 'Two years (S5–S6)',
    image_url: '/uploads/school/campus-5.webp',
    image_alt: 'Tropical High School learning environment',
    position: 2,
  },
  {
    title: 'UVTAB Vocational Programme',
    slug: 'uvtab-vocational-programme',
    level: 'Vocational skills',
    summary:
      'Practical, income-generating skills in Fashion & Design, Computer Application, Carpentry & Joinery and Electrical Installation.',
    description:
      'Tropical High School added the UVTAB vocational programme so that learners leave school with practical skills alongside their academic work. The programme includes Fashion & Design, Computer Application, Carpentry & Joinery and Electrical Installation.\n\nThese programmes have enabled our learners to move outside the school with a lot of ease, and they give students a stronger foundation for self-reliance, further training and future work.',
    highlights: [
      'Fashion & Design',
      'Computer Application',
      'Carpentry & Joinery',
      'Electrical Installation',
      'Skills for self-reliance and future work',
    ],
    duration: 'Delivered alongside secondary studies',
    image_url: '/uploads/school/campus-6.webp',
    image_alt: 'Practical learning at Tropical High School',
    position: 3,
  },
  {
    title: 'Co-Curricular & Talent Development',
    slug: 'co-curricular-and-talent-development',
    level: 'Enrichment',
    summary:
      'Music, dance and drama, debate, public speaking, poetry, sport and inter-house competition — learning beyond the classroom.',
    description:
      'Co-curricular activity is an integral part of a Tropical High School education. Through training and organised inter-house competitions, learners explore skills that formal lessons alone cannot teach.\n\nOur activities include Music, Dance & Drama, Debate, public speaking, poetry, news reading and tongue-twisting. Sport includes football, netball, volleyball and chess. Learners have won trophies in public speaking, debate and poetry at both district and national level.',
    highlights: [
      'Music, Dance & Drama',
      'Debate and public speaking',
      'Poetry, news reading and tongue-twisting',
      'Football, netball, volleyball and chess',
      'Inter-house competition and district/national participation',
    ],
    duration: 'Throughout the school year',
    image_url: '/uploads/school/campus-4.webp',
    image_alt: 'Co-curricular life at Tropical High School',
    position: 4,
  },
];

const departments = [
  {
    name: 'Sciences',
    slug: 'sciences',
    description:
      'Science subjects are offered within the school’s O-Level and A-Level programmes, supported by a science laboratory equipped for practical work.',
    position: 1,
  },
  {
    name: 'Arts & Humanities',
    slug: 'arts-and-humanities',
    description:
      'Arts subjects are offered at O-Level and A-Level. Debate, public speaking and poetry give learners additional platforms to develop their voice and confidence.',
    position: 2,
  },
  {
    name: 'Vocational & Technical Studies',
    slug: 'vocational-and-technical-studies',
    description:
      'The UVTAB vocational programme equips learners with practical, career-ready skills across fashion, computing, construction and electrical work.',
    position: 3,
  },
];

const vocationalSubjects = [
  ['Fashion & Design', 'UVTAB', 'Practical training in garment design, construction and finishing.'],
  ['Computer Application', 'UVTAB', 'Foundational computer skills supported by the school’s computer laboratory and internet access.'],
  ['Carpentry & Joinery', 'UVTAB', 'Practical woodworking and joinery skills for construction and enterprise.'],
  ['Electrical Installation', 'UVTAB', 'Electrical installation theory and practical work, preparing learners for further training and work.'],
];

const admissionInfo = {
  intro:
    'Tropical High School admits boys and girls into O-Level (S1–S4) and A-Level (S5–S6), in both the day and boarding sections. The admission process begins with an enquiry to the school office, which can then guide you through the application, document review and placement steps.',
  requirements: JSON.stringify([
    'A completed school application form.',
    'The learner’s most recent school report card.',
    'A PLE result slip for Senior One entry, or a UCE result slip for Senior Five entry.',
    'A recommendation letter where available.',
    'Parent or guardian contact details and a reliable telephone number.',
    'A scanned copy of the relevant document can be attached to the online enquiry.',
  ]),
  procedure: JSON.stringify([
    'Submit an online admission enquiry, or collect an application form from the school office in Idudi.',
    'Attach the requested documents so that the school can review the learner’s background.',
    'The school office will contact you to discuss the application and any further requirements.',
    'Complete the school’s registration process and confirm placement with the school office.',
  ]),
  documents: JSON.stringify([
    'Most recent report card',
    'PLE result slip (for S1 entry)',
    'UCE result slip (for S5 entry)',
    'Recommendation letter (where available)',
  ]),
  dates_note:
    'Intake and reporting dates are announced by the school office. Please contact the school for the current admission calendar and reporting instructions. No deadline should be assumed from this website.',
  closing_note:
    'Submitting an online enquiry does not by itself confirm a place at Tropical High School. Admission decisions and placement are made by the school.',
};

const faqs = [
  ['Which classes does Tropical High School admit?', 'The school admits boys and girls into O-Level (S1–S4) and A-Level (S5–S6).'],
  ['Is boarding available?', 'Yes. Tropical High School is a mixed secondary school with both day and boarding sections.'],
  ['Where is the school located?', 'The school is in Idudi, Bugweri District, Eastern Uganda.'],
  ['What curriculum does the school follow?', 'The school offers the New Lower Secondary Curriculum at O-Level, science and arts subjects at A-Level, and the UVTAB vocational programme.'],
  ['Does the school offer vocational subjects?', 'Yes. The UVTAB programme includes Fashion & Design, Computer Application, Carpentry & Joinery and Electrical Installation.'],
  ['Are bursaries available?', 'The school offers bursaries to students who are financially disadvantaged yet gifted academically. Contact the school office for details.'],
  ['What documents are requested with an application?', 'The school’s admission form requests a recent report card, a PLE result slip for S1 entry or UCE result slip for S5 entry, and a recommendation letter where available.'],
  ['How do I start an application?', 'Complete the admission enquiry form on this website, or visit the school office in Idudi. The school office will guide you through the next steps.'],
];

const newsCategories = ['Announcements', 'Academics', 'Admissions', 'School Life', 'Events'];

const news = [
  {
    title: 'Welcome to the new Tropical High School website',
    slug: 'welcome-to-the-new-tropical-high-school-website',
    category: 'Announcements',
    excerpt:
      'The official Tropical High School website is now live, bringing school information, admissions and news together in one place.',
    content:
      'Tropical High School is pleased to present its new official website. The site brings together information about the school, our academic programmes, admissions, school life and facilities in one place.\n\nVisitors can now learn about our O-Level, A-Level and UVTAB vocational programmes, explore the school’s history and values, and send an admission or general enquiry directly to the school office.\n\nThe website will continue to grow as the school publishes news, events and photographs. Parents, students, alumni and partners are welcome to get in touch through the contact page.',
    cover: '/uploads/school/campus-1.webp',
    author: 'School Administration',
    featured: 1,
    daysAgo: 2,
  },
  {
    title: 'Admission enquiries open for O-Level and A-Level',
    slug: 'admission-enquiries-open-for-o-level-and-a-level',
    category: 'Admissions',
    excerpt:
      'Families can now send admission enquiries online for Senior One to Senior Six, in the day and boarding sections.',
    content:
      'Tropical High School welcomes admission enquiries for O-Level (S1–S4) and A-Level (S5–S6), in both the day and boarding sections.\n\nFamilies can complete the admission enquiry form on this website and attach a recent report card. For S1 entry, a PLE result slip is requested; for S5 entry, a UCE result slip is requested. A recommendation letter may also be attached where available.\n\nThe school office will contact families to discuss the application and any further requirements. Intake and reporting dates are announced by the school office, so please contact the school for the current admission calendar.',
    cover: '/uploads/school/campus-2.webp',
    author: 'School Administration',
    featured: 1,
    daysAgo: 5,
  },
  {
    title: 'Practical skills through the UVTAB vocational programme',
    slug: 'practical-skills-through-the-uvtab-vocational-programme',
    category: 'Academics',
    excerpt:
      'Fashion & Design, Computer Application, Carpentry & Joinery and Electrical Installation give learners practical skills for life beyond school.',
    content:
      'Alongside its academic programmes, Tropical High School offers the UVTAB vocational programme. Learners can develop practical skills in Fashion & Design, Computer Application, Carpentry & Joinery and Electrical Installation.\n\nThe programme was added to equip learners with more skills and to help them move beyond school with greater ease. It complements the school’s broad-based curriculum and its emphasis on self-reliance.\n\nProspective students and parents who would like to know more about the vocational options can contact the school office or send an enquiry through this website.',
    cover: '/uploads/school/campus-6.webp',
    author: 'School Administration',
    featured: 0,
    daysAgo: 9,
  },
];

const galleryCategories = [
  ['School Life', 'school-life', 'General moments from school life at Tropical High School.', 1],
  ['Academics', 'academics', 'Teaching, learning and academic activity.', 2],
  ['Sports', 'sports', 'Sport and games at Tropical High School.', 3],
  ['Events', 'events', 'School events and gatherings.', 4],
  ['Facilities', 'facilities', 'Spaces that support learning at the school.', 5],
];

const galleryImages = [
  ['Tropical High School campus', 'campus-1', 'A view of school life at Tropical High School, Idudi.'],
  ['Tropical High School community', 'campus-2', 'Members of the Tropical High School community.'],
  ['Learning at Tropical High School', 'campus-3', 'A school moment at Tropical High School.'],
  ['Life at Tropical High School', 'campus-4', 'Students and staff at Tropical High School.'],
  ['Tropical High School grounds', 'campus-5', 'The school environment at Tropical High School.'],
  ['Tropical High School activities', 'campus-6', 'An activity at Tropical High School.'],
  ['Tropical High School', 'hero', 'Tropical High School, Idudi, Bugweri District.'],
];

const facilities = [
  {
    title: 'Classrooms',
    slug: 'classrooms',
    summary: 'Adequate classrooms that support learning across the O-Level and A-Level programmes.',
    description:
      'Tropical High School provides adequate classrooms for its learners. Classrooms support daily lessons across O-Level and A-Level and give teachers and students a consistent space for teaching, discussion and group work.',
    features: JSON.stringify(['Adequate learning space', 'Used across O-Level and A-Level', 'Supports group and project work']),
    icon: 'School',
    position: 1,
  },
  {
    title: 'Computer Laboratory',
    slug: 'computer-laboratory',
    summary: 'A computer laboratory with internet access, supporting Computer Application and digital learning.',
    description:
      'The school’s computer laboratory has internet access and supports Computer Application within the UVTAB programme as well as the wider use of technology in learning. It gives learners practical exposure to the tools they will meet in further study and work.',
    features: JSON.stringify(['Computer laboratory', 'Internet access', 'Supports Computer Application', 'Practical digital skills']),
    icon: 'Monitor',
    position: 2,
  },
  {
    title: 'Science Laboratory',
    slug: 'science-laboratory',
    summary: 'A science laboratory equipped for practical science lessons.',
    description:
      'Tropical High School’s science laboratory is equipped with the necessary equipment for practical work. It supports science teaching at O-Level and A-Level and helps learners connect classroom theory with observation and experiment.',
    features: JSON.stringify(['Practical science equipment', 'Supports O-Level and A-Level science', 'Theory connected to practice']),
    icon: 'FlaskConical',
    position: 3,
  },
  {
    title: 'Library',
    slug: 'library',
    summary: 'A well-organised library that supports learning, research and innovation.',
    description:
      'The school library is organised to encourage reading, research and independent study. It complements classroom teaching and gives learners a quiet place to explore subjects beyond the lesson plan.',
    features: JSON.stringify(['Organised library', 'Supports research', 'Encourages independent reading', 'A quiet study environment']),
    icon: 'BookOpen',
    position: 4,
  },
  {
    title: 'Day and Boarding Sections',
    slug: 'day-and-boarding-sections',
    summary: 'Both day and boarding sections, giving families flexibility in how their children attend school.',
    description:
      'Tropical High School is a mixed day and boarding school. The day section serves learners from the surrounding community, while the boarding section supports learners who study away from home. Both sections share the same academic programme and school values.',
    features: JSON.stringify(['Day section', 'Boarding section', 'Mixed boys and girls', 'Shared academic programme']),
    icon: 'BedDouble',
    position: 5,
  },
];

async function seedSettings(connection) {
  for (const item of settings) {
    await connection.execute(
      `INSERT INTO site_settings (setting_key, setting_value, setting_group)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value), setting_group = VALUES(setting_group)`,
      [item.setting_key, item.setting_value, item.setting_group],
    );
  }
}

async function seedProfile(connection) {
  await connection.execute(
    `INSERT INTO school_profile
      (id, name, short_name, motto, tagline, founded_year, founders, location, district, region, country,
       school_type, levels, sections, uneb_centre, regulator, history, vision, mission, philosophy,
       objectives, leadership_note, logo_url)
     VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE name = VALUES(name)`,
    [
      profile.name,
      profile.short_name,
      profile.motto,
      profile.tagline,
      profile.founded_year,
      profile.founders,
      profile.location,
      profile.district,
      profile.region,
      profile.country,
      profile.school_type,
      profile.levels,
      profile.sections,
      profile.uneb_centre,
      profile.regulator,
      profile.history,
      profile.vision,
      profile.mission,
      profile.philosophy,
      profile.objectives,
      profile.leadership_note,
      profile.logo_url,
    ],
  );

  const [existingValues] = await connection.execute('SELECT COUNT(*) AS count FROM core_values');
  if (Number(existingValues[0].count) === 0) {
    for (let i = 0; i < coreValues.length; i += 1) {
      const [title, description, icon] = coreValues[i];
      await connection.execute(
        'INSERT INTO core_values (title, description, icon, position) VALUES (?, ?, ?, ?)',
        [title, description, icon, i + 1],
      );
    }
  }
}

async function seedProgrammes(connection) {
  for (const programme of programmes) {
    await connection.execute(
      `INSERT INTO academic_programmes
        (title, slug, level, summary, description, highlights, duration, image_url, image_alt, position)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE title = VALUES(title)`,
      [
        programme.title,
        programme.slug,
        programme.level,
        programme.summary,
        programme.description,
        JSON.stringify(programme.highlights),
        programme.duration,
        programme.image_url,
        programme.image_alt,
        programme.position,
      ],
    );
  }
}

async function seedDepartments(connection) {
  const departmentIds = {};
  for (const department of departments) {
    await connection.execute(
      `INSERT INTO departments (name, slug, description, position)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE name = VALUES(name)`,
      [department.name, department.slug, department.description, department.position],
    );
    const [rows] = await connection.execute('SELECT id FROM departments WHERE slug = ?', [department.slug]);
    departmentIds[department.slug] = rows[0].id;
  }

  const vocationalId = departmentIds['vocational-and-technical-studies'];
  if (!vocationalId) return;
  for (let i = 0; i < vocationalSubjects.length; i += 1) {
    const [name, level, description] = vocationalSubjects[i];
    await connection.execute(
      `INSERT INTO subjects (department_id, name, level, description, position)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE name = VALUES(name)`,
      [vocationalId, name, level, description, i + 1],
    );
  }
}

async function seedAdmissions(connection) {
  await connection.execute(
    `INSERT INTO admission_info (id, intro, requirements, application_procedure, documents, dates_note, closing_note)
     VALUES (1, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE intro = VALUES(intro)`,
    [
      admissionInfo.intro,
      admissionInfo.requirements,
      admissionInfo.procedure,
      admissionInfo.documents,
      admissionInfo.dates_note,
      admissionInfo.closing_note,
    ],
  );

  const [faqRows] = await connection.execute('SELECT COUNT(*) AS count FROM admission_faqs');
  if (Number(faqRows[0].count) === 0) {
    for (let i = 0; i < faqs.length; i += 1) {
      await connection.execute(
        'INSERT INTO admission_faqs (question, answer, position) VALUES (?, ?, ?)',
        [faqs[i][0], faqs[i][1], i + 1],
      );
    }
  }
}

async function seedNews(connection) {
  const categoryIds = {};
  for (let i = 0; i < newsCategories.length; i += 1) {
    const name = newsCategories[i];
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    await connection.execute(
      `INSERT INTO news_categories (name, slug, position) VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE name = VALUES(name)`,
      [name, slug, i + 1],
    );
    const [rows] = await connection.execute('SELECT id FROM news_categories WHERE slug = ?', [slug]);
    categoryIds[name] = rows[0].id;
  }

  for (const article of news) {
    const [existing] = await connection.execute('SELECT id FROM news_articles WHERE slug = ? LIMIT 1', [article.slug]);
    if (existing.length > 0) continue;
    await connection.execute(
      `INSERT INTO news_articles
        (title, slug, category_id, excerpt, content, cover_image_url, author, is_featured, is_published, published_at, seo_title, seo_description)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, NOW() - INTERVAL ? DAY, ?, ?)`,
      [
        article.title,
        article.slug,
        categoryIds[article.category] || null,
        article.excerpt,
        article.content,
        article.cover,
        article.author,
        article.featured,
        article.daysAgo,
        article.title,
        article.excerpt,
      ],
    );
  }
}

async function seedGallery(connection) {
  const categoryIds = {};
  for (const [name, slug, description, position] of galleryCategories) {
    await connection.execute(
      `INSERT INTO gallery_categories (name, slug, description, position)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE name = VALUES(name)`,
      [name, slug, description, position],
    );
    const [rows] = await connection.execute('SELECT id FROM gallery_categories WHERE slug = ?', [slug]);
    categoryIds[slug] = rows[0].id;
  }

  const [imageRows] = await connection.execute('SELECT COUNT(*) AS count FROM gallery_images');
  if (Number(imageRows[0].count) === 0) {
    const schoolLifeId = categoryIds['school-life'];
    for (let i = 0; i < galleryImages.length; i += 1) {
      const [title, file, caption] = galleryImages[i];
      await connection.execute(
        `INSERT INTO gallery_images (category_id, title, alt_text, caption, url, width, height, position)
         VALUES (?, ?, ?, ?, ?, 1600, 1067, ?)`,
        [
          schoolLifeId,
          title,
          `${title} — Tropical High School, Idudi, Bugweri District`,
          caption,
          `/uploads/school/${file}.webp`,
          i + 1,
        ],
      );
    }
  }
}

async function seedFacilities(connection) {
  for (const facility of facilities) {
    await connection.execute(
      `INSERT INTO facilities (title, slug, summary, description, features, icon, position)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE title = VALUES(title)`,
      [
        facility.title,
        facility.slug,
        facility.summary,
        facility.description,
        facility.features,
        facility.icon,
        facility.position,
      ],
    );
  }
}

async function seedEvents(connection) {
  const [rows] = await connection.execute('SELECT COUNT(*) AS count FROM events');
  if (Number(rows[0].count) > 0) return;

  const now = new Date();
  const addDays = (d, days, hours = 9) => {
    const target = new Date(d.getTime() + days * 86400000);
    target.setHours(hours, 0, 0, 0);
    return target.toISOString().slice(0, 19).replace('T', ' ');
  };

  const sampleEvents = [
    {
      title: 'Term Visitation & Academic Consultation Day',
      slug: 'term-visitation-academic-consultation-day',
      summary: 'Parents and guardians are cordially invited to review academic progress, interact with class teachers and visit student exhibition displays.',
      description: 'The school administration warmly invites all parents and guardians to our termly consultation day. Come discuss your child’s academic performance directly with subject teachers, inspect student projects from our vocational workshops, and tour our new learning spaces.',
      starts_at: addDays(now, 14, 9),
      ends_at: addDays(now, 14, 16),
      location: 'Tropical High School Main Hall, Idudi',
      cover_image_url: '/uploads/school/campus-2.webp',
      is_featured: 1,
      is_published: 1,
    },
    {
      title: 'Annual Inter-House Music, Dance & Drama (MDD) Festival',
      slug: 'annual-inter-house-music-dance-drama-festival',
      summary: 'A vibrant celebration of cultural dance, choral singing, public speaking, poetry and creative stage drama featuring all school houses.',
      description: 'The highly anticipated Inter-House MDD competition brings together student talent across traditional folk singing, instrumental performance, contemporary debate and dramatic sketches. All community members and parents are welcome to attend.',
      starts_at: addDays(now, 28, 10),
      ends_at: addDays(now, 28, 17),
      location: 'Tropical High School Campus Grounds, Idudi',
      cover_image_url: '/uploads/school/campus-4.webp',
      is_featured: 1,
      is_published: 1,
    },
    {
      title: 'Candidate Dedication Prayers & UNEB Briefing',
      slug: 'candidate-dedication-prayers-uneb-briefing',
      summary: 'Special dedication prayer service and official UNEB guidelines briefing for Senior Four and Senior Six candidate classes.',
      description: 'A dedicated day of spiritual encouragement, examination strategy and administrative briefing for our S4 and S6 candidates as they prepare for national UNEB papers.',
      starts_at: addDays(now, 45, 9),
      ends_at: addDays(now, 45, 13),
      location: 'School Assembly Hall, Idudi',
      cover_image_url: '/uploads/school/campus-3.webp',
      is_featured: 0,
      is_published: 1,
    },
  ];

  for (const ev of sampleEvents) {
    await connection.execute(
      `INSERT INTO events (title, slug, summary, description, starts_at, ends_at, location, cover_image_url, is_featured, is_published)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [ev.title, ev.slug, ev.summary, ev.description, ev.starts_at, ev.ends_at, ev.location, ev.cover_image_url, ev.is_featured, ev.is_published],
    );
  }
}

async function seedTestimonials(connection) {
  const [rows] = await connection.execute('SELECT COUNT(*) AS count FROM testimonials');
  if (Number(rows[0].count) > 0) return;

  const sampleTestimonials = [
    {
      name: 'Hajji Musa Isabirye',
      relationship: 'Parent of Senior 4 Candidate',
      content: 'Tropical High School has provided my son with both strong academic discipline and hands-on vocational skills. The teachers are dedicated and always available to guide learners.',
      position: 1,
      is_published: 1,
    },
    {
      name: 'Grace Namulondo',
      relationship: 'Alumna, Class of 2021',
      content: 'The values instilled in me at THS — especially self-esteem and respect for everyone — shaped my career path. The computer and science labs made all the difference in my practical studies.',
      position: 2,
      is_published: 1,
    },
    {
      name: 'Pastor David Wafula',
      relationship: 'Bugweri Community Leader',
      content: 'Since its founding in 2016, Tropical High School has been a beacon of hope in Idudi. They nurture God-fearing, disciplined and self-reliant youth who contribute meaningfully to our district.',
      position: 3,
      is_published: 1,
    },
    {
      name: 'Fatuma Babirye',
      relationship: 'Senior 3 Boarding Parent',
      content: 'The boarding section is safe, organized, and fosters true brotherhood and sisterhood. I have peace of mind knowing my daughter is in a caring and supportive environment.',
      position: 4,
      is_published: 1,
    },
  ];

  for (const t of sampleTestimonials) {
    await connection.execute(
      `INSERT INTO testimonials (name, relationship, content, position, is_published)
       VALUES (?, ?, ?, ?, ?)`,
      [t.name, t.relationship, t.content, t.position, t.is_published],
    );
  }
}

async function seedAdmin(connection) {
  const email = process.env.SEED_ADMIN_EMAIL;
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (!email || !password) return;
  const [rows] = await connection.execute('SELECT id FROM users WHERE email = ?', [email.toLowerCase()]);
  if (rows.length > 0) return;
  const hash = await bcrypt.hash(password, 12);
  await connection.execute(
    `INSERT INTO users (name, email, password_hash, role, is_active)
     VALUES (?, ?, ?, 'super_admin', 1)`,
    [process.env.SEED_ADMIN_NAME || 'School Administrator', email.toLowerCase(), hash],
  );
  console.log('[seed] Initial administrator created from SEED_ADMIN_* environment variables.');
}

export async function runSeed() {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    await seedSettings(connection);
    await seedProfile(connection);
    await seedProgrammes(connection);
    await seedDepartments(connection);
    await seedAdmissions(connection);
    await seedNews(connection);
    await seedGallery(connection);
    await seedFacilities(connection);
    await seedEvents(connection);
    await seedTestimonials(connection);
    await seedAdmin(connection);
    await connection.commit();
    console.log('[seed] Tropical High School website content seeded.');
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

if (invokedDirectly) {
  runSeed()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error('[seed] Failed:', error.message);
      process.exit(1);
    });
}

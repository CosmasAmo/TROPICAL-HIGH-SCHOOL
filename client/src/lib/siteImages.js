// Central list of the default photographs used across the public website.
// Files live in server/uploads/school (served at /uploads/school/...).
// Database-managed images (hero, programmes, facilities, news, gallery, etc.)
// can still be changed by administrators from the dashboard.

export const SCHOOL_BADGE = '/school-badge.png';

const img = (name) => `/uploads/school/${name}.webp`;

export const SITE_IMAGES = {
  // Campus & community
  gate: img('gate-assembly'),
  campusWalkway: img('campus-walkway'),
  safeguardingClub: img('safeguarding-club'),
  schoolDinner: img('school-dinner'),
  studentsInGodWeTrust: img('students-in-god-we-trust'),
  studentsAdminBlock: img('students-admin-block'),
  studentsStaffRoom: img('students-staff-room'),
  studentsOutsideStaffRoom: img('students-outside-staff-room'),
  studentLeadersFlagpole: img('student-leaders-flagpole'),
  studentCohortFlagpole: img('student-cohort-flagpole'),
  studentsCourtyardWalk: img('students-courtyard-walk'),
  studentsCourtyardLineup: img('students-courtyard-lineup'),
  studentGirlsFlagpole: img('student-girls-flagpole'),

  // O-Level (green uniform)
  olevelStudents: img('olevel-students'),
  olevelLineup: img('olevel-lineup'),
  olevelGirlsWalk: img('olevel-girls-walk'),
  olevelGirlsCourtyard: img('olevel-girls-courtyard'),
  olevelGirlsCampus: img('olevel-girls-campus'),
  olevelGirlsGroup: img('olevel-girls-group'),
  olevelGirlsSeated: img('olevel-girls-seated'),

  // A-Level (navy blue uniform)
  alevelClassPhoto: img('alevel-class-photo'),
  alevelWalkGate: img('alevel-walk-gate'),
  alevelWalk: img('alevel-walk-2'),
  alevelWalkClose: img('alevel-walk-3'),
  alevelGroup: img('alevel-group-2'),

  // Academic Performance (UNEB)
  uace2025BestPerformers: img('uace-2025-best-performers'),
  uce2025BestPerformers: img('uce-2025-best-performers'),

  // Academics
  scienceFlame: img('science-practical-flame'),
  sciencePractical: img('science-practical-1'),
  sciencePracticalLab: img('science-practical-3'),
  sciencePracticalPortrait: img('science-practical-5'),
  classroomStudy: img('classroom-study'),
  classroomSmile: img('classroom-smile'),
  classroomRevision: img('classroom-revision'),
  classroomGroup: img('classroom-group-2'),

  // Vocational & computer lab (existing photographs)
  computerLab: '/uploads/school/campus-1.webp',
  computerLabWide: '/uploads/school/campus-2.webp',
  fashionDesign: '/uploads/school/campus-6.webp',

  // Sport
  sportsLineup: img('sports-team-lineup'),
  sportsHuddle: img('sports-huddle'),
  sportsSeated: img('sports-team-seated'),
  sportsSquad: img('sports-squad'),
  sportsBall: img('sports-ball'),
  sportsCelebration: img('sports-celebration'),
  sportsNetballMatch: img('sports-netball-match'),
  sportsGirlsTeam: img('sports-girls-team'),
};

// Fallback image per department slug (used when the department has no image set).
export const DEPARTMENT_IMAGES = {
  sciences: SITE_IMAGES.sciencePractical,
  'arts-and-humanities': SITE_IMAGES.classroomGroup,
  'vocational-and-technical-studies': SITE_IMAGES.fashionDesign,
};

// Canonical image mapping for academic pathways:
// - Lower secondary to O-Level (S1-S4): Green trousers, skirts, and sweaters
// - Advanced Level / A-Level (S5-S6): Navy blue trousers, skirts, and sweaters
export const PROGRAMME_IMAGES = {
  'o-level': SITE_IMAGES.olevelStudents,
  'a-level': SITE_IMAGES.alevelClassPhoto,
  'uvtab-vocational-programme': SITE_IMAGES.fashionDesign,
  'co-curricular-and-talent-development': SITE_IMAGES.sportsLineup,
};

export const PROGRAMME_ALTS = {
  'o-level': 'Tropical High School Lower Secondary and O-Level students in official green sweaters and skirts/trousers',
  'a-level': 'Tropical High School Advanced Level students in official navy blue sweaters and skirts/trousers',
  'uvtab-vocational-programme': 'Practical vocational tailoring and workshop training at Tropical High School',
  'co-curricular-and-talent-development': 'Tropical High School sports teams, athletics and co-curricular activities',
};

// Helper to resolve the correct photo for any academic programme.
// Overrides legacy placeholder values (e.g. campus-3, campus-5) with the authentic uniform photos.
export function getProgrammeImage(programme) {
  if (!programme) return SITE_IMAGES.olevelStudents;
  const slug = (programme.slug || '').toLowerCase();

  // Strict uniform color checks:
  if (slug === 'o-level') {
    if (!programme.imageUrl || programme.imageUrl.includes('campus-')) {
      return PROGRAMME_IMAGES['o-level'];
    }
  } else if (slug === 'a-level') {
    if (!programme.imageUrl || programme.imageUrl.includes('campus-')) {
      return PROGRAMME_IMAGES['a-level'];
    }
  } else if (slug === 'uvtab-vocational-programme') {
    if (!programme.imageUrl || programme.imageUrl.includes('campus-4')) {
      return PROGRAMME_IMAGES['uvtab-vocational-programme'];
    }
  } else if (slug === 'co-curricular-and-talent-development') {
    if (!programme.imageUrl || programme.imageUrl.includes('campus-')) {
      return PROGRAMME_IMAGES['co-curricular-and-talent-development'];
    }
  }

  return programme.imageUrl || PROGRAMME_IMAGES[slug] || SITE_IMAGES.olevelStudents;
}

export function getProgrammeAlt(programme) {
  if (!programme) return '';
  const slug = (programme.slug || '').toLowerCase();
  if (slug === 'o-level') {
    return PROGRAMME_ALTS['o-level'];
  }
  if (slug === 'a-level') {
    return PROGRAMME_ALTS['a-level'];
  }
  if (PROGRAMME_ALTS[slug]) {
    return PROGRAMME_ALTS[slug];
  }
  return programme.imageAlt || programme.title || '';
}

import { z } from 'zod';

const trimmed = (min, max, message) => z.string().trim().min(min, message).max(max);
const optionalString = (max = 1000) =>
  z
    .union([z.string().trim().max(max), z.null()])
    .optional()
    .transform((value) => (value === null || value === '' ? '' : value));

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address.'),
  password: z.string().min(1, 'Enter your password.').max(200),
});

export const setupSchema = z.object({
  name: trimmed(2, 120, 'Enter the administrator’s full name.'),
  email: z.string().trim().toLowerCase().email('Enter a valid email address.'),
  password: z
    .string()
    .min(10, 'Use at least 10 characters.')
    .max(200)
    .regex(/[A-Za-z]/, 'Include at least one letter.')
    .regex(/[0-9]/, 'Include at least one number.'),
  setupToken: z.string().optional().default(''),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Enter your current password.'),
  newPassword: z
    .string()
    .min(10, 'Use at least 10 characters.')
    .max(200)
    .regex(/[A-Za-z]/, 'Include at least one letter.')
    .regex(/[0-9]/, 'Include at least one number.'),
});

export const userCreateSchema = z.object({
  name: trimmed(2, 120, 'Enter a name.'),
  email: z.string().trim().toLowerCase().email('Enter a valid email address.'),
  password: z
    .string()
    .min(10, 'Use at least 10 characters.')
    .max(200)
    .regex(/[A-Za-z]/, 'Include at least one letter.')
    .regex(/[0-9]/, 'Include at least one number.'),
  role: z.enum(['super_admin', 'admin', 'editor']).default('editor'),
  isActive: z.boolean().default(true),
});

export const userUpdateSchema = z.object({
  name: trimmed(2, 120, 'Enter a name.'),
  email: z.string().trim().toLowerCase().email('Enter a valid email address.'),
  role: z.enum(['super_admin', 'admin', 'editor']),
  isActive: z.boolean(),
  password: z
    .string()
    .min(10, 'Use at least 10 characters.')
    .max(200)
    .optional()
    .or(z.literal('')),
});

export const settingsSchema = z.object({
  settings: z.record(z.any()),
});

export const profileSchema = z.object({
  name: trimmed(2, 160, 'Enter the school name.'),
  shortName: optionalString(30),
  motto: optionalString(160),
  tagline: optionalString(190),
  foundedYear: z.coerce.number().int().min(1900).max(2100).nullable().optional(),
  founders: optionalString(255),
  location: optionalString(190),
  district: optionalString(120),
  region: optionalString(120),
  country: optionalString(120),
  schoolType: optionalString(160),
  levels: optionalString(160),
  sections: optionalString(160),
  unebCentre: optionalString(40),
  regulator: optionalString(190),
  history: optionalString(20000),
  vision: optionalString(2000),
  mission: optionalString(2000),
  philosophy: optionalString(20000),
  objectives: z.union([z.array(z.string().trim().max(500)), z.string()]).optional(),
  leadershipNote: optionalString(5000),
  logoUrl: optionalString(1024),
});

export const programmeSchema = z.object({
  title: trimmed(2, 190, 'Enter a programme title.'),
  slug: optionalString(210),
  level: optionalString(80),
  summary: trimmed(5, 600, 'Enter a short summary.'),
  description: optionalString(20000),
  highlights: z.array(z.string().trim().max(400)).optional().default([]),
  duration: optionalString(120),
  imageUrl: optionalString(1024),
  imageAlt: optionalString(255),
  position: z.coerce.number().int().min(0).max(999).optional().default(0),
  isPublished: z.boolean().default(true),
  seoTitle: optionalString(190),
  seoDescription: optionalString(320),
});

export const departmentSchema = z.object({
  name: trimmed(2, 160, 'Enter a department name.'),
  slug: optionalString(180),
  description: optionalString(800),
  position: z.coerce.number().int().min(0).max(999).optional().default(0),
  isPublished: z.boolean().default(true),
});

export const subjectSchema = z.object({
  departmentId: z.coerce.number().int().positive('Choose a department.'),
  name: trimmed(2, 160, 'Enter a subject name.'),
  level: optionalString(80),
  description: optionalString(600),
  position: z.coerce.number().int().min(0).max(999).optional().default(0),
  isPublished: z.boolean().default(true),
});

export const admissionInfoSchema = z.object({
  intro: optionalString(10000),
  requirements: z.array(z.string().trim().max(600)).optional().default([]),
  procedure: z.array(z.string().trim().max(600)).optional().default([]),
  documents: z.array(z.string().trim().max(600)).optional().default([]),
  datesNote: optionalString(5000),
  closingNote: optionalString(2000),
});

export const faqSchema = z.object({
  question: trimmed(5, 300, 'Enter the question.'),
  answer: trimmed(5, 3000, 'Enter the answer.'),
  position: z.coerce.number().int().min(0).max(999).optional().default(0),
  isPublished: z.boolean().default(true),
});

export const newsSchema = z.object({
  title: trimmed(3, 220, 'Enter a headline.'),
  slug: optionalString(240),
  categoryId: z.coerce.number().int().positive().nullable().optional(),
  excerpt: optionalString(600),
  content: trimmed(10, 60000, 'Write the article content.'),
  coverImageUrl: optionalString(1024),
  coverImageAlt: optionalString(255),
  author: optionalString(120),
  isFeatured: z.boolean().default(false),
  isPublished: z.boolean().default(true),
  publishedAt: optionalString(40),
  seoTitle: optionalString(190),
  seoDescription: optionalString(320),
});

export const eventSchema = z.object({
  title: trimmed(3, 220, 'Enter an event title.'),
  slug: optionalString(240),
  summary: optionalString(600),
  description: optionalString(20000),
  startsAt: z.string().min(10, 'Enter the start date and time.'),
  endsAt: optionalString(40),
  location: optionalString(190),
  coverImageUrl: optionalString(1024),
  isFeatured: z.boolean().default(false),
  isPublished: z.boolean().default(true),
});

export const galleryCategorySchema = z.object({
  name: trimmed(2, 120, 'Enter a category name.'),
  slug: optionalString(140),
  description: optionalString(500),
  position: z.coerce.number().int().min(0).max(999).optional().default(0),
  isPublished: z.boolean().default(true),
});

export const galleryImageSchema = z.object({
  categoryId: z.coerce.number().int().positive().nullable().optional(),
  title: trimmed(2, 190, 'Enter an image title.'),
  altText: optionalString(255),
  caption: optionalString(500),
  url: optionalString(1024),
  position: z.coerce.number().int().min(0).max(999).optional().default(0),
  isPublished: z.boolean().default(true),
});

export const facilitySchema = z.object({
  title: trimmed(2, 190, 'Enter a facility name.'),
  slug: optionalString(210),
  summary: trimmed(5, 600, 'Enter a short summary.'),
  description: optionalString(20000),
  features: z.array(z.string().trim().max(300)).optional().default([]),
  icon: optionalString(60),
  imageUrl: optionalString(1024),
  imageAlt: optionalString(255),
  position: z.coerce.number().int().min(0).max(999).optional().default(0),
  isPublished: z.boolean().default(true),
});

export const testimonialSchema = z.object({
  name: trimmed(2, 150, 'Enter a name.'),
  relationship: optionalString(160),
  content: trimmed(10, 3000, 'Enter the testimonial.'),
  isPublished: z.boolean().default(false),
  position: z.coerce.number().int().min(0).max(999).optional().default(0),
});

export const contactStatusSchema = z.object({
  status: z.enum(['new', 'contacted', 'in_progress', 'resolved', 'closed']).optional(),
  isRead: z.boolean().optional(),
  internalNotes: optionalString(5000),
});

export const admissionStatusSchema = z.object({
  status: z.enum(['new', 'contacted', 'application_sent', 'enrolled', 'closed']).optional(),
  isRead: z.boolean().optional(),
  internalNotes: optionalString(5000),
});

export const contactEnquirySchema = z.object({
  fullName: trimmed(2, 150, 'Enter your full name.'),
  email: z.string().trim().toLowerCase().email('Enter a valid email address.'),
  phone: optionalString(60),
  subject: trimmed(2, 190, 'Choose or enter a subject.'),
  message: trimmed(10, 5000, 'Please write a message of at least 10 characters.'),
  consent: z.union([z.boolean(), z.string()]).optional(),
  website: optionalString(200),
});

export const admissionEnquirySchema = z.object({
  studentName: trimmed(2, 150, 'Enter the student’s full name.'),
  parentName: trimmed(2, 150, 'Enter the parent or guardian’s name.'),
  email: z.string().trim().toLowerCase().email('Enter a valid email address.'),
  phone: trimmed(7, 60, 'Enter a telephone number.'),
  dateOfBirth: optionalString(20),
  gender: z.union([z.enum(['male', 'female']), z.literal('')]).optional(),
  districtOfBirth: optionalString(120),
  classLevel: z.enum(['S1', 'S2', 'S3', 'S4', 'S5', 'S6']),
  boarding: z.enum(['day', 'boarding']),
  formerSchool: optionalString(190),
  hearAbout: optionalString(120),
  message: optionalString(3000),
  consent: z.union([z.boolean(), z.string()]).optional(),
  website: optionalString(200),
});

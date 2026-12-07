import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pool } from '../config/db.js';

const invokedDirectly = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

export async function updateImages() {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    console.log('[update-images] 1/7 Updating school profile logo...');
    await connection.execute(`
      UPDATE school_profile
      SET logo_url = '/school-badge.png'
      WHERE id = 1
    `);

    console.log('[update-images] 2/7 Updating site settings images...');
    const [settingRows] = await connection.execute(`SELECT setting_key, setting_value FROM site_settings`);
    for (const row of settingRows) {
      let val;
      try {
        val = JSON.parse(row.setting_value);
      } catch {
        continue;
      }
      let modified = false;

      if (row.setting_key === 'site_identity') {
        val.logo_url = '/school-badge.png';
        modified = true;
      } else if (row.setting_key === 'home_hero') {
        if (!val.image_url || val.image_url === '/uploads/school/hero.webp') {
          val.image_url = '/uploads/school/gate-assembly.webp';
          val.image_alt = 'Tropical High School students at the main entrance in Idudi, Bugweri District';
          modified = true;
        }
      } else if (row.setting_key === 'welcome') {
        if (!val.image_url || val.image_url.includes('campus-2')) {
          val.image_url = '/uploads/school/campus-walkway.webp';
          val.image_alt = 'Tropical High School campus walkway and buildings';
          modified = true;
        }
      } else if (row.setting_key === 'home_about') {
        if (!val.image_url || val.image_url.includes('campus-1')) {
          val.image_url = '/uploads/school/olevel-lineup.webp';
          val.image_alt = 'Tropical High School student community in Idudi';
          modified = true;
        }
      } else if (row.setting_key === 'home_cta') {
        if (!val.image_url || val.image_url.includes('campus-4')) {
          val.image_url = '/uploads/school/olevel-girls-walk.webp';
          modified = true;
        }
      } else if (row.setting_key === 'seo_defaults') {
        if (!val.og_image || val.og_image.includes('hero.webp')) {
          val.og_image = '/uploads/school/gate-assembly.webp';
          modified = true;
        }
      }

      if (modified) {
        await connection.execute(
          `UPDATE site_settings SET setting_value = ? WHERE setting_key = ?`,
          [JSON.stringify(val), row.setting_key]
        );
      }
    }

    console.log('[update-images] 3/7 Updating academic programmes (green for O-Level, navy blue for A-Level)...');
    const programmeUpdates = [
      {
        slug: 'o-level',
        imageUrl: '/uploads/school/olevel-students.webp',
        imageAlt: 'Tropical High School O-Level students in their official green sweaters and skirts/trousers',
      },
      {
        slug: 'a-level',
        imageUrl: '/uploads/school/alevel-class-photo.webp',
        imageAlt: 'Tropical High School Advanced Level students in their official navy blue sweaters and skirts/trousers',
      },
      {
        slug: 'uvtab-vocational-programme',
        imageUrl: '/uploads/school/campus-6.webp',
        imageAlt: 'Practical vocational tailoring and workshop training at Tropical High School',
      },
      {
        slug: 'co-curricular-and-talent-development',
        imageUrl: '/uploads/school/sports-team-lineup.webp',
        imageAlt: 'Tropical High School sports teams, MDD and co-curricular activities',
      },
    ];

    for (const p of programmeUpdates) {
      await connection.execute(
        `UPDATE academic_programmes SET image_url = ?, image_alt = ? WHERE slug = ?`,
        [p.imageUrl, p.imageAlt, p.slug]
      );
    }

    console.log('[update-images] 4/7 Updating facilities images...');
    const facilityUpdates = [
      {
        slug: 'classrooms',
        imageUrl: '/uploads/school/classroom-study.webp',
        imageAlt: 'Tropical High School classrooms and active learning spaces',
      },
      {
        slug: 'computer-laboratory',
        imageUrl: '/uploads/school/campus-1.webp',
        imageAlt: 'Equipped computer laboratory with desktop terminals and internet connectivity',
      },
      {
        slug: 'science-laboratory',
        imageUrl: '/uploads/school/science-practical-flame.webp',
        imageAlt: 'Science laboratory with reagents, glassware and practical examination apparatus',
      },
      {
        slug: 'library',
        imageUrl: '/uploads/school/classroom-revision.webp',
        imageAlt: 'School library and study space for research and revision',
      },
      {
        slug: 'day-and-boarding-sections',
        imageUrl: '/uploads/school/campus-walkway.webp',
        imageAlt: 'Spacious boarding and day school environment in Idudi',
      },
    ];

    for (const f of facilityUpdates) {
      await connection.execute(
        `UPDATE facilities SET image_url = ?, image_alt = ? WHERE slug = ?`,
        [f.imageUrl, f.imageAlt, f.slug]
      );
    }

    console.log('[update-images] 5/7 Updating sample events and news covers...');
    await connection.execute(`
      UPDATE events
      SET cover_image_url = CASE
        WHEN slug LIKE '%visitation%' THEN '/uploads/school/campus-walkway.webp'
        WHEN slug LIKE '%mdd%' OR slug LIKE '%drama%' OR slug LIKE '%festival%' THEN '/uploads/school/school-dinner.webp'
        WHEN slug LIKE '%dedication%' OR slug LIKE '%candidate%' THEN '/uploads/school/alevel-class-photo.webp'
        ELSE cover_image_url
      END
    `);

    await connection.execute(`
      UPDATE news_articles
      SET cover_image_url = CASE
        WHEN slug LIKE '%welcome%' THEN '/uploads/school/gate-assembly.webp'
        WHEN slug LIKE '%admission%' THEN '/uploads/school/olevel-students.webp'
        WHEN slug LIKE '%uvtab%' OR slug LIKE '%practical%' THEN '/uploads/school/campus-6.webp'
        ELSE cover_image_url
      END
    `);

    console.log('[update-images] 6/7 Ensuring gallery categories...');
    const categories = [
      ['School Life', 'school-life', 'General moments from school life at Tropical High School.', 1],
      ['Academics', 'academics', 'Teaching, learning and academic practical activity.', 2],
      ['Sports', 'sports', 'Sport, games and athletic competitions at Tropical High School.', 3],
      ['Events', 'events', 'School events, celebrations and community gatherings.', 4],
      ['Facilities', 'facilities', 'Spaces and infrastructure that support learning at the school.', 5],
    ];

    const categoryMap = {};
    for (const [name, slug, desc, pos] of categories) {
      await connection.execute(
        `INSERT INTO gallery_categories (name, slug, description, position)
         VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE name = VALUES(name), description = VALUES(description)`,
        [name, slug, desc, pos]
      );
      const [rows] = await connection.execute('SELECT id FROM gallery_categories WHERE slug = ?', [slug]);
      categoryMap[slug] = rows[0].id;
    }

    console.log('[update-images] 7/7 Populating school photographs into gallery...');
    const galleryItems = [
      // School Life
      ['Students at the In God We Trust Monument', 'students-in-god-we-trust', 'Students in school sweaters in front of the school motto monument and administration block.', 'school-life'],
      ['Students Outside Administration Block', 'students-admin-block', 'Smiling learners gathered outside the Administration Block in Idudi.', 'school-life'],
      ['Student Leaders at the Flagpole', 'student-leaders-flagpole', 'Student leaders posing together at the school flagpole monument.', 'school-life'],
      ['Students Outside the Staff Room', 'students-staff-room', 'Learners in official school sweaters outside the Staff Room.', 'school-life'],
      ['Students Walking Across Courtyard', 'students-courtyard-walk', 'Students walking together across the paved school courtyard.', 'school-life'],
      ['Students Interacting in Courtyard', 'students-courtyard-lineup', 'Learners engaging in discussion on the campus courtyard.', 'school-life'],
      ['Student Cohort at Flagpole', 'student-cohort-flagpole', 'A group of Tropical High School learners gathered at the flagpole.', 'school-life'],
      ['Students by the Flagpole Monument', 'student-girls-flagpole', 'Students smiling together at the school flagpole.', 'school-life'],
      ['School Assembly at Main Gate', 'gate-assembly', 'Students gathered at the main school gate in Idudi.', 'school-life'],
      ['Campus Walkway and Blocks', 'campus-walkway', 'Learners moving between classrooms and administration blocks.', 'school-life'],
      ['O-Level Girls Campus Walk', 'olevel-girls-walk', 'Lower secondary students walking in their green school skirts.', 'school-life'],
      ['Courtyard Gathering', 'olevel-girls-courtyard', 'Students enjoying break time in the central school courtyard.', 'school-life'],
      ['School Compound Moments', 'olevel-girls-campus', 'Students on campus grounds at Tropical High School.', 'school-life'],
      ['Student Friendship & Community', 'olevel-girls-group', 'Learners sharing a moment outside classes.', 'school-life'],
      ['Students Seated Outdoors', 'olevel-girls-seated', 'Students relaxing under the shade on the school compound.', 'school-life'],
      ['A-Level Students Gate Assembly', 'alevel-walk-gate', 'Upper secondary learners in navy blue uniforms at the school gate.', 'school-life'],
      ['Advanced Level Students Walk', 'alevel-walk-2', 'A-Level students walking together in navy blue skirts and trousers.', 'school-life'],
      ['Campus Life in Bugweri', 'alevel-walk-3', 'Daily life and movement across Tropical High School campus.', 'school-life'],
      ['Safeguarding and Wellbeing Club', 'safeguarding-club', 'Members of the student safeguarding and child protection initiative.', 'school-life'],

      // Academics (Green = O-Level, Navy Blue = A-Level, Science Labs, Classrooms)
      ['UACE 2025 UNEB Best Performers', 'uace-2025-best-performers', 'Tropical High School, Idudi UACE 2025 UNEB Best Performers across Sciences and Arts.', 'academics'],
      ['UCE 2025 UNEB Best Performers', 'uce-2025-best-performers', 'Tropical High School, Idudi UCE 2025 UNEB Best Performers.', 'academics'],
      ['O-Level Student Body (Green Uniforms)', 'olevel-students', 'Senior One to Senior Four students in their green sweaters and skirts/trousers.', 'academics'],
      ['O-Level Cohort Assembly', 'olevel-lineup', 'Lower secondary learners lined up for morning academic briefing.', 'academics'],
      ['A-Level Candidates Cohort (Navy Blue Uniforms)', 'alevel-class-photo', 'Senior Five and Senior Six students in their official navy blue uniforms.', 'academics'],
      ['A-Level Science & Arts Candidates', 'alevel-group-2', 'Upper secondary candidates ready for national examinations.', 'academics'],
      ['Advanced Level Student Cohort', 'alevel-group-4', 'Senior secondary students preparing for university pathways.', 'academics'],
      ['Chemistry Laboratory Practical', 'science-practical-1', 'Students conducting volumetric analysis and chemical titration in the laboratory.', 'academics'],
      ['Science Practical Experimentation', 'science-practical-2', 'Hands-on laboratory session under teacher supervision.', 'academics'],
      ['Apparatus Setup in Science Lab', 'science-practical-3', 'Learners measuring reagents with burettes and pipettes.', 'academics'],
      ['Chemistry Practical Observations', 'science-practical-4', 'Recording experimental observations during science practicals.', 'academics'],
      ['Titration Experiment in Action', 'science-practical-5', 'Students examining endpoint color changes in conical flasks.', 'academics'],
      ['Burner & Flame Chemistry Practical', 'science-practical-flame', 'Hands-on flame tests and heating experiments in the science laboratory.', 'academics'],
      ['Classroom Study and Note-Taking', 'classroom-study', 'Students engaged in active learning and textbook research.', 'academics'],
      ['Interactive Classroom Learning', 'classroom-smile', 'Engaged learners in a supportive, student-centred classroom.', 'academics'],
      ['Peer Discussion and Revision', 'classroom-revision', 'Students working through past papers and group questions.', 'academics'],
      ['Senior Secondary Lesson', 'classroom-group-1', 'Classroom instruction in progress across science and arts subjects.', 'academics'],

      // Sports
      ['Girls Sports Match on Campus Field', 'sports-netball-match', 'Students competing in a vibrant sports match on the Tropical High School grounds.', 'sports'],
      ['Girls Sports Team & Coaches', 'sports-girls-team', 'Tropical High School girls sports team in black and yellow match kits with staff coaches.', 'sports'],
      ['Tropical High School Football Team Lineup', 'sports-team-lineup', 'School football team in their official blue and white match kits.', 'sports'],
      ['Team Huddle & Match Preparation', 'sports-huddle', 'Players and coaches strategizing before an inter-school match.', 'sports'],
      ['Sports Squad on Campus Grounds', 'sports-team-seated', 'Football squad seated together in front of the school administration.', 'sports'],
      ['Match Day Squad', 'sports-squad', 'Co-curricular sports participants on the sports field.', 'sports'],
      ['Raising the Match Ball', 'sports-ball', 'Team captains and players celebrating sportsmanship with the match ball.', 'sports'],
      ['Championship Celebration', 'sports-celebration', 'Tropical High School players celebrating a hard-won victory.', 'sports'],

      // Events
      ['Annual School Leavers Banquet', 'school-dinner', 'Students, prefects and patrons celebrating at the annual school dinner.', 'events'],

      // Facilities
      ['Computer Laboratory & Internet Suite', 'campus-1', 'Equipped computer lab with desktop terminals and internet access.', 'facilities'],
      ['Fashion & Design Vocational Workshop', 'campus-6', 'Students training on sewing machines in the UVTAB vocational workshop.', 'facilities'],
      ['Campus Walkway & Blocks', 'campus-walkway', 'School buildings and spacious grounds in Idudi, Bugweri District.', 'facilities'],
      ['Science Practical Laboratory', 'science-practical-6', 'Dedicated science facility equipped for UNEB practical examinations.', 'facilities'],
    ];

    // Remove legacy generic gallery placeholders if present
    await connection.execute(`DELETE FROM gallery_images WHERE url IN ('/uploads/school/hero.webp')`);

    for (let i = 0; i < galleryItems.length; i++) {
      const [title, file, caption, catSlug] = galleryItems[i];
      const categoryId = categoryMap[catSlug] || categoryMap['school-life'];
      const url = `/uploads/school/${file}.webp`;

      const [existing] = await connection.execute(
        `SELECT id FROM gallery_images WHERE url = ? LIMIT 1`,
        [url]
      );

      if (existing.length === 0) {
        await connection.execute(
          `INSERT INTO gallery_images (category_id, title, alt_text, caption, url, width, height, position, is_published)
           VALUES (?, ?, ?, ?, ?, 1600, 1067, ?, 1)`,
          [categoryId, title, `${title} — Tropical High School, Idudi, Bugweri District`, caption, url, i + 1]
        );
      } else {
        await connection.execute(
          `UPDATE gallery_images
           SET category_id = ?, title = ?, alt_text = ?, caption = ?, position = ?
           WHERE id = ?`,
          [categoryId, title, `${title} — Tropical High School, Idudi, Bugweri District`, caption, i + 1, existing[0].id]
        );
      }
    }

    await connection.commit();
    console.log('[update-images] Successfully updated all images across the website!');
  } catch (err) {
    await connection.rollback();
    console.error('[update-images] Error:', err.message);
    throw err;
  } finally {
    connection.release();
  }
}

if (invokedDirectly) {
  updateImages()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}

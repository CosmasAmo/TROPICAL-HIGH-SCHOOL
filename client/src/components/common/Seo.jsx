import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import { useSettings } from '../../contexts/SettingsContext';
import { absoluteUrl } from '../../lib/utils';

export default function Seo({
  title,
  description,
  image,
  type = 'website',
  jsonLd = null,
  path,
  noIndex = false,
  publishedAt,
  modifiedAt,
}) {
  const { profile, seo } = useSettings();
  const location = useLocation();
  const siteName = profile?.name || 'Tropical High School';
  const fallbackTitle =
    seo?.title || 'Tropical High School Idudi | O & A Level Secondary School in Bugweri, Uganda';
  const fullTitle = title ? `${title} | ${siteName}` : fallbackTitle;
  const metaDescription =
    description ||
    seo?.description ||
    'Tropical High School, Idudi, is a mixed day and boarding secondary school in Bugweri District, Eastern Uganda, offering O-Level, A-Level and UVTAB vocational programmes.';
  const canonicalPath = path || location.pathname;
  const canonical = `${window.location.origin}${canonicalPath === '/' ? '/' : canonicalPath.replace(/\/$/, '')}`;
  const ogImage = absoluteUrl(image || seo?.og_image || '/uploads/school/gate-assembly.webp');

  const structuredData = jsonLd
    ? Array.isArray(jsonLd)
      ? jsonLd
      : [jsonLd]
    : [
        {
          '@context': 'https://schema.org',
          '@type': 'EducationalOrganization',
          name: siteName,
          alternateName: profile?.shortName || 'THS',
          description: metaDescription,
          url: window.location.origin,
          logo: absoluteUrl(profile?.logoUrl || '/school-badge.png'),
          image: ogImage,
          slogan: profile?.motto,
          foundingDate: profile?.foundedYear ? String(profile.foundedYear) : undefined,
          address: {
            '@type': 'PostalAddress',
            addressLocality: profile?.location || 'Idudi',
            addressRegion: profile?.district || 'Bugweri District',
            addressCountry: 'UG',
          },
        },
      ];

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={metaDescription} />
      {seo?.keywords ? <meta name="keywords" content={seo.keywords} /> : null}
      <link rel="canonical" href={canonical} />
      {noIndex ? <meta name="robots" content="noindex,nofollow" /> : <meta name="robots" content="index,follow" />}

      <meta property="og:type" content={type} />
      <meta property="og:site_name" content={siteName} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={metaDescription} />
      <meta property="og:url" content={canonical} />
      <meta property="og:image" content={ogImage} />
      {publishedAt ? <meta property="article:published_time" content={publishedAt} /> : null}
      {modifiedAt ? <meta property="article:modified_time" content={modifiedAt} /> : null}

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={metaDescription} />
      <meta name="twitter:image" content={ogImage} />

      {structuredData.map((item, index) => (
        <script key={index} type="application/ld+json">
          {JSON.stringify(item)}
        </script>
      ))}
    </Helmet>
  );
}

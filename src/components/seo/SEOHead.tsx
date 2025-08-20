import React from 'react';
import { Helmet } from 'react-helmet-async';
import StructuredData from './StructuredData';

interface SEOHeadProps {
  title?: string;
  description?: string;
  keywords?: string;
  canonical?: string;
  ogImage?: string;
  ogType?: string;
  locale?: string;
  pageType?: 'website' | 'service' | 'about' | 'contact';
  customSchema?: any;
}

const SEOHead: React.FC<SEOHeadProps> = ({
  title = 'HeartConnect - Professional Relationship Coaching & Therapy | PoojaBharat',
  description = 'Expert relationship coaching and couples therapy in Carlingford, Sydney. Free comprehensive assessment with palmistry, astrology & numerology insights. Transform your relationship today.',
  keywords = 'relationship coaching Sydney, couples therapy Carlingford, marriage counseling, relationship assessment, palmistry insights, astrology compatibility, numerology relationship, HeartConnect, PoojaBharat',
  canonical,
  ogImage = '/Couple3.webp',
  ogType = 'website',
  locale = 'en_AU',
  pageType = 'website',
  customSchema
}) => {
  const siteUrl = 'https://connect.poojabharat.com';
  const fullCanonical = canonical || siteUrl;
  const fullOgImage = ogImage.startsWith('http') ? ogImage : `${siteUrl}${ogImage}`;

  // Business information for structured data
  const businessInfo = {
    name: 'HeartConnect - PoojaBharat Relationship Coaching',
    description: 'Professional relationship coaching and couples therapy services combining modern psychology with ancient wisdom traditions including palmistry, astrology, and numerology.',
    url: siteUrl,
    telephone: '+61401771981',
    email: 'support@poojabharat.com',
    address: {
      streetAddress: 'Carlingford',
      addressLocality: 'Sydney',
      addressRegion: 'NSW',
      postalCode: '2118',
      addressCountry: 'AU'
    },
    geo: {
      latitude: '-33.7790',
      longitude: '151.0450'
    },
    serviceArea: [
      'Sydney NSW',
      'Carlingford NSW',
      'Parramatta NSW',
      'Epping NSW',
      'Ryde NSW',
      'North Shore Sydney',
      'Online Worldwide'
    ],
    services: [
      'Couples Therapy',
      'Relationship Coaching',
      'Marriage Counseling', 
      'Communication Coaching',
      'Conflict Resolution',
      'Intimacy Coaching',
      'Palmistry Analysis',
      'Vedic Astrology Consultation',
      'Numerology Insights',
      'Online Relationship Coaching',
      'Relationship Assessment'
    ],
    paymentAccepted: ['Cash', 'Credit Card', 'Bank Transfer', 'PayPal'],
    openingHours: [
      'Monday:09:00-17:00',
      'Tuesday:09:00-17:00', 
      'Wednesday:09:00-17:00',
      'Thursday:09:00-17:00',
      'Friday:09:00-17:00',
      'Saturday:10:00-16:00'
    ],
    priceRange: '$$',
    image: fullOgImage,
    logo: `${siteUrl}/PBlogoBlack.png`,
    socialMedia: {
      facebook: 'https://facebook.com/poojabharat',
      instagram: 'https://instagram.com/poojabharat',
      linkedin: 'https://linkedin.com/company/poojabharat'
    }
  };

  return (
    <>
      <Helmet>
        {/* Basic Meta Tags */}
        <title>{title}</title>
        <meta name="description" content={description} />
        <meta name="keywords" content={keywords} />
        <meta name="robots" content="index, follow" />
        <meta name="author" content="PoojaBharat HeartConnect" />
        <link rel="canonical" href={fullCanonical} />

        {/* Open Graph Meta Tags */}
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:type" content={ogType} />
        <meta property="og:url" content={fullCanonical} />
        <meta property="og:image" content={fullOgImage} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:site_name" content="HeartConnect - PoojaBharat" />
        <meta property="og:locale" content={locale} />

        {/* Twitter Card Meta Tags */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
        <meta name="twitter:image" content={fullOgImage} />

        {/* Local Business Meta Tags */}
        <meta name="geo.region" content="AU-NSW" />
        <meta name="geo.placename" content="Sydney" />
        <meta name="geo.position" content="-33.7790;151.0450" />
        <meta name="ICBM" content="-33.7790, 151.0450" />

        {/* Contact Information */}
        <meta name="contact:phone_number" content="+61401771981" />
        <meta name="contact:email" content="support@poojabharat.com" />
        <meta name="contact:address" content="Carlingford, Sydney NSW 2118, Australia" />

        {/* Service-specific tags */}
        <meta name="service:type" content="Relationship Coaching, Couples Therapy" />
        <meta name="service:area" content="Sydney, NSW, Australia, Online" />
        <meta name="service:language" content="English" />

        {/* Mobile and accessibility */}
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="format-detection" content="telephone=yes" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="HeartConnect" />

        {/* Favicon and app icons */}
        <link rel="icon" type="image/png" href="/PBlogoBlack.png" />
        <link rel="apple-touch-icon" href="/PBlogoBlack.png" />
      </Helmet>

      <StructuredData 
        businessInfo={businessInfo}
        pageType={pageType}
        customSchema={customSchema}
      />
    </>
  );
};

export default SEOHead;
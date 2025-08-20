import React from 'react';

interface BusinessInfo {
  name: string;
  description: string;
  url: string;
  telephone: string;
  email: string;
  address: {
    streetAddress: string;
    addressLocality: string;
    addressRegion: string;
    postalCode: string;
    addressCountry: string;
  };
  geo: {
    latitude: string;
    longitude: string;
  };
  serviceArea: string[];
  services: string[];
  paymentAccepted: string[];
  openingHours: string[];
  priceRange: string;
  image: string;
  logo: string;
  socialMedia: {
    facebook?: string;
    instagram?: string;
    linkedin?: string;
  };
}

interface StructuredDataProps {
  businessInfo: BusinessInfo;
  pageType?: 'website' | 'service' | 'about' | 'contact';
  customSchema?: any;
}

const StructuredData: React.FC<StructuredDataProps> = ({ 
  businessInfo, 
  pageType = 'website',
  customSchema 
}) => {
  const generateLocalBusinessSchema = () => {
    const baseSchema = {
      "@context": "https://schema.org",
      "@type": "LocalBusiness",
      "@id": `${businessInfo.url}#business`,
      "name": businessInfo.name,
      "description": businessInfo.description,
      "url": businessInfo.url,
      "telephone": businessInfo.telephone,
      "email": businessInfo.email,
      "image": [businessInfo.image, businessInfo.logo],
      "logo": businessInfo.logo,
      "priceRange": businessInfo.priceRange,
      "paymentAccepted": businessInfo.paymentAccepted,
      "address": {
        "@type": "PostalAddress",
        "streetAddress": businessInfo.address.streetAddress,
        "addressLocality": businessInfo.address.addressLocality,
        "addressRegion": businessInfo.address.addressRegion,
        "postalCode": businessInfo.address.postalCode,
        "addressCountry": businessInfo.address.addressCountry
      },
      "geo": {
        "@type": "GeoCoordinates",
        "latitude": businessInfo.geo.latitude,
        "longitude": businessInfo.geo.longitude
      },
      "areaServed": businessInfo.serviceArea.map(area => ({
        "@type": "Place",
        "name": area
      })),
      "hasOfferCatalog": {
        "@type": "OfferCatalog",
        "name": "Relationship Coaching Services",
        "itemListElement": businessInfo.services.map((service, index) => ({
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": service
          }
        }))
      },
      "openingHoursSpecification": businessInfo.openingHours.map(hours => ({
        "@type": "OpeningHoursSpecification",
        "dayOfWeek": hours.split(':')[0],
        "opens": hours.split(':')[1]?.split('-')[0],
        "closes": hours.split(':')[1]?.split('-')[1]
      })),
      "sameAs": Object.values(businessInfo.socialMedia).filter(Boolean)
    };

    // Add service-specific schema for therapy/counseling
    const serviceSchema = {
      "@context": "https://schema.org",
      "@type": "PsychologicalTreatment",
      "name": "Relationship Counseling and Coaching",
      "provider": {
        "@type": "LocalBusiness",
        "@id": `${businessInfo.url}#business`
      },
      "serviceType": "Couples Therapy and Relationship Coaching",
      "availableService": businessInfo.services.map(service => ({
        "@type": "TherapeuticProcedure",
        "name": service
      }))
    };

    return [baseSchema, serviceSchema];
  };

  const generateWebsiteSchema = () => {
    return {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "name": businessInfo.name,
      "description": businessInfo.description,
      "url": businessInfo.url,
      "potentialAction": {
        "@type": "SearchAction",
        "target": {
          "@type": "EntryPoint",
          "urlTemplate": `${businessInfo.url}/search?q={search_term_string}`
        },
        "query-input": "required name=search_term_string"
      },
      "about": {
        "@type": "LocalBusiness",
        "@id": `${businessInfo.url}#business`
      }
    };
  };

  const generateOrganizationSchema = () => {
    return {
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": `${businessInfo.url}#organization`,
      "name": businessInfo.name,
      "url": businessInfo.url,
      "logo": businessInfo.logo,
      "description": businessInfo.description,
      "contactPoint": {
        "@type": "ContactPoint",
        "telephone": businessInfo.telephone,
        "email": businessInfo.email,
        "contactType": "customer service",
        "availableLanguage": ["English"],
        "areaServed": businessInfo.serviceArea
      },
      "sameAs": Object.values(businessInfo.socialMedia).filter(Boolean)
    };
  };

  const generateBreadcrumbSchema = (breadcrumbs: { name: string; url: string }[]) => {
    return {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": breadcrumbs.map((crumb, index) => ({
        "@type": "ListItem",
        "position": index + 1,
        "name": crumb.name,
        "item": crumb.url
      }))
    };
  };

  const allSchemas = [
    ...generateLocalBusinessSchema(),
    generateWebsiteSchema(),
    generateOrganizationSchema(),
    ...(customSchema ? [customSchema] : [])
  ];

  return (
    <>
      {allSchemas.map((schema, index) => (
        <script
          key={index}
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(schema, null, 2)
          }}
        />
      ))}
    </>
  );
};

export default StructuredData;
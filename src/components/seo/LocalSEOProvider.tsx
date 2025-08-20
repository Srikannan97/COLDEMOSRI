import React, { createContext, useContext } from 'react';

// NAP (Name, Address, Phone) consistency data
export const businessNAP = {
  name: 'HeartConnect - PoojaBharat Relationship Coaching',
  shortName: 'HeartConnect',
  address: {
    full: 'Carlingford, Sydney NSW 2118, Australia',
    street: 'Carlingford',
    city: 'Sydney',
    state: 'NSW', 
    postcode: '2118',
    country: 'Australia',
    countryCode: 'AU'
  },
  phone: {
    display: '+61 401 771 981',
    tel: '+61401771981',
    international: '+61401771981'
  },
  email: {
    primary: 'support@poojabharat.com',
    info: 'info@poojabharat.com',
    coaches: {
      pooja: 'poojaset@gmail.com',
      bharat: 'bharat.consultant@gmail.com'
    }
  },
  website: {
    therapy: 'https://connect.poojabharat.com',
    marketing: 'https://support.poojabharat.com',
    main: 'https://poojabharat.com'
  },
  serviceAreas: [
    'Sydney NSW',
    'Carlingford NSW', 
    'Parramatta NSW',
    'Epping NSW',
    'Ryde NSW',
    'North Shore Sydney',
    'Inner West Sydney',
    'Eastern Suburbs Sydney',
    'Northern Beaches Sydney',
    'Online Worldwide'
  ],
  coordinates: {
    latitude: -33.7790,
    longitude: 151.0450
  },
  businessHours: {
    monday: '09:00-17:00',
    tuesday: '09:00-17:00',
    wednesday: '09:00-17:00', 
    thursday: '09:00-17:00',
    friday: '09:00-17:00',
    saturday: '10:00-16:00',
    sunday: 'Closed'
  },
  socialMedia: {
    facebook: 'https://facebook.com/poojabharat',
    instagram: 'https://instagram.com/poojabharat',
    linkedin: 'https://linkedin.com/company/poojabharat'
  }
};

interface LocalSEOContextType {
  businessNAP: typeof businessNAP;
  formatPhone: (format?: 'display' | 'tel' | 'international') => string;
  formatAddress: (format?: 'full' | 'short' | 'city' | 'schema') => string;
  getServiceAreas: () => string[];
  generateLocalKeywords: (service?: string) => string[];
}

const LocalSEOContext = createContext<LocalSEOContextType | undefined>(undefined);

export const useLocalSEO = () => {
  const context = useContext(LocalSEOContext);
  if (!context) {
    throw new Error('useLocalSEO must be used within LocalSEOProvider');
  }
  return context;
};

export const LocalSEOProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const formatPhone = (format: 'display' | 'tel' | 'international' = 'display'): string => {
    switch (format) {
      case 'tel':
        return businessNAP.phone.tel;
      case 'international':
        return businessNAP.phone.international;
      default:
        return businessNAP.phone.display;
    }
  };

  const formatAddress = (format: 'full' | 'short' | 'city' | 'schema' = 'full'): string => {
    switch (format) {
      case 'short':
        return `${businessNAP.address.city}, ${businessNAP.address.state}`;
      case 'city':
        return businessNAP.address.city;
      case 'schema':
        return `${businessNAP.address.street}, ${businessNAP.address.city}, ${businessNAP.address.state} ${businessNAP.address.postcode}, ${businessNAP.address.country}`;
      default:
        return businessNAP.address.full;
    }
  };

  const getServiceAreas = (): string[] => {
    return businessNAP.serviceAreas;
  };

  const generateLocalKeywords = (service?: string): string[] => {
    const baseKeywords = [
      'relationship coaching Sydney',
      'couples therapy Carlingford',
      'marriage counseling NSW',
      'relationship help Sydney',
      'couples counseling North Shore',
      'relationship therapist Parramatta',
      'marriage guidance Sydney'
    ];

    if (service) {
      const serviceKeywords = businessNAP.serviceAreas.map(area => 
        `${service.toLowerCase()} ${area.toLowerCase()}`
      );
      return [...baseKeywords, ...serviceKeywords];
    }

    return baseKeywords;
  };

  const value: LocalSEOContextType = {
    businessNAP,
    formatPhone,
    formatAddress,
    getServiceAreas,
    generateLocalKeywords
  };

  return (
    <LocalSEOContext.Provider value={value}>
      {children}
    </LocalSEOContext.Provider>
  );
};
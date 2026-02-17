import React from 'react';
import { MapPin, Phone, Clock, Users, Heart, CheckCircle } from 'lucide-react';
import { useLocalSEO } from './LocalSEOProvider';

interface LocationContentProps {
  showServiceAreas?: boolean;
  showBusinessHours?: boolean;
  showLocalTestimonials?: boolean;
  variant?: 'hero' | 'footer' | 'contact' | 'full';
}

const LocationContent: React.FC<LocationContentProps> = ({
  showServiceAreas = true,
  showBusinessHours = true,
  showLocalTestimonials = true,
  variant = 'full'
}) => {
  const { businessNAP, formatPhone, formatAddress, getServiceAreas } = useLocalSEO();

  const localTestimonials = [
    {
      name: 'Sarah & Michael',
      location: 'Carlingford, NSW',
      text: 'Finding HeartConnect right here in Carlingford was perfect. The combination of in-person and online sessions gave us exactly what we needed.',
      service: 'Couples Therapy'
    },
    {
      name: 'Jessica Chen',
      location: 'Parramatta, NSW',
      text: 'The spiritual insights combined with practical coaching helped us understand our compatibility on a deeper level.',
      service: 'Relationship Assessment'
    },
    {
      name: 'David & Emma', 
      location: 'North Shore, Sydney',
      text: 'Working with the team at PoojaBharat transformed our communication. The convenience of both online and in-person options was invaluable.',
      service: 'Communication Coaching'
    }
  ];

  if (variant === 'hero') {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-100 dark:border-gray-700">
        <div className="text-center mb-4">
          <MapPin className="h-8 w-8 text-teal-600 mx-auto mb-2" />
          <h3 className="font-semibold text-gray-900 dark:text-white">Local & Online Services</h3>
        </div>
        <div className="space-y-3 text-sm">
          <div className="flex items-center justify-center gap-2">
            <MapPin className="h-4 w-4 text-gray-500" />
            <span className="text-gray-700 dark:text-gray-300">{formatAddress('short')}</span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <Phone className="h-4 w-4 text-gray-500" />
            <a 
              href={`tel:${formatPhone('tel')}`}
              className="text-teal-600 hover:text-teal-700 transition-colors"
            >
              {formatPhone('display')}
            </a>
          </div>
          <div className="text-center">
            <span className="text-xs text-gray-500 dark:text-gray-400">
              Serving Greater Sydney • Online Worldwide
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'contact') {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">
          Visit Our Sydney Location
        </h2>
        
        <div className="grid md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <h3 className="font-semibold text-gray-900 dark:text-white">Office Location</h3>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-teal-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {businessNAP.name}
                  </p>
                  <p className="text-gray-600 dark:text-gray-400">
                    {formatAddress('full')}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-teal-600" />
                <a 
                  href={`tel:${formatPhone('tel')}`}
                  className="text-gray-700 dark:text-gray-300 hover:text-teal-600 transition-colors"
                >
                  {formatPhone('display')}
                </a>
              </div>
            </div>
          </div>

          {showBusinessHours && (
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <Clock className="h-5 w-5 text-teal-600" />
                Business Hours
              </h3>
              <div className="space-y-2 text-sm">
                {Object.entries(businessNAP.businessHours).map(([day, hours]) => (
                  <div key={day} className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400 capitalize">{day}</span>
                    <span className="text-gray-900 dark:text-white font-medium">{hours}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {showServiceAreas && (
          <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Service Areas</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
              {getServiceAreas().map((area, index) => (
                <div key={index} className="text-sm text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-700 px-3 py-1 rounded-full text-center">
                  {area}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <section className="py-16 bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
            Serving Sydney & Beyond
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
            Professional relationship coaching available both in-person in Carlingford, Sydney 
            and online worldwide. Expert guidance where and when you need it most.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Location Info */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
              Sydney Location & Contact
            </h3>
            
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <MapPin className="h-6 w-6 text-teal-600 mt-1 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white mb-1">
                    Office Address
                  </p>
                  <p className="text-gray-600 dark:text-gray-400">
                    {formatAddress('full')}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    Easy access from Parramatta, Epping, and North Shore areas
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <Phone className="h-6 w-6 text-teal-600" />
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white mb-1">
                    Phone
                  </p>
                  <a 
                    href={`tel:${formatPhone('tel')}`}
                    className="text-teal-600 hover:text-teal-700 transition-colors"
                  >
                    {formatPhone('display')}
                  </a>
                </div>
              </div>

              {showBusinessHours && (
                <div className="flex items-start gap-4">
                  <Clock className="h-6 w-6 text-teal-600 mt-1" />
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white mb-3">
                      Business Hours
                    </p>
                    <div className="space-y-1 text-sm">
                      {Object.entries(businessNAP.businessHours).map(([day, hours]) => (
                        <div key={day} className="flex justify-between">
                          <span className="text-gray-600 dark:text-gray-400 capitalize w-20">{day}</span>
                          <span className="text-gray-900 dark:text-white">{hours}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Service Areas */}
          {showServiceAreas && (
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
                Areas We Serve
              </h3>
              
              <div className="space-y-6">
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white mb-3">In-Person Services</h4>
                  <div className="grid grid-cols-2 gap-2">
                    {getServiceAreas().slice(0, 6).map((area, index) => (
                      <div key={index} className="flex items-center gap-2 text-sm">
                        <CheckCircle className="h-3 w-3 text-green-600" />
                        <span className="text-gray-700 dark:text-gray-300">{area}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-teal-50 dark:bg-teal-900/20 rounded-lg p-4 border border-teal-200 dark:border-teal-800">
                  <div className="flex items-center gap-2 mb-2">
                    <Users className="h-5 w-5 text-teal-600" />
                    <h4 className="font-medium text-teal-900 dark:text-teal-300">Online Services</h4>
                  </div>
                  <p className="text-sm text-gray-700 dark:text-teal-200 font-medium">
                    Available worldwide via secure video conferencing. All our services are available online
                    with the same quality and personalization as in-person sessions.
                  </p>
                </div>

                <div className="text-center">
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Can't find your area? <a href="#contact" className="text-teal-600 hover:text-teal-700">Contact us</a> - 
                    we may still be able to help online!
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Local Testimonials */}
        {showLocalTestimonials && (
          <div className="mt-16">
            <h3 className="text-2xl font-semibold text-gray-900 dark:text-white mb-8 text-center">
              What Our Sydney Clients Say
            </h3>
            <div className="grid md:grid-cols-3 gap-8">
              {localTestimonials.map((testimonial, index) => (
                <div key={index} className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                  <div className="flex items-center gap-1 mb-3">
                    {[...Array(5)].map((_, i) => (
                      <div key={i} className="w-4 h-4 bg-amber-400 rounded-full"></div>
                    ))}
                  </div>
                  <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed mb-4">
                    "{testimonial.text}"
                  </p>
                  <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                    <p className="font-medium text-gray-900 dark:text-white text-sm">
                      {testimonial.name}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {testimonial.location} • {testimonial.service}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Local SEO Content */}
        <div className="mt-16 bg-gradient-to-br from-teal-50 to-blue-50 dark:from-teal-900/20 dark:to-blue-900/20 rounded-2xl p-8 border border-teal-200 dark:border-teal-800">
          <div className="text-center mb-8">
            <h3 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              Sydney's Premier Relationship Coaching Center
            </h3>
            <p className="text-gray-700 dark:text-gray-300 max-w-3xl mx-auto">
              Located in the heart of Carlingford, we serve couples throughout Sydney's North Shore, 
              Parramatta region, and Inner West. Our unique approach combines evidence-based therapy 
              with traditional wisdom practices, offering both in-person and online sessions to meet 
              your needs.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center">
              <Heart className="h-12 w-12 text-rose-600 mx-auto mb-3" />
              <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Local Expertise</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Deep understanding of Sydney relationship dynamics and cultural diversity
              </p>
            </div>
            <div className="text-center">
              <Users className="h-12 w-12 text-blue-600 mx-auto mb-3" />
              <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Convenient Access</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Easy to reach from anywhere in Sydney, plus online options for flexibility
              </p>
            </div>
            <div className="text-center">
              <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-3" />
              <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Proven Results</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Hundreds of Sydney couples transformed through our integrated approach
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default LocationContent;
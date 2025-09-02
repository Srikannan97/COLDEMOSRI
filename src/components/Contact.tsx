import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, CheckCircle, Loader } from 'lucide-react';
import { sendContactEmail, type ContactFormData } from '../lib/email';
import { useLocalSEO } from './seo/LocalSEOProvider';

const Contact = () => {
  const { businessNAP, formatPhone, formatAddress } = useLocalSEO();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.email || !formData.message) {
      setSubmitStatus('error');
      setStatusMessage('Please fill in all required fields.');
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus('idle');
    setStatusMessage('');

    try {
      const emailData: ContactFormData = {
        name: formData.name,
        email: formData.email,
        subject: formData.subject || 'General Inquiry',
        message: formData.message,
        type: formData.subject || 'general'
      };

      const result = await sendContactEmail(emailData);

      if (result.success) {
        setSubmitStatus('success');
        setStatusMessage('Thank you! Your message has been sent successfully. We\'ll get back to you within 24 hours.');
        setFormData({ name: '', email: '', subject: '', message: '' });
      } else {
        setSubmitStatus('error');
        setStatusMessage(result.error || 'Failed to send message. Please try again or contact us directly.');
      }
    } catch (error) {
      setSubmitStatus('error');
      setStatusMessage('An unexpected error occurred. Please try again later.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <section id="contact" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Questions About Your FREE Assessment?
          </h2>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Our team is here to support you every step of the way. Get answers about the assessment process, 
            spiritual insights, or how our expert coaches can help you build stronger relationships.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-16">
          {/* Contact Information */}
          <div className="space-y-8">
            <div>
              <h3 className="text-2xl font-semibold text-gray-900 mb-6">Get in Touch</h3>
              <p className="text-gray-600 leading-relaxed mb-8">
                We're here to support you on your relationship journey. Whether you have questions 
                about our services or want to schedule a consultation, we'd love to hear from you.
              </p>
            </div>

            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-baltic-100 rounded-xl flex items-center justify-center">
                  <Mail className="h-6 w-6 text-baltic-600" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900">Email</p>
                  <a 
                    href={`mailto:${businessNAP.email.primary}`}
                    className="text-teal-600 hover:text-teal-700 transition-colors"
                  >
                    {businessNAP.email.primary}
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-baltic-100 rounded-xl flex items-center justify-center">
                  <Phone className="h-6 w-6 text-baltic-600" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900">Phone</p>
                  <a 
                    href={`tel:${formatPhone('tel')}`}
                    className="text-teal-600 hover:text-teal-700 transition-colors"
                  >
                    {formatPhone('display')}
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-baltic-100 rounded-xl flex items-center justify-center">
                  <MapPin className="h-6 w-6 text-baltic-600" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900">Office</p>
                  <p className="text-gray-600">{formatAddress('short')} & Online</p>
                </div>
              </div>
            </div>

            <div className="bg-baltic-50 rounded-xl p-6 border border-baltic-200">
              <h4 className="font-semibold text-gray-900 mb-2">FREE Assessment + 15-Minute Consultation</h4>
              <p className="text-gray-600 text-sm">
                Take the free assessment, then schedule a complimentary consultation to discuss your results 
                and personalised recommendations with our expert coaches.
              </p>
            </div>
          </div>

          {/* Contact Form */}
          <div className="bg-gray-50 rounded-2xl p-8">
            {/* Status Messages */}
            {submitStatus === 'success' && (
              <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  <p className="text-green-700 dark:text-green-400 font-medium">Message Sent!</p>
                </div>
                <p className="text-green-600 dark:text-green-300 text-sm mt-1">{statusMessage}</p>
              </div>
            )}
            
            {submitStatus === 'error' && (
              <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                <p className="text-red-700 dark:text-red-400 text-sm">{statusMessage}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                    Name *
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors duration-200 text-gray-900"
                    placeholder="Your full name"
                  />
                </div>
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                    Email *
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors duration-200 text-gray-900"
                    placeholder="your@email.com"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-2">
                  Subject
                </label>
                <select
                  id="subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-baltic-500 focus:border-baltic-500 transition-colors duration-200 text-gray-900"
                >
                  <option value="">Select a topic</option>
                  <option value="assessment">Questions About Assessment</option>
                  <option value="spiritual">Spiritual Insights Information</option>
                  <option value="coaching">Professional Coaching Services</option>
                  <option value="privacy">Privacy and Security</option>
                  <option value="consultation">Schedule Free Consultation</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-2">
                  Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={5}
                  value={formData.message}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-baltic-500 focus:border-baltic-500 transition-colors duration-200 resize-none"
                  placeholder="Ask us about the assessment, spiritual insights, or how our coaches can help..."
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-baltic-600 hover:bg-baltic-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white px-6 py-3 rounded-lg transition-colors duration-200 font-semibold flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader className="h-4 w-4 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    Send Message
                    <Send className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Heart, 
  Users, 
  User,
  ArrowRight
} from 'lucide-react';
import { Button } from '../ui/button';

export const LandingSelector: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-baltic-50 via-white to-coral-50 flex items-center justify-center p-4">
      <div className="max-w-5xl w-full">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Welcome to HeartConnect
          </h1>
          <p className="text-xl text-gray-600">
            Choose your journey to better relationships
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Individuals Card */}
          <Link 
            to="/landing/individual" 
            className="block"
            onClick={() => {
              sessionStorage.setItem('landingSource', 'individual');
              sessionStorage.setItem('journeyIntent', 'individual');
            }}
          >
            <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-200 h-full border-2 border-transparent hover:border-sky-600 transform hover:-translate-y-1">
              <div className="w-16 h-16 bg-sky-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <User className="w-8 h-8 text-sky-600" />
              </div>
              <h2 className="text-2xl font-semibold text-center mb-4">
                For Individuals
              </h2>
              <p className="text-gray-600 text-center mb-6">
                Discover yourself through personality analysis, emotional insights, and spiritual wisdom
              </p>
              <ul className="space-y-2 text-sm text-gray-600 mb-6">
                <li className="flex items-center">
                  <ArrowRight className="w-4 h-4 text-sky-600 mr-2" />
                  <span>Personal growth insights</span>
                </li>
                <li className="flex items-center">
                  <ArrowRight className="w-4 h-4 text-sky-600 mr-2" />
                  <span>Relationship readiness</span>
                </li>
                <li className="flex items-center">
                  <ArrowRight className="w-4 h-4 text-sky-600 mr-2" />
                  <span>Self-awareness tools</span>
                </li>
              </ul>
              <button className="w-full bg-sky-600 hover:bg-sky-700 text-white px-6 py-3 rounded-lg transition-all duration-200 font-semibold flex items-center justify-center gap-2">
                Explore Self-Discovery
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </Link>

          {/* Matchmaking Card */}
          <Link 
            to="/landing/matchmaking" 
            className="block"
            onClick={() => {
              sessionStorage.setItem('landingSource', 'matchmaking');
              sessionStorage.setItem('journeyIntent', 'matchmaking');
            }}
          >
            <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-200 h-full border-2 border-transparent hover:border-coral-500 transform hover:-translate-y-1">
              <div className="w-16 h-16 bg-coral-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Heart className="w-8 h-8 text-coral-500" />
              </div>
              <h2 className="text-2xl font-semibold text-center mb-4">
                Find Your Match
              </h2>
              <p className="text-gray-600 text-center mb-6">
                Research-based matchmaking using deep compatibility across 76 dimensions
              </p>
              <ul className="space-y-2 text-sm text-gray-600 mb-6">
                <li className="flex items-center">
                  <ArrowRight className="w-4 h-4 text-coral-500 mr-2" />
                  <span>Deep compatibility matching</span>
                </li>
                <li className="flex items-center">
                  <ArrowRight className="w-4 h-4 text-coral-500 mr-2" />
                  <span>Values-based connections</span>
                </li>
                <li className="flex items-center">
                  <ArrowRight className="w-4 h-4 text-coral-500 mr-2" />
                  <span>Serious relationships only</span>
                </li>
              </ul>
              <button className="w-full bg-coral-500 hover:bg-coral-600 text-white px-6 py-3 rounded-lg transition-all duration-200 font-semibold flex items-center justify-center gap-2">
                Find Your Soulmate
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </Link>

          {/* Couples Card */}
          <Link 
            to="/landing/couples" 
            className="block"
            onClick={() => {
              sessionStorage.setItem('landingSource', 'couples');
              sessionStorage.setItem('journeyIntent', 'couples');
            }}
          >
            <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-200 h-full border-2 border-transparent hover:border-baltic-600 transform hover:-translate-y-1">
              <div className="w-16 h-16 bg-baltic-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Users className="w-8 h-8 text-baltic-600" />
              </div>
              <h2 className="text-2xl font-semibold text-center mb-4">
                For Couples
              </h2>
              <p className="text-gray-600 text-center mb-6">
                Strengthen your relationship with research-based coaching and professional guidance
              </p>
              <ul className="space-y-2 text-sm text-gray-600 mb-6">
                <li className="flex items-center">
                  <ArrowRight className="w-4 h-4 text-baltic-600 mr-2" />
                  <span>Relationship assessment</span>
                </li>
                <li className="flex items-center">
                  <ArrowRight className="w-4 h-4 text-baltic-600 mr-2" />
                  <span>Research-based relationship coach</span>
                </li>
                <li className="flex items-center">
                  <ArrowRight className="w-4 h-4 text-baltic-600 mr-2" />
                  <span>Conflict resolution</span>
                </li>
              </ul>
              <button className="w-full bg-baltic-600 hover:bg-baltic-700 text-white px-6 py-3 rounded-lg transition-all duration-200 font-semibold flex items-center justify-center gap-2">
                Strengthen Your Bond
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </Link>
        </div>

        <div className="text-center mt-12">
          <p className="text-gray-600 mb-4">
            Not sure which option is right for you?
          </p>
          <Link to="/" className="text-baltic-600 hover:text-baltic-700 font-medium">
            View our main site →
          </Link>
        </div>
      </div>
    </div>
  );
};
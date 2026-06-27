import { Heart, Sparkles, TrendingUp, Users, ArrowRight } from 'lucide-react';
import { Button } from '../components/ui/Button';

interface LandingProps {
  onGetStarted: () => void;
}

export function Landing({ onGetStarted }: LandingProps) {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-cream-100 via-white to-primary-50 pt-16 pb-24">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-20 -right-20 w-96 h-96 bg-primary-100 rounded-full opacity-40 blur-3xl" />
          <div className="absolute -bottom-10 -left-20 w-80 h-80 bg-gold-100 rounded-full opacity-50 blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-teal-50 rounded-full opacity-30 blur-3xl" />
        </div>

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-primary-50 text-primary-700 px-4 py-2 rounded-full text-sm font-medium mb-8 border border-primary-100">
              <Sparkles className="w-4 h-4" />
              Science-backed compatibility matching
            </div>

            <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold text-gray-900 leading-tight mb-6">
              Find your{' '}
              <span className="text-primary-600 italic">true</span>
              <br />
              compatibility
            </h1>

            <p className="text-lg sm:text-xl text-gray-600 leading-relaxed mb-10 max-w-2xl mx-auto">
              Discover how well you connect with others across six core dimensions — from love
              languages to core values — and get personalised tips to make relationships thrive.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button size="lg" onClick={onGetStarted} className="gap-2 w-full sm:w-auto">
                Start for free
                <ArrowRight className="w-4 h-4" />
              </Button>
              <p className="text-sm text-gray-500">No credit card required</p>
            </div>

            <div className="flex items-center justify-center gap-6 mt-12 text-sm text-gray-500">
              {['5-min setup', '6 compatibility dimensions', 'Personalised tips'].map((t) => (
                <div key={t} className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 bg-primary-400 rounded-full" />
                  {t}
                </div>
              ))}
            </div>
          </div>

          {/* Hero visual */}
          <div className="mt-16 relative max-w-2xl mx-auto">
            <div className="bg-white rounded-3xl shadow-xl border border-cream-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center text-lg font-display font-bold text-primary-700">A</div>
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">Alex & Jordan</p>
                    <p className="text-xs text-gray-400">Compatibility Report</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-display font-bold text-teal-500">84%</p>
                  <p className="text-xs text-gray-400">Strong Match</p>
                </div>
              </div>
              <div className="space-y-3">
                {[
                  { label: 'Relationship Goals', score: 92 },
                  { label: 'Love Language', score: 78 },
                  { label: 'Core Values', score: 85 },
                  { label: 'Communication Style', score: 72 },
                ].map(({ label, score }) => (
                  <div key={label}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-gray-600">{label}</span>
                      <span className="font-semibold text-gray-800">{score}%</span>
                    </div>
                    <div className="h-2 bg-cream-200 rounded-full">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${score}%`,
                          backgroundColor: score >= 75 ? '#2A9D8F' : '#D4A017',
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-5 p-3 bg-teal-50 rounded-xl border border-teal-100">
                <p className="text-xs text-teal-700 font-medium">
                  Tip: You share deeply aligned values — build on this by exploring new experiences together.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <h2 className="font-display text-4xl font-bold text-gray-900 mb-4">
              Three pillars of connection
            </h2>
            <p className="text-gray-600 text-lg max-w-xl mx-auto">
              Heart Connect gives you a complete picture of your relationship potential.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: <Users className="w-6 h-6" />,
                color: 'bg-primary-50 text-primary-600',
                title: 'Discover',
                description:
                  'Build your personality profile across six dimensions: love language, values, goals, communication style, lifestyle, and interests.',
              },
              {
                icon: <Sparkles className="w-6 h-6" />,
                color: 'bg-teal-50 text-teal-600',
                title: 'Analyse',
                description:
                  'Get a rich compatibility breakdown with every person you meet. Understand your strengths as a pair and the areas worth nurturing.',
              },
              {
                icon: <TrendingUp className="w-6 h-6" />,
                color: 'bg-gold-50 text-gold-600',
                title: 'Grow',
                description:
                  'Receive personalised, actionable tips tailored to your specific compatibility gaps — so every relationship can flourish.',
              },
            ].map(({ icon, color, title, description }) => (
              <div
                key={title}
                className="p-8 rounded-2xl border border-cream-200 bg-cream-50 hover:shadow-md hover:-translate-y-1 transition-all duration-300"
              >
                <div className={`w-12 h-12 ${color} rounded-2xl flex items-center justify-center mb-5`}>
                  {icon}
                </div>
                <h3 className="font-display text-xl font-semibold text-gray-900 mb-3">{title}</h3>
                <p className="text-gray-600 leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 bg-cream-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <h2 className="font-display text-4xl font-bold text-gray-900 mb-4">
              How it works
            </h2>
          </div>
          <div className="grid sm:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {[
              {
                step: '01',
                title: 'Build your profile',
                desc: 'Answer our 5-step personality quiz. Takes just 5 minutes and covers what matters most in a relationship.',
              },
              {
                step: '02',
                title: 'Discover others',
                desc: 'Browse profiles with live compatibility scores. See your overall match percentage instantly.',
              },
              {
                step: '03',
                title: 'Understand & grow',
                desc: 'Dive into detailed breakdowns. Read your personalised tips and build stronger connections.',
              },
            ].map(({ step, title, desc }) => (
              <div key={step} className="text-center">
                <div className="w-14 h-14 bg-primary-600 text-white rounded-2xl flex items-center justify-center font-display font-bold text-lg mx-auto mb-5">
                  {step}
                </div>
                <h3 className="font-display text-lg font-semibold text-gray-900 mb-2">{title}</h3>
                <p className="text-gray-600 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Dimensions */}
      <section className="py-24 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="font-display text-4xl font-bold text-gray-900 mb-5">
                Six dimensions of compatibility
              </h2>
              <p className="text-gray-600 text-lg leading-relaxed mb-8">
                Compatibility isn't just about shared interests. Our algorithm weighs six
                scientifically-grounded dimensions to give you the full picture.
              </p>
              <div className="space-y-3">
                {[
                  { label: 'Relationship Goals', weight: '25%', color: 'bg-primary-400' },
                  { label: 'Love Language', weight: '20%', color: 'bg-primary-300' },
                  { label: 'Core Values', weight: '20%', color: 'bg-teal-400' },
                  { label: 'Communication Style', weight: '15%', color: 'bg-teal-300' },
                  { label: 'Personality Type', weight: '10%', color: 'bg-gold-400' },
                  { label: 'Shared Interests', weight: '10%', color: 'bg-gold-300' },
                ].map(({ label, weight, color }) => (
                  <div key={label} className="flex items-center gap-3">
                    <div className={`w-2.5 h-2.5 rounded-full ${color}`} />
                    <span className="text-gray-700 flex-1 text-sm">{label}</span>
                    <span className="text-xs font-semibold text-gray-400 bg-gray-50 px-2 py-0.5 rounded-full">
                      {weight}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { score: 92, label: 'Exceptional', color: 'text-teal-500' },
                { score: 75, label: 'Strong', color: 'text-teal-400' },
                { score: 60, label: 'Growing', color: 'text-gold-500' },
                { score: 45, label: 'Opportunity', color: 'text-primary-500' },
              ].map(({ score, label, color }) => (
                <div
                  key={label}
                  className="bg-cream-50 rounded-2xl p-6 text-center border border-cream-200"
                >
                  <p className={`font-display text-3xl font-bold ${color}`}>{score}%</p>
                  <p className="text-gray-500 text-sm mt-1">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 bg-gradient-to-br from-primary-600 to-primary-700">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Heart className="w-8 h-8 text-white fill-white" />
          </div>
          <h2 className="font-display text-4xl font-bold text-white mb-5">
            Ready to find your compatibility?
          </h2>
          <p className="text-primary-100 text-lg mb-8">
            Join Heart Connect today and start your personalised compatibility journey.
          </p>
          <Button
            size="lg"
            onClick={onGetStarted}
            className="bg-white text-primary-700 hover:bg-cream-100 focus:ring-white gap-2"
          >
            Get started free
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 bg-gray-900 text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Heart className="w-4 h-4 text-primary-400 fill-primary-400" />
          <span className="font-display text-white font-semibold">Heart Connect</span>
        </div>
        <p className="text-gray-500 text-sm">Built with care for meaningful connections.</p>
      </footer>
    </div>
  );
}

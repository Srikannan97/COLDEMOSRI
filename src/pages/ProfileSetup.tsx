import { useState } from 'react';
import { ChevronRight, ChevronLeft, Check } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Button } from '../components/ui/Button';
import type { Profile } from '../types';

interface ProfileSetupProps {
  userId: string;
  onComplete: (profile: Profile) => void;
}

const STEPS = [
  { label: 'Your Story', description: 'The basics about you' },
  { label: 'Personality', description: 'How you show up in relationships' },
  { label: 'Values & Goals', description: 'What matters most to you' },
  { label: 'Lifestyle', description: 'How you live day-to-day' },
  { label: 'Your World', description: 'Interests and your story' },
];

const LOVE_LANGUAGES = [
  { value: 'words', label: 'Words of Affirmation', desc: 'Verbal expressions of love & appreciation' },
  { value: 'acts', label: 'Acts of Service', desc: 'Showing love through helpful actions' },
  { value: 'gifts', label: 'Receiving Gifts', desc: 'Tangible symbols of love & thoughtfulness' },
  { value: 'time', label: 'Quality Time', desc: 'Focused, undivided attention together' },
  { value: 'touch', label: 'Physical Touch', desc: 'Physical expressions of warmth & closeness' },
];

const COMM_STYLES = [
  { value: 'direct', label: 'Direct', desc: 'Clear, concise, to the point' },
  { value: 'assertive', label: 'Assertive', desc: 'Confident but open to others' },
  { value: 'thoughtful', label: 'Thoughtful', desc: 'Deliberate, considers before speaking' },
  { value: 'passive', label: 'Passive', desc: 'Gentle, tends to listen over speaking' },
];

const PERSONALITY_TYPES = [
  { value: 'introvert', label: 'Introvert', desc: 'Recharge through solitude and quiet time' },
  { value: 'extrovert', label: 'Extrovert', desc: 'Energised by social interactions' },
  { value: 'ambivert', label: 'Ambivert', desc: 'Comfortable in both settings' },
];

const CORE_VALUES = [
  'Family', 'Career', 'Growth', 'Adventure', 'Stability',
  'Faith', 'Creativity', 'Service', 'Freedom', 'Health',
  'Integrity', 'Learning',
];

const RELATIONSHIP_GOALS = [
  { value: 'casual', label: 'Casual', desc: 'Enjoying the moment without pressure' },
  { value: 'dating', label: 'Dating', desc: 'Getting to know people seriously' },
  { value: 'serious', label: 'Serious Relationship', desc: 'Looking for a committed partner' },
  { value: 'marriage', label: 'Marriage-minded', desc: 'Ready to build a life together' },
];

const LIFESTYLE_TAGS = [
  'Morning Person', 'Night Owl', 'Homebody', 'Social Butterfly',
  'Fitness Lover', 'Foodie', 'Traveler', 'Artist', 'Reader',
  'Gamer', 'Outdoor Enthusiast', 'Music Lover', 'Entrepreneur', 'Spiritual',
];

const INTERESTS = [
  'Photography', 'Cooking', 'Hiking', 'Gaming', 'Music',
  'Reading', 'Art', 'Yoga', 'Sports', 'Dancing',
  'Films', 'Fashion', 'Tech', 'Travel', 'Coffee',
  'Wine & Dining', 'Pets', 'Volunteering', 'Gardening', 'Cycling',
];

const GENDERS = ['Man', 'Woman', 'Non-binary', 'Prefer not to say'];
const LOOKING_FOR_OPTIONS = ['Men', 'Women', 'Everyone', 'Non-binary people'];

interface FormState {
  display_name: string;
  age: string;
  gender: string;
  looking_for: string[];
  personality_type: string;
  love_language: string;
  communication_style: string;
  core_values: string[];
  relationship_goal: string;
  lifestyle_tags: string[];
  interests: string[];
  bio: string;
}

export function ProfileSetup({ userId, onComplete }: ProfileSetupProps) {
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState<FormState>({
    display_name: '',
    age: '',
    gender: '',
    looking_for: [],
    personality_type: '',
    love_language: '',
    communication_style: '',
    core_values: [],
    relationship_goal: '',
    lifestyle_tags: [],
    interests: [],
    bio: '',
  });

  function toggleArray(field: keyof FormState, value: string) {
    setForm((prev) => {
      const arr = prev[field] as string[];
      return {
        ...prev,
        [field]: arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value],
      };
    });
  }

  function canAdvance(): boolean {
    if (step === 0) return !!form.display_name.trim() && !!form.gender;
    if (step === 1) return !!form.personality_type && !!form.love_language && !!form.communication_style;
    if (step === 2) return form.core_values.length > 0 && !!form.relationship_goal;
    if (step === 3) return form.lifestyle_tags.length > 0;
    return true;
  }

  async function handleFinish() {
    setSaving(true);
    setError('');
    try {
      const profileData = {
        id: userId,
        display_name: form.display_name.trim(),
        bio: form.bio.trim(),
        age: form.age ? parseInt(form.age) : null,
        gender: form.gender,
        looking_for: form.looking_for,
        avatar_seed: form.display_name.trim() + userId.slice(0, 8),
        love_language: form.love_language,
        communication_style: form.communication_style,
        personality_type: form.personality_type,
        lifestyle_tags: form.lifestyle_tags,
        core_values: form.core_values,
        relationship_goal: form.relationship_goal,
        interests: form.interests,
        is_complete: true,
      };
      const { data, error: err } = await supabase
        .from('profiles')
        .upsert(profileData)
        .select()
        .single();
      if (err) throw err;
      onComplete(data as Profile);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save profile');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-cream-100 flex flex-col">
      {/* Progress header */}
      <div className="bg-white border-b border-cream-200 px-4 py-4">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm text-gray-500">Step {step + 1} of {STEPS.length}</p>
            <p className="text-sm font-medium text-gray-700">{STEPS[step].description}</p>
          </div>
          <div className="flex gap-1.5">
            {STEPS.map((_, i) => (
              <div
                key={i}
                className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                  i <= step ? 'bg-primary-500' : 'bg-cream-200'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col max-w-2xl mx-auto w-full px-4 py-10">
        <h1 className="font-display text-3xl font-bold text-gray-900 mb-1">
          {STEPS[step].label}
        </h1>
        <p className="text-gray-500 mb-8">{STEPS[step].description}</p>

        {/* Step content */}
        <div className="flex-1">
          {step === 0 && (
            <Step0 form={form} setForm={setForm} toggleArray={toggleArray} />
          )}
          {step === 1 && (
            <Step1 form={form} setForm={setForm} />
          )}
          {step === 2 && (
            <Step2 form={form} setForm={setForm} toggleArray={toggleArray} />
          )}
          {step === 3 && (
            <Step3 form={form} toggleArray={toggleArray} />
          )}
          {step === 4 && (
            <Step4 form={form} setForm={setForm} toggleArray={toggleArray} />
          )}
        </div>

        {error && (
          <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg mb-4">{error}</p>
        )}

        <div className="flex items-center gap-3 mt-8">
          {step > 0 && (
            <Button variant="secondary" onClick={() => setStep((s) => s - 1)}>
              <ChevronLeft className="w-4 h-4" />
              Back
            </Button>
          )}
          <div className="flex-1" />
          {step < STEPS.length - 1 ? (
            <Button onClick={() => setStep((s) => s + 1)} disabled={!canAdvance()}>
              Next
              <ChevronRight className="w-4 h-4" />
            </Button>
          ) : (
            <Button onClick={handleFinish} loading={saving}>
              <Check className="w-4 h-4" />
              Complete Profile
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── Step components ────────────────────────────────────────────────────── */

function Step0({
  form,
  setForm,
  toggleArray,
}: {
  form: FormState;
  setForm: React.Dispatch<React.SetStateAction<FormState>>;
  toggleArray: (field: keyof FormState, value: string) => void;
}) {
  return (
    <div className="space-y-6">
      <Field label="Your name *">
        <input
          type="text"
          value={form.display_name}
          onChange={(e) => setForm((p) => ({ ...p, display_name: e.target.value }))}
          placeholder="What should people call you?"
          className={inputCls}
        />
      </Field>
      <Field label="Your age">
        <input
          type="number"
          value={form.age}
          onChange={(e) => setForm((p) => ({ ...p, age: e.target.value }))}
          placeholder="Optional"
          min={18}
          max={100}
          className={inputCls}
        />
      </Field>
      <Field label="Your gender *">
        <div className="grid grid-cols-2 gap-2">
          {GENDERS.map((g) => (
            <SelectChip
              key={g}
              label={g}
              selected={form.gender === g}
              onClick={() => setForm((p) => ({ ...p, gender: g }))}
            />
          ))}
        </div>
      </Field>
      <Field label="Looking for">
        <div className="grid grid-cols-2 gap-2">
          {LOOKING_FOR_OPTIONS.map((o) => (
            <SelectChip
              key={o}
              label={o}
              selected={form.looking_for.includes(o)}
              onClick={() => toggleArray('looking_for', o)}
            />
          ))}
        </div>
      </Field>
    </div>
  );
}

function Step1({
  form,
  setForm,
}: {
  form: FormState;
  setForm: React.Dispatch<React.SetStateAction<FormState>>;
}) {
  return (
    <div className="space-y-8">
      <Field label="Personality type *">
        <div className="space-y-2">
          {PERSONALITY_TYPES.map((pt) => (
            <RadioCard
              key={pt.value}
              selected={form.personality_type === pt.value}
              label={pt.label}
              desc={pt.desc}
              onClick={() => setForm((p) => ({ ...p, personality_type: pt.value }))}
            />
          ))}
        </div>
      </Field>
      <Field label="Primary love language *">
        <div className="space-y-2">
          {LOVE_LANGUAGES.map((ll) => (
            <RadioCard
              key={ll.value}
              selected={form.love_language === ll.value}
              label={ll.label}
              desc={ll.desc}
              onClick={() => setForm((p) => ({ ...p, love_language: ll.value }))}
            />
          ))}
        </div>
      </Field>
      <Field label="Communication style *">
        <div className="grid grid-cols-2 gap-2">
          {COMM_STYLES.map((cs) => (
            <RadioCard
              key={cs.value}
              selected={form.communication_style === cs.value}
              label={cs.label}
              desc={cs.desc}
              onClick={() => setForm((p) => ({ ...p, communication_style: cs.value }))}
            />
          ))}
        </div>
      </Field>
    </div>
  );
}

function Step2({
  form,
  setForm,
  toggleArray,
}: {
  form: FormState;
  setForm: React.Dispatch<React.SetStateAction<FormState>>;
  toggleArray: (field: keyof FormState, value: string) => void;
}) {
  return (
    <div className="space-y-8">
      <Field label="Core values * (pick up to 6)">
        <div className="flex flex-wrap gap-2">
          {CORE_VALUES.map((v) => (
            <SelectChip
              key={v}
              label={v}
              selected={form.core_values.includes(v)}
              onClick={() => {
                if (!form.core_values.includes(v) && form.core_values.length >= 6) return;
                toggleArray('core_values', v);
              }}
              disabled={!form.core_values.includes(v) && form.core_values.length >= 6}
            />
          ))}
        </div>
      </Field>
      <Field label="Relationship goal *">
        <div className="space-y-2">
          {RELATIONSHIP_GOALS.map((rg) => (
            <RadioCard
              key={rg.value}
              selected={form.relationship_goal === rg.value}
              label={rg.label}
              desc={rg.desc}
              onClick={() => setForm((p) => ({ ...p, relationship_goal: rg.value }))}
            />
          ))}
        </div>
      </Field>
    </div>
  );
}

function Step3({
  form,
  toggleArray,
}: {
  form: FormState;
  toggleArray: (field: keyof FormState, value: string) => void;
}) {
  return (
    <Field label="Your lifestyle * (pick 3 or more)">
      <div className="flex flex-wrap gap-2">
        {LIFESTYLE_TAGS.map((tag) => (
          <SelectChip
            key={tag}
            label={tag}
            selected={form.lifestyle_tags.includes(tag)}
            onClick={() => toggleArray('lifestyle_tags', tag)}
          />
        ))}
      </div>
    </Field>
  );
}

function Step4({
  form,
  setForm,
  toggleArray,
}: {
  form: FormState;
  setForm: React.Dispatch<React.SetStateAction<FormState>>;
  toggleArray: (field: keyof FormState, value: string) => void;
}) {
  return (
    <div className="space-y-6">
      <Field label="Interests (pick as many as you like)">
        <div className="flex flex-wrap gap-2">
          {INTERESTS.map((interest) => (
            <SelectChip
              key={interest}
              label={interest}
              selected={form.interests.includes(interest)}
              onClick={() => toggleArray('interests', interest)}
            />
          ))}
        </div>
      </Field>
      <Field label="About you">
        <textarea
          value={form.bio}
          onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
          placeholder="Share a little about yourself — what makes you tick, what you're looking for, or what a great day looks like for you..."
          rows={4}
          className={`${inputCls} resize-none`}
        />
      </Field>
    </div>
  );
}

/* ─── Shared sub-components ─────────────────────────────────────────────── */

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-semibold text-gray-700 mb-2">{label}</label>
      {children}
    </div>
  );
}

function SelectChip({
  label,
  selected,
  onClick,
  disabled = false,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`px-3.5 py-2 rounded-xl text-sm font-medium border transition-all duration-150 ${
        selected
          ? 'bg-primary-600 border-primary-600 text-white shadow-sm'
          : 'bg-white border-cream-200 text-gray-700 hover:border-primary-300 hover:text-primary-600'
      } ${disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}`}
    >
      {selected && <Check className="w-3 h-3 inline mr-1" />}
      {label}
    </button>
  );
}

function RadioCard({
  selected,
  label,
  desc,
  onClick,
}: {
  selected: boolean;
  label: string;
  desc: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full text-left px-4 py-3 rounded-xl border transition-all duration-150 ${
        selected
          ? 'bg-primary-50 border-primary-400 ring-1 ring-primary-300'
          : 'bg-white border-cream-200 hover:border-primary-200'
      }`}
    >
      <div className="flex items-center gap-3">
        <div
          className={`w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
            selected ? 'border-primary-600 bg-primary-600' : 'border-gray-300'
          }`}
        >
          {selected && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
        </div>
        <div>
          <p className="text-sm font-semibold text-gray-900">{label}</p>
          <p className="text-xs text-gray-500">{desc}</p>
        </div>
      </div>
    </button>
  );
}

const inputCls =
  'w-full px-4 py-2.5 bg-white border border-cream-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent transition-all placeholder-gray-400';

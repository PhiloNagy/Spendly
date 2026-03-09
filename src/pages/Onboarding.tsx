import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../store';
import Button from '../components/ui/Button';

const Onboarding: React.FC = () => {
  const navigate = useNavigate();
  const { updateUserPreferences } = useAppStore();
  const [step, setStep] = React.useState(0);
  const [currency, setCurrency] = React.useState('USD');

  const steps = [
    {
      title: 'Welcome to Spendly',
      description: 'Your voice-first personal expense tracking app',
      content: (
        <div className="text-center py-8">
          <div className="w-20 h-20 bg-primary-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <span className="text-white font-bold text-3xl">S</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Track expenses in seconds
          </h2>
          <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto">
            Just tap the microphone and say "Coffee 5 dollars" or type it naturally. 
            Spendly understands and saves it instantly.
          </p>
        </div>
      )
    },
    {
      title: 'Choose Your Currency',
      description: 'Set your default currency for transactions',
      content: (
        <div className="py-8">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            What's your preferred currency?
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {[
              { code: 'USD', symbol: '$', name: 'US Dollar' },
              { code: 'EUR', symbol: '€', name: 'Euro' },
              { code: 'GBP', symbol: '£', name: 'British Pound' },
              { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
            ].map((curr) => (
              <button
                key={curr.code}
                onClick={() => setCurrency(curr.code)}
                className={`p-4 rounded-lg border-2 transition-colors ${
                  currency === curr.code
                    ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/20'
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                }`}
              >
                <div className="text-2xl mb-1">{curr.symbol}</div>
                <div className="font-medium text-gray-900 dark:text-white">{curr.code}</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">{curr.name}</div>
              </button>
            ))}
          </div>
        </div>
      )
    },
    {
      title: 'Voice Permissions',
      description: 'Enable voice input for the fastest experience',
      content: (
        <div className="py-8">
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
              🎤
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Enable Voice Input
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Allow microphone access to add expenses with your voice
            </p>
          </div>
          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              You can always enable this later in Settings if you prefer not to use voice input.
            </p>
          </div>
        </div>
      )
    }
  ];

  const handleNext = async () => {
    if (step === steps.length - 1) {
      // Complete onboarding
      await updateUserPreferences({
        id: 'default',
        currency,
        theme: 'system',
        speechEnabled: true,
        parserSettings: {
          confidenceThreshold: 0.7,
          autoConfirm: false
        },
        createdAt: new Date(),
        updatedAt: new Date()
      });
      navigate('/');
    } else {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 0) {
      setStep(step - 1);
    }
  };

  const currentStep = steps[step];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="card">
          {/* Progress */}
          <div className="px-6 pt-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center">
                <span className="text-sm font-medium text-primary-600 dark:text-primary-400">
                  Step {step + 1} of {steps.length}
                </span>
              </div>
              <button
                onClick={() => navigate('/')}
                className="text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              >
                Skip
              </button>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div
                className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${((step + 1) / steps.length) * 100}%` }}
              />
            </div>
          </div>

          {/* Content */}
          <div className="px-6 py-6">
            <div className="mb-6">
              <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                {currentStep.title}
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                {currentStep.description}
              </p>
            </div>
            
            {currentStep.content}
          </div>

          {/* Actions */}
          <div className="px-6 pb-6">
            <div className="flex space-x-3">
              {step > 0 && (
                <Button
                  variant="ghost"
                  onClick={handleBack}
                  className="flex-1"
                >
                  Back
                </Button>
              )}
              <Button
                onClick={handleNext}
                className="flex-1"
              >
                {step === steps.length - 1 ? 'Get Started' : 'Next'}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Onboarding;

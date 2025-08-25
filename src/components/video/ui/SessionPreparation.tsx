import React, { useState, useEffect } from 'react';
import {
  CameraIcon,
  MicrophoneIcon,
  SpeakerWaveIcon,
  CheckCircleIcon,
  XCircleIcon,
  CogIcon,
  DocumentCheckIcon,
  ClockIcon,
  UserGroupIcon
} from '@heroicons/react/24/outline';
import { VideoSession, ConsentStatus } from '../types';

interface SessionPreparationProps {
  session: VideoSession;
  onJoinSession: () => void;
  onUpdateConsent: (consent: ConsentStatus) => void;
  onCancel: () => void;
}

const SessionPreparation: React.FC<SessionPreparationProps> = ({
  session,
  onJoinSession,
  onUpdateConsent,
  onCancel
}) => {
  const [deviceTests, setDeviceTests] = useState({
    camera: { status: 'testing', stream: null as MediaStream | null },
    microphone: { status: 'testing', level: 0 },
    speakers: { status: 'testing' }
  });
  const [consent, setConsent] = useState<ConsentStatus>(session.recordingConsent);
  const [readyToJoin, setReadyToJoin] = useState(false);

  useEffect(() => {
    testDevices();
  }, []);

  useEffect(() => {
    const allTestsPassed = Object.values(deviceTests).every(test => test.status === 'passed');
    setReadyToJoin(allTestsPassed);
  }, [deviceTests]);

  const testDevices = async () => {
    try {
      // Test camera and microphone
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 1280, height: 720 },
        audio: true
      });

      // Camera test
      setDeviceTests(prev => ({
        ...prev,
        camera: { status: 'passed', stream }
      }));

      // Microphone test with audio level detection
      const audioContext = new AudioContext();
      const analyser = audioContext.createAnalyser();
      const microphone = audioContext.createMediaStreamSource(stream);
      const dataArray = new Uint8Array(analyser.frequencyBinCount);

      microphone.connect(analyser);
      analyser.fftSize = 256;

      const checkAudioLevel = () => {
        analyser.getByteFrequencyData(dataArray);
        const level = dataArray.reduce((sum, value) => sum + value, 0) / dataArray.length;
        
        setDeviceTests(prev => ({
          ...prev,
          microphone: { status: level > 10 ? 'passed' : 'testing', level }
        }));

        if (level > 10) {
          setTimeout(() => {
            setDeviceTests(prev => ({
              ...prev,
              microphone: { ...prev.microphone, status: 'passed' }
            }));
          }, 2000);
        }
      };

      const audioInterval = setInterval(checkAudioLevel, 100);

      // Clean up after 10 seconds
      setTimeout(() => {
        clearInterval(audioInterval);
        audioContext.close();
      }, 10000);

      // Speaker test
      await testSpeakers();

    } catch (error) {
      console.error('Device test failed:', error);
      setDeviceTests(prev => ({
        camera: { status: 'failed', stream: null },
        microphone: { status: 'failed', level: 0 },
        speakers: { status: 'failed' }
      }));
    }
  };

  const testSpeakers = async (): Promise<void> {
    return new Promise((resolve) => {
      // Create a brief audio tone for speaker test
      const audioContext = new AudioContext();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.value = 800; // 800 Hz tone
      gainNode.gain.value = 0.1; // Low volume

      oscillator.start();
      oscillator.stop(audioContext.currentTime + 0.2); // 200ms tone

      oscillator.onended = () => {
        setDeviceTests(prev => ({
          ...prev,
          speakers: { status: 'passed' }
        }));
        audioContext.close();
        resolve();
      };
    });
  };

  const handleConsentChange = (type: keyof ConsentStatus, value: boolean) => {
    if (type === 'consentedBy' || type === 'consentedAt') return;

    const updatedConsent = {
      ...consent,
      [type]: value,
      consentedAt: new Date()
    };

    setConsent(updatedConsent);
    onUpdateConsent(updatedConsent);
  };

  const renderDeviceTest = (device: string, test: any) => {
    const icons = {
      camera: CameraIcon,
      microphone: MicrophoneIcon,
      speakers: SpeakerWaveIcon
    };

    const Icon = icons[device as keyof typeof icons];

    return (
      <div key={device} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
        <div className="flex items-center space-x-3">
          <Icon className="w-6 h-6 text-gray-600" />
          <div>
            <h4 className="font-medium text-gray-900 capitalize">{device}</h4>
            {device === 'microphone' && test.status === 'testing' && (
              <p className="text-sm text-gray-600">Please speak to test microphone...</p>
            )}
            {device === 'speakers' && test.status === 'passed' && (
              <p className="text-sm text-gray-600">Did you hear the test tone?</p>
            )}
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {test.status === 'testing' && (
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
          )}
          {test.status === 'passed' && (
            <CheckCircleIcon className="w-5 h-5 text-green-600" />
          )}
          {test.status === 'failed' && (
            <XCircleIcon className="w-5 h-5 text-red-600" />
          )}
          
          {device === 'microphone' && test.level > 0 && (
            <div className="w-20 h-2 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-green-500 transition-all duration-100"
                style={{ width: `${Math.min(100, (test.level / 50) * 100)}%` }}
              />
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderVideoPreview = () => {
    if (!deviceTests.camera.stream) return null;

    return (
      <div className="relative aspect-video bg-gray-900 rounded-lg overflow-hidden">
        <video
          autoPlay
          playsInline
          muted
          ref={(video) => {
            if (video && deviceTests.camera.stream) {
              video.srcObject = deviceTests.camera.stream;
            }
          }}
          className="w-full h-full object-cover mirror"
        />
        <div className="absolute bottom-2 left-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-sm">
          Camera Preview
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full bg-white rounded-lg shadow-lg overflow-hidden">
        {/* Header */}
        <div className="bg-blue-600 text-white p-6">
          <div className="flex items-center space-x-4">
            <div className="flex-1">
              <h1 className="text-2xl font-bold">{session.metadata.title}</h1>
              <div className="flex items-center space-x-6 mt-2 text-blue-100">
                <div className="flex items-center space-x-2">
                  <ClockIcon className="w-4 h-4" />
                  <span>{session.scheduledAt.toLocaleString()}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <UserGroupIcon className="w-4 h-4" />
                  <span>{session.participants.length + 1} participants</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-6">
          {/* Device Testing */}
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Device Check</h2>
            
            <div className="space-y-4 mb-6">
              {Object.entries(deviceTests).map(([device, test]) => 
                renderDeviceTest(device, test)
              )}
            </div>

            {/* Video Preview */}
            <div className="mb-6">
              <h3 className="font-medium text-gray-900 mb-2">Camera Preview</h3>
              {renderVideoPreview()}
            </div>

            {/* Settings */}
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="text-sm text-gray-700">Audio/Video Settings</span>
              <button className="flex items-center space-x-2 text-blue-600 hover:text-blue-700">
                <CogIcon className="w-4 h-4" />
                <span className="text-sm">Configure</span>
              </button>
            </div>
          </div>

          {/* Session Information & Consent */}
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Session Information</h2>
            
            {/* Agenda */}
            {session.metadata.agenda && session.metadata.agenda.length > 0 && (
              <div className="mb-6">
                <h3 className="font-medium text-gray-900 mb-2">Agenda</h3>
                <ul className="space-y-2">
                  {session.metadata.agenda.map((item, index) => (
                    <li key={index} className="flex items-start space-x-2 text-sm text-gray-700">
                      <span className="text-blue-600 font-medium">{index + 1}.</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Goals */}
            {session.metadata.goals && session.metadata.goals.length > 0 && (
              <div className="mb-6">
                <h3 className="font-medium text-gray-900 mb-2">Session Goals</h3>
                <ul className="space-y-2">
                  {session.metadata.goals.map((goal, index) => (
                    <li key={index} className="flex items-start space-x-2 text-sm text-gray-700">
                      <CheckCircleIcon className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                      <span>{goal}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Consent */}
            <div className="mb-6">
              <h3 className="font-medium text-gray-900 mb-3">Privacy & Consent</h3>
              <div className="space-y-3">
                <label className="flex items-start space-x-3">
                  <input
                    type="checkbox"
                    checked={consent.recording}
                    onChange={(e) => handleConsentChange('recording', e.target.checked)}
                    className="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <div>
                    <span className="text-sm font-medium text-gray-900">Session Recording</span>
                    <p className="text-xs text-gray-600">
                      Allow recording of this session for review and analysis purposes.
                    </p>
                  </div>
                </label>

                <label className="flex items-start space-x-3">
                  <input
                    type="checkbox"
                    checked={consent.analysis}
                    onChange={(e) => handleConsentChange('analysis', e.target.checked)}
                    className="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <div>
                    <span className="text-sm font-medium text-gray-900">AI Analysis</span>
                    <p className="text-xs text-gray-600">
                      Enable AI-powered analysis for insights and recommendations.
                    </p>
                  </div>
                </label>

                <label className="flex items-start space-x-3">
                  <input
                    type="checkbox"
                    checked={consent.sharing}
                    onChange={(e) => handleConsentChange('sharing', e.target.checked)}
                    className="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <div>
                    <span className="text-sm font-medium text-gray-900">Data Sharing</span>
                    <p className="text-xs text-gray-600">
                      Allow anonymous data sharing for research and improvement purposes.
                    </p>
                  </div>
                </label>
              </div>
            </div>

            {/* Connection Status */}
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg mb-6">
              <div className="flex items-center space-x-2">
                <CheckCircleIcon className="w-5 h-5 text-green-600" />
                <span className="text-sm font-medium text-green-800">
                  Connection Ready
                </span>
              </div>
              <p className="text-sm text-green-700 mt-1">
                All systems are ready for your video session.
              </p>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between p-6 bg-gray-50 border-t">
          <button
            onClick={onCancel}
            className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Cancel
          </button>

          <div className="flex items-center space-x-4">
            <div className={`flex items-center space-x-2 text-sm ${
              readyToJoin ? 'text-green-600' : 'text-orange-600'
            }`}>
              {readyToJoin ? (
                <>
                  <CheckCircleIcon className="w-4 h-4" />
                  <span>Ready to join</span>
                </>
              ) : (
                <>
                  <ClockIcon className="w-4 h-4" />
                  <span>Completing device tests...</span>
                </>
              )}
            </div>

            <button
              onClick={onJoinSession}
              disabled={!readyToJoin}
              className={`px-8 py-2 rounded-md font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                readyToJoin
                  ? 'bg-blue-600 text-white hover:bg-blue-700'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              Join Session
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SessionPreparation;
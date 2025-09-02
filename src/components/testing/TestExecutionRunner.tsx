import React, { useState, useEffect } from 'react';
import { Play, Pause, CheckCircle, XCircle, AlertCircle, Clock, Upload, Camera } from 'lucide-react';

export interface TestExecutionStep {
  stepNumber: number;
  action: string;
  expected: string;
  status: 'pending' | 'passed' | 'failed' | 'skipped';
  actualResult?: string;
  notes?: string;
  screenshot?: File;
}

export interface TestExecution {
  testCaseId: string;
  testCaseTitle: string;
  startTime: Date;
  endTime?: Date;
  status: 'not_started' | 'in_progress' | 'completed' | 'failed' | 'cancelled';
  steps: TestExecutionStep[];
  overallResult?: 'passed' | 'failed';
  notes?: string;
  executedBy: string;
  browser?: string;
  device?: string;
}

export interface TestExecutionRunnerProps {
  testCase: {
    id: string;
    title: string;
    description: string;
    test_steps: Array<{
      step: number;
      action: string;
      expected: string;
    }>;
    browser_requirements: string[];
    device_requirements: string[];
    estimated_duration: number;
  };
  onComplete: (execution: TestExecution) => void;
  onCancel: () => void;
}

const TestExecutionRunner: React.FC<TestExecutionRunnerProps> = ({
  testCase,
  onComplete,
  onCancel
}) => {
  const [execution, setExecution] = useState<TestExecution>({
    testCaseId: testCase.id,
    testCaseTitle: testCase.title,
    startTime: new Date(),
    status: 'not_started',
    steps: testCase.test_steps.map(step => ({
      stepNumber: step.step,
      action: step.action,
      expected: step.expected,
      status: 'pending'
    })),
    executedBy: 'current-user', // This would come from auth context
    browser: testCase.browser_requirements[0] || 'chrome',
    device: testCase.device_requirements[0] || 'desktop'
  });

  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);

  // Timer for execution duration
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRunning) {
      interval = setInterval(() => {
        setElapsedTime(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRunning]);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const startExecution = () => {
    setIsRunning(true);
    setExecution(prev => ({
      ...prev,
      status: 'in_progress',
      startTime: new Date()
    }));
  };

  const pauseExecution = () => {
    setIsRunning(false);
  };

  const markStepResult = (stepIndex: number, status: 'passed' | 'failed' | 'skipped', actualResult?: string, notes?: string) => {
    setExecution(prev => ({
      ...prev,
      steps: prev.steps.map((step, index) => 
        index === stepIndex 
          ? { ...step, status, actualResult, notes }
          : step
      )
    }));

    // Auto-advance to next step if passed
    if (status === 'passed' && stepIndex < execution.steps.length - 1) {
      setTimeout(() => {
        setCurrentStepIndex(stepIndex + 1);
      }, 500);
    }
  };

  const uploadScreenshot = (stepIndex: number, file: File) => {
    setExecution(prev => ({
      ...prev,
      steps: prev.steps.map((step, index) => 
        index === stepIndex 
          ? { ...step, screenshot: file }
          : step
      )
    }));
  };

  const completeExecution = () => {
    const failedSteps = execution.steps.filter(step => step.status === 'failed');
    const overallResult = failedSteps.length === 0 ? 'passed' : 'failed';
    
    const completedExecution: TestExecution = {
      ...execution,
      status: 'completed',
      endTime: new Date(),
      overallResult
    };

    setIsRunning(false);
    onComplete(completedExecution);
  };

  const cancelExecution = () => {
    setIsRunning(false);
    const cancelledExecution: TestExecution = {
      ...execution,
      status: 'cancelled',
      endTime: new Date()
    };
    onCancel();
  };

  const getCurrentStep = () => execution.steps[currentStepIndex];
  const isLastStep = currentStepIndex === execution.steps.length - 1;
  const completedStepsCount = execution.steps.filter(step => step.status !== 'pending').length;

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Test Execution</h2>
          <p className="text-gray-600">{testCase.title}</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-sm text-gray-600">Elapsed Time</div>
            <div className="text-lg font-mono font-bold">{formatTime(elapsedTime)}</div>
          </div>
          <div className="flex gap-2">
            {!isRunning && execution.status === 'not_started' && (
              <button
                onClick={startExecution}
                className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
              >
                <Play size={16} />
                Start
              </button>
            )}
            {isRunning && (
              <button
                onClick={pauseExecution}
                className="flex items-center gap-2 bg-yellow-600 text-white px-4 py-2 rounded-lg hover:bg-yellow-700"
              >
                <Pause size={16} />
                Pause
              </button>
            )}
            <button
              onClick={cancelExecution}
              className="flex items-center gap-2 bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>

      {/* Progress */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-600">Progress</span>
          <span className="text-sm text-gray-600">{completedStepsCount} of {execution.steps.length} steps</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${(completedStepsCount / execution.steps.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Execution Environment */}
      <div className="bg-gray-50 rounded-lg p-4 mb-6">
        <h3 className="font-medium text-gray-900 mb-3">Execution Environment</h3>
        <div className="grid grid-cols-3 gap-4 text-sm">
          <div>
            <span className="text-gray-600">Browser:</span>
            <select 
              value={execution.browser}
              onChange={(e) => setExecution(prev => ({ ...prev, browser: e.target.value }))}
              className="ml-2 border border-gray-300 rounded px-2 py-1"
              disabled={isRunning}
            >
              {testCase.browser_requirements.map(browser => (
                <option key={browser} value={browser} className="capitalize">{browser}</option>
              ))}
            </select>
          </div>
          <div>
            <span className="text-gray-600">Device:</span>
            <select 
              value={execution.device}
              onChange={(e) => setExecution(prev => ({ ...prev, device: e.target.value }))}
              className="ml-2 border border-gray-300 rounded px-2 py-1"
              disabled={isRunning}
            >
              {testCase.device_requirements.map(device => (
                <option key={device} value={device} className="capitalize">{device}</option>
              ))}
            </select>
          </div>
          <div>
            <span className="text-gray-600">Estimated:</span>
            <span className="ml-2 font-medium">{testCase.estimated_duration} min</span>
          </div>
        </div>
      </div>

      {/* Current Step */}
      {execution.status === 'in_progress' && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-sm">
              {currentStepIndex + 1}
            </div>
            <h3 className="text-lg font-semibold text-gray-900">
              Step {currentStepIndex + 1} of {execution.steps.length}
            </h3>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Action to Perform</label>
              <div className="bg-white border border-gray-300 rounded-lg p-3">
                {getCurrentStep()?.action}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Expected Result</label>
              <div className="bg-white border border-gray-300 rounded-lg p-3">
                {getCurrentStep()?.expected}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Actual Result</label>
              <textarea
                placeholder="Describe what actually happened..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={3}
                onChange={(e) => markStepResult(currentStepIndex, getCurrentStep()?.status || 'pending', e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Notes (Optional)</label>
              <textarea
                placeholder="Additional observations, issues, or comments..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={2}
              />
            </div>

            <div className="flex items-center gap-4">
              <div className="flex gap-2">
                <button
                  onClick={() => markStepResult(currentStepIndex, 'passed')}
                  className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
                >
                  <CheckCircle size={16} />
                  Pass
                </button>
                <button
                  onClick={() => markStepResult(currentStepIndex, 'failed')}
                  className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
                >
                  <XCircle size={16} />
                  Fail
                </button>
                <button
                  onClick={() => markStepResult(currentStepIndex, 'skipped')}
                  className="flex items-center gap-2 bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600"
                >
                  <AlertCircle size={16} />
                  Skip
                </button>
              </div>

              <div className="flex gap-2">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) uploadScreenshot(currentStepIndex, file);
                  }}
                  className="hidden"
                  id="screenshot-upload"
                />
                <label
                  htmlFor="screenshot-upload"
                  className="flex items-center gap-2 border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 cursor-pointer"
                >
                  <Camera size={16} />
                  Screenshot
                </label>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Steps Summary */}
      <div className="space-y-3 mb-6">
        <h3 className="font-medium text-gray-900">Test Steps</h3>
        {execution.steps.map((step, index) => (
          <div 
            key={index} 
            className={`border rounded-lg p-3 ${
              index === currentStepIndex && isRunning
                ? 'border-blue-500 bg-blue-50'
                : step.status === 'passed'
                ? 'border-green-500 bg-green-50'
                : step.status === 'failed'
                ? 'border-red-500 bg-red-50'
                : step.status === 'skipped'
                ? 'border-yellow-500 bg-yellow-50'
                : 'border-gray-200'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                  step.status === 'passed'
                    ? 'bg-green-600 text-white'
                    : step.status === 'failed'
                    ? 'bg-red-600 text-white'
                    : step.status === 'skipped'
                    ? 'bg-yellow-600 text-white'
                    : index === currentStepIndex && isRunning
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-300 text-gray-600'
                }`}>
                  {step.stepNumber}
                </div>
                <span className="text-sm font-medium">Step {step.stepNumber}</span>
              </div>
              
              <div className="flex items-center gap-2">
                {step.status === 'passed' && <CheckCircle size={16} className="text-green-600" />}
                {step.status === 'failed' && <XCircle size={16} className="text-red-600" />}
                {step.status === 'skipped' && <AlertCircle size={16} className="text-yellow-600" />}
                {step.screenshot && <Camera size={16} className="text-blue-600" />}
              </div>
            </div>
            
            {step.actualResult && (
              <div className="mt-2 text-xs text-gray-600">
                <strong>Result:</strong> {step.actualResult}
              </div>
            )}
            
            {step.notes && (
              <div className="mt-1 text-xs text-gray-600">
                <strong>Notes:</strong> {step.notes}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Complete Execution Button */}
      {completedStepsCount === execution.steps.length && execution.status === 'in_progress' && (
        <div className="flex justify-center">
          <button
            onClick={completeExecution}
            className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 font-medium"
          >
            Complete Execution
          </button>
        </div>
      )}
    </div>
  );
};

export default TestExecutionRunner;
import React from 'react';
import { CheckCircle, Circle, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ProgressStep {
  id: string;
  title: string;
  description: string;
  status: 'completed' | 'current' | 'pending';
}

interface ProgressTrackerProps {
  steps: ProgressStep[];
  className?: string;
}

export function ProgressTracker({ steps, className }: ProgressTrackerProps) {
  return (
    <div className={cn("w-full", className)}>
      <div className="relative">
        {/* Progress Line */}
        <div className="absolute left-4 top-8 bottom-8 w-0.5 bg-gray-200">
          <div 
            className="absolute top-0 left-0 w-full bg-blue-600 transition-all duration-1000 ease-out"
            style={{
              height: `${(steps.filter(s => s.status === 'completed').length / (steps.length - 1)) * 100}%`
            }}
          />
        </div>

        {/* Steps */}
        <div className="space-y-8">
          {steps.map((step, index) => (
            <div key={step.id} className="relative flex items-start">
              {/* Icon */}
              <div className={cn(
                "relative z-10 flex items-center justify-center w-8 h-8 rounded-full border-2 transition-all duration-500 ease-out",
                step.status === 'completed' && "bg-blue-600 border-blue-600 text-white scale-110",
                step.status === 'current' && "bg-blue-100 border-blue-600 text-blue-600 animate-pulse",
                step.status === 'pending' && "bg-white border-gray-300 text-gray-400"
              )}>
                {step.status === 'completed' && (
                  <CheckCircle className="w-5 h-5 animate-in fade-in-0 zoom-in-50 duration-300" />
                )}
                {step.status === 'current' && (
                  <Clock className="w-4 h-4 animate-spin" />
                )}
                {step.status === 'pending' && (
                  <Circle className="w-4 h-4" />
                )}
              </div>

              {/* Content */}
              <div className="ml-4 flex-1 pb-8">
                <div className={cn(
                  "text-sm font-medium transition-colors duration-300",
                  step.status === 'completed' && "text-blue-600",
                  step.status === 'current' && "text-blue-600",
                  step.status === 'pending' && "text-gray-500"
                )}>
                  {step.title}
                </div>
                <div className={cn(
                  "text-xs mt-1 transition-colors duration-300",
                  step.status === 'completed' && "text-gray-600",
                  step.status === 'current' && "text-gray-700",
                  step.status === 'pending' && "text-gray-400"
                )}>
                  {step.description}
                </div>
                
                {/* Progress Animation */}
                {step.status === 'current' && (
                  <div className="mt-2 w-24 h-1 bg-gray-200 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-600 rounded-full animate-pulse" 
                         style={{ width: '60%' }} />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Hook to manage progress state
export function useProgressTracker() {
  const [currentStep, setCurrentStep] = React.useState(0);
  
  const getSteps = (formData: any) => {
    const steps = [
      {
        id: 'upload',
        title: '資料アップロード',
        description: 'PDFや画像をアップロード',
        status: formData.sourceDocument || formData.images?.length > 0 ? 'completed' : (currentStep === 0 ? 'current' : 'pending')
      },
      {
        id: 'basic-info',
        title: '基本情報入力',
        description: 'タイトル、会社名等を入力',
        status: formData.title && formData.company ? 'completed' : (currentStep === 1 ? 'current' : 'pending')
      },
      {
        id: 'content',
        title: 'コンテンツ作成',
        description: '概要、詳細内容を作成',
        status: formData.overview && formData.background ? 'completed' : (currentStep === 2 ? 'current' : 'pending')
      },
      {
        id: 'review',
        title: 'レビュー・確認',
        description: 'プレビューで最終確認',
        status: currentStep === 3 ? 'current' : 'pending'
      },
      {
        id: 'output',
        title: '出力・完了',
        description: 'PDF生成・ダウンロード',
        status: currentStep === 4 ? 'current' : 'pending'
      }
    ] as const;

    return steps.map(step => ({
      ...step,
      status: step.status as 'completed' | 'current' | 'pending'
    }));
  };

  const nextStep = () => setCurrentStep(prev => Math.min(prev + 1, 4));
  const prevStep = () => setCurrentStep(prev => Math.max(prev - 1, 0));
  const setStep = (step: number) => setCurrentStep(Math.max(0, Math.min(step, 4)));

  return {
    currentStep,
    getSteps,
    nextStep,
    prevStep,
    setStep
  };
}
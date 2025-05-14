import { Check } from 'lucide-react';
import { Step } from '@/lib/types';

const Stepper = ({ currentStep, STEPS }: {currentStep:number, STEPS: Step[]}) => {
  const circleWidth = 40; // w-10 = 40px
  
  return (
    <div className="w-full max-w-7xl mx-auto bg-sidebar rounded-md border">
      <div className="p-4">
        <div className="flex justify-between items-center relative w-full right-5">
          {STEPS.map((step) => (
            <div 
              key={step.number} 
              className="flex flex-col justify-center items-center z-10 flex-1"
            >
              <div 
                className={`w-10 h-10 rounded-full flex items-center justify-center border-2 bg-background
                  ${currentStep >= step.number 
                    ? 'border-primary text-primary' 
                    : 'border-zinc-200 dark:border-zinc-700 text-zinc-500 dark:text-zinc-400'}`}
              >
                {currentStep > step.number ? (
                  <Check className="w-6 h-6" />
                ) : (
                  step.icon
                )}
              </div>
              <div className="mt-2 text-xs sm:text-sm font-medium text-zinc-500 text-center min-h-[2rem] flex items-center">
                {step.title}
              </div>
            </div>
          ))}
          {/* Progress bar */}
          <div className="absolute top-5 h-0.5 w-full -z-0" style={{
            left: circleWidth / 2,
            right: circleWidth / 2
          }}>
            {/* Background line */}
            <div className="absolute w-full h-full bg-zinc-200 dark:bg-zinc-700" />
            {/* Active progress line */}
            <div 
              className="absolute h-full bg-primary transition-all duration-300 ease-in-out"
              style={{ 
                width: `${((currentStep - 1) / (STEPS.length - 1)) * 100}%`
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Stepper;
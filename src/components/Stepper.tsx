import { Check } from 'lucide-react';

type Step = {
  number: number;  
  title: string;
};

const Stepper = ({ currentStep, STEPS }: {currentStep:number, STEPS: Step[]}) => {
  
  return (
    <div>
      {/* Stepper */}
      <div className="mb-8 mt-2">
        <div className="flex justify-between items-center relative">
          {STEPS.map((step) => (
            <div key={step.number} className="flex flex-col items-center z-10">
              <div 
                className={`w-10 h-10 rounded-full flex items-center justify-center border-2 bg-zinc-800
                  ${currentStep >= step.number 
                    ? 'border-primary text-primary' 
                    : 'border-zinc-700 text-gray-300'}`}
              >
                {currentStep > step.number ? (
                  <Check className="w-6 h-6" />
                ) : (
                  step.number
                )}
              </div>
              <div className="mt-2 text-xs sm:text-sm font-medium text-zinc-500">{step.title}</div>
            </div>
          ))}
          {/* Çizgiler için ayrı bir katman */}
          <div className="absolute top-5 left-0 right-0 h-0.5 bg-zinc-700 -z-10">
            <div 
              className="h-full bg-primary transition-all duration-300 ease-in-out" 
              style={{ width: `${(100 / (STEPS.length - 1)) * (currentStep - 1)}%` }}
            />
          </div>
        </div>
      </div>
      {/* Rest of the component */}
    </div>
  );
};

export default Stepper;
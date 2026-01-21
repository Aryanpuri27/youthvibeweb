const ProgressBar = ({ currentStep }) => {
  const steps = [
    { number: 1, label: "Leader Info", icon: "👤" },
    { number: 2, label: "Team Members", icon: "👥" },
    { number: 3, label: "Review & Submit", icon: "✅" },
  ];

  return (
    <div className="relative">
      {/* Progress Line */}
      <div className="absolute top-6 left-0 w-full h-1 bg-gray-200 rounded-full">
        <div
          className="h-full bg-gradient-to-r from-light-brown to-mid-brown rounded-full transition-all duration-500"
          style={{
            width: `${((currentStep - 1) / (steps.length - 1)) * 100}%`,
          }}
        />
      </div>

      {/* Steps */}
      <div className="relative flex justify-between">
        {steps.map((step) => (
          <div key={step.number} className="flex flex-col items-center">
            {/* Step Circle */}
            <div
              className={`
                w-12 h-12 rounded-full flex items-center justify-center text-xl
                transition-all duration-300 border-4
                ${
                  currentStep >= step.number
                    ? "bg-gradient-to-br from-light-brown to-mid-brown border-white text-white shadow-lg"
                    : "bg-white border-gray-200 text-gray-400"
                }
                ${
                  currentStep === step.number
                    ? "scale-110 ring-4 ring-light-brown/30"
                    : ""
                }
              `}
            >
              {currentStep > step.number ? "✓" : step.icon}
            </div>

            {/* Step Label */}
            <span
              className={`
                mt-3 text-sm font-bold uppercase tracking-wide
                ${
                  currentStep >= step.number
                    ? "text-dark-brown"
                    : "text-gray-400"
                }
              `}
            >
              {step.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProgressBar;

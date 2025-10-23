import React from 'react';

/**
 * RegistrationStepper Component
 * Reusable stepper UI for multi-step registration flows
 */
function RegistrationStepper({ 
  steps, 
  currentStep, 
  completedSteps = [], 
  onStepClick,
  className = '' 
}) {
  const isStepCompleted = (stepIndex) => completedSteps.includes(stepIndex);
  const isStepActive = (stepIndex) => stepIndex === currentStep;
  const isStepClickable = (stepIndex) => stepIndex <= currentStep || isStepCompleted(stepIndex);

  return (
    <div className={`registration-stepper ${className}`}>
      <div className="stepper-container">
        {steps.map((step, index) => (
          <div key={index} className="stepper-step">
            <div 
              className={`step-circle ${
                isStepCompleted(index) ? 'completed' : 
                isStepActive(index) ? 'active' : 
                'inactive'
              } ${isStepClickable(index) ? 'clickable' : ''}`}
              onClick={() => isStepClickable(index) && onStepClick && onStepClick(index)}
            >
              {isStepCompleted(index) ? (
                <span className="step-icon">✓</span>
              ) : (
                <span className="step-number">{index + 1}</span>
              )}
            </div>
            
            <div className="step-content">
              <h3 className={`step-title ${
                isStepActive(index) ? 'active' : 
                isStepCompleted(index) ? 'completed' : 
                'inactive'
              }`}>
                {step.title}
              </h3>
              <p className={`step-description ${
                isStepActive(index) ? 'active' : 
                isStepCompleted(index) ? 'completed' : 
                'inactive'
              }`}>
                {step.description}
              </p>
            </div>
            
            {index < steps.length - 1 && (
              <div className={`step-connector ${
                isStepCompleted(index) ? 'completed' : 'inactive'
              }`} />
            )}
          </div>
        ))}
      </div>
      
      <style jsx>{`
        .registration-stepper {
          background: var(--card-background);
          padding: 30px;
          border-radius: 15px;
          margin: 20px 0;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
        }

        .stepper-container {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .stepper-step {
          display: flex;
          align-items: center;
          position: relative;
        }

        .step-circle {
          width: 50px;
          height: 50px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          font-size: 18px;
          transition: all 0.3s ease;
          flex-shrink: 0;
          margin-right: 20px;
        }

        .step-circle.completed {
          background: #4CAF50;
          color: white;
          box-shadow: 0 0 20px rgba(76, 175, 80, 0.3);
        }

        .step-circle.active {
          background: #61dafb;
          color: white;
          box-shadow: 0 0 20px rgba(97, 218, 251, 0.4);
          animation: pulse 2s infinite;
        }

        .step-circle.inactive {
          background: rgba(255, 255, 255, 0.1);
          color: rgba(255, 255, 255, 0.5);
          border: 2px solid rgba(255, 255, 255, 0.2);
        }

        .step-circle.clickable {
          cursor: pointer;
        }

        .step-circle.clickable:hover {
          transform: scale(1.05);
        }

        .step-icon {
          font-size: 20px;
        }

        .step-number {
          font-size: 18px;
        }

        .step-content {
          flex: 1;
        }

        .step-title {
          margin: 0 0 5px 0;
          font-size: 18px;
          font-weight: 600;
          transition: color 0.3s ease;
        }

        .step-title.active {
          color: #61dafb;
        }

        .step-title.completed {
          color: #4CAF50;
        }

        .step-title.inactive {
          color: rgba(255, 255, 255, 0.6);
        }

        .step-description {
          margin: 0;
          font-size: 14px;
          line-height: 1.4;
          transition: color 0.3s ease;
        }

        .step-description.active {
          color: rgba(255, 255, 255, 0.9);
        }

        .step-description.completed {
          color: rgba(255, 255, 255, 0.7);
        }

        .step-description.inactive {
          color: rgba(255, 255, 255, 0.5);
        }

        .step-connector {
          position: absolute;
          left: 25px;
          top: 50px;
          width: 2px;
          height: 20px;
          transition: background-color 0.3s ease;
        }

        .step-connector.completed {
          background: #4CAF50;
        }

        .step-connector.inactive {
          background: rgba(255, 255, 255, 0.2);
        }

        @keyframes pulse {
          0% {
            box-shadow: 0 0 20px rgba(97, 218, 251, 0.4);
          }
          50% {
            box-shadow: 0 0 30px rgba(97, 218, 251, 0.6);
          }
          100% {
            box-shadow: 0 0 20px rgba(97, 218, 251, 0.4);
          }
        }

        /* Mobile responsive */
        @media (max-width: 768px) {
          .registration-stepper {
            padding: 20px;
            margin: 10px 0;
          }

          .step-circle {
            width: 40px;
            height: 40px;
            font-size: 16px;
            margin-right: 15px;
          }

          .step-title {
            font-size: 16px;
          }

          .step-description {
            font-size: 13px;
          }

          .step-connector {
            left: 20px;
            top: 40px;
          }
        }

        /* Progress bar variant */
        .registration-stepper.progress-bar {
          padding: 20px;
        }

        .registration-stepper.progress-bar .stepper-container {
          flex-direction: row;
          justify-content: space-between;
          align-items: center;
        }

        .registration-stepper.progress-bar .stepper-step {
          flex-direction: column;
          text-align: center;
          flex: 1;
        }

        .registration-stepper.progress-bar .step-circle {
          margin: 0 0 10px 0;
        }

        .registration-stepper.progress-bar .step-content {
          flex: none;
        }

        .registration-stepper.progress-bar .step-title {
          font-size: 14px;
          margin-bottom: 5px;
        }

        .registration-stepper.progress-bar .step-description {
          font-size: 12px;
        }

        .registration-stepper.progress-bar .step-connector {
          position: absolute;
          top: 25px;
          left: 50%;
          right: -50%;
          width: auto;
          height: 2px;
          transform: translateX(-50%);
        }
      `}</style>
    </div>
  );
}

export default RegistrationStepper;

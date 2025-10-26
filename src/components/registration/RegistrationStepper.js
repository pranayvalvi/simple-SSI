import React from 'react';

/**
 * RegistrationStepper Component (Horizontal Version)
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
    <div className={`registration-stepper horizontal ${className}`}>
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
            </div>
            
            {/* Connector line */}
            {index < steps.length - 1 && (
              <div className={`step-connector ${
                isStepCompleted(index) ? 'completed' : 'inactive'
              }`} />
            )}
          </div>
        ))}
      </div>

      <style jsx>{`
        .registration-stepper.horizontal {
          background: var(--card-background, #1e1e1e);
          padding: 30px;
          border-radius: 15px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
          position: relative;
          overflow: hidden;
        }

        .stepper-container {
          display: flex;
          justify-content: space-between;
          align-items: center;
          position: relative;
        }

        .stepper-step {
          display: flex;
          flex-direction: column;
          align-items: center;
          position: relative;
          flex: 1;
          text-align: center;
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
          z-index: 2;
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
          background: rgba(19, 76, 235, 0.1);
          color: rgba(255, 255, 255, 0.5);
          border: 2px solid rgba(255, 255, 255, 0.2);
        }

        .step-circle.clickable {
          cursor: pointer;
        }

        .step-circle.clickable:hover {
          transform: scale(1.1);
        }

        .step-icon {
          font-size: 20px;
        }

        .step-number {
          font-size: 18px;
        }

        .step-content {
          margin-top: 10px;
        }

        .step-title {
          margin: 0;
          font-size: 16px;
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

        .step-connector {
          position: absolute;
          top: 25px;
          left: calc(50% + 25px);
          right: calc(-50% + 25px);
          height: 4px;
          z-index: 1;
          transition: background 0.3s ease;
        }

        .step-connector.completed {
          background: #4CAF50;
        }

        .step-connector.inactive {
          background: rgba(255, 255, 255, 0.2);
        }

        .stepper-step:last-child .step-connector {
          display: none;
        }

        @keyframes pulse {
          0% { box-shadow: 0 0 20px rgba(97, 218, 251, 0.4); }
          50% { box-shadow: 0 0 30px rgba(97, 218, 251, 0.6); }
          100% { box-shadow: 0 0 20px rgba(97, 218, 251, 0.4); }
        }

        /* Mobile Responsive */
        @media (max-width: 768px) {
          .registration-stepper.horizontal {
            padding: 15px;
          }

          .step-circle {
            width: 40px;
            height: 40px;
            font-size: 16px;
          }

          .step-title {
            font-size: 13px;
          }

          .step-connector {
            height: 3px;
            top: 20px;
          }
        }
      `}</style>
    </div>
  );
}

export default RegistrationStepper;

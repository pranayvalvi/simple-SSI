import React from 'react';

/**
 * ProfileCard Component
 * Reusable card component for displaying profile information
 */
function ProfileCard({ 
  title, 
  children, 
  className = '', 
  icon = null,
  actions = null 
}) {
  return (
    <div className={`profile-card ${className}`}>
      <div className="profile-card-header">
        {icon && <span className="profile-card-icon">{icon}</span>}
        <h3 className="profile-card-title">{title}</h3>
        {actions && (
          <div className="profile-card-actions">
            {actions}
          </div>
        )}
      </div>
      <div className="profile-card-content">
        {children}
      </div>
      
      <style jsx>{`
        .profile-card {
          background: var(--card-background);
          border-radius: 12px;
          padding: 20px;
          margin-bottom: 20px;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
          border: 1px solid rgba(97, 218, 251, 0.1);
          transition: all 0.3s ease;
        }

        .profile-card:hover {
          box-shadow: 0 4px 20px rgba(97, 218, 251, 0.15);
          border-color: rgba(97, 218, 251, 0.2);
        }

        .profile-card-header {
          display: flex;
          align-items: center;
          margin-bottom: 15px;
          padding-bottom: 10px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }

        .profile-card-icon {
          font-size: 24px;
          margin-right: 10px;
        }

        .profile-card-title {
          flex: 1;
          margin: 0;
          font-size: 18px;
          font-weight: 600;
          color: #61dafb;
        }

        .profile-card-actions {
          display: flex;
          gap: 10px;
        }

        .profile-card-content {
          color: rgba(255, 255, 255, 0.9);
        }

        /* Compact variant */
        .profile-card.compact {
          padding: 15px;
          margin-bottom: 15px;
        }

        .profile-card.compact .profile-card-header {
          margin-bottom: 10px;
          padding-bottom: 8px;
        }

        .profile-card.compact .profile-card-title {
          font-size: 16px;
        }

        /* Stats variant */
        .profile-card.stats {
          text-align: center;
        }

        .profile-card.stats .profile-card-content {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
          gap: 15px;
        }

        /* Info variant */
        .profile-card.info {
          background: rgba(97, 218, 251, 0.05);
          border-color: rgba(97, 218, 251, 0.2);
        }

        /* Warning variant */
        .profile-card.warning {
          background: rgba(255, 193, 7, 0.05);
          border-color: rgba(255, 193, 7, 0.2);
        }

        .profile-card.warning .profile-card-title {
          color: #ffc107;
        }

        /* Success variant */
        .profile-card.success {
          background: rgba(76, 175, 80, 0.05);
          border-color: rgba(76, 175, 80, 0.2);
        }

        .profile-card.success .profile-card-title {
          color: #4CAF50;
        }

        /* Error variant */
        .profile-card.error {
          background: rgba(244, 67, 54, 0.05);
          border-color: rgba(244, 67, 54, 0.2);
        }

        .profile-card.error .profile-card-title {
          color: #f44336;
        }

        /* Mobile responsive */
        @media (max-width: 768px) {
          .profile-card {
            padding: 15px;
            margin-bottom: 15px;
          }

          .profile-card-header {
            flex-direction: column;
            align-items: flex-start;
            gap: 10px;
          }

          .profile-card-actions {
            width: 100%;
            justify-content: flex-end;
          }

          .profile-card.stats .profile-card-content {
            grid-template-columns: repeat(2, 1fr);
            gap: 10px;
          }
        }
      `}</style>
    </div>
  );
}

export default ProfileCard;

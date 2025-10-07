import React, { useState } from 'react';
import { credentialTemplates, validateCredentialData } from '../utils/credentialTemplates';

function TemplateBuilder({ onCredentialGenerated, selectedTemplate }) {
  const [formData, setFormData] = useState({});
  const [errors, setErrors] = useState({});
  const [templateName, setTemplateName] = useState(selectedTemplate || '');

  const template = templateName ? credentialTemplates[templateName] : null;

  const handleTemplateChange = (name) => {
    setTemplateName(name);
    setFormData({});
    setErrors({});
  };

  const handleFieldChange = (fieldName, value) => {
    setFormData(prev => ({
      ...prev,
      [fieldName]: value
    }));
    
    // Clear error for this field
    if (errors[fieldName]) {
      setErrors(prev => ({
        ...prev,
        [fieldName]: null
      }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!template) return;

    // Validate data
    const validation = validateCredentialData(templateName, formData);
    
    if (!validation.valid) {
      const fieldErrors = {};
      validation.errors.forEach(error => {
        const field = template.fields.find(f => error.includes(f.label));
        if (field) {
          fieldErrors[field.name] = error;
        }
      });
      setErrors(fieldErrors);
      return;
    }

    // Generate credential JSON
    const credentialJSON = JSON.stringify(formData, null, 2);
    
    // Calculate default expiry
    const expiryDays = template.expiryDefault || 0;
    
    // Return to parent
    onCredentialGenerated({
      templateName,
      credentialData: credentialJSON,
      expiryDays,
      summary: template.generateSummary ? template.generateSummary(formData) : templateName
    });
  };

  const renderField = (field) => {
    const value = formData[field.name] || '';
    const error = errors[field.name];

    switch (field.type) {
      case 'text':
        return (
          <input
            type="text"
            value={value}
            onChange={(e) => handleFieldChange(field.name, e.target.value)}
            placeholder={field.placeholder}
            className={error ? 'input-error' : ''}
          />
        );

      case 'number':
        return (
          <input
            type="number"
            value={value}
            onChange={(e) => handleFieldChange(field.name, e.target.value)}
            placeholder={field.placeholder}
            min={field.min}
            max={field.max}
            step={field.step || 1}
            className={error ? 'input-error' : ''}
          />
        );

      case 'date':
        return (
          <input
            type="date"
            value={value}
            onChange={(e) => handleFieldChange(field.name, e.target.value)}
            className={error ? 'input-error' : ''}
          />
        );

      case 'select':
        return (
          <select
            value={value}
            onChange={(e) => handleFieldChange(field.name, e.target.value)}
            className={error ? 'input-error' : ''}
          >
            <option value="">-- Select {field.label} --</option>
            {field.options.map(option => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        );

      case 'textarea':
        return (
          <textarea
            value={value}
            onChange={(e) => handleFieldChange(field.name, e.target.value)}
            placeholder={field.placeholder}
            rows={4}
            className={error ? 'input-error' : ''}
          />
        );

      default:
        return null;
    }
  };

  return (
    <div className="template-builder">
      <div className="template-selector">
        <label>Select Credential Template</label>
        <select 
          value={templateName} 
          onChange={(e) => handleTemplateChange(e.target.value)}
          className="template-select"
        >
          <option value="">-- Choose a Template --</option>
          {Object.keys(credentialTemplates).map(name => (
            <option key={name} value={name}>
              {credentialTemplates[name].icon} {name}
            </option>
          ))}
        </select>
      </div>

      {template && (
        <div className="template-form">
          <div className="template-info">
            <h3>{template.icon} {template.name}</h3>
            <p className="template-description">{template.description}</p>
            <span className="template-category">Category: {template.category}</span>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-fields">
              {template.fields.map(field => (
                <div key={field.name} className="form-group">
                  <label>
                    {field.label}
                    {field.required && <span className="required">*</span>}
                  </label>
                  {renderField(field)}
                  {errors[field.name] && (
                    <span className="field-error">{errors[field.name]}</span>
                  )}
                </div>
              ))}
            </div>

            <div className="template-actions">
              <button type="submit" className="primary-btn">
                Generate Credential
              </button>
              <button 
                type="button" 
                onClick={() => setFormData({})} 
                className="secondary-btn"
              >
                Clear Form
              </button>
            </div>
          </form>

          {Object.keys(formData).length > 0 && (
            <div className="preview-section">
              <h4>Preview JSON Data:</h4>
              <pre className="json-preview">
                {JSON.stringify(formData, null, 2)}
              </pre>
            </div>
          )}
        </div>
      )}

      {!template && (
        <div className="template-gallery">
          <h3>Available Templates</h3>
          <div className="template-grid">
            {Object.values(credentialTemplates).map(temp => (
              <div 
                key={temp.id} 
                className="template-card"
                onClick={() => handleTemplateChange(temp.name)}
              >
                <div className="template-icon">{temp.icon}</div>
                <h4>{temp.name}</h4>
                <p>{temp.description}</p>
                <span className="template-badge">{temp.category}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <style jsx>{`
        .template-builder {
          background: var(--card-background);
          padding: 20px;
          border-radius: 10px;
          margin: 20px 0;
        }

        .template-selector {
          margin-bottom: 20px;
        }

        .template-select {
          width: 100%;
          padding: 12px;
          border-radius: 6px;
          border: 1px solid rgba(97, 218, 251, 0.3);
          background: rgba(26, 26, 46, 0.5);
          color: #fff;
          font-size: 16px;
        }

        .template-info {
          background: rgba(97, 218, 251, 0.1);
          padding: 15px;
          border-radius: 8px;
          margin-bottom: 20px;
        }

        .template-description {
          margin: 10px 0;
          color: rgba(255, 255, 255, 0.8);
        }

        .template-category {
          display: inline-block;
          padding: 4px 12px;
          background: rgba(97, 218, 251, 0.2);
          border-radius: 12px;
          font-size: 12px;
        }

        .form-fields {
          display: grid;
          gap: 15px;
        }

        .required {
          color: #ff6b6b;
          margin-left: 4px;
        }

        .input-error {
          border-color: #ff6b6b !important;
        }

        .field-error {
          color: #ff6b6b;
          font-size: 12px;
          margin-top: 4px;
          display: block;
        }

        .template-actions {
          display: flex;
          gap: 10px;
          margin-top: 20px;
        }

        .preview-section {
          margin-top: 20px;
          padding: 15px;
          background: rgba(0, 0, 0, 0.3);
          border-radius: 8px;
        }

        .json-preview {
          background: rgba(0, 0, 0, 0.5);
          padding: 15px;
          border-radius: 6px;
          overflow-x: auto;
          color: #61dafb;
          font-size: 13px;
        }

        .template-gallery {
          margin-top: 30px;
        }

        .template-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
          gap: 20px;
          margin-top: 20px;
        }

        .template-card {
          background: rgba(97, 218, 251, 0.1);
          padding: 20px;
          border-radius: 10px;
          cursor: pointer;
          transition: all 0.3s ease;
          border: 2px solid transparent;
        }

        .template-card:hover {
          transform: translateY(-5px);
          border-color: #61dafb;
          box-shadow: 0 10px 30px rgba(97, 218, 251, 0.3);
        }

        .template-icon {
          font-size: 48px;
          text-align: center;
          margin-bottom: 10px;
        }

        .template-card h4 {
          color: #61dafb;
          margin: 10px 0;
          font-size: 18px;
        }

        .template-card p {
          color: rgba(255, 255, 255, 0.7);
          font-size: 14px;
          margin: 10px 0;
        }

        .template-badge {
          display: inline-block;
          padding: 4px 12px;
          background: rgba(97, 218, 251, 0.2);
          border-radius: 12px;
          font-size: 11px;
          color: #61dafb;
        }
      `}</style>
    </div>
  );
}

export default TemplateBuilder;


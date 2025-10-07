/**
 * Credential Templates for standardized credential issuance
 */

export const credentialTemplates = {
  'University Degree': {
    id: 'university-degree',
    name: 'University Degree',
    description: 'Academic degree certification from accredited universities',
    icon: '🎓',
    category: 'Education',
    fields: [
      {
        name: 'studentName',
        label: 'Student Full Name',
        type: 'text',
        required: true,
        placeholder: 'Name',
        validation: (val) => val.length >= 2
      },
      {
        name: 'studentId',
        label: 'Student ID',
        type: 'text',
        required: true,
        placeholder: 'STU-2024-001',
        validation: (val) => /^[A-Z0-9-]+$/.test(val)
      },
      {
        name: 'degree',
        label: 'Degree Type',
        type: 'select',
        required: true,
        options: [
          'Associate Degree',
          'Bachelor of Arts (BA)',
          'Bachelor of Science (BSc)',
          'Master of Arts (MA)',
          'Master of Science (MSc)',
          'Master of Business Administration (MBA)',
          'Doctor of Philosophy (PhD)',
          'Doctor of Medicine (MD)',
          'Juris Doctor (JD)'
        ]
      },
      {
        name: 'major',
        label: 'Major/Field of Study',
        type: 'text',
        required: true,
        placeholder: 'Computer Science'
      },
      {
        name: 'university',
        label: 'University Name',
        type: 'text',
        required: true,
        placeholder: 'Institute of Technology'
      },
      {
        name: 'graduationDate',
        label: 'Graduation Date',
        type: 'date',
        required: true,
        validation: (val) => new Date(val) <= new Date()
      },
      {
        name: 'gpa',
        label: 'GPA (Optional)',
        type: 'number',
        required: false,
        min: 0,
        max: 9.0,
        step: 0.01,
        placeholder: '8.75'
      },
      {
        name: 'honors',
        label: 'Honors/Distinctions',
        type: 'select',
        required: false,
        options: ['None', 'Cum Laude', 'Magna Cum Laude', 'Summa Cum Laude']
      }
    ],
    expiryDefault: 0, // Never expires
    generateSummary: (data) => `${data.degree} in ${data.major} - ${data.university} (${new Date(data.graduationDate).getFullYear()})`
  },

  'Professional Certification': {
    id: 'professional-cert',
    name: 'Professional Certification',
    description: 'Industry certifications and professional licenses',
    icon: '📜',
    category: 'Professional',
    fields: [
      {
        name: 'holderName',
        label: 'Certificate Holder Name',
        type: 'text',
        required: true,
        placeholder: 'Jane Smith'
      },
      {
        name: 'certificationType',
        label: 'Certification Type',
        type: 'text',
        required: true,
        placeholder: 'AWS Certified Solutions Architect'
      },
      {
        name: 'certificationId',
        label: 'Certification ID',
        type: 'text',
        required: true,
        placeholder: 'CERT-2024-12345'
      },
      {
        name: 'issuingOrganization',
        label: 'Issuing Organization',
        type: 'text',
        required: true,
        placeholder: 'Amazon Web Services'
      },
      {
        name: 'issueDate',
        label: 'Issue Date',
        type: 'date',
        required: true
      },
      {
        name: 'expiryDate',
        label: 'Expiry Date',
        type: 'date',
        required: false
      },
      {
        name: 'level',
        label: 'Certification Level',
        type: 'select',
        required: false,
        options: ['Foundational', 'Associate', 'Professional', 'Expert', 'Master']
      }
    ],
    expiryDefault: 730, // 2 years in days
    generateSummary: (data) => `${data.certificationType} - ${data.issuingOrganization}`
  },

  'Employment Verification': {
    id: 'employment',
    name: 'Employment Verification',
    description: 'Proof of employment and work experience',
    icon: '💼',
    category: 'Employment',
    fields: [
      {
        name: 'employeeName',
        label: 'Employee Name',
        type: 'text',
        required: true,
        placeholder: 'Name'
      },
      {
        name: 'employeeId',
        label: 'Employee ID',
        type: 'text',
        required: true,
        placeholder: 'EMP-2024-001'
      },
      {
        name: 'companyName',
        label: 'Company Name',
        type: 'text',
        required: true,
        placeholder: 'Tech Corp Inc.'
      },
      {
        name: 'position',
        label: 'Job Title/Position',
        type: 'text',
        required: true,
        placeholder: 'Senior Software Engineer'
      },
      {
        name: 'department',
        label: 'Department',
        type: 'text',
        required: false,
        placeholder: 'Engineering'
      },
      {
        name: 'startDate',
        label: 'Start Date',
        type: 'date',
        required: true
      },
      {
        name: 'endDate',
        label: 'End Date (leave blank if current)',
        type: 'date',
        required: false
      },
      {
        name: 'employmentType',
        label: 'Employment Type',
        type: 'select',
        required: true,
        options: ['Full-time', 'Part-time', 'Contract', 'Internship', 'Freelance']
      },
      {
        name: 'salary',
        label: 'Annual Salary (Optional)',
        type: 'number',
        required: false,
        placeholder: '100000'
      }
    ],
    expiryDefault: 0,
    generateSummary: (data) => `${data.position} at ${data.companyName} (${new Date(data.startDate).getFullYear()})`
  },

  'Medical License': {
    id: 'medical-license',
    name: 'Medical License',
    description: 'Healthcare professional licenses and certifications',
    icon: '⚕️',
    category: 'Healthcare',
    fields: [
      {
        name: 'physicianName',
        label: 'Physician Name',
        type: 'text',
        required: true,
        placeholder: 'Dr. Emily Chen'
      },
      {
        name: 'licenseNumber',
        label: 'License Number',
        type: 'text',
        required: true,
        placeholder: 'MD-2024-12345'
      },
      {
        name: 'licenseType',
        label: 'License Type',
        type: 'select',
        required: true,
        options: [
          'Medical Doctor (MD)',
          'Doctor of Osteopathic Medicine (DO)',
          'Registered Nurse (RN)',
          'Nurse Practitioner (NP)',
          'Physician Assistant (PA)',
          'Pharmacist',
          'Dentist (DDS/DMD)',
          'Psychologist'
        ]
      },
      {
        name: 'specialization',
        label: 'Specialization',
        type: 'text',
        required: false,
        placeholder: 'Cardiology'
      },
      {
        name: 'issuingBoard',
        label: 'Issuing Medical Board',
        type: 'text',
        required: true,
        placeholder: 'State Medical Board of California'
      },
      {
        name: 'issueDate',
        label: 'Issue Date',
        type: 'date',
        required: true
      },
      {
        name: 'expiryDate',
        label: 'Expiry Date',
        type: 'date',
        required: true
      },
      {
        name: 'boardCertified',
        label: 'Board Certified',
        type: 'select',
        required: true,
        options: ['Yes', 'No']
      }
    ],
    expiryDefault: 730,
    generateSummary: (data) => `${data.licenseType} - License #${data.licenseNumber}`
  },

  'Identity Verification': {
    id: 'identity',
    name: 'Identity Verification',
    description: 'Government-issued identity verification',
    icon: '🆔',
    category: 'Identity',
    fields: [
      {
        name: 'fullName',
        label: 'Full Legal Name',
        type: 'text',
        required: true,
        placeholder: 'John Michael Doe'
      },
      {
        name: 'dateOfBirth',
        label: 'Date of Birth',
        type: 'date',
        required: true,
        validation: (val) => new Date(val) < new Date()
      },
      {
        name: 'nationality',
        label: 'Nationality',
        type: 'text',
        required: true,
        placeholder: 'United States'
      },
      {
        name: 'idType',
        label: 'ID Type',
        type: 'select',
        required: true,
        options: ['Passport', 'National ID', 'Driver License', 'Residence Permit']
      },
      {
        name: 'idNumber',
        label: 'ID Number',
        type: 'text',
        required: true,
        placeholder: 'P12345678'
      },
      {
        name: 'issuingCountry',
        label: 'Issuing Country',
        type: 'text',
        required: true,
        placeholder: 'United States'
      },
      {
        name: 'issueDate',
        label: 'Issue Date',
        type: 'date',
        required: true
      },
      {
        name: 'expiryDate',
        label: 'Expiry Date',
        type: 'date',
        required: true
      }
    ],
    expiryDefault: 3650, // 10 years
    generateSummary: (data) => `${data.idType} - ${data.nationality}`
  },

  'Training Certificate': {
    id: 'training',
    name: 'Training Certificate',
    description: 'Completion certificates for training programs and courses',
    icon: '📖',
    category: 'Education',
    fields: [
      {
        name: 'participantName',
        label: 'Participant Name',
        type: 'text',
        required: true,
        placeholder: 'Sarah Williams'
      },
      {
        name: 'courseName',
        label: 'Course/Training Name',
        type: 'text',
        required: true,
        placeholder: 'Advanced Cybersecurity Training'
      },
      {
        name: 'courseCode',
        label: 'Course Code',
        type: 'text',
        required: false,
        placeholder: 'CYB-301'
      },
      {
        name: 'trainingProvider',
        label: 'Training Provider',
        type: 'text',
        required: true,
        placeholder: 'Security Training Institute'
      },
      {
        name: 'completionDate',
        label: 'Completion Date',
        type: 'date',
        required: true
      },
      {
        name: 'duration',
        label: 'Training Duration (hours)',
        type: 'number',
        required: false,
        placeholder: '40'
      },
      {
        name: 'score',
        label: 'Final Score (%)',
        type: 'number',
        required: false,
        min: 0,
        max: 100,
        placeholder: '95'
      },
      {
        name: 'status',
        label: 'Completion Status',
        type: 'select',
        required: true,
        options: ['Passed', 'Passed with Distinction', 'Completed', 'Certified']
      }
    ],
    expiryDefault: 365,
    generateSummary: (data) => `${data.courseName} - ${data.trainingProvider}`
  }
};

/**
 * Get template by name or ID
 */
export const getTemplate = (nameOrId) => {
  return credentialTemplates[nameOrId] || 
         Object.values(credentialTemplates).find(t => t.id === nameOrId);
};

/**
 * Get all template names
 */
export const getTemplateNames = () => {
  return Object.keys(credentialTemplates);
};

/**
 * Get templates by category
 */
export const getTemplatesByCategory = (category) => {
  return Object.values(credentialTemplates).filter(t => t.category === category);
};

/**
 * Validate credential data against template
 */
export const validateCredentialData = (templateName, data) => {
  const template = credentialTemplates[templateName];
  if (!template) {
    return { valid: false, errors: ['Template not found'] };
  }

  const errors = [];
  
  template.fields.forEach(field => {
    const value = data[field.name];
    
    // Check required fields
    if (field.required && (!value || value.toString().trim() === '')) {
      errors.push(`${field.label} is required`);
      return;
    }
    
    // Run custom validation
    if (value && field.validation && !field.validation(value)) {
      errors.push(`${field.label} is invalid`);
    }
    
    // Type-specific validation
    if (value) {
      switch (field.type) {
        case 'number':
          if (isNaN(value)) {
            errors.push(`${field.label} must be a number`);
          }
          if (field.min !== undefined && value < field.min) {
            errors.push(`${field.label} must be at least ${field.min}`);
          }
          if (field.max !== undefined && value > field.max) {
            errors.push(`${field.label} must be at most ${field.max}`);
          }
          break;
        case 'date':
          if (isNaN(new Date(value).getTime())) {
            errors.push(`${field.label} must be a valid date`);
          }
          break;
      }
    }
  });

  return {
    valid: errors.length === 0,
    errors
  };
};

/**
 * Generate credential JSON from template and form data
 */
export const generateCredentialFromTemplate = (templateName, formData) => {
  const template = credentialTemplates[templateName];
  if (!template) {
    throw new Error('Template not found');
  }

  const validation = validateCredentialData(templateName, formData);
  if (!validation.valid) {
    throw new Error(`Validation failed: ${validation.errors.join(', ')}`);
  }

  const credential = {
    '@context': 'https://www.w3.org/2018/credentials/v1',
    type: ['VerifiableCredential', template.id],
    credentialSubject: { ...formData },
    issuanceDate: new Date().toISOString(),
    ...formData
  };

  return credential;
};

export default credentialTemplates;


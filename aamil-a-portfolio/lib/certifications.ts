export type Certification = {
  id: string;
  title: string;
  issuer: string;
  focus: string;
  /** Short mark shown inside the card badge. */
  mark: string;
  /**
   * Certificate image in `public/`.
   * Upload the file with this exact name, or change this path to match your file.
   * A missing file is handled by the viewer with a "coming soon" message.
   */
  image: string;
  /**
   * Add the real verification URL when available.
   * Do not add credential IDs, dates or grades until they are confirmed.
   */
  verificationUrl: string | null;
  credentialId: string | null;
  issueDate: string | null;
  pendingDetails?: boolean;
  pendingLabel?: string;
  size?: 'lg' | 'md';
};

/**
 * Central certificate gallery configuration.
 * Images live in `public/images/certifications/`.
 */
export const CERTIFICATIONS: Certification[] = [
  {
    id: 'aws-cloud-practitioner',
    title: 'AWS Certified Cloud Practitioner',
    issuer: 'Amazon Web Services',
    focus: 'Cloud concepts, AWS services, security and cost fundamentals.',
    mark: 'AWS',
    image: '/images/certifications/aws-cloud-practitioner.jpg',
    verificationUrl: null,
    credentialId: null,
    issueDate: null,
    size: 'lg',
  },
  {
    id: 'harvard-cs50-python',
    title: 'CS50 Introduction to Programming with Python',
    issuer: 'Harvard University · CS50',
    focus: 'Programming fundamentals, problem solving and Python.',
    mark: 'CS',
    image: '/images/certifications/harvard-cs50-python.jpg',
    verificationUrl: null,
    credentialId: null,
    issueDate: null,
    size: 'lg',
  },
  {
    id: 'google-cybersecurity',
    title: 'Google Cybersecurity Certificate',
    issuer: 'Google',
    focus: 'Security foundations, risk and defensive practices.',
    mark: 'G',
    image: '/images/certifications/google-cybersecurity.jpg',
    verificationUrl: null,
    credentialId: null,
    issueDate: null,
    size: 'md',
  },
  {
    id: 'cisco-ccst',
    title: 'Cisco CCST',
    issuer: 'Cisco',
    focus: 'Entry-level networking and technical support foundations.',
    mark: 'CC',
    image: '/images/certifications/cisco-ccst.jpg',
    verificationUrl: null,
    credentialId: null,
    issueDate: null,
    size: 'md',
  },
  {
    id: 'infosys-certification',
    title: 'Infosys Certification',
    issuer: 'Infosys',
    focus: 'Exact course title to be verified and added.',
    mark: 'In',
    image: '/images/certifications/infosys-certification.jpg',
    verificationUrl: null,
    credentialId: null,
    issueDate: null,
    pendingDetails: true,
    pendingLabel: 'Course title to be verified',
    size: 'md',
  },
];

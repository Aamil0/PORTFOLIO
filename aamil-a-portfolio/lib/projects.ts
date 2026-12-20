export type ProjectId = 'pose-cam' | 'weather-anomaly' | 'hersafe' | 'cropdoc';

export type ProjectStep = {
  title: string;
  description: string;
};

export type Project = {
  id: ProjectId;
  index: string;
  title: string;
  shortTitle: string;
  category: string;
  categoryShort: string;
  summary: string;
  description: string;
  problem: string;
  solution: string;
  features: string[];
  stack: string[];
  contribution: string;
  steps: ProjectStep[];
  note?: string;
  github?: string;
  demo?: string;
};

export const PROJECTS: Project[] = [
  {
    id: 'pose-cam',
    index: '01',
    title: 'POSE CAM',
    shortTitle: 'Pose Cam',
    category: 'AI / Computer Vision / Photography Assistance',
    categoryShort: 'Computer Vision',
    summary:
      'An AI-powered camera assistant that helps beginner photographers frame better shots.',
    description:
      'POSE CAM is an AI camera assistant for beginner photographers. It reads the live camera view, detects the human pose and turns what it sees into simple, practical guidance.',
    problem:
      'Beginner photographers often struggle to judge framing, pose and camera angle while shooting. The gap is not the camera — it is real-time guidance that is easy to understand.',
    solution:
      'POSE CAM guides the photographer beside the viewfinder. It detects the pose, checks composition and suggests a camera angle, so a beginner can see what to adjust while framing the shot.',
    features: [
      'Human pose detection',
      'Photography composition assistance',
      'Camera angle suggestions',
      'Live camera interaction',
      'Visual guidance for beginners',
    ],
    stack: ['Python', 'Computer Vision', 'Pose Detection', 'React', 'Camera Interface'],
    contribution:
      'Built the concept and core guidance flow: pose detection, composition feedback, camera-angle suggestions and the live visual interface.',
    steps: [
      {
        title: 'Frame the shot',
        description:
          'The camera captures a live view of the scene and places the subject inside the working frame.',
      },
      {
        title: 'Detect the pose',
        description:
          'Keypoints map the head, shoulders, elbows, wrists, hips, knees and ankles to understand the subject’s posture.',
      },
      {
        title: 'Read the composition',
        description:
          'Guide lines and subject position show how the frame is balanced, so placement is easy to judge at a glance.',
      },
      {
        title: 'Suggest an angle',
        description:
          'The assistant recommends a better camera position or angle for a stronger photograph.',
      },
    ],
    note:
      'POSE CAM is a guidance assistant for beginners. It does not replace practice or professional photography advice.',
  },
  {
    id: 'weather-anomaly',
    index: '02',
    title: 'WEATHER ANOMALY DETECTION',
    shortTitle: 'Weather Anomaly Detection',
    category: 'Smart India Hackathon / Weather Analytics / Anomaly Detection',
    categoryShort: 'Weather Analytics',
    summary:
      'A weather analytics system that finds unusual deviations and signals abnormal changes.',
    description:
      'A system that finds drastic deviations and unusual changes in weather parameters. It monitors readings, learns normal patterns and brings abnormal variations to attention before they are lost in rows of data.',
    problem:
      'Weather readings can move far from their normal range. A sudden deviation is easy to miss in raw numbers, and a late warning is less useful than an early one.',
    solution:
      'The system continuously watches weather parameters, compares new values against normal patterns, flags abnormal deviations, visualises the change and raises an alert when something unusual appears.',
    features: [
      'Weather data monitoring',
      'Deviation identification',
      'Anomaly detection',
      'Abnormal-value signalling',
      'Weather-change visualisation',
      'Alerting mechanisms',
    ],
    stack: ['Python', 'Weather Data', 'Data Analysis', 'Visualization', 'Alerting'],
    contribution:
      'Developed the anomaly detection concept for the Smart India Hackathon: monitoring the data flow, identifying deviations, shaping the visualisation and defining the alert response.',
    steps: [
      {
        title: 'Monitor the stream',
        description:
          'Weather parameters arrive as a continuous stream of readings from different sources.',
      },
      {
        title: 'Learn the normal range',
        description:
          'Normal weather patterns form a baseline band. The system watches how far each new reading sits from that band.',
      },
      {
        title: 'Flag the deviation',
        description:
          'A sharp, unusual change is isolated from normal variation and marked as an anomaly.',
      },
      {
        title: 'Signal an alert',
        description:
          'The anomaly is highlighted on the visualisation and an alert is generated for review.',
      },
    ],
    note:
      'Developed for the Smart India Hackathon. The diagram explains the system concept and does not represent a competition result.',
  },
  {
    id: 'hersafe',
    index: '03',
    title: 'HERSAFE',
    shortTitle: 'HerSafe',
    category: "Women's Safety / Accessibility / Emergency Assistance",
    categoryShort: 'Safety & Access',
    summary:
      'A safety companion that puts location sharing and emergency help within easy reach.',
    description:
      'HERSAFE is a safety app for women and differently abled users. It keeps help close with one-tap SOS, clear location sharing and simple, accessible interactions.',
    problem:
      'In an unsafe or difficult situation, reaching trusted people quickly can be hard. Sharing a location should not depend on navigating a complicated interface, especially for women and differently abled users.',
    solution:
      'HERSAFE offers a direct SOS action, shares the user’s location while the app is active, and sends an alert with location details to chosen emergency contacts. The flow is kept simple and accessible from the first screen.',
    features: [
      'Location sharing',
      'Location access while the app is active',
      'Emergency SOS button',
      'Emergency contact notification',
      'Location-based assistance',
      'Accessibility-oriented design',
    ],
    stack: ['React', 'Location Services', 'Mobile Web', 'Notification Flow', 'Accessible UI'],
    contribution:
      'Designed and built the safety workflow: the SOS trigger, active-app location sharing, emergency contact alerts and an accessibility-minded interface.',
    steps: [
      {
        title: 'Share location',
        description:
          'With location access enabled, the app places the user on the map and prepares their location for trusted contacts.',
      },
      {
        title: 'Track while active',
        description:
          'Location is refreshed while the application is active and in use. The app does not claim continuous background tracking.',
      },
      {
        title: 'Activate SOS',
        description:
          'One clear button starts the emergency workflow without extra steps or confusing menus.',
      },
      {
        title: 'Notify contacts',
        description:
          'Emergency contacts receive an alert with the user’s location details so they can respond.',
      },
    ],
    note:
      'Location is shared only while the app is active and location access is enabled. HERSAFE is an assistance tool, not a guarantee of emergency response, and it does not track location in the background unless that capability is added and verified.',
  },
  {
    id: 'cropdoc',
    index: '04',
    title: 'CROPDOC',
    shortTitle: 'CropDoc',
    category: 'Artificial Intelligence / Agriculture / Computer Vision',
    categoryShort: 'Agri AI',
    summary:
      'An AI-powered crop assistant that reads a leaf image and suggests affordable care.',
    description:
      'CROPDOC analyses crop images and provides affordable treatment recommendations. A farmer uploads a crop photo, answers a few quick questions and receives a likely disease, treatment options with rough costs and simple care advice.',
    problem:
      'Crop diseases can reduce yield, and expert agricultural advice is not always easy to reach or afford. A farmer needs a clear first opinion without a costly consultation.',
    solution:
      'CROPDOC reads an uploaded crop image, identifies likely disease patterns and recommends affordable treatment options. Guidance starts with a simple phone photo.',
    features: [
      'Crop image upload',
      'Image analysis',
      'Disease identification',
      'Treatment suggestions',
      'Affordable treatment recommendations',
      'Agricultural assistance',
      'English and Tamil answers with voice input and read-aloud',
      'A crop diary saved on the user’s device',
    ],
    stack: ['JavaScript', 'Node.js', 'HTML / CSS', 'Claude API', 'Image Processing'],
    contribution:
      'Built the end-to-end app: crop upload and image flow, question-based context, AI analysis, affordable treatment tiers, bilingual responses and the local crop diary.',
    github: 'https://github.com/Aamil0/cropdoc',
    steps: [
      {
        title: 'Capture or upload',
        description:
          'The farmer takes or uploads a photo of the affected crop and answers a few quick questions.',
      },
      {
        title: 'Read the image',
        description:
          'The image is prepared and scanned for visual patterns such as spots, discolouration and leaf damage.',
      },
      {
        title: 'Identify the likely disease',
        description:
          'The analysis matches the findings to a likely crop disease and explains what it sees.',
      },
      {
        title: 'Suggest affordable care',
        description:
          'Treatment options are grouped from low-cost to stronger care, with rough costs and simple next steps.',
      },
    ],
    note:
      'CROPDOC is an AI agricultural assistance concept. Treatment suggestions are guidance only and should be confirmed with qualified agricultural experts before use.',
  },
];

export function getProject(id: ProjectId): Project {
  return PROJECTS.find((project) => project.id === id) ?? PROJECTS[0];
}

export function getAdjacentProject(id: ProjectId, direction: 1 | -1): Project {
  const index = PROJECTS.findIndex((project) => project.id === id);
  const nextIndex = (index + direction + PROJECTS.length) % PROJECTS.length;
  return PROJECTS[nextIndex];
}

export function parseProjectHash(hash: string): ProjectId | null {
  const match = hash.match(/^#project\/([a-z-]+)$/);
  if (!match) return null;
  const id = match[1] as ProjectId;
  return PROJECTS.some((project) => project.id === id) ? id : null;
}

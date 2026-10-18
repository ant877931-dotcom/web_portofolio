export const featuredProjects = [
  {
    id: 'aeroponic-system',
    title: 'AI-Driven Aeroponic System',
    description: 'An automated aeroponic system that uses computer vision to monitor pakcoy health and detect diseases, connected to a real-time web dashboard.',
    problem: 'Manual inspection of pakcoy in aeroponic setups is time-consuming and often catches disease symptoms too late to prevent crop loss.',
    built: [
      'Trained and deployed computer vision models to classify leaf health and spot early signs of disease',
      'Wrote Python processing pipelines to handle image capture, inference, and telemetry transmission',
      'Connected telemetry and status updates to a real-time Firebase backend and dashboard interface'
    ],
    technologies: ['Python', 'Computer Vision', 'OpenCV', 'Firebase', 'IoT'],
    githubUrl: 'https://github.com/ant877931-dotcom'
  },
  {
    id: 'video-pipeline',
    title: 'Automated Video Pipeline',
    description: 'A Python automation script that uses MoviePy and FFmpeg to crop videos to vertical format, remove audio background noise, and render finished clips.',
    problem: 'Manually cropping horizontal footage to 9:16 vertical video and cleaning audio background noise for multiple clips is repetitive and slow.',
    built: [
      'Automated 9:16 vertical video composition with intelligent center-cropping',
      'Configured FFmpeg afftdn audio noise filtering to remove background hiss while preserving voice clarity',
      'Added smooth crossfade transitions between scene cuts and automated batch rendering'
    ],
    technologies: ['Python', 'MoviePy', 'FFmpeg', 'Audio Processing'],
    githubUrl: 'https://github.com/ant877931-dotcom'
  },
  {
    id: 'smart-attendance-rfid',
    title: 'Smart Attendance & RFID',
    description: 'A student attendance system that scans RFID cards and logs attendance records directly to a Supabase database.',
    problem: 'Paper-based and manual attendance tracking is slow and prone to recording errors.',
    built: [
      'Configured microcontrollers and RFID reader hardware to scan student identification cards',
      'Wrote embedded logic to validate card scans and prevent duplicate check-ins',
      'Logged structured attendance records with timestamps directly into Supabase tables via API'
    ],
    technologies: ['RFID', 'Supabase', 'C++', 'IoT', 'Hardware Integration'],
    githubUrl: 'https://github.com/ant877931-dotcom'
  }
];

export const additionalProjects = [
  {
    id: 'hydroponik-monitoring',
    title: 'Hydroponik Monitoring',
    description: 'Environmental monitoring interface for tracking nutrient delivery, pH levels, and telemetry in hydroponic systems.',
    technologies: ['IoT', 'Sensors', 'Telemetry', 'C++'],
    githubUrl: 'https://github.com/ant877931-dotcom'
  },
  {
    id: 'smart-grid-control',
    title: 'Smart Grid Control',
    description: 'Control and load monitoring interface designed for automated power distribution and telemetry tracking.',
    technologies: ['Automation', 'Control Systems', 'Hardware'],
    githubUrl: 'https://github.com/ant877931-dotcom'
  },
  {
    id: 'iot-fuzzy-logic',
    title: 'IoT Fuzzy Logic',
    description: 'Embedded rule-based decision processing and fuzzy inference algorithms for real-time sensor actuation.',
    technologies: ['Fuzzy Logic', 'Embedded C++', 'Actuators'],
    githubUrl: 'https://github.com/ant877931-dotcom'
  },
  {
    id: 'e-food',
    title: 'E-Food',
    description: 'Structured food ordering and inventory web application connecting frontend customer ordering with item catalogs.',
    technologies: ['Web Application', 'Frontend', 'REST APIs'],
    githubUrl: 'https://github.com/ant877931-dotcom'
  },
  {
    id: 'grip-monitoring',
    title: 'Grip Monitoring',
    description: 'Sensor-based grip force measurement and telemetry visualization interface for tactile pressure feedback.',
    technologies: ['Sensors', 'Data Acquisition', 'Hardware'],
    githubUrl: 'https://github.com/ant877931-dotcom'
  }
];

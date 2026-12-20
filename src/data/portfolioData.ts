export interface NavItem {
  id: string;
  label: string;
}

export interface ExplorationInterest {
  number: string;
  title: string;
  subtitle: string;
  description: string;
  focusAreas: string[];
}

export interface ProjectItem {
  id: string;
  number: string;
  title: string;
  shortTitle?: string;
  category: string;
  projectType: 'Personal Project' | 'Team Project';
  status: 'Live' | 'Live Demo' | 'In Development';
  description: string;
  details: string[];
  liveUrl?: string;
  githubUrl?: string;
  screenshotPath?: string;
  screenshotAlt?: string;
  note?: string;
}

export interface SkillGroup {
  category: string;
  items: {
    name: string;
    note?: string;
    iconKey: 'python' | 'c' | 'cpp' | 'java' | 'github' | 'database';
  }[];
}

export interface EducationEntry {
  degree: string;
  field: string;
  institution: string;
  location: string;
  affiliation: string;
  semester: string;
  expectedGraduation: string;
}

export interface CredentialItem {
  id: string;
  title: string;
  issuer: string;
  issued: string;
  validThrough?: string;
  type: string;
  group: 'featured' | 'certification' | 'participation';
  format?: string;
  achievement?: string;
  description: string;
  imagePath?: string;
  imageAlt?: string;
  verificationUrl?: string;
  certificateId?: string;
  note?: string;
  scrollCode: string;
  scrollLabel: string;
}

export interface CreativeDiscipline {
  id: string;
  title: string;
  jpMotif: string;
  description: string;
  entries: {
    id: string;
    title: string;
    caption: string;
    imagePath?: string;
    textExcerpt?: string;
  }[];
}

export const PORTFOLIO_DATA = {
  owner: {
    name: 'Vaibhav Verma',
    firstName: 'Vaibhav',
    lastName: 'Verma',
    greeting: "HELLO, I'M",
    identity: 'AI & ML Student · Aspiring AI Researcher',
    supportingStatement: 'Currently learning, experimenting, and figuring things out.',
    signatureStatement: 'Exploring intelligence, one question at a time.',
    footerTagline: 'Learning. Exploring. Creating.',
    portraitPath: '/assets/aistudio/file_00000000c2e4820b9584c3053f5f0a8a_fb657fbf.png',
    portraitAlt: 'Portrait of Vaibhav Verma in formal black blazer and white shirt',
    location: 'Bhopal, Madhya Pradesh',
    careerGoal:
      'To become an AI researcher and explore the development of intelligent systems.',
    landscapeImagePath: '/assets/aistudio/file_00000000e92c8210b4b6028ba4841ded_58b02909.png',
    introBackdropPath: '/assets/aistudio/file_0000000006b88210b096cb8e0e2c6113_7116fa55.png',
  },

  // Toggle public email display to true once public publication is explicitly approved
  contactConfig: {
    showPublicEmail: false,
    email: 'vaibhavv75995@gmail.com',
    gmailComposeUrl: 'https://mail.google.com/mail/?view=cm&fs=1&to=vaibhavv75995@gmail.com',
    github: 'https://github.com/vaibhavv0808',
    linkedin: 'https://www.linkedin.com/in/vaibhav-verma-v0808',
    supportingText:
      'Open to learning, meaningful conversations, technical collaboration, and opportunities to explore artificial intelligence.',
  },

  navigation: [
    { id: 'home', label: 'Home' },
    { id: 'about', label: 'About' },
    { id: 'exploration', label: 'Exploration' },
    { id: 'projects', label: 'Projects' },
    { id: 'skills', label: 'Skills' },
    { id: 'education', label: 'Education' },
    { id: 'credentials', label: 'Credentials' },
    { id: 'beyond-code', label: 'Beyond Code' },
    { id: 'contact', label: 'Contact' },
  ] as NavItem[],

  aboutParagraphs: [
    "I'm a B.Tech CSE (AI & ML) student, currently exploring Artificial Intelligence, Machine Learning and Generative AI.",
    "I'm curious about how AI actually works and how it can be used to solve real-world problems. Right now, I'm mainly focused on understanding the basics, trying out new things, and improving my technical skills along the way.",
    "I'm also starting to work on practical projects so I can turn what I learn into something useful.",
    'Currently learning, experimenting, and figuring things out.',
  ],

  explorationInterests: [
    {
      number: '01',
      title: 'Generative AI',
      subtitle: 'Learning Interest',
      description:
        'Exploring the fundamentals of generative models and how artificial intelligence can create meaningful and useful outputs.',
      focusAreas: ['Foundational concepts', 'Prompting & workflows', 'Practical applications'],
    },
    {
      number: '02',
      title: 'Artificial General Intelligence (AGI)',
      subtitle: 'Conceptual Exploration',
      description:
        'Developing an understanding of general-purpose intelligence, reasoning, learning, and the long-term possibilities of intelligent systems.',
      focusAreas: ['Reasoning & learning', 'Generalization', 'Long-term AI questions'],
    },
    {
      number: '03',
      title: 'Web Development',
      subtitle: 'Building Practice',
      description:
        'Exploring how modern web technologies can transform technical ideas into practical and accessible digital experiences.',
      focusAreas: ['Interactive interfaces', 'Browser-based tools', 'Usable design'],
    },
  ] as ExplorationInterest[],

  projects: [
    {
      id: 'sandip-cpp-studio',
      number: '01',
      title: 'Sandip C++ Studio',
      category: 'Programming and Web Development',
      projectType: 'Personal Project',
      status: 'Live',
      description:
        'A web-based platform focused on C and C++ programming and practice, allowing students to write, run, and experiment with code directly in the browser.',
      details: [
        'Supports C (GCC / GNU17) and C++ (G++ / GNU++20) modes with an interactive editor and output console.',
        'Includes one-click code snippets (printf, scanf, for, array, vector, cout/cin), Zen Mode, and file download.',
        'Built with student learning in mind, featuring light/dark themes and resizable editor panels.',
      ],
      liveUrl: 'https://sandip-cpp-studio.vercel.app/',
      screenshotPath: '/assets/projects/sandip-cpp-studio.png',
      screenshotAlt: 'Screenshot of Sandip C++ Studio live web editor and output console',
    },
    {
      id: 'netra-smartlight-ai',
      number: '02',
      title: 'NETRA — MP SmartLight AI',
      shortTitle: 'NETRA',
      category: 'AI and Smart City Infrastructure',
      projectType: 'Team Project',
      status: 'Live Demo',
      description:
        'A dashboard-based team project exploring intelligent streetlight monitoring and management across Madhya Pradesh through simulated operational scenarios.',
      details: [
        'Displayed live as MP SmartLight AI — Madhya Pradesh Streetlight Command Center, built on an interactive OpenStreetMap / Leaflet view.',
        'Models 10 demonstration monitoring zones with simulation scenarios covering normal operation, rain dimming, fault alerts, and ESP32/MQTT prototype status.',
        'Includes sections for fault management, energy analytics, live event timeline, and prototype control.',
      ],
      liveUrl: 'https://netra-ai-dashboard-cyan.vercel.app/',
      screenshotPath: '/assets/projects/netra-smartlight.png',
      screenshotAlt: 'Screenshot of NETRA — MP SmartLight AI statewide map demonstration dashboard',
      note: 'Demonstration prototype using simulated statewide data; not officially deployed by any government body.',
    },
    {
      id: 'yojana-setu',
      number: '03',
      title: 'Yojana Setu (योजना सेतु)',
      category: 'Digital Solutions',
      projectType: 'Personal Project',
      status: 'In Development',
      description: 'Currently working on this project.',
      details: [],
      note: 'Details, architecture, and previews will be shared once the project reaches a reviewable milestone.',
    },
  ] as ProjectItem[],

  skillGroups: [
    {
      category: 'Programming Languages',
      items: [
        { name: 'Python', iconKey: 'python' },
        { name: 'C', iconKey: 'c' },
        { name: 'C++', iconKey: 'cpp' },
        { name: 'Java', iconKey: 'java' },
      ],
    },
    {
      category: 'Development Tools',
      items: [{ name: 'GitHub', iconKey: 'github' }],
    },
    {
      category: 'Database Skills',
      items: [
        {
          name: 'Database Management',
          note: 'Foundational Level',
          iconKey: 'database',
        },
      ],
    },
  ] as SkillGroup[],

  education: [
    {
      degree: 'B.Tech',
      field: 'Computer Science and Engineering (AI & ML)',
      institution: 'Sagar Institute of Science Technology and Research, Bhopal',
      location: 'Bhopal, Madhya Pradesh',
      affiliation: 'RGPV',
      semester: '3rd Semester',
      expectedGraduation: '2029',
    },
  ] as EducationEntry[],

  credentials: [
    {
      id: 'openai-ai-foundations',
      scrollCode: '01',
      scrollLabel: 'AI Foundations',
      title: 'AI Foundations',
      issuer: 'OpenAI Academy',
      issued: '2 August 2026',
      type: 'Course Completion Certificate',
      group: 'certification',
      certificateId: 'y8npvf2nys',
      verificationUrl: 'https://academy.openai.com/public/certificate/y8npvf2nys',
      description:
        'Course completion certificate covering core foundations of artificial intelligence through OpenAI Academy.',
      imagePath:
        '/assets/aistudio/Screenshot_2026-08-02-11-13-54-50_40deb401b9ffe8e1df2f1cc5ba480b12_23faf6ca.jpg',
      imageAlt: 'OpenAI Academy AI Foundations Course Completion Certificate',
    },
    {
      id: 'google-coursera-intro-ai',
      scrollCode: '02',
      scrollLabel: 'Google AI',
      title: 'Introduction to AI',
      issuer: 'Google through Coursera',
      issued: '21 November 2026',
      type: 'Course Certificate',
      group: 'certification',
      verificationUrl: 'https://coursera.org/verify/05QSKEPIHSWN',
      description:
        'Online course certificate authorized by Google and offered through Coursera introducing core concepts in artificial intelligence.',
      imagePath: '/assets/aistudio/1795293651070_0a61d423.jpg',
      imageAlt: 'Google Coursera Introduction to AI Course Certificate',
    },
    {
      id: 'gemini-certified-student',
      scrollCode: '03',
      scrollLabel: 'Gemini Cert.',
      title: 'Gemini Certified Student — University',
      issuer: 'Google for Education',
      issued: '04/09/2026',
      validThrough: '04/09/2029',
      type: 'Certification',
      group: 'certification',
      description:
        'Qualification awarded by Google for Education for demonstrating foundational knowledge, skills, and competencies needed to use Google AI.',
      imagePath: '/assets/aistudio/1790015302234_bfbf0cb0.jpg',
      imageAlt: 'Google for Education Gemini Certified Student University Certificate',
    },
    {
      id: 'shinchan-hackathon-2026',
      scrollCode: '04',
      scrollLabel: 'Shinchan 100',
      title: 'Shinchan Online Hackathon 2026',
      issuer: 'Devengers',
      issued: '31 October – 1 November 2026',
      type: 'Certificate of Achievement',
      group: 'featured',
      achievement: 'Top 100',
      format: '24-hour online hackathon',
      description:
        'Secured a position in the Top 100 during the 24-hour online hackathon organized by Devengers in recognition of problem-solving, creativity, and technical execution.',
      imagePath: '/assets/aistudio/IMG_20261102_134134_11ab9b36.png',
      imageAlt: 'Certificate of Achievement for Top 100 in Shinchan Online Hackathon 2026 by Devengers',
    },
    {
      id: 'codeverse-2-vit-bhopal',
      scrollCode: '05',
      scrollLabel: 'Codeverse 2.0',
      title: 'Codeverse 2.0',
      issuer: 'Metaversity, VIT Bhopal University',
      issued: '28–29 November 2026',
      type: 'Certificate of Participation',
      group: 'participation',
      description:
        'Participated in Codeverse 2.0 organized by Metaversity — Metaverse Club, VIT Bhopal University.',
      imagePath: '/assets/aistudio/1797189278899_1ba2adcf.png',
      imageAlt: 'Codeverse 2.0 Participation Certificate from Metaversity VIT Bhopal',
    },
    {
      id: 'ai-quiz-off-2026',
      scrollCode: '06',
      scrollLabel: 'AI Quiz Off',
      title: 'AI Quiz Off 2026',
      issuer: 'Devengers',
      issued: '2026',
      type: 'Certificate of Participation',
      group: 'participation',
      description:
        'Participated in the ChatGPT AI QuizOff organized by Devengers representing Sagar Institute of Science Technology and Research.',
      imagePath: '/assets/aistudio/1795293643612_aab25f23.jpg',
      imageAlt: 'AI Quiz Off 2026 Participation Certificate by Devengers',
    },
    {
      id: 'sistec-innovation-hackathon',
      scrollCode: '07',
      scrollLabel: 'SISTec Hack',
      title: 'SISTec Innovation Hackathon',
      issuer: 'SISTec',
      issued: 'Year to be confirmed',
      type: 'Participation',
      group: 'participation',
      description:
        'Participated in the SISTec Innovation Hackathon. The official event title and year will be finalized when the digital copy is catalogued.',
      note: 'Physical certificate available · Digital certificate is currently unavailable.',
    },
    {
      id: 'nasscom-gen-ai-sfj',
      scrollCode: '08',
      scrollLabel: 'GEN AI',
      title: 'GEN AI NASSCOM',
      issuer: 'SFJ · NASSCOM',
      issued: '1/8/2026',
      type: 'Certificate of Completion',
      group: 'certification',
      description:
        'Cleared the assessment on GEN AI NASSCOM, aligned with competency standards developed by NASSCOM in collaboration with industry.',
      imagePath: '/assets/aistudio/certificate-CERT-1785558448942_21d3bc32.png',
      imageAlt: 'SFJ GEN AI NASSCOM Certificate of Completion',
    },
  ] as CredentialItem[],

  beyondCode: [
    {
      id: 'art-sketching',
      title: 'Art & Sketching',
      jpMotif: '墨',
      description:
        'Visual composition, observational line work, and calm contrast—creative balance away from screens and syntax.',
      entries: [],
    },
    {
      id: 'poetry',
      title: 'Poetry',
      jpMotif: '詩',
      description:
        'Writing and reflecting through verse—capturing quiet observations, questions, and moments in measured language.',
      entries: [],
    },
  ] as CreativeDiscipline[],
} as const;

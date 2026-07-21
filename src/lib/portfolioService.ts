// Mock data since we are not using Supabase anymore

export const fetchProjects = async () => {
  return [
    {
      id: 1,
      title: 'LeafSense — Plant Disease Detection',
      description: 'Built an AI-powered crop disease diagnostic web app that classifies plant diseases from leaf photos using a CNN trained on the PlantVillage dataset (38 classes, 14 crops). Integrated Google Gemini 2.5 Flash to generate full agricultural reports.',
      image_url: '/assets/projects/project_1.png',
      image_urls: ['/assets/projects/project_1.png'],
      live_url: '',
      github_url: 'https://github.com/nithishsivasamy07-sudo/LeafSense',
      technologies: 'Python, TensorFlow, CNN, ResNet50, InceptionV3, Streamlit, Google Gemini 2.5 Flash',
      key_features: 'Classifies 38 crop disease classes, Generates comprehensive agricultural reports using Gemini, Upload and analyze leaf photos instantly, High accuracy CNN models benchmarked',
      created_at: '2024-01-01'
    },
    {
      id: 2,
      title: 'Log File Anomaly Explainer',
      description: 'Offline log analysis tool using local LLMs (Ollama) to detect anomalies and auto-generate incident reports. No cloud dependency — runs fully on-device. Built an AI-powered log analysis platform that detects critical errors from raw log files using regex-based parsing.',
      image_url: '/assets/projects/project_2.png',
      image_urls: ['/assets/projects/project_2.png'],
      live_url: '',
      github_url: 'https://github.com/nithishsivasamy07-sudo/log-file-anomaly-explainer',
      technologies: 'Python, Streamlit, Ollama, SQLite, Groq LLM API',
      key_features: 'Regex-based parsing for raw log files, Detects critical errors automatically, Offline LLM integration with Ollama, No cloud dependency, Generates structured incident reports',
      created_at: '2024-02-01'
    },
    {
      id: 3,
      title: 'Study AI — RAG Study Assistant',
      description: 'Built a privacy-focused AI study assistant using RAG pipeline — PDFs are chunked, embedded via HuggingFace all-MiniLM-L6-v2, and stored in Endee. Supported Google Gemini API and Ollama.',
      image_url: '/assets/projects/project_3.png',
      image_urls: ['/assets/projects/project_3.png'],
      live_url: '',
      github_url: 'https://github.com/nithishsivasamy07-sudo/StudyAI',
      technologies: 'Python, RAG, HuggingFace, Google Gemini API, Ollama, Endee',
      key_features: 'Privacy-focused study assistant, RAG pipeline for document querying, Chunking and embedding PDFs, Multi-LLM support (Gemini & Ollama)',
      created_at: '2024-03-01'
    },
    {
      id: 4,
      title: 'Smart Poultry Farm Management',
      description: 'Built a full-stack farm platform with lifecycle tracking for flock health, daily egg production logging. Integrated Recharts-powered dashboards and an AI Farm Assistant module.',
      image_url: '/assets/projects/project_4.png',
      image_urls: ['/assets/projects/project_4.png'],
      live_url: '',
      github_url: '',
      technologies: 'React, Next.js, Node.js, Recharts, TailwindCSS, AI Integration',
      key_features: 'Lifecycle tracking for flock health, Daily egg production logging, Recharts-powered analytics dashboards, AI Farm Assistant module',
      created_at: '2024-04-01'
    }
  ];
}

export const fetchCertificates = async () => {
  return [
    {
      id: 1,
      title: 'Programming In Java – Elite (NPTEL)',
      image_url: '/assets/certificates/mock_1.png',
      full_image_url: '/assets/certificates/cert_1.png',
      created_at: '2024-01-01'
    },
    {
      id: 2,
      title: 'Programming for Everybody (Python)',
      image_url: '/assets/certificates/mock_2.png',
      full_image_url: '/assets/certificates/cert_2.png',
      created_at: '2024-02-01'
    },
    {
      id: 3,
      title: 'Python Data Structures',
      image_url: '/assets/certificates/mock_3.png',
      full_image_url: '/assets/certificates/cert_3.png',
      created_at: '2024-03-01'
    },
    {
      id: 4,
      title: 'Using Python to Access Web Data',
      image_url: '/assets/certificates/mock_4.png',
      full_image_url: '/assets/certificates/cert_4.png',
      created_at: '2024-04-01'
    }
  ];
}

export const fetchTechStacks = async () => {
  const stack = [
    { name: 'Python', logo_url: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/python/python-original.svg' },
    { name: 'Java', logo_url: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/java/java-original.svg' },
    { name: 'HTML', logo_url: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/html5/html5-original.svg' },
    { name: 'NumPy', logo_url: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/numpy/numpy-original.svg' },
    { name: 'Pandas', logo_url: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/pandas/pandas-original.svg' },
    { name: 'MySQL', logo_url: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/mysql/mysql-original.svg' },
    { name: 'VS Code', logo_url: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/vscode/vscode-original.svg' },
    { name: 'Git', logo_url: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/git/git-original.svg' },
    { name: 'Google Colab', logo_url: 'https://upload.wikimedia.org/wikipedia/commons/d/d0/Google_Colaboratory_SVG_Logo.svg' }
  ];
  
  return stack.map((item, index) => ({
    id: index + 1,
    name: item.name,
    logo_url: item.logo_url,
    created_at: '2024-01-01'
  }));
}
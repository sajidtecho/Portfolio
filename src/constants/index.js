export const navLinks = [
  { id: "education", title: "Education" },
  { id: "skills", title: "Skills" },
  { id: "projects", title: "Projects" },
  { id: "freelance", title: "Freelance" },
  { id: "contact", title: "Contact" },
];

export const education = [
  {
    title: "Bachelor of Technology in Computer Science",
    institution: "Sharda University, Greater Noida",
    date: "Aug. 2023 - May 2027",
    points: [
      "Relevant Coursework: Data Structures & Algorithms, Operating Systems, Database Management Systems, Computer Networks, Artificial Intelligence, Machine Learning."
    ]
  },
  {
    title: "Intermediate In Science",
    institution: "College of Commerce Arts and Science Patna",
    date: "March 2020 - Feb. 2022",
    points: [
      "Completed Senior Secondary Education with a focus on Science subjects."
    ]
  },
  {
    title: "Secondary School Education (1st - 10th)",
    institution: "H.S DAV Public School Narkatiaganj",
    date: "2008 - 2019",
    points: [
      "Served as Vice Head Boy (2018) and Head Boy (2019).",
      "Managed student activities and represented the student body."
    ]
  }
];

export const certifications = [
  {
    issuer: "Oracle",
    title: "Java Programming Certification, Database Management Systems",
    date: "2023 – 2025"
  },
  {
    issuer: "Udemy",
    title: "Full Stack Web Development, Python Programming",
    date: "2023 – 2025"
  },
  {
    issuer: "Infosys",
    title: "Data Science, Artificial Intelligence & Machine Learning",
    date: "2023 – 2025"
  }
];

export const top_skills = [
  { name: "Python" },
  { name: "Java" },
  { name: "ReactJS" },
  { name: "SQL" },
  { name: "Scikit-learn" },
  { name: "Pandas" },
  { name: "Flutter" },
  { name: "AI/ML" }
];

export const technicalSkills = [
  {
    category: "Programming Languages",
    skills: ["Python", "Java", "C", "HTML", "CSS", "JavaScript", "SQL"]
  },
  {
    category: "Frameworks & Libraries",
    skills: ["React.js", "Flutter", "NumPy", "Scikit-learn", "Matplotlib", "Pandas"]
  },
  {
    category: "Technologies & Tools",
    skills: ["Git", "GitHub", "MySQL", "Canva", "MS Excel", "Word Press"]
  },
  {
    category: "Core Competencies",
    skills: ["Data Structures & Algorithms", "Data Analytics", "AI/ML", "Front-End Dev", "Database Design", "System Architecture", "Agile"]
  },
  {
    category: "FinTech-Relevant Skills",
    skills: ["System Design", "Data Pipelines", "Fraud Detection", "ML Algorithms"]
  }
];

import offerLetter from "../assets/Offer Letter.pdf";

export const internships = [
  {
    title: "Software Engineer",
    company_name: "RoziHub Pvt Ltd New Delhi",
    icon: "work",
    date: "2024 - Present",
    points: [
      "Contributing to software development projects and collaborating with the engineering team.",
      "Assisting in the design and implementation of new features and functionalities.",
      "Participating in code reviews and debugging sessions to improve software quality."
    ],
    link: offerLetter,
  }
];

export const experiences = [
  {
    title: "Member of ONC (Open-Source Community)",
    company_name: "Sharda University",
    icon: "leadership",
    date: "2025",
    points: [
      "Part of the Industry Connect Team, bridging the gap between students and tech industries."
    ],
  },
  {
    title: "Management Team Member",
    company_name: "OWASP Student Chapter, Sharda University",
    icon: "management",
    date: "2024 - 2025",
    points: [
      "Manage student participation in cybersecurity competitions and workshops.",
      "Coordinate events for 100+ participants.",
    ],
  },
  {
    title: "Vice and Head Boy",
    company_name: "H.S DAV Public School",
    icon: "leadership",
    date: "2017 - 2019",
    points: [
      "Spearheaded democratic student elections initiative, engaging 800+ students in participatory governance."
    ],
  }
];

export const projects = [
  {
    name: "Drivix: Smart Parking Ecosystem",
    description: "A high-performance urban mobility solution featuring ticketless automated entry using number plate recognition, real-time occupancy tracking, and a frictionless digital wallet for automatic session billing. Built with a premium glassmorphic UI.",
    tags: [
      { name: "React", color: "text-cyan-400" },
      { name: "Firebase", color: "text-orange-500" },
      { name: "Tailwind CSS", color: "text-blue-400" },
      { name: "Framer Motion", color: "text-purple-500" }
    ],
    image: "https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&q=80&w=1000",
    source_code_link: "https://github.com/sajidtecho/Drivix",
    demo_link: "https://drivix-three.vercel.app",
  },
  {
    name: "InternSathi (SIH) - Recommendation System",
    description: "Intelligent Internship Allocation and Recommendation System for the Prime Minister Internship Scheme. Built an allocation engine matching 10,000+ students to internships using multi-criteria scoring. Added fairness algorithms reducing bias by 30%.",
    tags: [
      { name: "python", color: "text-blue-500" },
      { name: "react", color: "text-cyan-400" },
      { name: "scikit-learn", color: "text-orange-500" },
      { name: "sql", color: "text-green-500" }
    ],
    image: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80&w=1000",
    source_code_link: "https://github.com/sajidtecho/Internsetu--Smart-internship-recommendation-Engine-Prime-Minister-Internship-Scheme-",
    demo_link: "",
  },
  {
    name: "Aadhaar Enrolment Trend Analysis",
    description: "Performed end-to-end analysis on demographic & biometric updates (UIDAI Hackathon). Detected abnormal districts with extreme deviations (8–10 SDs). Implemented leakage-safe, time-aware ML pipelines for reliable predictions.",
    tags: [
      { name: "data-analytics", color: "text-blue-500" },
      { name: "machine-learning", color: "text-purple-500" },
      { name: "python", color: "text-yellow-500" },
    ],
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=1000",
    source_code_link: "https://github.com/sajidtecho/Aadhaar-Enrolment-Demographic-Biometric-Analytics-and-Forecasting",
    demo_link: "",
  },
  {
    name: "Insurance Dashboard Streamlit App",
    description: "Analyzed health insurance data to identify patterns in medical charges and built a tool that predicts future insurance costs using a customizable interest rate.",
    tags: [
      { name: "streamlit", color: "text-red-500" },
      { name: "python", color: "text-blue-500" },
      { name: "data-science", color: "text-green-500" },
    ],
    image: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&q=80&w=1000",
    source_code_link: "https://github.com/sajidtecho/Insurance-Dashboard-Streamlit-App",
    demo_link: "",
  },
];

export const freelanceProjects = [
  {
    name: "GlobalPact SustainX",
    category: "CleanTech & ESG",
    icon: "leaf",
    accent: "from-emerald-500/25 via-teal-500/15 to-transparent",
    iconColor: "text-emerald-400 border-emerald-500/40 bg-emerald-500/10",
    domain: "globalpactsustainx.com",
    description:
      "Corporate web platform for GlobalPact SustainX (GlobalPact Holdings), showcasing turnkey renewable energy solutions, AI-driven ESG intelligence, EV mobility, circular economy initiatives, and certified clean energy training programs.",
    tags: [
      { name: "ESG & Sustainability", color: "text-emerald-400" },
      { name: "Renewable Energy", color: "text-teal-400" },
      { name: "Business Website", color: "text-purple-400" },
    ],
    live_link: "https://globalpactsustainx.com/",
  },
  {
    name: "LifeHerba Group",
    category: "HealthTech",
    icon: "health",
    accent: "from-green-500/25 via-cyan-500/15 to-transparent",
    iconColor: "text-green-400 border-green-500/40 bg-green-500/10",
    domain: "lifeherbagroup.com",
    description:
      "Holistic healthcare and wellness platform integrating Ayurveda, Homeopathy, Unani, Siddha, Physiotherapy, Mental Health, and Yoga—featuring practitioner consultations, pharmacy & supplements, wellness retreats, and partner portals.",
    tags: [
      { name: "HealthTech", color: "text-green-400" },
      { name: "Wellness Platform", color: "text-cyan-400" },
      { name: "Partner Portals", color: "text-purple-400" },
    ],
    live_link: "https://lifeherbagroup.com/",
  },
  {
    name: "NGO Donations Platform",
    category: "Social Impact",
    icon: "charity",
    accent: "from-rose-500/25 via-amber-500/15 to-transparent",
    iconColor: "text-rose-400 border-rose-500/40 bg-rose-500/10",
    domain: "ngo-donations-l0uk.onrender.com",
    description:
      "Web application designed to streamline online NGO donations and campaign outreach, providing supporters with an accessible, responsive interface to explore causes and contribute seamlessly.",
    tags: [
      { name: "Nonprofit", color: "text-rose-400" },
      { name: "Donations", color: "text-amber-400" },
      { name: "Web App", color: "text-cyan-400" },
    ],
    live_link: "https://ngo-donations-l0uk.onrender.com/",
  },
  {
    name: "VisionPat Partners",
    category: "LegalTech / IPR",
    icon: "scale",
    accent: "from-blue-500/25 via-indigo-500/15 to-transparent",
    iconColor: "text-blue-400 border-blue-500/40 bg-blue-500/10",
    domain: "visionpatpartners.com",
    description:
      "Professional website for VisionPat Partners, an intellectual property (IP) services and consulting firm offering guidance across patents, trademarks, copyrights, industrial designs, and corporate compliance.",
    tags: [
      { name: "IP Consulting", color: "text-blue-400" },
      { name: "Corporate Site", color: "text-indigo-400" },
      { name: "Legal Services", color: "text-purple-400" },
    ],
    live_link: "https://visionpatpartners.com/",
  },
];

export const socialLinks = [
  {
    name: "LinkedIn",
    url: "https://linkedin.com/in/sajid-ahmad-er",
  },
  {
    name: "GitHub",
    url: "https://github.com/sajidtecho",
  },
  {
    name: "Kaggle",
    url: "https://www.kaggle.com/wajidaliahmad",
  },
];


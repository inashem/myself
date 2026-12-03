/* Edit this file to update the portfolio pages. The CV PDF is in assets/. */
const DATA = {
  name: "Inashem J. Baru",
  short: "Ina",
  location: "Windhoek, Namibia",
  tagline:
    "Computer Science student at UNAM, software developer, and entrepreneur building practical tools for local businesses while exploring cybersecurity and systems.",

  about: [
    "I am a third-year BSc Computer Science student at the University of Namibia (UNAM), based in Windhoek, focused on software and systems engineering and ICT systems. Alongside my studies, I build and maintain software for Native Agro-Projects CC, a family-owned agricultural business.",
    "My work includes a deployed e-commerce platform and an offline point-of-sale and inventory system. I also explore cybersecurity and Linux infrastructure; my team placed second in the MTC Cybersecurity Challenge with TrustGuard AI.",
    "I am developing AgriConnect from a startup proposal: a marketplace intended to connect Namibian farmers with households and businesses, with local produce and delivery at its core."
  ],

  facts: [
    { k: "Studying", v: "Third-year BSc Computer Science, UNAM" },
    { k: "Based in", v: "Windhoek, Namibia" },
    { k: "Focus", v: "Software & systems engineering, ICT systems" },
    { k: "Achievement", v: "2nd place, MTC Cybersecurity Challenge" }
  ],

  stats: [
    { k: "MTC Cybersecurity Challenge", v: "2nd place" },
    { k: "Current year", v: "Third-year BSc" },
    { k: "Build focus", v: "Software & ICT" },
    { k: "Startup concept", v: "AgriConnect" }
  ],

  skillGroups: [
    {
      name: "Programming languages",
      summary: "Languages used in my web and desktop software.",
      learned: "I have used these languages in projects ranging from web applications to offline desktop software."
    },
    {
      name: "Frontend development",
      summary: "Browser technologies and interface frameworks.",
      learned: "My project work has involved building responsive interfaces and connecting them to application workflows."
    },
    {
      name: "Backend development",
      summary: "Server-side frameworks and application integrations.",
      learned: "I have built server-side features and connected application flows to databases and external services."
    },
    {
      name: "Mobile development",
      summary: "Mobile framework experience is not yet documented.",
      countLabel: "Exploring",
      learned: "I am exploring mobile-oriented product requirements through AgriConnect. I have not listed a mobile framework because my published project work does not yet verify one."
    },
    {
      name: "Databases",
      summary: "Relational data stores and application data access.",
      learned: "I have practised modelling relational data and connecting databases to web and desktop applications."
    },
    {
      name: "Systems & infrastructure",
      summary: "Linux hosts, web servers, and deployment components.",
      learned: "My lab work has involved Linux server environments, web-server configuration, secure connections, and firewall controls."
    },
    {
      name: "Desktop development",
      summary: "Desktop interfaces, operational workflows, and packaging.",
      learned: "I have built offline point-of-sale and inventory workflows, including scanning and packaged applications."
    },
    {
      name: "Cybersecurity",
      summary: "Defensive web security and controlled assessment.",
      learned: "My competition and lab work has focused on scoped assessment, input validation, and human verification of findings."
    },
    {
      name: "Networking",
      summary: "Network fundamentals and topology tools.",
      learned: "I have practised network topologies, routing concepts, and assessment in controlled environments."
    },
    {
      name: "Development tools",
      summary: "Tools for version control, interface design, and modelling.",
      learned: "I use version control to manage code, Figma to explore interfaces, and UML to communicate system structure."
    },
    {
      name: "AI-assisted development",
      summary: "Working with AI as part of a thoughtful software development workflow.",
      learned: "I use AI tools to explore approaches, understand code, and assist with implementation. I review, test, and refine suggestions instead of treating generated output as finished work."
    }
  ],
  skills: [
    { name: "Python", group: "Programming languages" },
    { name: "Java", group: "Programming languages" },
    { name: "JavaScript", group: "Programming languages" },
    { name: "HTML & CSS", group: "Frontend development" },
    { name: "React", group: "Frontend development" },
    { name: "Bootstrap", group: "Frontend development" },
    { name: "Flask", group: "Backend development" },
    { name: "Node.js", group: "Backend development" },
    { name: "DPO Pay", group: "Backend development" },
    { name: "Africa's Talking SMS", group: "Backend development" },
    { name: "Google OAuth", group: "Backend development" },
    { name: "SQL", group: "Databases" },
    { name: "SQLAlchemy", group: "Databases" },
    { name: "MySQL / MariaDB", group: "Databases" },
    { name: "SQLite", group: "Databases" },
    { name: "PySide6", group: "Desktop development" },
    { name: "CustomTkinter", group: "Desktop development" },
    { name: "Tkinter", group: "Desktop development" },
    { name: "ReportLab", group: "Desktop development" },
    { name: "PyInstaller", group: "Desktop development" },
    { name: "Nmap", group: "Cybersecurity" },
    { name: "Kali Linux", group: "Cybersecurity" },
    { name: "Input validation", group: "Cybersecurity" },
    { name: "Web security fundamentals", group: "Cybersecurity" },
    { name: "Vulnerability assessment", group: "Cybersecurity" },
    { name: "Rocky Linux", group: "Systems & infrastructure" },
    { name: "Ubuntu", group: "Systems & infrastructure" },
    { name: "Nginx", group: "Systems & infrastructure" },
    { name: "Gunicorn", group: "Systems & infrastructure" },
    { name: "SSH", group: "Systems & infrastructure" },
    { name: "HTTPS / TLS", group: "Systems & infrastructure" },
    { name: "Firewalls", group: "Systems & infrastructure" },
    { name: "Cisco Packet Tracer", group: "Networking" },
    { name: "TCP/IP fundamentals", group: "Networking" },
    { name: "Routing and switching", group: "Networking" },
    { name: "Cisco networking tools", group: "Networking" },
    { name: "Network scanning", group: "Networking" },
    { name: "Git & GitHub", group: "Development tools" },
    { name: "Figma", group: "Development tools" },
    { name: "UML", group: "Development tools" },
    { name: "AI-assisted development", group: "AI-assisted development" },
    { name: "Working with AI tools", group: "AI-assisted development" }
  ],

  projects: [
    {
      id: "agriconnect",
      title: "AgriConnect",
      status: "In development · Startup proposal",
      role: "Founder and software developer",
      blurb: "A Namibian agricultural marketplace concept connecting local farmers with households and businesses.",
      previewImage: "assets/agriconnect-preview.png",
      tags: ["React", "Agricultural marketplace"],
      points: [
        "The current development preview presents local produce, eggs, poultry, meat, and delivery options.",
        "The startup proposal describes farmer and business participation, logistics, and delivery as part of the marketplace.",
        "The product is still being developed; the proposal is not a claim that every workflow is complete."
      ],
      link: "https://agriconnect-devy-git-main-inashems-projects.vercel.app/",
      linkLabel: "Open development preview"
    },
    {
      id: "trustguard-ai",
      title: "TrustGuard AI",
      status: "Competition concept · 2nd place",
      role: "MTC Cybersecurity Challenge team project",
      blurb: "An AI-assisted web security assessment concept focused on scoped testing, input validation, and human-reviewed reporting.",
      tags: ["Python", "Flask", "SQLite", "BeautifulSoup", "Chart.js"],
      points: [
        "Our team placed second in the MTC Cybersecurity Challenge.",
        "The concept explores assessment of input-validation and injection risks within an authorized scope.",
        "The proposed workflow includes human verification and evidence-based reporting; it is not presented as a completed security scanner."
      ],
      link: "https://github.com/inashem?tab=repositories",
      linkLabel: "Browse related repositories"
    },
    {
      id: "myview",
      title: "MyView",
      status: "Business software concept",
      role: "Product concept",
      blurb: "A business management concept for keeping operational, financial, and compliance information together.",
      tags: [],
      points: [
        "Planned areas include vehicle and equipment management, expense tracking, cash management, and reconciliation.",
        "The concept also explores AI-assisted business insights.",
        "This is a concept in development; implementation details and a technology stack are not yet published."
      ]
    },
    {
      id: "glamtech-infrastructure",
      title: "GlamTech Cybersecurity Lab",
      status: "Infrastructure and security project",
      role: "Infrastructure implementation",
      blurb: "A Linux-based lab deployment combining a Flask application, HTTPS delivery, a MariaDB database, and a Cowrie honeypot.",
      tags: ["Rocky Linux", "Ubuntu", "Flask", "MariaDB", "Nginx", "Cowrie"],
      points: [
        "Worked with Rocky Linux and Ubuntu hosts, with Nginx and Gunicorn in the application stack.",
        "Configured HTTPS, SSH access, and firewall controls as part of the deployment.",
        "Included Cowrie as a honeypot; this is a lab project, not a production security certification."
      ],
      link: "https://github.com/inashem/glem-tech",
      linkLabel: "View lab repository"
    },
    {
      id: "studymate-ai",
      title: "StudyMate AI",
      status: "Educational prototype",
      role: "Interface and prototype work",
      blurb: "A learning assistant concept exploring a more adaptive, student-centred study experience.",
      tags: [],
      points: [
        "Prototype work focused on the user interface and learning experience.",
        "The concept explores adaptive support for students.",
        "No technology stack or public project link is listed because neither is verified in the published project details."
      ]
    },
    {
      id: "native-agro",
      title: "Native Agro E-commerce",
      status: "Live project",
      role: "Software developer and operations",
      blurb: "A deployed agricultural storefront for Native Agro-Projects, covering poultry, eggs, produce, and farming supplies.",
      tags: ["Python", "Flask", "SQLAlchemy", "DPO Pay", "SMS", "Google OAuth"],
      points: [
        "Built and maintain the company's online storefront alongside day-to-day business operations.",
        "Supports product discovery across poultry, eggs and dairy, produce, and farming supplies.",
        "Integrates online payments, SMS notifications, and Google sign-in."
      ],
      link: "https://inashem-app.vercel.app/",
      linkLabel: "Visit live project"
    },
    {
      id: "shop-system",
      title: "Shop Management System",
      status: "In use",
      role: "Software developer",
      blurb: "An offline desktop point-of-sale and inventory application built for everyday shop operations.",
      tags: ["Python", "PySide6", "SQLAlchemy", "ReportLab"],
      points: [
        "Works offline so sales can continue without an internet connection.",
        "Includes a quick-sale flow designed for everyday cashier use.",
        "Tracks inventory and generates PDF receipts."
      ],
      link: "https://github.com/inashem?tab=repositories",
      linkLabel: "Browse related repositories"
    },
    {
      id: "epms",
      title: "EPMS",
      status: "Software project",
      role: "Software developer",
      blurb: "A multi-role desktop application with barcode and QR document scanning, alongside a Flask monitoring system.",
      tags: ["CustomTkinter", "Flask", "MySQL", "PyInstaller"],
      points: [
        "Combines a multi-role desktop workflow with a Flask monitoring component.",
        "Includes barcode and QR document scanning.",
        "Packaged for end-user installation with PyInstaller."
      ],
      link: "https://github.com/inashem?tab=repositories",
      linkLabel: "Browse related repositories"
    }
  ],

  experience: [
    {
      title: "Software Developer and Operations",
      org: "Native Agro-Projects CC (family-owned), Windhoek",
      when: "2025 - Present",
      text: "Design, build and maintain the company's website, point-of-sale and inventory software, while supporting day-to-day operations."
    },
    {
      title: "TrustGuard AI — MTC Cybersecurity Challenge",
      org: "Team project",
      when: "2nd place",
      text: "Collaborated on a defensive web security assessment and reporting concept with scoped testing and human review of findings."
    },
    {
      title: "Digital Marketing and Web Maintenance Intern",
      org: "Hope Rise Private College",
      when: "2026 · 3 months",
      text: "Ran social media campaigns and maintained the web presence, tracking engagement."
    }
  ],
  education: [
    {
      title: "BSc Computer Science, third year",
      org: "University of Namibia (UNAM)",
      when: "In progress",
      text: "Coursework includes data structures and algorithms, computer theory, discrete mathematics, operating systems, cybersecurity, and web and mobile development."
    },
    {
      title: "Cambridge AS and A Levels",
      org: "Mathematics, Physics, Chemistry and English",
      when: "Completed",
      text: "Completed secondary school qualifications."
    }
  ],

  /* EDIT ME: replace these placeholders with your real details. */
  contact: [
    { label: "Email", value: "inashemjb@gmail.com", href: "mailto:inashemjb@gmail.com" },
    { label: "Phone / WhatsApp", value: "0818490360", href: "https://wa.me/264818490360" },
    { label: "GitHub", value: "github.com/inashem", href: "https://github.com/inashem" },
    { label: "LinkedIn", value: "linkedin.com/in/inashem-j-baru-076273271", href: "https://www.linkedin.com/in/inashem-j-baru-076273271/" }
  ]
};

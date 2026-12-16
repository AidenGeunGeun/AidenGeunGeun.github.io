export const email = "skybluejacket@kaist.ac.kr";
const github = "https://github.com/AidenGeunGeun";
export const profiles = {
  GitHub: github,
  LinkedIn: "https://www.linkedin.com/in/geunhyoung-aiden-kim-6788553a2/",
  X: "https://x.com/VibeCodeAiden",
};

export const publication = {
  Paper: "https://arxiv.org/abs/2610.37386",
  Code: `${github}/calibration-free-moe`,
};

export const story = {
  intro: "I like making the same model run faster on the same hardware.",
  research: {
    label: "01   Research",
    title: "Activation sparsity",
    question: "Which channels does this token need?",
    text: "We select the top channels for each token without calibration data. Only those get the full computation.",
  },
  systems: {
    label: "02   Systems",
    title: "Split inference",
    text: "I built the handoff between two machines. A DGX Spark processes the prompt, then a Mac Studio generates the answer one token at a time.",
  },
  pathtent: {
    label: "03   Engineering",
    title: "Pathtent",
    text: "As co-founder and CTO, I lead engineering. We compare each feature of an invention with passages from earlier patents.",
  },
};

export const interests = "I study efficient AI and activation sparsity. I’m also interested in model architectures and pretraining.";

export const cv = {
  Publications: [
    {
      title: "Channel Selection for Mixture-of-Experts Decoding Needs No Calibration Data",
      date: "2026",
      detail: "G. Kim, S. J. Hwang · arXiv preprint",
      links: publication,
    },
    {
      title: "NMPC Teacher Distillation and Residual Reinforcement Learning for Low-Altitude Quadrotor Recovery after Rotor Loss",
      date: "2026",
      detail: "I. J. Peñalosa, G. Kim (equal contribution) · Future Aerospace Academic Conference",
    },
  ],
  Education: [
    {
      title: "KAIST",
      date: "2022 – Aug 2027",
      detail: "B.S. in Aerospace Engineering, expected August 2027",
    },
  ],
  Experience: [
    {
      title: "KAIST MLAI Lab",
      date: "Jun 2026 – present",
      detail: "Undergraduate researcher with Prof. Sung Ju Hwang. I work on sparse MoE decoding and inference across NVIDIA GPUs and Apple Silicon.",
    },
    {
      title: "Pathtent",
      date: "2025 – present",
      detail: "Co-founder and CTO. I lead engineering for patent and trademark search.",
    },
    {
      title: "DeepAuto.ai",
      date: "Aug – Sep 2026",
      detail: "Research engineer. I worked on serving Kimi K3 on Intel Gaudi 2.",
    },
  ],
  "Selected projects": [
    {
      title: "KAIST Mail",
      date: "2026",
      detail: "Friends skipped school email because of the login. This Rust client keeps their sessions alive and lets agents search their inboxes.",
      links: { Code: `${github}/kaist-mail` },
    },
    {
      title: "OpenCode Context Compress",
      date: "2026",
      detail: "An OpenCode plugin that removes stale tool output and lets the working agent summarize long sessions.",
      links: { Code: `${github}/opencode-context-compress` },
    },
  ],
  Awards: [
    {
      title: "Hanwha Aerospace Special Award",
      date: "2025 & 2026",
      detail: "Future Aerospace Academic Conference, Republic of Korea Air Force Academy",
    },
    {
      title: "Airbus Fly Your Ideas",
      date: "2026",
      detail: "Team lead · Mentored second round",
    },
  ],
};

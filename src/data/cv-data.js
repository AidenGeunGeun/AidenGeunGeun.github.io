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
    text: "We pick each token’s top channels without calibration data and compute only those in full.",
  },
  systems: {
    label: "02   Systems",
    title: "Split inference",
    text: "I built the handoff: a DGX Spark reads the prompt and a Mac Studio generates the reply.",
  },
  pathtent: {
    label: "03   Engineering",
    title: "Pathtent",
    text: "I lead engineering as co-founder and CTO. We match an invention’s features to passages in earlier patents.",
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
      date: "2022 – Aug 2027 (expected)",
      detail: "B.S. in Aerospace Engineering",
    },
  ],
  Experience: [
    {
      title: "KAIST MLAI Lab",
      date: "Jun 2026 – present",
      detail: "Undergraduate researcher with Prof. Sung Ju Hwang. Sparse MoE decoding and inference across NVIDIA GPUs and Apple Silicon.",
    },
    {
      title: "Pathtent",
      date: "2025 – present",
      detail: "Co-founder and CTO. I lead engineering for patent and trademark search.",
    },
    {
      title: "DeepAuto.ai",
      date: "Aug – Sep 2026",
      detail: "Research engineer on the team serving Kimi K3 on Intel Gaudi 2.",
    },
  ],
  "Selected projects": [
    {
      title: "KAIST Mail",
      date: "2026",
      detail: "Friends skipped school email because of the login. I built a Rust client that stays signed in and lets agents search mail.",
      links: { Code: `${github}/kaist-mail` },
    },
    {
      title: "OpenCode Context Compress",
      date: "2026",
      detail: "Keeps long sessions in context by pruning stale tool output and letting the agent summarize its own work.",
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

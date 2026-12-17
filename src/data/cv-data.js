export const email = "skybluejacket@kaist.ac.kr";
const github = "https://github.com/AidenGeunGeun";
export const profiles = {
  GitHub: github,
  LinkedIn: "https://www.linkedin.com/in/geunhyoung-aiden-kim-6788553a2/",
  X: "https://x.com/VibeCodeAiden",
};

const publication = {
  Paper: "https://arxiv.org/abs/2610.37386v2",
  Code: `${github}/calibration-free-moe`,
};

const accuracy = "We kept 98.1% of full-model accuracy and read 17.8% as many routed-expert bytes as dense decoding.";
const tradeoff = "Compared with the Spark alone, output throughput rose 38.3%, but p95 time to first token rose 42%.";

export const story = {
  intro: "I like making models run faster on the hardware at hand.",
  research: {
    label: "01   Research   /   First author",
    title: "Activation sparsity",
    question: "Which channels does this token need?",
    text: accuracy,
    note: "Average across three models and three benchmarks. No calibration data.",
    links: { Method: "?cv#research", ...publication },
  },
  systems: {
    label: "02   Systems   /   Team of four",
    title: "Split inference",
    question: "The Spark reads the prompt and sends its KV cache and recurrent state to the Mac.",
    text: tradeoff,
    note: "I built and benchmarked the handoff of KV cache and recurrent state from DGX Spark to Mac Studio.",
    links: { Benchmark: "?cv#systems" },
  },
  pathtent: {
    label: "03   Engineering",
    title: "Pathtent",
    text: "We match an invention’s features to passages in earlier patents.",
    note: "I lead engineering as co-founder and CTO.",
    links: { "My role": "?cv#pathtent" },
  },
};

export const interests = "I study activation sparsity and efficient inference at KAIST. I’m also interested in model architectures and pretraining.";

const award = "Hanwha Aerospace Special Award";
const airbus = "Airbus Fly Your Ideas";
export const selected = [
  { id: "awards", title: award, detail: "2025 & 2026" },
  { id: "halo", title: "Halo", detail: "Offline GRPO for Mistral Small 4" },
  { id: "airbus", title: airbus, detail: "Mentored round 2" },
];

export const cv = {
  Research: [
    {
      id: "research",
      title: "Channel Selection for Mixture-of-Experts Decoding Needs No Calibration Data",
      date: "2026",
      credit: "G. Kim, S. J. Hwang · arXiv preprint",
      detail: [
        "I led the method, experiments and writing. A ternary sketch ranks channels for each token. We compute the top k by that score exactly and use a rank-32 map to estimate the contribution of the rest.",
        "Why fix the count? A calibrated threshold lets the input decide how many channels pass. The baseline, Prox, targeted 18% of dense reads but averaged only 12.9% on the benchmarks.",
        `${accuracy} We averaged over three models and three benchmarks.`,
        "On one RTX PRO 6000 Blackwell at batch size one, our Triton kernels ran MoE blocks 1.60–1.90× as fast as optimized vLLM. Whole-model decoding sped up 1.15–1.36×.",
      ],
      links: publication,
    },
    {
      id: "systems",
      title: "Split inference across NVIDIA and Apple Silicon",
      date: "Jun – Jul 2026",
      credit: "KAIST MLAI Lab · Team of four",
      detail: [
        "I built the split path in SGLang and ran the benchmarks. A DGX Spark processes the prompt in FP8 and sends the attention KV cache and GatedDeltaNet recurrent state to a Mac Studio. The Mac generates tokens with MLX in MXFP8.",
        "The sender commits the transfer only after the Mac acknowledges it. For follow-up turns, session checkpoints let us process and send just the new suffix.",
        `We served Qwen3.6-35B-A3B with 8,192-token prompts and four concurrent requests. ${tradeoff} Mean end-to-end latency fell 34.8%, and each request decoded 2.1× as fast.`,
      ],
    },
  ],
  Experience: [
    {
      title: "KAIST MLAI Lab",
      date: "Jun 2026 – present",
      detail: ["Undergraduate researcher with Prof. Sung Ju Hwang. I work on sparse decoding and model serving."],
    },
    {
      id: "pathtent",
      title: "Pathtent",
      date: "2025 – present",
      credit: "Co-founder and CTO",
      detail: ["I lead engineering from retrieval to the review interface. We search prior art, draft patent specifications for review and check names and logos against earlier trademarks."],
    },
    {
      title: "DeepAuto.ai",
      date: "Aug – Sep 2026",
      detail: ["Research engineer. I worked on serving Kimi K3 on Intel Gaudi 2."],
    },
    {
      title: "KAIST Flight Dynamics and Control Lab",
      date: "Jan 2025 – Jan 2026",
      detail: ["Undergraduate Research Program with Prof. Chang Hoon Lee."],
    },
  ],
  Aerospace: [
    {
      id: "awards",
      title: award,
      date: "2025 & 2026",
      credit: "Future Aerospace Academic Conference · Republic of Korea Air Force Academy",
    },
    {
      title: "NMPC Teacher Distillation and Residual Reinforcement Learning for Low-Altitude Quadrotor Recovery after Rotor Loss",
      date: "2026",
      credit: "I. J. Peñalosa, G. Kim · Equal contribution",
      detail: [
        "Peñalosa designed the controller. I built the learning system, distilling his NMPC + INDI teacher with DAgger and refining the policy with SHAC in a differentiable simulator.",
        "In the finals evaluation, the policy recovered in 1,772 of 1,981 held-out simulations, compared with 1,743 for imitation alone.",
      ],
    },
    {
      title: "Design and Evaluation of a Cooperative Engagement Algorithm against a Highly Maneuverable, High-Speed Target",
      date: "2025",
      credit: "G. Kim",
      links: { "KAIST announcement": "https://ae.kaist.ac.kr/boards/chk_view/board_news/13934/306" },
    },
    {
      id: "airbus",
      title: airbus,
      date: "2026",
      detail: ["I led our team to the mentored second round. Prof. Yongdae Kim advised us."],
    },
  ],
  Projects: [
    {
      id: "halo",
      title: "Halo",
      date: "Dec 2026",
      credit: "Team lead · Offline GRPO for Mistral Small 4",
      detail: ["We balanced tokens across GPUs and packed independent rollouts into a single scoring pass. Each rollout still attends only to its own tokens."],
      links: {
        "Interactive write-up": "https://halo-training-atlas.lovable.app/",
        Source: `${github}/halo/blob/opt-mistral/competition/SUBMISSION.md`,
      },
    },
    {
      title: "KAIST Mail",
      date: "2026",
      detail: ["Friends skipped school email because of the login. I built a Rust client that stays signed in and lets agents search mail."],
      links: { Code: `${github}/kaist-mail` },
    },
    {
      title: "OpenCode Context Compress",
      date: "2026",
      detail: ["Long sessions fill up with stale tool output. My plugin removes it in batches large enough to offset the cost of rewriting the prompt cache. The agent summarizes its own work."],
      links: { Code: `${github}/opencode-context-compress` },
    },
    {
      title: "Upstream contributions",
      date: "2026",
      detail: ["I co-authored OpenCode’s support for Luna Responses Lite and distinguished the GPT-5.6 alias in models.dev."],
      links: {
        "OpenCode #36685": "https://github.com/anomalyco/opencode/pull/36685",
        "models.dev #3154": "https://github.com/anomalyco/models.dev/pull/3154",
      },
    },
  ],
  Education: [
    {
      title: "KAIST",
      date: "2022 – Aug 2027 (expected)",
      detail: ["B.S. in Aerospace Engineering"],
    },
  ],
};

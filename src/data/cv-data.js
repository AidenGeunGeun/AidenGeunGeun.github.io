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

const accuracy = "98.1%";
const reads = "17.8%";
const throughput = "38.3%";
const firstToken = "42%";

export const story = {
  intro: "I like making the same model run faster on the same hardware.",
  research: {
    label: "01   Research   /   First author",
    title: "Activation sparsity",
    question: "Which channels does this token need?",
    text: `${accuracy} of full-model accuracy at ${reads} of the routed-expert bytes read in dense decoding.`,
    note: "We select channels per token without calibration. Results averaged over three models and three benchmarks.",
    links: { Method: "?cv#research", ...publication },
  },
  systems: {
    label: "02   Systems   /   Team of four",
    title: "Split inference",
    question: "The Spark reads the prompt and sends its KV cache and recurrent state to the Mac.",
    text: `Compared with the Spark alone, output throughput rose ${throughput}, but p95 time to first token rose ${firstToken}.`,
    note: "I built and benchmarked the KV cache and recurrent state transfer from DGX Spark to Mac Studio.",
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
  { id: "awards", title: award, detail: "2025 & 2026 · Including rotor-loss recovery" },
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
      detail: "I led the method, experiments and writing. A ternary sketch ranks channels per token. We compute the top k by sketch score exactly and estimate the rest with a rank-32 map.",
      results: [
        {
          caption: "Average across three models and three benchmarks",
          rows: [
            ["Accuracy relative to the full model", accuracy],
            ["Routed-expert bytes relative to dense decoding", reads],
          ],
          note: "Why fix k? With a threshold, the channel count varies by token. The calibrated baseline targeted 18% of dense reads but averaged only 12.9%.",
        },
        {
          caption: "Speed vs. optimized vLLM · Batch 1 · One RTX PRO 6000 Blackwell",
          rows: [
            ["MoE blocks", "1.60–1.90×"],
            ["Whole-model decoding", "1.15–1.36×"],
          ],
        },
      ],
      links: publication,
    },
    {
      id: "systems",
      title: "Split inference across NVIDIA and Apple Silicon",
      date: "Jun – Jul 2026",
      credit: "KAIST MLAI Lab · Team of four",
      detail: "I built and benchmarked the split in SGLang. After FP8 prefill, a DGX Spark sends the KV cache and GatedDeltaNet recurrent state to a Mac Studio for MXFP8 decoding in MLX.",
      results: [
        {
          caption: "Spark + Mac vs. one DGX Spark",
          rows: [
            ["Output throughput", `+${throughput}`],
            ["Time to first token (p95)", `+${firstToken}`],
            ["Mean end-to-end latency", "−34.8%"],
            ["Decode speed per request", "2.1×"],
          ],
          note: "Qwen3.6-35B-A3B · 8,192-token prompts · Four concurrent requests",
        },
      ],
    },
  ],
  Experience: [
    {
      title: "KAIST MLAI Lab",
      date: "Jun 2026 – present",
      detail: "Undergraduate researcher with Prof. Sung Ju Hwang. I work on sparse decoding and model serving.",
    },
    {
      id: "pathtent",
      title: "Pathtent",
      date: "2025 – present",
      credit: "Co-founder and CTO",
      detail: "I lead engineering from retrieval to review. We search prior art, draft patent specifications and check names and logos against earlier trademarks.",
    },
    {
      title: "DeepAuto.ai",
      date: "Aug – Sep 2026",
      detail: "Research engineer. I worked on serving Kimi K3 on Intel Gaudi 2.",
    },
    {
      title: "KAIST Flight Dynamics and Control Lab",
      date: "Jan 2025 – Jan 2026",
      detail: "Undergraduate Research Program with Prof. Chang Hoon Lee.",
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
      detail: "Peñalosa designed the controller. I trained a policy to imitate it with DAgger, then refined the policy with SHAC in a differentiable simulator.",
      results: [
        {
          caption: "Finals · Recoveries in 1,981 held-out simulations",
          rows: [
            ["Imitation alone", "1,743"],
            ["After refinement", "1,772"],
          ],
        },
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
      detail: "I led our team to the mentored second round. Prof. Yongdae Kim advised us.",
    },
  ],
  Projects: [
    {
      id: "halo",
      title: "Halo",
      date: "Dec 2026",
      credit: "Team lead · Offline GRPO for Mistral Small 4",
      detail: "We balanced tokens across GPUs and packed independent rollouts into one scoring pass. Each rollout still attends only to its own tokens.",
      links: {
        "Interactive write-up": "https://halo-training-atlas.lovable.app/",
        Source: `${github}/halo/blob/opt-mistral/competition/SUBMISSION.md`,
      },
    },
    {
      title: "KAIST Mail",
      date: "2026",
      detail: "Friends skipped school email because of the login. I built a Rust client that stays signed in and lets agents search mail.",
      links: { Code: `${github}/kaist-mail` },
    },
    {
      title: "OpenCode Context Compress",
      date: "2026",
      detail: "My plugin removes stale tool output in batches large enough to offset the cost of rewriting the prompt cache. The agent summarizes its own work.",
      links: { Code: `${github}/opencode-context-compress` },
    },
    {
      title: "Upstream contributions",
      date: "2026",
      links: {
        "OpenCode (co-author)": "https://github.com/anomalyco/opencode/pull/36685",
        "models.dev": "https://github.com/anomalyco/models.dev/pull/3154",
      },
    },
  ],
  Education: [
    {
      title: "KAIST",
      date: "2022 – Aug 2027 (expected)",
      detail: "B.S. in Aerospace Engineering",
    },
  ],
};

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

export const story = {
  intro: "I like making the same model run faster on the same hardware.",
  research: {
    label: "01   Research   /   First author",
    title: "Activation sparsity",
    question: "Which channels does this token need?",
    results: [
      { caption: "Peaks vs. optimized vLLM · Batches 8 & 16", rows: [["Whole-model decoding", "1.74–1.88×"]] },
      { caption: "vs. dense · 3 models × 3 benchmarks", rows: [["Accuracy retained", accuracy], ["Routed-expert bytes", reads]] },
    ],
    note: "We pick channels for each token without calibration data.",
    links: { Method: "?cv#research", ...publication },
  },
  systems: {
    label: "02   Systems   /   Team of four",
    title: "Split inference",
    question: "The Spark reads the prompt. The Mac generates the reply.",
    results: [
      { caption: "Spark + Mac vs. one DGX Spark", rows: [["Output throughput", "+38.3%"], ["First token (p95)", "42.4% longer"]] },
    ],
    note: "I built and benchmarked the state transfer.",
    links: { Benchmark: "?cv#systems" },
  },
  pathtent: {
    label: "03   Engineering   /   Pre-launch",
    title: "Pathtent",
    text: "I build patent and trademark search for inventors, businesses and IP professionals. We search past filings by how inventions work and how marks look or sound.",
    examples: [
      { kind: "Patent search", query: "zipper", result: "Separable fastener", reason: "US 1,219,881 · A slider joins two rows of teeth." },
      { kind: "Trademark search", query: "Aiden", result: "에이든", language: "ko", reason: "Similar sound, same goods: bags." },
    ],
    note: "Co-founder and CTO",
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
      credit: "G. Kim, S. J. Hwang · arXiv preprint · First author",
      detail: "I led the method, experiments and writing. When Gemma 4 fell into repetition loops with a calibrated baseline, I held its scoring rule fixed and changed one threshold at a time. Picking the top k channels per token avoided the collapse. Picking the top k inputs instead did not.",
      results: [
        {
          caption: "Our method · Average across three models and three benchmarks",
          rows: [
            ["Accuracy relative to the full model", accuracy],
            ["Routed-expert bytes relative to dense decoding", reads],
          ],
          note: "We rank channels with a ternary sketch, compute the top k exactly and estimate the rest with a rank-32 map. No calibration data needed.",
        },
        {
          caption: "Whole-model decoding vs. optimized vLLM · One RTX PRO 6000 Blackwell",
          columns: ["Model", "Peak batch", "Speedup"],
          rows: [
            ["Qwen3-Thinking", "8", "1.75×"],
            ["Gemma 4", "8", "1.74×"],
            ["Qwen3.5", "16", "1.88×"],
          ],
          note: "Best measured speedup per model with 128-token prompts, excluding prefill (Table 22). MoE blocks alone peaked at 2.69× on Qwen3.5 at batch 8.",
        },
      ],
      links: publication,
    },
    {
      id: "systems",
      title: "Split inference across NVIDIA and Apple Silicon",
      date: "Jun – Jul 2026",
      credit: "KAIST MLAI Lab · Team of four",
      detail: "I built and benchmarked the split in SGLang. After FP8 prefill, a DGX Spark sends the KV cache and GatedDeltaNet recurrent state to a Mac Studio for MXFP8 decoding in MLX. I made the sender wait for the Mac’s acknowledgment before committing each transfer.",
      results: [
        {
          caption: "Qwen3.6-35B-A3B · 8,192 tokens in, 256 out",
          columns: ["Metric", "Spark", "Spark + Mac"],
          rows: [
            ["Output throughput (tok/s)", "54.37", "75.20"],
            ["Time to first token (p95, s)", "6.981", "9.944"],
            ["Mean end-to-end latency (s)", "18.833", "12.282"],
            ["Mean decode rate per request (tok/s)", "18.03", "37.28"],
          ],
          note: "Three cold runs of eight requests each, with at most four requests in flight.",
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
      credit: "Co-founder and CTO · Pre-launch",
      detail: "I lead engineering at Pathtent. I trained a patent retrieval model on examiner citations and built trademark search across spelling, sound, scripts and logos. To measure search quality, I checked whether each engine found the patents or marks examiners cited on real filings. Inventors preparing to file get the same depth of prior-art search as patent attorneys, who can extend the investigation. Small businesses can check earlier names and logos before filing.",
      links: { "Zipper example · Separable fastener": "https://patents.google.com/patent/US1219881A/en" },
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
      detail: "In simulation, Peñalosa’s controller needed 79 ms per solve on average, but we had 10 ms per step. I trained a policy to imitate it with DAgger, then refined it with SHAC. A full control step with the learned policy took a median of 265 µs on one CPU core.",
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
      detail: "I packed independent rollouts into a shared decoder pass while keeping each rollout’s attention inside its own sequence.",
      links: {
        "Packing commit": `${github}/halo/commit/f1d206734b4edaecbbf9d9f42e725ce9c044fb20`,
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

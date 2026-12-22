/** Sixteen public talks, read from their captions on 21-22 December 2026. The videos belong to their makers. */
export interface Talk {
  week: number
  id: string
  title: string
  by: string
  length: string
  tool: string
  level: string
  idea: string
  note: string
  /** [timestamp, what happens there] */
  clips: string[][]
}

export const TALKS: Talk[] = [
  {
    week: 1,
    id: "S-sYlFiGFv8",
    title: "How the Claude Code team uses Claude Code",
    by: "Sid and Robert, Claude Code team",
    length: "22:23",
    tool: "Claude Code",
    level: "Anyone",
    idea: "Give the agent a goal and a way to prove its work. Then judge the result, and stop watching each step.",
    note: "They stopped supervising closely, yet one of them still tries out the finished work in person.",
    clips: [
      [
        "3:24",
        "Why their to-do list feature became obsolete"
      ],
      [
        "11:10",
        "Many agents hunt bugs, others challenge the findings"
      ],
      [
        "17:13",
        "Asking for ideas before dictating one"
      ]
    ]
  },
  {
    week: 1,
    id: "shRR1e2HXMk",
    title: "How Codex Works",
    by: "Dominik Kundel, OpenAI",
    length: "20:55",
    tool: "Codex",
    level: "Engineer",
    idea: "Codex keeps going until the model says the goal is met, so a goal needs a short finish line anyone can check.",
    note: "Watch the three clips below and skip the rest unless you write code. The talk passes over the risk of a model judging its own finish.",
    clips: [
      [
        "4:15",
        "Extra context costs money and confuses the model"
      ],
      [
        "12:30",
        "An agent pushed too hard misreads you"
      ],
      [
        "18:30",
        "Goals that are concrete and short"
      ]
    ]
  },
  {
    week: 2,
    id: "ys6YQ2yfBpM",
    title: "Your Old Prompts Are Making Claude Worse",
    by: "Lance Martin, Anthropic",
    length: "1:04:03",
    tool: "Claude Code",
    level: "Some setup",
    idea: "Delete “think step by step” and “double-check your work”. Newer models do both unasked, and the extra text costs money.",
    note: "The first five minutes suit everyone. The evidence is one internal test of about 50 tickets.",
    clips: [
      [
        "1:29",
        "Which prompt habits to delete"
      ],
      [
        "30:49",
        "Grade good or bad, not one to ten"
      ],
      [
        "40:13",
        "Start with a strong model at low effort"
      ]
    ]
  },
  {
    week: 2,
    id: "il1c1a2FufU",
    title: "Full Workshop: Setting Yourself Up for Success",
    by: "Jason Liu, OpenAI",
    length: "1:15:02",
    tool: "Codex",
    level: "Some setup",
    idea: "Keep one long conversation per project, have it save notes to files, and schedule it to wake up and check on things.",
    note: "The speaker has unlimited usage. Your bill will look different.",
    clips: [
      [
        "16:17",
        "Giving it more than a screenshot"
      ],
      [
        "34:34",
        "“Keep an eye on this” becomes a scheduled check"
      ],
      [
        "71:47",
        "Why maximum reasoning is often unnecessary"
      ]
    ]
  },
  {
    week: 3,
    id: "CEvIs9y1uog",
    title: "Don’t Build Agents, Build Skills Instead",
    by: "Barry Zhang and Mahesh Murag, Anthropic",
    length: "16:22",
    tool: "Any tool",
    level: "Anyone",
    idea: "Keep one general agent, and write your know-how into folders it opens only when it needs them.",
    note: "Start here if you watch only one. It was recorded five weeks after skills launched, so testing them is still “future work” in the talk.",
    clips: [
      [
        "2:20",
        "The tax example: expertise beats raw intelligence"
      ],
      [
        "4:02",
        "A repeated script saved as a tool"
      ],
      [
        "8:44",
        "Finance, recruiting and legal staff building skills"
      ]
    ]
  },
  {
    week: 3,
    id: "rjI-Xieb9v8",
    title: "Hill climbing with Claude Code",
    by: "Claude team",
    length: "5:58",
    tool: "Claude Code",
    level: "Anyone",
    idea: "A rising test score can hide worse work. Replace vague checks, use real cases, and measure how much the score wobbles by itself.",
    note: "The best six minutes on this list about testing.",
    clips: [
      [
        "0:27",
        "The score went up and the assistant got worse"
      ],
      [
        "2:12",
        "Swapping made-up cases for real ones"
      ],
      [
        "4:50",
        "Setting a floor for everything else you care about"
      ]
    ]
  },
  {
    week: 3,
    id: "mWvtOHlZM-I",
    title: "Tool, skill, or subagent?",
    by: "Will, Applied AI, Anthropic",
    length: "45:06",
    tool: "Claude Code",
    level: "Engineer",
    idea: "Main instructions hold only what is needed every time. Occasional procedures move into skills. Test after each move.",
    note: "The advice is to use fewer subagents than most people use.",
    clips: [
      [
        "8:36",
        "Contradictory instructions cause a wrong forecast"
      ],
      [
        "22:20",
        "What belongs in the prompt and what in a skill"
      ],
      [
        "35:43",
        "Two good reasons for a subagent"
      ]
    ]
  },
  {
    week: 4,
    id: "ghg9q7ptPtg",
    title: "Claude Code Review, explained",
    by: "Morgan and Qing, Code Review team, Anthropic",
    length: "6:57",
    tool: "Claude Code",
    level: "Anyone",
    idea: "A reviewer that flags everything is useless. Measure what people do with each finding, and how many rounds a fix takes.",
    note: "They saw review and repair loop up to 50 times, with the work drifting away from its purpose.",
    clips: [
      [
        "2:37",
        "Choosing the mistakes worth catching"
      ],
      [
        "3:55",
        "Fifty rounds, and how they fixed it"
      ],
      [
        "4:45",
        "Finders look, verifiers try to disprove"
      ]
    ]
  },
  {
    week: 4,
    id: "AnsXWH2_EBU",
    title: "How Anthropic Merges 30,000 Code Changes a Day",
    by: "Addy Osmani, Anthropic, and Manish Kapur, Sonar",
    length: "18:53",
    tool: "Claude Code",
    level: "Some setup",
    idea: "Ask agents for evidence that the work behaves properly for a user, then have people check the evidence.",
    note: "The title promises more than the talk gives, and Sonar sells checking tools. The part on evidence is good.",
    clips: [
      [
        "3:10",
        "What an unattended software factory means"
      ],
      [
        "7:36",
        "People check videos and screenshots"
      ],
      [
        "16:25",
        "A person still owns every change"
      ]
    ]
  },
  {
    week: 5,
    id: "vlfCjWuv4es",
    title: "Rethinking Claude Code Best Practices",
    by: "Lydia Hallie, Anthropic",
    length: "17:32",
    tool: "Claude Code",
    level: "Some setup",
    idea: "Before you leave an agent alone, block what you cannot undo and set pass-or-fail checks for the rest.",
    note: "In the study the talk cites, automatic checks blocked 89% of clearly dangerous commands. Roughly one in ten still got through.",
    clips: [
      [
        "3:25",
        "What to delete from your instruction file"
      ],
      [
        "6:24",
        "The test: can this mistake be undone?"
      ],
      [
        "14:55",
        "Which changes need zero, one or two reviewers"
      ]
    ]
  },
  {
    week: 5,
    id: "b8SV4U6fEIc",
    title: "How auto mode works with Claude Code",
    by: "Claude team",
    length: "5:42",
    tool: "Claude Code",
    level: "Anyone",
    idea: "A separate checker sees your request and the proposed action, but not the agent’s reasoning, so it cannot be talked round.",
    note: "They still advise reviewing high-stakes actions yourself.",
    clips: [
      [
        "0:00",
        "97% of permission prompts get approved"
      ],
      [
        "0:53",
        "Why the agent must not approve itself"
      ],
      [
        "5:18",
        "Start narrow, then widen"
      ]
    ]
  },
  {
    week: 5,
    id: "eSP7PLTXNy8",
    title: "Build a proactive agent workflow with Claude Code",
    by: "Maya, Applied AI, Anthropic",
    length: "22:04",
    tool: "Claude Code",
    level: "Some setup",
    idea: "For an agent to start work by itself, decide what triggers it, what it can see, and how you check what comes back.",
    note: "A product demo that never mentions cost. It does advise watching the agent’s decisions before letting it act alone.",
    clips: [
      [
        "8:40",
        "Three decisions behind every routine"
      ],
      [
        "12:05",
        "One agent reviews another’s work"
      ],
      [
        "20:07",
        "When to let it act alone"
      ]
    ]
  },
  {
    week: 5,
    id: "xHnlzAPD9QI",
    title: "Automate tasks with the Codex app",
    by: "Codex team, OpenAI",
    length: "4:36",
    tool: "Codex",
    level: "Anyone",
    idea: "Start with automations that only inform you, such as a morning summary, before any that change things.",
    note: "Later examples assume a software team. The first two work anywhere.",
    clips: [
      [
        "0:00",
        "A summary of yesterday, ready each morning"
      ],
      [
        "0:52",
        "A nightly job that repairs its own skills"
      ],
      [
        "2:09",
        "Remembering what it already tried"
      ]
    ]
  },
  {
    week: 6,
    id: "bFcob2p6u3A",
    title: "Execution Is Free. How Ambitious Are You?",
    by: "Jason Liu, OpenAI",
    length: "19:26",
    tool: "Any tool",
    level: "Anyone",
    idea: "When making things is cheap, your value is owning the result and saying precisely what good looks like.",
    note: "An opinion, with little measurement. Execution is free when your usage is unlimited, as it is for the speaker.",
    clips: [
      [
        "6:00",
        "The danger of becoming a passive observer"
      ],
      [
        "8:37",
        "Taste as something you can describe"
      ],
      [
        "11:10",
        "Study good examples before asking for better"
      ]
    ]
  },
  {
    week: 6,
    id: "u6jJcIFDLE4",
    title: "Why We Killed Our Multi-Agent Pipeline",
    by: "Subbiah Sethuraman and Abhilash Asokan, ZS",
    length: "15:00",
    tool: "Any tool",
    level: "Some setup",
    idea: "Let one agent own the reasoning from start to finish, and give the predictable steps to ordinary software.",
    note: "The counter-argument to this whole page, from practitioners and not from a lab. Watch it before you add a seventh agent.",
    clips: [
      [
        "3:49",
        "Right cause, wrong action"
      ],
      [
        "6:23",
        "Watching one agent start from an empty folder"
      ],
      [
        "13:38",
        "Four lessons in under a minute"
      ]
    ]
  },
  {
    week: 6,
    id: "TvsF67C2F54",
    title: "How to Ship Millions of Lines of Agent-Written Code",
    by: "Jarred Sumner, Anthropic",
    length: "22:30",
    tool: "Claude Code",
    level: "Engineer",
    idea: "Decide how you will prove the work is right before you decide how agents will do it.",
    note: "If you do not write code, go straight to the last clip.",
    clips: [
      [
        "4:20",
        "Why rewritten tests lose your trust"
      ],
      [
        "11:14",
        "The faster result that was not shipped"
      ],
      [
        "19:25",
        "Three daily prompts: continue, why, go faster"
      ]
    ]
  }
]

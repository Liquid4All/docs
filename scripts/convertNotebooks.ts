/**
 * Converts the cookbook's fine-tuning notebooks into docs pages.
 *
 * Each page gets an "Open in Colab" badge that opens the notebook from the cookbook
 * repository, then the notebook's markdown and code cells. Cell outputs are dropped.
 * The pages were generated once and are now edited by hand; changes are synced back to
 * the notebooks. The script skips pages that already exist, so it only creates new ones.
 * Pass --force to overwrite existing pages (this discards their hand edits).
 *
 *   npm run notebooks:convert -- --cookbook ../cookbook [--force]
 */
import { Command } from 'commander';
import * as fs from 'fs';
import * as path from 'path';

const REPO_ROOT = path.resolve(__dirname, '..');
const NOTEBOOK_DIR = 'finetuning/notebooks';
const COLAB_BASE = `https://colab.research.google.com/github/Liquid4All/cookbook/blob/main/${NOTEBOOK_DIR}`;

interface Page {
  /** Notebook file name in the cookbook, without .ipynb */
  notebook: string;
  /** Output page path relative to the repo root, without .mdx */
  out: string;
  title: string;
  sidebarTitle?: string;
  description: string;
  /** MDX inserted between the Colab badge and the notebook content */
  intro?: string;
}

const card = (title: string, href: string, body: string) =>
  `<Card title="${title}" href="${href}">\n  ${body}\n</Card>`;

const SFT_OTHER_MODELS = `Fine-tune other model types with supervised fine-tuning:

<CardGroup cols={3}>

${[
  card('Vision', '/lfm/fine-tuning/notebooks/vision-sft', 'Read receipt photos into JSON.'),
  card('Audio: voice commands', '/lfm/fine-tuning/notebooks/audio-voice-commands', 'Map spoken commands to function calls.'),
  card('Audio: new voice', '/lfm/fine-tuning/notebooks/audio-new-voice', 'Teach the model a new speaking voice.'),
  card('Omni: voice commands', '/lfm/fine-tuning/notebooks/omni-voice-commands', 'Map spoken commands to function calls.'),
  card('Omni: spoken image Q&A', '/lfm/fine-tuning/notebooks/omni-image-qa', 'Answer spoken questions about images.'),
  card('Decision models', '/lfm/fine-tuning/notebooks/decision-sft', 'Classify customer requests by intent.'),
].join('\n\n')}

</CardGroup>`;

const RLVR_OTHER_MODELS = `Train other model types with verifiable rewards:

<CardGroup cols={3}>

${card('Vision', '/lfm/fine-tuning/notebooks/vision-rlvr', 'Transcribe formula images into LaTeX.')}

</CardGroup>`;

const PAGES: Page[] = [
  // Technique pages: the text-model notebook for each technique
  {
    notebook: 'lfm3_cpt_with_trl',
    out: 'lfm/fine-tuning/techniques/cpt',
    title: 'Continued pre-training (CPT)',
    description: 'Continue pre-training a text LFM on raw text from a new domain with TRL and LoRA.',
  },
  {
    notebook: 'lfm3_sft_with_trl',
    out: 'lfm/fine-tuning/techniques/sft',
    title: 'Supervised fine-tuning (SFT)',
    description: 'Fine-tune a text LFM to turn messy documents into schema-following JSON with TRL and LoRA.',
    intro: SFT_OTHER_MODELS,
  },
  {
    notebook: 'lfm3_dpo_with_trl',
    out: 'lfm/fine-tuning/techniques/preference-tuning',
    title: 'Preference optimization',
    description: "Train a text LFM with DPO to answer only from retrieved documents, and to say when the answer isn't there.",
  },
  {
    notebook: 'lfm3_grpo_with_trl',
    out: 'lfm/fine-tuning/techniques/verifiable-rewards',
    title: 'Reinforcement learning from verifiable rewards (RLVR)',
    sidebarTitle: 'Reinforcement learning (RLVR)',
    description: 'Train a text LFM with GRPO to pick the right tools for a phone assistant, scored by verifiable rewards.',
    intro: RLVR_OTHER_MODELS,
  },
  {
    notebook: 'antidoom_with_trl',
    out: 'lfm/fine-tuning/techniques/antidoom',
    title: 'Antidoom',
    description: 'Reduce doom loops, where a small reasoning model repeats itself until the context runs out, with TRL.',
  },

  // Train: other model types
  {
    notebook: 'lfm3_vl_sft_with_trl',
    out: 'lfm/fine-tuning/notebooks/vision-sft',
    title: 'Supervised fine-tuning for vision models',
    sidebarTitle: 'Supervised fine-tuning (SFT)',
    description: 'Fine-tune a vision LFM to read receipt photos into JSON with TRL and LoRA.',
  },
  {
    notebook: 'lfm3_vl_grpo_with_trl',
    out: 'lfm/fine-tuning/notebooks/vision-rlvr',
    title: 'Reinforcement learning for vision models',
    sidebarTitle: 'Reinforcement learning (RLVR)',
    description: 'Train a vision LFM with GRPO to transcribe formula images into LaTeX.',
  },
  {
    notebook: 'lfm3_audio_sft_with_transformers',
    out: 'lfm/fine-tuning/notebooks/audio-voice-commands',
    title: 'Voice commands to function calls with audio models',
    sidebarTitle: 'Voice commands',
    description: 'Fine-tune an audio LFM to map spoken smart-home commands to function calls with Transformers.',
  },
  {
    notebook: 'lfm3_audio_tts_sft_with_transformers',
    out: 'lfm/fine-tuning/notebooks/audio-new-voice',
    title: 'Teach an audio model a new voice',
    sidebarTitle: 'New voice',
    description: 'Fine-tune an audio LFM to speak with a new, consistent voice with Transformers.',
  },
  {
    notebook: 'lfm3_omni_sft_with_transformers',
    out: 'lfm/fine-tuning/notebooks/omni-voice-commands',
    title: 'Voice commands to function calls with omni models',
    sidebarTitle: 'Voice commands',
    description: 'Fine-tune an omni LFM to map spoken smart-home commands to function calls with Transformers.',
  },
  {
    notebook: 'lfm3_omni_vqa_sft_with_transformers',
    out: 'lfm/fine-tuning/notebooks/omni-image-qa',
    title: 'Spoken image Q&A with omni models',
    sidebarTitle: 'Spoken image Q&A',
    description: 'Fine-tune an omni LFM to answer spoken questions about medical images with Transformers.',
  },
  {
    notebook: 'sft_for_decision_models_with_trl',
    out: 'lfm/fine-tuning/notebooks/decision-sft',
    title: 'Supervised fine-tuning for decision models',
    sidebarTitle: 'Supervised fine-tuning (SFT)',
    description: 'Fine-tune a decision model to route customer requests by intent with TRL and LoRA.',
  },

  // Framework pages only (not in the sidebar)
  {
    notebook: 'cpt_text_completion_with_unsloth',
    out: 'lfm/fine-tuning/notebooks/unsloth-cpt-text-completion',
    title: 'Continued pre-training for text completion with Unsloth',
    description: 'Continue pre-training an LFM on raw text for text completion with Unsloth.',
  },
  {
    notebook: 'cpt_translation_with_unsloth',
    out: 'lfm/fine-tuning/notebooks/unsloth-cpt-translation',
    title: 'Continued pre-training for translation with Unsloth',
    description: 'Continue pre-training an LFM for a new translation language with Unsloth.',
  },
  {
    notebook: 'sft_with_unsloth',
    out: 'lfm/fine-tuning/notebooks/unsloth-sft',
    title: 'Supervised fine-tuning with Unsloth',
    description: 'Fine-tune a text LFM with supervised fine-tuning and LoRA using Unsloth.',
  },
  {
    notebook: 'grpo_with_unsloth',
    out: 'lfm/fine-tuning/notebooks/unsloth-grpo',
    title: 'Reinforcement learning with Unsloth',
    description: 'Train a text LFM with GRPO and LoRA using Unsloth.',
  },
  {
    notebook: 'sft_for_vision_language_model_with_unsloth',
    out: 'lfm/fine-tuning/notebooks/unsloth-vision-sft',
    title: 'Supervised fine-tuning for vision models with Unsloth',
    description: 'Fine-tune a vision LFM with supervised fine-tuning and LoRA using Unsloth.',
  },
  {
    notebook: 'sft_for_decision_models_with_unsloth',
    out: 'lfm/fine-tuning/notebooks/unsloth-decision-sft',
    title: 'Supervised fine-tuning for decision models with Unsloth',
    description: 'Fine-tune a decision model for intent classification with Unsloth.',
  },
  {
    notebook: 'sft_for_vision_language_model_with_halo',
    out: 'lfm/fine-tuning/notebooks/halo-vision-sft',
    title: 'Supervised fine-tuning for vision models with Halo',
    description: 'Fine-tune a vision LFM with a LoRA adapter using Halo.',
  },
  {
    notebook: 'sft_moe_with_halo',
    out: 'lfm/fine-tuning/notebooks/halo-moe-sft',
    title: 'Supervised fine-tuning for MoE models with Halo',
    description: 'Fine-tune an LFM mixture-of-experts model using Halo.',
  },
];

interface Cell {
  cell_type: 'markdown' | 'code' | 'raw';
  source: string | string[];
}

const text = (source: string | string[]) => (Array.isArray(source) ? source.join('') : source);

/** Make prose (outside code) safe for Mintlify's MDX parser. */
function escapeProse(prose: string): string {
  return prose
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<br\s*\/?>/gi, '')
    .replace(/<\/a><\/a>/g, '</a>')
    .replace(/<img\b([^>]*?)\s*\/?>/gi, (_, attrs) => `<img${attrs}></img>`)
    .replace(/<([a-z][a-z0-9]*)\b([^>]*)>/gi, (_, tag, attrs) => `<${tag}${attrs.replace(/\bclass=/g, 'className=')}>`)
    .replace(/<(?![a-zA-Z/])/g, '&lt;')
    .replace(/[{}]/g, (c) => `\\${c}`);
}

/** Point relative links to other notebooks at their docs page, or at GitHub if there is none. */
function rewriteNotebookLinks(line: string): string {
  return line.replace(/\]\((?:\.\/)?([\w-]+)\.ipynb(#[^)]*)?\)/g, (_, name: string, hash = '') => {
    const page = PAGES.find((p) => p.notebook === name);
    const href = page ? `/${page.out}` : `https://github.com/Liquid4All/cookbook/blob/main/${NOTEBOOK_DIR}/${name}.ipynb`;
    return `](${href}${hash})`;
  });
}

/** Escape prose but leave inline code spans untouched. */
function escapeLine(line: string): string {
  return rewriteNotebookLinks(line)
    .split(/(`+[^`]*?`+)/)
    .map((part, i) => (i % 2 === 1 ? part : escapeProse(part)))
    .join('');
}

function convertMarkdown(md: string, state: { isFirst: boolean; seenSection: boolean }): string {
  // Unsloth's promo block (logos, Discord and GitHub buttons)
  md = md.replace(/<div class="align-center">[\s\S]*?<\/div>/g, '');
  let lines = md.split('\n');
  if (state.isFirst) {
    const h1 = lines.findIndex((l) => /^#\s/.test(l));
    if (h1 !== -1) lines.splice(h1, 1);
    state.isFirst = false;
  }
  // Badges (Colab, GitHub, Discord) are replaced by the page's own Colab button
  lines = lines.filter((l) => !/colab-badge\.svg|img\.shields\.io/.test(l));

  const out: string[] = [];
  let inFence = false;
  for (const line of lines) {
    if (/^\s*(```|~~~)/.test(line)) {
      inFence = !inFence;
      out.push(line);
      continue;
    }
    if (inFence) {
      out.push(line);
      continue;
    }
    const heading = line.match(/^(#{1,5})\s+(.*)$/);
    if (heading) {
      // Notebook H1 sections become H2; subsections under the intro keep their level
      const level = heading[1].length;
      if (level === 1) state.seenSection = true;
      const newLevel = level === 1 ? 2 : state.seenSection ? level + 1 : level;
      out.push(`${'#'.repeat(newLevel)} ${escapeLine(heading[2])}`);
      continue;
    }
    out.push(escapeLine(line));
  }
  return out.join('\n').trim();
}

function convertCode(code: string): string {
  const fence = code.includes('```') ? '~~~~' : '```';
  return `${fence}python\n${code.trimEnd()}\n${fence}`;
}

function convertPage(page: Page, cookbook: string): string {
  const file = path.join(cookbook, NOTEBOOK_DIR, `${page.notebook}.ipynb`);
  const nb = JSON.parse(fs.readFileSync(file, 'utf8')) as { cells: Cell[] };
  const state = { isFirst: true, seenSection: false };

  const body = nb.cells
    .map((cell) => {
      const src = text(cell.source);
      if (!src.trim()) return '';
      if (cell.cell_type === 'markdown') return convertMarkdown(src, state);
      if (cell.cell_type === 'code') return convertCode(src);
      return '';
    })
    .filter(Boolean)
    .join('\n\n');

  const frontmatter = [
    '---',
    `title: ${JSON.stringify(page.title)}`,
    ...(page.sidebarTitle ? [`sidebarTitle: ${JSON.stringify(page.sidebarTitle)}`] : []),
    `description: ${JSON.stringify(page.description)}`,
    '---',
  ].join('\n');

  const badge = `<div className="colab-link">
  <a href="${COLAB_BASE}/${page.notebook}.ipynb" target="_blank">
    <img src="https://colab.research.google.com/assets/colab-badge.svg" alt="Open in Colab"></img>
  </a>
</div>`;

  const notice = `{/* Converted from ${NOTEBOOK_DIR}/${page.notebook}.ipynb in Liquid4All/cookbook by scripts/convertNotebooks.ts. Edited by hand since; sync changes back to the notebook. */}`;

  return [frontmatter, notice, badge, page.intro, body].filter(Boolean).join('\n\n') + '\n';
}

const program = new Command()
  .option('--cookbook <path>', 'path to a local clone of Liquid4All/cookbook', '../cookbook')
  .option('--force', 'overwrite existing pages, discarding their hand edits', false)
  .parse();

const { cookbook: cookbookOption, force } = program.opts();
const cookbook = path.resolve(REPO_ROOT, cookbookOption as string);
for (const page of PAGES) {
  const outFile = path.join(REPO_ROOT, `${page.out}.mdx`);
  if (fs.existsSync(outFile) && !force) {
    console.log(`${page.out}.mdx exists, skipped (pass --force to overwrite)`);
    continue;
  }
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, convertPage(page, cookbook));
  console.log(`${page.notebook}.ipynb -> ${page.out}.mdx`);
}

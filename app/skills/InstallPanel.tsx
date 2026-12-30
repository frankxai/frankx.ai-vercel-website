'use client'

import { Fragment, useState } from 'react'
import Link from 'next/link'
import { Check, Copy } from 'lucide-react'

import { trackEvent } from '@/lib/analytics'
import {
  agents,
  installCommand,
  installCommandParts,
  installFolder,
  LIBRARY_SKILL_COUNT,
  LIBRARY_URL,
  skillSourceUrl,
  starterSkills,
  type AgentId,
  type StarterSkillId,
} from './skills-data'

const textLink =
  'rounded text-emerald-300 underline decoration-emerald-300/40 underline-offset-4 hover:text-emerald-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300'

export function InstallPanel() {
  const [skillId, setSkillId] = useState<StarterSkillId>(starterSkills[0].id)
  const [agentId, setAgentId] = useState<AgentId>(agents[0].id)
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'error'>('idle')

  const skill = starterSkills.find((item) => item.id === skillId) ?? starterSkills[0]
  const command = installCommand(skillId, agentId)

  async function copy() {
    try {
      await navigator.clipboard.writeText(command)
      setCopyState('copied')
      trackEvent('skill_install_copied', { skill: skillId, agent: agentId })
    } catch {
      setCopyState('error')
    }
  }

  return (
    <div id="install" className="min-w-0 scroll-mt-28 rounded-3xl border border-white/10 bg-[#050a12]">
      <div className="p-5 sm:p-7">
        <h2 className="font-display text-xl font-semibold text-white">{skill.job}</h2>
        <p className="mt-2 text-base leading-relaxed text-white/70 sm:min-h-[3.25rem]">{skill.detail}</p>

        <pre
          translate="no"
          className="mt-5 whitespace-pre-wrap break-words rounded-2xl border border-white/10 bg-white/[0.03] p-4 font-mono text-sm leading-relaxed text-emerald-200"
        >
          <code>
            {installCommandParts(skillId, agentId).map((part, index) => (
              <Fragment key={index}>
                {index > 0 && ' '}
                <span className="inline-block max-w-full">{part}</span>
              </Fragment>
            ))}
          </code>
        </pre>

        <button
          type="button"
          onClick={copy}
          className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-emerald-400 px-6 py-3 text-base font-semibold text-[#07120d] transition-colors hover:bg-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050a12] [touch-action:manipulation]"
        >
          {copyState === 'copied' ? (
            <Check className="h-4 w-4" aria-hidden />
          ) : (
            <Copy className="h-4 w-4" aria-hidden />
          )}
          {copyState === 'copied' ? 'Copied' : 'Copy install command'}
        </button>
        <p role="status" aria-live="polite" className={copyState === 'error' ? 'mt-2 text-sm text-rose-300' : 'sr-only'}>
          {copyState === 'copied'
            ? 'Install command copied'
            : copyState === 'error'
              ? 'Copying is blocked in this browser. Select the command to copy it.'
              : ''}
        </p>

        <p className="mt-4 text-sm leading-relaxed text-white/65">
          Run it in your project folder. It adds{' '}
          <code translate="no" className="break-words font-mono text-white/85">
            {installFolder(skillId, agentId)}
          </code>
          .{' '}
          <a
            href={skillSourceUrl(skillId)}
            target="_blank"
            rel="noopener noreferrer"
            className={textLink}
          >
            Read this skill first
          </a>
        </p>
      </div>

      <fieldset className="border-t border-white/10 p-5 sm:px-7">
        <legend className="sr-only">Your coding agent</legend>
        <p aria-hidden className="text-sm font-medium text-white/85">
          Your coding agent
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {agents.map((agent) => (
            <label
              key={agent.id}
              className="flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-white/10 px-2 text-center text-sm text-white/75 transition-colors hover:border-white/25 has-[:checked]:border-emerald-400/60 has-[:checked]:bg-emerald-400/10 has-[:checked]:text-white has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-emerald-300"
            >
              <input
                type="radio"
                name="skill-agent"
                value={agent.id}
                checked={agentId === agent.id}
                onChange={() => {
                  setAgentId(agent.id)
                  setCopyState('idle')
                }}
                className="sr-only"
              />
              {agent.label}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="border-t border-white/10 p-5 sm:px-7 sm:pb-7">
        <legend className="sr-only">What you want help with</legend>
        <p aria-hidden className="text-sm font-medium text-white/85">
          What you want help with
        </p>
        <div className="mt-3 grid gap-x-4 sm:grid-cols-2">
          {starterSkills.map((item) => (
            <label
              key={item.id}
              className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-1 text-base text-white/70 transition-colors hover:text-white has-[:checked]:text-white has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-emerald-300"
            >
              <input
                type="radio"
                name="skill-job"
                value={item.id}
                checked={skillId === item.id}
                onChange={() => {
                  setSkillId(item.id)
                  setCopyState('idle')
                }}
                className="h-4 w-4 shrink-0 accent-emerald-400 focus-visible:outline-none"
              />
              {item.job}
            </label>
          ))}
        </div>
        <p className="mt-5 text-sm leading-relaxed text-white/65">
          Six of the {LIBRARY_SKILL_COUNT} skills in the library.{' '}
          <a href={`${LIBRARY_URL}/blob/main/docs/CATALOG.md`} target="_blank" rel="noopener noreferrer" className={textLink}>
            See the full list
          </a>{' '}
          or{' '}
          <Link href="/resources/skills" className={textLink}>
            browse by subject
          </Link>
          .
        </p>
      </fieldset>
    </div>
  )
}

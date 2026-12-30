#!/usr/bin/env bash
# .claude/hooks/session-start-excellence.sh — SessionStart note
#
# The contract is AGENTS.md. This prints only what a commit hook will reject,
# so a session does not find out at commit time.

cat <<'MSG'
frankx.ai: production site, contract in AGENTS.md.

A commit that touches content/blog/**.mdx is checked by blog-commit-gate.sh:
title up to 60 characters, description up to 155, headings that follow the
argument, and a clean scripts/voice-audit.sh. Flagship posts also need tldr,
lastModified and a section with the best counter-argument.

Pipelines: /flagship for long-form with evidence, /publish-content for a
standard post, /seo-check for search.
MSG

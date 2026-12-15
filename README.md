# GoBanana plugin

The GoBanana plugin for Claude Code and claude.ai (version 0.12.5), and a starter project to build a page in. This repo is written by a release script; changes made here are replaced on the next release.

## Install the plugin

In Claude Code, from your shell (version 2.1.292 or later):

```bash
claude plugin install gobanana --marketplace MaherFayad/gobanana-plugin
```

On any version, inside Claude Code:

```bash
/plugin marketplace add MaherFayad/gobanana-plugin
/plugin install gobanana@gobanana
```

On claude.ai (Pro, Max, Team or Enterprise): Customize, Plugins, Add, Add marketplace, paste `MaherFayad/gobanana-plugin`, then Add on GoBanana and Connect in its Connectors tab.

## Other coding agents: the skills

Cursor, Codex, VS Code, Windsurf and other agents the skills CLI supports (Node.js 22.20 or later), from your project:

```bash
npx skills add MaherFayad/gobanana-plugin
```

This adds the skills only, not the agents or connector. Connect the GoBanana server in your agent too: https://gobanana.fun/docs/setup/overview/

## Start a project

```bash
npx degit MaherFayad/gobanana-plugin/starter my-app
cd my-app
npm install
```

A Next.js app with Tailwind CSS v4 and shadcn/ui, with the GoBanana plugin turned on in `.claude/settings.json`. See `starter/README.md`.

## GoBanana on Glama

[![GoBanana MCP connector](https://glama.ai/mcp/connectors/io.github.MaherFayad/gobanana/badges/score.svg)](https://glama.ai/mcp/connectors/io.github.MaherFayad/gobanana)

On the [GoBanana Glama listing](https://glama.ai/mcp/connectors/io.github.MaherFayad/gobanana) you can see every tool, check the quality score and try the server online before you install it.

## What the plugin runs, sends and fetches

- It connects to the GoBanana server (https://gobanana.fun/api/mcp?client=plugin, OAuth) and sends it your brief, the intake answers, your ratings and the boards you build; the server sends back references (links and metadata), directions, board data and export files.
- Screenshots of your own drafts are uploaded to your board only when a skill places them (never a reference image).
- The check scripts in `gobanana/tools/` run with your own Node.js when a skill runs them. They load Playwright from your project and ffmpeg from your PATH, install nothing, write to `design/gobanana/.checks/` or the folder you name, and delete only the temporary folder they made in the same run. gb-fidelity reads the hero image from its link into memory; gb-frames downloads a video reference into its run folder and deletes it after.
- The skills and agents follow the playbooks bundled in `gobanana/playbooks/`, read from disk and updated with each plugin release: nothing is fetched at run time to follow. No hooks, no settings changes; CLAUDE.md, AGENTS.md and editor rules are written only when you ask, after you see the exact block.

## What is here

- `.claude-plugin/marketplace.json`: the marketplace, with one plugin.
- `gobanana/`: the plugin (its skills, agents, bundled playbooks and check scripts).
- `directory/`: the same plugin, file for file, at the path the Claude plugin directory reads.
- `starter/`: the starter project.

Docs: https://gobanana.fun/docs

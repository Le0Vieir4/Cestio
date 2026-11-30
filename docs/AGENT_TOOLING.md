# Agent Tooling

This document describes tools for incremental implementation. These are not runtime application dependencies. AGENTS.md and the product documents remain authoritative. The user has authorized implementation, but external services, publishing and architectural deviations still require their own approval.

## Skills

Use the [official Expo skills](https://docs.expo.dev/skills/) if available in the agent environment. Read the applicable skill before working, verify its relevance to the installed SDK, and never treat a skill as permission to expand scope.

| Skill | Purpose |
| --- | --- |
| expo-overview | Expo task entry point and SDK guidance |
| expo-project-structure | Initial project organization |
| expo-router | Native navigation and routing |
| expo-design-system | Semantic tokens and component conventions |
| expo-native-ui / expo-ui | Native screens and controls |
| expo-dev-client | Native development builds |
| eas-app-stores | Android build and distribution |
| Impeccable (optional) | Design review within Organic Minimalism; adapt any web-oriented suggestions to React Native |

## Verification tools

- Terminal, repository search and Git for scoped development and review.
- Android Studio emulator or a physical device, ADB and Maestro for native screen interaction and screenshots. A browser MCP may help inspect a web preview, but is not a substitute for testing Android behavior.
- Expo MCP is optional; review the [official documentation](https://docs.expo.dev/mcp.md), available capabilities, permissions and account requirements before connecting it. No credentials or external service setup without approval.
- Use stable version-matched documentation for Expo, React Native, Drizzle and the selected styling library.

## Agent working rules

Read AGENTS.md, TECH_STACK.md, ARCHITECTURE.md, DESIGN.md and the relevant feature requirements first. Use native components and approved tokens. Keep dependencies minimal and report any proposed change to the baseline. Preserve offline behavior and financial invariants. Test actual Android interactions when available, report what was and was not verified, and do not claim tests passed without running them. Never use a browser-only success as evidence of native compatibility. Do not create accounts, connect services, add analytics or upload user data without approval.

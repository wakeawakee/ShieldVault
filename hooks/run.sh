#!/bin/sh
# Runs one ShieldVault hook. If Node 20+ is missing, answer fail-closed with a clear
# message instead of letting the hook error out (which Claude Code treats as a pass).
h="$1"
dir=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
if command -v node >/dev/null 2>&1 && [ "$(node -p 'process.versions.node.split(".")[0]' 2>/dev/null || echo 0)" -ge 20 ]; then
  exec node "$dir/bin/$h.js"
fi
msg="ShieldVault needs Node.js 20 or newer on your PATH and could not find it, so protection is OFF. Install Node 20+ (https://nodejs.org) or disable the plugin with /plugin."
case "$h" in
  pre-tool) printf '{"hookSpecificOutput":{"hookEventName":"PreToolUse","permissionDecision":"deny","permissionDecisionReason":"%s"}}' "$msg" ;;
  post-tool) printf '{"continue":false,"stopReason":"%s"}' "$msg" ;;
  prompt-submit) printf '{"decision":"block","reason":"%s"}' "$msg" ;;
  session-start) printf '{"hookSpecificOutput":{"hookEventName":"SessionStart","additionalContext":"WARNING: %s Tell the user."}}' "$msg" ;;
esac
exit 0

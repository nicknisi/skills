#!/usr/bin/env bash
# opencode. MODEL like provider/model from your opencode config.
# Note: automatic trace.md extraction for opencode is not yet implemented in
# scripts/extract_session.py; raw JSONL output is still saved to $TRACE_DIR/session.jsonl.
set -uo pipefail
opencode run --dir "$WORKSPACE" --format json --auto ${MODEL:+-m "$MODEL"} ${STUDENT_ARGS:-} "$(cat "$PROMPT_FILE")" \
  | tee "$TRACE_DIR/session.jsonl"
exit ${PIPESTATUS[0]}

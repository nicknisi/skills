// Resolve what a verification script should point at.
//
// Pass a URL — most often a route on a local dev server — and the script
// inspects it as it stands. Nothing else is required: no config, no repo layout.
//
//   node scripts/lines.js http://localhost:3000/pricing

function looksLikeUrl(arg) {
  return /^https?:\/\//i.test(arg) || /^localhost([:/]|$)/i.test(arg);
}

function resolve(arg) {
  if (!arg || !looksLikeUrl(arg)) return null;
  const url = /^https?:\/\//i.test(arg) ? arg : `http://${arg}`;
  return { url, name: url.replace(/^https?:\/\//, ''), theme: '', shared: '' };
}

// Exit with a usage message rather than a stack trace when no valid URL is passed.
function resolveOrExit(arg, usage) {
  const target = resolve(arg);
  if (target) return target;
  console.error(usage);
  if (arg) {
    console.error(
      `\n"${arg}" does not look like a URL.` +
        `\nPass a URL to inspect any page, for example http://localhost:3000/.`,
    );
  }
  process.exit(1);
}

// Report the one line that matters. Pointing a tool at a dev server that is not
// running is the most common mistake, and a Playwright stack trace buries it.
function fail(err) {
  const message = String(err && err.message ? err.message : err);
  const first = message.split('\n')[0];
  if (/ERR_CONNECTION_REFUSED|ECONNREFUSED/.test(message)) {
    console.error(`Could not reach that URL — is the dev server running?\n${first}`);
  } else {
    console.error(first);
  }
  process.exit(1);
}

module.exports = { resolve, resolveOrExit, fail };

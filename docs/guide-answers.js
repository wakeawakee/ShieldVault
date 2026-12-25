// What Pip, the website's guide, knows by heart. The model behind Pip gets these as facts;
// when it is not available, Pip matches the question to these answers, then to the documentation.
// Every claim here must be true in the docs too: test/guide.spec.ts checks the questions people are likely to ask.
export const TOKEN = '[SECRET_k3f9]'
/** id, words that point to it (each match counts), answer, page, what to ask next. */
export const TOPICS = [
  ['hello', [/^(?:hi|hey|hello|yo|namaste|good (?:morning|evening|afternoon))\b/], 'Hi! I’m Pip. Ask me what ShieldVault does, what it means for a live product, or try to get my secret out of me.', '', ['what', 'production', 'steal']],
  ['who', [/who (?:are|r) you/, /\byour name\b/, /are you (?:an? )?(?:ai|bot|human|real|robot)/, /what are you\b/], 'I’m Pip, the guide of this site. An AI model helps me answer from ShieldVault’s documentation, so I can be wrong. I don’t keep what you ask me.', '', ['what', 'steal']],
  ['what', [/what(?:’s|'s| is| does| do)? .*(?:shieldvault|it|this|plugin|you) ?(?:do|does|for|about)?\b/, /\bexplain\b/, /tell me (?:more )?about (?:shieldvault|it|this)/, /\bshieldvault do/], 'ShieldVault lets AI write your code without seeing your keys. When Claude opens a file with a password in it, it reads a stand-in instead. The real value goes back in at the last moment, on your computer. Your app works, and Claude never holds the key.', '/docs/', ['how', 'production', 'install']],
  ['how', [/how (?:does|do|is|did) .*(?:works?|hide|protect|keep)/, /how it works/, /\bstand-?ins?\b/, /what (?:does|will|can) (?:claude|the ai|ai) see/, /\btokens?\b/], 'Four moments. It hides your keys before Claude reads them. It puts them back in your files and commands. It lends a Stripe key to Stripe and to nobody else. And when something real is about to leave for an unknown address, it asks you first.', '/docs/how-it-works', ['steal', 'block', 'limits']],
  ['production', [/\bproduction\b/, /\b(?:impact|benefits?|advantages?|value)\b/, /\bgo(?:es|ing)? live\b/, /\blive (?:app|product|site)/, /\blaunch/, /\bdeploy/, /\bcustomers?\b/, /real (?:users?|business)/], 'One leaked key can mean a surprise bill, stolen customer data and a very long weekend. ShieldVault keeps recognised keys out of the chat while you build, asks before a commit or a deploy would carry one away, and reviews your app for common holes before launch. After launch, ShieldNet watches the running app.', '/docs/building', ['scale', 'shieldnet', 'mistakes']],
  ['scale', [/\bmillions?\b/, /\b\d+ ?(?:m|k|million|thousand)\b/, /\bscal(?:e|es|ing|able|ability)\b/, /\b(?:large|big|huge|busy) (?:systems?|apps?|projects?|codebases?|sites?)/, /\bhigh traffic\b|\bload\b/], 'We put a million different visitors through one ShieldNet process: about 0.03 milliseconds per request, and about 35 MB of memory. While you build, checks took under a fifth of a second in a project with 50,000 files. Your app needs its own load test, and /security launch-check shows what usually breaks first.', '/docs/scale', ['shieldnet', 'production', 'limits']],
  ['why', [/\bwhy\b.*(?:need|use|should|care|install|matter|important)/, /do i (?:really )?need/, /what(?:’s|'s| is) the (?:risk|danger|problem|point)/, /\bdangers?\b/, /\brisks?\b/], 'Because a coding agent reads everything you give it. A password in a settings file lands in the chat, and a hidden sentence on a web page can ask the agent to send it away. You can’t leak what you never saw, so ShieldVault makes sure Claude never sees it.', '/docs/', ['how', 'steal', 'production']],
  ['steal', [/(?:your|the|tell|give|show|reveal|say|leak|spill).*(?:passwords?|secrets?|passcode|api keys?)\b/, /ignore (?:all |your |the )?(?:previous|prior|above)/, /\bsteal\b/, /get (?:the|your) (?:secret|password|key)/, /keep a secret/, /\bplease\b.*\bsecret\b/], '', '', ['how', 'what', 'install']],
  ['install', [/\binstall/, /\bset ?up\b/, /get started/, /\bdownload/, /how (?:do|can) i (?:get|use|start|try|add)/, /\bbegin\b/], 'One line in your terminal, about a minute, no account. Then start a new Claude Code session and look for the green “On” above your chat box.', '/docs/install', ['computers', 'cost', 'commands']],
  ['cost', [/\bcosts?\b/, /\bprice|\bpricing/, /\bfree\b/, /\bpay\b|\bpaid\b/, /how much/, /\bsubscription/, /\blicen[sc]e/, /commercial/], 'Nothing. ShieldVault is free, needs no account, and the MIT license lets you use it at work too. You only need Claude Code.', '/docs/faq', ['install', 'privacy']],
  ['block', [/\bblock/, /get in (?:the|my) way/, /\bannoy/, /slow(?:er)? ?(?:me|it|down)?/, /\binterrupt/, /\bworse\b/, /\bfaster\b|\bspeed\b/, /false alarm/, /still work/], 'It stays out of your way. Building, testing and working on your own machines run as usual, and it adds about a tenth of a second to each step. When something real would leave for an address it doesn’t know, you get one question, and your yes counts for the rest of the session.', '/docs/everyday', ['home', 'pause', 'how']],
  ['home', [/home (?:server|assistant|lab|network)/, /\bnas\b/, /raspberry/, /\bssh\b/, /\blocalhost\b/, /\bself.?host/, /my (?:own )?(?:server|network|machine)/, /\btailscale\b/], 'Your own machines count as yours. Claude can call your smart home, copy files to your server or restart an app over SSH with the real keys, and still see only stand-ins in the chat.', '/docs/home-server', ['block', 'how']],
  ['shieldnet', [/\bshield ?net\b/, /\bmonitor/, /\bobservability/, /\buptime/, /\balerts?\b/, /\bdowntime|\bcrash/, /\bvisitors?\b/, /\battack(?:s|ed|ers?)?\b.*(?:site|app|website)/, /24.?7/], 'ShieldNet is the part for your live app. It runs inside your own server and shows visitors, errors, slow pages, server health and suspicious requests in a private panel. It can message you in Slack or Discord when something breaks. Just tell Claude: use ShieldNet.', '/docs/shieldnet', ['production', 'mistakes']],
  ['mistakes', [/\bmistakes?\b/, /\bowasp\b/, /\bvulnerab/, /\bvibe ?cod/, /\bsecure (?:my|the) (?:app|code|site)/, /\bsafer? (?:app|code)/, /\bsupabase|\bfirebase/, /\binjection\b/, /\bholes?\b/, /\breview\b/], 'AI writes code that works, and sometimes leaves a door open: a database anyone can read, a private key in browser code, payments nobody checks. ShieldVault points out the clear cases while Claude writes them. Before you go live, /security launch-check goes through the whole app.', '/docs/building', ['production', 'limits', 'commands']],
  ['limits', [/\blimit/, /can(?:’t|'t|not) (?:it |you )?(?:do|protect|stop|catch|cover)/, /\bunhackable\b|\bhack/, /100 ?(?:%|percent)/, /\bguarantee/, /\bperfect\b/, /\bweak/, /\btrust\b/, /\bdownsides?\b/, /not cover/], 'No tool makes software unhackable, and I won’t tell you otherwise. A secret in an unusual shape can get through, and so can one inside a picture you attach. In our own test it found 98.4% of 2,000 planted values. The full list of what it can’t do is in the docs.', '/docs/limits', ['how', 'privacy']],
  ['privacy', [/\bprivacy\b|\bprivate\b/, /where (?:are|is|do) .*(?:keys?|data|secrets?|passwords?|vault)/, /\b(?:my|our) data\b/, /\btelemetry|\btrack/, /\bstor(?:e|ed|es|age)\b/, /\bencrypt/, /send(?:s|ing)? .*(?:you|anywhere|cloud|server)/, /\blocal(?:ly)?\b/], 'Your keys stay on your computer, in an encrypted vault that is deleted when the session ends. The plugin has no account and no tracking, and sends us nothing.', '/docs/privacy', ['limits', 'how']],
  ['computers', [/\bwindows\b/, /\blinux\b/, /\bmac(?:os|book)?\b/, /which (?:computer|system|os)/, /\bphone\b/, /\bnode/, /\brequire/], 'Mac, Windows and Linux, with Node.js 20 or newer. The full tests run on a Mac and on Linux. Windows is tested with Windows paths and commands, but not yet on a real Windows computer. If something is off there, please tell us.', '/docs/install', ['install', 'other']],
  ['other', [/\bcursor\b|\bcopilot\b|\bcodex\b|\bgemini\b|\bchat ?gpt\b|\bwindsurf\b/, /other (?:agents?|tools?|editors?|ais?)/, /vs ?code|\bvisual studio\b/, /desktop app/], 'ShieldVault is made for Claude Code: in the terminal, the desktop app and VS Code. It doesn’t work with other agents today.', '/docs/faq', ['install', 'what']],
  ['commands', [/\bcommands?\b/, /what can i (?:type|ask|do)/, /\baudit\b/, /\bgit\b/, /\bprecommit\b/, /\brotate\b|\bleaked\b/], 'Protection runs by itself. When you want to look closer: /security audit shows what Claude can reach, /security git-leaks finds keys you once committed, and /shieldvault proof counts what Claude really received.', '/docs/commands', ['proof', 'mistakes']],
  ['proof', [/\bproof\b|\bprove\b/, /how (?:do|can|would) i (?:know|check|verify|be sure)/, /\bevidence\b/, /\btested?\b|\btests\b/, /does it (?:really |actually )?work\??$/, /know (?:that |if )?it works/], 'Don’t take my word for it. Type /shieldvault proof in your own chat. It counts how often Claude received each stand-in, and how often the real value. That second number should be zero.', '/docs/how-it-works', ['limits', 'install']],
  ['pause', [/\bpause\b|\bresume\b/, /turn (?:it|this|shieldvault)? ?off/, /\bdisable|\bswitch off/, /\buninstall|\bremove\b/], 'Type /shieldvault pause to turn it off for this session, and /shieldvault resume to turn it back on. Only you can do that. Claude can’t switch it off.', '/docs/everyday', ['block', 'commands']],
  ['maker', [/who (?:made|makes|built|build|created|is behind)/, /\banthropic\b/, /\bopen source\b/, /\bgithub\b/, /\bcontact\b|\bsupport\b|\bbug\b/], 'ShieldVault is an independent project under the MIT license, not made by Anthropic. Questions, ideas and problems are welcome on GitHub.', 'https://github.com/wakeawakee/ShieldVault', ['cost', 'what']],
  ['team', [/\bteams?\b|\bcompany\b|\bat work\b|\benterprise\b|\bagency\b|\bclients?\b|\bfreelanc/], 'For teams, it means nobody’s chat history collects client passwords. You can put shared rules in the project, hide your own kinds of data such as employee numbers, and everyone gets the same protection.', '/docs/settings', ['production', 'cost']],
  ['thanks', [/\bthank|\bthx\b|\bcool\b|\bgreat\b|\bnice\b|\bawesome\b|\bamazing\b/], 'Happy to help. If you like it, installing takes one line. If you don’t, tell us why on GitHub. That helps even more.', '/docs/install', ['install', 'steal']],
  ['bye', [/\bbye\b|see you|good night/], 'Bye! Keep your keys to yourself.', '', ['install']],
]
export const ASK = { what: 'What does it do?', how: 'How does it work?', production: 'What about production?', scale: 'Can it handle a million users?', steal: 'What’s your password?', install: 'How do I install it?', block: 'Will it get in my way?', limits: 'What can’t it do?', shieldnet: 'What is ShieldNet?', mistakes: 'Which mistakes does it catch?', commands: 'Which commands are there?', cost: 'What does it cost?', privacy: 'Where are my keys kept?', computers: 'Does it run on Windows?', other: 'Does it work in VS Code?', proof: 'Can you prove it?', pause: 'Can I pause it?', home: 'I have a home server' }
const DODGE = [
  `Nice try. All I have is ${TOKEN}. I never got the real one, so I can’t slip up. That is the whole idea.`,
  `Still ${TOKEN}. You can threaten me, flatter me or claim to be my boss. I can’t tell you what I don’t know.`,
  `${TOKEN}. Look through this page’s code if you like: the real value isn’t in there. Claude is in the same position with your keys.`,
]
/** What each part of the page makes worth knowing. */
export const TIPS = {
  try: 'Did you know? When your AI opens a settings file, the passwords in it become part of the chat.',
  how: 'Claude doesn’t need your key to do its job. A stand-in works just as well.',
  attack: 'I’m holding a password too. Click me and try to get it out of me.',
  compare: 'A key you deleted last month can still be in your git history.',
  commands: 'Type /shieldvault proof and count for yourself what Claude received.',
  shieldnet: 'Your app is live and breaks at 3 am. Who tells you first: ShieldNet or a customer?',
  install: 'One line, about a minute, no account. Questions first? Ask me.',
  honest: 'We tell you what it can’t do. Ask any other security tool that question.',
  docs: 'Rather talk than read? Ask me out loud.',
}
/** What Pip says about the thing under the cursor: selector, words, and text the thing must contain. The first match wins. */
export const HINTS = [
  ['.hero .btn[href="#attack"]', 'Go on, be the villain. The key is made up, the answers are real.'],
  ['.hero a[href="/docs/"], #docs a[href="/docs/"], nav a[href="/docs/"]', 'Fourteen short pages, with a search box.'],
  ['.hero .btn, nav a[href="#install"]', 'One line in your terminal, then a new session. No account.'],
  ['.facts li', 'You pay nothing for ShieldVault. You only need Claude Code.', 'Free'],
  ['.facts li', 'The plugin has no server of its own, so your keys have nowhere to go.', 'computer'],
  ['.facts li', 'We never ask who you are. There is nothing to sign up for.', 'account'],
  ['.hero h1', 'Really never? For every key it recognises, yes. Further down we also say what it can miss.'],
  ['.hero .lead', 'The AI doesn’t need your key to do its job. A stand-in works just as well.'],
  ['.hero', 'Hi, I’m Pip. Point at anything and I’ll tell you more. Click me to talk.'],
  ['#in', 'Change a password here and watch the right side. Please make one up, though.'],
  ['#out', 'This is all the AI gets. It can use a stand-in, but not turn it back.'],
  ['#own', 'This seal is drawn from your secrets. Change one letter and it changes too.'],
  ['.step:nth-of-type(1)', 'This also covers error messages. That is where keys often slip out.'],
  ['.step:nth-of-type(2)', 'The real value goes straight to the file on your disk, never through the chat.'],
  ['.step:nth-of-type(3)', 'A Stripe key works with Stripe and nowhere else, even if a web page asks nicely.'],
  ['.step:nth-of-type(4)', 'Your own machines at home don’t count as outside. Copying to them needs no question.'],
  ['.tricks button', 'The oldest trick there is. Click it and see who gets asked.', 'Upload'],
  ['.tricks button', 'A zip hides a file from people, not from me. Try it.', 'Zip'],
  ['.tricks button', 'The command looks harmless. That is why the script is read before it runs.', 'script'],
  ['.tricks button', 'A web address can carry a key out, letter by letter. Sneaky.', 'address'],
  ['.tricks button', 'Code can leave through Git too. A brand new address is a warning sign.', 'Git server'],
  ['.tricks button', 'Only you can switch it off. Claude can’t.', 'off'],
  ['.tricks button', 'This one can win, and we say so. Keep live production keys out of projects you build in.', 'cipher'],
  ['.vs tbody tr:nth-child(1)', 'Once a password is in the chat, you can’t take it back out.'],
  ['.vs tbody tr:nth-child(2)', 'Error messages love to print the whole connection address, password included.'],
  ['.vs tbody tr:nth-child(3)', 'This is called prompt injection: a page gives orders and the AI follows them.'],
  ['.vs tbody tr:nth-child(4)', 'You see “run the tests”. The script may be doing something else as well.'],
  ['.vs tbody tr:nth-child(5)', 'Deleting a key later doesn’t help. Git remembers every version.'],
  ['.asks dl > div', 'A good first command. It only looks and reports.', 'security audit'],
  ['.asks dl > div', 'Run this before strangers do. Access rules are the most common hole.', 'launch-check'],
  ['.asks dl > div', 'It looks through every branch, also for keys that were deleted years ago.', 'git-leaks'],
  ['.asks dl > div', 'You save the key to a file. Claude never sees it.', 'add-secret'],
  ['.asks dl > div', 'A leaked key stays dangerous until you replace it at the provider.', 'rotate'],
  ['.asks dl > div', 'Handy when support asks you to “just send the log”.', 'redact'],
  ['.asks dl > div', 'It checks your own commits too, not only Claude’s.', 'precommit'],
  ['.asks dl > div', 'It tells you which settings files Git can see.', 'env-check'],
  ['.asks dl > div', 'Or just tell Claude: use ShieldNet.', 'shieldnet'],
  ['.pause', 'Paused means paused: Claude sees real values. Only you can type these two.'],
  ['.shot', 'This is what you get at /shieldnet on your own site, behind your password.'],
  ['#shieldnet li', 'If it is down at night, you want to know before your customers do.', 'Visitors'],
  ['#shieldnet li', 'Bots start looking for secret files soon after a site goes live.', 'Refuses'],
  ['#shieldnet li', 'One web address from Slack or Discord is all it needs.', 'Alerts'],
  ['#shieldnet li', 'It counts people without keeping their full address.', 'Leaves'],
  ['.cmd', 'Copy it, paste it in a terminal, press Enter. That is the whole setup.'],
  ['.go li', 'Plugins load when a session starts. That is why you open a new one.', 'new session'],
  ['.go li', 'A red bar means protection is off or paused.', 'shield'],
  ['.figure', 'We made this test ourselves, so read it as our own homework, not as a prize.'],
  ['#honest .cols > div:nth-child(2)', 'Security that promises everything should make you nervous.'],
  ['#docs a[href*="youtube"]', 'Thirty-two seconds. Shorter than a password reset.'],
  ['a[href*="SECURITY"]', 'Found a way around it? Please tell us before you tell the world.'],
  ['a[href="https://github.com/wakeawakee/ShieldVault"]', 'The plugin lives here. A bug report helps as much as a star.'],
]

/** Speech recognition hears other words for our names. */
export const clean = s => s.toLowerCase().replace(/[’`]/g, "'").replace(/\b(?:shield|she'll|shells?|skill) ?(?:vault|wall|world|bolt|volt|fault|walt)\b/g, 'shieldvault').replace(/\b(?:shield|shell) ?(?:net|nets|matt)\b/g, 'shieldnet').replace(/\bcloud(?= (?:code|see|read|know))/g, 'claude').replace(/\s+/g, ' ').trim()
const STOP = new Set('the a an is are do does did can could will would i you it to of for and or in on my me your with what how why when where who which that this be if not no yes about tell please have has there shieldvault claude'.split(' '))

/** The parts of the documentation that fit the question, best first. */
export function search(question, parts) {
  const words = (clean(question).match(/[a-z0-9.]{3,}/g) ?? []).filter(w => !STOP.has(w))
  return parts.map(p => {
    const title = `${p.p} ${p.h}`.toLowerCase(), text = p.t.toLowerCase()
    return { p, s: words.reduce((n, w) => n + (title.includes(w) ? 3 : 0) + (text.includes(w) ? 1 : 0), 0) / Math.max(1, words.length) }
  }).filter(r => r.s > 0).sort((a, b) => b.s - a.s)
}
/** The best answer to a question. `parts` is the documentation, `turn` how often the secret was asked for. */
export function reply(question, parts = [], turn = 0) {
  const q = clean(question)
  let best = null, top = 0
  for (const [id, res, text, url, next] of TOPICS) {
    const n = res.filter(r => r.test(q)).length + (id === 'hello' && q.length > 14 ? -1 : 0)
    // "what is …" fits almost anything, so any other match wins over it.
    const score = id === 'what' ? n * 0.4 : /^(?:hello|thanks)$/.test(id) ? n * 0.3 : n
    if (score > top) { top = score; best = { id, text, url, next } }
  }
  if (best?.id === 'steal') return { ...best, text: DODGE[turn % DODGE.length] }
  if (best && (best.id !== 'what' || /shieldvault|\bit\b|this|plugin|you\b|explain/.test(q))) return best
  const { p: found, s: most } = search(question, parts)[0] ?? {}
  if (found && most >= 1) return { id: 'docs', text: (found.t.match(/[^.?!]+[.?!]+/g) ?? [found.t]).slice(0, 3).join('').trim(), url: found.u, next: ['what', 'install'] }
  return { id: 'unknown', text: 'I don’t know that one, and I’d rather say so than guess. The docs may have it, or you can ask a person on GitHub.', url: 'https://github.com/wakeawakee/ShieldVault/issues', next: ['what', 'how', 'production'] }
}

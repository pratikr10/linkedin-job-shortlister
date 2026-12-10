import { randomUUID } from 'node:crypto';
import { readFile, readdir, rename, rm, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';

// Profile from Pratik-Rathod-QA-Automation-Updated.pdf; experience and ceiling supplied by Pratik.
const monthsWorked = 21;
const maxRequestedYears = 6;
const skills = new Map([
  ['Playwright', /\bplaywright\b/i], ['REST Assured', /\brest[\s-]*assured\b/i],
  ['TypeScript', /\btypescript\b/i], ['Java', /\bjava\b/i],
  ['Selenium', /\bselenium\b/i], ['Cucumber / BDD', /\b(?:cucumber|bdd|gherkin|behavio[u]?r.driven)\b/i],
  ['JavaScript', /\bjava\s?script\b/i], ['SQL', /\bsql\b/i],
  ['REST API testing', /\b(?:rest(?:ful)?\s*(?:apis?|services?)|api (?:test|automat)\w*)\b/i],
  ['TestNG', /\btestng\b/i], ['JUnit', /\bjunit\d*\b/i],
  ['UI testing', /\b(?:ui|user interface|web)\s+(?:test|automat)\w*/i],
  ['End-to-end testing', /\b(?:end.to.end|e2e)\s+(?:tests?|testing|automation)\b/i],
  ['Regression testing', /\bregression\b/i], ['Integration testing', /\bintegration test\w*/i],
  ['Functional testing', /\bfunctional test\w*/i], ['Smoke testing', /\bsmoke test\w*/i],
  ['Jenkins', /\bjenkins\b/i], ['Git', /\bgit\b/i], ['GitHub', /\bgithub\b/i], ['Gerrit', /\bgerrit\b/i],
  ['PostgreSQL', /\bpostgres(?:ql)?\b/i], ['OpenAPI / Swagger', /\b(?:openapi|swagger)\b/i],
  ['Bruno', /\bbruno\b/i], ['C++', /\bc\+\+/i], ['JSON', /\bjson\b/i], ['YAML', /\byaml\b/i],
  ['Data-driven testing', /\bdata.driven (?:test|framework|automat)\w*/i],
  ['Banking', /\b(?:banking|core bank|bancs|finacle)\b/i],
  ['Microservices', /\bmicro[\s-]?services?\b/i], ['Claude', /\bclaude\b/i],
]);
const otherTools = /\b(?:Python|Cypress|Appium|pytest|Tosca|Robot Framework|JMeter|LoadRunner|Karate|SoapUI|Postman|Salesforce|LabVIEW|CANoe|dSPACE)\b/gi;
const buckets = ['Apply first', 'Good prospects to review', 'Stretch applications', 'Lower priority — experience above six years', 'Lower priority — outside the target role', 'Already applied'];
const words = ['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen'];
const yearsPattern = /\b(\d+(?:\.\d+)?)\s*(\+)?(?:\s*(?:[-–—]|to)\s*(\d+(?:\.\d+)?)\s*(\+)?)?\s*(?:years?\(s\)|years?|yrs?\.?|months?)\b/gi;

function experience(title, body) {
  const required = [], preferred = [];
  let preferredSection = false;
  for (const source of [title, ...body.split('\n')]) {
    const line = source.trim().replace(/^[-•]\s*/, '');
    if (!line) continue;
    if (/^(?:preferred (?:qualifications|skills|experience)|nice.to.have|desirable qualifications)\s*:?$/i.test(line)) preferredSection = true;
    else if (/^(?:(?:basic|minimum|required) qualifications|must.have|responsibilities|requirements.*|qualifications|about .+|education|experience|skills required)\s*:?$/i.test(line)) preferredSection = false;
    const numeric = line.replace(/\b(?:zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen)\b/gi, word => words.indexOf(word.toLowerCase()))
      .replace(/years of experience\s*:\s*(\d+(?:\s*[-–]\s*\d+)?)\s*$/i, 'experience: $1 years');
    const examples = [];
    for (const m of numeric.matchAll(yearsPattern)) {
      const before = numeric.slice(0, m.index).split(/[;.!?]\s+/).pop().slice(-115);
      const after = numeric.slice(m.index + m[0].length).replace(/^\(s\)/, '').slice(0, 115);
      if (/^\s*(?:of\s+)?(?:full.time education|education|schooling|age|company history|operation as a company)/i.test(after)) continue;
      if (/(?:for (?:over |more than )?|founded |last |past )$/i.test(before) && !/^\s*of (?:relevant |professional )?experience/i.test(after)) continue;
      const context = /\b(?:experience|exp|minimum|at least|must have|hands.on|expertise)\b/i.test(before.slice(-55)) ||
        /^\s*['’]?\s*(?:(?:of |in |as |with )?(?:\w+[\s/-]+){0,5}(?:experience|engineering|testing|automation|development|working|leading|building|scripting)|in\s+(?:QA|SDET|IT|software)|of\s+(?:QA|SDET|hands.on))/i.test(after);
      const skillDuration = /(?:test(?:ing)?|QA|engineering|analys(?:t|is)|development)\b.{0,30}[(–-]\s*$/i.test(before);
      if (!context && !skillDuration && source !== title && !(m.index < 4 && (m[2] || m[3] || /^\s*(?:$|[(:])/.test(after)))) continue;
      const months = /months/i.test(m[0]);
      const min = /\b(?:up to|at most)\s*$/i.test(before) ? 0 : Number(m[1]) / (months ? 12 : 1);
      const label = (min === 0 && Number(m[1]) ? 'up to ' : '') + m[0].trim().replace(/year\(s$/i,'years');
      examples.push({ min, label, preferred: preferredSection || /(?:preferred|desirable|nice.to.have)\s*[:(]?\s*$/i.test(before) || /^\s*(?:of experience\s*)?(?:is\s+)?preferred/i.test(after) });
    }
    // Alternative degree/experience routes are not cumulative. Use the bachelor's route for this résumé.
    if (examples.length > 1 && /\bor\b/i.test(line) && /bachelor|master|ph\.?d/i.test(line)) {
      const bachelorClause = numeric.split(/\bor\b/i).find(clause => /bachelor/i.test(clause) && /\d+\s*\+?\s*(?:years?|yrs?)/i.test(clause));
      const selected = bachelorClause && examples.find(item => bachelorClause.includes(item.label));
      if (selected) examples.splice(0, examples.length, selected);
    }
    for (const item of examples) (item.preferred ? preferred : required).push(item);
  }
  const strongest = list => list.sort((a,b) => b.min - a.min)[0];
  return { required: strongest(required), preferred: strongest(preferred) };
}

function roleFit(title, body) {
  title = title.replace(/_/g, ' ');
  const testingTitle = /\b(?:QA[E]?|SQA|QE|SDET|qualit[y]|test(?:s|er|ing)?|validation|verification|V&V|playwright)\b/i.test(title);
  const automation = /\b(?:playwright|selenium|sdet|appium|cypress|automated (?:tests?|testing)|automat(?:e|ed|ion|ing)\s+(?:regression |functional )?test\w*|test\s+automation|automation\s+frameworks?)\b/i;
  const specific = /\b(?:RTL|firmware|hardware|embedded|HiL|ECU|WiFi|railway|telematics|SCADA|mainframe|SAP|telecom|FPGA|cybersecurity)\b/i.exec(title)?.[0];
  const autoTitle = /\b(?:automat\w*|sdet|playwright|selenium|engineer(?:ing)? in test|developer in test)\b/i.test(title);
  const testDuties = /\b(?:test automation|automated (?:and manual )?tests?|automated testing|QA automation|automation test(?:ing| engineer))\b/i.test(body);
  const ambiguousAutomation = /\bautom(?:ation|ated)\b/i.test(title) && testDuties && !/\b(?:developer|marketing)\b/i.test(title);
  const ownsTesting = /\b(?:own (?:E2E |end.to.end )?regression testing|responsible for (?:platform and )?software validation|test failures are investigated)\b/i.test(body);
  const isQA = testingTitle || ambiguousAutomation || ownsTesting;
  return { isQA, specific, automated: isQA && (autoTitle || automation.test(body)), explicit: testingTitle && autoTitle,
    senior: /\b(?:senior|sr|lead|principal|staff|architect|manager|head|avp|leader)\b/i.test(title),
    leadership: /\b(?:principal|architect|manager|head|avp|leader|lead|staff)\b/i.test(title) };
}

function evaluate(data, id) {
  const boundary = '\n\nAbout the job\n\n';
  const at = data.indexOf(boundary);
  if (at < 0) throw new Error('Missing description in ' + id);
  const fields = new Map(data.slice(0, at).split('\n').map(line => {
    const colon = line.indexOf(': ');
    return [line.slice(0, colon), line.slice(colon + 2)];
  }));
  const title = fields.get('Job role'), company = fields.get('Company'), body = data.slice(at + boundary.length);
  if (!title || !company || fields.get('Job ID') !== id) throw new Error('Invalid job header in ' + id);
  const jobText = title + '\n' + body;
  const matches = [...skills].filter(([,pattern]) => pattern.test(jobText)).map(([name]) => name);
  const gaps = [...new Map([...jobText.matchAll(otherTools)].map(m => [m[0].toLowerCase(), m[0]])).values()];
  const exp = experience(title, body);
  const min = exp.required?.min;
  const role = roleFit(title, body);
  const core = matches.filter(s => ['Playwright','REST Assured','TypeScript','Java','Selenium','Cucumber / BDD','REST API testing','JavaScript','SQL'].includes(s)).length;
  const applied = /application submitted/i.test(fields.get('Application status at capture') || '');
  let tier;
  if (applied) tier = 5;
  else if (!role.isQA) tier = 4;
  else if (min > maxRequestedYears) tier = 3;
  else if (role.senior || role.specific || min > 2 || (!core && !role.automated)) tier = 2;
  else if (role.automated && core && min != null && min <= monthsWorked / 12) tier = 0;
  else tier = 1;
  // This score orders jobs within a tier. Tool matches cannot override the experience ceiling.
  const score = (role.explicit ? 4 : 0) + (role.automated ? 5 : 0) + Math.min(6,core) * 2 +
    Math.min(8,matches.length) / 2 - (min ?? 3) * 2 - (role.specific ? 4 : 0) - (role.leadership ? 6 : role.senior ? 2 : 0);
  const reasons = [];
  if (applied) reasons.push('The capture records an application already submitted.');
  if (!role.isQA) reasons.push('The advertised title is outside software QA/testing.');
  else if (role.specific) reasons.push('Testing role with a ' + role.specific + ' focus. Check the domain requirements.');
  else reasons.push(role.automated ? 'QA role with test automation in the title or duties.' : 'Testing role with an unclear automation focus.');
  if (role.isQA && matches.includes('Playwright') && matches.includes('TypeScript')) reasons.push('Your 340+ Playwright/TypeScript UI scripts directly support this stack.');
  else if (role.isQA && matches.includes('REST Assured')) reasons.push('Your 560+ API scripts using REST Assured and Cucumber are relevant here.');
  else if (role.isQA && matches.includes('Banking')) reasons.push('Your core banking QA work at TCS gives you relevant domain experience.');
  if (role.senior && role.isQA) reasons.push('The title signals senior or leadership responsibilities.');
  if (min == null) reasons.push('No explicit experience minimum identified.' + (exp.preferred ? ' Preferred experience listed: ' + exp.preferred.label + '.' : ''));
  else {
    const fit = min > maxRequestedYears ? 'above your six-year ceiling' : min > monthsWorked / 12 ? 'a stretch from your 1 year 9 months' : 'within your experience';
    reasons.push('Experience listed: ' + exp.required.label + ' (' + fit + ').');
  }
  const external = fields.get('Company apply URL');
  const url = [external,fields.get('LinkedIn apply destination'),fields.get('LinkedIn job URL')].find(link => /^https?:\/\//i.test(link || ''));
  if (!url) throw new Error('Missing application link in ' + id);
  const method = fields.get('Application method');
  const linkLabel = external === url ? 'Employer application' : method === 'LinkedIn Easy Apply' ? 'Open Easy Apply on LinkedIn' : 'Open LinkedIn job';
  return { id, title, company, tier, score, reasons, matches, gaps, url, linkLabel, location: fields.get('Location'), workplace: fields.get('Work arrangement') };
}

const folder = resolve('captures/text');
const files = (await readdir(folder)).filter(f => /^\d+\.txt$/.test(f));
if (!files.length) throw new Error('No job text files found. Run npm run convert first.');
const jobs = [];
for (const file of files) {
  const data = (await readFile(join(folder,file),'utf8')).replace(/\r\n/g,'\n');
  jobs.push(evaluate(data,file.slice(0,-4)));
}
jobs.sort((a,b) => a.tier-b.tier || b.score-a.score || a.company.localeCompare(b.company) || a.id.localeCompare(b.id));
const report = ['# QA automation application shortlist', '',
  jobs.length + ' captured jobs ranked for Pratik Rathod. Experience used: 1 year 9 months. Stretch ceiling: a stated minimum of 6 years.',
  '', 'A range such as 5–8 years counts as a five-year minimum. When several skills have stated minimums, the highest required minimum drives the ranking. Missing experience is flagged for review. Skill matches reflect technologies and practices mentioned in both the posting and your résumé.',
  '', ...buckets.map((name,i) => '- ' + name + ' — ' + jobs.filter(j => j.tier === i).length), ''];
let lastTier = -1;
for (const [i,job] of jobs.entries()) {
  if (job.tier !== lastTier) { report.push('## ' + buckets[job.tier], ''); lastTier = job.tier; }
  report.push('### ' + (i+1) + '. ' + job.title + ' — ' + job.company, '',
    [job.location,job.workplace,'Job ' + job.id].filter(Boolean).join(' · '), '',
    job.reasons.join(' '), '',
    'Matched skills: ' + (job.matches.join(', ') || 'No explicit overlap found') + '.');
  if (job.gaps.length) report.push('', 'Posting mentions tools outside the résumé: ' + job.gaps.join(', ') + '.');
  report.push('', '[' + job.linkLabel + '](<' + job.url + '>)','');
}
const output = resolve('captures/job-shortlist.md');
const temporary = output + '.' + randomUUID() + '.tmp';
try {
  await writeFile(temporary,report.join('\n'),'utf8');
  await rename(temporary, output);
} finally {
  await rm(temporary,{force:true});
}
console.log('Ranked ' + jobs.length + ' jobs in ' + output);

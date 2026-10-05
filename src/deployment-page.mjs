// Dedicated conversion page for /services/deployment-hosting/.
// Every claim here describes work Benzo carries out; no SLAs, partnerships or statistics are stated.
import { esc, icon, section, sectionHead, cards, checks, faqBlock, btn, waLink, telHref, site } from './layout.mjs';

const pipeline = [
  ['code', 'Code / Application', 'Your project, ready to ship'],
  ['layers', 'Build', 'Packaged for production'],
  ['server', 'Server / Cloud', 'Configured and secured'],
  ['lock', 'Domain + SSL', 'Connected over HTTPS'],
  ['eye', 'Monitoring', 'Backups and alerts in place'],
  ['rocket', 'Live Production', 'Verified and handed over']
];

const trust = [
  ['lock', 'SSL & HTTPS setup'], ['shield', 'Secure server configuration'], ['database', 'Automatic backups'],
  ['eye', 'Uptime monitoring'], ['users', 'Client-owned accounts'], ['check', 'Production testing']
];

const groups = [
  ['rocket', 'Deployment', 'Getting your code running correctly in production.', ['Website deployment', 'Web application deployment', 'Backend and API deployment', 'Database deployment', 'Docker deployment']],
  ['server', 'Infrastructure', 'The servers and connections behind your site.', ['Hosting and server setup', 'Domain configuration', 'DNS management', 'Reverse proxy configuration', 'Nginx configuration', 'Environment configuration']],
  ['shield', 'Security', 'Sensible protection from day one.', ['SSL / HTTPS', 'Firewall configuration', 'Secure secrets and environment variables', 'Database access configuration', 'Basic production hardening']],
  ['eye', 'Reliability', 'So problems are caught early and recoverable.', ['Automated backups', 'Uptime monitoring', 'Error and log monitoring', 'Recovery preparation']],
  ['mail', 'Business infrastructure', 'Email and verification records that just work.', ['Professional email configuration', 'Email DNS records', 'Domain verification records']]
];

const deployable = [
  ['globe', 'Business websites'], ['bag', 'E-commerce websites'], ['code', 'React / Next.js applications'], ['code', 'Node.js applications'], ['code', 'Python applications'],
  ['plug', 'APIs and backend services'], ['layout', 'Admin dashboards'], ['users', 'Customer portals'], ['database', 'Databases'], ['layers', 'Dockerised applications']
];

const platforms = ['AWS', 'VPS servers', 'DigitalOcean', 'Vercel', 'Netlify', 'Cloudflare', 'Docker', 'Linux servers'];

const workflow = [
  ['Review', 'We review your application, domain, hosting requirements and current setup.'],
  ['Prepare', 'We configure the production environment, database, DNS, SSL and required services.'],
  ['Deploy', 'We deploy the application using a controlled and repeatable production process.'],
  ['Test', 'We verify pages, APIs, forms, databases, SSL, email and critical functionality.'],
  ['Monitor', 'We configure monitoring and backups, then hand over the working production environment.']
];

const readiness = ['Production environment configured', 'Domain connected', 'DNS verified', 'HTTPS / SSL enabled', 'Environment variables secured', 'Database configured', 'Backups configured', 'Monitoring configured', 'Critical user flows tested', 'Error logging checked', 'Email delivery verified', 'Final production verification'];

const migrateFlow = ['Current host', 'Backup', 'Test migration', 'Verification', 'DNS switch', 'New production environment'];
const migrateItems = ['Existing environment review', 'Complete backup before migration', 'Staging / test migration where practical', 'Database migration', 'DNS migration', 'Email and DNS record preservation', 'SSL reconfiguration', 'Final production verification', 'Post-migration checks'];

const ownership = [
  ['Domains stay in your name', 'Your domain should remain registered under your ownership.'],
  ['Hosting accounts stay yours', 'Hosting and cloud accounts should remain under your ownership whenever practical.'],
  ['Access is authorised', 'We work only through access that you grant us.'],
  ['Credentials are not kept unnecessarily', 'We recommend removing or changing access once the work is complete.'],
  ['Backups before major changes', 'A backup is created before significant production changes are made.'],
  ['Changes are documented', 'Production changes are recorded so that they can be understood later.'],
  ['You receive handover information', 'After deployment you get the information needed to run and manage your environment.']
];

const after = [['eye', 'Monitoring'], ['database', 'Backups'], ['shield', 'Security updates'], ['gauge', 'Performance optimisation'], ['bug', 'Bug fixing'], ['server', 'Server maintenance'], ['refresh', 'Application updates']];

export const deploymentFaqs = [
  ['Can you deploy a project developed by another developer?', 'Yes. We review the project first to make sure it is ready for production, then set it up properly. Most of our deployment work involves projects built by someone else.'],
  ['Can you migrate my current website without losing data?', 'We take a complete backup before anything changes, test the migration where practical, and verify files, databases and key functions before switching over. Careful planning is what protects your data.'],
  ['Do I need to purchase hosting before contacting Benzo?', 'No. If you do not have hosting yet, we can recommend a suitable option for your project and budget and help you set it up in your own account.'],
  ['Will I own the hosting and domain accounts?', 'That is our recommendation. Domains and hosting or cloud accounts should be registered in your name whenever practical, and we work through the access you authorise.'],
  ['Can you deploy both frontend and backend applications?', 'Yes. We can deploy websites, frontend applications, backend services and APIs, and connect them so they work together in production.'],
  ['Can you configure a database?', 'Yes. We set up, secure and connect the database your application needs, and configure backups for it.'],
  ['Can you configure business email?', 'Yes. We set up professional email on your domain and configure the DNS records that help your messages reach inboxes.'],
  ['Can you deploy Docker applications?', 'Yes. We can deploy Dockerised applications on a server or suitable platform and configure them for production.'],
  ['Can you fix a deployment that is already failing?', 'Yes. Send us the details and any error messages. We diagnose where the deployment is failing and correct it, or tell you honestly what needs to change.'],
  ['Will my website go offline during a migration?', 'Migrations are planned to keep downtime to a minimum, and we tell you in advance about any expected interruption. We do not promise zero downtime in every case.'],
  ['What information do you need before deployment?', 'Typically the project code or its location, where you want it hosted, your domain name and who manages it, any database or third-party services it uses, and details of any email you need. We guide you through collecting this.'],
  ['How long does deployment normally take?', 'It depends on the complexity of the project, the number of services involved and whether a migration is included. After reviewing what you have, we give you a realistic timeline rather than a fixed promise.']
];

export function deploymentPage({ s, related }) {
  const cta = '/contact/?service=Deployment';
  const wa = waLink('Hello Benzo, I need help deploying a website or application.');

  const hero = `<section class="page-hero dep-hero"><div class="container dep-hero__inner">
    <div class="page-hero__text">
      <p class="eyebrow">Deployment &amp; Hosting</p>
      <h1>Deploy Your Website or App. Securely. Reliably. Without the Headache.</h1>
      <p class="lead">Benzo handles servers, domains, DNS, SSL, databases, backups, monitoring and production configuration so your website or application launches correctly and stays reliable.</p>
      <div class="btn-row">${btn('Get Deployment Help', cta)}${btn('Talk to Benzo', '/contact/?topic=consultation', 'secondary')}</div>
    </div>
    <ol class="pipe" aria-label="From code to live production">${pipeline.map(([ic, t, d], i) => `<li class="pipe__item${i === pipeline.length - 1 ? ' pipe__item--live' : ''}"><span class="pipe__icon">${icon(ic)}</span><div><strong>${esc(t)}</strong><small>${esc(d)}</small></div>${i === pipeline.length - 1 ? '<span class="pipe__tag">Live</span>' : ''}</li>`).join('')}</ol>
  </div></section>`;

  const trustStrip = `<section class="trustbar" aria-label="What is included"><div class="container"><ul class="trustbar__list">${trust.map(([ic, t]) => `<li>${icon(ic)}<span>${esc(t)}</span></li>`).join('')}</ul></div></section>`;

  const handle = section(
    sectionHead({ eyebrow: 'What we handle', title: 'The technical work between finished code and a reliable site', intro: 'Benzo provides website deployment, web application deployment, hosting setup, SSL configuration, domain and DNS setup and server setup for businesses and startups across India.' }) +
    `<div class="grid grid--3 dep-groups">${groups.map(([ic, t, d, items]) => `<article class="card reveal"><span class="card__icon">${icon(ic)}</span><h3>${esc(t)}</h3><p>${esc(d)}</p><ul class="bullets">${items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></article>`).join('')}</div>`, { tone: 'soft' });

  const canDeploy = section(
    sectionHead({ eyebrow: 'What can we deploy?', title: 'Whatever you have built, we can run it in production', intro: 'From a simple business website to a multi-part application, the goal is the same: a setup that works correctly on day one.' }) +
    `<ul class="tiles dep-tiles">${deployable.map(([ic, t]) => `<li><span>${icon(ic)}<b>${esc(t)}</b></span></li>`).join('')}</ul>`);

  const where = section(
    `<div class="split"><div>${sectionHead({ eyebrow: 'Where can we deploy?', title: 'Platforms we can work with', intro: 'We choose the environment that fits your project, traffic and budget, and set it up in your own account where practical.' })}<p class="small">These are platforms and technologies we can work with. They are not official partnerships, and all names belong to their respective owners.</p></div>
    <ul class="platforms">${platforms.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></div>`, { tone: 'soft' });

  const how = section(
    sectionHead({ eyebrow: 'How deployment works', title: 'A controlled process in five steps', center: true }) +
    `<ol class="flow flow--5">${workflow.map(([t, d], i) => `<li class="flow__item reveal"><span class="flow__n">${i + 1}</span><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join('')}</ol>`);

  const ready = section(
    `<div class="readiness reveal">${sectionHead({ eyebrow: 'Production readiness', title: 'Going live involves more than clicking Deploy.', intro: 'Before we call a deployment finished, we work through a production checklist so that nothing important is left to chance.' })}
    <ul class="checks checks--3">${readiness.map((t) => `<li>${icon('check')}<span>${esc(t)}</span></li>`).join('')}</ul></div>`, { tone: 'dark' });

  const migrate = section(
    `${sectionHead({ eyebrow: 'Website migration', title: 'Already Hosted Somewhere Else?', intro: 'If your current hosting is slow, expensive, difficult to manage or unreliable, Benzo can move your website or application to a better environment while minimising disruption.' })}
    <ol class="flow flow--6 flow--compact">${migrateFlow.map((t, i) => `<li class="flow__item reveal"><span class="flow__n">${i + 1}</span><h3>${esc(t)}</h3></li>`).join('')}</ol>
    <div class="split dep-migrate"><div class="panel reveal">${checks(migrateItems, 1)}</div><div class="notice reveal"><span class="notice__icon">${icon('refresh')}</span><div><h3>Planned, not rushed</h3><p>Migrations are planned to keep downtime to a minimum, and we tell you in advance about any expected interruption. We take a full backup first and test the new environment before DNS is switched, so your live site is never the first place a problem appears.</p></div></div></div>
    <div class="center-link">${btn('Plan My Migration', '/contact/?service=Deployment&message=' + encodeURIComponent('I would like to move my website or application to a new host. '))}</div>`, { tone: 'soft' });

  const own = section(
    `<div class="split split--wide"><div>${sectionHead({ eyebrow: 'Security & ownership', title: 'Your Infrastructure Stays Yours.', intro: 'Good deployment practice is not only technical. It is also about clear ownership, careful access and a record of what was done.' })}<p class="body-lg">You should always be able to see, control and, if you wish, move your own infrastructure. That is how we work.</p></div>
    <ul class="own">${ownership.map(([t, d]) => `<li class="reveal">${icon('check')}<div><strong>${esc(t)}</strong><span>${esc(d)}</span></div></li>`).join('')}</ul></div>`);

  const afterSec = section(
    `<div class="split split--wide split--center"><div>${sectionHead({ eyebrow: 'After launch', title: 'Deployment is not always the end of the story.', intro: 'Some clients only need the launch done properly. Others like help afterwards. Either is fine, and there is no pressure to sign up for anything.' })}<a class="btn btn--secondary" href="/services/maintenance/">See Maintenance &amp; Support ${icon('arrow')}</a></div>
    <ul class="after">${after.map(([ic, t]) => `<li>${icon(ic)}<span>${esc(t)}</span></li>`).join('')}</ul></div>`, { tone: 'soft' });

  const faq = section(sectionHead({ eyebrow: 'FAQ', title: 'Deployment questions, answered', center: true }) + faqBlock(deploymentFaqs));

  const relatedSec = section(sectionHead({ title: 'Related services' }) + cards(related.map((r) => ({ icon: r.icon, t: r.name, d: r.short, href: `/services/${r.slug}/` })), { cols: 3 }), { tone: 'soft' });

  const finalCta = `<section class="cta-band dep-cta"><div class="container cta-band__inner"><div><h2>Ready to Put Your Project Into Production?</h2><p>Whether you are launching something new, moving from another host or fixing a failed deployment, tell us what you have and where you want it to run.</p></div>
    <div class="btn-row"><a class="btn btn--light" href="${cta}">Get Deployment Help</a><a class="btn btn--outline-light" href="${wa}" target="_blank" rel="noopener">Chat on WhatsApp</a><a class="link-light" href="${telHref()}">${icon('phone')}Call Benzo</a></div></div></section>`;

  return hero + trustStrip + handle + canDeploy + where + how + ready + migrate + own + afterSec + faq + relatedSec + finalCta;
}

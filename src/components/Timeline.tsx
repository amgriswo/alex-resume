import { useState, useRef, useCallback } from 'react'
import { Briefcase, GraduationCap, Award, ChevronDown } from 'lucide-react'

const ROLES = [
  {
    type: 'work',
    period: '2024 – Present',
    role: 'Head of Customer Trust & Security',
    company: 'Atlassian',
    location: 'Remote · Oceanside, CA',
    highlights: ['$280M+ TCV supported', '$1B+ ARR protected', '400%+ portal growth', '~300K AI MAU retained'],
    description:
      'Leading a 13-person global team responsible for all customer-facing security reviews, legal exhibit negotiations, and compliance assurance workflows. Trust is treated as a revenue engine — in FY25 alone, the team directly supported $280M+ in TCV, protected $1B+ in ARR, and enabled Atlassian\'s AI growth by retaining ~300K Rovo AI MAU through rapid trust intervention.',
    bullets: [
      'Defined and executed the function\'s first multi-year North Star and operating FY plans through FY28, transforming a reactive team into a proactive, revenue aligned function with annual objectives, measurable KRs, and regional ownership.',
      'Consolidated three siloed customer trust capabilities (Security Questionnaire Analysis, Due Diligence, Customer Audits) into a unified global operating model spanning AMER, EMEA, and APAC.',
      'Elevated the Customer Trust function through intentional people investment by partnering with HR and Talent to create and ratify a net-new Growth Profile and Specialized Craft Competency Matrix, establishing the first formalized career pathway for the craft at Atlassian, and building a high performing global culture grounded in accountability, craft excellence, and continuous improvement.',
      'Scaled TCV supported from ~$27.7M to ~$245M over six quarters with cumulative FY25 TCV of ~$403.8M and FY26 already on pace for $668M+ annualized (66%+ YoY), while growing bookings spend touched from $800M to $1.4B, a 75% increase in four quarters.',
      'Repositioned Trust Engagement as a strategic GTM asset by embedding the function into enterprise deal reviews and seller enablement programs, achieving 45% global growth in Enterprise & Strategic customer engagement, seller training coverage, and direct in person trust presence with ~100 customers across financial services, government, and technology. All earned through cross-functional partnerships with Sales, Legal, Product, and Engineering.',
      'Drove technology transformation from manual to AI powered operations: Trust Portal serving 2,200+ enterprise users with 24K+ document interactions touching $1.6B in account value; 5,000+ questionnaire/question responses automated (38% cycle time reduction); 3,000+ customer questions deflected via LLM workflows saving 1,000+ hours — while growing total ticket volume 50% (688 to 1,032) and security questionnaire output 43% (230 to 329) without proportional headcount growth.',
      'Enabled 293K AI MAU with 300K protected (+60% growth) by building Atlassian\'s scalable AI trust narrative and security architecture documentation for Atlassian Intelligence and Rovo.',
      'Transformed a nascent customer trust function into a recognized revenue engine embedded in Atlassian\'s enterprise GTM motion, building the strategy, revenue tracking, and AI narrative from the ground up. Directly supporting >$400M in closed-won TCV (FY25) and safeguarding $1B+ in enterprise bookings through post-sales customer trust assurance and renewal protection.',
    ],
    tags: ['ISO 27001', 'SOC 2', 'IRAP', 'C5', 'ISO 42001', 'Rovo / Forge', 'FedRAMP', 'AI MAU', 'GTM Enablement', '$1B ARR'],
  },
  {
    type: 'work',
    period: 'Feb 2022 – 2024',
    role: 'Senior Director, Customer Trust & Success',
    company: 'Salesforce',
    location: 'San Francisco, CA',
    highlights: ['$1B+ pipeline', '$400M contract negotiations', 'Multi-cloud security audits'],
    description:
      'Managed global team responding to RFPs, RFIs, and security questionnaires supporting over $1B in new sales and renewal pipeline annually. Negotiated security language in highly complex enterprise agreements valued at up to $400M. Preserved customer trust through CISO-level engagement on threat landscape and compliance posture across Financial Services, Healthcare & Life Sciences, and Technology.',
    bullets: [
      'Scaled questionnaire and RFP response program to support $1B+ annual pipeline across global team',
      'Negotiated security exhibit language in enterprise agreements up to $400M in total contract value',
      'Led multi-cloud security audits for Financial Services, Healthcare & Life Sciences, and Technology customers',
      'Supported executive outreach for zero-day vulnerabilities including log4j, Spring4Shell, and Spectre/Meltdown',
      'Partnered with Security GRC on SOC 2, HiTRUST, PCI-DSS, and FedRAMP certification programs',
      'Built internal and external tooling including security artifact playbooks and customer self-service compliance portals',
    ],
    tags: ['FedRAMP', 'PCI-DSS', 'HiTRUST', 'SOC 2', 'CISO Engagement', 'Enterprise Contracts', 'Zero-Day Response'],
  },
  {
    type: 'work',
    period: 'Aug 2019 – Jan 2022',
    role: 'Director, Customer Trust',
    company: 'Salesforce',
    location: 'San Francisco, CA',
    highlights: ['Vulnerability assessment programs', 'White paper authorship', 'Pre & post-sales'],
    description:
      'Supported pre- and post-sales enterprise security engagements. Scaled customer vulnerability assessment programs enabling enterprise customers to execute assessments against production Salesforce applications. Authored and refreshed white papers on SaaS shared responsibility, GDPR/CCPA, disaster recovery, and security overview assurance.',
    bullets: [
      'Scaled vulnerability assessment program — validated findings, curated customer-facing responses with impact, mitigations, and fix timelines',
      'Led third-party vulnerability assessment scoping, executive summary review, and deep-dive security calls',
      'Authored white papers on SaaS shared responsibility, privacy regulation, and disaster recovery',
      'Deep expertise in SOX, SOC 2, ISO 27001, PCI-DSS, NIST 800-53, HIPAA, GDPR, and CCPA',
      'Encouraged cross-selling of security products through trust-based relationship building and risk appetite understanding',
    ],
    tags: ['Vulnerability Mgmt', 'GDPR', 'CCPA', 'HIPAA', 'ISO 27001', 'NIST 800-53', 'SOC 2', 'White Papers'],
  },
  {
    type: 'work',
    period: 'Feb 2018 – Jul 2019',
    role: 'Senior Manager, Security GRC',
    company: 'Salesforce',
    location: 'San Francisco, CA',
    highlights: ['Issues & exception mgmt', 'Policy maturity', 'Cross-functional alignment'],
    description:
      'Bridged product, legal, and security teams to align roadmap decisions with compliance and customer trust requirements. Drove maturity of issues and exception management programs, security policy frameworks, and universal control language to ensure external certifications accurately reflected platform security posture.',
    bullets: [
      'Drove issues and exception management program maturity across security and compliance teams',
      'Led security policy maturity initiatives and reporting narrative improvements',
      'Coordinated control language approval and management responses for SOC 2, HiTRUST, PCI-DSS, and FedRAMP',
    ],
    tags: ['GRC', 'Policy Maturity', 'Exception Management', 'SOC 2', 'FedRAMP'],
  },
  {
    type: 'work',
    period: 'Jun 2016 – Jan 2018',
    role: 'Information Security & Compliance Architect',
    company: 'Salesforce',
    location: 'San Francisco, CA',
    highlights: ['Universal control language', 'Self-service portal', 'Artifact playbooks'],
    description:
      'Designed and owned universal security control language, security artifact playbooks, and a customer self-service portal enabling automated distribution of compliance documentation at scale. Created secure portals for sharing security policies and documentation with enterprise customers.',
    bullets: [
      'Designed universal security control language adopted across certification and customer-facing programs',
      'Built customer self-service portal to automate distribution of security artifacts at scale',
      'Created secure policy-sharing portal for enterprise customer documentation requests',
      'Authored audit enablement materials and security artifact playbooks',
    ],
    tags: ['Control Design', 'Compliance Automation', 'Self-Service Portal', 'Artifact Playbooks'],
  },
  {
    type: 'work',
    period: 'Apr 2013 – May 2016',
    role: 'Senior Analyst, Security & Compliance',
    company: 'Salesforce',
    location: 'San Francisco, CA',
    highlights: ['Foundation role', 'SOC 2 expertise', 'Customer assurance'],
    description:
      'Foundation role at Salesforce — grew through a rapidly scaling cloud security organization building deep expertise in SOC 2 reporting, IT control testing, and customer-facing security assurance. Progressed from Analyst to Architect over 9 years at the same organization.',
    bullets: [
      'Built deep expertise in SOC 2 control testing, reporting, and customer assurance workflows',
      'Supported customer-facing security reviews and compliance documentation programs',
      'Developed foundational knowledge of cloud security frameworks that underpinned later director-level work',
    ],
    tags: ['SOC 2', 'Control Testing', 'Customer Assurance', 'Cloud Security'],
  },
  {
    type: 'work',
    period: 'Aug 2010 – Apr 2013',
    role: 'Senior Advisor, IT Assurance',
    company: 'Ernst & Young (EY)',
    location: 'San Francisco, CA',
    highlights: ['Big 4', 'SOC reporting', 'Biotech & Life Sciences'],
    description:
      'Team lead for IT controls testing and SOC reporting across SaaS and PaaS providers. Led financial audit engagements for biotech and life-sciences clients, covering revenue assurance, IT general controls, and business process design effectiveness. Built data analytics skills using SQL, MS Access, and Excel.',
    bullets: [
      'SOC Reporting: Team lead for IT controls testing across SaaS/PaaS providers for compliance and security assurance',
      'Revenue Assurance: Tested revenue processes for completeness and accuracy in automobile claims software industry',
      'IT Assurance: Led engagements to determine design effectiveness of business processes and IT controls for bio-tech and life-sciences year-end financial audits',
      'Data Analytics: Analyzed and normalized large complex datasets using SQL, MS Access, and Excel',
      'Led kickoff and closure meetings to agree on scope, deliver test results, and provide remediation guidance',
    ],
    tags: ['Big 4', 'SOC Reporting', 'IT Assurance', 'Revenue Assurance', 'SQL', 'Biotech', 'Life Sciences'],
  },
  {
    type: 'cert',
    period: 'Active',
    role: 'CISSP — Certified Information Systems Security Professional',
    company: 'ISC²',
    location: 'ID #451392',
    highlights: [],
    description:
      'Active CISSP certification covering access control, cryptography, network security, application security, risk management, security architecture, and more. One of the most recognized credentials in the information security field.',
    bullets: [],
    tags: ['CISSP', 'ISC²', 'ID #451392'],
  },
  {
    type: 'cert',
    period: 'Certified',
    role: 'Oracle SQL & PL/SQL Developer Certified Associate',
    company: 'Oracle',
    location: 'Database & Application Development',
    highlights: [],
    description:
      'Certified in Oracle SQL and PL/SQL development, covering relational database design, query optimization, and procedural programming.',
    bullets: [],
    tags: ['Oracle', 'SQL', 'PL/SQL', 'Database'],
  },
  {
    type: 'education',
    period: '2005 – 2009',
    role: 'B.S. Business Administration',
    company: 'California Polytechnic State University — San Luis Obispo',
    location: 'Management Information Systems · International Business',
    highlights: ['MIS', 'International Business', 'Study Abroad — Prague'],
    description:
      'Dual focus on Management Information Systems and International Business. Study abroad at The American Institute for Foreign Study, Prague (Fall 2007) — building an international perspective that carries into enterprise customer engagement across global markets.',
    bullets: [],
    tags: ['Cal Poly SLO', 'MIS', 'International Business', 'Prague 2007'],
  },
]

const iconFor = (type: string) => {
  if (type === 'education') return <GraduationCap size={14} />
  if (type === 'cert') return <Award size={14} />
  return <Briefcase size={14} />
}

const colorFor = (type: string) => {
  if (type === 'education') return 'var(--indigo)'
  if (type === 'cert') return '#10b981'
  return 'var(--cyan)'
}

export default function Timeline() {
  const [expanded, setExpanded] = useState<number | null>(0)
  const cardRefs = useRef<(HTMLDivElement | null)[]>([])

  const handleToggle = useCallback((i: number) => {
    const isOpen = expanded === i
    if (isOpen) {
      setExpanded(null)
      return
    }
    // Capture clicked card's position before state change
    const card = cardRefs.current[i]
    const prevTop = card?.getBoundingClientRect().top ?? 0
    setExpanded(i)
    // After React re-renders, correct scroll so the card stays in place
    requestAnimationFrame(() => {
      if (!card) return
      const newTop = card.getBoundingClientRect().top
      const drift = newTop - prevTop
      if (Math.abs(drift) > 1) {
        window.scrollBy({ top: drift, behavior: 'instant' })
      }
    })
  }, [expanded])

  return (
    <section id="timeline" className="max-w-5xl mx-auto px-6 py-24">
      {/* Section header */}
      <div className="reveal mb-16">
        <div className="flex items-center gap-3 mb-3">
          <span className="font-mono text-xs text-[var(--cyan)] tracking-widest uppercase">// 01</span>
          <div className="h-px flex-1 bg-gradient-to-r from-[var(--cyan)] to-transparent opacity-30" />
        </div>
        <h2 className="font-display font-bold text-3xl md:text-4xl text-white">Stack Trace</h2>
        <p className="text-[var(--text-muted)] mt-2 text-sm font-mono">
          15+ years · EY → Salesforce → Atlassian
        </p>
      </div>

      {/* Timeline entries */}
      <div className="reveal relative">
        {/* Vertical line */}
        <div
          aria-hidden
          className="absolute left-[19px] top-0 bottom-0 w-px"
          style={{
            background: 'linear-gradient(to bottom, transparent, var(--cyan) 10%, var(--cyan) 90%, transparent)',
            opacity: 0.2,
          }}
        />

        <div className="flex flex-col gap-6">
          {ROLES.map((entry, i) => {
            const color = colorFor(entry.type)
            const isOpen = expanded === i
            const hasBullets = entry.bullets.length > 0
            return (
              <div
                key={i}
                ref={(el) => { cardRefs.current[i] = el }}
                className={`card relative pl-14 py-5 cursor-pointer transition-all duration-500 ease-in-out ${
                  isOpen
                    ? 'card-glow pr-8 md:pr-10 shadow-lg shadow-cyan-500/5 border-[var(--cyan)]/20'
                    : 'pr-6 hover:border-[var(--border-hover)]'
                }`}
                onClick={() => handleToggle(i)}
              >
                {/* Node dot */}
                <div
                  className="absolute left-[10px] top-6 w-5 h-5 rounded-full flex items-center justify-center transition-all duration-300"
                  style={{
                    background: `rgba(${color === 'var(--cyan)' ? '34,211,238' : color === 'var(--indigo)' ? '129,140,248' : '16,185,129'},${isOpen ? '0.25' : '0.15'})`,
                    border: `1px solid ${color}`,
                    color,
                  }}
                >
                  {iconFor(entry.type)}
                </div>

                {/* Header row — always visible */}
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    {/* Period */}
                    <div
                      className="font-mono text-xs mb-1"
                      style={{ color }}
                    >
                      {entry.period}
                    </div>

                    {/* Role + company */}
                    <h3
                      className="font-display font-bold text-white leading-snug transition-all duration-300"
                      style={{ fontSize: isOpen ? '1.25rem' : '1.125rem' }}
                    >
                      {entry.role}
                    </h3>
                    <p className="font-mono text-xs text-[var(--text-muted)] mb-3">
                      {entry.company} · {entry.location}
                    </p>
                  </div>

                  {/* Expand indicator */}
                  <ChevronDown
                    size={16}
                    className={`text-[var(--text-muted)] shrink-0 mt-1 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
                  />
                </div>

                {/* Highlights — always visible */}
                {entry.highlights.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-3">
                    {entry.highlights.map((h) => (
                      <span
                        key={h}
                        className="font-mono text-[10px] px-2 py-0.5 rounded border"
                        style={{ color, borderColor: `${color}40`, background: `${color}10` }}
                      >
                        {h}
                      </span>
                    ))}
                  </div>
                )}

                {/* Expandable content */}
                <div
                  className="overflow-hidden transition-all duration-500 ease-in-out"
                  style={{
                    maxHeight: isOpen ? '3000px' : '0px',
                    opacity: isOpen ? 1 : 0,
                  }}
                >
                  <div className="pt-2">
                    {/* Description */}
                    <p className="text-base text-slate-400 leading-relaxed mb-4">
                      {entry.description}
                    </p>

                    {/* Bullets */}
                    {hasBullets && (
                      <ul className="mb-5 flex flex-col gap-3">
                        {entry.bullets.map((b, bi) => (
                          <li key={bi} className="flex gap-3 text-[15px] text-slate-500 leading-relaxed">
                            <span className="mt-2 shrink-0 w-1.5 h-1.5 rounded-full bg-[var(--cyan)] opacity-60" />
                            {b}
                          </li>
                        ))}
                      </ul>
                    )}

                    {/* Tags */}
                    <div className="flex flex-wrap gap-2 pt-3 border-t border-[var(--border)]">
                      {entry.tags.map((tag) => (
                        <span key={tag} className="tag tag-cyan">{tag}</span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Collapsed tags preview */}
                {!isOpen && (
                  <div className="flex flex-wrap gap-2 mt-1">
                    {entry.tags.slice(0, 5).map((tag) => (
                      <span key={tag} className="tag tag-cyan">{tag}</span>
                    ))}
                    {entry.tags.length > 5 && (
                      <span className="font-mono text-[10px] text-[var(--text-muted)]">
                        +{entry.tags.length - 5} more
                      </span>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

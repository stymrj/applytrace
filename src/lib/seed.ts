import type { Application } from './types'

export interface DemoJD {
  id: string
  label: string
  text: string
}

/**
 * 12 realistic Indian DevOps / MERN job descriptions, written to exercise
 * every part of the forensics engine: clean applies, ceiling violations,
 * off-list cities, bonds, vague pay, hourly USD, part-time low pay.
 */
export const DEMO_JDS: DemoJD[] = [
  {
    id: 'jd-01',
    label: 'Junior DevOps Engineer — Nimbus Cloud (Remote, ₹8 LPA)',
    text: `Junior DevOps Engineer
Company: Nimbus Cloud Technologies
Location: Remote
Experience: 1-2 yrs
Salary: ₹8 LPA
Type: Full-time

We are looking for a Junior DevOps Engineer to join our platform team. You will work with Docker, Kubernetes and AWS, build CI/CD pipelines with GitHub Actions, and help keep our Linux systems healthy.

Requirements:
- 1-2 years of experience with Docker and Kubernetes
- Hands-on AWS (EC2, S3, IAM)
- CI/CD with GitHub Actions or Jenkins
- Linux and Bash scripting
- Good communication skills`,
  },
  {
    id: 'jd-02',
    label: 'MERN Stack Developer — PaySprint (Gurugram, ₹6–9 LPA)',
    text: `MERN Stack Developer
Company: PaySprint
Location: Gurugram (Hybrid, 3 days in office)
Experience: 0-2 years
Salary: CTC 6–9 LPA
Type: Full-time

PaySprint is building payments for small businesses. We need a MERN developer who can own features end to end — React on the front, Node.js and Express APIs, MongoDB behind it.

You should know:
- React, TypeScript, JavaScript
- Node.js, Express, REST API design
- MongoDB, basic aggregation pipelines
- Git and Agile ways of working`,
  },
  {
    id: 'jd-03',
    label: 'DevOps Engineer — BigCorp (Remote, 4–6 yrs, ₹18 LPA)',
    text: `DevOps Engineer
Company: BigCorp Solutions
Location: Remote
Experience: 4-6 years
Salary: ₹18 LPA
Type: Full-time

We need a DevOps Engineer with 4-6 years of experience to lead our infrastructure migration. Deep Terraform, Kubernetes at scale, and Prometheus/Grafana observability required. AWS Certified Solutions Architect preferred.

- Terraform, Kubernetes, Helm, ArgoCD
- Python automation
- On-call rotation`,
  },
  {
    id: 'jd-04',
    label: 'AWS Administrator — SmallTown IT (Bhopal on-site, ₹7 LPA)',
    text: `AWS Administrator
Company: SmallTown IT Services
Location: Bhopal
Work from office
Experience: 1-2 yrs
Salary: ₹7 LPA
Type: Full-time

Manage our clients' AWS accounts: EC2, S3, backups, monitoring. Linux administration and Bash scripting required. Docker knowledge is a plus.`,
  },
  {
    id: 'jd-05',
    label: 'DevOps Engineer — BondCo (2-year bond, pay not disclosed)',
    text: `DevOps Engineer
Company: BondCo Technologies
Location: Pune
Experience: 1-2 yrs
Salary: Not disclosed
Type: Full-time

2 year bond applicable. We train you on Kubernetes and Terraform. Candidates must sign a service agreement. Salary as per industry standards. Docker and Linux required.`,
  },
  {
    id: 'jd-06',
    label: 'Remote Contract DevOps — US client ($30/hr)',
    text: `DevOps Engineer (Contract)
Company: CloudWorks LLC
Location: Remote
Experience: 1-2 yrs
Pay: $30/hr
Type: Contract

US-based client needs a contract DevOps engineer for 6 months. Docker, Kubernetes, GitHub Actions, AWS. Work in US morning hours overlap (4 hrs PST).`,
  },
  {
    id: 'jd-07',
    label: 'React Developer — CodeCraft Labs (Fresher, ₹4.5 LPA)',
    text: `React Developer — Fresher
Company: CodeCraft Labs
Location: Noida (Hybrid)
Experience: Freshers can apply
Salary: ₹4.5 LPA
Type: Full-time

Freshers welcome. You will build dashboards in React and TypeScript, consume REST APIs, and learn Next.js on the job. A GitHub portfolio with real projects matters more than a degree.`,
  },
  {
    id: 'jd-08',
    label: 'Part-time Support — HelpDesk (₹3,000/mo)',
    text: `Technical Support Executive
Company: HelpDesk Solutions
Location: Remote
Experience: 0-1 years
Salary: ₹3,000/mo
Type: Part-time

Part-time weekend support. Answer tickets, restart services, basic Linux commands. Unpaid training for the first month.`,
  },
  {
    id: 'jd-09',
    label: 'SRE — FleetIQ (2–4 yrs, ₹10–14 LPA, CKA asked)',
    text: `Site Reliability Engineer
Company: FleetIQ
Location: Hyderabad (Hybrid)
Experience: 2–4 years
Salary: CTC 10–14 LPA
Type: Full-time

We run logistics infrastructure on Kubernetes. CKA (Certified Kubernetes Administrator) preferred. Terraform, Prometheus, Grafana, Python. On-call one week a month.`,
  },
  {
    id: 'jd-10',
    label: 'Full Stack Developer — UrbanNest (₹12 LPA, Remote)',
    text: `Full Stack Developer
Company: UrbanNest
Location: Remote
Experience: 1-2 yrs
Salary: ₹12 LPA
Type: Full-time

Own our booking platform: React + TypeScript front end, Node.js + Express APIs, MongoDB and PostgreSQL. Docker for local dev, GitHub Actions for deploys. AWS experience is a plus.`,
  },
  {
    id: 'jd-11',
    label: 'DevOps Intern — EduSpark (Unpaid, 6 months)',
    text: `DevOps Intern
Company: EduSpark
Location: Remote
Experience: Freshers can apply
Salary: Unpaid
Type: Internship, 6 months

Unpaid internship. Learn Docker and Kubernetes while supporting our platform team. Certificate on completion.`,
  },
  {
    id: 'jd-12',
    label: 'Node.js Developer — MediSync (Delhi, ₹45,000/month)',
    text: `Node.js Developer
Company: MediSync Health
Location: Delhi (Work from office)
Experience: 1-2 yrs
Salary: ₹45,000/month
Type: Full-time

Build APIs for our health platform with Node.js, Express and MongoDB. TypeScript preferred. 6 days a week, Monday to Saturday.`,
  },
]

/**
 * 8 pipeline entries showing real ghosting: four of them are past their
 * stage SLA. Dates are relative to the day the demo loads, so the demo
 * tells the same story whenever it is opened — 4 ghosted, 3 fresh, 1 closed.
 */
function daysAgo(n: number): string {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toISOString().slice(0, 10)
}

export const DEMO_APPLICATIONS: Application[] = [
  {
    id: 'app-01',
    company: 'Nimbus Cloud Technologies',
    role: 'Junior DevOps Engineer',
    source: 'LinkedIn',
    stage: 'Applied',
    appliedOn: daysAgo(20),
    lastActivityOn: daysAgo(20),
    salaryLpa: 8,
    stack: 'DevOps',
    notes: 'Easy Apply. No response since.',
  },
  {
    id: 'app-02',
    company: 'PaySprint',
    role: 'MERN Stack Developer',
    source: 'Naukri',
    stage: 'Screening',
    appliedOn: daysAgo(15),
    lastActivityOn: daysAgo(11),
    salaryLpa: 9,
    stack: 'MERN',
    notes: 'HR screening call done. Silence since.',
  },
  {
    id: 'app-03',
    company: 'CodeCraft Labs',
    role: 'React Developer',
    source: 'Indeed',
    stage: 'Interview',
    appliedOn: daysAgo(13),
    lastActivityOn: daysAgo(8),
    salaryLpa: 4.5,
    stack: 'MERN',
    notes: 'Technical round done. Told "we will update you in 2 days".',
  },
  {
    id: 'app-04',
    company: 'UrbanNest',
    role: 'Full Stack Developer',
    source: 'Referral',
    stage: 'Offer',
    appliedOn: daysAgo(24),
    lastActivityOn: daysAgo(2),
    salaryLpa: 12,
    stack: 'Full-stack',
    notes: 'Offer received — run it through the Offer Decoder.',
  },
  {
    id: 'app-05',
    company: 'FleetIQ',
    role: 'Site Reliability Engineer',
    source: 'LinkedIn',
    stage: 'Applied',
    appliedOn: daysAgo(5),
    lastActivityOn: daysAgo(5),
    salaryLpa: 14,
    stack: 'DevOps',
    notes: 'Applied recently. Still inside the 14-day SLA.',
  },
  {
    id: 'app-06',
    company: 'MediSync Health',
    role: 'Node.js Developer',
    source: 'Company site',
    stage: 'Interview',
    appliedOn: daysAgo(11),
    lastActivityOn: daysAgo(3),
    salaryLpa: 5.4,
    stack: 'MERN',
    notes: 'Second round done. Waiting on the panel.',
  },
  {
    id: 'app-07',
    company: 'BigCorp Solutions',
    role: 'DevOps Engineer',
    source: 'LinkedIn',
    stage: 'Rejected',
    appliedOn: daysAgo(29),
    lastActivityOn: daysAgo(14),
    salaryLpa: 18,
    stack: 'DevOps',
    notes: 'Rejected after the hiring-manager round — 4–6 yrs asked, I had 1.5. A ceiling violation I should never have applied to.',
  },
  {
    id: 'app-08',
    company: 'DataWise Analytics',
    role: 'Junior DevOps Engineer',
    source: 'Naukri',
    stage: 'Applied',
    appliedOn: daysAgo(15),
    lastActivityOn: daysAgo(15),
    salaryLpa: 7,
    stack: 'DevOps',
    notes: 'Past the 14-day Applied SLA.',
  },
]

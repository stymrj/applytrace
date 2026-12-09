import type { SkillMatch } from './types'

export interface TaxonomySkill {
  name: string
  category: 'devops' | 'mern' | 'general'
  aliases: string[]
}

/**
 * Skill taxonomy for DevOps + MERN roles. Synonyms map to the canonical
 * name so "K8s" and "Kubernetes" count as the same skill. Extensible:
 * add a row, the parser and scorer pick it up automatically.
 */
export const TAXONOMY: TaxonomySkill[] = [
  // ---- DevOps ----
  { name: 'Docker', category: 'devops', aliases: ['docker', 'containerization', 'containers'] },
  { name: 'Kubernetes', category: 'devops', aliases: ['kubernetes', 'k8s', 'k8'] },
  { name: 'Terraform', category: 'devops', aliases: ['terraform', 'tf', 'infrastructure as code', 'iac'] },
  { name: 'AWS', category: 'devops', aliases: ['aws', 'amazon web services', 'amazon aws'] },
  { name: 'CI/CD', category: 'devops', aliases: ['ci/cd', 'ci cd', 'cicd', 'continuous integration', 'continuous deployment', 'continuous delivery'] },
  { name: 'Jenkins', category: 'devops', aliases: ['jenkins'] },
  { name: 'GitHub Actions', category: 'devops', aliases: ['github actions', 'gha', 'actions'] },
  { name: 'GitLab CI', category: 'devops', aliases: ['gitlab ci', 'gitlab'] },
  { name: 'Ansible', category: 'devops', aliases: ['ansible'] },
  { name: 'Linux', category: 'devops', aliases: ['linux', 'unix'] },
  { name: 'Helm', category: 'devops', aliases: ['helm'] },
  { name: 'Prometheus', category: 'devops', aliases: ['prometheus'] },
  { name: 'Grafana', category: 'devops', aliases: ['grafana'] },
  { name: 'ArgoCD', category: 'devops', aliases: ['argocd', 'argo cd'] },
  { name: 'Bash', category: 'devops', aliases: ['bash', 'shell scripting', 'shell script'] },
  { name: 'Python', category: 'devops', aliases: ['python'] },
  { name: 'Azure', category: 'devops', aliases: ['azure', 'microsoft azure'] },
  { name: 'GCP', category: 'devops', aliases: ['gcp', 'google cloud', 'google cloud platform'] },
  { name: 'Nginx', category: 'devops', aliases: ['nginx'] },
  { name: 'Monitoring', category: 'devops', aliases: ['monitoring', 'observability', 'datadog', 'new relic'] },
  // ---- MERN ----
  { name: 'React', category: 'mern', aliases: ['react', 'react.js', 'reactjs'] },
  { name: 'Node.js', category: 'mern', aliases: ['node.js', 'nodejs', 'node'] },
  { name: 'Express', category: 'mern', aliases: ['express', 'express.js', 'expressjs'] },
  { name: 'MongoDB', category: 'mern', aliases: ['mongodb', 'mongo'] },
  { name: 'TypeScript', category: 'mern', aliases: ['typescript', 'ts'] },
  { name: 'Next.js', category: 'mern', aliases: ['next.js', 'nextjs', 'next'] },
  { name: 'JavaScript', category: 'mern', aliases: ['javascript', 'js', 'es6'] },
  { name: 'Redux', category: 'mern', aliases: ['redux', 'redux toolkit'] },
  { name: 'REST API', category: 'mern', aliases: ['rest api', 'restful', 'rest apis'] },
  { name: 'GraphQL', category: 'mern', aliases: ['graphql'] },
  { name: 'PostgreSQL', category: 'mern', aliases: ['postgresql', 'postgres'] },
  { name: 'Tailwind CSS', category: 'mern', aliases: ['tailwind css', 'tailwind'] },
  // ---- General ----
  { name: 'Git', category: 'general', aliases: ['git', 'github', 'version control'] },
  { name: 'Agile', category: 'general', aliases: ['agile', 'scrum'] },
]

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/**
 * Find every taxonomy skill mentioned in `text`. Matching is
 * case-insensitive on word boundaries; the longest alias wins per skill.
 * Returns each matched skill once, in taxonomy order.
 */
export function matchSkills(text: string): SkillMatch[] {
  const found: SkillMatch[] = []
  for (const skill of TAXONOMY) {
    let bestAlias: string | null = null
    for (const alias of skill.aliases) {
      const pattern = new RegExp(`\\b${escapeRegExp(alias)}\\b`, 'i')
      const m = text.match(pattern)
      if (m) {
        if (!bestAlias || alias.length > bestAlias.length) bestAlias = m[0]
      }
    }
    if (bestAlias) {
      found.push({ skill: skill.name, category: skill.category, foundAs: bestAlias })
    }
  }
  return found
}

/** Canonical skill names the default profile holds. */
export const DEFAULT_PROFILE_SKILLS = [
  'Docker',
  'Kubernetes',
  'AWS',
  'CI/CD',
  'GitHub Actions',
  'Linux',
  'Bash',
  'Python',
  'React',
  'Node.js',
  'Express',
  'MongoDB',
  'TypeScript',
  'JavaScript',
  'Git',
  'REST API',
]

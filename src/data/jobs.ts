export interface Job {
  id: string
  title: string
  department: string
  location: string
  type: string
  description: string
}

/** No vacancies have been supplied. Add approved openings here; the cards appear automatically. */
export const jobs: Job[] = []

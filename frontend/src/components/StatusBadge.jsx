const LABELS = {
  draft: 'Draft',
  in_progress: 'In progress',
  completed: 'Completed',
  pending: 'Pending',
  ready: 'Ready',
  bye: 'Bye',
}

export default function StatusBadge({ status }) {
  return <span className={`badge badge--${status}`}>{LABELS[status] ?? status}</span>
}

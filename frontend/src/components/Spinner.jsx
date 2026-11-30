export default function Spinner({ label = 'Loading…', inline = false }) {
  return (
    <div className={inline ? 'spinner spinner--inline' : 'spinner'} role="status">
      <span className="spinner__circle" />
      <span>{label}</span>
    </div>
  )
}

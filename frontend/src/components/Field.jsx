export default function Field({ label, error, children }) {
  return (
    <label className={error ? 'field field--invalid' : 'field'}>
      <span className="field__label">{label}</span>
      {children}
      {error && <span className="field__error">{error}</span>}
    </label>
  )
}

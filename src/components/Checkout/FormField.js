/**
 * FormField – label + input + error message, wired up for accessibility:
 *   • <label htmlFor> ↔ <input id>
 *   • aria-invalid when there is an error
 *   • aria-describedby points at the error / hint text
 */
export default function FormField({ id, label, error, hint, as = 'input', children, className = '', ...inputProps }) {
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  const Tag = as;
  return (
    <div className={`field ${error ? 'has-error' : ''} ${className}`}>
      <label htmlFor={id}>{label}</label>
      {children ?? <Tag id={id} name={id} aria-invalid={Boolean(error)} aria-describedby={describedBy} {...inputProps} />}
      {error ? (
        <p id={`${id}-error`} className="field-error" role="alert">{error}</p>
      ) : (
        hint && <p id={`${id}-hint`} className="field-hint">{hint}</p>
      )}
    </div>
  );
}

// One labelled input or select, plus its error message. The control is
// wrapped by the label, so clicking the label focuses it and tests can find
// it by its visible name. Errors sit outside the label on purpose, so they
// never become part of the field's name.
export default function FormField({ label, error, children }) {
  return (
    <div className="field-group">
      <label className="field">
        <span>{label}</span>
        {children}
      </label>
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}

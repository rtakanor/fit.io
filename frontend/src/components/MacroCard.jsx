import './MacroCard.css';

/**
 * Task 9.4:
 * Reusable macro tile used anywhere we display a single nutrition metric.
 * Keeping this small/presentational helps us reuse and style it consistently.
 *
 * @param {{
 *  label: string,
 *  value: number,
 *  unit: string,
 *  percent: number,
 *  goal: number,
 *  color: string
 * }} props
 */
function MacroCard({ label, value, unit, percent, goal, color }) {
  return (
    <article className="macro-card fitio-glass-soft">
      <div className="macro-card__label">{label}</div>
      <div className="macro-card__value">
        {value}
        <span className="macro-card__unit"> {unit}</span>
      </div>

      <div className="macro-card__progress-track" aria-hidden="true">
        <div className="macro-card__progress-bar" style={{ width: `${percent}%`, background: color }} />
      </div>

      <div className="macro-card__goal-label">
        Goal: {goal} {unit} - {percent}%
      </div>
    </article>
  );
}

export default MacroCard;

import { useMemo } from 'react';
import { formatKg, heightGuideRows } from '../utils/nutritionHelpers.jsx';

// A simple reference table: for each height, the weight range that sits
// between BMI 18.5 and 24.9. Used on the home page and inside the diet
// tracker. If a height is passed in, that person's row is added (when it is
// not already a 5 cm step) and highlighted, so they can find themselves.
export default function HeightWeightTable({ profileHeight }) {
  // useMemo: the rows only need rebuilding when the highlighted height changes.
  const rows = useMemo(() => heightGuideRows(profileHeight), [profileHeight]);

  return (
    <div className="hw-wrap">
      <table className="hw-table">
        <caption>
          Healthy weight range for each height (BMI 18.5–24.9, adults). A rough guide, not
          a target you have to hit.
        </caption>
        <thead>
          <tr>
            <th scope="col">Height</th>
            <th scope="col">Healthy weight</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.heightCm} className={row.isYou ? 'is-you' : undefined}>
              <th scope="row">
                {row.heightCm} cm
                {row.isYou && <span className="you-tag"> you</span>}
              </th>
              <td>
                {formatKg(row.minKg)}–{formatKg(row.maxKg)} kg
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

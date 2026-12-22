const transport = [
  { label: 'Car', values: [55, 45, 35] },
  { label: 'Bus', values: [25, 30, 30] },
  { label: 'Bicycle', values: [10, 15, 25] },
  { label: 'Walking', values: [10, 10, 10] },
];
const years = ['2000', '2010', '2020'];

export function TransportChart() {
  return <figure className="mt-7" aria-labelledby="transport-title">
    <figcaption id="transport-title" className="text-sm font-semibold">Commuting in Bellford, 2000–2020</figcaption>
    <p className="text-xs text-muted-foreground mt-1">Percentage of commuters</p>
    <svg viewBox="0 0 520 320" role="img" aria-label="Grouped bar chart of commuting methods. Exact values are in the table below." className="writing-chart mt-5">
      {[0, 10, 20, 30, 40, 50, 60].map(n => <g key={n}><line x1="42" x2="508" y1={265 - n * 3.5} y2={265 - n * 3.5} className="chart-grid" /><text x="32" y={269 - n * 3.5} textAnchor="end">{n}</text></g>)}
      {transport.map((item, i) => <g key={item.label}>{item.values.map((value, year) => <rect key={year} x={62 + i * 115 + year * 23} y={265 - value * 3.5} width="19" height={value * 3.5} rx="2" className={`chart-series-${year}`} />)}<text x={94 + i * 115} y="289" textAnchor="middle">{item.label}</text></g>)}
    </svg>
    <div className="flex justify-center gap-5 text-xs">{years.map((year, i) => <span key={year} className="flex items-center gap-2"><span className={`size-3 rounded-sm chart-series-${i}`} />{year}</span>)}</div>
    <details className="mt-5 text-xs text-muted-foreground"><summary className="cursor-pointer w-fit">Chart data</summary><table className="exam-table mt-3"><caption className="sr-only">Percentage of commuters by transport method and year</caption><thead><tr><th scope="col">Transport</th>{years.map(y => <th scope="col" key={y}>{y}</th>)}</tr></thead><tbody>{transport.map(item => <tr key={item.label}><th scope="row">{item.label}</th>{item.values.map((v, i) => <td key={i}>{v}%</td>)}</tr>)}</tbody></table></details>
  </figure>;
}
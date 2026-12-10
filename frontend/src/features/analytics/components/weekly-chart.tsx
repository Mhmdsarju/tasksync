import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import type { TaskAnalytics } from "../types/analytics.types";


export function WeeklyChart({ data }: { data: TaskAnalytics["weeklyCompletion"] }) {

  return (

    <section className="panel chart-panel weekly">
      <h2>Weekly completion</h2>
      <p className="muted">Completed tasks · Last 7 calendar days (UTC)</p>
      <div className="chart">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 15, right: 8, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
            <XAxis
              dataKey="date"
              tickFormatter={(date: string) => date.slice(5)}
              tick={{ fontSize: 11 }}
            />
            <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
            <Tooltip />
            <Bar dataKey="count" name="Completed" fill="#4f46e5" radius={[5, 5, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <details>
        <summary>View chart data</summary>
        <table className="data-table">
          <thead>
            <tr>
              <th>Date (UTC)</th>
              <th>Completed</th>
            </tr>
          </thead>
          <tbody>
            {data.map((day) => (
              <tr key={day.date}>
                <td>{day.date}</td>
                <td>{day.count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>

  );
}

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
interface Item {
  name: string;
  value: number;
  color: string;
}
export function DistributionChart({ title, items }: { title: string; items: Item[] }) {
  const total = items.reduce((sum, item) => sum + item.value, 0);
  return (
    <section className="panel chart-panel">
      <h2>{title}</h2>
      {total ? (
        <div className="chart">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={items}
                dataKey="value"
                nameKey="name"
                innerRadius="55%"
                outerRadius="82%"
                paddingAngle={2}
              >
                {items.map((item) => (
                  <Cell key={item.name} fill={item.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="chart state">No task data yet</div>
      )}
      <div className="chart-legend">
        {items.map((item) => (
          <div key={item.name}>
            <span className="dot" style={{ background: item.color }} />
            {item.name}
            <strong>{item.value}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}

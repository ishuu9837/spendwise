import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, ArrowRight, Wallet } from 'lucide-react';
import {
  PieChart,
  Pie,
  BarChart,
  Bar,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { api } from '../api';
import { useData } from '../hooks/useData';
import { categories, colors, formatDate, money, validMoney } from '../utils';
import { Feedback, Modal } from '../components/Common';
import Transactions, { Dot } from '../components/Transactions';
import ExpenseForm from '../components/ExpenseForm';
async function load() {
  const [summary, breakdown, months, recent] = await Promise.all(
    [
      '/stats/summary',
      '/stats/by-category',
      '/stats/monthly?months=6',
      '/expenses?limit=4',
    ].map((url) => api.get(url)),
  );
  return { summary, breakdown, months, recent };
}
function Budget({ budget, saved }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    const value = e.currentTarget.elements.budget.value;
    if (!validMoney(value))
      return setError(
        'Use a non-negative amount with at most two decimal places.',
      );
    setBusy(true);
    try {
      await api.patch('/auth/budget', { monthlyBudget: Number(value) });
      saved();
    } catch (err) {
      setBusy(false);
      setError(err.message);
    }
  }
  return (
    <form onSubmit={submit}>
      <label>
        Monthly limit (USD)
        <input
          name="budget"
          required
          inputMode="decimal"
          defaultValue={budget}
        />
      </label>
      <small>Enter 0 to turn off budget tracking.</small>
      {error && <div role="alert">{error}</div>}
      <button disabled={busy}>Save budget</button>
    </form>
  );
}
function Charts({ months, breakdown }) {
  const rows = breakdown.map((r) => ({
    ...r,
    fill: colors[categories.indexOf(r.category)],
  }));
  return (
    <div className="grid charts">
      <section>
        <h2>Monthly spending</h2>
        <small>Last six months · USD</small>
        {months.some((m) => m.total) ? (
          <>
            <ResponsiveContainer width="100%" height={232}>
              <BarChart
                data={months}
                margin={{ top: 24, right: 8, bottom: 0, left: 0 }}
              >
                <CartesianGrid vertical={false} strokeDasharray="4 5" />
                <XAxis
                  dataKey="month"
                  tickFormatter={(v) =>
                    formatDate(v + '-01', { month: 'short' })
                  }
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  width={56}
                  tickFormatter={(v) =>
                    Intl.NumberFormat('en', { notation: 'compact' }).format(v)
                  }
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip formatter={money} />
                <Bar
                  isAnimationActive={false}
                  dataKey="total"
                  name="Spent"
                  fill="#167863"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={48}
                />
              </BarChart>
            </ResponsiveContainer>
            <ul className="sr">
              {months.map((m) => (
                <li key={m.month}>
                  {m.month} {money(m.total)}
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p>No spending in the past six months.</p>
        )}
      </section>
      <section>
        <h2>Spending by category</h2>
        <small>This month</small>
        {rows.length ? (
          <div className="split">
            <div>
              <ResponsiveContainer width="100%" height={206}>
                <PieChart>
                  <Pie
                    isAnimationActive={false}
                    data={rows}
                    dataKey="total"
                    nameKey="category"
                    innerRadius="65%"
                    outerRadius="94%"
                    paddingAngle={1}
                  />
                  <Tooltip formatter={money} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul>
              {rows.map((r) => (
                <li className="row" key={r.category}>
                  <span>
                    <Dot category={r.category} />
                    {r.category}
                  </span>
                  <b>{money(r.total)}</b>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p>Add an expense this month to see your breakdown.</p>
        )}
      </section>
    </div>
  );
}
export default function Dashboard() {
  const { data, error, reload } = useData(load);
  const [modal, open] = useState('');
  function saved() {
    open('');
    reload();
  }
  if (!data) return <Feedback error={error} reload={reload} />;
  const { total, budget, month, percentUsed } = data.summary;
  const over = budget > 0 && total > budget;
  return (
    <>
      <div className="row heading">
        <div>
          <h1>Dashboard</h1>
          <small>
            {formatDate(month + '-01', { month: 'long', year: 'numeric' })} ·
            UTC
          </small>
        </div>
        <button onClick={() => open('Add expense')}>
          <Plus />
          Add expense
        </button>
      </div>
      <div className="grid overview">
        <section className="total">
          <h2>
            <Wallet />
            Total spent this month
          </h2>
          <strong>{money(total)}</strong>
        </section>
        <section className={over ? 'over' : ''}>
          <div className="row">
            <h2>Monthly budget</h2>
            <button className="link" onClick={() => open('Monthly budget')}>
              {budget ? 'Edit budget' : 'Set budget'}
            </button>
          </div>
          {budget ? (
            <>
              <div className="row">
                <b>
                  {money(total)} of {money(budget)}
                </b>
                <span>{percentUsed}%</span>
              </div>
              <progress
                aria-label="Budget used"
                max={budget}
                value={Math.min(total, budget)}
              />
              <small role={over ? 'alert' : undefined}>
                {money(Math.abs(budget - total))}{' '}
                {over ? 'over budget' : 'remaining'}
              </small>
            </>
          ) : (
            <p>Set a monthly limit to track your remaining budget.</p>
          )}
        </section>
      </div>
      <Charts {...data} />
      <section>
        <div className="row">
          <h2>Recent expenses</h2>
          <Link to="/expenses">
            View all <ArrowRight />
          </Link>
        </div>
        {data.recent.items.length ? (
          <Transactions items={data.recent.items} />
        ) : (
          <p>No expenses yet. Add your first expense to get started.</p>
        )}
      </section>
      {modal && (
        <Modal title={modal} close={() => open('')}>
          {modal === 'Add expense' ? (
            <ExpenseForm saved={saved} />
          ) : (
            <Budget budget={budget} saved={saved} />
          )}
        </Modal>
      )}
    </>
  );
}

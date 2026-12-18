import { useCallback, useState } from 'react';
import { Plus } from 'lucide-react';
import { useData } from '../hooks/useData';
import { api } from '../api';
import { categories } from '../utils';
import { Modal, Feedback } from '../components/Common';
import ExpenseForm from '../components/ExpenseForm';
import Transactions from '../components/Transactions';
export default function Expenses() {
  const [filters, setFilters] = useState({});
  const [problem, setProblem] = useState('');
  const [editing, edit] = useState(null);
  const [busy, setBusy] = useState(false);
  const [page, setPage] = useState(1);
  const { data, error, reload } = useData(
    useCallback(
      () => api.get('/expenses', { params: { ...filters, page } }),
      [filters, page],
    ),
  );
  function apply(e) {
    e.preventDefault();
    const values = Object.fromEntries(
      [...new FormData(e.currentTarget)].filter(([, v]) => v),
    );
    if (values.from && values.to && values.from > values.to)
      return setProblem('Start date must come before the end date.');
    setProblem('');
    setFilters(values);
    setPage(1);
  }
  async function remove(item) {
    if (busy || !window.confirm('Delete “' + item.title + '”?')) return;
    setBusy(true);
    setProblem('');
    try {
      await api.delete('/expenses/' + item._id);
      if (page > 1 && data.items.length === 1) setPage(page - 1);
      else reload();
    } catch (e) {
      setProblem(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <div className="row heading">
        <h1>Expenses</h1>
        <button onClick={() => edit({})}>
          <Plus />
          Add expense
        </button>
      </div>
      <section>
        <form
          className="filters"
          onSubmit={apply}
          onReset={() => {
            setFilters({});
            setPage(1);
            setProblem('');
          }}
        >
          <label>
            Search
            <input
              name="search"
              maxLength={100}
              placeholder="Search by title"
            />
          </label>
          <label>
            Category
            <select name="category">
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label>
            From
            <input type="date" min="1000-01-01" max="9999-12-31" name="from" />
          </label>
          <label>
            To
            <input type="date" min="1000-01-01" max="9999-12-31" name="to" />
          </label>
          <label>
            Sort by
            <select name="sort">
              <option value="-date">Newest first</option>
              <option value="date">Oldest first</option>
              <option value="-amount">Highest first</option>
              <option value="amount">Lowest first</option>
              <option value="title">Title A–Z</option>
            </select>
          </label>
          <button>Apply</button>
          <button type="reset" className="link">
            Reset
          </button>
        </form>
        {problem && <p role="alert">{problem}</p>}
        {!data ? (
          <Feedback error={error} reload={reload} />
        ) : !data.items.length ? (
          <p>No expenses found. Add an expense or reset your filters.</p>
        ) : (
          <>
            <Transactions items={data.items} edit={edit} remove={remove} />
            <div className="row pager">
              <button
                className="link"
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
              >
                Previous
              </button>
              <span>
                {page} / {data.pages} · {data.total} results
              </span>
              <button
                className="link"
                disabled={page >= data.pages}
                onClick={() => setPage(page + 1)}
              >
                Next
              </button>
            </div>
          </>
        )}
      </section>
      {editing && (
        <Modal
          title={editing._id ? 'Edit expense' : 'Add expense'}
          close={() => edit(null)}
        >
          <ExpenseForm
            item={editing}
            saved={() => {
              edit(null);
              setPage(1);
              reload();
            }}
          />
        </Modal>
      )}
    </>
  );
}

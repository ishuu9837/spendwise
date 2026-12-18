import { useState } from 'react';
import { categories, today, validMoney } from '../utils';
import { api } from '../api';
export default function ExpenseForm({ item = {}, saved }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    if (!data.title.trim()) return setError('Enter an expense title.');
    if (!validMoney(data.amount) || Number(data.amount) <= 0)
      return setError('Enter a positive amount with up to two decimal places.');
    if (
      !/^[1-9]\d{3}-\d\d-\d\d$/.test(data.date) ||
      !categories.includes(data.category)
    )
      return setError('Choose a valid date and category.');
    data.amount = Number(data.amount);
    setBusy(true);
    try {
      if (item._id) await api.put('/expenses/' + item._id, data);
      else await api.post('/expenses', data);
      saved();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }
  return (
    <form noValidate onSubmit={submit}>
      <label>
        Title
        <input
          required
          name="title"
          defaultValue={item.title}
          maxLength={100}
          placeholder="e.g. Groceries"
        />
      </label>
      <label>
        Amount (USD)
        <input
          required
          name="amount"
          inputMode="decimal"
          defaultValue={item.amount}
          placeholder="0.00"
        />
      </label>
      <label>
        Category
        <select name="category" defaultValue={item.category}>
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>
      <label>
        Date
        <input
          type="date"
          required
          name="date"
          defaultValue={item.date?.slice(0, 10) || today()}
        />
      </label>
      <label>
        Note (optional)
        <textarea name="note" maxLength={500} defaultValue={item.note} />
      </label>
      {error && <div role="alert">{error}</div>}
      <button disabled={busy}>{busy ? 'Saving…' : 'Save expense'}</button>
    </form>
  );
}

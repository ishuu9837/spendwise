import { Pencil, Trash2 } from 'lucide-react';
import { money, formatDate, categories, colors } from '../utils';
export function Dot({ category }) {
  return (
    <span
      className="dot"
      style={{ background: colors[categories.indexOf(category)] }}
    />
  );
}
export default function Transactions({ items, edit, remove }) {
  return (
    <ul>
      {items.map((item) => (
        <li className="transaction" key={item._id}>
          <div>
            <strong>{item.title}</strong>
            {item.note && <small>{item.note}</small>}
          </div>
          <span>
            <Dot category={item.category} />
            {item.category}
          </span>
          <time dateTime={item.date}>{formatDate(item.date)}</time>
          <b>{money(item.amount)}</b>
          {edit && (
            <div className="actions">
              <button
                className="icon"
                aria-label={'Edit ' + item.title}
                onClick={() => edit(item)}
              >
                <Pencil />
              </button>
              <button
                className="icon"
                aria-label={'Delete ' + item.title}
                onClick={() => remove(item)}
              >
                <Trash2 />
              </button>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

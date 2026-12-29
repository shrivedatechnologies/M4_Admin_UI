export default function ErrorBox({ message, onRetry }) {
  return message ? <div role="alert" className="shake flex items-center justify-between gap-3 rounded-xl bg-red-50 p-3 text-red-700"><p>{message}</p>
    {onRetry && <button className="min-h-11 cursor-pointer font-semibold underline" onClick={onRetry}>Try again</button>}</div> : null
}

import { SITE } from '../config'
export default function Footer() {
  return <footer className="mt-10 text-sm text-white">
    <div className="tricolour" aria-hidden="true" />
    <div className="bg-gov"><div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 sm:grid-cols-2">
      <div><p className="font-bold">{SITE.department}</p><p>{SITE.government}</p><p className="mt-2">For authorised officials only.</p></div>
      <div><p className="font-bold">Contact</p><p>Helpline: {SITE.helpline}</p><p>Email: {SITE.email}</p></div>
    </div></div>
    <div className="bg-navy"><p className="mx-auto max-w-6xl px-4 py-3">Content owned and maintained by {SITE.department}, {SITE.government}.</p></div>
  </footer>
}

import Link from 'next/link'

export default function Page() {
  return (
    <main>
      <p className="mb-4">Use the Pair Analytics page to view live analytics.</p>
      <Link href='/pair' className="text-blue-600 underline">Open Pair Analytics</Link>
    </main>
  )
}

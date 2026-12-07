export function Question({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-xl font-medium text-sage-700">{title}</h2>
      {children}
    </div>
  )
}

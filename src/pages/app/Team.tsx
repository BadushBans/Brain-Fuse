import { useState } from 'react'
import { Plus, Trash2, Users } from 'lucide-react'

import { Badge } from '../../components/Badge'
import { Button } from '../../components/Button'
import { Input, Select } from '../../components/Field'
import { useToast } from '../../components/Toast'
import { CHANNEL_LABEL, addMember, metrics, pct, removeMember, useWorkspace } from '../../lib/imprint'
import type { Channel } from '../../lib/imprint'
import { Bar, PageHeader, Panel, Stat } from './ui'

export function Team() {
  const [w, setW] = useWorkspace()
  const toast = useToast()
  const [name, setName] = useState('')
  const [role, setRole] = useState('')
  const [channel, setChannel] = useState<Channel>('whatsapp')
  const m = metrics(w)

  return (
    <>
      <PageHeader title="Team" lede="People who receive the lessons. No accounts, no passwords — the invite arrives on the channel they already use.">
        <Badge tone="neutral" icon={<Users className="size-3" aria-hidden />}>
          {w.members.length} seats
        </Badge>
      </PageHeader>

      <div className="grid min-w-0 gap-5 p-5 sm:p-8 lg:p-10">
        <div className="grid gap-4 sm:grid-cols-3">
          <Stat label="Average recall" value={pct(m.latest)} sub={`baseline ${pct(m.baseline)}`} tone="leaf" />
          <Stat label="Replies this cycle" value={m.replies} sub="answers to recall questions" />
          <Stat label="Quiet" value={m.disengaged} sub="under 65% or fewer than 6 replies" tone="day" />
        </div>

        <Panel title={<span className="text-[14px] font-medium">Roster</span>} action={<span className="text-[11.5px] text-faint">recall updates after each checkpoint</span>} flush>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left">
              <thead>
                <tr className="border-b border-line">
                  {['Person', 'Channel', 'Baseline', 'Latest', 'Change', 'Replies', ''].map((h) => (
                    <th key={h} className="px-4 py-2.5 font-mono text-[10px] font-normal uppercase tracking-[0.1em] text-faint">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {w.members.map((p) => {
                  const delta = p.latest === null ? null : p.latest - p.baseline
                  return (
                    <tr key={p.id} className="group">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <span className="grid size-7 place-items-center rounded-full bg-raised text-[10.5px] font-semibold text-soft">{initials(p.name)}</span>
                          <div>
                            <p className="text-[13px] font-medium leading-tight">{p.name}</p>
                            <p className="text-[11px] text-faint">{p.role}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-[12px] text-muted">{CHANNEL_LABEL[p.channel]}</td>
                      <td className="px-4 py-3 font-mono text-[12px] text-muted">{pct(p.baseline)}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="w-9 font-mono text-[12px]">{p.latest === null ? '—' : pct(p.latest)}</span>
                          <Bar value={p.latest ?? 0} className="w-24" />
                        </div>
                      </td>
                      <td className={`px-4 py-3 font-mono text-[12px] ${delta === null ? 'text-faint' : delta >= 25 ? 'text-leaf-text' : delta > 0 ? 'text-soft' : 'text-danger'}`}>
                        {delta === null ? '—' : `${delta > 0 ? '+' : ''}${Math.round(delta)}`}
                      </td>
                      <td className="px-4 py-3 font-mono text-[12px] text-muted">{p.replies}</td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          aria-label={`Remove ${p.name}`}
                          onClick={() => {
                            setW(removeMember(w, p.id))
                            toast(`${p.name} removed`)
                          }}
                          className="grid size-7 place-items-center rounded-md text-faint opacity-0 transition-opacity hover:bg-danger-soft hover:text-danger focus-visible:opacity-100 group-hover:opacity-100"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel title={<span className="text-[14px] font-medium">Add someone</span>} className="max-w-3xl">
          <form
            className="grid items-end gap-3 sm:grid-cols-[1.2fr_1.2fr_0.9fr_auto]"
            onSubmit={(e) => {
              e.preventDefault()
              if (!name.trim()) return
              setW(addMember(w, { name: name.trim(), role: role.trim() || 'Team member', channel }))
              toast(`${name.trim()} added — they start with the next lesson`)
              setName('')
              setRole('')
            }}
          >
            <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ravi Menon" />
            <Input label="Role" value={role} onChange={(e) => setRole(e.target.value)} placeholder="Team lead, Nights" />
            <Select label="Channel" value={channel} onChange={(e) => setChannel(e.target.value as Channel)}>
              <option value="whatsapp">WhatsApp</option>
              <option value="teams">Teams</option>
            </Select>
            <Button type="submit" variant="paper" icon={<Plus className="size-4" />} className="sm:mb-0">
              Add
            </Button>
          </form>
        </Panel>
      </div>
    </>
  )
}

function initials(name: string) {
  return name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

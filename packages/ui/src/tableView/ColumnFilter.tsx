import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Button } from '../components/Button'
import { Checkbox } from '../components/Choice'
import { Input } from '../components/Field'
import { Select, filterOptions, type SelectOption } from '../components/Select'
import { FilterValueEditor, useLookupOptions, type LookupSearch } from './FilterEditors'
import { FILTER_OPS, conditionProblem, describeCondition, newCondition, type FilterCondition, type FilterField, type FilterOption } from './filters'

export type ColumnFilterProps = {
  /** Cabeçalho da coluna: o painel abre logo abaixo dele e o foco volta para ele ao fechar. */
  anchor: HTMLElement
  field: FilterField
  /** Condição que vale hoje para a coluna; o painel abre já com ela. */
  value: FilterCondition | undefined
  search?: LookupSearch
  /** Grava a condição ao Aplicar (`null` limpa). Em lista (choice/lookup) grava a cada mudança. */
  onChange: (condition: FilterCondition | null) => void
  onClose: () => void
}

const isList = (field: FilterField) => field.kind === 'choice' || field.kind === 'lookup'
const LIST_OPS = new Set(['in', 'not-in'])

/**
 * Opções marcáveis direto no painel, sem dropdown: busca em cima, caixas embaixo. Enter na busca marca a única opção
 * que sobrou. Choice filtra em memória; lookup busca no servidor a partir de 2 letras.
 */
function ListPicker({ field, condition, search, onChange }: { field: FilterField; condition: FilterCondition; search?: LookupSearch; onChange: (c: FilterCondition) => void }) {
  const [text, setText] = useState('')
  const selected = condition.values ?? []
  const lookup = useLookupOptions(field, selected, search)
  const all: SelectOption[] = field.kind === 'lookup' ? lookup.options : (field.options ?? []).map((o) => ({ value: o.value, label: o.label }))
  // Marcados ao abrir vão para o topo; a ordem fica fixa enquanto o painel está aberto, para a lista não pular ao clicar.
  const [pinned] = useState(() => new Set(selected.map((v) => v.value)))
  const found = field.kind === 'lookup' ? all : filterOptions(all, text)
  const visible = [...found.filter((o) => pinned.has(o.value)), ...found.filter((o) => !pinned.has(o.value))]
  const chosen = new Set(selected.map((v) => v.value))
  const toggle = (option: SelectOption) => {
    const values: FilterOption[] = chosen.has(option.value)
      ? selected.filter((v) => v.value !== option.value)
      : [...selected, { value: option.value, label: option.label }]
    onChange({ ...condition, values })
  }
  const empty = field.kind === 'lookup' && text.trim().length < 2 && !all.length ? 'Digite 2 letras para buscar' : 'Nada encontrado'
  return (
    <div className="bt-colfilter__picker">
      <Input
        size="compact"
        data-autofocus
        aria-label={`Buscar em ${field.label}`}
        placeholder="Buscar"
        value={text}
        onChange={(event) => { setText(event.target.value); if (field.kind === 'lookup') lookup.onSearchChange(event.target.value) }}
        onKeyDown={(event) => {
          if (event.key === 'Enter') { event.preventDefault(); event.stopPropagation(); if (visible.length === 1) { toggle(visible[0]); setText('') } }
        }}
      />
      {selected.length ? (
        <div className="bt-colfilter__count" role="status">
          <span>{selected.length === 1 ? '1 marcado' : `${selected.length} marcados`}</span>
          <Button variant="ghost" size="compact" onClick={() => onChange({ ...condition, values: [] })}>Desmarcar</Button>
        </div>
      ) : null}
      <div className="bt-colfilter__options" role="group" aria-label={`Opções de ${field.label}`} aria-busy={lookup.loading || undefined}>
        {visible.length ? visible.map((option) => (
          <Checkbox key={option.value} className="bt-colfilter__option" label={option.label} checked={chosen.has(option.value)} onChange={() => toggle(option)} />
        )) : <p className="bt-colfilter__empty">{lookup.loading ? 'Buscando…' : empty}</p>}
      </div>
    </div>
  )
}

/**
 * Filtro da coluna num painel ancorado ao título (§10.9.2), como o "Filtrar por" do model-driven. Texto, número e data:
 * operador, valor, Aplicar e Limpar; Esc e clique fora fecham sem aplicar. Lista (choice/lookup): as opções ficam
 * marcáveis no próprio painel e cada mudança já filtra; fechar mantém o filtro, Limpar desfaz.
 */
export function ColumnFilter({ anchor, field, value, search, onChange, onClose }: ColumnFilterProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  const live = isList(field)
  const [draft, setDraft] = useState<FilterCondition>(() => value ?? { ...newCondition(field), id: `rapido-${field.key}` })
  const problem = conditionProblem(draft, field)
  const opOptions: SelectOption[] = FILTER_OPS[field.kind].map((o) => ({ value: o.op, label: o.label }))

  useLayoutEffect(() => {
    const panel = panelRef.current
    if (!panel) return
    try { panel.showPopover?.() } catch { /* sem suporte: fixo com z-index alto */ }
    const place = () => {
      const r = anchor.getBoundingClientRect()
      const width = panel.offsetWidth
      panel.style.left = `${Math.max(8, Math.min(r.left, window.innerWidth - width - 8))}px`
      panel.style.top = `${r.bottom + 4}px`
    }
    place()
    const outside = (event: PointerEvent) => {
      const target = event.target as Node
      if (!panel.contains(target) && !anchor.contains(target)) onClose()
    }
    document.addEventListener('pointerdown', outside)
    window.addEventListener('scroll', place, true)
    window.addEventListener('resize', place)
    return () => {
      document.removeEventListener('pointerdown', outside)
      window.removeEventListener('scroll', place, true)
      window.removeEventListener('resize', place)
    }
  }, [anchor, onClose])

  // Foco só ao abrir: com o filtro ao vivo a tabela renderiza de novo a cada marcação e o foco não pode pular.
  useEffect(() => {
    const panel = panelRef.current
    ;(panel?.querySelector<HTMLElement>('[data-autofocus]') ?? panel?.querySelector<HTMLElement>('[role="combobox"], input, button'))?.focus()
  }, [])

  const close = () => { onClose(); anchor.focus() }
  const apply = () => { if (problem) return; onChange(draft); close() }
  const clear = () => {
    if (live) { setDraft({ ...newCondition(field), id: `rapido-${field.key}` }); onChange(null); return }
    onChange(null); close()
  }
  const change = (next: FilterCondition) => {
    setDraft(next)
    if (!live) return
    // Lista vazia em "é um de"/"não é nenhum de" = sem filtro; "vazio"/"preenchido" valem na hora.
    onChange(conditionProblem(next, field) ? null : next)
  }
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); close(); return }
    // Enter num campo de texto/número/data aplica; nas listas o Enter escolhe a opção.
    if (!live && event.key === 'Enter' && (event.target as HTMLElement).tagName === 'INPUT') { event.preventDefault(); apply() }
  }

  return (
    <div ref={panelRef} role="dialog" aria-label={`Filtro da coluna ${field.label}`} className={['bt-colfilter', live && 'bt-colfilter--list'].filter(Boolean).join(' ')} popover="manual" onKeyDown={onKeyDown}>
      <div className="bt-colfilter__title">Filtrar por {field.label}</div>
      {value && !live ? <p className="bt-colfilter__active" role="status">Filtro ativo: {describeCondition(value, [field])}</p> : null}
      <div className="bt-colfilter__controls">
        <Select
          aria-label="Operador"
          size="compact"
          searchable={false}
          clearable={false}
          options={opOptions}
          value={draft.op}
          onChange={(op) => {
            if (!op) return
            const keep = live && LIST_OPS.has(op) && LIST_OPS.has(draft.op)
            change({ ...draft, op: op as FilterCondition['op'], value: undefined, to: undefined, values: keep ? draft.values : undefined })
          }}
        />
        {live
          ? (LIST_OPS.has(draft.op) ? <ListPicker field={field} condition={draft} search={search} onChange={change} /> : null)
          : <FilterValueEditor field={field} condition={draft} search={search} invalid={Boolean(problem) && draft.op === value?.op} onChange={setDraft} />}
      </div>
      {problem && !live ? <p className="bt-colfilter__hint">{problem}</p> : null}
      <div className="bt-colfilter__actions">
        <Button variant="secondary" size="compact" disabled={!value} onClick={clear}>Limpar</Button>
        {live
          ? <Button size="compact" onClick={close}>Concluir</Button>
          : <Button size="compact" disabled={Boolean(problem)} onClick={apply}>Aplicar</Button>}
      </div>
    </div>
  )
}

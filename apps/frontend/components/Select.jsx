"use client";
import { forwardRef, useEffect, useId, useRef, useState } from 'react';

const plain = (text) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Caixa de escolha do site. `options` é uma lista de { value, label, note }; `note` só aparece na lista aberta. */
const Select = forwardRef(function Select(
  { id, labelId, options, value, onChange, onBlur, placeholder = 'Escolha uma opção', invalid = false, describedBy },
  ref
) {
  const listId = useId();
  const rootRef = useRef(null);
  const listRef = useRef(null);
  const typed = useRef({ text: '', time: 0 });
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const selected = options.findIndex((o) => o.value === value);

  const show = (index = Math.max(selected, 0)) => {
    setActive(index);
    setOpen(true);
  };
  const choose = (index) => {
    onChange(options[index].value);
    setOpen(false);
  };

  useEffect(() => {
    if (!open) return undefined;
    const close = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [open]);

  useEffect(() => {
    if (open) listRef.current?.children[active]?.scrollIntoView({ block: 'nearest' });
  }, [open, active]);

  const onKeyDown = (event) => {
    const { key } = event;
    const last = options.length - 1;
    if (key === 'Escape') {
      if (open) event.preventDefault();
      setOpen(false);
    } else if (key === 'ArrowDown' || key === 'ArrowUp') {
      event.preventDefault();
      if (!open) show();
      else setActive((i) => Math.min(last, Math.max(0, i + (key === 'ArrowDown' ? 1 : -1))));
    } else if (key === 'Home' || key === 'End') {
      event.preventDefault();
      show(key === 'Home' ? 0 : last);
    } else if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      if (open) choose(active);
      else show();
    } else if (key === 'Tab') {
      if (open) choose(active);
    } else if (key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const now = Date.now();
      typed.current = { text: (now - typed.current.time < 700 ? typed.current.text : '') + plain(key), time: now };
      const match = options.findIndex((o) => plain(o.label).startsWith(typed.current.text));
      if (match >= 0) show(match);
    }
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={ref}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-labelledby={`${labelId} ${id}`}
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        aria-invalid={invalid}
        aria-describedby={describedBy}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKeyDown}
        onBlur={() => {
          setOpen(false);
          onBlur?.();
        }}
        className={`field flex items-center justify-between gap-4 text-left ${open ? '!border-tinta' : ''}`}
      >
        <span className={`truncate ${selected < 0 ? 'text-tinta-suave' : 'font-medium'}`}>
          {selected < 0 ? placeholder : options[selected].label}
        </span>
        <svg
          viewBox="0 0 20 20"
          aria-hidden="true"
          className={`size-5 shrink-0 transition-transform duration-200 motion-reduce:transition-none ${open ? 'rotate-180' : ''}`}
        >
          <path d="M4.5 7.5 10 13l5.5-5.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      <ul
        ref={listRef}
        id={listId}
        role="listbox"
        aria-labelledby={labelId}
        hidden={!open}
        className="absolute inset-x-0 top-full z-30 mt-2 max-h-72 overflow-y-auto rounded-lg border border-cinza-linha bg-white p-1.5 shadow-[0_18px_40px_-12px_rgba(0,0,0,0.28)]"
      >
        {options.map((option, index) => {
          const isSelected = index === selected;
          return (
            <li
              key={option.value}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={isSelected}
              onPointerEnter={() => setActive(index)}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => choose(index)}
              className={`flex min-h-12 cursor-pointer items-center justify-between gap-4 rounded px-3.5 py-2.5 leading-snug ${
                index === active ? 'bg-laranja/15' : ''
              } ${isSelected ? 'font-semibold' : ''}`}
            >
              <span className="flex flex-1 flex-wrap items-baseline justify-between gap-x-3">
                {option.label}
                {option.note && <span className="tabular-nums text-tinta-suave">{option.note}</span>}
              </span>
              {isSelected && (
                <svg viewBox="0 0 20 20" aria-hidden="true" className="size-5 shrink-0 text-[#c4570a]">
                  <path d="m4 10.5 4 4 8-9" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
});

export default Select;

"use client";
import React from "react";

const SelectField = React.forwardRef(function SelectField(
  {
    id,
    name,
    value,
    onChange,
    onBlur,
    options,
    placeholder = "Selecione uma opção",
    labelId,
    describedBy,
    invalid = false,
    required = false,
    disabled = false,
  },
  ref,
) {
  const root = React.useRef(null);
  const trigger = React.useRef(null);
  const search = React.useRef("");
  const searchTimer = React.useRef(null);
  const [open, setOpen] = React.useState(false);
  const [active, setActive] = React.useState(0);
  const [above, setAbove] = React.useState(false);
  const selectedIndex = options.findIndex((option) => option.value === value);
  const selected = options[selectedIndex];
  const listId = `${id}-options`;
  React.useImperativeHandle(ref, () => trigger.current);
  React.useEffect(() => () => clearTimeout(searchTimer.current), []);
  React.useEffect(() => {
    if (!open) return;
    const closeOutside = (event) => {
      if (!root.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [open]);
  React.useEffect(() => {
    if (open)
      document
        .getElementById(`${id}-option-${active}`)
        ?.scrollIntoView({ block: "nearest" });
  }, [open, active, id]);
  const openAt = (index) => {
    if (disabled) return;
    const bounds = root.current?.getBoundingClientRect();
    const height = Math.min(300, options.length * 65 + 16);
    setAbove(
      Boolean(
        bounds &&
          window.innerHeight - bounds.bottom < height &&
          bounds.top > height,
      ),
    );
    setActive(index);
    setOpen(true);
  };
  const choose = (index) => {
    onChange(options[index].value);
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  };
  const onKeyDown = (event) => {
    if (event.key === "Tab") {
      setOpen(false);
      return;
    }
    if (event.key === "Escape" && open) {
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
      return;
    }
    if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
      event.preventDefault();
      if (event.key === "Home") openAt(0);
      else if (event.key === "End") openAt(options.length - 1);
      else if (!open)
        openAt(
          selectedIndex >= 0
            ? selectedIndex
            : event.key === "ArrowDown"
              ? 0
              : options.length - 1,
        );
      else
        setActive(
          (current) =>
            (current + (event.key === "ArrowDown" ? 1 : -1) + options.length) %
            options.length,
        );
      return;
    }
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (open) choose(active);
      else openAt(Math.max(0, selectedIndex));
      return;
    }
    if (
      event.key.length === 1 &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey
    ) {
      event.preventDefault();
      clearTimeout(searchTimer.current);
      search.current += event.key.toLocaleLowerCase();
      const match = options.findIndex((option) =>
        option.label.toLocaleLowerCase().startsWith(search.current),
      );
      if (match >= 0) openAt(match);
      searchTimer.current = setTimeout(() => {
        search.current = "";
      }, 600);
    }
  };
  return (
    <div ref={root} className="mf-select" data-side={above ? "above" : "below"}>
      {name && <input type="hidden" name={name} value={value} />}
      <button
        ref={trigger}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open ? `${id}-option-${active}` : undefined}
        aria-labelledby={`${labelId} ${id}-value`}
        aria-describedby={describedBy}
        aria-invalid={invalid}
        aria-required={required}
        disabled={disabled}
        className="mf-select-trigger"
        data-placeholder={!selected || undefined}
        onClick={() =>
          open ? setOpen(false) : openAt(Math.max(0, selectedIndex))
        }
        onKeyDown={onKeyDown}
        onBlur={onBlur}
      >
        <span id={`${id}-value`}>{selected?.label || placeholder}</span>
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      {open && (
        <div
          id={listId}
          role="listbox"
          aria-labelledby={labelId}
          className="mf-select-options"
        >
          {options.map((option, index) => (
            <div
              key={option.value}
              id={`${id}-option-${index}`}
              role="option"
              aria-selected={option.value === value}
              data-active={active === index || undefined}
              onPointerMove={() => setActive(index)}
              onPointerDown={(event) => event.preventDefault()}
              onClick={() => choose(index)}
              className="mf-select-option"
            >
              <span>
                <span className="mf-select-option-label">{option.label}</span>
                {option.description && <small>{option.description}</small>}
              </span>
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
                style={{
                  visibility: option.value === value ? "visible" : "hidden",
                }}
              >
                <path d="m5 12 4 4L19 6" />
              </svg>
            </div>
          ))}
        </div>
      )}
    </div>
  );
});

export default SelectField;

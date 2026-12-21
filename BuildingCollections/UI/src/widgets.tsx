import React, { useEffect, useRef, useState } from "react";
import { Scrollable } from "cs2/ui";
import styles from "./panel.module.scss";
import { CollectionDto } from "./bindings";

export const icon = (name: string) => `coui://buildingcollections/icons/${name}.svg`;

export const IconButton = (p: { name: string; title: string; className?: string; disabled?: boolean; onClick: () => void }) => (
    <button className={p.className ?? styles.iconBtn} title={p.title} disabled={p.disabled} onClick={p.onClick}>
        <img src={icon(p.name)} />
    </button>
);

let escapeOverride: (() => void) | null = null;
let lastEscape = 0;

export const onEscape = (close: () => void) => {
    const now = Date.now();
    if (now - lastEscape < 400) return;
    lastEscape = now;
    if (escapeOverride) escapeOverride();
    else close();
};

export const InlineInput = (p: { initial?: string; placeholder: string; onSubmit: (v: string) => void; onCancel: () => void }) => {
    const [value, setValue] = useState(p.initial ?? "");
    const ref = useRef<HTMLInputElement>(null);
    useEffect(() => {
        ref.current?.focus();
        escapeOverride = p.onCancel;
        return () => { if (escapeOverride === p.onCancel) escapeOverride = null; };
    }, [p.onCancel]);
    return (
        <input ref={ref} className={styles.inlineInput} value={value} placeholder={p.placeholder}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
                if (e.key === "Enter" || e.keyCode === 13) { if (value.trim()) p.onSubmit(value.trim()); }
                else if (e.key === "Escape" || e.keyCode === 27) onEscape(() => undefined);
            }} />
    );
};

export const OPS = ["=", "≠", ">", "<"];

export const MAX_LOT_SIZE = 6;

export const StepFilter = (p: {
    label: string; op: number; value: number; max?: number; onChange: (op: number, value: number) => void;
}) => {
    const max = p.max ?? 5;
    return (
        <div className={styles.filter}>
            <span className={styles.filterLabel}>{p.label}</span>
            <button className={p.value > 0 ? styles.stepOp : `${styles.stepOp} ${styles.stepOpHidden}`}
                title="Comparison (click to cycle = ≠ > <)" onClick={() => p.onChange((p.op + 1) % OPS.length, p.value)}>{OPS[p.op]}</button>
            <Stepper value={p.value === 0 ? "All" : `${p.value}`}
                onDown={() => p.onChange(p.op, Math.max(0, p.value - 1))}
                onUp={() => p.onChange(p.op, Math.min(max, p.value + 1))} />
        </div>
    );
};

const HEIGHTS = [5, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60, 80, 100, 150, 200];
export const TOP_HEIGHT = HEIGHTS[HEIGHTS.length - 1];
export const NO_MAX_HEIGHT = TOP_HEIGHT + 1;

const HEIGHT_STEPS = {
    min: [0, ...HEIGHTS],
    max: [0, ...HEIGHTS, NO_MAX_HEIGHT],
};

function heightLabel(value: number): string {
    if (value === 0) return "All";
    return value >= NO_MAX_HEIGHT ? `${TOP_HEIGHT}+ m` : `${value} m`;
}

export function heightRange(min: number, max: number, changed: "min" | "max") {
    if (min > 0 && max > 0 && min > max) return changed === "min" ? { min, max: min } : { min: max, max };
    return { min, max };
}

export const HeightFilter = (p: { label: string; bound: "min" | "max"; value: number; floor?: number; onChange: (value: number) => void }) => {
    const steps = HEIGHT_STEPS[p.bound];
    const at = steps.reduce((best, step, i) => step <= p.value ? i : best, 0);
    const up = p.value === 0 && p.floor ? p.floor : steps[Math.min(steps.length - 1, at + 1)];
    return (
        <div className={styles.filter}>
            <span className={styles.filterLabel}>{p.label}</span>
            <button className={`${styles.stepOp} ${styles.stepOpHidden}`} disabled />
            <Stepper value={heightLabel(p.value)}
                onDown={() => p.onChange(steps[p.value > steps[at] ? at : Math.max(0, at - 1)])}
                onUp={() => p.onChange(up)} />
        </div>
    );
};

export const Stepper = (p: { value: string; onDown: () => void; onUp: () => void }) => (
    <>
        <button className={styles.stepBtn} title="Decrease" onClick={p.onDown}><img src={icon("chevron-down")} /></button>
        <span className={styles.stepValue}>{p.value}</span>
        <button className={styles.stepBtn} title="Increase" onClick={p.onUp}><img src={icon("chevron-up")} /></button>
    </>
);

export const CheckRow = (p: { label: string; checked: boolean; title?: string; accent?: boolean; onChange: (v: boolean) => void }) => (
    <div className={styles.filter} title={p.title}>
        <span className={p.accent ? styles.filterLabelAnarchy : styles.filterLabel}>{p.label}</span>
        <button className={p.checked ? `${styles.check} ${styles.checkOn}` : styles.check} onClick={() => p.onChange(!p.checked)}>
            {p.checked && <img src={icon("check")} />}
        </button>
    </div>
);

export const CollectionPicker = (p: { items: CollectionDto[]; selected: string; onSelect: (n: string) => void; noneLabel?: string }) => {
    const [open, setOpen] = useState(false);
    const cur = p.items.find((c) => c.name === p.selected);
    return (
        <div className={styles.dd}>
            <button className={styles.ddToggle} onClick={() => setOpen(!open)}>
                <span className={styles.ddLabel}>{cur ? cur.name : p.noneLabel ?? "Choose a collection"}</span>
                {cur && <span className={styles.ddCount}>{`${cur.count}`}</span>}
                <img src={icon(open ? "chevron-up" : "dropdown")} />
            </button>
            {open && (
                <Scrollable className={styles.ddList} vertical trackVisibility="scrollable">
                    {p.noneLabel && (
                        <div className={!cur ? styles.itemOn : styles.item} onClick={() => { p.onSelect(""); setOpen(false); }}>
                            <span className={styles.itemName}>{p.noneLabel}</span>
                        </div>
                    )}
                    {p.items.length === 0 && <div className={styles.empty}>No collections yet.</div>}
                    {p.items.map((c) => (
                        <div key={c.name} className={c.name === p.selected ? styles.itemOn : styles.item}
                            onClick={() => { p.onSelect(c.name); setOpen(false); }}>
                            <span className={styles.itemName} title={c.name}>{c.name}</span><span className={styles.itemCount}>{`${c.count}`}</span>
                        </div>
                    ))}
                </Scrollable>
            )}
        </div>
    );
};

export const MixSlider = (p: { left: string; right: string; share: number; onChange: (share: number) => void }) => {
    const [drag, setDrag] = useState<number | null>(null);
    const track = useRef<HTMLDivElement>(null);
    const share = drag ?? p.share;
    const dragging = useRef(false);
    useEffect(() => { if (drag !== null && !dragging.current && p.share === drag) setDrag(null); }, [p.share, drag]);
    const at = (clientX: number) => {
        const r = track.current!.getBoundingClientRect();
        const v = Math.round((100 * (clientX - r.left)) / r.width / 5) * 5;
        return Math.max(5, Math.min(95, v));
    };
    const down = (e: React.MouseEvent) => {
        let v = at(e.clientX);
        dragging.current = true;
        setDrag(v);
        const move = (ev: MouseEvent) => { v = at(ev.clientX); setDrag(v); };
        const up = () => {
            window.removeEventListener("mousemove", move);
            window.removeEventListener("mouseup", up);
            dragging.current = false;
            if (v !== p.share) p.onChange(v);
            else setDrag(null);
        };
        window.addEventListener("mousemove", move);
        window.addEventListener("mouseup", up);
    };
    return (
        <div className={styles.mix}>
            <div className={styles.mixLabels}>
                <span className={styles.mixLeft}><span className={styles.mixPct}>{`${share}%`}</span>{p.left}</span>
                <span className={styles.mixRight}>{p.right}<span className={styles.mixPct}>{`${100 - share}%`}</span></span>
            </div>
            <div className={styles.mixTrack} ref={track} onMouseDown={down}>
                <div className={styles.mixFillLeft} style={{ width: `${share}%` }} />
                <div className={styles.mixFillRight} style={{ width: `${100 - share}%` }} />
                <div className={styles.mixThumb} style={{ left: `${share}%` }} />
            </div>
        </div>
    );
};

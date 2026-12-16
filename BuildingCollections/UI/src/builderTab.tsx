import React, { useEffect } from "react";
import { Scrollable } from "cs2/ui";
import styles from "./panel.module.scss";
import { actions, BuilderDto, BuildingDto, useBuilder, useBuilderMessage, useBuilderMessageError, useBuildings, useCollections, useMixBuildings, usePlan, useSelected } from "./bindings";
import { matches, matchesHeight } from "./collectionsTab";
import { CheckRow, CollectionPicker, HeightFilter, heightRange, icon, MixSlider, MAX_LOT_SIZE, StepFilter, Stepper } from "./widgets";

const TREE_SET_ICONS: Record<string, string> = {
    "YYTC-wild-deciduous-trees": "coui://uil/Standard/TreesDeciduous.svg",
    "YYTC-evergreen-trees": "coui://uil/Standard/TreesNeedle.svg",
    "YYTC-wild-bushes": "coui://uil/Standard/Bushes.svg",
};
const TREE_SET_NAMES: Record<string, string> = {
    "YYTC-wild-deciduous-trees": "Deciduous trees (Tree Controller)",
    "YYTC-evergreen-trees": "Evergreen trees (Tree Controller)",
    "YYTC-wild-bushes": "Wild bushes (Tree Controller)",
    "YYTC-custom-set-1": "Custom set 1 (Tree Controller)",
    "YYTC-custom-set-2": "Custom set 2 (Tree Controller)",
    "YYTC-custom-set-3": "Custom set 3 (Tree Controller)",
    "YYTC-custom-set-4": "Custom set 4 (Tree Controller)",
    "YYTC-custom-set-5": "Custom set 5 (Tree Controller)",
};
const AGES = [
    { bit: 1, name: "Child", icon: "Media/Tools/Vegetation Options/TreeChild.svg" },
    { bit: 2, name: "Teen", icon: "Media/Tools/Vegetation Options/TreeTeen.svg" },
    { bit: 4, name: "Adult", icon: "Media/Tools/Vegetation Options/TreeAdult.svg" },
    { bit: 8, name: "Elderly", icon: "Media/Tools/Vegetation Options/TreeElderly.svg" },
];

export const BuilderTab = () => {
    const b = useBuilder();
    const collections = useCollections();
    const selected = useSelected();
    const buildings = useBuildings();
    const plan = usePlan();
    const message = useBuilderMessage();
    const messageError = useBuilderMessageError();
    const set = (patch: Partial<BuilderDto>) => actions.setBuilder({ ...b, ...patch });

    useEffect(() => {
        actions.setToolActive(true);
        return () => actions.setToolActive(false);
    }, []);

    const mixBuildings = useMixBuildings();
    const passes = (x: BuildingDto) => x.w > 0 &&
        matches(b.widthOp, b.widthValue, x.w) && matches(b.depthOp, b.depthValue, x.d) && matches(b.levelOp, b.levelValue, x.level) && matchesHeight(b.minHeight, b.maxHeight, x.h);
    const mix = b.mix && b.mix !== selected && collections.some((c) => c.name === b.mix) ? b.mix : "";
    const candidates = buildings.filter(passes);
    const firstIds = new Set(candidates.map((x) => x.id.toLowerCase()));
    const mixCandidates = mix ? mixBuildings.filter((x) => passes(x) && !firstIds.has(x.id.toLowerCase())) : [];
    const missingMods = [
        !plan.ptgAvailable && "Plop the Growables (without it the game condemns the buildings placed here)",
        !plan.anarchyInstalled && "Anarchy (needed for overlap)",
    ].filter((m): m is string => !!m);
    const canGenerate = plan.areaSelected && !!selected && candidates.length + mixCandidates.length > 0;
    const collectionProblem = !selected ? null
        : buildings.length + (mix ? mixBuildings.length : 0) === 0 ? (mix ? "Both collections are empty." : "The collection is empty.")
        : candidates.length + mixCandidates.length === 0 ? "No building in the collection passes the filters."
        : null;
    const unusedCollection = !mix || collectionProblem ? "" : candidates.length === 0 ? selected : mixCandidates.length === 0 ? mix : "";
    const unusedEmpty = unusedCollection === selected ? buildings.length === 0 : mixBuildings.length === 0;
    const mixProblem = !unusedCollection ? null
        : unusedEmpty ? `"${unusedCollection}" is empty: the preview uses only "${unusedCollection === mix ? selected : mix}".`
        : `No building of "${unusedCollection}" passes the filters: the preview uses only "${unusedCollection === mix ? selected : mix}".`;
    const previewWhy = canGenerate ? undefined : !selected ? "Choose a collection." : collectionProblem ?? "Select an area in the world.";
    const line = collectionProblem ?? message;
    const selectFirst = (n: string) => {
        if (mix && n === mix) set({ mix: selected, mixShare: 100 - b.mixShare });
        actions.select(n);
    };
    const density = Math.max(10, Math.min(100, Math.round(b.density / 10) * 10));
    const overlapOn = (b.overlapMeters ?? 2) > 0;

    return (
        <>
            <Scrollable className={styles.builderScroll} vertical trackVisibility="scrollable">
            <div className={styles.secCol}>
                <div className={styles.row}>
                    <span className={styles.lbl} style={{ flex: 1 }}>Collection</span>
                    <div className={styles.mixPick}>
                        {mix && <span className={styles.mixDotA} />}
                        <CollectionPicker items={collections} selected={selected} onSelect={selectFirst} />
                        {mix && <span className={styles.mixRemoveSpacer} />}
                    </div>
                </div>
                {mix ? (
                    <>
                        <div className={styles.row}>
                            <span className={styles.lbl} style={{ flex: 1 }}>Mixed with</span>
                            <div className={styles.mixPick}>
                                <span className={styles.mixDotB} />
                                <CollectionPicker items={collections.filter((c) => c.name !== selected)} selected={mix}
                                    onSelect={(n) => set({ mix: n })} />
                                <button className={styles.mixRemove} title="Stop mixing: use only the first collection" onClick={() => set({ mix: "" })}>
                                    <img src={icon("close")} />
                                </button>
                            </div>
                        </div>
                        <MixSlider left={selected} right={mix} share={b.mixShare} onChange={(v) => set({ mixShare: v })} />
                    </>
                ) : (
                    selected && collections.length >= 2 && (
                        <button className={styles.addMix} title="Fill the area with buildings from two collections, in the proportion you choose."
                            onClick={() => set({ mix: collections.find((c) => c.name !== selected)!.name, mixShare: 50 })}>
                            <img src={icon("plus")} />Add another collection
                        </button>
                    )
                )}
            </div>

            <div className={styles.secCol}>
                <span className={styles.lbl}>Area</span>
                <div className={styles.modes}>
                    <button className={b.mode === "block" ? styles.modeOn : styles.mode} onClick={() => set({ mode: "block" })}>
                        <img src={icon("block")} />Block
                    </button>
                    <button className={b.mode === "polygon" ? styles.modeOn : styles.mode} onClick={() => set({ mode: "polygon" })}>
                        <img src={icon("polygon")} />Polygon
                    </button>
                </div>
                <span className={styles.hint}>
                    {b.mode === "block"
                        ? "Click inside a block enclosed by roads: everything inside is selected. Right-click clears."
                        : "Click to place corners (they snap to the sidewalk), click the first one to close. Right-click undoes the last corner. Drag a corner to move it, drag the dot in the middle of a side to add one, right-click a corner to remove it."}
                </span>
            </div>

            <div className={styles.builderFilters}>
                <div className={styles.filterBox}>
                    <StepFilter label="Lot Width" max={MAX_LOT_SIZE} op={b.widthOp} value={b.widthValue} onChange={(o, v) => set({ widthOp: o, widthValue: v })} />
                    <StepFilter label="Lot Depth" max={MAX_LOT_SIZE} op={b.depthOp} value={b.depthValue} onChange={(o, v) => set({ depthOp: o, depthValue: v })} />
                    <StepFilter label="Building Level" op={b.levelOp} value={b.levelValue} onChange={(o, v) => set({ levelOp: o, levelValue: v })} />
                    <HeightFilter label="Min Height" bound="min" value={b.minHeight} onChange={(v) => { const r = heightRange(v, b.maxHeight, "min"); set({ minHeight: r.min, maxHeight: r.max }); }} />
                    <HeightFilter label="Max Height" bound="max" floor={b.minHeight} value={b.maxHeight} onChange={(v) => { const r = heightRange(b.minHeight, v, "max"); set({ minHeight: r.min, maxHeight: r.max }); }} />
                    <div className={styles.filter}>
                        <span className={styles.filterLabel}>Density</span>
                        <Stepper value={`${density}%`}
                            onDown={() => set({ density: Math.max(10, density - 10) })}
                            onUp={() => set({ density: Math.min(100, density + 10) })} />
                    </div>
                    {plan.anarchyAvailable && (
                        <CheckRow accent label={`Overlap${overlapOn && !plan.anarchy ? " (Anarchy off: not applied)" : ""}`} checked={overlapOn}
                            onChange={(v) => set({ overlapMeters: v ? 2 : 0 })}
                            title="Street lengths are rarely a multiple of 8 m. When checked, buildings may overlap up to 2 m at each joint, only as much as needed, to close the leftover at street ends, along curves and at open corners. Unchecked: no overlap, small gaps stay. Existing buildings are never removed. Needs Anarchy: the builder turns it on while this tab is open and overlap is checked, and turns it back off when you leave. Press Reshuffle to apply." />
                    )}
                </div>
            </div>

            <div className={styles.builderFilters}>
                <div className={styles.filterBox}>
                    <CheckRow label="Trees in leftover space" checked={b.trees} onChange={(v) => set({ trees: v })}
                        title="Base-game trees fill the leftover space (courtyards, gaps), away from sidewalks and buildings." />
                    {b.trees && plan.treeSets.length > 0 && (
                        <>
                            <div className={styles.filter} title="Tree Controller set the trees are picked from (All: every base-game tree).">
                                <span className={styles.filterLabel}>Set</span>
                                <button className={b.treeSet === "" ? styles.chipOn : styles.chip} title="All base-game trees" onClick={() => set({ treeSet: "" })}>
                                    <img src="coui://uil/Standard/StarAll.svg" />
                                </button>
                                {plan.treeSets.filter((id) => TREE_SET_ICONS[id]).map((id) => (
                                    <button key={id} className={b.treeSet === id ? styles.chipOn : styles.chip} title={TREE_SET_NAMES[id] ?? id} onClick={() => set({ treeSet: id })}>
                                        <img src={TREE_SET_ICONS[id]} />
                                    </button>
                                ))}
                            </div>
                            {plan.treeSets.some((id) => !TREE_SET_ICONS[id]) && (
                                <div className={styles.filter} title="Your custom Tree Controller sets.">
                                    <span className={styles.filterLabel} />
                                    {plan.treeSets.filter((id) => !TREE_SET_ICONS[id]).map((id) => (
                                        <button key={id} className={b.treeSet === id ? styles.chipOn : styles.chip} title={TREE_SET_NAMES[id] ?? id} onClick={() => set({ treeSet: id })}>
                                            {id.slice(-1)}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </>
                    )}
                    {b.trees && (
                        <div className={styles.filter} title="Tree ages to plant (at least one).">
                            <span className={styles.filterLabel}>Age</span>
                            {AGES.map((a) => (
                                <button key={a.bit} className={(b.treeAges & a.bit) !== 0 ? styles.chipOn : styles.chip} title={a.name}
                                    onClick={() => { const v = b.treeAges ^ a.bit; if (v !== 0) set({ treeAges: v }); }}>
                                    <img src={a.icon} />
                                </button>
                            ))}
                        </div>
                    )}
                    {b.trees && (
                        <div className={styles.filter}>
                            <span className={styles.filterLabel}>Tree density</span>
                            <Stepper value={`${b.decorDensity}%`}
                                onDown={() => set({ decorDensity: Math.max(10, b.decorDensity - 10) })}
                                onUp={() => set({ decorDensity: Math.min(100, b.decorDensity + 10) })} />
                        </div>
                    )}
                </div>
            </div>

            {missingMods.length > 0 && <div className={styles.builderMsgWarn}>{`Required mods missing: ${missingMods.join("; ")}.`}</div>}

            <div className={styles.summary}>
                {!selected ? (
                    <span className={styles.summaryEmpty}>Choose a collection.</span>
                ) : (
                    <>
                        <div className={styles.summaryCol}>
                            {plan.areaSelected && plan.previewing && plan.front > 0 ? (
                                <>
                                    <span className={styles.bigAccent}>{`${plan.filled}`}<span className={styles.bigOf}>{` / ${plan.front}`}</span></span>
                                    <span className={styles.small}>{`street cells filled · ${Math.round(100 * plan.filled / plan.front)}%`}</span>
                                </>
                            ) : plan.areaSelected ? (
                                <>
                                    <span className={styles.bigAccent}>{`${plan.lots}`}</span>
                                    <span className={styles.small}>{plan.blocks > 0 ? `street cells · ${plan.blocks} blocks` : "street cells"}</span>
                                </>
                            ) : (
                                <span className={styles.summaryEmpty}>Select an area in the world.</span>
                            )}
                        </div>
                        <div className={styles.summaryCol}>
                            <span className={styles.big}>{`${candidates.length + mixCandidates.length}`}<span className={styles.bigOf}>{` / ${buildings.length + (mix ? mixBuildings.length : 0)}`}</span></span>
                            <span className={styles.small}>{mix ? `buildings match · ${candidates.length} + ${mixCandidates.length}` : "buildings match"}</span>
                        </div>
                    </>
                )}
            </div>

            {mixProblem && <div className={styles.builderMsgWarn}>{mixProblem}</div>}

            {line && (collectionProblem ? <div className={styles.builderMsgWarn}>{line}</div>
                : messageError ? <div key={messageError} className={styles.builderMsgError}>{line}</div>
                : <div className={styles.builderMsg}>{line}</div>)}

            </Scrollable>

            <div className={styles.actions}>
                <button className={styles.btnClear} title="Clear selection (right-click)" disabled={!plan.areaSelected} onClick={() => actions.clearSelection()}>
                    <img src={icon("clear")} />
                </button>
                <button className={styles.btn} disabled={!canGenerate} title={previewWhy} onClick={() => actions.generatePreview()}>
                    <img src={icon("shuffle")} />{plan.previewing ? "Reshuffle" : "Preview"}
                </button>
                <button className={plan.previewing ? styles.btnPrimary : styles.btn} disabled={!plan.previewing} onClick={() => actions.build()}>
                    <img src={icon("build")} />Build
                </button>
            </div>
        </>
    );
};

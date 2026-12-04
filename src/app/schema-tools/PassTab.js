import { useBreakpoint } from "@eldritchtools/shared-components";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ReactTimeAgo from "react-time-ago";

import { constructAchievementsData, handleMigration } from "./migration";
import { useData } from "../components/DataProvider";
import NumberInput from "../components/objects/NumberInput";
import { LoadingContentPageTemplate } from "../components/pageTemplates/ContentPageTemplate";
import { useAuth } from "../database/authProvider";
import { getLocalStore } from "../database/localDB";
import { getSchemaAchievementsProgress, updateSchemaAchievementsProgress } from "../database/schema_achievements";
import { uiColors } from "../lib/colors";
import { triggerToolUsedGAEvent } from "../lib/gaEvents";
import useLocalState from "../lib/useLocalState";
import styles from "../styles/achievements.module.css";

function Achievement({ achievement, tracking, setAchievementTracking, isSmall }) {
    const [isOpen, setIsOpen] = useState(false);
    const checkboxRef = useRef(null);

    const isChecked = Array.isArray(achievement.points) ? tracking[achievement.id] > achievement.points.length - 1 : tracking[achievement.id] > 0;
    const isPartial = Array.isArray(achievement.points) ? tracking[achievement.id] > 0 && tracking[achievement.id] <= achievement.points.length - 1 : false;

    useEffect(() => {
        if (checkboxRef.current) {
            checkboxRef.current.indeterminate = isPartial;
        }
    }, [isPartial]);

    let subAchievements = null;
    let achievementText = achievement.text;

    if (achievementText.includes("{0}")) {
        achievementText = achievementText.replace("{0}", achievement.values[0] + "~" + achievement.values[achievement.values.length - 1])

        subAchievements = [];
        for (let i = 0; i < achievement.points.length; i++) {
            let text = achievement.text.replace("{0}", achievement.values[i]);
            subAchievements.push(<div key={subAchievements.length} className={styles.subitem}>
                <div style={{ display: "flex", gap: "0.2rem", alignItems: "center", filter: isPartial && tracking[achievement.id] > i ? "brightness(0.5)" : null }}>
                    <label className={styles.checkboxContainer}>
                        <input type="checkbox" onChange={() => {
                            if (tracking[achievement.id] > i) setAchievementTracking(i);
                            else setAchievementTracking(i + 1);
                        }} checked={tracking[achievement.id] > i} />
                        <span className={styles.checkmark} />
                    </label>
                    <span className={styles.points}>+{achievement.points[i]}</span>
                    <span className={styles.itemLabel}>{text}</span>
                </div>
            </div>);
        }
    } else {
        subAchievements = [<div key={0} className={styles.subitem}>
            <div style={{ display: "flex", gap: "0.2rem", alignItems: "center" }}>
                <label className={styles.checkboxContainer}>
                    <input type="checkbox" onChange={() => {
                        if (tracking[achievement.id] > 0) setAchievementTracking(0);
                        else setAchievementTracking(1);
                    }} checked={tracking[achievement.id] > 0} />
                    <span className={styles.checkmark} />
                </label>
                <span className={styles.points}>+{achievement.points[0]}</span>
                <span className={styles.itemLabel}>{achievement.text}</span>
            </div>
        </div>]
    }

    const points = Array.isArray(achievement.points) ? achievement.points.reduce((acc, x) => acc + x, 0) : achievement.points;
    const len = Array.isArray(achievement.points) ? achievement.points.length : 1;

    return <details className={styles.details} onToggle={e => setIsOpen(e.target.open)} style={isChecked ? { filter: "brightness(0.5)" } : {}}>
        <summary className={styles.summary}>
            <div style={{ display: "flex", gap: "0.1rem", width: "85%", alignItems: "center" }}>
                <label className={styles.checkboxContainer}>
                    <input ref={checkboxRef} type="checkbox" onChange={() => {
                        if (isChecked) setAchievementTracking(0);
                        else setAchievementTracking(len);
                    }} checked={isChecked} />
                    <span className={`${styles.checkmark} ${isPartial ? styles.partial : isChecked ? styles.checked : ""}`} />
                </label>
                <span className={styles.points}>+{points}</span>
                <span className={styles.itemLabel}>{achievementText}</span>
            </div>
            <div style={{ display: "flex", gap: "0.5rem", width: "15%", justifyContent: "end", alignItems: "center" }}>
                <span className={styles.arrow}>▼</span>
            </div>
        </summary>
        <div style={{ padding: "0.5rem 1.5rem 0.1rem 1.5rem", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            {subAchievements ? <div>{subAchievements}</div> : null}
        </div>
    </details>
}

function AchievementTab({ achievements, sortClearedToBottom, tracking, setAchievementTracking, isSmall }) {
    const { isDesktop } = useBreakpoint();

    const style = {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        width: isDesktop ? "90%" : "100%",
        paddingBottom: "2.5rem"
    };

    const components = useMemo(() => {
        return achievements.map((ach, i) => [
            (tracking[ach.id] ?? 0) === (Array.isArray(ach.points) ? ach.points.length : 1),
            i,
            <Achievement
                key={ach.id}
                achievement={ach}
                tracking={tracking}
                setAchievementTracking={(value) => setAchievementTracking(ach.id, value)}
                isSmall={isSmall}
            />
        ])
    }, [achievements, setAchievementTracking, isSmall, tracking]);

    const sorted = useMemo(() => {
        if (sortClearedToBottom)
            return components
                .sort((a, b) => a[0] === b[0] ? a[1] - b[1] : a[0] - b[0])
                .map(x => x[2])
        else
            return components
                .sort((a, b) => a[1] - b[1])
                .map(x => x[2])
    }, [components, sortClearedToBottom])

    return <div style={style}>
        <div style={{ display: "flex", flexDirection: "column", width: "100%", flexShrink: 0 }}>
            {sorted}
        </div>
    </div>
}

function RewardsTab({ totalPoints, columns = 2 }) {
    const currentLevel = Math.floor(totalPoints / 100);
    const [rewards, rewardsLoading] = useData("schema_rewards");
    if (rewardsLoading) return null;

    const [rewardsDone, rewardsTodo, levelComponents] = Object.entries(rewards).reduce((acc, [level, reward]) => {
        if (parseInt(level) <= currentLevel) {
            if (reward.item in acc[0]) acc[0][reward.item] += reward.count;
            else acc[0][reward.item] = reward.count;

            acc[2].push(<div key={acc[2].length} style={{ display: "grid", gridTemplateColumns: "1fr 4fr", textAlign: "center" }}>
                <span style={{ textDecoration: "line-through", padding: "0.1rem", border: "1px var(--secondary-border-color) solid" }}>{level}</span>
                <span style={{ textDecoration: "line-through", padding: "0.1rem", border: "1px var(--secondary-border-color) solid" }}>{reward.count}x {reward.item}</span>
            </div>);
        } else {
            if (reward.item in acc[1]) acc[1][reward.item] += reward.count;
            else acc[1][reward.item] = reward.count;

            acc[2].push(<div key={acc[2].length} style={{ display: "grid", gridTemplateColumns: "1fr 4fr", textAlign: "center" }}>
                <span style={{ padding: "0.1rem", border: "1px var(--secondary-border-color) solid" }}>{level}</span>
                <span style={{ padding: "0.1rem", border: "1px var(--secondary-border-color) solid" }}>{reward.count}x {reward.item}</span>
            </div>);
        }

        return acc;
    }, [{}, {}, []]);


    const colLengths = Array.from({ length: columns }, (_, i) => Math.floor(levelComponents.length / columns) + (i < levelComponents.length % columns ? 1 : 0));
    const colStarts = colLengths.reduce((acc, length) => { acc.push(acc[acc.length - 1] + length); return acc; }, [0]);

    const reorderedComponents = [];
    for (let i = 0; i < colLengths[0]; i++) {
        for (let j = 0; j < columns; j++) {
            if (i >= colLengths[j]) break;
            const num = colStarts[j] + i;
            if (num >= levelComponents.length) break;
            reorderedComponents.push(levelComponents[num]);
        }
    }

    const headers = [];
    for (let i = 0; i < columns; i++) {
        headers.push(<div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 4fr", textAlign: "center" }}>
            <span style={{ fontWeight: "bold", padding: "0.1rem", border: "1px var(--secondary-border-color) solid" }}>Level</span>
            <span style={{ fontWeight: "bold", padding: "0.1rem", border: "1px var(--secondary-border-color) solid" }}>Reward</span>
        </div>);
    }

    return <div style={{ display: "flex", flexDirection: "column", gap: "0.5em" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.1rem" }}>
            <div style={{ paddingLeft: "1rem" }}>
                <div style={{ fontWeight: "bold" }}>Rewards Obtained:</div>
                <div style={{ display: "flex", flexDirection: "column" }}>
                    {Object.entries(rewardsDone).map(([item, count], i) => <span key={i}>{count}x {item}</span>)}
                </div>
            </div>
            <div style={{ paddingLeft: "1rem" }}>
                <div style={{ fontWeight: "bold" }}>Rewards To Get:</div>
                <div style={{ display: "flex", flexDirection: "column" }}>
                    {Object.entries(rewardsTodo).map(([item, count], i) => <span key={i}>{count}x {item}</span>)}
                </div>
            </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
            {headers}
            {reorderedComponents}
        </div>
    </div>;
}

export default function PassTab() {
    const { user } = useAuth();
    const [achievementsPre, achievementsLoading] = useData("schema_achievements");
    const [sortClearedToBottom, setSortClearedToBottom] = useLocalState("achievementsSortToBottom", false);
    const [activeTab, setActiveTab] = useLocalState("schemaAchievementsTab", null);
    const [tracking, setTracking] = useState(null);
    const [points, setPoints] = useState(null);
    const [additionalPoints, setAdditionalPoints] = useState(null);
    const [dataLoading, setDataLoading] = useState(true);
    const [loaded, setLoaded] = useState(false);
    const [changed, setChanged] = useState(false);

    const [lastSaved, setLastSaved] = useState(null);
    const [saveStatus, setSaveStatus] = useState("idle");
    const saveTimeout = useRef(null);
    const [firstSave, setFirstSave] = useState(true);
    const { isDesktop } = useBreakpoint();

    const [achievements, achievementsMapped] = useMemo(() => {
        if (achievementsLoading) return [{}, {}];
        const { "__Season__": s, ...rest } = achievementsPre;
        const mapped = {};
        Object.values(rest).forEach(list => list.forEach(ach => mapped[ach.id] = ach))
        return [rest, mapped];
    },
        [achievementsPre, achievementsLoading]
    );

    const [sectionCompletion, totalCompletion] = useMemo(() => {
        if (!tracking) return [{ num: 0, clear: 0 }, { num: 0, clear: 0 }];
        let sectionClear = 0;
        let sectionNum = 0;
        let totalClear = 0;
        let totalNum = 0;

        Object.entries(achievements).forEach(([section, list]) => {
            list.forEach(achievement => {
                const count = Array.isArray(achievement.points) ? achievement.points.length : 1;
                const clearCount = tracking[achievement.id] ?? 0;

                if (section === activeTab) {
                    sectionNum += count;
                    sectionClear += clearCount;
                }
                totalNum += count;
                totalClear += clearCount;
            })
        })

        return [{ num: sectionNum, clear: sectionClear }, { num: totalNum, clear: totalClear }]
    }, [achievements, tracking, activeTab]);

    useEffect(() => {
        if (achievementsLoading || Object.keys(achievementsMapped).length === 0 || loaded) return;

        const handleAchievements = data => {
            const state = handleMigration(data, achievementsPre);
            setTracking(state.tracking);
            let pts = 0;
            Object.entries(state.tracking).forEach(([id, tier]) => {
                if (tier === 0) return;
                const achievement = achievementsMapped[id];
                if (Array.isArray(achievement.points)) {
                    for (let i = 0; i < tier; i++) pts += achievement.points[i];
                } else {
                    pts += achievement.points
                }
            })
            setPoints(pts);
            setAdditionalPoints(state.additionalPoints);
            setDataLoading(false);
        }

        const loadData = async () => {
            if (user) {
                const saved = await getSchemaAchievementsProgress(user, String(achievementsPre["__Season__"]));
                if (saved) {
                    handleAchievements({
                        season: saved.season_key,
                        tracking: saved.progress,
                        additionalPoints: saved.additional_points
                    });
                } else {
                    handleAchievements(null);
                }
            } else {
                const saved = await getLocalStore("schemaAchievements").get(String(achievementsPre["__Season__"]));
                if (saved) {
                    handleAchievements(saved);
                } else {
                    handleAchievements(null);
                }
            }
        }
        loadData();
        setLoaded(true);
    }, [achievementsLoading, achievementsPre, achievementsMapped, loaded, user]);

    const setAchievementTracking = useCallback((id, value) => {
        let totalPoints = points;
        const achievement = achievementsMapped[id];
        if (Array.isArray(achievement.points)) {
            let v = tracking[id] ?? 0;
            let diff = 0;
            while (v < value) diff += achievement.points[v++];
            while (v > value) diff -= achievement.points[--v];

            totalPoints += diff;
        } else {
            if (value === 1) totalPoints += achievement.points;
            else totalPoints -= achievement.points;
        }

        setPoints(totalPoints);

        if (value === 0) {
            setTracking(p => {
                const { [id]: x, ...rest } = p;
                return rest;
            });
        } else {
            setTracking(p => ({ ...p, [id]: value }));
        }

        setChanged(true);
    }, [achievementsMapped, points, tracking]);

    useEffect(() => {
        if (dataLoading || isNaN(additionalPoints) || !changed) return;

        const saveData = async () => {
            const data = constructAchievementsData(tracking, additionalPoints, achievementsPre);

            if (user) {
                await updateSchemaAchievementsProgress(user, String(achievementsPre["__Season__"]), data);
            } else {
                await getLocalStore("schemaAchievements").save({ ...data, id: String(achievementsPre["__Season__"]) });
            }
            if (firstSave) {
                setFirstSave(false);
                triggerToolUsedGAEvent("Schema Achievement Tracker");
            }
        };

        clearTimeout(saveTimeout.current);

        saveTimeout.current = setTimeout(async () => {
            setSaveStatus("saving");
            try {
                await saveData();
                setSaveStatus("saved");
                setLastSaved(new Date());
                setChanged(false);
            } catch (err) {
                setSaveStatus("error");
                setChanged(false);
            }
        }, 3000);

        return () => clearTimeout(saveTimeout.current);
    }, [tracking, points, additionalPoints, achievementsPre, dataLoading, changed, user, firstSave]);

    const xp = useMemo(() => {
        if (!additionalPoints || isNaN(additionalPoints)) return points;
        return Math.min(points + additionalPoints, 10000);
    }, [points, additionalPoints]);

    const toggleSortClearedToBottom = () => {
        setSortClearedToBottom(p => !p);
    }

    const handleAdditionalPoints = v => {
        setAdditionalPoints(v);
        setChanged(true);
    }

    const saveString = useMemo(() => {
        if (saveStatus === "idle") return null;
        if (saveStatus === "saving") return "Saving changes";
        if (saveStatus === "saved") return <div>Last Saved: <ReactTimeAgo date={lastSaved} locale="en-US" timeStyle="mini" /> ago</div>;
        if (saveStatus === "error") return "Unable to save changes";
        return null;
    }, [saveStatus, lastSaved]);

    if (achievementsLoading) return <LoadingContentPageTemplate />

    return <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.5rem", width: "100%" }}>
        <div style={{ display: "flex", flexDirection: "row", flexWrap: "wrap", gap: "0.5rem", alignItems: "center", justifyContent: "center" }}>
            <div style={{ display: "flex", flexDirection: "row", gap: "0.5rem", alignItems: "center" }}>
                <div>Level: {Math.floor(xp / 100)}</div>
                <div style={{ width: "5rem", height: "20px", backgroundColor: "var(--bg-hover)", borderRadius: "5px", overflow: "hidden", position: "relative" }}>
                    <div style={{ width: `${xp % 100}%`, height: "100%", backgroundColor: uiColors.green, transition: "width 0.3s ease" }} />
                    <span style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", fontWeight: "bold", textShadow: "0 0 8px #000" }}> {xp % 100}/100 </span>
                </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.2rem" }}>
                Additional XP:
                <NumberInput
                    value={additionalPoints ?? 0}
                    onChange={handleAdditionalPoints}
                    min={0}
                    style={{ textAlign: "center", width: "6ch" }}
                />
            </div>
            <div>
                {saveString}
            </div>
        </div>
        <div style={{ display: "flex", flexDirection: "row", flexWrap: "wrap", gap: "0.5rem", alignItems: "center", justifyContent: "center" }}>
            <button className={`toggle-button ${sortClearedToBottom ? 'active' : ''}`} onClick={toggleSortClearedToBottom}>Sort Cleared to Bottom</button>
        </div>

        {achievementsLoading || dataLoading ?
            <LoadingContentPageTemplate /> :
            <>
                <div style={{ overflowX: "auto", maxWidth: "100%" }}>
                    <h2 style={{ display: "flex", margin: "0 0 10px", padding: 0, gap: "1rem", alignItems: "center", justifyContent: "center", width: "max-content" }}>
                        {Object.entries(achievements).map(([category]) =>
                            <div
                                key={category}
                                className={`tab-header ${activeTab === category ? "active" : ""}`}
                                style={{ fontSize: "1rem" }}
                                onClick={() => setActiveTab(category)}
                            >
                                {category}
                            </div>
                        )}
                        <div
                            key={"rewards"}
                            className={`tab-header ${activeTab === "rewards" ? "active" : ""}`}
                            style={{ fontSize: "1rem" }}
                            onClick={() => setActiveTab("rewards")}
                        >
                            Rewards
                        </div>
                    </h2>
                </div>

                {activeTab !== "rewards" &&
                    <div style={{ display: "flex", gap: "1rem" }}>
                        {sectionCompletion.num > 0 && <span>
                            {activeTab}: {sectionCompletion.clear}/{sectionCompletion.num} ({(100 * sectionCompletion.clear / sectionCompletion.num).toFixed(2)}%)
                        </span>}
                        <span>
                            Total: {totalCompletion.clear}/{totalCompletion.num} ({(100 * totalCompletion.clear / totalCompletion.num).toFixed(2)}%)
                        </span>
                    </div>
                }

                {
                    activeTab === "rewards" ?
                        <RewardsTab totalPoints={xp} /> :
                        activeTab in achievements ?
                            <AchievementTab
                                achievements={achievements[activeTab]}
                                sortClearedToBottom={sortClearedToBottom}
                                tracking={tracking}
                                setAchievementTracking={setAchievementTracking}
                                isSmall={!isDesktop}
                            /> :
                            <span>Select a category above to get started.</span>
                }
            </>
        }
    </div>
}
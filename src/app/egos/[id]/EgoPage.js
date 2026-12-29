"use client";

import { ArrowsPointingOutIcon } from "@heroicons/react/24/solid";
import React, { useEffect, useMemo, useState } from "react";

import styles from "./EgoPage.module.css";
import { SkillsTab } from "./EgoPageComponents";

import TeamBuild from "@/app/components/contentCards/TeamBuild";
import { useData, useDataProvider } from "@/app/components/DataProvider";
import EgoIcon from "@/app/components/icons/EgoIcon";
import EgoImage from "@/app/components/icons/EgoImage";
import IdentityIcon from "@/app/components/icons/IdentityIcon";
import KeywordIcon from "@/app/components/icons/KeywordIcon";
import RarityIcon from "@/app/components/icons/RarityIcon";
import SinnerIcon from "@/app/components/icons/SinnerIcon";
import MarkdownEditorWrapper from "@/app/components/markdown/MarkdownEditorWrapper";
import { useModal } from "@/app/components/modals/ModalProvider";
import NoPrefetchLink from "@/app/components/NoPrefetchLink";
import { HorizontalDivider } from "@/app/components/objects/Dividers";
import DragContainer from "@/app/components/objects/DragContainer";
import DropdownButton from "@/app/components/objects/DropdownButton";
import RatingComponent from "@/app/components/ratings/RatingComponent";
import ReviewsComponent from "@/app/components/ratings/ReviewsComponent";
import UptieSelector from "@/app/components/selectors/UptieSelector";
import { getGeneralTooltipProps } from "@/app/components/tooltips/GeneralTooltip";
import TooltipTemplate from "@/app/components/tooltips/TooltipTemplate";
import { useAuth } from "@/app/database/authProvider";
import { searchBuilds } from "@/app/database/builds";
import { getItemAggregates, getUserReview } from "@/app/database/reviews";
import { ColoredResistance } from "@/app/lib/colors";
import { affinities, getSeasonString, sinnerIdMapping } from "@/app/lib/constants";
import { compileSkillData } from "@/app/lib/skill";
import useLocalState from "@/app/lib/useLocalState";

function HeaderComponent({ egoData }) {
    const [offsets, offsetsLoading] = useData("ego_header_offsets");
    const { openImageModal } = useModal();

    const offset = offsetsLoading ? null : (offsets?.[egoData.id] ?? null)

    return <div className={styles.header}>
        <EgoImage
            className={styles.headerImage} ego={egoData}
            style={{ "--position": offset }}
        />

        <div className={styles.headerOverlay}>
            <div className={styles.headerButtons}>
                <button
                    onClick={() => openImageModal({ type: "ego", data: egoData })}
                    style={{ display: "flex", alignItems: "center", padding: "5px" }}
                >
                    <ArrowsPointingOutIcon style={{ width: "1.25rem", height: "1.25rem", transform: "rotate(90deg)" }} />
                </button>
            </div>
        </div>
    </div>
}

function RatingTab({ id }) {
    const { user } = useAuth();
    const [userData, setUserData] = useState(null);
    const [globalData, setGlobalData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refresh, setRefresh] = useState(true);
    const [tab, setTab, tabInitialized] = useLocalState("ratingTab", "top");
    const [userReview, setUserReview] = useState(null);
    const [reviewText, setReviewText] = useState("");
    const [isReviewing, setIsReviewing] = useState(false);

    useEffect(() => {
        if (!refresh) return;

        const fetchData = async () => {
            setLoading(true);
            const userData = user ? await getUserReview({ userId: user.id, itemType: "ego", itemId: id }) : null;
            const globalData = await getItemAggregates({ itemType: "ego", itemId: id });

            setUserData(userData);
            setUserReview(userData);
            setGlobalData(globalData);
            setRefresh(false);
            setLoading(false);
        }

        fetchData();
    }, [user, id, refresh, setUserReview]);

    if (loading) return <span style={{ color: "var(--disabled-text-color)", textAlign: "center" }}>Loading Rating...</span>;

    const onChange = (newData) => {
        setUserData(newData);
        setRefresh(true);
    }

    return <div className={styles.ratingTab}>
        <RatingComponent
            type={"ego"} id={id} globalData={globalData} userData={userData} onChange={onChange}
            reviewText={reviewText} setReviewText={setReviewText} isReviewing={isReviewing} setIsReviewing={setIsReviewing}
        />

        <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", flex: 1 }}>
            {isReviewing && <>
                <span className="title-text" style={{ textAlign: "center" }}>Review</span>
                <div style={{ width: "100%" }}>
                    <MarkdownEditorWrapper
                        value={reviewText}
                        onChange={v => setReviewText(v)}
                        placeholder={`Leave a review for this E.G.O (optional)...`}
                    />
                </div>
            </>
            }

            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "1rem" }}>
                <div className={`tab-header ${tab === "latest" ? "active" : ""}`} onClick={() => setTab("latest")}>Latest</div>
                <div className={`tab-header ${tab === "active" ? "active" : ""}`} onClick={() => setTab("active")}>Active</div>
                <div className={`tab-header ${tab === "top" ? "active" : ""}`} onClick={() => setTab("top")}>Top</div>
                <div className={`tab-header ${tab === "funny" ? "active" : ""}`} onClick={() => setTab("funny")}>Funny</div>
            </div>
            {tabInitialized && <div style={{ maxHeight: "600px", overflowY: "auto" }}>
                <ReviewsComponent type={"ego"} id={id} sortType={tab} userReview={userReview} />
            </div>
            }
        </div>
    </div>
}

function BuildsTab({ builds }) {
    if (!builds) return <div style={{ color: "var(--disbled-text-color)", textAlign: "center" }}>Loading builds...</div>;
    if (builds.length === 0) return <div style={{ color: "var(--disbled-text-color)", textAlign: "center" }}>No builds found.</div>;
    return <DragContainer>
        <div style={{ display: "flex", gap: "1rem" }}>
            {builds.map(build => <TeamBuild key={build.id} build={build} size={"M"} complete={false} />)}
        </div>
    </DragContainer>
}

function BottomLinks({ sinnerId, relatedData, identities, egos }) {
    const [id, setId] = useState(sinnerId);
    const [identitiesData, identitiesDataLoading] = useData("identities_mini");
    const [egosData, egosDataLoading] = useData("egos_mini");

    const [idList, egoList] = useMemo(() => {
        if (Number(id) === sinnerId) return [identities, egos];
        if (identitiesDataLoading || egosDataLoading) return [[], []];

        return [
            Object.entries(identitiesData).filter(([, data]) => data.sinnerId === Number(id)).reverse(),
            Object.entries(egosData).filter(([, data]) => data.sinnerId === Number(id)).reverse()
        ]
    }, [id, sinnerId, identities, egos, identitiesData, identitiesDataLoading, egosData, egosDataLoading]);

    const options = useMemo(() =>
        Object.fromEntries(Object.entries(sinnerIdMapping).map(([id, name]) => [
            id,
            <h4 key={id} style={{ display: "flex", gap: "0.5rem", alignSelf: "center", margin: 0 }}>
                <SinnerIcon num={id} style={{ width: "24px", height: "24px" }} />
                <span style={{ fontSize: "1.2rem" }}>{name}</span>
            </h4>
        ])), []);

    const toIcon = (id, data) => {
        if (identitiesDataLoading || egosDataLoading) return null;

        if (id[0] === '1')
            return <NoPrefetchLink key={id} href={`/identities/${id}`}>
                <IdentityIcon identity={data ?? identitiesData[id]} displayName={true} displayRarity={true} size={92} style={{ pointerEvents: "none", borderRadius: "0.5rem" }} />
            </NoPrefetchLink>
        else if (id[0] === '2')
            return <NoPrefetchLink key={id} href={`/egos/${id}`}>
                <EgoIcon ego={data ?? egosData[id]} type={"awaken"} displayName={true} displayRarity={true} size={92} style={{ pointerEvents: "none", borderRadius: "0.5rem" }} />
            </NoPrefetchLink>

        return null;
    }

    return <div style={{ display: "flex", flexDirection: "column", gap: "0.2rem", alignItems: "start", maxWidth: "min(1600px, 100%)", border: "1px var(--primary-border-color) solid", borderRadius: "0.5rem", padding: "0.2rem", marginTop: "1rem" }}>
        {
            relatedData && <>
                <h4 style={{ margin: 0, alignSelf: "center" }}>Related Identities and E.G.O</h4>
                <DragContainer>
                    <div style={{ display: "flex", gap: "1rem" }}>
                        {relatedData.factionMechanic && <div style={{ display: "flex", flexDirection: "column", gap: "0.2rem" }}>
                            <span style={{ fontWeight: "bold", whiteSpace: "nowrap" }}>Related by Faction or Mechanics</span>
                            <div style={{ display: "flex", gap: "0.2rem" }}>{relatedData.factionMechanic.map(id => toIcon(id))}</div>
                        </div>}
                        {relatedData.synergy && <div style={{ display: "flex", flexDirection: "column", gap: "0.2rem" }}>
                            <span style={{ fontWeight: "bold", whiteSpace: "nowrap" }}>Related by Synergy</span>
                            <div style={{ display: "flex", gap: "0.2rem" }}>{relatedData.synergy.map(id => toIcon(id))}</div>
                        </div>}
                    </div>
                </DragContainer>
                <HorizontalDivider />
            </>
        }
        <h4 key={id} style={{ display: "flex", gap: "0.2rem", alignItems: "center", alignSelf: "center", margin: 0 }}>
            Other Identities and E.G.O of
            <DropdownButton value={id} setValue={setId} options={options} styleOverride={{ border: "none", background: "none", padding: 0 }} />
        </h4>
        <DragContainer>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.2rem" }}>
                <div style={{ display: "flex", gap: "0.2rem" }}>{idList.map(([id, data]) => toIcon(id, data))}</div>
                <div style={{ display: "flex", gap: "0.2rem" }}>{egoList.map(([id, data]) => toIcon(id, data))}</div>
            </div>
        </DragContainer>
    </div>
}

export default function EgoPage({ id, egoData, initSkillData, notesTab, initSkillsTab, minifiedIdentities, minifiedEgos }) {
    const { getData } = useDataProvider();
    const [uptie, setUptie] = useState(egoData?.maxThreadspin ?? 4);
    const [preuptie, setPreuptie] = useState(1);
    const [skillBonuses, setSkillBonuses] = useState(true);
    const [activeTab, setActiveTab] = useLocalState("egoActiveTab", "notes");
    const [panelOpen, setPanelOpen] = useLocalState("egoPanelOpen", true);
    const [builds, setBuilds] = useState(null);
    const [compareMode, setCompareMode] = useState(false);
    const [skillData, setSkillData] = useState({ [uptie]: initSkillData });

    const { awakeningSkills, corrosionSkills, passives, synergies } = skillData[uptie];
    const { awakeningSkills: preAwakeningSkills, corrosionSkills: preCorrosionSkills, passives: prePassives, synergies: preSynergies } =
        compareMode ? skillData[preuptie] : { awakeningSkills: null, corrosionSkills: null, passives: null, synergies: null }

    useEffect(() => {
        window.scrollTo({
            top: 0,
            left: 0,
            behavior: "instant",
        });
    }, [id]);

    if (!egoData) return <span className="title-text">E.G.O not found</span>

    const handleSetUptie = async (v) => {
        if (v === "compare mode") {
            if (!(preuptie in skillData)) {
                const data = await getData(`egos/${id}`);
                setSkillData(p => ({ ...p, [preuptie]: compileSkillData("ego", egoData, data, preuptie) }));
            }
            setCompareMode(true);
        }
        else {
            if (!(v in skillData)) {
                const data = await getData(`egos/${id}`);
                setSkillData(p => ({ ...p, [v]: compileSkillData("ego", egoData, data, v) }));
            }

            setUptie(v);
            if (v < preuptie) setPreuptie(v);
        }
    }

    const handleSetPreuptie = async v => {
        if (!(v in skillData)) {
            const data = await getData(`egos/${id}`);
            setSkillData(p => ({ ...p, [v]: compileSkillData("ego", egoData, data, v) }));
        }

        setPreuptie(v);
        if (v > uptie) setUptie(v);
    }

    const handleSetActiveTab = async tab => {
        setActiveTab(tab);
        if (tab === "builds" && !builds) {
            setBuilds(await searchBuilds({ "egos": [id], published: true, sortBy: "top" }, 1, 6) || []);
        }
    }

    return <>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: "100%", gap: "0.5rem" }}>
            <HeaderComponent egoData={egoData} />

            <div className={`panel-container ${styles.statsContainer}`}>
                <div className={styles.profileContainer}>
                    <div style={{ gridColumn: "span 3", display: "flex", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: "0.5rem" }}>
                        <RarityIcon rarity={egoData.rank.toLowerCase()} style={{ display: "inline", height: "2rem" }} />
                        <SinnerIcon num={egoData.sinnerId} style={{ width: "40px", height: "40px" }} />
                        <h1 style={{ display: "flex", flexDirection: "column", alignItems: "center", margin: 0 }}>
                            <span style={{ fontSize: "0.8rem" }}>
                                {sinnerIdMapping[egoData.sinnerId]}
                            </span>

                            <span style={{ fontSize: "1.5rem", fontWeight: "bold", textAlign: "center" }}>
                                {egoData.name}
                            </span>
                        </h1>
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                        <div style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: "0.5rem", justifyContent: "center", padding: "0.5rem" }}>
                            Threadspin: {compareMode ?
                                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                                    <UptieSelector value={preuptie} setValue={handleSetPreuptie} maxUptie={egoData.maxThreadspin ?? 4} />
                                    ➔
                                    <UptieSelector value={uptie} setValue={handleSetUptie} maxUptie={egoData.maxThreadspin ?? 4} />
                                </div> :
                                <UptieSelector value={uptie} setValue={handleSetUptie} bottomOption={"compare mode"} maxUptie={egoData.maxThreadspin ?? 4} />
                            }
                        </div>
                        <label
                            style={{ whiteSpace: "nowrap" }}
                            {...getGeneralTooltipProps("Whether to include skill conditionals in calculating the offense/defense level, clash, and damage values of skills. Some E.G.O may have some bonuses missing.")}
                        >
                            <input
                                type="checkbox"
                                checked={skillBonuses}
                                onChange={e => setSkillBonuses(e.target.checked)}
                            />
                            <span className="hover-text">Skill Bonuses</span>
                        </label>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", textAlign: "center" }}>
                        <span style={{ fontWeight: "bold" }}>Release Date</span>
                        <span>{egoData.date}</span>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", textAlign: "center" }}>
                        <span style={{ fontWeight: "bold" }}>Season</span>
                        <span>{getSeasonString(egoData.season)}</span>
                    </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(8, auto)", alignItems: "center", textAlign: "center", gap: "0.2rem" }}>
                    <div />
                    {affinities.map(affinity => <KeywordIcon key={`${affinity}-i`} id={affinity} />)}
                    <span>Cost</span>
                    {affinities.map(affinity => affinity in egoData.cost ?
                        <span key={`${affinity}-c`}>{egoData.cost[affinity]}</span> :
                        <span key={`${affinity}-c`} style={{ color: "var(--disabled-text-color)" }}>0</span>
                    )}
                    <span>Resist</span>
                    {affinities.map(affinity => <ColoredResistance key={`${affinity}-r`} resist={egoData.resists[affinity]} />)}
                </div>
            </div>

            <div className="panel-container" style={{ display: "flex", flexDirection: "column", padding: "0.5rem", width: "100%" }}>
                <div style={{ overflowX: "auto", alignSelf: "center", maxWidth: "100%", paddingBottom: "0.5rem" }}>
                    <div style={{ display: "flex", gap: "1rem", width: "max-content" }}>
                        <div
                            {...getGeneralTooltipProps("Community voted rating of the E.G.O")}
                            className={`tab-header ${activeTab === "rating" ? "active" : ""}`}
                            style={{ fontSize: "1rem" }} onClick={() => handleSetActiveTab("rating")}>
                            Community Rating
                        </div>
                        <div
                            data-tooltip-id="ego-notes"
                            className={`tab-header ${activeTab === "notes" ? "active" : ""}`}
                            style={{ fontSize: "1rem" }} onClick={() => handleSetActiveTab("notes")}>
                            Notes/Explanation
                        </div>
                        <div
                            {...getGeneralTooltipProps("Loads the top builds that use this E.G.O.")}
                            className={`tab-header ${activeTab === "builds" ? "active" : ""}`}
                            style={{ fontSize: "1rem" }} onClick={() => handleSetActiveTab("builds")}>
                            Top Builds
                        </div>
                    </div>
                </div>
                <TooltipTemplate id="ego-notes" contentFunc={() => <div style={{ padding: "0.5rem" }}>
                    This section is only meant to contain details about the E.G.O&apos;s mechanics.
                    <br />
                    It will generally not contain things such as:
                    <ul>
                        <li>Meta analysis</li>
                        <li>Comparisons to other E.G.Os</li>
                        <li>Rankings</li>
                        <li>Combos with other identities/E.G.Os (unless explicitly stated in their respective kits)</li>
                        <li>Hyper optimizations and special use cases</li>
                        <li>And so on...</li>
                    </ul>
                </div>}
                />
                {
                    panelOpen && (
                        activeTab === "notes" ?
                            notesTab :
                            activeTab === "rating" ?
                                <RatingTab id={id} /> :
                                <BuildsTab builds={builds} />
                    )
                }

                <span className="text-link" style={{ alignSelf: "center" }} onClick={() => setPanelOpen(p => !p)}>
                    {panelOpen ? "▴ Click to Collapse ▴" : "▾ Click to Expand ▾"}
                </span>
            </div>

            {!compareMode && uptie === (egoData?.maxThreadspin ?? 4) && skillBonuses ? initSkillsTab :
                <SkillsTab
                    awakeningSkills={awakeningSkills} preAwakeningSkills={preAwakeningSkills}
                    corrosionSkills={corrosionSkills} preCorrosionSkills={preCorrosionSkills}
                    passives={passives} prePassives={prePassives}
                    synergies={synergies} preSynergies={preSynergies}
                    compareMode={compareMode} preuptie={preuptie}
                    skillBonuses={skillBonuses}
                />
            }

            <BottomLinks sinnerId={egoData.sinnerId} relatedData={initSkillData.related} identities={minifiedIdentities} egos={minifiedEgos} />
        </div>
    </>
}

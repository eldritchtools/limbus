"use client";

import { useBreakpoint } from "@eldritchtools/shared-components";
import { useEffect, useMemo, useState } from "react";

import EgoComparisonAdvanced from "./EgoComparisonAdvanced";
import EgoComparisonBasic from "./EgoComparisonBasic";
import styles from "./egos.module.css";
import { useData } from "../components/DataProvider";
import EgoIcon from "../components/icons/EgoIcon";
import KeywordIcon from "../components/icons/KeywordIcon";
import RarityIcon from "../components/icons/RarityIcon";
import SinnerIcon from "../components/icons/SinnerIcon";
import TierIcon from "../components/icons/TierIcon";
import NoPrefetchLink from "../components/NoPrefetchLink";
import { HorizontalDivider } from "../components/objects/Dividers";
import DropdownButton from "../components/objects/DropdownButton";
import Status from "../components/objects/Status";
import PageHeader from "../components/pageTemplates/PageHeader";
import DropdownSelectorWithExclusion from "../components/selectors/DropdownSelectorWithExclusion";
import IconsSelector from "../components/selectors/IconsSelector";
import { SeasonDropdownSelector } from "../components/selectors/SeasonSelectors";
import { getGeneralTooltipProps } from "../components/tooltips/GeneralTooltip";
import { useAuth } from "../database/authProvider";
import { getCompany } from "../database/companies";
import { getLocalStore } from "../database/localDB";
import { bitsetFunctions } from "../lib/bitset";
import { ColoredResistance } from "../lib/colors";
import { affinities, sinnerIdMapping } from "../lib/constants";
import { buildSearchStrings, checkFilterMatch, filterByFilters } from "../lib/filter";
import useLocalState from "../lib/useLocalState";
import { selectStyle } from "../styles/selectStyle";

function SkillTypeIcons({ skill }) {
    return <div style={{ display: "flex", flexDirection: "column" }}>
        <KeywordIcon id={skill.affinity} />
        <KeywordIcon id={skill.type} />
    </div>
}

function EgoDetails({ id, ego }) {
    const wrapCell = contents => <td style={{ borderTop: "1px var(--secondary-border-color) solid", borderBottom: "1px var(--secondary-border-color) solid", verticalAlign: "middle" }}>
        <NoPrefetchLink key={id} href={`/egos/${id}`} style={{ color: "var(--primary-text-color)", textDecoration: "none", display: "flex", alignItems: "center", justifyContent: "center", minHeight: "128px" }}>
            {contents}
        </NoPrefetchLink>
    </td>

    return <tr className={styles.clickableTableRow}>
        {wrapCell(<div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "0.5rem" }}>
            <RarityIcon rarity={ego.rank.toLowerCase()} style={{ height: "32px" }} />
        </div>)}
        {wrapCell(<div style={{ display: "flex", justifyContent: "center", padding: "0.1rem" }}>
            <EgoIcon ego={ego} type={"awaken"} scale={0.5} />
            {"corrosionType" in ego ? <EgoIcon ego={ego} type={"erosion"} scale={0.5} /> : null}
        </div>)}
        {wrapCell(<div style={{ textAlign: "center", gap: "0.2rem" }}>
            {ego.name}<br />{sinnerIdMapping[ego.sinnerId]}
        </div>)}
        {wrapCell(<SkillTypeIcons skill={ego.awakeningType} />)}
        {wrapCell("corrosionType" in ego ? <SkillTypeIcons skill={ego.corrosionType} /> : null)}
        {wrapCell(<div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(32px, 1fr))", width: "100%" }}>
            {affinities.map(affinity => <div key={affinity} style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: "0.25rem" }}>
                <KeywordIcon id={affinity} />
                <span>{affinity in ego.cost ? ego.cost[affinity] : <span style={{ color: "var(--disabled-text-color)" }}>0</span>}</span>
                <span>{<ColoredResistance resist={ego.resists[affinity]} />}</span>
            </div>)}
        </div>)}
        {wrapCell(<div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", maxWidth: "75ch", padding: "0.5rem", gap: "0.5rem", textAlign: "center" }}>
            {ego.statuses.sort().map(keyword => <Status key={keyword} id={keyword} style={{ height: "32px" }} />)}
        </div>)}
    </tr>
}

function EgoCard({ ego }) {
    return <div className={`panel-container ${styles.clickableEgoCard}`} style={{ flexDirection: "row", width: "min(420px, 100%)", height: "280px" }}>
        <div style={{ display: "flex", flexDirection: "column", width: "128px" }}>
            <EgoIcon ego={ego} type={"awaken"} displayName={false} displayRarity={true} />
            {"corrosionType" in ego ? <EgoIcon ego={ego} type={"erosion"} displayName={false} displayRarity={false} /> : null}
        </div>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, gap: "0.5rem", alignItems: "center", textAlign: "center" }}>
            <div style={{ display: "flex", alignItems: "center", width: "100%" }}>
                <span style={{ flex: 1 }}>{ego.name}</span>
            </div>
            <div style={{ display: "flex", gap: "2rem" }}>
                <SkillTypeIcons skill={ego.awakeningType} />
                {"corrosionType" in ego ? <SkillTypeIcons skill={ego.corrosionType} /> : null}
            </div>
            Cost
            <div style={{ display: "flex", gap: "0.25rem" }}>
                {Object.entries(ego.cost).map(([affinity, cost]) => <div key={affinity} style={{ display: "flex", flexDirection: "column" }}>
                    <KeywordIcon id={affinity} />
                    <span>{cost}</span>
                </div>)}
            </div>
        </div>
    </div>
}

function EgoList({
    initEgos, egos, egosLoading,
    searchString, filters, maxTS, displayType,
    separateSinners, companyFilter, strictFiltering,
    selectedStatuses, selectedSeasons, compareMode
}) {
    const [altNames, altNamesLoading] = useData("alt_names");
    const [company, setCompany] = useState(null);
    const [wishlist, setWishlist] = useState(null);
    const { user } = useAuth();
    const { isMobile } = useBreakpoint();

    const initState = useMemo(() => (
        searchString.length === 0 &&
        filters.length === 0 &&
        maxTS === "any" &&
        !separateSinners &&
        compareMode === "off" &&
        selectedStatuses.length === 0 &&
        selectedSeasons.length === 0 &&
        !companyFilter
    ), [searchString, filters, maxTS, separateSinners, compareMode, selectedStatuses, selectedSeasons, companyFilter]);

    useEffect(() => {
        if (egosLoading) return;

        const handleCompany = company => {
            if (!company) return;
            const newCompany = new Set();
            const masks = company.egos.map(mask => bitsetFunctions.fromString(mask));
            Object.entries(egos).forEach(([id, ego]) => {
                if (bitsetFunctions.hasFlag(masks[ego.sinnerId - 1], Number(id.slice(-2)) - 1))
                    newCompany.add(id);
            });
            setCompany(newCompany);

            const newWishlist = new Set();
            company.wishlist.forEach(id => {
                if (id[0] === 'e') newWishlist.add(id.slice(1));
            });
            setWishlist(newWishlist);
        }

        if (user) {
            getCompany(user).then(handleCompany);
        } else {
            getLocalStore("companies").get("main").then(handleCompany);
        }
    }, [egos, egosLoading, companyFilter, user]);

    const list = useMemo(() => {
        if (egosLoading || initState) return initEgos;
        const combinedFilters = [...filters];
        if (selectedStatuses.length > 0) selectedStatuses.forEach(x => combinedFilters.push(["statusFull", x]));
        if (selectedSeasons.length > 0) selectedSeasons.forEach(x => combinedFilters.push(["season", x]));

        return filterByFilters(
            "ego",
            Object.values(egos),
            combinedFilters,
            ego => {
                if (companyFilter && company) {
                    if (companyFilter === "include" && !company.has(ego.id)) return false;
                    if (companyFilter === "wishlist" && !wishlist.has(ego.id)) return false;
                    if (companyFilter === "exclude" && company.has(ego.id)) return false;
                }
                if (maxTS === "4" && (ego.maxThreadspin ?? 4) !== 4) return false;
                if (maxTS === "5" && (ego.maxThreadspin ?? 4) !== 5) return false;
                return searchString.length === 0 || checkFilterMatch(searchString, buildSearchStrings(ego, altNamesLoading ? null : altNames));
            },
            strictFiltering
        )
            .map(x => [x.id, x])
            .sort(([aid, ao], [bid, bo]) => ao.sinnerId === bo.sinnerId ? bid.localeCompare(aid) : ao.sinnerId - bo.sinnerId)
    },
        [
            initState, initEgos, egos, egosLoading,
            searchString, maxTS, filters, company, wishlist, companyFilter,
            selectedStatuses, selectedSeasons,
            strictFiltering, altNames, altNamesLoading
        ]);

    if (compareMode === "basic") {
        return <EgoComparisonBasic />
    }

    if (compareMode === "adv") {
        return <EgoComparisonAdvanced
            egos={list}
            displayType={displayType}
            separateSinners={separateSinners}
        />
    }

    const splitBySinner = list => list.reduce((acc, [id, ego]) => {
        if (ego.sinnerId in acc) acc[ego.sinnerId].push([id, ego]);
        else acc[ego.sinnerId] = [[id, ego]];
        return acc;
    }, {})

    if (displayType === "icon") {
        const listToComponents = list => <div style={{ display: "grid", gridTemplateColumns: `repeat(auto-fill, minmax(${isMobile ? 92 : 128}px, 1fr))`, width: "100%", gap: "0.5rem" }}>
            {list.map(([id, ego]) => <div key={id}><NoPrefetchLink href={`/egos/${id}`} style={{ color: "var(--primary-text-color)", textDecoration: "none" }}>
                <div className={styles.clickableEgo}>
                    <EgoIcon ego={ego} type={"awaken"} displayName={true} displayRarity={true} />
                </div>
            </NoPrefetchLink></div>)}
        </div>

        if (separateSinners) {
            return <div style={{ display: "flex", flexDirection: "column", width: "100%" }}>
                {Object.entries(splitBySinner(list)).map(([sinnerId, list]) => [
                    <div key={sinnerId} style={{ display: "flex", flexDirection: "row", alignItems: "center", fontSize: "1.2rem", fontWeight: "bold" }}>
                        <SinnerIcon num={sinnerId} style={{ width: "48px", height: "48px" }} />
                        {sinnerIdMapping[sinnerId]}
                    </div>,
                    <div key={`${sinnerId}-list`}>
                        {listToComponents(list)}
                    </div>
                ]).flat()}
            </div>
        } else {
            return listToComponents(list);
        }
    } else if (displayType === "card") {
        const listToComponents = list => <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, min(420px, 100%))", width: "100%", gap: "0.5rem", justifyContent: "center" }}>
            {list.map(([id, ego]) => <div key={id}><NoPrefetchLink href={`/egos/${id}`} style={{ color: "var(--primary-text-color)", textDecoration: "none" }}><EgoCard key={id} ego={ego} /></NoPrefetchLink></div>)}
        </div>

        if (separateSinners) {
            return <div style={{ display: "flex", flexDirection: "column", width: "100%" }}>
                {Object.entries(splitBySinner(list)).map(([sinnerId, list]) => [
                    <div key={sinnerId} style={{ display: "flex", flexDirection: "row", alignItems: "center", fontSize: "1.2rem", fontWeight: "bold" }}>
                        <SinnerIcon num={sinnerId} style={{ width: "48px", height: "48px" }} />
                        {sinnerIdMapping[sinnerId]}
                    </div>,
                    <div key={`${sinnerId}-list`}>
                        {listToComponents(list)}
                    </div>
                ]).flat()}
            </div>
        } else {
            return listToComponents(list);
        }
    } else if (displayType === "full") {
        return <div style={{ display: "flex", overflowX: "auto", width: "100%" }}>
            <table style={{ borderCollapse: "collapse", width: "100%" }}>
                <thead>
                    <tr style={{ height: "1.25rem" }}>
                        <th>Rank</th>
                        <th>Icon</th>
                        <th>Name</th>
                        <th>Awakening</th>
                        <th>Corrosion</th>
                        <th>Costs/Resists</th>
                        <th>Statuses</th>
                    </tr>
                </thead>
                <tbody>
                    {
                        separateSinners ?
                            Object.entries(splitBySinner(list)).map(([sinnerId, list]) => [
                                <tr key={sinnerId}><td colSpan={7} style={{ borderTop: "1px var(--secondary-border-color) solid", borderBottom: "1px var(--secondary-border-color) solid" }}>
                                    <div style={{ display: "flex", flexDirection: "row", alignItems: "center", fontSize: "1.2rem", fontWeight: "bold", }}>
                                        <SinnerIcon num={sinnerId} style={{ width: "48px", height: "48px" }} />
                                        {sinnerIdMapping[sinnerId]}
                                    </div>
                                </td></tr>,
                                list.map(([id, ego]) => <EgoDetails key={id} id={id} ego={ego} />)
                            ]).flat() :
                            list.map(([id, ego]) => <EgoDetails key={id} id={id} ego={ego} />)
                    }
                </tbody>
            </table>
        </div>
    } else {
        return null;
    }
}

export default function EgosPage({ initEgos, compare }) {
    const [egos, egosLoading] = useData("egos");
    const [statuses, statusesLoading] = useData("statuses");

    const [searchString, setSearchString] = useState("");
    const [filters, setFilters] = useLocalState("idEgoFilters", []);
    const [maxTS, setMaxTS] = useLocalState("egoMaxTS", "any");
    const [displayType, setDisplayType] = useLocalState("idEgoDisplayType", "icon");
    const [strictFiltering, setStrictFiltering] = useLocalState("idEgoStrictFiltering", false);
    const [separateSinners, setSeparateSinners] = useLocalState("idEgoSeparateSinners", false);
    const [companyFilter, setCompanyFilter] = useLocalState("idEgoCompanyFilter", false);
    const [compareMode, setCompareMode] = useState(compare ? "adv" : "off");

    const [selectedStatuses, setSelectedStatuses] = useState([]);
    const [statusesExcluding, setStatusesExcluding] = useState(false);
    const [selectedSeasons, setSelectedSeasons] = useState([]);
    const [seasonsExcluding, setSeasonsExcluding] = useState(false);

    const [statusOptions, seasonOptions] = useMemo(() => {
        if (egosLoading || statusesLoading) return [[], []];
        const statusList = new Set();
        const seasonList = new Set();
        seasonList.add(9100);

        Object.entries(egos).forEach(([_id, ego]) => {
            ego.statuses.forEach(status => {
                if (status !== "")
                    statusList.add(status)
            })
            seasonList.add(ego.season);
        })

        return [
            [...statusList].map(id => ({
                value: id,
                label: <Status id={id} includeTooltip={false} />,
                name: statuses[id].name
            })).sort((a, b) => a.name.localeCompare(b.name)),
            [...seasonList]
        ]
    }, [egos, egosLoading, statuses, statusesLoading]);

    const handleSetCompanyFilter = setting => {
        if (setting === companyFilter) setCompanyFilter(false);
        else setCompanyFilter(setting);
    }

    return <>
        <PageHeader
            title={"E.G.Os"}
            mainDesc={"Browse through all available E.G.O using search and a comprehensive set of filters."}
            subDesc={<>
                Browse through the full list of E.G.O. Search or filter them by statuses, seasons, or other filters. Display types let you choose how much information is shown for each E.G.O.
                <br /><br />
                Compare modes provide more detailed ways to examine multiple E.G.O at once. <strong>Basic Compare Mode</strong> places the full details of selected E.G.O side by side, making it easier to compare their stats, skills, passives, and other information.
                <br /><br />
                <strong>Advanced Compare Mode</strong> turns the catalogue into a more powerful search and analysis tool. E.G.O can be filtered and sorted by their costs and resistances. Skills and passives can also be searched and filtered based on properties like power, coin count, damage type, and text from their descriptions. This makes it possible to find E.G.O based on specific characteristics rather than only by name or the existing filters.
            </>}
            wide={true}
        >
            <div style={{ display: "flex", gap: "2rem", alignItems: "center", flexWrap: "wrap", justifyContent: "center" }}>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(2, auto)", alignItems: "center", justifyContent: "center", gap: "0.5rem" }}>
                    <span style={{ textAlign: 'end' }}>Search:</span>
                    <input value={searchString} onChange={e => setSearchString(e.target.value)} placeholder={"E.G.O Name"} />
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "end", textAlign: "end", gap: "0.2rem" }}>
                        <div {...getGeneralTooltipProps("includeExclude")} className="hover-text">Filter Statuses:</div>
                        <div
                            className={`toggle-text ${statusesExcluding ? "red" : "green"}`}
                            onClick={() => setStatusesExcluding(p => !p)}
                        >
                            {statusesExcluding ? "Exclude" : "Include"}
                        </div>
                    </div>
                    <DropdownSelectorWithExclusion
                        options={statusOptions}
                        selected={selectedStatuses}
                        setSelected={setSelectedStatuses}
                        filterFunction={(candidate, input) => checkFilterMatch(input, candidate.data.name)}
                        isMulti={true}
                        placeholder={"Select Statuses..."}
                        excludeMode={statusesExcluding}
                        styles={selectStyle}
                    />
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "end", textAlign: "end", gap: "0.2rem" }}>
                        <div {...getGeneralTooltipProps("includeExclude")} className="hover-text">Filter Season:</div>
                        <div
                            className={`toggle-text ${seasonsExcluding ? "red" : "green"}`}
                            onClick={() => setSeasonsExcluding(p => !p)}
                        >
                            {seasonsExcluding ? "Exclude" : "Include"}
                        </div>
                    </div>
                    <SeasonDropdownSelector
                        selected={selectedSeasons}
                        setSelected={setSelectedSeasons}
                        options={seasonOptions}
                        isMulti={true}
                        excludeMode={seasonsExcluding}
                    />
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "end" }}>
                        <span>Max Threadspin:</span>
                    </div>
                    <div style={{ display: "flex", flexDirection: "row", gap: "0.5rem", alignItems: "center", flexWrap: "wrap" }}>
                        <label style={{ display: "flex", alignItems: "center" }}>
                            <input type="radio" name="maxTS" value={"any"} checked={maxTS === "any"} onChange={e => setMaxTS(e.target.value)} />
                            Any
                        </label>
                        <label style={{ display: "flex", alignItems: "center" }}>
                            <input type="radio" name="maxTS" value={"4"} checked={maxTS === "4"} onChange={e => setMaxTS(e.target.value)} />
                            <TierIcon tier={4} scale={.75} />
                        </label>
                        <label style={{ display: "flex", alignItems: "center" }}>
                            <input type="radio" name="maxTS" value={"5"} checked={maxTS === "5"} onChange={e => setMaxTS(e.target.value)} />
                            <TierIcon tier={5} scale={.75} />
                        </label>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "end" }}>
                        <span className="hover-text" {...getGeneralTooltipProps("Additional details like skills and passives can be viewed on the Cards and Full Details display types by turning on Advanced Compare Mode and changing the compare target.")}>Display Type:</span>
                    </div>
                    <div style={{ display: "flex", flexDirection: "row", gap: "0.5rem", alignItems: "center", flexWrap: "wrap" }}>
                        <label>
                            <input type="radio" name="displayType" value={"icon"} checked={displayType === "icon"} onChange={e => setDisplayType(e.target.value)} disabled={compareMode === "basic"} />
                            Icons
                        </label>
                        <label>
                            <input type="radio" name="displayType" value={"card"} checked={displayType === "card"} onChange={e => setDisplayType(e.target.value)} disabled={compareMode === "basic"} />
                            Cards
                        </label>
                        <label>
                            <input type="radio" name="displayType" value={"full"} checked={displayType === "full"} onChange={e => setDisplayType(e.target.value)} disabled={compareMode === "basic"} />
                            Table
                        </label>
                    </div>
                    <div />
                    <div>
                        <label style={{ display: "flex", alignItems: "center", gap: "0.2rem", flexWrap: "wrap" }}>
                            <input type="checkbox" checked={strictFiltering} onChange={e => setStrictFiltering(e.target.checked)} />
                            Strict Filtering
                            <span className="sub-text">(Require all selected filters)</span>
                        </label>
                    </div>
                    <div />
                    <div>
                        <label style={{ display: "flex", alignItems: "center", gap: "0.2rem" }}>
                            <input type="checkbox" checked={separateSinners} onChange={e => setSeparateSinners(e.target.checked)} />
                            Separate by Sinner
                        </label>
                    </div>
                    <div />
                    <div style={{ display: "flex", alignItems: "center", gap: "0.1rem" }}>
                        <button className={companyFilter === "include" ? "active" : null} style={{ padding: "0 2px" }}
                            onClick={() => handleSetCompanyFilter("include")} {...getGeneralTooltipProps("Include")}>✓</button>
                        <button className={companyFilter === "wishlist" ? "active" : null} style={{ padding: "0 2px" }}
                            onClick={() => handleSetCompanyFilter("wishlist")} {...getGeneralTooltipProps("Wishlist")}>☆</button>
                        <button className={companyFilter === "exclude" ? "active" : null} style={{ padding: "0 2px" }}
                            onClick={() => handleSetCompanyFilter("exclude")} {...getGeneralTooltipProps("Exclude")}>−</button>
                        Company Filter
                    </div>
                    <div />
                    <div>
                        <DropdownButton value={compareMode} setValue={setCompareMode} options={{ "off": "Compare Mode Disabled", "basic": "Basic Compare Mode", "adv": "Advanced Compare Mode" }} />
                    </div>
                </div>
                <IconsSelector type={"column"} categories={["egoTier", "sinner", "status", "affinity", "atkType"]} values={filters} setValues={setFilters} />
            </div>
        </PageHeader>
        <HorizontalDivider />
        <EgoList
            initEgos={initEgos}
            egos={egos}
            egosLoading={egosLoading}
            searchString={searchString}
            filters={filters}
            maxTS={maxTS}
            displayType={displayType}
            separateSinners={separateSinners}
            companyFilter={companyFilter}
            strictFiltering={strictFiltering}
            selectedStatuses={selectedStatuses}
            selectedSeasons={selectedSeasons}
            compareMode={compareMode}
        />
    </>;
}

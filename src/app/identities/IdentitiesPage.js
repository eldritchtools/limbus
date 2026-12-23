"use client";

import { useBreakpoint } from "@eldritchtools/shared-components";
import { useEffect, useMemo, useState } from "react";

import styles from "./identities.module.css";
import IdentityComparisonAdvanced from "./IdentityComparisonAdvanced";
import IdentityComparisonBasic from "./IdentityComparisonBasic";
import { useData } from "../components/DataProvider";
import IdentityIcon from "../components/icons/IdentityIcon";
import KeywordIcon from "../components/icons/KeywordIcon";
import RarityIcon from "../components/icons/RarityIcon";
import SinnerIcon from "../components/icons/SinnerIcon";
import NoPrefetchLink from "../components/NoPrefetchLink";
import { HorizontalDivider } from "../components/objects/Dividers";
import DropdownButton from "../components/objects/DropdownButton";
import PageHeader from "../components/pageTemplates/PageHeader";
import { FactionDropdownSelector } from "../components/selectors/FactionSelectors";
import IconsSelector from "../components/selectors/IconsSelector";
import { MechanicDropdownSelector } from "../components/selectors/MechanicSelectors";
import { SeasonDropdownSelector } from "../components/selectors/SeasonSelectors";
import { StatusDropdownSelector } from "../components/selectors/StatusSelectors";
import ProcessedText from "../components/texts/ProcessedText";
import { getGeneralTooltipProps } from "../components/tooltips/GeneralTooltip";
import { useAuth } from "../database/authProvider";
import { getCompany } from "../database/companies";
import { getLocalStore } from "../database/localDB";
import { bitsetFunctions } from "../lib/bitset";
import { sinnerIdMapping } from "../lib/constants";
import { buildSearchStrings, checkFilterMatch, filterByFilters } from "../lib/filter";
import useLocalState from "../lib/useLocalState";

function SkillSpread({ identity, columns = 4 }) {
    return <div style={{ display: "grid", gridTemplateColumns: `repeat(${columns}, 1fr)`, gap: "0.5rem", rowGap: "1rem", width: "100%", placeItems: "center" }}>
        {identity.skillTypes.map(skill => {
            return <div key={skill.id} style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: "0.2rem", width: "64px" }}>
                <div style={{ display: "flex", flexDirection: "column" }}>
                    <KeywordIcon id={skill.type.affinity} />
                    <KeywordIcon id={skill.type.type} />
                </div>
                <span>x{skill.num}</span>
            </div>
        })}
        {identity.defenseSkillTypes.map(skill => {
            return <div key={skill.id} style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: "0.2rem", width: "64px" }}>
                <div style={{ display: "flex", flexDirection: "column" }}>
                    <KeywordIcon id={skill.type.affinity} />
                    <KeywordIcon id={skill.type.type} />
                </div>
                {skill.type.type === "counter" ? <KeywordIcon id={skill.type.atkType} /> : null}
            </div>
        })}
    </div>
}

function IdentityDetails({ id, identity }) {
    const wrapCell = contents => <td style={{ borderTop: "1px var(--secondary-border-color) solid", borderBottom: "1px var(--secondary-border-color) solid", verticalAlign: "middle" }}>
        <NoPrefetchLink key={id} href={`/identities/${id}`} style={{ color: "var(--primary-text-color)", textDecoration: "none", display: "flex", alignItems: "center", justifyContent: "center", minHeight: "128px" }} >
            {contents}
        </NoPrefetchLink>
    </td>

    return <tr className={styles.clickableTableRow}>
        {wrapCell(<div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "0.5rem" }}>
            <RarityIcon rarity={identity.rank} style={{ height: "48px" }} />
        </div>)}
        {wrapCell(<div style={{ display: "flex", justifyContent: "center", padding: "0.1rem" }}>
            <IdentityIcon identity={identity} uptie={2} scale={0.5} />
            {identity.tags.includes("Base Identity") ? null : <IdentityIcon identity={identity} uptie={4} scale={0.5} />}
        </div>)}
        {wrapCell(<div style={{ textAlign: "center", gap: "0.2rem" }}>
            {identity.name}<br />{sinnerIdMapping[identity.sinnerId]}
        </div>)}
        {wrapCell(<SkillSpread identity={identity} />)}
        {wrapCell(<div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", padding: "0.5rem" }}>
            {(identity.skillKeywordList || []).map(keyword => <KeywordIcon key={keyword} id={keyword} />)}
        </div>)}
        {wrapCell(<div style={{ display: "flex", flexDirection: "column", textAlign: "center", gap: "0.2rem" }}>
            {identity.tags.map(tag => <div key={tag}>{<ProcessedText text={tag} />}</div>)}
        </div>)}
    </tr>
}

function IdentityCard({ identity }) {
    return <div className={styles.clickableIdCard}>
        <div style={{ display: "flex", flexDirection: "column", width: "128px" }}>
            <IdentityIcon identity={identity} uptie={2} displayName={false} displayRarity={true} />
            {identity.tags.includes("Base Identity") ? null : <IdentityIcon identity={identity} uptie={4} displayName={false} displayRarity={false} />}
        </div>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, gap: "0.5rem", alignItems: "center", textAlign: "center" }}>
            {identity.name}
            <SkillSpread identity={identity} columns={3} />
        </div>
    </div>
}

function IdentityList({
    initIdentities, identities, identitiesLoading,
    searchString, filters, displayType,
    separateSinners, strictFiltering, companyFilter,
    selectedStatuses, selectedFactionTags, selectedSeasons, selectedMechanics,
    compareMode
}) {
    const [altNames, altNamesLoading] = useData("alt_names");
    const [company, setCompany] = useState(null);
    const [wishlist, setWishlist] = useState(null);
    const { user } = useAuth();
    const { isMobile } = useBreakpoint();

    const initState = useMemo(() => (
        searchString.length === 0 &&
        filters.length === 0 &&
        !separateSinners &&
        compareMode === "off" &&
        selectedStatuses.length === 0 &&
        selectedFactionTags.length === 0 &&
        selectedSeasons.length === 0 &&
        selectedMechanics.length === 0 &&
        !companyFilter
    ),
        [searchString, filters, separateSinners, compareMode, selectedStatuses, selectedFactionTags, selectedSeasons, selectedMechanics, companyFilter]
    )

    useEffect(() => {
        if (identitiesLoading) return;

        const handleCompany = company => {
            if (!company) return;
            const newCompany = new Set();
            const masks = company.identities.map(mask => bitsetFunctions.fromString(mask));
            Object.entries(identities).forEach(([id, identity]) => {
                if (bitsetFunctions.hasFlag(masks[identity.sinnerId - 1], Number(id.slice(-2)) - 1))
                    newCompany.add(id);
            });
            setCompany(newCompany);

            const newWishlist = new Set();
            company.wishlist.forEach(id => {
                if (id[0] === 'i') newWishlist.add(id.slice(1));
            });
            setWishlist(newWishlist);
        }

        if (user) {
            getCompany(user).then(handleCompany);
        } else {
            getLocalStore("companies").get("main").then(handleCompany);
        }
    }, [identities, identitiesLoading, companyFilter, user]);

    const list = useMemo(() => {
        if (identitiesLoading || initState) return initIdentities;
        const combinedFilters = [...filters];
        if (selectedStatuses.length > 0) selectedStatuses.forEach(x => combinedFilters.push(["statusFull", x]));
        if (selectedFactionTags.length > 0) selectedFactionTags.forEach(x => combinedFilters.push(["tag", x]));
        if (selectedSeasons.length > 0) selectedSeasons.forEach(x => combinedFilters.push(["season", x]));
        if (selectedMechanics.length > 0) selectedMechanics.forEach(x => combinedFilters.push(["mechanic", x]));

        return filterByFilters(
            "identity",
            Object.values(identities),
            combinedFilters,
            identity => {
                if (companyFilter && company) {
                    if (companyFilter === "include" && !company.has(identity.id)) return false;
                    if (companyFilter === "wishlist" && !wishlist.has(identity.id)) return false;
                    if (companyFilter === "exclude" && company.has(identity.id)) return false;
                }
                return searchString.length === 0 || checkFilterMatch(searchString, buildSearchStrings(identity, altNamesLoading ? null : altNames));
            },
            strictFiltering
        )
            .map(x => [x.id, x])
            .sort(([aid, ao], [bid, bo]) => ao.sinnerId === bo.sinnerId ? bid.localeCompare(aid) : ao.sinnerId - bo.sinnerId)
    },
        [
            initState, initIdentities, identities, identitiesLoading,
            searchString, filters, company, wishlist, companyFilter,
            selectedStatuses, selectedFactionTags, selectedSeasons, selectedMechanics,
            strictFiltering, altNames, altNamesLoading
        ]);

    if (compareMode === "basic") {
        return <IdentityComparisonBasic />
    }

    if (compareMode === "adv") {
        return <IdentityComparisonAdvanced
            identities={list}
            displayType={displayType}
            separateSinners={separateSinners}
        />
    }

    const splitBySinner = list => list.reduce((acc, [id, identity]) => {
        if (identity.sinnerId in acc) acc[identity.sinnerId].push([id, identity]);
        else acc[identity.sinnerId] = [[id, identity]];
        return acc;
    }, {})

    if (displayType === "icon") {
        const listToComponents = list => <div style={{ display: "grid", gridTemplateColumns: `repeat(auto-fill, minmax(${isMobile ? 92 : 128}px, 1fr))`, width: "100%", gap: "0.5rem" }}>
            {list.map(([id, identity]) => <div key={id}><NoPrefetchLink href={`/identities/${id}`} style={{ color: "var(--primary-text-color)", textDecoration: "none" }} >
                <div className={styles.clickableId}>
                    <IdentityIcon identity={identity} uptie={4} displayName={true} displayRarity={true} />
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
            {list.map(([id, identity]) => <div key={id}><NoPrefetchLink href={`/identities/${id}`} style={{ color: "var(--primary-text-color)", textDecoration: "none" }} ><IdentityCard key={id} identity={identity} /></NoPrefetchLink></div>)}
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
                        <th>Skills</th>
                        <th>Keywords</th>
                        <th>Factions/Tags</th>
                    </tr>
                </thead>
                <tbody>
                    {
                        separateSinners ?
                            Object.entries(splitBySinner(list)).map(([sinnerId, list]) => [
                                <tr key={sinnerId}><td colSpan={6} style={{ borderTop: "1px var(--secondary-border-color) solid", borderBottom: "1px var(--secondary-border-color) solid" }}>
                                    <div style={{ display: "flex", flexDirection: "row", alignItems: "center", fontSize: "1.2rem", fontWeight: "bold" }}>
                                        <SinnerIcon num={sinnerId} style={{ width: "48px", height: "48px" }} />
                                        {sinnerIdMapping[sinnerId]}
                                    </div>
                                </td></tr>,
                                list.map(([id, identity]) => <IdentityDetails key={id} id={id} identity={identity} />)
                            ]).flat() :
                            list.map(([id, identity]) => <IdentityDetails key={id} id={id} identity={identity} />)
                    }
                </tbody>
            </table>
        </div>
    } else {
        return null;
    }
}

export default function IdentitiesPage({ initIdentities, compare }) {
    const [identities, identitiesLoading] = useData("identities");

    const [searchString, setSearchString] = useState("");
    const [filters, setFilters] = useLocalState("idEgoFilters", []);
    const [displayType, setDisplayType] = useLocalState("idEgoDisplayType", "icon");
    const [strictFiltering, setStrictFiltering] = useLocalState("idEgoStrictFiltering", false);
    const [separateSinners, setSeparateSinners] = useLocalState("idEgoSeparateSinners", false);
    const [companyFilter, setCompanyFilter] = useLocalState("idEgoCompanyFilter", false);
    const [compareMode, setCompareMode] = useState(compare ? "adv" : "off");

    const [selectedStatuses, setSelectedStatuses] = useState([]);
    const [statusesExcluding, setStatusesExcluding] = useState(false);
    const [selectedFactionTags, setSelectedFactionTags] = useState([]);
    const [factionTagsExcluding, setFactionTagsExcluding] = useState(false);
    const [selectedSeasons, setSelectedSeasons] = useState([]);
    const [seasonsExcluding, setSeasonsExcluding] = useState(false);
    const [selectedMechanics, setSelectedMechanics] = useState([]);
    const [mechanicsExcluding, setMechanicsExcluding] = useState(false);

    const [statusOptions, tagOptions, seasonOptions, mechanicOptions] = useMemo(() => {
        if (identitiesLoading) return [[], [], []];
        const statusList = new Set();
        const tagList = new Set();
        const seasonList = new Set();
        seasonList.add(9100);
        const mechanicList = new Set();

        Object.entries(identities).forEach(([_id, identity]) => {
            identity.statuses.forEach(status => statusList.add(status));
            identity.tags.forEach(tag => tagList.add(tag));
            seasonList.add(identity.season);
            (identity.mechTags ?? []).forEach(tag => mechanicList.add(tag));
        });

        return [
            [...statusList],
            [...tagList],
            [...seasonList],
            [...mechanicList]
        ]
    }, [identities, identitiesLoading]);

    const handleSetCompanyFilter = setting => {
        if (setting === companyFilter) setCompanyFilter(false);
        else setCompanyFilter(setting);
    }

    return <>
        <PageHeader
            title={"Identities"}
            mainDesc={"Browse through all available Identities using search and a comprehensive set of filters."}
            subDesc={<>
                Browse through the full list of Identities. Search or filter identities by statuses, factions, tags, or seasons. Display types let you choose how much information is shown for each identity.
                <br /><br />
                Compare modes provide more detailed ways to examine multiple Identities at once. <strong>Basic Compare Mode</strong> places the full details of selected Identities side by side, making it easier to compare their stats, skills, passives, and other information.
                <br /><br />
                <strong>Advanced Compare Mode</strong> turns the catalogue into a more powerful search and analysis tool. Identities can be filtered and sorted by their stats, like HP, speed, and resistances. Skills and passives can also be searched and filtered based on properties such as power, coin count, damage type, and the text from their descriptions. This makes it possible to find Identities based on specific characteristics rather than only by name or the existing filters.
            </>}
            wide={true}
        >
            <div style={{ display: "flex", gap: "2rem", alignItems: "center", flexWrap: "wrap", justifyContent: "center" }}>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(2, auto)", alignItems: "center", justifyContent: "center", gap: "0.5rem" }}>
                    <span style={{ textAlign: 'end' }}>Search:</span>
                    <input value={searchString} onChange={e => setSearchString(e.target.value)} placeholder="Identity Name" />
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "end", textAlign: "end", gap: "0.2rem" }}>
                        <div {...getGeneralTooltipProps("includeExclude")} className="hover-text">Filter Statuses:</div>
                        <div
                            className={`toggle-text ${statusesExcluding ? "red" : "green"}`}
                            onClick={() => setStatusesExcluding(p => !p)}
                        >
                            {statusesExcluding ? "Exclude" : "Include"}
                        </div>
                    </div>
                    <StatusDropdownSelector
                        selected={selectedStatuses}
                        setSelected={setSelectedStatuses}
                        options={statusOptions}
                        isMulti={true}
                        excludeMode={statusesExcluding}
                    />
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "end", textAlign: "end", gap: "0.2rem" }}>
                        <div {...getGeneralTooltipProps("includeExclude")} className="hover-text">Filter Factions/Tags:</div>
                        <div
                            className={`toggle-text ${factionTagsExcluding ? "red" : "green"}`}
                            onClick={() => setFactionTagsExcluding(p => !p)}
                        >
                            {factionTagsExcluding ? "Exclude" : "Include"}
                        </div>
                    </div>
                    <FactionDropdownSelector
                        selected={selectedFactionTags}
                        setSelected={setSelectedFactionTags}
                        options={tagOptions}
                        isMulti={true}
                        excludeMode={factionTagsExcluding}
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
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "end", textAlign: "end", gap: "0.2rem" }}>
                        <div {...getGeneralTooltipProps("includeExclude")} className="hover-text">Filter Mechanics:</div>
                        <div
                            className={`toggle-text ${mechanicsExcluding ? "red" : "green"}`}
                            onClick={() => setMechanicsExcluding(p => !p)}
                        >
                            {mechanicsExcluding ? "Exclude" : "Include"}
                        </div>
                    </div>
                    <MechanicDropdownSelector
                        selected={selectedMechanics}
                        setSelected={setSelectedMechanics}
                        options={mechanicOptions}
                        isMulti={true}
                        excludeMode={mechanicsExcluding}
                    />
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
                    <div />
                </div>
                <IconsSelector type={"column"} categories={["identityTier", "sinner", "status", "affinity", "skillType"]} values={filters} setValues={setFilters} />
            </div>
        </PageHeader>
        <HorizontalDivider />
        <IdentityList
            initIdentities={initIdentities}
            identities={identities}
            identitiesLoading={identitiesLoading}
            searchString={searchString}
            filters={filters}
            displayType={displayType}
            separateSinners={separateSinners}
            companyFilter={companyFilter}
            strictFiltering={strictFiltering}
            selectedStatuses={selectedStatuses}
            selectedFactionTags={selectedFactionTags}
            selectedSeasons={selectedSeasons}
            selectedMechanics={selectedMechanics}
            compareMode={compareMode}
        />
    </>;
}

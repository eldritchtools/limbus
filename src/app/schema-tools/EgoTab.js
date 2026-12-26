"use client";

import { useMemo, useState } from "react";

import { useData } from "../components/DataProvider";
import EgoIcon from "../components/icons/EgoIcon";
import KeywordIcon from "../components/icons/KeywordIcon";
import RarityIcon from "../components/icons/RarityIcon";
import NumberInput from "../components/objects/NumberInput";
import IconsSelector from "../components/selectors/IconsSelector";
import { keywordToIdMapping } from "../database/keywordIds";
import { affinities, egoRankMapping } from "../lib/constants";
import { buildSearchStrings, checkFilterMatch, filterByFilters } from "../lib/filter";

export default function EgoTab({ schemaData }) {
    const [egos, egosLoading] = useData("egos");
    const [altNames, altNamesLoading] = useData("alt_names");
    const [searchString, setSearchString] = useState("");
    const [filters, setFilters] = useState([]);
    const [ranks, setRanks] = useState(["ZAYIN", "TETH", "HE", "WAW"]);
    const [costs, setCosts] = useState(Array.from({ length: 7 }, () => 9));
    const [sortBy, setSortBy] = useState("id");

    const egosFiltered = useMemo(() => {
        if (egosLoading || altNamesLoading) return [];
        const combinedFilters = [...filters];
        if (ranks.length > 0) ranks.forEach(x => combinedFilters.push(["egoTier", x]));

        const objs = Object.entries(schemaData.egos).map(([id, obj]) =>
        ({
            id, ...obj,
            name: egos[id].name,
            sinnerId: egos[id].sinnerId,
            cost: egos[id].cost
        })
        );

        return filterByFilters(
            "schema",
            objs,
            combinedFilters,
            obj => {
                if (!ranks.includes(obj.rank)) return false;
                if (Object.entries(obj.cost).some(([aff, v]) => costs[keywordToIdMapping[aff] - 8] < v)) return false;
                return searchString.length === 0 || checkFilterMatch(searchString, buildSearchStrings(obj, altNamesLoading ? null : altNames));
            }
        )
            .sort((a, b) => {
                const idComp = a.sinnerId === b.sinnerId ? a.id.localeCompare(b.id) : a.sinnerId - b.sinnerId;
                const rank = [egoRankMapping[a.rank], egoRankMapping[b.rank]];
                if (sortBy === "rank") return rank[0] === rank[1] ? idComp : rank[1] - rank[0];
                if (sortBy === "id") return idComp;
            })

    }, [schemaData, egos, egosLoading, altNames, altNamesLoading, searchString, filters, ranks, costs, sortBy]);

    return <>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "1rem" }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, auto)", alignItems: "center", justifyContent: "center", gap: "0.5rem" }}>
                <span style={{ textAlign: 'end' }}>Search:</span>
                <input value={searchString} onChange={e => setSearchString(e.target.value)} placeholder="E.G.O Name" />

                <div style={{ display: "flex", flexDirection: "column", alignItems: "end" }}>
                    <span style={{ textAlign: "end" }}>Ranks:</span>
                    <div style={{ display: "flex", gap: "0.1rem" }}>
                        <button style={{ fontSize: "0.8rem" }} onClick={() => setRanks(["ZAYIN", "TETH", "HE", "WAW"])}>All</button>
                        <button style={{ fontSize: "0.8rem" }} onClick={() => setRanks([])}>None</button>
                    </div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.2rem" }}>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "0.2rem" }}>
                        {["ZAYIN", "TETH", "HE", "WAW"].map(x => <label key={x} style={{ display: "flex", alignItems: "center" }}>
                            <input type="checkbox" checked={ranks.includes(x)} onChange={e => {
                                if (e.target.checked) setRanks(p => [...p, x]);
                                else setRanks(p => p.filter(y => y !== x));
                            }} />
                            <RarityIcon rarity={x} style={{ height: "20px" }} />
                        </label>)}
                    </div>
                </div>

                <span style={{ textAlign: "end" }}>Max Costs:</span>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "0.1rem" }}>
                    {affinities.map((aff, i) => <div key={aff} style={{ display: "flex" }}>
                        <KeywordIcon id={aff} />
                        <NumberInput value={costs[i]} style={{ width: "3ch", textAlign: "center", padding: "2px" }}
                            onChange={x => setCosts(p => p.map((y, ind) => ind === i ? x : y))}
                        />
                    </div>)}
                    <button onClick={() => { setCosts(Array.from({ length: 7 }, () => 9)) }}>Default</button>
                </div>

                <span style={{ textAlign: "end" }}>Sort By:</span>
                <div style={{ display: "flex", flexDirection: "row", gap: "0.5rem", alignItems: "center", flexWrap: "wrap" }}>
                    <label>
                        <input type="radio" name="sortBy" value={"id"} checked={sortBy === "id"} onChange={e => setSortBy(e.target.value)} />
                        ID
                    </label>
                    <label>
                        <input type="radio" name="sortBy" value={"rank"} checked={sortBy === "rank"} onChange={e => setSortBy(e.target.value)} />
                        Rank
                    </label>
                </div>
            </div>

            <IconsSelector type={"column"} categories={["sinner", "status", "atkType", "affinity"]} values={filters} setValues={setFilters} />
        </div>

        <span style={{ fontSize: "1.2rem", fontWeight: "bold" }}>Results: {egosFiltered.length}</span>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(215px, 1fr))", justifyItems: "center", gap: "0.5rem", width: "100%" }}>
            {egosFiltered.map(ego => <div key={ego.id} style={{
                display: "flex", flexDirection: "column", alignItems: "center", gap: "0.2rem", width: "215px",
                border: "1px solid var(--primary-border-color)", borderRadius: "0.5rem", padding: "0.5rem", boxSizing: "border-box"
            }}>
                <RarityIcon rarity={ego.rank} style={{ height: "24px" }} />
                <EgoIcon id={ego.id} displayName={true} type="awaken" size={128} />
                <div style={{ display: "flex", gap: "0.2rem", flexWrap: "wrap", justifyContent: "center" }}>
                    <KeywordIcon id={ego.type} />
                    <KeywordIcon id={ego.affinity} />
                    {(ego.keywords ?? []).map(kw => <KeywordIcon key={kw} id={kw} />)}
                </div>
                <div style={{ display: "flex", gap: "0.2rem", flexWrap: "wrap", justifyContent: "center" }}>
                    {Object.entries(ego.cost).map(([aff, v]) => <div key={aff} style={{ display: "flex", alignItems: "center" }}>
                        <KeywordIcon id={aff} /> x{v}
                    </div>)}
                </div>
            </div>)}
        </div>
    </>
}
"use client";

import { useMemo, useState } from "react";

import styles from "./Pack.module.css";
import EgoIcon from "../components/icons/EgoIcon";
import IdentityIcon from "../components/icons/IdentityIcon";
import { checkFilterMatch } from "../lib/filter";

export default function PacksTab({ schemaData }) {
    const [searchString, setSearchString] = useState("");
    const [selectedPackId, setSelectedPackId] = useState(null);
    const selectedPack = schemaData.packs[selectedPackId];

    const packsFiltered = useMemo(() => {
        if (searchString.length > 0)
            return Object.entries(schemaData.packs)
                .filter(([, pack]) => checkFilterMatch(searchString, pack.label))
                .map(([id, pack]) => ({ id, ...pack }));

        return Object.entries(schemaData.packs).map(([id, pack]) => ({ id, ...pack }));
    }, [schemaData, searchString]);

    return <>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, auto)", alignItems: "center", justifyContent: "center", gap: "0.5rem" }}>
            <span style={{ textAlign: 'end' }}>Search:</span>
            <input value={searchString} onChange={e => setSearchString(e.target.value)} placeholder="Pack Name" />
        </div>

        <span className="sub-text">
            Packs may sometimes generate identities and E.G.O that do not belong to them.
        </span>

        {selectedPackId &&
            <div className="panel-container" style={{ alignItems: "center", gap: "0.5rem", maxWidth: "1600px" }}>
                <span style={{ fontSize: "1.2rem", fontWeight: "bold" }}>{selectedPack.label}</span>
                <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center" }}>
                    {(selectedPack.ids ?? []).map(id => <div key={id} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                        <IdentityIcon key={id} id={id} displayName={true} size={92} />
                        <span>Cost: {schemaData.ids[id].cost}</span>
                    </div>)}
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center" }}>
                    {(selectedPack.egos ?? []).map(id => <EgoIcon key={id} id={id} displayName={true} type="awaken" size={92} />)}
                </div>
            </div>
        }

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", justifyItems: "center", gap: "0.5rem", width: "100%" }}>
            {packsFiltered.map(pack => <div key={pack.id} className={styles.pack} onClick={() => setSelectedPackId(pack.id)}>
                <span style={{ fontSize: "1.2rem", fontWeight: "bold" }}>{pack.label}</span>
            </div>)}
        </div>
    </>
}
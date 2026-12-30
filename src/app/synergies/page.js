"use client";

import { useMemo } from "react";

import { useData } from "../components/DataProvider";
import EgoIcon from "../components/icons/EgoIcon";
import IdentityIcon from "../components/icons/IdentityIcon";
import NoPrefetchLink from "../components/NoPrefetchLink";
import DragContainer from "../components/objects/DragContainer";
import PageHeader from "../components/pageTemplates/PageHeader";
import PassiveCard from "../components/skill/PassiveCard";

function Synergy({ name, desc, ids }) {
    const toIcon = (id, tier) => {
        if (id[0] === '1')
            return <NoPrefetchLink key={id} href={`/identities/${id}`}>
                <IdentityIcon id={id} uptie={tier} displayName={true} displayRarity={true} displayUptie={true} size={92} style={{ pointerEvents: "none", borderRadius: "0.5rem" }} />
            </NoPrefetchLink>
        else if (id[0] === '2')
            return <NoPrefetchLink key={id} href={`/egos/${id}`}>
                <EgoIcon id={id} type={"awaken"} threadspin={tier} displayName={true} displayRarity={true} size={92} style={{ pointerEvents: "none", borderRadius: "0.5rem" }} />
            </NoPrefetchLink>

        return null;
    }

    return <div className="panel-container">
        <PassiveCard passive={{ name, desc }} noBorder={true} />
        <DragContainer>
            <div style={{ display: "flex", gap: "0.2rem" }}>{Object.entries(ids).map(([id, tier]) => toIcon(id, tier))}</div>
        </DragContainer>
    </div>
}

export default function SynergiesPage() {
    const [synergiesData, synergiesLoading] = useData("synergies");

    const [synergyMembers, synergiesCombined] = useMemo(() => {
        if (synergiesLoading) return [{}, {}];
        const synergyMembers = {};

        Object.entries(synergiesData.condition_ids).forEach(([id, data]) => {
            data.forEach(({ synergy_ids, tier }) => {
                synergy_ids.forEach(syn_id => {
                    if (!(syn_id in synergyMembers)) synergyMembers[syn_id] = {};
                    synergyMembers[syn_id][id] = tier;
                })
            })
        })

        const synergiesCombined = {};
        Object.entries(synergiesData.synergies).forEach(([id, data]) => {
            if (data.root_id) synergiesCombined[data.root_id].desc += `\n\n${data.desc}`;
            else synergiesCombined[id] = { name: data.name, desc: data.desc };
        })

        return [synergyMembers, synergiesCombined];
    }, [synergiesData, synergiesLoading]);

    return <div style={{ display: "flex", flexDirection: "column", width: "100%", gap: "1rem", justifyContent: "center" }}>
        <PageHeader
            title={"Synergies"}
            mainDesc={"Browse all Synergies."}
            subDesc={<>
                Browse the different Synergies in the game.
                <br/><br/>
                Filters and other additional features will be added once the game has more Synergies.
            </>}
        >
        </PageHeader>

        {!synergiesLoading && <>
            <div style={{ display: "flex", flexDirection: "column", alignSelf: "center", gap: "0.5rem", maxWidth: "1600px" }}>
                {Object.entries(synergiesCombined).map(([id, data]) =>
                    <Synergy key={id} name={data.name} desc={data.desc} ids={synergyMembers[id]} />
                )}
            </div>
        </>}
    </div>;
}

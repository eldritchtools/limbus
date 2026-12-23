import { useMemo } from "react";

import { useData } from "../DataProvider";
import BuildDisplayMenuCard from "./BuildDisplayMenuCard";
import { getSynergyTooltipProps } from "../tooltips/SynergyTooltip";

export default function Synergies({ build }) {
    const [synergiesData, synergiesLoading] = useData("synergies");
    const [egosData, egosLoading] = useData("egos_mini");

    const synergies = useMemo(() => {
        if (!build || synergiesLoading || egosLoading) return {};

        const deploymentStatus = Array.from({ length: 12 }, (x, i) => {
            const dep = build.deploymentOrder.findIndex(y => y === i + 1);
            return dep === -1 ? 2 : dep < build.activeSinners ? 0 : 1;
        });

        const synergyCounters = {};
        const addSynergyCount = (id, sinnerIndex, required = false) => {
            if (!(id in synergyCounters)) synergyCounters[id] = { active: 0, backup: 0, unused: 0, requiredActive: 0, requiredBackup: 0, requiredUnused: 0 };
            if (deploymentStatus[sinnerIndex] === 0) {
                synergyCounters[id].active += 1;
                if (required) synergyCounters[id].requiredActive += 1;
            } else if (deploymentStatus[sinnerIndex] === 1) {
                synergyCounters[id].backup += 1;
                if (required) synergyCounters[id].requiredBackup += 1;
            } else if (deploymentStatus[sinnerIndex] === 2) {
                synergyCounters[id].unused += 1;
                if (required) synergyCounters[id].requiredUnused += 1;
            }
        }

        const getUptie = sinnerIndex => {
            const uptie = build.identityUpties?.[sinnerIndex];
            return !uptie || uptie === '' ? 4 : uptie;
        }

        build.identityIds.forEach((id, sinnerIndex) => {
            if (!id) return;

            const synData = synergiesData.condition_ids[id];
            if (!synData) return;

            synData.forEach(({ synergy_ids, tier }) => {
                if (tier > getUptie(sinnerIndex)) return;
                synergy_ids.forEach(synId => {
                    addSynergyCount(synId, sinnerIndex, (synergiesData.synergies[synId].required_ids ?? []).includes(String(id)));
                })
            });
        });

        const getThreadspin = (egoId, sinnerIndex, egoIndex) => {
            const threadspin = build.egoThreadspins?.[sinnerIndex]?.[egoIndex];
            return !threadspin || threadspin === '' ? (egosData[egoId].maxThreadspin ?? 4) : threadspin;
        }

        build.egoIds.forEach((egos, sinnerIndex) => {
            egos.forEach((id, egoIndex) => {
                const synData = synergiesData.condition_ids[id];
                if (!synData) return;

                synData.forEach(({ synergy_ids, tier }) => {
                    if (tier > getThreadspin(id, sinnerIndex, egoIndex)) return;
                    synergy_ids.forEach(synId => {
                        addSynergyCount(synId, sinnerIndex, (synergiesData.synergies[synId].required_ids ?? []).includes(String(id)));
                    })
                });
            });
        });

        const synergies = {};
        Object.entries(synergyCounters).forEach(([id, cnts]) => {
            const synData = synergiesData.synergies[id];
            const requiredCount = (synData.required_ids ?? []).length;
            if (synData.condition_type === "active") {
                if (cnts.active >= synData.condition_count && cnts.requiredActive >= requiredCount) synergies[id] = true;
                else if (
                    cnts.active + cnts.backup >= synData.condition_count &&
                    cnts.requiredActive + cnts.requiredBackup >= requiredCount
                ) synergies[id] = false;
            } else if (synData.condition_type === "any") {
                if (
                    cnts.active + cnts.backup + cnts.unused >= synData.condition_count &&
                    cnts.requiredActive + cnts.requiredBackup + cnts.requiredUnused >= requiredCount
                ) synergies[id] = true;
            }
        });

        return synergies;
    }, [build, synergiesData, synergiesLoading, egosData, egosLoading]);

    if (synergiesLoading || Object.keys(synergies).length === 0) return null;

    return <BuildDisplayMenuCard width={"210px"} height={"255px"}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "start", height: "100%", width: "100%", gap: ".2rem" }}>
            <h4 style={{ margin: 0, textAlign: "center", width: "100%" }}>Active Synergies</h4>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "start", width: "100%", gap: "0.2rem", overflowY: "auto" }}>
                {Object.entries(synergies)
                    .sort((a, b) => Number(a[0]) - Number(b[0]))
                    .map(([id, active]) =>
                        <div key={id}
                            style={{ filter: active ? null : "brightness(0.6)", fontSize: "0.9rem", fontWeight: "bold" }}
                            {...getSynergyTooltipProps(id)}
                        >
                            • ({synergiesData.synergies[id].condition_count}) {synergiesData.synergies[id].name}
                        </div>
                    )
                }
            </div>
        </div>
    </BuildDisplayMenuCard>;
}

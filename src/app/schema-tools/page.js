"use client";

import { useState } from "react";

import EgoTab from "./EgoTab";
import IdentityTab from "./IdentityTab";
import PacksTab from "./PacksTab";
import PassTab from "./PassTab";
import { useData } from "../components/DataProvider";
import { HorizontalDivider } from "../components/objects/Dividers";
import { LoadingContentPageTemplate } from "../components/pageTemplates/ContentPageTemplate";
import PageHeader from "../components/pageTemplates/PageHeader";


export default function SchemaDataPage() {
    const [schemaData, schemaDataLoading] = useData("schema");
    const [tab, setTab] = useState("ids");

    if (schemaDataLoading) return <LoadingContentPageTemplate />;

    return <div style={{ display: "flex", flexDirection: "column", width: "100%", gap: "1rem", alignItems: "center" }}>
        <PageHeader
            title={"Schema Tools"}
            mainDesc={"Browse information or use tools relating to Schemacraft."}
            subDesc={<>
                Browse costs, keywords, and tags for identities and what identities appear in packs or go to the Battle Pass tab to use the achievements tracker.
            </>}
        >
            <div style={{ display: "flex", marginTop: "0.5rem", marginBottom: "1rem", gap: "1rem", justifyContent: "center" }}>
                <div className={`tab-header ${tab === "ids" ? "active" : ""}`} onClick={() => setTab("ids")}>Identities</div>
                <div className={`tab-header ${tab === "egos" ? "active" : ""}`} onClick={() => setTab("egos")}>E.G.O</div>
                <div className={`tab-header ${tab === "packs" ? "active" : ""}`} onClick={() => setTab("packs")}>Packs</div>
                <div className={`tab-header ${tab === "pass" ? "active" : ""}`} onClick={() => setTab("pass")}>Battle Pass</div>
            </div>
        </PageHeader>

        <HorizontalDivider />

        {tab === "ids" && <IdentityTab schemaData={schemaData} />}
        {tab === "egos" && <EgoTab schemaData={schemaData} />}
        {tab === "packs" && <PacksTab schemaData={schemaData} />}
        {tab === "pass" && <PassTab />}
    </div>;
}

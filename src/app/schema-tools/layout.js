import JsonLd, { getWebPageSchema } from "../lib/jsonLd";

const name = "Schema Tools";
const desc = "Browse data or use tools relevant to Limbus Company Schemacraft.";
const path = "/schema-tools";

export const metadata = {
    title: name,
    description: desc,
    alternates: {
        canonical: path
    },
    openGraph: {
        title: name,
        description: desc,
        url: path,
        type: "website",
    },

    twitter: {
        card: "summary",
        title: name,
        description: desc
    }
};

const schema = {
    "@context": "https://schema.org",
    "@graph": [
        getWebPageSchema({
            title: name,
            description: desc,
            url: `https://limbus.eldritchtools.com${path}`
        })
    ]
};

export default function SchemaDataLayout({ children }) {
    return <>
        <JsonLd data={schema} />
        {children}
    </>
}
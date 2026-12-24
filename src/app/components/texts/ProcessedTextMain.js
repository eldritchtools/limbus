import { TextWithStatuses } from "@/app/lib/statusReplacement";

const tagMap = {
    style: ({ value, children, key }) => <span key={key}>{children}</span>,
    color: ({ value, children, key }) => <span key={key} style={{ color: value }}>{children}</span>,
    mark: ({ value, children, key }) => <span key={key} style={{ backgroundColor: value }}>{children}</span>,
    size: ({ value, children, key }) => <span key={key} style={{ fontSize: `${Number(value.replace("%", "")) / 100}rem` }}>{children}</span>,
    b: ({ children, key }) => <span key={key} style={{ fontWeight: "bold" }}>{children}</span>,
    i: ({ children, key }) => <span key={key} style={{ fontStyle: "italic" }}>{children}</span>,
    u: ({ children, key }) => <span key={key} style={{ textDecoration: "underline" }}>{children}</span>,
    s: ({ children, key }) => <span key={key} style={{ textDecoration: "line-through" }}>{children}</span>,
    // 
    Bloodfiend: ({ children, key }) => <span key={key}>{`<Bloodfiend>`}{children}</span>,
    Bloodbag: ({ children, key }) => <span key={key}>{`<Bloodbag>`}{children}</span>,
    "La Manchaland[TabExplain]": ({ children, key }) => <span key={key}>{`<La Manchaland>`}{children}</span>,
    "Lake Entity": ({ children, key }) => <span key={key}>{`<Lake Entity>`}{children}</span>,
    "District 8 Sweepers": ({ children, key }) => <span key={key}>{`<District 8 Sweepers>`}{children}</span>,
    "District 8 Sweepers [Interpreted]": ({ children, key }) => <span key={key}>{`<District 8 Sweepers [Interpreted]>`}{children}</span>,
    "H Corp.": ({ children, key }) => <span key={key}>{`<H Corp.>`}{children}</span>,
    "Heishou Pack": ({ children, key }) => <span key={key}>{`<Heishou Pack>`}{children}</span>,
    "Jia Family": ({ children, key }) => <span key={key}>{`<Jia Family>`}{children}</span>,
    "Those Who Govern": ({ children, key }) => <span key={key}>{`<Those Who Govern>`}{children}</span>,
    "Those Who Attend": ({ children, key }) => <span key={key}>{`<Those Who Attend>`}{children}</span>,
    "East": ({ children, key }) => <span key={key}>{`<East>`}{children}</span>,
    "Le Noir": ({ children, key }) => <span key={key}>{`<Le Noir>`}{children}</span>,
    "Le Rouge": ({ children, key }) => <span key={key}>{`<Le Rouge>`}{children}</span>,
    "Sisyphe": ({ children, key }) => <span key={key}>{`<Sisyphe>`}{children}</span>,
};

function parseToTree(input) {
    let i = 0;
    let keyCounter = 0;

    const root = {
        type: "root",
        children: []
    };

    const stack = [root];

    const current = () => stack[stack.length - 1];

    while (i < input.length) {
        if (input.startsWith("</", i)) {
            const match = input.slice(i).match(/^<\/([a-zA-Z0-9]+)>/);

            if (!match) {
                i++;
                continue;
            }

            const tagName = match[1];
            i += match[0].length;

            for (let j = stack.length - 1; j >= 0; j--) {
                if (stack[j].name === tagName) {
                    stack.length = j;
                    break;
                }
            }

            continue;
        }

        if (input[i] === "<") {
            const match = input.slice(i).match(
                /^<([a-zA-Z0-9\[\]. ]+)(?:=([^\s>]+)|((?:\s+[a-zA-Z0-9\[\] ]+=[^\s>]+)*))\s*>/
            );

            if (!match) {
                i++;
                continue;
            }

            const [, name, singleValue, attrString] = match;
            i += match[0].length;

            let value = null;

            if (singleValue) value = singleValue;

            if (attrString) {
                const m = attrString.match(/([a-zA-Z0-9]+)=([^\s>]+)/);
                if (m) value = m[2];
            }

            const node = {
                type: "tag",
                name,
                value,
                children: [],
                key: keyCounter++
            };

            current().children.push(node);
            stack.push(node);

            continue;
        }

        let textEnd = input.indexOf("<", i);
        if (textEnd === -1) textEnd = input.length;

        const text = input.slice(i, textEnd);
        i = textEnd;

        if (text) {
            current().children.push({
                type: "text",
                text,
                key: keyCounter++
            });
        }
    }

    return root.children;
}

function renderNodes(nodes, options = {}) {
    const {
        statuses, skillTags,
        enableTooltips = true,
        iconStyleOverride = {},
        nameStyleOverride = {},
        allowReplacement = true,
        textOnly = false
    } = options;

    function render(node) {
        if (node.type === "text") {
            if (allowReplacement)
                return <TextWithStatuses
                    key={node.key}
                    statuses={statuses}
                    skillTags={skillTags}
                    templateText={node.text}
                    includeTooltips={enableTooltips}
                    iconStyleOverride={iconStyleOverride}
                    nameStyleOverride={nameStyleOverride}
                />;
            else
                return node.text
        }

        const children = (node.children || []).map(render);

        if (textOnly) return children.join("");

        const renderer = tagMap[node.name];

        if (renderer) {
            return renderer({
                value: node.value,
                children,
                key: node.key
            });
        }

        return <span key={node.key} data-tag={node.name}>
            {children}
        </span>
    }

    return nodes.map(render);
}

function parse(input, options) {
    const tree = parseToTree(input, options.textOnly);
    return renderNodes(tree, options);
}

export default function ProcessedTextMain({ statuses, skillTags, text, enableTooltips = true, iconStyleOverride = {}, nameStyleOverride = {}, allowReplacement = true }) {
    return <span style={{ display: "inline", whiteSpace: "pre-wrap" }}>
        {parse(text, { statuses, skillTags, enableTooltips, iconStyleOverride, nameStyleOverride, allowReplacement })}
    </span>;
}

export function processText(text) {
    return parse(text, { enableTooltips: false, allowReplacement: false, textOnly: true })[0];
}
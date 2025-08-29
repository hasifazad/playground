function tokenizeTemplate(template) {
    const tokens = [];
    let i = 0;

    while (i < template.length) {
        if (template[i] === "{" && template[i + 1] === "{") {
            let j = i + 2;
            while (!(template[j] === "}" && template[j + 1] === "}")) j++;
            const content = template.slice(i + 2, j).trim();
            if (content.startsWith("#each")) {
                tokens.push({ type: "LOOP_START", value: content.replace("#each", "").trim() });
            } else if (content === "/each") {
                tokens.push({ type: "LOOP_END" });
            } else if (content.startsWith("#if")) {
                tokens.push({ type: "IF_START", value: content.replace("#if", "").trim() });
            } else if (content === "/if") {
                tokens.push({ type: "IF_END" });
            } else {
                tokens.push({ type: "PLACEHOLDER", value: content });
            }
            i = j + 2;
        } else {
            // Regular text until next {{
            let j = i;
            while (!(template[j] === "{" && template[j + 1] === "{") && j < template.length) j++;
            const text = template.slice(i, j);
            tokens.push({ type: "TEXT", value: text });
            i = j;
        }
    }

    return tokens;
}

function parseTemplate(tokens) {
    let i = 0;

    function walk() {
        const nodes = [];

        while (i < tokens.length) {
            const token = tokens[i];

            if (token.type === "TEXT" || token.type === "PLACEHOLDER") {
                nodes.push(token);
                i++;
            } else if (token.type === "LOOP_START") {
                i++;
                const children = walk();
                nodes.push({ type: "LOOP", variable: token.value, children });
            } else if (token.type === "LOOP_END") {
                i++;
                return nodes;
            } else if (token.type === "IF_START") {
                i++;
                const children = walk();
                nodes.push({ type: "IF", condition: token.value, children });
            } else if (token.type === "IF_END") {
                i++;
                return nodes;
            } else {
                i++;
            }
        }

        return nodes;
    }

    return { type: "TEMPLATE_ROOT", children: walk() };
}


function renderTemplateAST(ast, data) {
    function renderNodes(nodes, context) {
        let result = "";

        for (const node of nodes) {
            if (node.type === "TEXT") {
                result += node.value;
            } else if (node.type === "PLACEHOLDER") {
                // Look up value in context
                const value = context[node.value];
                result += value !== undefined ? value : "";
            } else if (node.type === "IF") {
                const condition = context[node.condition];
                if (condition) {
                    result += renderNodes(node.children, context);
                }
            } else if (node.type === "LOOP") {
                const items = context[node.variable];
                if (Array.isArray(items)) {
                    for (const item of items) {
                        result += renderNodes(node.children, item);
                    }
                }
            }
        }

        return result;
    }

    return renderNodes(ast.children, data);
}


const template = `
<div class="container">
  <h1>{{head}}</h1>
  {{#if show}}
  <ul>
    {{#each item}}
      <li>{{name}}</li>
    {{/each}}
  </ul>
  {{/if}}
</div>
`;

const tokens = tokenizeTemplate(template);
const ast = parseTemplate(tokens);

const data = {
    head: "My SSR Page",
    show: true,
    item: [
        { name: "Item 1" },
        { name: "Item 2" },
        { name: "Item 3" }
    ]
};

const html = renderTemplateAST(ast, data);
console.log(html);

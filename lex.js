function tokenizeHTML(input) {
    const tokens = [];
    let i = 0;

    while (i < input.length) {
        if (input[i] === "<") {
            let j = i;
            while (input[j] !== ">" && j < input.length) j++;
            tokens.push({ type: "TAG", value: input.slice(i, j + 1) });
            i = j + 1;
        } else {
            let j = i;
            while (input[j] !== "<" && j < input.length) j++;
            const text = input.slice(i, j).trim();
            if (text) tokens.push({ type: "TEXT", value: text });
            i = j;
        }
    }

    return tokens;
}

// Very basic parser to convert tokens to AST
function parseHTML(tokens) {
    let i = 0;

    function walk() {
        const token = tokens[i];

        if (token.type === "TEXT") {
            i++;
            return { type: "Text", value: token.value };
        }

        if (token.type === "TAG") {
            if (token.value.startsWith("</")) return null;

            const tagMatch = token.value.match(/^<(\w+)/);
            const tagName = tagMatch[1];
            const element = { type: "HTMLElement", tagName, attributes: {}, children: [] };

            const attrRegex = /(\w+)="([^"]+)"/g;
            let attrMatch;
            while ((attrMatch = attrRegex.exec(token.value))) {
                element.attributes[attrMatch[1]] = attrMatch[2];
            }

            i++;
            while (i < tokens.length) {
                if (tokens[i].type === "TAG" && tokens[i].value === `</${tagName}>`) {
                    i++;
                    break;
                }
                const child = walk();
                if (child) element.children.push(child);
            }

            return element;
        }
    }

    const ast = { type: "HTMLRoot", children: [] };
    while (i < tokens.length) {
        const node = walk();
        if (node) ast.children.push(node);
    }

    return ast;
}

// Test
const htmlCode = `
<div class="container">
  <h1>Hello</h1>
  <p>World</p>
</div>
`;

const tokens = tokenizeHTML(htmlCode);
console.log("Tokens:", tokens);

const ast = parseHTML(tokens);
console.log("AST:", JSON.stringify(ast, null, 2));

let { parse } = require("@babel/parser");
let { generate } = require("@babel/generator");



const code = "<div>example</div>";
const ast = parse(code, { plugins: ["jsx"] });

console.log(ast);


const output = generate(ast)

console.log(output);


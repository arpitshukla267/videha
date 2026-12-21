const fs = require("fs");

const file = process.argv[2];
if (!file) {
  console.log("Usage: node fix-orders.cjs path/to/OrdersPage.tsx");
  process.exit(1);
}

let code = fs.readFileSync(file, "utf8");
if (code.includes('id="orders-header"')) {
  console.log("Fix pehle se laga hua hai.");
  process.exit(0);
}

const style = `
      <style>{\`
        #orders-header { display: flex !important; flex-direction: column !important; align-items: stretch !important; justify-content: flex-start !important; width: 100% !important; max-width: none !important; height: auto !important; min-height: 0 !important; margin: 0 !important; padding: 0 0 24px !important; text-align: left !important; }
        #orders-toolbar, #orders-filters { width: 100% !important; max-width: none !important; min-height: 0 !important; margin: 0 !important; padding: 0 !important; }
        #orders-toolbar { display: flex !important; flex-direction: row !important; flex-wrap: wrap !important; align-items: flex-end !important; justify-content: space-between !important; }
        #orders-filters { display: grid !important; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)) !important; }
      \`}</style>`;

function replace(find, put) {
  if (!code.includes(find)) {
    console.log("Ye line nahi mili, file badli nahi gayi:\n" + find);
    process.exit(1);
  }
  code = code.replace(find, () => put);
}

const root =
  '<div className="p-6 sm:p-8 space-y-6" style={{ backgroundColor: PAPER }}>';
replace(root, root + style);

for (const [id, classes] of [
  ["orders-header", "flex flex-col gap-5 pb-6 border-b"],
  [
    "orders-toolbar",
    "flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4",
  ],
  ["orders-filters", "grid grid-cols-1 sm:grid-cols-3 gap-3"],
]) {
  replace(
    `<div className="${classes}"`,
    `<div id="${id}" className="${classes}"`,
  );
}

fs.writeFileSync(file + ".bak", fs.readFileSync(file));
fs.writeFileSync(file, code);
console.log("Ho gaya. Purani file yahan hai: " + file + ".bak");

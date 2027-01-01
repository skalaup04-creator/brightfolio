const { renderGuide } = require("./service-guide.cjs");
const guide = require("../src/lib/signage-guide.json");
module.exports = { render: (folder) => renderGuide(folder, "signage", guide) };

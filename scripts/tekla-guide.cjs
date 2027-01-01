// Preserve the existing Tekla export entry point.
const { renderGuide } = require("./service-guide.cjs");
const guide = require("../src/lib/tekla-guide.json");
module.exports = { render: (folder) => renderGuide(folder, "tekla-structures", guide) };

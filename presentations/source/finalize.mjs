import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const { SKILL_DIR, RUNTIME_PYTHON } = process.env;
const dir = path.resolve(process.env.W || "output/bsp-talk");
const tools = path.join(SKILL_DIR, "container_tools");
const { finalizePresentation } = await import(
  pathToFileURL(path.join(tools, "artifact_tool_utils.mjs")).href
);
const release = path.join(dir, process.argv[2] || "release");
await fs.mkdir(release);
const tableOwners = [2, 3, 4, 5, 6, 8];
const finalPath = path.join(release, "BSP_Final_Presentation.pptx");
await finalizePresentation({
  explicitTotalSlideCount: 10,
  requiredNativeTableOwnerSlides: tableOwners,
  requiredNativeChartOwnerSlides: [3, 4, 5, 6, 8],
  materializeLiteralChartWorkbooks: true,
  workspaceDir: dir,
  candidatePath: path.join(dir, "draft.pptx"),
  finalPath,
  fontPolicy: { basis: "design", families: ["Arial", "Georgia"] },
  pythonExecutable: RUNTIME_PYTHON,
  integrityValidatorPath: path.join(tools, "inspect_presentation_package_integrity.py"),
  layoutValidatorPath: path.join(tools, "inspect_presentation_layout_geometry.py"),
  layoutArgs: [
    "--expected-slide-size-emu",
    "12192000,6858000",
    "--validate-bullet-geometry",
    "--validate-heading-fit",
    ...tableOwners.flatMap((n) => ["--require-native-table-slide", String(n)]),
  ],
  verifyArtifactToolImport: true,
  receiptPath: release + ".validation.json",
});
console.log(finalPath);

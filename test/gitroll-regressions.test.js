// Regression checks for GitRoll scan 7KG4Iqv7VlORuwEd6AIs (oemasync/employee-cms).
// The app is an interactive CLI wired to MySQL/inquirer at require time, so these
// tests assert the static properties the scan flagged, plus syntax validity.
// Run: node --test test/gitroll-regressions.test.js
"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const source = fs.readFileSync(path.join(__dirname, "..", "index.js"), "utf8");

test("index.js parses", () => {
    execFileSync(process.execPath, ["--check", path.join(__dirname, "..", "index.js")]);
});

test("no var declarations (45 CRITICAL)", () => {
    assert.doesNotMatch(source, /(^|\s)var\s/);
});

test("no classic index loops (9 MINOR for-of)", () => {
    assert.doesNotMatch(source, /for\s*\(\s*(let|const|var)\s+\w+\s*=\s*0\s*;/);
});

test("no bogus constructor call (1 CRITICAL + 1 MAJOR)", () => {
    assert.doesNotMatch(source, /new\s+exec\s*\(/);
    assert.match(source, /^exec\(\);/m);
});

test("deep callbacks extracted to named helpers (4 CRITICAL nesting)", () => {
    for (const name of ["showEmployeesByRole", "insertEmployeeWithRole", "promptForNewRole", "applyRoleUpdate", "promptForNewManager", "applyManagerUpdate"]) {
        assert.match(source, new RegExp("function " + name + "\\("), name);
    }
});

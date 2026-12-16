#!/usr/bin/env node
/* Reject a price file that would blank or misquote the live board.
   A normal weekly update (price edits, added and removed models, new photo
   names) still passes. Exit 0 on success, 1 on a bad file. */
var fs = require("fs");
var path = require("path");
var validate = require("../validate.js");

function fail(messages) {
  messages.forEach(function (message) { console.error(message); });
  process.exit(1);
}

function checkFile(file) {
  var text;
  try {
    text = fs.readFileSync(file, "utf8");
  } catch (err) {
    fail([file + ": " + err.message]);
  }
  var data;
  try {
    data = JSON.parse(text);
  } catch (err) {
    fail([file + ": not valid JSON (" + err.message + ")."]);
  }
  var errors = validate(data);
  if (errors.length) fail(errors.map(function (message) { return file + ": " + message; }));
  console.log(file + ": " + data.tvs.length + " TVs, checked " + data.checked);
}

function selfTest() {
  var good = {
    checked: "Dec 16, 2026",
    tvs: []
  };
  for (var i = 0; i < 50; i++) {
    good.tvs.push({
      brand: "Sony",
      model: "M" + i,
      size: 55,
      tech: "LED",
      series: "Test",
      bb: 500,
      ours: 475
    });
  }
  if (validate(good).length) fail(["self-test: a complete catalog was rejected."]);

  var cases = [
    ["not json object", []],
    ["our price above comparison", (function () {
      var copy = JSON.parse(JSON.stringify(good));
      copy.tvs[0].ours = 800;
      return copy;
    })()],
    ["placeholder title", (function () {
      var copy = JSON.parse(JSON.stringify(good));
      copy.tvs[0].series = "OLED evo - model to confirm";
      return copy;
    })()],
    ["duplicate model", (function () {
      var copy = JSON.parse(JSON.stringify(good));
      copy.tvs[1].model = copy.tvs[0].model;
      return copy;
    })()],
    ["too few tvs", { checked: "Dec 16, 2026", tvs: good.tvs.slice(0, 3) }],
    ["missing price", (function () {
      var copy = JSON.parse(JSON.stringify(good));
      delete copy.tvs[0].ours;
      return copy;
    })()]
  ];
  cases.forEach(function (pair) {
    if (!validate(pair[1]).length) fail(["self-test did not reject: " + pair[0]]);
  });
  console.log("self-test: bad files rejected, good file accepted");
}

var args = process.argv.slice(2);
if (args.indexOf("--self-test") !== -1) selfTest();
var files = args.filter(function (arg) { return arg !== "--self-test"; });
if (!files.length && args.indexOf("--self-test") === -1) {
  files = ["data.json", "data.good.json"].map(function (name) {
    return path.join(__dirname, "..", name);
  });
}
files.forEach(checkFile);

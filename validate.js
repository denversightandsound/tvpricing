/* Shared price-file check. Used by the page and by scripts/validate-data.js. */
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.dssValidate = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  var MIN_TVS = 50;
  var MAX_TVS = 400;
  var MIN_PRICE = 40;
  var MAX_PRICE = 100000;

  function isNum(v) {
    return typeof v === "number" && isFinite(v);
  }

  function money(v) {
    return "$" + Number(v).toFixed(2);
  }

  function validate(data) {
    var errors = [];
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      return ["Price file must be an object with checked and tvs."];
    }
    if (typeof data.checked !== "string" || !data.checked.trim() || data.checked.length > 60) {
      errors.push("checked must be a short non-empty date string.");
    }
    if (!Array.isArray(data.tvs)) {
      errors.push("tvs must be an array.");
      return errors;
    }
    if (data.tvs.length < MIN_TVS || data.tvs.length > MAX_TVS) {
      errors.push("tvs has " + data.tvs.length + " rows; expected " + MIN_TVS + " to " + MAX_TVS + ".");
    }
    var seen = {};
    data.tvs.forEach(function (row, i) {
      var where = row && row.model ? String(row.model) : "row " + (i + 1);
      if (!row || typeof row !== "object" || Array.isArray(row)) {
        errors.push(where + ": each TV must be an object.");
        return;
      }
      ["brand", "model", "series", "tech"].forEach(function (key) {
        if (typeof row[key] !== "string" || !row[key].trim()) errors.push(where + ": missing " + key + ".");
      });
      if (typeof row.model === "string") {
        if (row.model.length > 40 || !/^[A-Za-z0-9][A-Za-z0-9._+-]*$/.test(row.model)) {
          errors.push(where + ": model has unexpected characters.");
        }
        if (seen[row.model]) errors.push(where + ": duplicate model.");
        seen[row.model] = true;
      }
      if (!isNum(row.size) || Math.round(row.size) !== row.size || row.size < 20 || row.size > 130) {
        errors.push(where + ": size must be a whole number from 20 to 130.");
      }
      ["bb", "ours"].forEach(function (key) {
        if (!isNum(row[key]) || row[key] < MIN_PRICE || row[key] > MAX_PRICE) {
          errors.push(where + ": " + key + " must be a price from " + money(MIN_PRICE) + " to " + money(MAX_PRICE) + ".");
        }
      });
      if (isNum(row.bb) && isNum(row.ours) && row.ours > row.bb + 0.009) {
        errors.push(where + ": our price " + money(row.ours) + " is above the comparison price " + money(row.bb) + ".");
      }
      if (row.src != null && (typeof row.src !== "string" || !row.src.trim() || row.src.length > 40)) {
        errors.push(where + ": src must be a short retailer name.");
      }
      if (row.img != null) {
        if (typeof row.img !== "string" || row.img.length > 80 || /[\\/]|\.\./.test(row.img)) {
          errors.push(where + ": img must be a file name without a folder.");
        }
      }
      if (row.details != null) {
        if (!Array.isArray(row.details) || row.details.some(function (d) { return typeof d !== "string" || d.length > 400; })) {
          errors.push(where + ": details must be a list of short sentences.");
        }
      }
      var blob = [row.series, row.model].concat(row.details || []).join(" ");
      if (/to confirm|\btodo\b|\btbd\b|fixme/i.test(blob)) {
        errors.push(where + ": placeholder text is still in the card (\"" + String(row.series) + "\").");
      }
    });
    return errors;
  }

  return validate;
});

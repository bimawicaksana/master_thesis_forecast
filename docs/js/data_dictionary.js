(() => {
  const sources = [
    ["unctad-trade", "UNCTAD trade and transport", /UNCTAD(?! LSBCI)/i],
    ["unctad-connectivity", "UNCTAD liner shipping connectivity", /UNCTAD LSBCI/i],
    ["fao", "FAOSTAT Food Balance Sheets", /\bFAO\b/i],
    ["world-bank", "World Bank", /World Bank/i],
    ["cepii", "CEPII Gravity", /CEPII/i],
    ["fbx", "Freightos Baltic Index", /Freightos/i],
    ["bdi", "Baltic Dry Index", /Baltic Dry Index/i]
  ];

  const count = document.getElementById("variableCount");
  const error = document.getElementById("dictionaryError");
  const source = document.getElementById("dictionarySource");
  const clear = document.getElementById("clearDictionaryFilters");
  const matches = document.getElementById("dictionaryMatches");
  const table = document.getElementById("dictionaryTable");
  const codes = document.getElementById("cerealCodes");

  for (const [code, name] of Object.entries(CerealProducts.names)) {
    const item = document.createElement("li");
    item.textContent = `${code} — ${name}`;
    codes.append(item);
  }

  function showError(message) {
    count.textContent = "Unavailable";
    error.textContent = message;
    error.hidden = false;
  }

  if (!window.Papa || !window.jQuery?.fn?.DataTable) {
    showError("The interactive dictionary could not start. You can still download the CSV.");
    return;
  }

  Papa.parse("data/data_dictionary.csv", {
    download: true,
    header: true,
    skipEmptyLines: true,
    complete({data, errors, meta}) {
      if (errors.length || !data.length || !meta.fields?.includes("Source")) {
        showError("The dictionary could not be read. You can still download the CSV.");
        return;
      }

      for (const [id, label] of sources) source.add(new Option(label, id));
      const requested = new URLSearchParams(location.search).get("source");
      source.value = sources.some(([id]) => id === requested) ? requested : "";

      // Match every contributor recorded in Source, including joint and derived fields.
      $.fn.dataTable.ext.search.push((settings, _cells, _index, row) => {
        if (settings.nTable !== table || !source.value) return true;
        return sources.find(([id]) => id === source.value)[2].test(row.Source);
      });

      count.textContent = data.length.toLocaleString();
      const grid = $(table).DataTable({
        data,
        columns: meta.fields.map(field => ({
          title: field, data: field, render: $.fn.dataTable.render.text()
        })),
        scrollX: true,
        paging: true,
        pageLength: 25,
        deferRender: true
      });

      function showMatches() {
        const label = source.selectedOptions[0].textContent;
        const matching = grid.rows({search: "applied"}).count();
        matches.textContent = `${label} · ${matching} of ${data.length} variables`;
        clear.disabled = !source.value && !grid.search();
      }

      function applySource() {
        const url = new URL(location.href);
        if (source.value) url.searchParams.set("source", source.value);
        else url.searchParams.delete("source");
        history.replaceState(history.state, "", url);
        grid.draw();
      }

      source.disabled = false;
      source.addEventListener("change", applySource);
      clear.addEventListener("click", () => {
        source.value = "";
        grid.search("");
        applySource();
        source.focus();
      });
      grid.on("draw", showMatches);
      showMatches();
    },
    error() {
      showError("The dictionary could not be loaded. You can still download the CSV.");
    }
  });
})();

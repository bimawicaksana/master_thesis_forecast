# Maritime Cereal Trade Research Dashboard

This public research showcase accompanies **Segmentation and Forecasting of Maritime Cereal Trade for Food Security: A Bilateral Gravity–Machine Learning Framework**, a master’s thesis defended by Bima Surya Wicaksana at KEDGE Business School in 2026 under the supervision of Prof. Pierre Cariou. The empirical work covers eight cereal product categories and examines maritime trade in the broader context of agri-food trade and food security.

## Live dashboard

- [Home](https://bimawicaksana.github.io/master_thesis_forecast/)
- [Segmentation](https://bimawicaksana.github.io/master_thesis_forecast/segmentation.html)
- [Transport Cost](https://bimawicaksana.github.io/master_thesis_forecast/transport_cost_model.html)
- [Trade Flow](https://bimawicaksana.github.io/master_thesis_forecast/trade_flow_model.html)
- [Forecast Simulation](https://bimawicaksana.github.io/master_thesis_forecast/forecast_simulation.html)
- [Bilateral Panel](https://bimawicaksana.github.io/master_thesis_forecast/data_panel_overview.html) and [Data Dictionary](https://bimawicaksana.github.io/master_thesis_forecast/data_dictionary.html)
- [About the Research](https://bimawicaksana.github.io/master_thesis_forecast/about_research.html)

## Research framework

Historical segmentation describes importer exposure using a food-gap indicator and maritime cost intensity. The transport-cost module estimates shipping expenditure per ton. The trade-flow module uses transport cost with bilateral gravity, economic and food-system variables to model traded volumes. The forecast module applies specified shocks, estimates the transport-cost response and passes those estimates to the trade-flow model. It compares each saved case with its matching baseline.

## Repository and data access

| Path | Contents |
| --- | --- |
| [docs/](docs/) | Static GitHub Pages site, browser scripts, styling and logo assets |
| [docs/data/](docs/data/) | Published dashboard results, processed bilateral panel CSV and metadata CSV |
| [research-repository/](research-repository/) | Four research notebooks, environment requirements and a historical simulation directory with source code, configurations and selected model and processed artifacts |
| [RESEARCH_BACKLOG.md](RESEARCH_BACKLOG.md) | Open scientific, reproducibility and dashboard development work |

The public panel contains 62,606 observations dated 2016–2021. It combines UNCTAD bilateral trade, maritime transport and liner shipping connectivity data, FAO Food Balance Sheets, World Bank economic data, CEPII gravity variables and freight-market indicators. The panel and dictionary can be downloaded from their dashboard pages. A complete set of the original source extracts and mapping files is unavailable in the repository. Consult the originating providers for source access and terms, and the [data dictionary](https://bimawicaksana.github.io/master_thesis_forecast/data_dictionary.html) for field-level provenance.

## Interpretation and reproducibility

- Only 30 of 166 countries have finite values for both 2021 segmentation indicators. The original output includes classifications for incomplete records. Treat incomplete indicators as unavailable evidence.
- Transport-cost results use different target scales and evaluation designs. Ridge was evaluated on held-out observations, while the published ANN results describe model fit over the full modelling sample. The pooled OLS and Gamma GLM coefficients reproduce identical displayed values in the thesis.
- Trade-flow OLS adjusted R² and PPML McFadden pseudo-R² measure different aspects of fit. Sparse volumes limit the interpretation of MAPE. ANN metrics are thesis-reported, with exact historical test membership and row-level predictions unavailable in the recovered artifacts.
- Forecast scenarios are conditional stress tests. The 2030 scenario-panel baseline is approximately 68.8 Mt, and the thesis reports a separate 2030 baseline of approximately 109 Mt. Each scenario comparison uses its matching baseline. The dashboard documents implemented shock scope and aggregation choices. Importer cost-burden measures are excluded pending validation of the denominator and sample.
- The static site can be served over HTTP from `docs/`. It reads published CSVs and uses browser libraries loaded from CDNs. The notebooks document substantial parts of the research workflow. A raw-data rebuild also requires prepared source extracts, upstream database tables, mapping workbooks and intermediate files. Some fitted model objects and original evaluation artifacts could not be recovered.

## Citation and contact

Wicaksana, B. S. (2026). *Segmentation and Forecasting of Maritime Cereal Trade for Food Security: A Bilateral Gravity–Machine Learning Framework*. Master’s thesis, KEDGE Business School.

For manuscript, methodology and collaboration inquiries, see the [author contact section](https://bimawicaksana.github.io/master_thesis_forecast/about_research.html#contact).

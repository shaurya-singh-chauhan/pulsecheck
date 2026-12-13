# Metrics, Event Taxonomy & Experimentation Plan

## 1. North Star Metric
**Weekly Actionable PRDs Exported (`prd_exported`)**
- *Why this metric?* Viewing charts is passive; exporting a PRD to Notion/Linear proves the PM found the clustered insight trustworthy enough to share with engineering and leadership.

## 2. AARRR Funnel Definition
| Stage | Event / Definition | Target Benchmark (Beta) |
| :--- | :--- | :--- |
| **Acquisition** | `workspace_loaded` (unique visitor) | 100% baseline |
| **Activation** | User performs `feedback_ingested` OR `rice_parameter_updated` AND triggers `prd_generated` within 5 mins | ≥ 40% |
| **Retention** | Returning PM who runs a second clustering or PRD session within 14 days (next sprint cycle) | ≥ 25% |
| **Referral** | Exported PRD shared with squad/stakeholders | Tracked via export footer attribution |

## 3. Event Taxonomy (Implemented in `TelemetryDrawer`)
| Event Name | Trigger | Key Properties |
| :--- | :--- | :--- |
| `workspace_loaded` | App initializes | `preset`, `signals` |
| `dataset_switched` | User switches between FlowPay / NovaDocs | `product`, `signals`, `themes` |
| `tab_viewed` | User navigates between tabs | `tab` (`overview` \| `inbox` \| `roadmap` \| `prd`) |
| `feedback_ingested` | User analyzes pasted lines or CSV | `count`, `source`, `segment`, `engine`, `newThemesCreated` |
| `rice_parameter_updated` | User edits Reach, Impact, Confidence, Effort, or Status | `themeId`, `field`, `value` |
| `prd_generated` | User drafts a 1-page PRD | `themeTitle`, `linkedQuotes`, `engine` |
| `prd_exported` | User copies or downloads Markdown PRD | `themeTitle`, `format` (`copy` \| `download`) |

## 4. Proposed A/B Experiments

### Experiment 1: Pre-Populated Sample Workspace vs. Blank Upload Screen
- **Hypothesis:** New visitors who land on a pre-populated realistic SaaS workspace (*FlowPay*) will reach their first `prd_generated` event at a **2x higher rate** than visitors greeted with an empty "Upload CSV" screen.
- **Primary Metric:** Session-to-`prd_generated` conversion rate.
- **Guardrail Metric:** % of users who also try `feedback_ingested` with their own text (ensuring sample data doesn't discourage custom uploads).

### Experiment 2: "Draft 1-Page PRD" CTA on Executive Overview Card
- **Hypothesis:** Surfacing a direct **"Draft 1-Page PRD"** button on the #1 RICE bet inside the Overview tab will reduce median Time-to-First-PRD by **40%** compared to requiring users to navigate to the PRD Studio tab manually.
- **Primary Metric:** Median seconds from `workspace_loaded` to `prd_generated`.
- **Guardrail Metric:** `rice_parameter_updated` rate (ensuring users still inspect prioritization inputs before drafting).

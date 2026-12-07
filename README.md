# Diseases Checker — Symptom Information Guide

**Diseases Checker** is a standalone, client-side browser extension that helps users explore educational explanations for symptoms they select. It uses an offline, verified public-health knowledge base (referencing NHS, MedlinePlus, and CDC public clinical resources) to present associated conditions with cautious medical wording.

---

## 🎨 Visual Identity & Colour Palette

Diseases Checker features an original design system adhering strictly to the required brand tokens:
- **Primary:** Deep violet (`#5B3CC4`)
- **Secondary:** Soft lavender (`#EEE9FF`)
- **Accent:** Bright teal (`#16B8A6`)
- **Background:** Off-white (`#F8F9FC`)
- **Main Text:** Dark charcoal (`#242536`)
- **Warning:** Accessible red (`#C62828`)
- **Centered Layout:** The popup interface is centered both vertically and horizontally in viewports.

---

## 🔒 Privacy & Safety Guarantee

- **100% Client-Side Processing:** All symptom lookups are processed strictly within your local browser runtime.
- **Zero Network Transmission:** No symptoms, duration, or severity selections are ever sent across the network.
- **No Trackers or Analytics:** Contains zero third-party tracking scripts, advertising pixels, or remote CDNs.
- **Minimal Permissions:** Manifest V3 with **zero** declared permissions (no `storage`, `tabs`, `webRequest`, etc.).
- **Non-Diagnostic Tool:** Diseases Checker presents potential causes as general educational possibilities ("possible causes may include...") and emphasizes that symptoms alone cannot establish a medical diagnosis.
- **Independent Emergency Screening:** A persistent emergency warning signs screener warns users immediately if life-threatening signs (e.g. chest pain radiating to the arm/jaw, acute shortness of breath, sudden facial drooping or weakness, sudden thunderclap headache) are present.

---

## 🩺 Core Functionalities

### 1. Searchable Multi-Category Symptom Selector
Organized across 7 categories with real-time search:
- **General:** Fever, fatigue, weakness, chills
- **Head & Neurological:** Headache, dizziness
- **Respiratory:** Cough, sore throat, shortness of breath
- **Digestive:** Nausea, vomiting, abdominal discomfort, diarrhoea
- **Skin:** Itching, rash
- **Musculoskeletal:** Joint pain, muscle pain, back pain
- **Ear, Nose, and Throat:** Earache, nasal congestion

### 2. Clinical Context Inputs
- **Duration:** Less than 24h, 1–3 days, 4–7 days, 1–2 weeks, > 2 weeks
- **Severity:** Mild, moderate, severe

### 3. Possible Causes & Detailed Clinical Guidance
- Displays conditions that are reasonably associated with the selected symptoms based on public-health evidence.
- Explains the condition in clear, plain language.
- Lists common associated symptoms.
- Details when professional medical assessment is recommended.
- Sourced links to public health reference guides (NHS, MedlinePlus, CDC, NICE).
- **Insufficient Evidence Notice:** If an atypical or non-matching combination of symptoms is selected, Diseases Checker explicitly informs the user that evidence is insufficient to propose common causes, rather than fabricating unsupported results.

### 4. Dedicated Medical References View
A transparent directory of all external public-health sources referenced by the database:
- NHS Health A to Z (UK)
- MedlinePlus Medical Encyclopedia (NIH / U.S. National Library of Medicine)
- Centers for Disease Control and Prevention (CDC)
- National Institute for Health and Care Excellence (NICE)

---

## 🖼️ Store Assets (Exact Chrome & Edge Specifications)

All store marketing graphics are generated in the exact pixel dimensions required by the **Chrome Web Store** and **Microsoft Edge Add-ons**:

1. **Small Promo Tile:** `store-assets/promo-small-440x280.png` (`440x280 px`)
2. **Large Promo Banner:** `store-assets/promo-large-1400x560.png` (`1400x560 px`)
3. **Screenshot 1:** `store-assets/screenshot-1-symptom-selector.png` (`1280x800 px` — Symptom Selector & Categories)
4. **Screenshot 2:** `store-assets/screenshot-2-live-search.png` (`1280x800 px` — Real-time Keyword Search)
5. **Screenshot 3:** `store-assets/screenshot-3-possible-causes.png` (`1280x800 px` — Possible Causes & Guidance)
6. **Screenshot 4:** `store-assets/screenshot-4-emergency-screen.png` (`1280x800 px` — Emergency Warning Signs Screener)
7. **Screenshot 5:** `store-assets/screenshot-5-medical-references.png` (`1280x800 px` — NHS & CDC Medical References)
8. **Screenshot 6:** `store-assets/screenshot-6-safety-guardrails.png` (`1280x800 px` — Clinical Safety Guardrails)

---

## 🚀 How to Install & Test

### Google Chrome & Microsoft Edge:
1. Open `chrome://extensions` or `edge://extensions`.
2. Toggle on **Developer mode** in the upper-right corner.
3. Click **Load unpacked**.
4. Select the [`src`](file:///d:/laragon/www/Dr.%20irshad%20Extention/src) directory.
5. Click the **Diseases Checker** icon in your toolbar to launch the checker.

### Mozilla Firefox:
1. Navigate to `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on...**.
3. Select [`src/manifest.json`](file:///d:/laragon/www/Dr.%20irshad%20Extention/src/manifest.json).

---

## 📦 Store Upload Package
- **ZIP File Path:** `d:\laragon\www\Dr. irshad Extention\Diseases-Checker-v1.0.0.zip`
- Contains complete, upload-ready source code and icons.

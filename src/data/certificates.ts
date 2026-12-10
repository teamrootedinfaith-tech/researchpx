/** Certificates downloaded from Wholesale Peptide Labs. Figures are as printed on each PDF. */
export type CertificateComponent = { name: string; measured: string };
export type Certificate = {
  id: number;
  productName: string;
  lot: string;
  date: string;
  skus: string[];
  lab: string;
  purity: string | null;
  puritySpec: string;
  conforms: boolean | null;
  measured: string | null;
  components: CertificateComponent[];
  tests: string[];
  file: string;
  sourceUrl: string;
  /** Printed sample size when this PDF is shown on other catalog sizes. */
  testedSize?: string;
};

export const certificates: Certificate[] = [
  {
    "id": 296,
    "productName": "PX 3-RT 30 mg",
    "lot": "427H-YJGV",
    "date": "2026-11-29",
    "skus": ["PX-3-RT_10mg", "PX-3-RT_30mg"],
    "testedSize": "30 mg",
    "lab": "Accumark Labs",
    "purity": "99.879",
    "puritySpec": "≥ 98 %",
    "conforms": true,
    "measured": "30.958 mg",
    "components": [{ "name": "PX 3-RT", "measured": "30.958 mg" }],
    "tests": ["Identity", "Quantity", "Purity"],
    "file": "/coas/px-3-rt.pdf",
    "sourceUrl": ""
  },
  {
    "id": 298,
    "productName": "PX 2-TZ 30 mg",
    "lot": "D23Y-W38R",
    "date": "2026-11-29",
    "skus": ["PX-2-TZ_10mg", "PX-2-TZ_30mg"],
    "testedSize": "30 mg",
    "lab": "Accumark Labs",
    "purity": "99.952",
    "puritySpec": "≥ 98 %",
    "conforms": true,
    "measured": "31.893 mg",
    "components": [{ "name": "PX 2-TZ", "measured": "31.893 mg" }],
    "tests": ["Identity", "Quantity", "Purity"],
    "file": "/coas/px-2-tz.pdf",
    "sourceUrl": ""
  },
  {
    "id": 280,
    "productName": "GHK-Cu 100 mg",
    "lot": "B6G5-4GDH",
    "date": "2026-11-29",
    "skus": ["ghk1", "ghk2"],
    "lab": "Accumark Labs",
    "purity": "99.77",
    "puritySpec": "≥ 98 %",
    "conforms": true,
    "measured": "92.18 mg",
    "components": [{ "name": "GHK-Cu", "measured": "92.18 mg" }],
    "tests": ["Identity", "Quantity", "Purity"],
    "file": "/coas/280-B6G5-4GDH.pdf",
    "sourceUrl": ""
  },
  {
    "id": 282,
    "productName": "KLOW 80 mg (BPC-157, GHK-Cu, KPV, TB500 17-23 fragment)",
    "lot": "PWEB-XN25",
    "date": "2026-11-29",
    "skus": ["klow"],
    "lab": "Accumark Labs",
    "purity": "99.88",
    "puritySpec": "≥ 98 %",
    "conforms": true,
    "measured": "76.807 mg",
    "components": [],
    "tests": ["Identity", "Quantity", "Purity"],
    "file": "/coas/282-PWEB-XN25.pdf",
    "sourceUrl": ""
  },
  {
    "id": 284,
    "productName": "MOTS-c 40 mg",
    "lot": "QZMU-RM4L",
    "date": "2026-11-29",
    "skus": ["mots"],
    "lab": "Accumark Labs",
    "purity": "99.923",
    "puritySpec": "≥ 98 %",
    "conforms": true,
    "measured": "41.144 mg",
    "components": [{ "name": "MOTS-c", "measured": "41.144 mg" }],
    "tests": ["Identity", "Quantity", "Purity"],
    "file": "/coas/284-QZMU-RM4L.pdf",
    "sourceUrl": ""
  },
  {
    "id": 286,
    "productName": "Selank 10 mg",
    "lot": "Q272-6AUT",
    "date": "2026-11-29",
    "skus": ["Selank_5mg"],
    "lab": "Accumark Labs",
    "purity": "99.968",
    "puritySpec": "≥ 98 %",
    "conforms": true,
    "measured": "10.418 mg",
    "components": [{ "name": "Selank", "measured": "10.418 mg" }],
    "tests": ["Identity", "Quantity", "Purity"],
    "file": "/coas/286-Q272-6AUT.pdf",
    "sourceUrl": ""
  },
  {
    "id": 288,
    "productName": "Semax 10 mg",
    "lot": "GVVZ-ZP5U",
    "date": "2026-11-29",
    "skus": ["Semax_30mg"],
    "lab": "Accumark Labs",
    "purity": "99.606",
    "puritySpec": "≥ 98 %",
    "conforms": true,
    "measured": "11.18 mg",
    "components": [{ "name": "Semax", "measured": "11.18 mg" }],
    "tests": ["Identity", "Quantity", "Purity"],
    "file": "/coas/288-GVVZ-ZP5U.pdf",
    "sourceUrl": ""
  },
  {
    "id": 290,
    "productName": "TB500 (17-23 Fragment) 10 mg",
    "lot": "K35H-A7DX",
    "date": "2026-11-29",
    "skus": ["TB-500_10mg"],
    "lab": "Accumark Labs",
    "purity": "99.659",
    "puritySpec": "≥ 98 %",
    "conforms": true,
    "measured": "11.727 mg",
    "components": [{ "name": "TB500 (17-23 Fragment)", "measured": "11.727 mg" }],
    "tests": ["Identity", "Quantity", "Purity"],
    "file": "/coas/290-K35H-A7DX.pdf",
    "sourceUrl": ""
  },
  {
    "id": 292,
    "productName": "TI15 15 mg (Tesamorelin, Ipamorelin)",
    "lot": "LE44-5ZGL",
    "date": "2026-11-29",
    "skus": [],
    "lab": "Accumark Labs",
    "purity": "99.37",
    "puritySpec": "≥ 98 %",
    "conforms": true,
    "measured": "14.481 mg",
    "components": [],
    "file": "/coas/292-LE44-5ZGL.pdf",
    "tests": ["Identity", "Quantity", "Purity"],
    "sourceUrl": ""
  },
  {
    "id": 294,
    "productName": "Wolverine 20 mg (BPC-157, TB500 17-23 fragment)",
    "lot": "QY2B-DWK4",
    "date": "2026-11-29",
    "skus": ["Wolverine_20mg"],
    "lab": "Accumark Labs",
    "purity": "99.77",
    "puritySpec": "≥ 98 %",
    "conforms": true,
    "measured": "23.232 mg",
    "components": [],
    "tests": ["Identity", "Quantity", "Purity"],
    "file": "/coas/294-QY2B-DWK4.pdf",
    "sourceUrl": ""
  },
  {
    "id": 226,
    "productName": "DSIP (Delta Sleep-Inducing) 5 mg",
    "lot": "150926DSP05",
    "date": "2026-09-22",
    "skus": [
      "DSIP_5mg"
    ],
    "lab": "Accumark Labs",
    "purity": "99.012",
    "puritySpec": "> 98.0%",
    "conforms": true,
    "measured": "4.014 mg",
    "components": [
      {
        "name": "DSIP",
        "measured": "4.014 mg"
      }
    ],
    "tests": [
      "HPLC identity",
      "HPLC quantity",
      "HPLC purity",
      "Endotoxin (LAL)",
      "Sterility screening"
    ],
    "file": "/coas/226-150926DSP05.pdf",
    "sourceUrl": "https://wholesalepeptidelabs.com/wp-content/uploads/coa-certificates/DSIP 5 mg.pdf"
  },
  {
    "id": 204,
    "productName": "BPC-157 / TB-500 Blend 10 mg (5/5)",
    "lot": "150926BB1001",
    "date": "2026-09-21",
    "skus": [
      "wolv"
    ],
    "lab": "Accumark Labs",
    "purity": "99.72",
    "puritySpec": "> 98.0%",
    "conforms": true,
    "measured": "12.63 mg",
    "components": [
      {
        "name": "BPC-157",
        "measured": "6.484 mg"
      },
      {
        "name": "TB500 (Thymosin Beta 4)",
        "measured": "6.15 mg"
      }
    ],
    "tests": [
      "HPLC identity",
      "HPLC quantity",
      "HPLC purity",
      "Endotoxin (LAL)",
      "Sterility screening"
    ],
    "file": "/coas/204-150926BB1001.pdf",
    "sourceUrl": "https://wholesalepeptidelabs.com/wp-content/uploads/coa-certificates/BB10_ BPC_TB500 5_5 Blend .pdf"
  },
  {
    "id": 252,
    "productName": "MOTS-C 10 mg",
    "lot": "903MS110",
    "date": "2026-09-16",
    "skus": [
      "mots"
    ],
    "lab": "Accumark Labs",
    "purity": "99.965",
    "puritySpec": "> 98.0%",
    "conforms": true,
    "measured": "11.508 mg",
    "components": [
      {
        "name": "MOTS-c",
        "measured": "11.508 mg"
      }
    ],
    "tests": [
      "HPLC identity",
      "HPLC quantity",
      "HPLC purity",
      "Endotoxin (LAL)",
      "Sterility screening"
    ],
    "file": "/coas/252-903MS110.pdf",
    "sourceUrl": "https://wholesalepeptidelabs.com/wp-content/uploads/coa-certificates/MS10_MOTS-C 10 mg.pdf"
  },
  {
    "id": 246,
    "productName": "Kisspeptin-10 10 mg",
    "lot": "903KIS010",
    "date": "2026-09-16",
    "skus": [
      "Kisspeptin-10_10mg"
    ],
    "lab": "Accumark Labs",
    "purity": "99.431",
    "puritySpec": "> 98.0%",
    "conforms": true,
    "measured": "8.918 mg",
    "components": [
      {
        "name": "Kisspeptin-10",
        "measured": "8.918 mg"
      }
    ],
    "tests": [
      "HPLC identity",
      "HPLC quantity",
      "HPLC purity",
      "Endotoxin (LAL)",
      "Sterility screening"
    ],
    "file": "/coas/246-903KIS010.pdf",
    "sourceUrl": "https://wholesalepeptidelabs.com/wp-content/uploads/coa-certificates/KIS10_ Kisspeptin 10 mg.pdf"
  },
  {
    "id": 216,
    "productName": "Cagrilitide (C-AMYLIN) 5 mg",
    "lot": "903CG511",
    "date": "2026-09-16",
    "skus": [
      "Cagrilitide_5mg"
    ],
    "lab": "Accumark Labs",
    "purity": "99.684",
    "puritySpec": "> 98.0%",
    "conforms": true,
    "measured": "5.12 mg",
    "components": [
      {
        "name": "Cagrilintide",
        "measured": "5.12 mg"
      }
    ],
    "tests": [
      "HPLC identity",
      "HPLC quantity",
      "HPLC purity",
      "Endotoxin (LAL)",
      "Sterility screening"
    ],
    "file": "/coas/216-903CG511.pdf",
    "sourceUrl": "https://wholesalepeptidelabs.com/wp-content/uploads/coa-certificates/CGL5_ C-Amylin 5 mg .pdf"
  },
  {
    "id": 208,
    "productName": "GLOW Blend (GHK-Cu / BPC-157 / TB-500) 70 mg",
    "lot": "903BG7011",
    "date": "2026-09-16",
    "skus": [
      "glow"
    ],
    "lab": "Accumark Labs",
    "purity": "99.93",
    "puritySpec": "> 98.0%",
    "conforms": true,
    "measured": "82.0 mg",
    "components": [
      {
        "name": "GHK-Cu",
        "measured": "62.597 mg"
      },
      {
        "name": "BPC-157",
        "measured": "10.327 mg"
      },
      {
        "name": "TB500 (Thymosin Beta 4)",
        "measured": "9.069 mg"
      }
    ],
    "tests": [
      "HPLC identity",
      "HPLC quantity",
      "HPLC purity",
      "Endotoxin (LAL)",
      "Sterility screening"
    ],
    "file": "/coas/208-903BG7011.pdf",
    "sourceUrl": "https://wholesalepeptidelabs.com/wp-content/uploads/coa-certificates/BBG70_ GLOW 70 mg.pdf"
  },
  {
    "id": 250,
    "productName": "KPV 10 mg",
    "lot": "1580",
    "date": "2026-09-14",
    "skus": [
      "KPV_10mg"
    ],
    "lab": "Accumark Labs",
    "purity": "99.66",
    "puritySpec": "> 98.0%",
    "conforms": true,
    "measured": "11.11 mg",
    "components": [
      {
        "name": "KPV",
        "measured": "11.11 mg"
      }
    ],
    "tests": [
      "HPLC identity",
      "HPLC quantity",
      "HPLC purity"
    ],
    "file": "/coas/250-1580.pdf",
    "sourceUrl": "https://wholesalepeptidelabs.com/wp-content/uploads/coa-certificates/KPV 10 mg.pdf"
  },
  {
    "id": 266,
    "productName": "SS-31 (Elamipretide) 10 mg",
    "lot": "723226S31",
    "date": "2026-09-05",
    "skus": [
      "SS-31_10mg"
    ],
    "lab": "Vanguard Laboratory, Olympia, WA",
    "purity": "98.70",
    "puritySpec": "reported chromatographic purity",
    "conforms": true,
    "measured": "13.37 mg",
    "components": [],
    "tests": [
      "HPLC identity",
      "HPLC quantity",
      "HPLC purity",
      "Endotoxin (LAL)",
      "Sterility screening",
      "Heavy metals (ICP-MS)"
    ],
    "file": "/coas/266-723226S31.pdf",
    "sourceUrl": "https://wholesalepeptidelabs.com/wp-content/uploads/coa-certificates/SS-31 .pdf"
  },
  {
    "id": 222,
    "productName": "CJC-1295 (No DAC) 5 mg",
    "lot": "1564328",
    "date": "2026-09-04",
    "skus": [
      "CJC-1295_NoDAC_5mg"
    ],
    "lab": "Accumark Labs",
    "purity": "99.775",
    "puritySpec": "> 98.0%",
    "conforms": true,
    "measured": "4.258 mg",
    "components": [
      {
        "name": "CJC-1295 (no DAC)",
        "measured": "4.258 mg"
      }
    ],
    "tests": [
      "HPLC identity",
      "HPLC quantity",
      "HPLC purity",
      "Endotoxin (LAL)",
      "Sterility screening"
    ],
    "file": "/coas/222-1564328.pdf",
    "sourceUrl": "https://wholesalepeptidelabs.com/wp-content/uploads/coa-certificates/CND5_ CJC-1295 no DAC 5 mg .pdf"
  },
  {
    "id": 206,
    "productName": "BPC-157 / TB-500 Blend 20 mg (10/10)",
    "lot": "1552890",
    "date": "2026-09-03",
    "skus": [
      "Wolverine_20mg"
    ],
    "lab": "Accumark Labs",
    "purity": "99.72",
    "puritySpec": "> 98.0%",
    "conforms": true,
    "measured": "21.05 mg",
    "components": [
      {
        "name": "BPC-157",
        "measured": "10.595 mg"
      },
      {
        "name": "TB500 (Thymosin Beta 4)",
        "measured": "10.464 mg"
      }
    ],
    "tests": [
      "HPLC identity",
      "HPLC quantity",
      "HPLC purity"
    ],
    "file": "/coas/206-1552890.pdf",
    "sourceUrl": "https://wholesalepeptidelabs.com/wp-content/uploads/coa-certificates/BB20_ BPC_TB 10_10.pdf"
  },
  {
    "id": 258,
    "productName": "Oxytocin 5 mg",
    "lot": "1340958",
    "date": "2026-08-13",
    "skus": [
      "Oxytocin_5mg"
    ],
    "lab": "Accumark Labs",
    "purity": "99.063",
    "puritySpec": "> 98.0%",
    "conforms": true,
    "measured": "4.72 mg",
    "components": [
      {
        "name": "Oxytocin",
        "measured": "4.72 mg"
      }
    ],
    "tests": [
      "HPLC identity",
      "HPLC quantity",
      "HPLC purity",
      "Endotoxin (LAL)",
      "Sterility screening"
    ],
    "file": "/coas/258-1340958.pdf",
    "sourceUrl": "https://wholesalepeptidelabs.com/wp-content/uploads/coa-certificates/Oxytocin 5 mg .pdf"
  },
  {
    "id": 248,
    "productName": "KLOW 80 mg (KPV / GHK-Cu / BPC-157 / TB-500)",
    "lot": "8243101",
    "date": "2026-08-13",
    "skus": [
      "klow"
    ],
    "lab": "Accumark Labs",
    "purity": "99.89",
    "puritySpec": "> 98.0%",
    "conforms": true,
    "measured": "72.02 mg",
    "components": [
      {
        "name": "KPV",
        "measured": "9.102 mg"
      },
      {
        "name": "GHK-Cu",
        "measured": "45.455 mg"
      },
      {
        "name": "BPC-157",
        "measured": "9.215 mg"
      },
      {
        "name": "TB500 (Thymosin Beta 4)",
        "measured": "8.26 mg"
      }
    ],
    "tests": [
      "HPLC identity",
      "HPLC quantity",
      "HPLC purity",
      "Endotoxin (LAL)",
      "Sterility screening"
    ],
    "file": "/coas/248-8243101.pdf",
    "sourceUrl": "https://wholesalepeptidelabs.com/wp-content/uploads/coa-certificates/KLOW .pdf"
  },
  {
    "id": 276,
    "productName": "TB-500 (Thymosin Beta-4) 10 mg",
    "lot": "1026",
    "date": "2026-07-29",
    "skus": [
      "TB-500_10mg"
    ],
    "lab": "Accumark Labs",
    "purity": "99.1",
    "puritySpec": "> 98.0%",
    "conforms": true,
    "measured": "9.66 mg",
    "components": [
      {
        "name": "Thymosin Beta-4",
        "measured": "9.66 mg"
      }
    ],
    "tests": [
      "HPLC identity",
      "HPLC quantity",
      "HPLC purity"
    ],
    "file": "/coas/276-1026.pdf",
    "sourceUrl": "https://wholesalepeptidelabs.com/wp-content/uploads/coa-certificates/TB500 10 mg .pdf"
  },
  {
    "id": 274,
    "productName": "TA-1 (Thymosin Alpha 1) 10 mg",
    "lot": "1240",
    "date": "2026-07-29",
    "skus": [
      "TA-1_10mg"
    ],
    "lab": "Accumark Labs",
    "purity": "99.18",
    "puritySpec": "> 98.0%",
    "conforms": true,
    "measured": "10.52 mg",
    "components": [
      {
        "name": "Thymosin Alpha-1",
        "measured": "10.52 mg"
      }
    ],
    "tests": [
      "HPLC identity",
      "HPLC quantity",
      "HPLC purity"
    ],
    "file": "/coas/274-1240.pdf",
    "sourceUrl": "https://wholesalepeptidelabs.com/wp-content/uploads/coa-certificates/TA-1 10 mg .pdf"
  },
  {
    "id": 272,
    "productName": "Sermorelin 5 mg",
    "lot": "1800",
    "date": "2026-07-29",
    "skus": [
      "Sermorelin_5mg"
    ],
    "lab": "Accumark Labs",
    "purity": "99.08",
    "puritySpec": "> 98.0%",
    "conforms": true,
    "measured": "5.8 mg",
    "components": [
      {
        "name": "Sermorelin",
        "measured": "5.8 mg"
      }
    ],
    "tests": [
      "HPLC identity",
      "HPLC quantity",
      "HPLC purity"
    ],
    "file": "/coas/272-1800.pdf",
    "sourceUrl": "https://wholesalepeptidelabs.com/wp-content/uploads/coa-certificates/Sermorelin 5 mg .pdf"
  },
  {
    "id": 268,
    "productName": "Selank 5 mg",
    "lot": "1230",
    "date": "2026-07-29",
    "skus": [
      "Selank_5mg"
    ],
    "lab": "Accumark Labs",
    "purity": "99.81",
    "puritySpec": "> 98.0%",
    "conforms": true,
    "measured": "7.88 mg",
    "components": [
      {
        "name": "Selank",
        "measured": "7.88 mg"
      }
    ],
    "tests": [
      "HPLC identity",
      "HPLC quantity",
      "HPLC purity"
    ],
    "file": "/coas/268-1230.pdf",
    "sourceUrl": "https://wholesalepeptidelabs.com/wp-content/uploads/coa-certificates/Selank 5 mg .pdf"
  },
  {
    "id": 260,
    "productName": "PT-141 (Bremelanotide) 10 mg",
    "lot": "1250",
    "date": "2026-07-29",
    "skus": [
      "PT-141_10mg"
    ],
    "lab": "Accumark Labs",
    "purity": "99.92",
    "puritySpec": "> 98.0%",
    "conforms": true,
    "measured": "11.04 mg",
    "components": [
      {
        "name": "PT-141",
        "measured": "11.04 mg"
      }
    ],
    "tests": [
      "HPLC identity",
      "HPLC quantity",
      "HPLC purity"
    ],
    "file": "/coas/260-1250.pdf",
    "sourceUrl": "https://wholesalepeptidelabs.com/wp-content/uploads/coa-certificates/PT-141 10 mg .pdf"
  },
  {
    "id": 244,
    "productName": "Ipamorelin 5 mg",
    "lot": "1107",
    "date": "2026-07-29",
    "skus": [
      "Ipamorelin_5mg"
    ],
    "lab": "Accumark Labs",
    "purity": "99.453",
    "puritySpec": "> 98.0%",
    "conforms": true,
    "measured": "5.97 mg",
    "components": [
      {
        "name": "Ipamorelin",
        "measured": "5.97 mg"
      }
    ],
    "tests": [
      "HPLC identity",
      "HPLC quantity",
      "HPLC purity"
    ],
    "file": "/coas/244-1107.pdf",
    "sourceUrl": "https://wholesalepeptidelabs.com/wp-content/uploads/coa-certificates/Ipamorelin 5 mg.pdf"
  },
  {
    "id": 228,
    "productName": "Epithalon 10 mg",
    "lot": "1602",
    "date": "2026-07-29",
    "skus": [
      "Epithalon_10mg"
    ],
    "lab": "Accumark Labs",
    "purity": "99.44",
    "puritySpec": "> 98.0%",
    "conforms": true,
    "measured": "11.52 mg",
    "components": [
      {
        "name": "Epitalon",
        "measured": "11.52 mg"
      }
    ],
    "tests": [
      "HPLC identity",
      "HPLC quantity",
      "HPLC purity"
    ],
    "file": "/coas/228-1602.pdf",
    "sourceUrl": "https://wholesalepeptidelabs.com/wp-content/uploads/coa-certificates/Epithalon 10 mg.pdf"
  },
  {
    "id": 218,
    "productName": "CJC-1295 with DAC 5 mg",
    "lot": "1300",
    "date": "2026-07-29",
    "skus": [
      "CJC-1295_5mg"
    ],
    "lab": "Accumark Labs",
    "purity": "92.35",
    "puritySpec": "> 98.0%",
    "conforms": false,
    "measured": "5.54 mg",
    "components": [
      {
        "name": "CJC-1295 DAC",
        "measured": "5.54 mg"
      }
    ],
    "tests": [
      "HPLC identity",
      "HPLC quantity",
      "HPLC purity"
    ],
    "file": "/coas/218-1300.pdf",
    "sourceUrl": "https://wholesalepeptidelabs.com/wp-content/uploads/coa-certificates/CJC 1295 with DAC 5 mg .pdf"
  },
  {
    "id": 202,
    "productName": "AOD-9604 5 mg",
    "lot": "1060",
    "date": "2026-07-29",
    "skus": [
      "AOD-9604_5mg"
    ],
    "lab": "Accumark Labs",
    "purity": "99.727",
    "puritySpec": "> 98.0%",
    "conforms": true,
    "measured": "5.91 mg",
    "components": [
      {
        "name": "AOD-9604",
        "measured": "5.91 mg"
      }
    ],
    "tests": [
      "HPLC identity",
      "HPLC quantity",
      "HPLC purity"
    ],
    "file": "/coas/202-1060.pdf",
    "sourceUrl": "https://wholesalepeptidelabs.com/wp-content/uploads/coa-certificates/AOD 9604 5 mg .pdf"
  },
  {
    "id": 238,
    "productName": "GHK-Cu 50 mg",
    "lot": "5567",
    "date": "2026-07-06",
    "skus": [
      "ghk1",
      "ghk2"
    ],
    "lab": "Accumark Labs",
    "purity": "99.815",
    "puritySpec": "> 98.0%",
    "conforms": true,
    "measured": "56.93 mg",
    "components": [
      {
        "name": "GHK-Cu",
        "measured": "56.93 mg"
      }
    ],
    "tests": [
      "HPLC identity",
      "HPLC quantity",
      "HPLC purity",
      "Endotoxin (LAL)",
      "Sterility screening"
    ],
    "file": "/coas/238-5567.pdf",
    "sourceUrl": "https://wholesalepeptidelabs.com/wp-content/uploads/coa-certificates/GHK-Cu 50 mg .pdf"
  },
  {
    "id": 254,
    "productName": "Melanotan 2 10 mg",
    "lot": "1128",
    "date": "2026-07-05",
    "skus": [
      "Melanotan_2_10mg"
    ],
    "lab": "Accumark Labs",
    "purity": "99.075",
    "puritySpec": "> 98.0%",
    "conforms": true,
    "measured": "8.9 mg",
    "components": [
      {
        "name": "Melanotan II",
        "measured": "8.9 mg"
      }
    ],
    "tests": [
      "HPLC identity",
      "HPLC quantity",
      "HPLC purity"
    ],
    "file": "/coas/254-1128.pdf",
    "sourceUrl": "https://wholesalepeptidelabs.com/wp-content/uploads/coa-certificates/Melanotan 2 10 mg .pdf"
  },
  {
    "id": 220,
    "productName": "CJC-1295 (No DAC) / Ipamorelin 5/5 mg",
    "lot": "005",
    "date": "2026-07-05",
    "skus": [
      "CJC-1295_Ipamorelin_5mg-5mg"
    ],
    "lab": "Accumark Labs",
    "purity": "99.08",
    "puritySpec": "> 98.0%",
    "conforms": true,
    "measured": "11.18 mg",
    "components": [
      {
        "name": "CJC-1295 (no DAC)",
        "measured": "5.43 mg"
      },
      {
        "name": "Ipamorelin",
        "measured": "5.75 mg"
      }
    ],
    "tests": [
      "HPLC identity",
      "HPLC quantity",
      "HPLC purity"
    ],
    "file": "/coas/220-005.pdf",
    "sourceUrl": "https://wholesalepeptidelabs.com/wp-content/uploads/coa-certificates/CJC_ipa blend 5_5 mg .pdf"
  },
  {
    "id": 214,
    "productName": "BPC-157 / TB-500 Blend 20 mg",
    "lot": "1023",
    "date": "2026-07-05",
    "skus": [
      "Wolverine_20mg"
    ],
    "lab": "Accumark Labs",
    "purity": "98.62",
    "puritySpec": "> 98.0%",
    "conforms": true,
    "measured": "23.15 mg",
    "components": [
      {
        "name": "BPC-157",
        "measured": "12.284 mg"
      },
      {
        "name": "TB-500",
        "measured": "10.871 mg"
      }
    ],
    "tests": [
      "HPLC identity",
      "HPLC quantity",
      "HPLC purity"
    ],
    "file": "/coas/214-1023.pdf",
    "sourceUrl": "https://wholesalepeptidelabs.com/wp-content/uploads/coa-certificates/BPC_TB500 10_10 blend .pdf"
  },
  {
    "id": 212,
    "productName": "BPC-157 5 mg",
    "lot": "1024",
    "date": "2026-07-05",
    "skus": [
      "BPC-157_5mg"
    ],
    "lab": "Accumark Labs",
    "purity": "98.59",
    "puritySpec": "> 98.0%",
    "conforms": true,
    "measured": "6.05 mg",
    "components": [
      {
        "name": "BPC-157",
        "measured": "6.05 mg"
      }
    ],
    "tests": [
      "HPLC identity",
      "HPLC quantity",
      "HPLC purity"
    ],
    "file": "/coas/212-1024.pdf",
    "sourceUrl": "https://wholesalepeptidelabs.com/wp-content/uploads/coa-certificates/BPC 157 5 mg .pdf"
  },
  {
    "id": 210,
    "productName": "BPC-157 10 mg",
    "lot": "1400",
    "date": "2026-07-05",
    "skus": [
      "bpc"
    ],
    "lab": "Accumark Labs",
    "purity": "98.2",
    "puritySpec": "> 98.0%",
    "conforms": true,
    "measured": "11.13 mg",
    "components": [
      {
        "name": "BPC-157",
        "measured": "11.13 mg"
      }
    ],
    "tests": [
      "HPLC identity",
      "HPLC quantity",
      "HPLC purity"
    ],
    "file": "/coas/210-1400.pdf",
    "sourceUrl": "https://wholesalepeptidelabs.com/wp-content/uploads/coa-certificates/BPC 157 10 mg .pdf"
  },
  {
    "id": 278,
    "productName": "Tesamorelin 10 mg",
    "lot": "1002",
    "date": "2026-06-23",
    "skus": [
      "Tesamorelin_10mg"
    ],
    "lab": "Accumark Labs",
    "purity": "99.36",
    "puritySpec": "> 98.0%",
    "conforms": true,
    "measured": "10.59 mg",
    "components": [
      {
        "name": "Tesamorelin",
        "measured": "10.59 mg"
      }
    ],
    "tests": [
      "HPLC identity",
      "HPLC quantity",
      "HPLC purity",
      "Endotoxin (LAL)",
      "Sterility screening"
    ],
    "file": "/coas/278-1002.pdf",
    "sourceUrl": "https://wholesalepeptidelabs.com/wp-content/uploads/coa-certificates/Tesamorelin 10 mg (FP) .pdf"
  },
  {
    "id": 270,
    "productName": "Semax 30 mg",
    "lot": "1220",
    "date": "2026-06-13",
    "skus": [
      "Semax_30mg"
    ],
    "lab": "Accumark Labs",
    "purity": "99.57",
    "puritySpec": "> 98.0%",
    "conforms": true,
    "measured": "33.45 mg",
    "components": [
      {
        "name": "Semax",
        "measured": "33.45 mg"
      }
    ],
    "tests": [
      "HPLC identity",
      "HPLC quantity",
      "HPLC purity"
    ],
    "file": "/coas/270-1220.pdf",
    "sourceUrl": "https://wholesalepeptidelabs.com/wp-content/uploads/coa-certificates/Semax 30 mg .pdf"
  },
  {
    "id": 256,
    "productName": "NAD+ 500 mg",
    "lot": "6200",
    "date": "2026-06-13",
    "skus": [
      "NAD+_500mg"
    ],
    "lab": "Accumark Labs",
    "purity": "99.68",
    "puritySpec": "> 98.0%",
    "conforms": true,
    "measured": "508.97 mg",
    "components": [
      {
        "name": "NAD+",
        "measured": "508.97 mg"
      }
    ],
    "tests": [
      "HPLC identity",
      "HPLC quantity",
      "HPLC purity"
    ],
    "file": "/coas/256-6200.pdf",
    "sourceUrl": "https://wholesalepeptidelabs.com/wp-content/uploads/coa-certificates/NAD+ 500 mg .pdf"
  },
  {
    "id": 242,
    "productName": "IGF1-LR3 1 mg",
    "lot": "1400_IGF",
    "date": "2026-06-13",
    "skus": [
      "IGF1-LR3_1mg"
    ],
    "lab": "Accumark Labs",
    "purity": "95.07",
    "puritySpec": "> 98.0%",
    "conforms": false,
    "measured": "1.27 mg",
    "components": [
      {
        "name": "IGF-1 LR3",
        "measured": "1.27 mg"
      }
    ],
    "tests": [
      "HPLC identity",
      "HPLC quantity",
      "HPLC purity"
    ],
    "file": "/coas/242-1400_IGF.pdf",
    "sourceUrl": "https://wholesalepeptidelabs.com/wp-content/uploads/coa-certificates/IG1_ IGF1.pdf"
  },
  {
    "id": 240,
    "productName": "GLOW 70 mg (GHK-Cu / BPC-157 / TB-500)",
    "lot": "1035",
    "date": "2026-06-13",
    "skus": [
      "glow"
    ],
    "lab": "Accumark Labs",
    "purity": "99.61",
    "puritySpec": "> 98.0%",
    "conforms": true,
    "measured": "65.63 mg",
    "components": [
      {
        "name": "GHK-Cu",
        "measured": "48.53 mg"
      },
      {
        "name": "BPC-157",
        "measured": "8.96 mg"
      },
      {
        "name": "TB-500",
        "measured": "8.14 mg"
      }
    ],
    "tests": [
      "HPLC identity",
      "HPLC quantity",
      "HPLC purity"
    ],
    "file": "/coas/240-1035.pdf",
    "sourceUrl": "https://wholesalepeptidelabs.com/wp-content/uploads/coa-certificates/Glow 70 mg .pdf"
  },
];

export function certificatesForSku(sku: string) {
  return certificates.filter((item) => item.skus.includes(sku)).sort((a, b) => b.date.localeCompare(a.date));
}

/** Lab, tested size, and the published date printed on the PDF. */
export function coaTestedLabel(certificate: Certificate) {
  if (!certificate.testedSize) return "";
  const [year, month, day] = certificate.date.split("-");
  if (!year || !month || !day) return "";
  return `${certificate.lab}, ${certificate.testedSize} lot, tested ${Number(month)}/${Number(day)}/${year}`;
}

export function productHasCertificate(skus: string[]) {
  return skus.some((sku) => certificates.some((item) => item.skus.includes(sku)));
}

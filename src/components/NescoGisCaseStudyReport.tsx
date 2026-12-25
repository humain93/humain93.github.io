import React, { useState, useEffect } from 'react';
import {
  ArrowRight,
  BookOpen,
  Download,
  ExternalLink,
  Maximize2,
  X,
} from 'lucide-react';
import { ResilientImage } from './ResilientImage';

interface NescoGisCaseStudyReportProps {
  pdfUrl?: string;
}

type CaseStudyView = 'all' | 'architecture' | 'mobile' | 'webgis' | 'pdf';

interface LightboxFigure {
  url: string;
  title: string;
  caption: string;
  note?: string;
}

const DEFAULT_PDF_URL = '/assets/aistudio/NESCO_GIS_Portfolio_Case_Study__1__0508e8ee.pdf';

const MOBILE_WORKFLOW_STEPS = [
  {
    index: '01',
    kicker: 'Surveyor Access',
    title: 'Registration & Initial Sync',
    image: '/assets/aistudio/nesco_mobile_01_registration.png',
    description:
      'Surveyor registration with S&DD / division details and role selection (e.g., Line Supervisor), followed by administrative approval and initial data synchronisation for offline field survey operation.',
  },
  {
    index: '02',
    kicker: 'Survey Screen',
    title: 'Survey: Serving-Pole Selection',
    image: '/assets/aistudio/nesco_mobile_02_pole_selection.png',
    description:
      'Capture the consumer meter GPS location, inspect nearby poles ranked by distance (e.g., 8 m–26 m), select the actual serving pole, and verify its network context before initiating the survey.',
  },
  {
    index: '03',
    kicker: 'New Connection Survey',
    title: 'New Connection Survey Screen',
    image: '/assets/aistudio/nesco_mobile_03_new_connection.png',
    description:
      'Search by consumer name or tracking serial, review matched phase, tariff, and sanctioned load details, record meter type and field notes, then save the survey with GIS location and feeder/transformer connectivity.',
  },
];

const OPERATIONAL_DATA_FLOW = [
  {
    step: '01',
    title: 'Field Data Capture',
    detail:
      'Surveyor records a new connection, GPS meter location, consumer reference, and serving network asset using the offline-capable Flutter mobile application.',
  },
  {
    step: '02',
    title: 'REST API Processing',
    detail:
      'The Python / Django REST API provides the shared application interface for validating, submitting, and retrieving survey and GIS asset records.',
  },
  {
    step: '03',
    title: 'Production Spatial Database',
    detail:
      'Field survey submissions and their hierarchical electrical asset relationships are persisted in the shared PostgreSQL / PostGIS production database.',
  },
  {
    step: '04',
    title: 'WebGIS Operational Access',
    detail:
      'Utility engineers and staff use the browser-based WebGIS interface to visualise MV/LV network layers, inspect asset attributes, and locate consumers geographically.',
  },
];

const CORE_SPATIAL_RECORDS = [
  'Substations',
  'Feeders',
  'Distribution lines',
  'Poles',
  'Transformers',
  'Consumers / meters',
  'GPS locations',
];

const FIELD_CAPABILITIES = [
  'Offline-capable survey operation',
  'GPS meter-location capture',
  'Nearest-pole selection',
  'Adaptive consumer search',
  'S&DD-wise survey control',
  'Duplicate-survey prevention',
  'Production database synchronisation',
];

const WEBGIS_CAPABILITIES = [
  'Visualise MV/LV distribution lines (11 kV and 0.4 kV), distribution transformers, poles, service drops, and consumer/meter locations.',
  'Filter network information across administrative and electrical hierarchy by S&DD, substation, and feeder.',
  'Control individual GIS layers and inspect selected asset attributes, voltage levels, network segments, and feeder connectivity.',
  'Search directly by consumer number, locate the consumer on the spatial map, and launch Google Maps field navigation.',
];

export const NescoGisCaseStudyReport: React.FC<NescoGisCaseStudyReportProps> = ({
  pdfUrl = DEFAULT_PDF_URL,
}) => {
  const [activeView, setActiveView] = useState<CaseStudyView>('all');
  const [showInlinePdf, setShowInlinePdf] = useState<boolean>(false);
  const [lightboxFigure, setLightboxFigure] = useState<LightboxFigure | null>(null);

  useEffect(() => {
    if (!lightboxFigure) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxFigure(null);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxFigure]);

  const showArchitecture = activeView === 'all' || activeView === 'architecture';
  const showMobile = activeView === 'all' || activeView === 'mobile';
  const showWebGis = activeView === 'all' || activeView === 'webgis';
  const showPdfSection = activeView === 'all' || activeView === 'pdf';

  return (
    <div className="space-y-12">
      {/* Header & View Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-slate-200">
        <div className="max-w-3xl">
          <div className="text-xs font-mono text-blue-700 font-semibold">
            Production Software Delivery · Case Study (NESCO-GIS)
          </div>
          <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            NESCO-GIS Production GIS Operations Platform
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-slate-600 leading-relaxed">
            A full-stack GIS solution developed and deployed in a live power distribution utility environment, bringing field-based new-connection surveys, electrical asset relationships, and WebGIS operations into one shared production platform.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono text-slate-500">
            <span>Production deployed</span>
            <span aria-hidden="true">·</span>
            <span>Python &amp; Django REST API</span>
            <span aria-hidden="true">·</span>
            <span>Flutter &amp; Dart Mobile</span>
            <span aria-hidden="true">·</span>
            <span>PostgreSQL / PostGIS</span>
            <span aria-hidden="true">·</span>
            <span>HTML / CSS / JS WebGIS</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <a
            href={pdfUrl}
            download="NESCO_GIS_Portfolio_Case_Study.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Download 4-Page PDF
          </a>
          <button
            type="button"
            onClick={() => {
              setActiveView('pdf');
              setShowInlinePdf(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5" />
            Read PDF Inline
          </button>
        </div>
      </div>

      {/* Segmented Section Navigation */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 border border-slate-200 rounded-lg w-fit">
        {(
          [
            { id: 'all', label: 'All Sections' },
            { id: 'architecture', label: '01. Architecture & Data Flow' },
            { id: 'mobile', label: '02. Flutter Mobile Workflow' },
            { id: 'webgis', label: '03. WebGIS & Network Layers' },
            { id: 'pdf', label: '04. Full 4-Page PDF' },
          ] as { id: CaseStudyView; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setActiveView(tab.id);
              if (tab.id === 'pdf') setShowInlinePdf(true);
            }}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeView === tab.id
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* CHAPTER 01: IMPLEMENTED ARCHITECTURE & OPERATIONAL DATA FLOW */}
      {showArchitecture && (
        <section className="space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="text-xs font-mono text-slate-500">
                01. Backend &amp; Production Data Integration
              </div>
              <h3 className="mt-1 text-xl font-bold text-slate-900">
                Shared Django REST API Layer for Mobile &amp; WebGIS Operations
              </h3>
            </div>
            <p className="text-xs text-slate-500 max-w-md">
              One shared backend and production PostgreSQL / PostGIS database support both field survey capture and browser-based GIS operations.
            </p>
          </div>

          {/* Implemented Application Architecture Diagram */}
          <div className="bg-slate-900 text-white rounded-xl p-6 sm:p-8 border border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-5 mb-6 border-b border-slate-800">
              <div className="text-xs font-mono text-slate-300 tracking-wide">
                Implemented Production Application Stack
              </div>
              <div className="text-xs font-mono text-slate-400">
                Live utility operating environment · NESCO
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-7 gap-4 items-center">
              <div className="md:col-span-2 p-4 rounded-lg bg-slate-800/70 border border-slate-700/80">
                <div className="text-[11px] font-mono text-blue-300">Mobile Client</div>
                <div className="mt-1 text-sm font-semibold text-white">Mobile Field App</div>
                <div className="mt-1 text-xs text-slate-300">
                  Flutter · Dart · GPS survey · Offline capture
                </div>
              </div>

              <div className="hidden md:flex justify-center text-slate-400 font-mono text-sm">
                ↔
              </div>

              <div className="md:col-span-2 p-4 rounded-lg bg-blue-950/60 border border-blue-500/40">
                <div className="text-[11px] font-mono text-blue-300">Central Application Layer</div>
                <div className="mt-1 text-sm font-semibold text-white">Backend REST API</div>
                <div className="mt-1 text-xs text-slate-300">
                  Python · Django REST API · Shared services
                </div>
              </div>

              <div className="hidden md:flex justify-center text-slate-400 font-mono text-sm">
                ↔
              </div>

              <div className="md:col-span-2 p-4 rounded-lg bg-slate-800/70 border border-slate-700/80">
                <div className="text-[11px] font-mono text-blue-300">Spatial Data Store</div>
                <div className="mt-1 text-sm font-semibold text-white">Production GIS DB</div>
                <div className="mt-1 text-xs text-slate-300">
                  PostgreSQL · PostGIS · Central spatial records
                </div>
              </div>
            </div>

            <div className="flex justify-center py-2 text-slate-400 font-mono text-sm">
              ↕
            </div>

            <div className="max-w-2xl mx-auto p-4 rounded-lg bg-slate-800/70 border border-slate-700/80 text-center">
              <div className="text-[11px] font-mono text-blue-300">Browser Operations Client</div>
              <div className="mt-1 text-sm font-semibold text-white">WebGIS Interface</div>
              <div className="mt-1 text-xs text-slate-300">
                HTML · CSS · JavaScript · GIS layers · Asset lookup · Consumer location &amp; Google Maps navigation
              </div>
            </div>

            <p className="mt-6 pt-4 border-t border-slate-800 text-xs text-slate-400 leading-relaxed">
              Both frontend applications are integrated with the same production data environment through the Django-based REST API. This overview represents the implemented application stack; it does not imply unverified SCADA, AMI, or external-system integrations, and internal endpoints, credentials, and schemas are intentionally omitted.
            </p>
          </div>

          {/* 4-Step Operational Data Flow & Core Spatial Entities */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6">
              <div className="text-xs font-mono text-slate-500 mb-4">
                Operational Data Flow (Field Survey → Production Spatial Database → WebGIS)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {OPERATIONAL_DATA_FLOW.map((item) => (
                  <div key={item.step} className="pt-3 border-t border-slate-100 first:border-t-0 sm:first:border-t sm:border-slate-100">
                    <div className="flex items-center gap-2 text-xs font-mono text-blue-700 font-semibold">
                      <span>Step {item.step}</span>
                      <ArrowRight className="w-3 h-3 text-slate-400" />
                    </div>
                    <h4 className="mt-1 text-sm font-semibold text-slate-900">
                      {item.title}
                    </h4>
                    <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
              <div>
                <div className="text-xs font-mono text-slate-500">
                  Core Spatial &amp; Operational Records
                </div>
                <p className="mt-2 text-sm text-slate-800 leading-relaxed font-medium">
                  {CORE_SPATIAL_RECORDS.join(' · ')}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-200">
                <div className="text-xs font-mono text-slate-500">
                  Verified Production Outcome
                </div>
                <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                  Solves incomplete field-to-office network traceability by allowing utility staff to capture, validate, locate, and inspect distribution-network assets and new consumer connections directly against the live PostGIS database.
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* CHAPTER 02: FLUTTER MOBILE FIELD WORKFLOW */}
      {showMobile && (
        <section className="space-y-6 pt-2">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="text-xs font-mono text-slate-500">
                02. Flutter &amp; Dart Field Survey Application
              </div>
              <h3 className="mt-1 text-xl font-bold text-slate-900">
                Field Workflow: Registration, Serving-Pole Selection &amp; New Connection Survey
              </h3>
            </div>
            <p className="text-xs text-slate-500 max-w-md">
              Actual sanitized field screenshots from the deployed mobile app. Click any screen to inspect full resolution.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {MOBILE_WORKFLOW_STEPS.map((step) => (
              <div
                key={step.index}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="px-5 pt-5 pb-3 flex items-baseline justify-between gap-2">
                    <span className="text-xs font-mono text-blue-700 font-semibold">
                      {step.index} · {step.kicker}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxFigure({
                          url: step.image,
                          title: `${step.index}. ${step.title}`,
                          caption: step.description,
                          note: 'Flutter & Dart Mobile Field Application · NESCO-GIS Production Deployment',
                        })
                      }
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-blue-700 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Maximize2 className="w-3 h-3" />
                      Zoom
                    </button>
                  </div>

                  <div
                    onClick={() =>
                      setLightboxFigure({
                        url: step.image,
                        title: `${step.index}. ${step.title}`,
                        caption: step.description,
                        note: 'Flutter & Dart Mobile Field Application · NESCO-GIS Production Deployment',
                      })
                    }
                    className="mx-5 rounded-lg bg-slate-100 border border-slate-200/80 p-4 flex items-center justify-center cursor-pointer group overflow-hidden"
                  >
                    <ResilientImage
                      src={step.image}
                      alt={`${step.title} — NESCO-GIS Flutter Mobile Screen`}
                      className="h-[340px] w-auto object-contain rounded-md shadow-xs group-hover:scale-[1.02] transition-transform duration-200"
                    />
                  </div>
                </div>

                <div className="p-5">
                  <h4 className="text-sm font-bold text-slate-900">{step.title}</h4>
                  <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Unboxed Field Capabilities Summary */}
          <div className="bg-white border border-slate-200 rounded-xl px-6 py-4 flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-4">
            <span className="text-xs font-mono font-semibold text-slate-900 shrink-0">
              Field Capabilities:
            </span>
            <p className="text-xs text-slate-600 leading-relaxed">
              {FIELD_CAPABILITIES.join(' · ')}
            </p>
          </div>
        </section>
      )}

      {/* CHAPTER 03: WEBGIS FRONTEND & NETWORK LAYERS */}
      {showWebGis && (
        <section className="space-y-6 pt-2">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="text-xs font-mono text-slate-500">
                03. WebGIS Frontend &amp; Operational Value
              </div>
              <h3 className="mt-1 text-xl font-bold text-slate-900">
                WebGIS: Real Distribution Layers &amp; Consumer/Meter Traceability
              </h3>
            </div>
            <div className="text-xs font-mono text-slate-500">
              Production portal:{' '}
              <span className="text-slate-800 font-semibold">gis-portal.nesco.gov.bd</span>{' '}
              (access governed by utility)
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left 7 Columns: Sanitized Production WebGIS Portal Screenshot */}
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between">
              <div
                onClick={() =>
                  setLightboxFigure({
                    url: '/assets/aistudio/nesco_webgis_portal.png',
                    title: 'Sanitized Production WebGIS Interface (gis-portal.nesco.gov.bd)',
                    caption:
                      'Actual HTML/CSS/JS Leaflet WebGIS application layout and network layer controls (33 kV source lines, 11 kV feeder lines, 0.4 kV LV lines, transformers, switches/breakers, service drops, and selected asset attribute panel).',
                    note: 'Specific feeder filters, asset identifiers, and operational values are masked for portfolio privacy.',
                  })
                }
                className="relative bg-slate-950 p-4 sm:p-5 flex-1 flex items-center justify-center cursor-pointer group overflow-hidden"
              >
                <ResilientImage
                  src="/assets/aistudio/nesco_webgis_portal.png"
                  alt="Sanitized production NESCO-GIS WebGIS operations portal interface"
                  className="w-full h-auto max-h-[420px] object-contain rounded-md group-hover:scale-[1.015] transition-transform duration-200"
                />
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxFigure({
                      url: '/assets/aistudio/nesco_webgis_portal.png',
                      title: 'Sanitized Production WebGIS Interface (gis-portal.nesco.gov.bd)',
                      caption:
                        'Actual HTML/CSS/JS Leaflet WebGIS application layout and network layer controls (33 kV source lines, 11 kV feeder lines, 0.4 kV LV lines, transformers, switches/breakers, service drops, and selected asset attribute panel).',
                      note: 'Specific feeder filters, asset identifiers, and operational values are masked for portfolio privacy.',
                    });
                  }}
                  className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-900/90 text-white border border-slate-700 rounded-md hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  Inspect WebGIS Portal
                </button>
              </div>
              <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 text-xs text-slate-600 leading-relaxed">
                Sanitized production WebGIS interface: actual application layout, Leaflet canvas, and network layer controls are retained; specific feeder filters, customer names, and operational identifiers are masked.
              </div>
            </div>

            {/* Right 5 Columns: Network-Layer Schematic + WebGIS Capabilities */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-6">
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div
                  onClick={() =>
                    setLightboxFigure({
                      url: '/assets/aistudio/nesco_network_layer_map.png',
                      title: 'Distribution Network-Layer Spatial Detail (OpenStreetMap)',
                      caption:
                        'Hierarchical geospatial trace showing substation boundary, 11 kV feeder line, distribution transformer (TR), 0.4 kV LV line, serving pole, service drop, and consumer meter location.',
                      note: 'NESCO-GIS Production Spatial Layer Topology',
                    })
                  }
                  className="relative bg-white p-3 cursor-pointer group overflow-hidden"
                >
                  <ResilientImage
                    src="/assets/aistudio/nesco_network_layer_map.png"
                    alt="NESCO-GIS OpenStreetMap network layer detail showing substation, 11 kV line, transformer, 0.4 kV LV line, pole, service drop, and meter location"
                    className="w-full h-56 object-contain group-hover:scale-[1.02] transition-transform duration-200"
                  />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setLightboxFigure({
                        url: '/assets/aistudio/nesco_network_layer_map.png',
                        title: 'Distribution Network-Layer Spatial Detail (OpenStreetMap)',
                        caption:
                          'Hierarchical geospatial trace showing substation boundary, 11 kV feeder line, distribution transformer (TR), 0.4 kV LV line, serving pole, service drop, and consumer meter location.',
                        note: 'NESCO-GIS Production Spatial Layer Topology',
                      });
                    }}
                    className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium bg-white/95 text-slate-800 border border-slate-200 rounded-md hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <Maximize2 className="w-3 h-3" />
                    Zoom Map
                  </button>
                </div>
                <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 text-[11px] font-mono text-slate-600">
                  Layers: 11 kV line · 0.4 kV LV line · distribution transformer (TR) · pole · service drop · consumer/meter location
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-5 flex-1">
                <h4 className="text-sm font-bold text-slate-900">
                  WebGIS Interface Capabilities
                </h4>
                <ul className="mt-3 space-y-2.5 text-xs text-slate-600 leading-relaxed">
                  {WEBGIS_CAPABILITIES.map((cap, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="font-mono text-blue-700 font-semibold shrink-0">
                        0{idx + 1}.
                      </span>
                      <span>{cap}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 text-xs text-slate-600 leading-relaxed">
            <span className="font-semibold text-slate-900">
              Production Use &amp; Operational Value:{' '}
            </span>
            The Flutter mobile and WebGIS applications are deployed in a live utility environment and integrated with the shared PostgreSQL / PostGIS production database. They support end-to-end new-connection survey capture, serving-network association, consumer/meter location traceability, and rapid geographic lookup for field staff. Customer names, tracking numbers, exact GPS coordinates, and detailed operational identifiers are excluded from this portfolio copy.
          </div>
        </section>
      )}

      {/* CHAPTER 04: FULL 4-PAGE CASE STUDY PDF */}
      {showPdfSection && (
        <section className="space-y-4 pt-2">
          <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-xs font-mono text-slate-500">
                04. Original 4-Page Engineering Portfolio Case Study
              </div>
              <h3 className="mt-1 text-base font-bold text-slate-900">
                NESCO-GIS Production GIS Operations Platform (PDF, 4 Pages)
              </h3>
              <p className="mt-1 text-xs text-slate-600">
                Developed by Sk. Humain Ahmed · Executive Engineer · GIS Based Management System, NESCO.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setShowInlinePdf((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                <BookOpen className="w-3.5 h-3.5" />
                {showInlinePdf ? 'Hide Inline PDF' : 'Preview PDF Inline'}
              </button>
              <a
                href={pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
              >
                Open in New Tab
                <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
              </a>
              <a
                href={pdfUrl}
                download="NESCO_GIS_Portfolio_Case_Study.pdf"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                Download PDF
              </a>
            </div>
          </div>

          {showInlinePdf && (
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden h-[780px]">
              <iframe
                src={pdfUrl}
                title="NESCO-GIS Production GIS Operations Platform Case Study PDF"
                className="w-full h-full"
              />
            </div>
          )}
        </section>
      )}

      {/* Fullscreen Figure Lightbox Modal */}
      {lightboxFigure && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/90 flex items-center justify-center p-4 sm:p-8"
          onClick={() => setLightboxFigure(null)}
        >
          <div
            className="max-w-5xl w-full bg-white rounded-xl overflow-hidden border border-slate-200 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-slate-200">
              <div className="min-w-0">
                <div className="text-sm font-bold text-slate-900 truncate">
                  {lightboxFigure.title}
                </div>
                {lightboxFigure.note && (
                  <div className="text-[11px] font-mono text-slate-500 truncate">
                    {lightboxFigure.note}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => setLightboxFigure(null)}
                aria-label="Close figure inspection modal"
                className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 bg-slate-900 flex items-center justify-center">
              <ResilientImage
                src={lightboxFigure.url}
                alt={lightboxFigure.title}
                className="max-h-[70vh] w-auto object-contain rounded-md"
              />
            </div>
            <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 text-xs text-slate-600 leading-relaxed">
              {lightboxFigure.caption}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

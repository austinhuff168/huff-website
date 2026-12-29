
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import * as maplibregl from "maplibre-gl";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

import type { Opportunity } from "../types/opportunity";

import {
  formatCurrency,
  getPriorityScore,
  getPriorityLevel,
} from "../types/opportunity";

type Props = {
  opportunities: Opportunity[];
};

const offices = [
  {
    name: "Aberdeen",
    subtitle: "Corporate Headquarters",
    coordinates: [-98.4865, 45.4647] as [number, number],
  },
  {
    name: "Sioux Falls",
    subtitle: "Regional Growth Market",
    coordinates: [-96.7311, 43.5446] as [number, number],
  },
  {
    name: "Norfolk",
    subtitle: "Nebraska Regional Office",
    coordinates: [-97.4138, 42.0327] as [number, number],
  },
];

const statusColors: Record<string, string> = {
  Awarded: "#22c55e",
  Unsuccessful: "#ef4444",
  Disregarded: "#9ca3af",
  "On Hold": "#60a5fa",
};

function getMarkerColor(project: Opportunity) {
  if (project.status !== "Active") {
    return statusColors[project.status] || "#9ca3af";
  }

  const score = getPriorityScore(project);

  if (score >= 75) return "#f97316";
  if (score >= 50) return "#e0b66f";

  return "#cbd5e1";
}

function getMarkerSize(project: Opportunity) {
  const value = project.estimatedValue ?? 0;

  if (value >= 25000000) return 22;
  if (value >= 10000000) return 18;
  if (value >= 5000000) return 15;
  if (value >= 1000000) return 12;

  return 10;
}

function escapeHTML(value: unknown) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export default function OpportunityMap({
  opportunities,
}: Props) {
  const router = useRouter();

  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);

  const projectMarkers = useRef<maplibregl.Marker[]>([]);
  const officeMarkers = useRef<maplibregl.Marker[]>([]);
  const popups = useRef<maplibregl.Popup[]>([]);

  const [loaded, setLoaded] = useState(false);
  const [showOffices, setShowOffices] = useState(true);
  const [showProjects, setShowProjects] = useState(true);
  const [mapError, setMapError] = useState(false);

  const mappedProjects = opportunities.filter(
    (project) =>
      project.latitude !== null &&
      project.longitude !== null &&
      Number.isFinite(project.latitude) &&
      Number.isFinite(project.longitude)
  );

 // INITIALIZE MAP

// INITIALIZE MAP

useEffect(() => {
  if (!mapContainer.current || map.current) return;

  maplibregl.setWorkerUrl("/maplibre-gl-worker.mjs");

  const instance = new maplibregl.Map({
    container: mapContainer.current,

    style:
      "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json",

    center: [-97.8, 43.8],

    zoom: 5.1,
    minZoom: 3,
    maxZoom: 18,

    pitch: 0,
    bearing: 0,
  });

  map.current = instance;

  // NAVIGATION CONTROLS

  instance.addControl(
    new maplibregl.NavigationControl({
      showCompass: true,
    }),
    "top-right"
  );

  // ERROR REPORTING

  instance.on("error", (event) => {
    console.error("Forward100 Map Error:", event.error);

    if (!instance.isStyleLoaded()) {
      setMapError(true);
    }
  });

  // MAP LOADED

  instance.on("load", () => {
    setLoaded(true);
    setMapError(false);
    instance.resize();
  });

  // RESPONSIVE MAP SIZING

  const observer = new ResizeObserver(() => {
    instance.resize();
  });

  observer.observe(mapContainer.current);

  // CLEANUP

  return () => {
    observer.disconnect();

    popups.current.forEach((popup) =>
      popup.remove()
    );

    popups.current = [];

    instance.remove();

    map.current = null;
    setLoaded(false);
  };
}, []);


  // HUFF OFFICE MARKERS

  useEffect(() => {
    if (!loaded || !map.current) return;

    officeMarkers.current.forEach((marker) =>
      marker.remove()
    );

    officeMarkers.current = [];

    if (!showOffices) return;

    offices.forEach((office) => {
      const element = document.createElement("div");

      element.style.position = "relative";
      element.style.width = "24px";
      element.style.height = "24px";
      element.style.cursor = "pointer";

      element.innerHTML = `
        <div style="
          position:absolute;
          width:70px;
          height:70px;
          top:50%;
          left:50%;
          transform:translate(-50%,-50%);
          border:1px dashed #c47b90;
          background:rgba(196,123,144,0.08);
          border-radius:50%;
        "></div>

        <div style="
          position:absolute;
          inset:0;
          background:#792b40;
          border:2px solid #ffffff;
          border-radius:50%;
          box-shadow:0 0 20px rgba(196,123,144,0.5);
          display:flex;
          align-items:center;
          justify-content:center;
          color:white;
          font-size:10px;
          font-weight:bold;
        ">H</div>

        <div style="
          position:absolute;
          top:-23px;
          left:50%;
          transform:translateX(-50%);
          white-space:nowrap;
          color:white;
          font-size:11px;
          font-weight:700;
          letter-spacing:1px;
          text-shadow:0 1px 5px black;
        ">
          ${escapeHTML(office.name.toUpperCase())}
        </div>
      `;

      const popup = new maplibregl.Popup({
        offset: 25,
        closeButton: false,
        closeOnClick: false,
        className: "forward100-popup",
      }).setHTML(`
        <div style="padding:8px;min-width:180px;">
          <div style="
            color:#792b40;
            font-size:10px;
            font-weight:700;
            letter-spacing:1px;
          ">
            HUFF CONSTRUCTION
          </div>

          <div style="
            font-size:18px;
            font-weight:600;
            margin-top:8px;
          ">
            ${escapeHTML(office.name)}
          </div>

          <div style="
            font-size:12px;
            color:#737373;
            margin-top:5px;
          ">
            ${escapeHTML(office.subtitle)}
          </div>
        </div>
      `);

      const marker = new maplibregl.Marker({
        element,
        anchor: "center",
      })
        .setLngLat(office.coordinates)
        .addTo(map.current!);

      element.addEventListener("mouseenter", () => {
        if (!map.current) return;

        popup
          .setLngLat(office.coordinates)
          .addTo(map.current);
      });

      element.addEventListener("mouseleave", () => {
        popup.remove();
      });

      officeMarkers.current.push(marker);
      popups.current.push(popup);
    });

    return () => {
      officeMarkers.current.forEach((marker) =>
        marker.remove()
      );

      officeMarkers.current = [];
    };
  }, [loaded, showOffices]);

  // PROJECT MARKERS

  useEffect(() => {
    if (!loaded || !map.current) return;

    projectMarkers.current.forEach((marker) =>
      marker.remove()
    );

    projectMarkers.current = [];

    if (!showProjects) return;

    const activePopups: maplibregl.Popup[] = [];

    opportunities.forEach((project) => {
      if (
        project.latitude === null ||
        project.longitude === null ||
        !Number.isFinite(project.latitude) ||
        !Number.isFinite(project.longitude)
      ) {
        return;
      }

      const coordinates: [number, number] = [
        project.longitude,
        project.latitude,
      ];

      const score = getPriorityScore(project);
      const priority = getPriorityLevel(score);

      const color = getMarkerColor(project);
      const size = getMarkerSize(project);

      const element = document.createElement("button");

      element.type = "button";

      element.setAttribute(
        "aria-label",
        `View ${project.name}`
      );

      element.style.width = `${size}px`;
      element.style.height = `${size}px`;
      element.style.background = color;
      element.style.border = "2px solid white";
      element.style.borderRadius = "50%";
      element.style.cursor = "pointer";
      element.style.boxShadow = `0 0 12px ${color}70`;

      const popup = new maplibregl.Popup({
        offset: 20,
        closeButton: false,
        closeOnClick: false,
        maxWidth: "340px",
        className: "forward100-popup",
      }).setHTML(`
        <div style="
          width:260px;
          padding:8px;
          font-family:Arial,sans-serif;
        ">

          <div style="
            font-size:10px;
            font-weight:700;
            letter-spacing:1px;
            color:#792b40;
          ">
            ${escapeHTML(project.market.toUpperCase())}
            / ${escapeHTML(project.year)}
          </div>

          <div style="
            font-size:17px;
            line-height:1.3;
            font-weight:700;
            margin-top:10px;
            color:#191919;
          ">
            ${escapeHTML(project.name)}
          </div>

          <div style="
            font-size:11px;
            color:#737373;
            margin-top:6px;
          ">
            ${escapeHTML(project.city)},
            ${escapeHTML(project.state)}
            · ${escapeHTML(project.office)}
          </div>

          <div style="
            display:grid;
            grid-template-columns:1fr 1fr;
            gap:12px;
            margin-top:16px;
            padding-top:14px;
            border-top:1px solid #e5e5e5;
          ">

            <div>
              <div style="
                font-size:10px;
                color:#737373;
              ">
                Estimated Value
              </div>

              <div style="
                font-size:20px;
                font-weight:700;
                margin-top:5px;
              ">
                ${escapeHTML(
                  formatCurrency(project.estimatedValue)
                )}
              </div>
            </div>

            <div>
              <div style="
                font-size:10px;
                color:#737373;
              ">
                Priority
              </div>

              <div style="
                font-size:20px;
                font-weight:700;
                margin-top:5px;
              ">
                ${score}/100
              </div>
            </div>

          </div>

          <div style="
            font-size:11px;
            line-height:1.7;
            margin-top:14px;
            color:#525252;
          ">
            Delivery:
            ${escapeHTML(project.deliveryMethod)}
            <br>
            Status:
            ${escapeHTML(project.status)}
            <br>
            Priority:
            ${escapeHTML(priority)}
            <br>
            Verification:
            ${escapeHTML(project.verificationStatus)}
          </div>

          <div style="
            background:#f5f5f5;
            border-radius:5px;
            padding:10px;
            margin-top:12px;
            font-size:11px;
            line-height:1.6;
          ">
            ${escapeHTML(
              project.recommendedAction ||
              "Further research required."
            )}
          </div>

          <div style="
            color:#792b40;
            font-size:11px;
            font-weight:700;
            margin-top:15px;
          ">
            Click marker to view project →
          </div>

        </div>
      `);

      const marker = new maplibregl.Marker({
        element,
        anchor: "center",
      })
        .setLngLat(coordinates)
        .addTo(map.current!);

      function openPreview() {
        if (!map.current) return;

        popup
          .setLngLat(coordinates)
          .addTo(map.current);
      }

      element.addEventListener(
        "mouseenter",
        openPreview
      );

      element.addEventListener(
        "focus",
        openPreview
      );

      element.addEventListener("mouseleave", () => {
        popup.remove();
      });

      element.addEventListener("blur", () => {
        popup.remove();
      });

      element.addEventListener("click", (event) => {
        event.stopPropagation();

        popup.remove();

        router.push(
          `/forward100/opportunities/${encodeURIComponent(
            project.slug
          )}`
        );
      });

      projectMarkers.current.push(marker);
      activePopups.push(popup);
    });

    return () => {
      projectMarkers.current.forEach((marker) =>
        marker.remove()
      );

      activePopups.forEach((popup) =>
        popup.remove()
      );

      projectMarkers.current = [];
    };
  }, [loaded, opportunities, showProjects, router]);

  // MAP CONTROLS

  function resetMap() {
    map.current?.flyTo({
      center: [-97.8, 43.8],
      zoom: 5.1,
      duration: 1200,
    });
  }

  function focusOffice(
    coordinates: [number, number]
  ) {
    map.current?.flyTo({
      center: coordinates,
      zoom: 8,
      duration: 1200,
    });
  }

  function fitProjects() {
    if (!map.current || mappedProjects.length === 0) {
      return;
    }

    const bounds = new maplibregl.LngLatBounds();

    mappedProjects.forEach((project) => {
      bounds.extend([
        project.longitude!,
        project.latitude!,
      ]);
    });

    map.current.fitBounds(bounds, {
      padding: 90,
      maxZoom: 10,
      duration: 1200,
    });
  }

  return (
    <section className="overflow-hidden rounded-xl border border-neutral-200 bg-white">

      {/* MAP HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 p-5">

        <div>
          <h2 className="text-lg font-semibold">
            Regional Opportunity Network
          </h2>

          <p className="mt-1 text-xs text-neutral-500">
            {mappedProjects.length} mapped opportunities
            {" · "}
            {opportunities.length - mappedProjects.length}
            {" without coordinates"}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">

          <button
            onClick={fitProjects}
            disabled={!loaded || mappedProjects.length === 0}
            className="rounded-md border border-neutral-200 px-3 py-2 text-xs font-medium disabled:opacity-50"
          >
            Fit Projects
          </button>

          <button
            onClick={resetMap}
            disabled={!loaded}
            className="rounded-md border border-neutral-200 px-3 py-2 text-xs font-medium disabled:opacity-50"
          >
            Reset Map
          </button>

        </div>
      </div>

      {/* OFFICE SHORTCUTS */}

      <div className="flex flex-wrap gap-2 border-b border-neutral-200 bg-neutral-50 p-4">

        {offices.map((office) => (
          <button
            key={office.name}
            onClick={() =>
              focusOffice(office.coordinates)
            }
            disabled={!loaded}
            className="rounded-md border border-neutral-200 bg-white px-4 py-2 text-xs font-medium transition-colors hover:border-[#792b40] hover:text-[#792b40] disabled:opacity-50"
          >
            {office.name}
          </button>
        ))}

      </div>

      {/* MAP */}

      <div className="relative bg-[#171e26]">

        <div
          ref={mapContainer}
          className="h-[520px] w-full md:h-[650px]"
        />

        {!loaded && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#171e26] text-sm text-neutral-400">
            {mapError
              ? "Map unavailable. Check your internet connection."
              : "Loading regional intelligence..."}
          </div>
        )}

        {/* MAP LEGEND */}

        <div className="absolute bottom-9 left-4 max-w-[210px] rounded-lg border border-white/10 bg-[#191919]/95 p-4 text-white shadow-lg">

          <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-400">
            Map Legend
          </p>

          <div className="space-y-3">

            {[
              ["#792b40", "Huff Office"],
              ["#f97316", "High Priority"],
              ["#e0b66f", "Medium Priority"],
              ["#cbd5e1", "Low Priority"],
              ["#22c55e", "Awarded"],
              ["#ef4444", "Unsuccessful"],
              ["#9ca3af", "Disregarded"],
              ["#60a5fa", "On Hold"],
            ].map(([color, label]) => (
              <div
                key={label}
                className="flex items-center gap-3"
              >

                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ background: color }}
                />

                <span className="text-[10px] text-neutral-300">
                  {label}
                </span>

              </div>
            ))}

          </div>
        </div>

        {/* MAP LAYERS */}

        <div className="absolute right-4 top-32 space-y-3 rounded-lg border border-white/10 bg-[#191919]/95 p-4 text-white shadow-lg">

          <p className="text-[10px] uppercase tracking-wider text-neutral-400">
            Map Layers
          </p>

          <label className="flex items-center gap-2 text-xs">

            <input
              type="checkbox"
              checked={showOffices}
              onChange={(e) =>
                setShowOffices(e.target.checked)
              }
              className="accent-[#792b40]"
            />

            Huff Offices

          </label>

          <label className="flex items-center gap-2 text-xs">

            <input
              type="checkbox"
              checked={showProjects}
              onChange={(e) =>
                setShowProjects(e.target.checked)
              }
              className="accent-[#792b40]"
            />

            Opportunities

          </label>

        </div>
      </div>

      {/* FOOTER */}

      <div className="flex flex-wrap justify-between gap-3 border-t border-neutral-200 px-5 py-4 text-[11px] text-neutral-500">

        <span>
          Hover over an opportunity to preview its profile.
        </span>

        <span>
          Marker size represents estimated project value.
        </span>

      </div>

    </section>
  );
}

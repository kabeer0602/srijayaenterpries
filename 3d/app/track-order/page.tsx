"use client";
import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Search,
  Package,
  Truck,
  CheckCircle2,
  Clock,
  MapPin,
  Copy,
  Check,
  AlertCircle,
  ExternalLink,
  Plane,
  ShieldCheck,
  FileText,
  Navigation,
  ArrowRight,
  Sparkles,
  Phone,
} from "lucide-react";
import { useAuth, OrderRecord } from "@/context/AuthContext";
import { fadeUp } from "@/lib/animations";

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const queryId = searchParams.get("id");
  const { orders, getOrderById } = useAuth();

  const [searchQuery, setSearchQuery] = useState(queryId || "KLB-984210");
  const [activeOrder, setActiveOrder] = useState<OrderRecord | null>(null);
  const [copied, setCopied] = useState(false);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    const idToSearch = queryId || "KLB-984210";
    setSearchQuery(idToSearch);
    const found = getOrderById(idToSearch) || orders[0] || null;
    setActiveOrder(found);
    setSearched(true);
  }, [queryId, orders, getOrderById]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery) return;
    const found = getOrderById(searchQuery);
    setActiveOrder(found || null);
    setSearched(true);
  };

  const handleQuickSelect = (id: string) => {
    setSearchQuery(id);
    const found = getOrderById(id);
    setActiveOrder(found || null);
    setSearched(true);
  };

  const copyTracking = (num: string) => {
    navigator.clipboard.writeText(num);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Build dynamic stages based on current order status
  const getStages = (status: OrderRecord["status"]) => {
    const isDelivered = status === "Delivered";
    const isOut = status === "Out for Delivery" || isDelivered;
    const isInTransit = status === "In Transit" || isOut;
    const isPacked = status === "Packed" || isInTransit;

    return [
      {
        title: "Order Confirmed",
        subtitle: "Verified & queued",
        date: "Sep 06, 10:24 AM",
        location: "Paris Atelier, FR",
        done: true,
        icon: CheckCircle2,
      },
      {
        title: "Custom Tailored & Packed",
        subtitle: "Quality inspected",
        date: "Sep 07, 02:15 PM",
        location: "Atelier Cleanroom 02",
        done: isPacked,
        active: status === "Packed",
        icon: Package,
      },
      {
        title: "In Transit (Air Priority)",
        subtitle: "Flight DHL 492",
        date: "Sep 07, 08:30 PM",
        location: "Charles de Gaulle (CDG) ➔ JFK",
        done: isInTransit,
        active: status === "In Transit",
        icon: Plane,
      },
      {
        title: "Out for Delivery",
        subtitle: "Local courier van",
        date: "Today, 09:15 AM",
        location: "Manhattan Hub 04",
        done: isDelivered,
        active: status === "Out for Delivery",
        icon: Truck,
      },
      {
        title: "Delivered",
        subtitle: "Signature doorstep drop",
        date: isDelivered ? "Today, 02:40 PM" : "Est. Today by 6:00 PM",
        location: "Destination Doorstep",
        done: isDelivered,
        active: false,
        icon: MapPin,
      },
    ];
  };

  const currentStages = activeOrder ? getStages(activeOrder.status) : [];
  const activeStageIndex = currentStages.findIndex((s) => s.active);
  const progressPercent =
    activeOrder?.status === "Delivered"
      ? 100
      : activeStageIndex !== -1
      ? Math.round((activeStageIndex / (currentStages.length - 1)) * 100)
      : 75;

  // Realistic logistics micro-feed for the active shipment
  const activityLogs = [
    {
      time: "Today, 09:15 AM",
      status: "Out for Delivery",
      detail: "Shipment loaded onto local courier vehicle. Courier: Marcus V. (Vehicle #NY-402)",
      hub: "Manhattan Distribution Hub 04",
      highlight: true,
    },
    {
      time: "Today, 06:40 AM",
      status: "Arrived at Sort Facility",
      detail: "Package processed through inbound sorting facility and assigned to route.",
      hub: "New York Metro Gateway",
    },
    {
      time: "Sep 08, 11:20 PM",
      status: "Customs Clearance Complete",
      detail: "Formal customs clearance verified and import duties pre-cleared.",
      hub: "JFK International Airport Hub, NY",
    },
    {
      time: "Sep 07, 08:30 PM",
      status: "Departed Origin Airport",
      detail: "Departed on scheduled air freight flight DHL 492.",
      hub: "Paris Charles de Gaulle (CDG)",
    },
    {
      time: "Sep 07, 02:15 PM",
      status: "Handed Over to Carrier",
      detail: "Package collected directly from KLUB Atelier Paris.",
      hub: "Paris Atelier Logistics Desk",
    },
  ];

  return (
    <div
      style={{
        paddingTop: 110,
        paddingBottom: 120,
        background: "var(--color-background)",
        minHeight: "92vh",
      }}
    >
      {/* Broad Container — Expands generously across desktop screens */}
      <div
        style={{
          width: "100%",
          maxWidth: 1360,
          margin: "0 auto",
          paddingLeft: "clamp(16px, 4vw, 40px)",
          paddingRight: "clamp(16px, 4vw, 40px)",
        }}
      >
        {/* Header & Search */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          style={{ textAlign: "center", marginBottom: 36 }}
        >
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "4px 14px",
              borderRadius: 999,
              background: "rgba(0, 194, 203, 0.1)",
              border: "1px solid rgba(0, 194, 203, 0.3)",
              marginBottom: 14,
            }}
          >
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: "50%",
                background: "var(--color-accent)",
                boxShadow: "0 0 8px var(--color-accent)",
                animation: "pulse 1.8s infinite",
              }}
            />
            <span
              style={{
                fontSize: 11,
                fontWeight: 800,
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                color: "var(--color-accent)",
              }}
            >
              Realtime Logistics Radar
            </span>
          </div>

          <h1
            className="font-display"
            style={{
              fontSize: "clamp(34px, 5.2vw, 68px)",
              lineHeight: 1.05,
              letterSpacing: "-0.02em",
              marginBottom: 12,
            }}
          >
            TRACK YOUR SHIPMENT
          </h1>
          <p style={{ color: "var(--color-muted)", fontSize: 15, maxWidth: 560, margin: "0 auto" }}>
            Monitor your capsule drop in real time with live GPS telematics, air priority status, and doorstep ETA.
          </p>

          {/* Broad, High-Tech Search Bar */}
          <form
            onSubmit={handleSearch}
            style={{
              maxWidth: 680,
              margin: "24px auto 0",
              display: "flex",
              gap: 8,
              background: "var(--color-surface)",
              padding: 6,
              borderRadius: "var(--radius-sm)",
              border: "1.5px solid var(--color-border)",
              boxShadow: "0 12px 36px rgba(0,0,0,0.06)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", flex: 1, paddingLeft: 14 }}>
              <Search size={18} style={{ color: "var(--color-muted)", marginRight: 12, flexShrink: 0 }} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Enter Order # (e.g. KLB-984210) or Carrier Tracking Code..."
                style={{
                  width: "100%",
                  border: "none",
                  background: "transparent",
                  outline: "none",
                  fontSize: 14,
                  fontWeight: 600,
                  color: "var(--color-text)",
                  fontFamily: "inherit",
                }}
              />
            </div>
            <button
              type="submit"
              className="btn btn-primary"
              style={{
                padding: "12px 28px",
                borderRadius: "var(--radius-sm)",
                fontSize: 13,
                fontWeight: 700,
                letterSpacing: "0.06em",
              }}
            >
              Track Order
            </button>
          </form>

          {/* Quick-switch suggestions */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              marginTop: 14,
              flexWrap: "wrap",
            }}
          >
            <span style={{ fontSize: 11, fontWeight: 700, color: "var(--color-muted)", textTransform: "uppercase" }}>
              Quick Select:
            </span>
            <button
              type="button"
              onClick={() => handleQuickSelect("KLB-984210")}
              style={{
                background: activeOrder?.id === "KLB-984210" ? "var(--color-primary)" : "var(--color-surface)",
                color: activeOrder?.id === "KLB-984210" ? "var(--color-text-inverse)" : "var(--color-text)",
                border: "1px solid var(--color-border)",
                borderRadius: 999,
                padding: "3px 12px",
                fontSize: 11,
                fontWeight: 700,
                cursor: "pointer",
                transition: "all 0.2s ease",
              }}
            >
              KLB-984210 • Out for Delivery
            </button>
            <button
              type="button"
              onClick={() => handleQuickSelect("KLB-871923")}
              style={{
                background: activeOrder?.id === "KLB-871923" ? "var(--color-primary)" : "var(--color-surface)",
                color: activeOrder?.id === "KLB-871923" ? "var(--color-text-inverse)" : "var(--color-text)",
                border: "1px solid var(--color-border)",
                borderRadius: 999,
                padding: "3px 12px",
                fontSize: 11,
                fontWeight: 700,
                cursor: "pointer",
                transition: "all 0.2s ease",
              }}
            >
              KLB-871923 • Delivered
            </button>
          </div>
        </motion.div>

        {/* Tracking Result — Broad, commanding card architecture */}
        {activeOrder ? (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            style={{
              background: "var(--color-surface)",
              border: "1px solid var(--color-border)",
              borderRadius: "var(--radius-md)",
              overflow: "hidden",
              boxShadow: "0 24px 70px -15px rgba(0,0,0,0.09)",
            }}
          >
            {/* Top Command Banner: Order Identity + Carrier Telematics */}
            <div
              style={{
                padding: "24px 32px",
                background: "var(--color-background)",
                borderBottom: "1px solid var(--color-border)",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 20,
              }}
            >
              {/* Order Info & Live Status Badge */}
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                  <h2 style={{ fontSize: 22, fontWeight: 900, letterSpacing: "-0.01em", margin: 0 }}>
                    Order #{activeOrder.id}
                  </h2>
                  <span
                    style={{
                      background: "rgba(0, 194, 203, 0.14)",
                      color: "var(--color-accent)",
                      border: "1px solid var(--color-accent)",
                      borderRadius: 999,
                      padding: "4px 12px",
                      fontSize: 11,
                      fontWeight: 800,
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <span
                      style={{
                        width: 7,
                        height: 7,
                        borderRadius: "50%",
                        background: "var(--color-accent)",
                        animation: "pulse 1.5s infinite",
                      }}
                    />
                    {activeOrder.status}
                  </span>
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      padding: "4px 10px",
                      borderRadius: "var(--radius-sm)",
                      background: "var(--color-surface)",
                      border: "1px solid var(--color-border)",
                      color: "var(--color-muted)",
                      textTransform: "uppercase",
                    }}
                  >
                    {activeOrder.items.length} {activeOrder.items.length === 1 ? "Item" : "Items"} • ${activeOrder.total}
                  </span>
                </div>
                <p style={{ fontSize: 13, color: "var(--color-muted)", margin: 0 }}>
                  Placed on <strong>{activeOrder.date}</strong> • Payment verified via {activeOrder.paymentMethod}
                </p>
              </div>

              {/* Carrier & Estimated Delivery Highlights */}
              <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
                {/* ETA Box */}
                <div
                  style={{
                    padding: "10px 16px",
                    borderRadius: "var(--radius-sm)",
                    background: "rgba(0, 194, 203, 0.08)",
                    border: "1px solid rgba(0, 194, 203, 0.25)",
                    textAlign: "right",
                  }}
                >
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 800,
                      letterSpacing: "0.1em",
                      textTransform: "uppercase",
                      color: "var(--color-accent)",
                      display: "block",
                      marginBottom: 2,
                    }}
                  >
                    Estimated Arrival
                  </span>
                  <span style={{ fontSize: 14, fontWeight: 800, color: "var(--color-text)" }}>
                    {activeOrder.status === "Delivered" ? "Delivered Today" : "Today, by 6:00 PM"}
                  </span>
                </div>

                {/* Carrier Box */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    background: "var(--color-surface)",
                    padding: "10px 16px",
                    borderRadius: "var(--radius-sm)",
                    border: "1px solid var(--color-border)",
                  }}
                >
                  <div>
                    <span
                      style={{
                        fontSize: 10,
                        fontWeight: 700,
                        color: "var(--color-muted)",
                        textTransform: "uppercase",
                        display: "block",
                      }}
                    >
                      Carrier: {activeOrder.carrier}
                    </span>
                    <span
                      style={{
                        fontSize: 13,
                        fontWeight: 800,
                        fontFamily: "monospace",
                        letterSpacing: "0.04em",
                      }}
                    >
                      {activeOrder.trackingNumber}
                    </span>
                  </div>
                  <button
                    onClick={() => copyTracking(activeOrder.trackingNumber)}
                    style={{
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      padding: 6,
                      borderRadius: 4,
                      color: copied ? "var(--color-accent)" : "var(--color-muted)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      transition: "color 0.2s",
                    }}
                    title="Copy Tracking Number"
                    aria-label="Copy tracking number"
                  >
                    {copied ? <Check size={18} /> : <Copy size={18} />}
                  </button>
                </div>
              </div>
            </div>

            {/* Broad 5-Stage Live Visual Progress Tracker */}
            <div
              style={{
                padding: "36px 36px 32px",
                background: "var(--color-surface)",
                borderBottom: "1px solid var(--color-border)",
              }}
            >
              <div className="overflow-x-auto no-scrollbar pb-2">
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(5, 1fr)",
                    position: "relative",
                    alignItems: "flex-start",
                    minWidth: 720,
                  }}
                >
                  {/* Connecting Line with Progress Fill */}
                  <div
                    style={{
                      position: "absolute",
                      top: 22,
                      left: "10%",
                      right: "10%",
                      height: 4,
                      background: "var(--color-border)",
                      borderRadius: 2,
                      zIndex: 0,
                    }}
                  >
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${progressPercent}%` }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                      style={{
                        height: "100%",
                        background: "linear-gradient(90deg, var(--color-accent), #00e5ff)",
                        borderRadius: 2,
                        boxShadow: "0 0 12px var(--color-accent)",
                      }}
                    />
                  </div>

                  {/* 5 Stages */}
                  {currentStages.map((st, i) => {
                    const IconComponent = st.icon;
                    return (
                      <div
                        key={i}
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          textAlign: "center",
                          position: "relative",
                          zIndex: 1,
                          padding: "0 8px",
                        }}
                      >
                        {/* Circle Indicator */}
                        <div
                          style={{
                            width: 44,
                            height: 44,
                            borderRadius: "50%",
                            background: st.done
                              ? "var(--color-accent)"
                              : st.active
                              ? "var(--color-primary)"
                              : "var(--color-background)",
                            border: st.active
                              ? "3px solid var(--color-accent)"
                              : st.done
                              ? "none"
                              : "2px solid var(--color-border)",
                            color: st.done ? "#000000" : st.active ? "#ffffff" : "var(--color-muted)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            marginBottom: 12,
                            boxShadow: st.active
                              ? "0 0 20px rgba(0, 194, 203, 0.6)"
                              : st.done
                              ? "0 4px 12px rgba(0, 194, 203, 0.25)"
                              : "none",
                            transition: "all 0.3s ease",
                          }}
                        >
                          <IconComponent size={20} strokeWidth={st.done ? 2.5 : 2} />
                        </div>

                        {/* Stage Name */}
                        <span
                          style={{
                            fontSize: 13,
                            fontWeight: 800,
                            color: st.active ? "var(--color-accent)" : st.done ? "var(--color-text)" : "var(--color-muted)",
                            marginBottom: 4,
                            lineHeight: 1.2,
                          }}
                        >
                          {st.title}
                        </span>

                        {/* Timestamp & Location */}
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 700,
                            color: st.active ? "var(--color-text)" : "var(--color-muted)",
                            marginBottom: 2,
                          }}
                        >
                          {st.date}
                        </span>
                        <span
                          style={{
                            fontSize: 10,
                            color: "var(--color-muted)",
                            textTransform: "uppercase",
                            letterSpacing: "0.04em",
                          }}
                        >
                          {st.location}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Spread Out Content Grid: 2 Broad & Balanced Columns */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))",
                gap: 0,
              }}
            >
              {/* LEFT BROAD COLUMN: Telematics, Live Route, Activity Feed & Address */}
              <div
                style={{
                  padding: "36px 36px 40px",
                  borderRight: "1px solid var(--color-border)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 32,
                }}
              >
                {/* Flight & Ground Transit Telematics Card */}
                <div>
                  <h3
                    style={{
                      fontSize: 12,
                      fontWeight: 800,
                      letterSpacing: "0.12em",
                      textTransform: "uppercase",
                      color: "var(--color-muted)",
                      marginBottom: 16,
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <Navigation size={15} color="var(--color-accent)" />
                    Transit Route Telematics
                  </h3>

                  {/* Route Visualizer Box */}
                  <div
                    style={{
                      background: "var(--color-background)",
                      border: "1px solid var(--color-border)",
                      borderRadius: "var(--radius-sm)",
                      padding: "20px 24px",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        flexWrap: "wrap",
                        gap: 16,
                        marginBottom: 18,
                      }}
                    >
                      <div>
                        <span style={{ fontSize: 10, color: "var(--color-muted)", textTransform: "uppercase", fontWeight: 700 }}>
                          Origin
                        </span>
                        <h4 style={{ fontSize: 16, fontWeight: 800, margin: 0 }}>Paris Atelier (CDG)</h4>
                        <p style={{ fontSize: 12, color: "var(--color-muted)", margin: 0 }}>France</p>
                      </div>

                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 10,
                          flex: 1,
                          justifyContent: "center",
                          maxWidth: 240,
                          minWidth: 140,
                        }}
                      >
                        <div style={{ height: 1, flex: 1, background: "var(--color-border)" }} />
                        <div
                          style={{
                            padding: "6px 12px",
                            borderRadius: 999,
                            background: "rgba(0, 194, 203, 0.12)",
                            border: "1px solid var(--color-accent)",
                            display: "flex",
                            alignItems: "center",
                            gap: 6,
                          }}
                        >
                          <Plane size={13} color="var(--color-accent)" />
                          <span style={{ fontSize: 11, fontWeight: 800, color: "var(--color-accent)" }}>
                            DHL 492
                          </span>
                        </div>
                        <div style={{ height: 1, flex: 1, background: "var(--color-border)" }} />
                      </div>

                      <div style={{ textAlign: "right" }}>
                        <span style={{ fontSize: 10, color: "var(--color-muted)", textTransform: "uppercase", fontWeight: 700 }}>
                          Destination
                        </span>
                        <h4 style={{ fontSize: 16, fontWeight: 800, margin: 0 }}>
                          {activeOrder.shippingAddress.city} ({activeOrder.shippingAddress.zip})
                        </h4>
                        <p style={{ fontSize: 12, color: "var(--color-muted)", margin: 0 }}>
                          {activeOrder.shippingAddress.country}
                        </p>
                      </div>
                    </div>

                    {/* Telemetry Metrics Bar */}
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(110px, 1fr))",
                        gap: 12,
                        paddingTop: 16,
                        borderTop: "1px solid var(--color-border)",
                      }}
                    >
                      <div>
                        <span style={{ fontSize: 10, color: "var(--color-muted)", display: "block" }}>Air Distance</span>
                        <span style={{ fontSize: 13, fontWeight: 800 }}>5,834 km</span>
                      </div>
                      <div>
                        <span style={{ fontSize: 10, color: "var(--color-muted)", display: "block" }}>Service Class</span>
                        <span style={{ fontSize: 13, fontWeight: 800 }}>Express Priority</span>
                      </div>
                      <div>
                        <span style={{ fontSize: 10, color: "var(--color-muted)", display: "block" }}>Gross Weight</span>
                        <span style={{ fontSize: 13, fontWeight: 800 }}>1.85 kg</span>
                      </div>
                      <div>
                        <span style={{ fontSize: 10, color: "var(--color-muted)", display: "block" }}>Carbon Offset</span>
                        <span style={{ fontSize: 13, fontWeight: 800, color: "#10b981" }}>100% Neutral</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Realtime Checkpoint Activity Log */}
                <div>
                  <h3
                    style={{
                      fontSize: 12,
                      fontWeight: 800,
                      letterSpacing: "0.12em",
                      textTransform: "uppercase",
                      color: "var(--color-muted)",
                      marginBottom: 16,
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <Clock size={15} color="var(--color-accent)" />
                    Logistics Checkpoint Feed
                  </h3>

                  <div
                    style={{
                      background: "var(--color-background)",
                      border: "1px solid var(--color-border)",
                      borderRadius: "var(--radius-sm)",
                      padding: "20px 24px",
                      display: "flex",
                      flexDirection: "column",
                      gap: 20,
                    }}
                  >
                    {activityLogs.map((log, idx) => (
                      <div
                        key={idx}
                        style={{
                          display: "flex",
                          gap: 16,
                          alignItems: "flex-start",
                          position: "relative",
                        }}
                      >
                        {/* Dot indicator */}
                        <div
                          style={{
                            width: 10,
                            height: 10,
                            borderRadius: "50%",
                            background: log.highlight ? "var(--color-accent)" : "var(--color-border)",
                            boxShadow: log.highlight ? "0 0 8px var(--color-accent)" : "none",
                            marginTop: 5,
                            flexShrink: 0,
                          }}
                        />

                        {/* Content */}
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 6 }}>
                            <span style={{ fontSize: 13, fontWeight: 800, color: log.highlight ? "var(--color-accent)" : "var(--color-text)" }}>
                              {log.status}
                            </span>
                            <span style={{ fontSize: 11, color: "var(--color-muted)", fontWeight: 600 }}>
                              {log.time}
                            </span>
                          </div>
                          <p style={{ fontSize: 12, color: "var(--color-muted)", margin: "3px 0 2px", lineHeight: 1.45 }}>
                            {log.detail}
                          </p>
                          <span style={{ fontSize: 10, color: "var(--color-muted)", textTransform: "uppercase", fontWeight: 700 }}>
                            Location: {log.hub}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Delivery Destination & Instructions */}
                <div>
                  <h3
                    style={{
                      fontSize: 12,
                      fontWeight: 800,
                      letterSpacing: "0.12em",
                      textTransform: "uppercase",
                      color: "var(--color-muted)",
                      marginBottom: 16,
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <MapPin size={15} color="var(--color-accent)" />
                    Delivery Destination & Access Details
                  </h3>

                  <div
                    style={{
                      background: "var(--color-background)",
                      border: "1px solid var(--color-border)",
                      borderRadius: "var(--radius-sm)",
                      padding: "20px 24px",
                      display: "flex",
                      justifyContent: "space-between",
                      flexWrap: "wrap",
                      gap: 20,
                    }}
                  >
                    <div>
                      <span style={{ fontSize: 11, fontWeight: 800, color: "var(--color-muted)", textTransform: "uppercase", display: "block", marginBottom: 4 }}>
                        Recipient Name
                      </span>
                      <p style={{ fontWeight: 800, fontSize: 16, margin: "0 0 6px" }}>
                        {activeOrder.shippingAddress.firstName} {activeOrder.shippingAddress.lastName}
                      </p>
                      <p style={{ color: "var(--color-muted)", fontSize: 13, lineHeight: 1.6, margin: 0 }}>
                        {activeOrder.shippingAddress.address}<br />
                        {activeOrder.shippingAddress.city}, {activeOrder.shippingAddress.zip}<br />
                        {activeOrder.shippingAddress.country}
                      </p>
                    </div>

                    <div style={{ maxWidth: 280 }}>
                      <span style={{ fontSize: 11, fontWeight: 800, color: "var(--color-muted)", textTransform: "uppercase", display: "block", marginBottom: 6 }}>
                        Courier Instructions
                      </span>
                      <div
                        style={{
                          fontSize: 12,
                          color: "var(--color-muted)",
                          background: "var(--color-surface)",
                          padding: "10px 14px",
                          borderRadius: "var(--radius-sm)",
                          border: "1px solid var(--color-border)",
                          lineHeight: 1.5,
                        }}
                      >
                        ✓ Direct signature required upon delivery.<br />
                        ✓ Please leave with front desk / doorman if unavailable.
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* RIGHT COLUMN: Package Contents, Order Financials & Rapid Actions */}
              <div
                style={{
                  padding: "36px 36px 40px",
                  background: "var(--color-background)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 28,
                }}
              >
                {/* Package Items Section */}
                <div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: 16,
                    }}
                  >
                    <h3
                      style={{
                        fontSize: 12,
                        fontWeight: 800,
                        letterSpacing: "0.12em",
                        textTransform: "uppercase",
                        color: "var(--color-muted)",
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        margin: 0,
                      }}
                    >
                      <Package size={15} color="var(--color-accent)" />
                      Package Contents ({activeOrder.items.length} items)
                    </h3>
                    <span style={{ fontSize: 11, fontWeight: 700, color: "var(--color-muted)" }}>
                      Parcel #1 of 1
                    </span>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                    {activeOrder.items.map((item, i) => (
                      <div
                        key={i}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 14,
                          background: "var(--color-surface)",
                          padding: 12,
                          borderRadius: "var(--radius-sm)",
                          border: "1px solid var(--color-border)",
                        }}
                      >
                        <div
                          style={{
                            position: "relative",
                            width: 56,
                            height: 68,
                            borderRadius: 4,
                            overflow: "hidden",
                            flexShrink: 0,
                            background: "var(--color-surface-2)",
                          }}
                        >
                          <Image
                            src={item.product.images[0] || "/images/men-tee.jpg"}
                            alt={item.product.name}
                            fill
                            style={{ objectFit: "cover" }}
                            sizes="56px"
                          />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <Link
                            href={`/product/${item.product.slug}`}
                            style={{
                              fontSize: 13,
                              fontWeight: 700,
                              color: "var(--color-text)",
                              textDecoration: "none",
                              display: "block",
                              whiteSpace: "nowrap",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              marginBottom: 3,
                            }}
                          >
                            {item.product.name}
                          </Link>
                          <p style={{ fontSize: 12, color: "var(--color-muted)", margin: 0 }}>
                            Size: <strong>{item.size}</strong> • Color: <strong>{item.color}</strong> • Qty: {item.quantity}
                          </p>
                          <span
                            style={{
                              display: "inline-block",
                              fontSize: 10,
                              fontWeight: 700,
                              color: "var(--color-accent)",
                              textTransform: "uppercase",
                              marginTop: 4,
                            }}
                          >
                            SKU: KLB-{item.product.id.toUpperCase()}
                          </span>
                        </div>
                        <span style={{ fontSize: 14, fontWeight: 800, flexShrink: 0 }}>
                          ${(item.product.salePrice ?? item.product.price) * item.quantity}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Financial Summary */}
                <div
                  style={{
                    background: "var(--color-surface)",
                    borderRadius: "var(--radius-sm)",
                    border: "1px solid var(--color-border)",
                    padding: "20px 22px",
                  }}
                >
                  <h4 style={{ fontSize: 12, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 14 }}>
                    Order Ledger
                  </h4>
                  <div style={{ display: "flex", flexDirection: "column", gap: 10, fontSize: 13 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", color: "var(--color-muted)" }}>
                      <span>Subtotal</span>
                      <span>${activeOrder.subtotal}</span>
                    </div>
                    {activeOrder.discount > 0 && (
                      <div style={{ display: "flex", justifyContent: "space-between", color: "var(--color-sale)" }}>
                        <span>Discount ({activeOrder.discountCode || "Promo"})</span>
                        <span>-${activeOrder.discount}</span>
                      </div>
                    )}
                    <div style={{ display: "flex", justifyContent: "space-between", color: "var(--color-muted)" }}>
                      <span>Express Air Shipping</span>
                      <span style={{ color: "var(--color-accent)", fontWeight: 700 }}>
                        {activeOrder.shipping === 0 ? "FREE (VIP)" : `$${activeOrder.shipping}`}
                      </span>
                    </div>
                    <div
                      style={{
                        height: 1,
                        background: "var(--color-border)",
                        margin: "4px 0",
                      }}
                    />
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 15, fontWeight: 800 }}>
                      <span>Total Paid</span>
                      <span>${activeOrder.total}</span>
                    </div>
                  </div>
                </div>

                {/* Rapid Action Buttons & Concierge */}
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <button
                    type="button"
                    onClick={() => alert(`Official delivery slip downloaded for Order #${activeOrder.id}`)}
                    className="btn"
                    style={{
                      width: "100%",
                      background: "var(--color-surface)",
                      border: "1px solid var(--color-border)",
                      color: "var(--color-text)",
                      padding: "12px",
                      borderRadius: "var(--radius-sm)",
                      fontSize: 12,
                      fontWeight: 700,
                      letterSpacing: "0.05em",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 8,
                      cursor: "pointer",
                    }}
                  >
                    <FileText size={15} />
                    Download Official Shipping Slip
                  </button>

                  <a
                    href="https://www.dhl.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn"
                    style={{
                      width: "100%",
                      background: "var(--color-surface)",
                      border: "1px solid var(--color-border)",
                      color: "var(--color-text)",
                      padding: "12px",
                      borderRadius: "var(--radius-sm)",
                      fontSize: 12,
                      fontWeight: 700,
                      letterSpacing: "0.05em",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 8,
                      textDecoration: "none",
                    }}
                  >
                    <ExternalLink size={14} />
                    Track on DHL Express Portal
                  </a>
                </div>

                {/* VIP Protection Shield */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    padding: "12px 16px",
                    background: "rgba(0, 194, 203, 0.06)",
                    border: "1px solid rgba(0, 194, 203, 0.2)",
                    borderRadius: "var(--radius-sm)",
                  }}
                >
                  <ShieldCheck size={20} color="var(--color-accent)" style={{ flexShrink: 0 }} />
                  <p style={{ fontSize: 11, color: "var(--color-muted)", margin: 0, lineHeight: 1.4 }}>
                    <strong>KLUB Express Guarantee:</strong> 100% insured transit with guaranteed on-time drop & free concierge replacements.
                  </p>
                </div>
              </div>
            </div>

            {/* Bottom Broad Bar */}
            <div
              style={{
                padding: "20px 36px",
                background: "var(--color-background)",
                borderTop: "1px solid var(--color-border)",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 16,
              }}
            >
              <Link
                href="/orders"
                style={{
                  fontSize: 13,
                  fontWeight: 700,
                  color: "var(--color-text)",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  textDecoration: "none",
                }}
              >
                ← View All Past Orders
              </Link>

              <div style={{ display: "flex", alignItems: "center", gap: 24, flexWrap: "wrap" }}>
                <span style={{ fontSize: 12, color: "var(--color-muted)", display: "inline-flex", alignItems: "center", gap: 6 }}>
                  <Phone size={13} color="var(--color-accent)" /> 24/7 Logistics Hotline: +1 (800) 558-KLUB
                </span>
                <Link
                  href="/contact"
                  style={{
                    fontSize: 13,
                    fontWeight: 700,
                    color: "var(--color-accent)",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    textDecoration: "none",
                  }}
                >
                  Need Help with this Shipment? <ExternalLink size={13} />
                </Link>
              </div>
            </div>
          </motion.div>
        ) : (
          searched && (
            <div
              style={{
                textAlign: "center",
                padding: "80px 24px",
                background: "var(--color-surface)",
                border: "1px solid var(--color-border)",
                borderRadius: "var(--radius-md)",
                maxWidth: 800,
                margin: "0 auto",
                boxShadow: "0 12px 40px rgba(0,0,0,0.06)",
              }}
            >
              <AlertCircle size={44} style={{ color: "var(--color-muted)", margin: "0 auto 16px" }} />
              <h3 style={{ fontSize: 22, fontWeight: 800, marginBottom: 8 }}>Order Not Located</h3>
              <p style={{ color: "var(--color-muted)", maxWidth: 440, margin: "0 auto 28px", fontSize: 14, lineHeight: 1.6 }}>
                We couldn&apos;t find any active shipment matching &ldquo;<strong>{searchQuery}</strong>&rdquo;. Please verify your order number or select one of your recent purchases below.
              </p>
              <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
                <button
                  type="button"
                  onClick={() => handleQuickSelect("KLB-984210")}
                  className="btn btn-primary"
                  style={{ padding: "12px 24px", fontSize: 13 }}
                >
                  Load Sample Order (KLB-984210)
                </button>
                <Link href="/orders" className="btn btn-outline" style={{ padding: "12px 24px", fontSize: 13 }}>
                  Check Order History
                </Link>
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense fallback={<div style={{ paddingTop: 140, textAlign: "center", fontSize: 16, fontWeight: 700 }}>Connecting to Realtime Logistics Radar...</div>}>
      <TrackOrderContent />
    </Suspense>
  );
}
